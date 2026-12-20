import { read } from "./reader.js";
import { decide } from "../public/engine.js";

const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "*" };
const json = (body, status = 200) => Response.json(body, { status, headers: CORS });
const bad = (msg) => json({ error: msg }, 400);

// The published spec doesn't name the JSON fields, so the question and records are found by shape.
const ID_KEYS = ["id", "doc_id", "docId", "document_id", "documentId", "record_id", "recordId", "ID", "Id", "_id", "key", "doc", "ref", "name"];
const LIST_KEY = /^(documents?|docs?|records?|context|packet|sources|corpus|evidence|items)$/i;
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function toRecords(v) {
  if (isObject(v)) {
    const inner = Object.entries(v).find(([k, x]) => LIST_KEY.test(k) && Array.isArray(x));
    if (inner) return toRecords(inner[1]);
    return Object.entries(v).map(([id, x]) => (isObject(x) ? { key: id, record: { ...x, id } } : typeof x === "string" ? { key: id, record: { id, text: x } } : null)).filter(Boolean);
  }
  if (!Array.isArray(v)) return [];
  return v.map((d, i) => {
    if (typeof d === "string") { const m = d.match(/^\s*([A-Za-z]{0,4}[-_]?\d+)\s*[:.)\]-]\s*([\s\S]+)$/); return m ? { key: m[1], record: { id: m[1], text: m[2] } } : { key: `D${i + 1}`, record: { id: `D${i + 1}`, text: d } }; }
    if (!isObject(d)) return null;
    const k = ID_KEYS.find((k) => typeof d[k] === "number" || (typeof d[k] === "string" && d[k]));
    if (!k) return null;
    const { [k]: key, ...rest } = d;
    const id = String(key);
    return { key, record: { id, ...rest, id } }; // the ID comes first, as in the tests: models read the two layouts differently
  }).filter(Boolean);
}

export function normalise(body) {
  let question, records = [];
  const visit = (v, depth) => {
    if (!isObject(v) || depth > 3) return;
    for (const [k, x] of Object.entries(v)) {
      if (!question && /^(question|query|prompt|ask)$/i.test(k)) question = typeof x === "string" ? x : isObject(x) ? Object.values(x).find((s) => typeof s === "string") : undefined;
      if (!records.length && LIST_KEY.test(k)) records = toRecords(x);
    }
    for (const [k, x] of Object.entries(v)) if (!LIST_KEY.test(k) && (!question || !records.length)) visit(x, depth + 1);
  };
  visit(body, 0);
  if (!question || !records.length) return null;
  const original = new Map(), byId = new Map();
  for (const { key, record } of records) {
    original.has(record.id) || original.set(record.id, key);
    const seen = byId.get(record.id);
    if (!seen) byId.set(record.id, record);
    else if (JSON.stringify(seen) !== JSON.stringify(record)) byId.set(record.id, { ...seen, also: record }); // one ID, two texts: read both
  }
  const { input, data, payload, ...top } = body;
  const inner = [input, data, payload].find(isObject) || {};
  const caseId = [top, inner].flatMap((o) => [o.case_id, o.caseId, o.caseID, o.case, o.id]).find((x) => typeof x === "string" || typeof x === "number") ?? null;
  return { caseId, question, documents: [...byId.values()], original };
}

// Repeats of the same packet reuse the saved reading, so they cost no AI allowance. A new deployment starts afresh.
// Storage trouble only costs a fresh read, never the answer.
async function readOnce(env, ctx, { question, documents }, fresh) {
  if (!env.READINGS || fresh) return read(env, question, documents, env.READER_MODEL);
  const text = JSON.stringify([env.VERSION?.id, env.READER_MODEL, question, documents]);
  const key = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const saved = await env.READINGS.get(key, "json").catch(() => null);
  if (saved) return { ...saved, saved: true, errors: [], neurons: 0, calls: 0 };
  const r = await read(env, question, documents, env.READER_MODEL);
  // A doubtful reading is kept for an hour, so repeats stay cheap but it gets another chance. The code-only reader's never is.
  const days = r.docs.doubts ? 1 / 24 : 30;
  if (r.reader !== "code-only") ctx.waitUntil(env.READINGS.put(key, JSON.stringify({ reader: r.reader, docs: r.docs, proof: r.proof }), { expirationTtl: days * 86400 }).catch(console.error));
  return r;
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname.replace(/\/+$/, "") !== "/api/context-war") return new Response("Not found", { status: 404 });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (req.method !== "POST") return json({ error: "Use POST" }, 405);
    let body;
    try { body = await req.json(); } catch { return bad("Body must be JSON"); }
    const input = isObject(body) && normalise(body);
    if (!input) return bad("Send case_id, question and documents, each document with an id");

    const ids = input.documents.map((d) => d.id);
    let r, result;
    try {
      r = await readOnce(env, ctx, input, url.searchParams.has("fresh"));
      result = decide(r.docs, ids);
      if (r.proof) result.evidence = r.proof;
    } catch (e) { // never leave a case without a valid answer
      console.error(e);
      result = { decision: "insufficient_info", evidence: [ids[0]], checks: [] };
    }
    const out = { case_id: input.caseId, decision: result.decision, evidence: result.evidence.map((id) => input.original.get(id)) };
    if (url.searchParams.has("trace")) out.trace = { reader: r?.reader, settled: r?.settled, saved: r?.saved, errors: r?.errors, neurons: r?.neurons, calls: r?.calls, docs: r?.docs ?? [], proof: r?.proof, checks: result.checks };
    return json(out);
  },
};
