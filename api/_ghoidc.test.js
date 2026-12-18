import { describe, expect, it, beforeEach } from "vitest";
import { generateKeyPairSync, sign } from "node:crypto";
import { verifyGithubOidc, _resetJwksCache } from "./_ghoidc.js";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "k1", alg: "RS256", use: "sig" };
const jwks = async () => new Response(JSON.stringify({ keys: [jwk] }), { headers: { "content-type": "application/json" } });
const now = Date.UTC(2026, 11, 18);
const want = { audience: "ertegi-narration", repository: "ibrahimerbol01-prog/ertegi-english", workflow: "narration.yml" };
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
function jwt(claims, { key = privateKey, kid = "k1" } = {}) {
  const head = b64({ alg: "RS256", typ: "JWT", kid });
  const body = b64({
    iss: "https://token.actions.githubusercontent.com", aud: "ertegi-narration",
    repository: "ibrahimerbol01-prog/ertegi-english",
    job_workflow_ref: "ibrahimerbol01-prog/ertegi-english/.github/workflows/narration.yml@refs/heads/main",
    exp: now / 1000 + 300, iat: now / 1000, ...claims,
  });
  return `${head}.${body}.${sign("RSA-SHA256", Buffer.from(`${head}.${body}`), key).toString("base64url")}`;
}
const check = (t) => verifyGithubOidc(t, want, { fetchImpl: jwks, now });

describe("verifyGithubOidc", () => {
  beforeEach(() => _resetJwksCache());
  it("accepts a token from this repository's narration workflow", async () => {
    expect(await check(jwt({}))).toBeTruthy();
  });
  it("rejects another repository, another workflow, another audience or an expired token", async () => {
    expect(await check(jwt({ repository: "someone/fork" }))).toBeNull();
    expect(await check(jwt({ job_workflow_ref: "ibrahimerbol01-prog/ertegi-english/.github/workflows/ci.yml@refs/heads/main" }))).toBeNull();
    expect(await check(jwt({ aud: "other" }))).toBeNull();
    expect(await check(jwt({ exp: now / 1000 - 1 }))).toBeNull();
  });
  it("rejects a token signed with another key or tampered with", async () => {
    const other = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey;
    expect(await check(jwt({}, { key: other }))).toBeNull();
    const [h, , s] = jwt({}).split(".");
    expect(await check(`${h}.${b64({ repository: "x" })}.${s}`)).toBeNull();
    expect(await check("not-a-jwt")).toBeNull();
  });
});
