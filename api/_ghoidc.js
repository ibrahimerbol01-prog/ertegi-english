// Verifies a GitHub Actions OIDC token (RS256 JWT) without any shared secret:
// the signature is checked against GitHub's published keys, then the claims
// must name this repository and the one workflow that may call us.
import { createPublicKey, verify } from "node:crypto";

const ISSUER = "https://token.actions.githubusercontent.com";
let jwksCache = null; // { at, keys }

async function githubKeys(fetchImpl) {
  if (jwksCache && Date.now() - jwksCache.at < 10 * 60_000) return jwksCache.keys;
  const res = await fetchImpl(`${ISSUER}/.well-known/jwks`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`jwks ${res.status}`);
  const { keys } = await res.json();
  jwksCache = { at: Date.now(), keys };
  return keys;
}

const b64json = (part) => JSON.parse(Buffer.from(part, "base64url").toString("utf8"));

/** Returns the claims if the token is valid for { audience, repository, workflow }, else null. */
export async function verifyGithubOidc(token, { audience, repository, workflow }, { fetchImpl = fetch, now = Date.now() } = {}) {
  try {
    const parts = String(token || "").split(".");
    if (parts.length !== 3) return null;
    const header = b64json(parts[0]);
    if (header.alg !== "RS256" || !header.kid) return null;
    const jwk = (await githubKeys(fetchImpl)).find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const ok = verify("RSA-SHA256", Buffer.from(`${parts[0]}.${parts[1]}`), createPublicKey({ key: jwk, format: "jwk" }), Buffer.from(parts[2], "base64url"));
    if (!ok) return null;
    const c = b64json(parts[1]);
    const t = Math.floor(now / 1000);
    const aud = Array.isArray(c.aud) ? c.aud : [c.aud];
    if (c.iss !== ISSUER || !aud.includes(audience)) return null;
    if (typeof c.exp !== "number" || c.exp < t || (typeof c.nbf === "number" && c.nbf > t + 60)) return null;
    if (c.repository !== repository) return null;
    if (!String(c.job_workflow_ref || c.workflow_ref || "").startsWith(`${repository}/.github/workflows/${workflow}@`)) return null;
    return c;
  } catch {
    return null;
  }
}

export function _resetJwksCache() { jwksCache = null; }
