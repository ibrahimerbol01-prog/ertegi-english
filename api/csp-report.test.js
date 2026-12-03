import { describe, expect, it, vi } from "vitest";
import handler, { cleanUri, parseReports } from "./csp-report.js";

function call(method, body) {
  const res = { code: 0, headers: {}, setHeader(k, v) { res.headers[k] = v; }, status(c) { res.code = c; return res; }, end() { return res; } };
  return handler({ method, body }, res).then(() => res);
}

const legacy = {
  "csp-report": {
    "document-uri": "https://ertegi-english.vercel.app/?code=SECRET#access_token=x",
    "violated-directive": "connect-src",
    "effective-directive": "connect-src",
    "blocked-uri": "https://westeurope.stt.speech.microsoft.com/speech?token=abc",
    "source-file": "https://ertegi-english.vercel.app/assets/index-1.js?v=2",
    "line-number": 12,
    disposition: "report",
  },
};

describe("CSP reports", () => {
  it("cuts query strings and fragments from URLs", () => {
    expect(cleanUri("https://a.example/p?q=1#h")).toBe("https://a.example/p");
    expect(cleanUri("inline")).toBe("inline");
    expect(cleanUri(undefined)).toBe("");
  });
  it("reads the report-uri format, as an object or as text", () => {
    for (const body of [legacy, JSON.stringify(legacy), Buffer.from(JSON.stringify(legacy))]) {
      const [e] = parseReports(body);
      expect(e).toEqual({
        directive: "connect-src",
        blocked: "https://westeurope.stt.speech.microsoft.com/speech",
        page: "https://ertegi-english.vercel.app/",
        source: "https://ertegi-english.vercel.app/assets/index-1.js",
        line: 12,
        disposition: "report",
      });
    }
  });
  it("reads the Reporting API format and skips other report types", () => {
    const list = [
      { type: "csp-violation", body: { effectiveDirective: "img-src", blockedURL: "https://x.example/a.png?u=1", documentURL: "https://ertegi-english.vercel.app/" } },
      { type: "deprecation", body: { id: "x" } },
    ];
    const out = parseReports(list);
    expect(out).toHaveLength(1);
    expect(out[0].blocked).toBe("https://x.example/a.png");
  });
  it("ignores junk and oversized bodies", () => {
    expect(parseReports("not json")).toEqual([]);
    expect(parseReports("x".repeat(20000))).toEqual([]);
    expect(parseReports(null)).toEqual([]);
  });
  it("answers 204 to POST and logs without query strings", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const res = await call("POST", legacy);
    expect(res.code).toBe(204);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0].join(" ")).not.toMatch(/SECRET|token|abc/);
    warn.mockRestore();
  });
  it("refuses other methods", async () => {
    const res = await call("GET");
    expect(res.code).toBe(405);
  });
});
