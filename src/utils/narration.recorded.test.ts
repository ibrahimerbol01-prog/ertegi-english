import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../lib/supabase", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }) } } }));
const sdk = vi.fn();
vi.mock("microsoft-cognitiveservices-speech-sdk", () => { sdk(); throw new Error("live synthesis must not run"); });

import { narrate } from "./narration";
import { narrationKey } from "./narrationKey";

afterEach(() => vi.unstubAllGlobals());

describe("narrate: pre-recorded files first", () => {
  it("uses the mp3 and word timings when the JSON file exists", async () => {
    const text = "He has no coat.";
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ words: [{ time: 0.1, text: "He" }, { time: "x", text: "bad" }] }), { headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    const n = await narrate(text);
    expect(fetchMock).toHaveBeenCalledWith(`/narration/${narrationKey(text)}.json`);
    expect(n.url).toBe(`/narration/${narrationKey(text)}.mp3`);
    expect(n.words).toEqual([{ time: 0.1, text: "He" }]);
  });

  it("falls back to the live voice when the server answers with the app page instead", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) =>
      String(url).includes("/narration/") ? new Response("<!doctype html>", { headers: { "content-type": "text/html" } }) : new Response("{}", { status: 500 })
    ));
    await expect(narrate("A text without a file.")).rejects.toThrow();
  });
});
