// Vercel serverless function — POST /api/csp-report
// Receives Content-Security-Policy violation reports (vercel.json: report-uri)
// and writes one short line per violation to the function log, so the policy can
// be checked on real traffic before it is switched from Report-Only to enforced.
// No database, no auth: browsers send these reports without credentials.
// Privacy: query strings and fragments are cut from every URL (they can hold
// sign-in codes or other personal data); nothing else from the request is kept.

const MAX_BYTES = 16 * 1024;
const MAX_REPORTS = 20;

/** URL without query and fragment; keywords such as "inline" or "eval" stay as they are. */
export function cleanUri(value) {
  if (typeof value !== "string" || !value) return "";
  try {
    const u = new URL(value);
    return `${u.origin}${u.pathname}`.slice(0, 200);
  } catch {
    return value.split(/[?#]/)[0].slice(0, 200);
  }
}

/** One report in either format (report-uri: {"csp-report": {...}}; Reporting API: [{type, body}]). */
function toEntry(raw) {
  if (!raw || typeof raw !== "object") return null;
  const r = raw["csp-report"] ?? (raw.type === "csp-violation" ? raw.body : null) ?? raw;
  if (!r || typeof r !== "object") return null;
  const directive = r["effective-directive"] ?? r.effectiveDirective ?? r["violated-directive"] ?? r.violatedDirective;
  if (typeof directive !== "string") return null;
  return {
    directive: directive.slice(0, 60),
    blocked: cleanUri(r["blocked-uri"] ?? r.blockedURL ?? r.blockedUri),
    page: cleanUri(r["document-uri"] ?? r.documentURL ?? r.documentUri),
    source: cleanUri(r["source-file"] ?? r.sourceFile),
    line: Number.isInteger(r["line-number"] ?? r.lineNumber) ? (r["line-number"] ?? r.lineNumber) : undefined,
    disposition: (r.disposition ?? "report").toString().slice(0, 10),
  };
}

/** Parses the body (object, string or Buffer) into a list of clean entries. */
export function parseReports(body) {
  let data = body;
  if (Buffer.isBuffer(data)) data = data.toString("utf8");
  if (typeof data === "string") {
    if (data.length > MAX_BYTES) return [];
    try { data = JSON.parse(data); } catch { return []; }
  }
  const list = Array.isArray(data) ? data : [data];
  return list.slice(0, MAX_REPORTS).map(toEntry).filter(Boolean);
}

async function readBody(req) {
  if (req.body !== undefined && req.body !== null && req.body !== "") return req.body;
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BYTES) return "";
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end();
  }
  let entries = [];
  try {
    entries = parseReports(await readBody(req));
  } catch {
    entries = [];
  }
  for (const e of entries) console.warn("[csp]", JSON.stringify(e));
  return res.status(204).end();
}
