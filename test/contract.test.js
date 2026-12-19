// The published output rule: a valid decision and one to five distinct IDs from the packet, whatever the model replies.
import test from "node:test";
import assert from "node:assert/strict";
import app from "../src/index.js";
import { cases, packet } from "./cases.js";
import { hard } from "./hard.js";
import { official } from "./official.js";
import { tricky } from "./tricky.js";

let seed = 7;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n, pick = (a) => a[rnd(a.length)];
const FIELDS = ["cgpa", "active_backlogs", "branch", "x"], VALUES = [7, 0, 7.2, -1, 1e9, "7.2/10", "CSE", true, null, [], ["CSE", "IT"], {}, ""];
const cond = () => ({ field: pick(FIELDS), op: pick([">=", "<=", "==", "!=", "in", "not_in", ">", "<", "between"]), value: pick(VALUES) });
const rule = () => pick([cond, cond, () => ({ any: [cond(), cond()] }), () => ({ all: [cond(), { any: [cond()] }] }), () => ({ ...cond(), when: cond() }), () => ({ any: [] })])();
const some = (f) => Array.from({ length: rnd(4) }, f);
function reply(ids) {
  if (!rnd(12)) return pick(["", "no", "{", '{"docs":null}', '{"docs":{}}', '{"docs":[null]}', '{"docs":[]}']);
  return JSON.stringify({ docs: Array.from({ length: rnd(9) }, () => ({
    id: rnd(30) ? pick(ids) : "GHOST", kind: pick(["policy", "student"]), status: pick(["final", "draft", "official", "correction", "unofficial"]), scope: pick(["drive", "general"]),
    date: pick([null, "2026-08-04", "bad"]), supersedes: some(() => pick([...ids, "GHOST", 5])), replaces_all: !rnd(3), withdraws: !rnd(4), removes: some(() => pick(FIELDS)),
    rules: some(rule), facts: some(() => ({ field: pick(FIELDS), value: pick(VALUES), quote: pick(["", "cumulative GPA 7.2", "nonsense"]) })) })) });
}
async function check(body, env) {
  const res = await app.fetch(new Request("https://x/api/context-war", { method: "POST", body: JSON.stringify(body) }), env);
  const out = await res.json(), given = body.documents.map((d) => d.id);
  assert.equal(res.status, 200);
  assert.ok(["eligible", "ineligible", "insufficient_info"].includes(out.decision), JSON.stringify(out));
  assert.ok(Array.isArray(out.evidence) && out.evidence.length >= 1 && out.evidence.length <= 5, JSON.stringify(out));
  assert.equal(new Set(out.evidence).size, out.evidence.length, JSON.stringify(out));
  assert.ok(out.evidence.every((id) => given.includes(id)), JSON.stringify(out));
  assert.deepEqual(Object.keys(out).sort(), ["case_id", "decision", "evidence"]);
  assert.equal(out.case_id, body.case_id);
}
const muted = async (f) => { const e = console.error; console.error = () => {}; try { await f(); } finally { console.error = e; } };

test("random and hostile model replies always give a valid response", () => muted(async () => {
  for (const c of [...cases, ...hard, ...official, ...tricky]) {
    const p = packet(c), ids = p.documents.map((d) => d.id);
    for (let i = 0; i < 100; i++) await check(p, { AI: { run: async () => ({ choices: [{ message: { content: reply(ids) } }] }) } });
  }
}));
test("odd IDs, tiny packets and a dead model still give a valid response", () => muted(async () => {
  const dead = { AI: { run: async () => { throw new Error("down"); } } };
  const q = "Is Asha Verma (21CS045) eligible for Nexa Systems?", text = "Final policy. Nexa Systems: CGPA 7.0 and no active backlogs.";
  for (const ids of [["1"], [1, 2], ["a b", "A B", "ä/1"], ["__proto__", "constructor", "toString"], [" D1", "D1 ", "D1"]])
    await check({ case_id: 12, question: q, documents: ids.map((id) => ({ id, text })) }, dead);
  for (const c of [...cases, ...hard, ...official, ...tricky]) await check(packet(c), dead);
}));
