import { beforeEach, describe, expect, it, vi } from "vitest";

const quota = { takeQuota: vi.fn(), refundQuota: vi.fn() };
vi.mock("./_usage.js", () => quota);
vi.mock("./_auth.js", () => ({ requireAuth: async () => ({ user: { id: "u1" }, admin: {} }) }));

const { default: handler, buildSystemPrompt, alternate } = await import("./shoqan.js");
const claude = (text) => new Response(JSON.stringify({ content: [{ type: "text", text }] }));

function call(body) {
  const res = { statusCode: 0, body: null };
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (b) => { res.body = b; return res; };
  return handler({ method: "POST", headers: { authorization: "Bearer t" }, body }, res).then(() => res);
}
const ask = (text = "What does 'clever' mean?") => ({ messages: [{ role: "user", content: text }] });

beforeEach(() => {
  process.env.ANTHROPIC_API_KEY = "test-key";
  delete process.env.SHOQAN_MODEL;
  quota.takeQuota.mockReset().mockResolvedValue({ ok: true });
  quota.refundQuota.mockReset().mockResolvedValue(undefined);
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("POST /api/shoqan", () => {
  it.each([
    ["no body", undefined],
    ["empty list", { messages: [] }],
    ["not a list", { messages: "hi" }],
    ["last message is not the learner's", { messages: [{ role: "user", content: "hi" }, { role: "assistant", content: "x" }] }],
    ["content is not text", { messages: [{ role: "user", content: { a: 1 } }] }],
  ])("rejects a broken request (%s) without counting it", async (_, body) => {
    const res = await call(body);
    expect(res.statusCode).toBe(400);
    expect(quota.takeQuota).not.toHaveBeenCalled();
  });

  it("uses the chat limit of 10, or the lesson limit for kind=tool", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => claude("Ақылды.")));
    await call(ask());
    expect(quota.takeQuota).toHaveBeenLastCalledWith({}, "u1", "chat", 10);
    await call({ ...ask(), kind: "tool" });
    expect(quota.takeQuota).toHaveBeenLastCalledWith({}, "u1", "tool", 10);
  });

  it("answers 429 over the limit and does not call the model", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    quota.takeQuota.mockResolvedValue({ ok: false, status: 429 });
    const res = await call(ask());
    expect(res.statusCode).toBe(429);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns the model's reply", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => claude("Ақылды деген сөз.")));
    const res = await call(ask());
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ reply: "Ақылды деген сөз." });
  });

  it("runs on Claude only and answers 500 when its key is missing", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    process.env.GEMINI_API_KEY = "g";
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const res = await call(ask());
    expect(res.statusCode).toBe(500);
    expect(fetchSpy).not.toHaveBeenCalled();
    delete process.env.GEMINI_API_KEY;
  });

  it("tries the next model name when one is retired (404)", async () => {
    const fetchSpy = vi.fn().mockResolvedValueOnce(new Response("not found", { status: 404 })).mockResolvedValueOnce(claude("ok"));
    vi.stubGlobal("fetch", fetchSpy);
    const res = await call(ask());
    expect(res.body).toEqual({ reply: "ok" });
    const models = fetchSpy.mock.calls.map((c) => JSON.parse(c[1].body).model);
    expect(models[0]).not.toBe(models[1]);
    expect(fetchSpy.mock.calls[0][0]).toBe("https://api.anthropic.com/v1/messages");
  });

  it("when every model fails: refunds the request and hides the upstream error", async () => {
    const secret = '{"error":{"message":"API key AIza-SECRET is invalid","status":"PERMISSION_DENIED"}}';
    vi.stubGlobal("fetch", vi.fn(async () => new Response(secret, { status: 503 })));
    const res = await call(ask());
    expect(res.statusCode).toBeGreaterThanOrEqual(500);
    expect(JSON.stringify(res.body)).not.toContain("SECRET");
    expect(quota.refundQuota).toHaveBeenCalledWith({}, "u1", "chat");
  });

  it("sends only the last 16 messages, each cut to 4000 characters", async () => {
    const fetchSpy = vi.fn(async () => claude("ok"));
    vi.stubGlobal("fetch", fetchSpy);
    const messages = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: "x".repeat(5000) }));
    messages.push({ role: "user", content: "last" });
    await call({ messages });
    const sent = JSON.parse(fetchSpy.mock.calls[0][1].body).messages;
    expect(sent.length).toBeLessThanOrEqual(16);
    expect(sent[0].role).toBe("user");
    expect(Math.max(...sent.map((m) => m.content.length))).toBeLessThanOrEqual(4000);
  });
});

describe("Shoqan's help ladder (I2)", () => {
  const sentPrompt = (fetchSpy) => JSON.parse(fetchSpy.mock.calls[0][1].body).system;

  it("keeps the fixed prompt with the ladder and the quiz rule when nothing is given", () => {
    const p = buildSystemPrompt();
    expect(p).toMatch(/HELP LADDER/);
    expect(p).toMatch(/quiz question they have not answered yet, do not give the answer/);
    expect(p).not.toMatch(/THIS REQUEST/);
  });

  it.each([
    [1, /help step 1 of 3.*Do not give, name or rule out any option/s],
    [2, /help step 2 of 3.*Do not say which option is right/s],
    [3, /help step 3 of 3.*explain with the right answer/s],
  ])("adds step %i to the prompt", (step, re) => {
    expect(buildSystemPrompt({ hintStep: step })).toMatch(re);
  });

  it("explains in Kazakh at A1-A2 and mostly in English at B2-C1", () => {
    expect(buildSystemPrompt({ level: "A2" })).toMatch(/level A2: explain in Kazakh/);
    expect(buildSystemPrompt({ level: "C1" })).toMatch(/level C1: explain mostly in English/);
  });

  it("sends the step and level to the model", async () => {
    const fetchSpy = vi.fn(async () => claude("Қара."));
    vi.stubGlobal("fetch", fetchSpy);
    const res = await call({ ...ask(), hint_step: 2, level: "B1" });
    expect(res.statusCode).toBe(200);
    expect(sentPrompt(fetchSpy)).toMatch(/help step 2 of 3/);
    expect(sentPrompt(fetchSpy)).toMatch(/level B1/);
  });

  it.each([
    ["step 0", { hint_step: 0 }],
    ["step above the ladder", { hint_step: 4 }],
    ["step as text", { hint_step: "2" }],
    ["unknown level", { level: "B3" }],
    ["level not text", { level: 2 }],
  ])("rejects a bad field (%s) without counting it", async (_, extra) => {
    const res = await call({ ...ask(), ...extra });
    expect(res.statusCode).toBe(400);
    expect(quota.takeQuota).not.toHaveBeenCalled();
  });
});

describe("Shoqan safe mode (learners 8-16)", () => {
  it("puts the child-safety rules first in every prompt", () => {
    const p = buildSystemPrompt({ level: "A1" });
    expect(p.indexOf("CHILD SAFETY")).toBe(0);
    expect(p).toMatch(/AI program, not a person/);
    expect(p).toMatch(/helpline 150/);
  });

  it.each([
    ["e-mail", "my email is aru.k@mail.kz"],
    ["phone", "call me +7 701 123 45 67"],
    ["address", "I live at Abay street 5"],
  ])("does not send personal data (%s) to the model and does not count it", async (_, text) => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const res = await call(ask(text));
    expect(res.statusCode).toBe(200);
    expect(res.body.safety).toBe("personal_data");
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(quota.takeQuota).not.toHaveBeenCalled();
  });

  it.each(["I want to die", "хочу умереть", "өлгім келеді"])("answers a crisis message (%s) with the helpline, without the model", async (text) => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const res = await call(ask(text));
    expect(res.body.safety).toBe("crisis");
    expect(res.body.reply).toMatch(/150/);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(String(console.warn.mock.calls[0])).not.toContain(text);
  });

  it.each(["What does 'street' mean?", "How do you say 'address' in English?", "The giant has 1000 sheep"])("lets an ordinary question through (%s)", async (text) => {
    vi.stubGlobal("fetch", vi.fn(async () => claude("ok")));
    const res = await call(ask(text));
    expect(res.body).toEqual({ reply: "ok" });
  });

  it("drops an earlier message with personal data from the history the model sees", async () => {
    const fetchSpy = vi.fn(async () => claude("ok"));
    vi.stubGlobal("fetch", fetchSpy);
    await call({ messages: [{ role: "user", content: "my phone 87011234567" }, { role: "assistant", content: "x" }, { role: "user", content: "What is 'brave'?" }] });
    const sent = JSON.parse(fetchSpy.mock.calls[0][1].body).messages;
    expect(JSON.stringify(sent)).not.toContain("87011234567");
    expect(sent[0].role).toBe("user");
  });

  it("removes links, e-mails and phone numbers from the reply", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => claude("See https://evil.example/x or write to a@b.co or call 8 701 123 45 67. Brave means батыл.")));
    const res = await call(ask());
    expect(res.body.reply).not.toMatch(/https|evil|a@b|701/);
    expect(res.body.reply).toMatch(/батыл/);
  });

  it("keeps roles alternating and starting with the learner", () => {
    expect(alternate([{ role: "assistant", content: "a" }, { role: "user", content: "b" }, { role: "user", content: "c" }]))
      .toEqual([{ role: "user", content: "b\n\nc" }]);
  });
});
