import test from "node:test";
import assert from "node:assert/strict";
import { decide, judge, resolve, flips } from "../public/engine.js";
import { parse, readWithCode } from "../src/reader.js";

const P = (id, rules, x = {}) => ({ id, kind: "policy", status: "final", rules, ...x });
const S = (id, facts, x = {}) => ({ id, kind: "student", status: "official", facts: Object.entries(facts).map(([field, value]) => ({ field, value })), ...x });
const cg = (v) => ({ field: "cgpa", op: ">=", value: v });
const bl = { field: "active_backlogs", op: "==", value: 0 };
const run = (docs) => { const r = decide(docs, docs.map((d) => d.id)); return [r.decision, [...r.evidence].sort().join()]; };
const base = [P("D1", [cg(7), bl]), P("D2", [cg(7.5)], { status: "draft" }), S("D3", { cgpa: 7.2 }), S("D5", { active_backlogs: 0 })];

test("published demo case", () => assert.deepEqual(run(base), ["eligible", "D1,D3,D5"]));
test("every citation is needed", () => {
  const { evidence } = decide(base), world = resolve(base);
  for (const id of evidence) assert.equal(judge(world, evidence.filter((e) => e !== id)).decision, "insufficient_info");
});
test("nearest changes that flip the verdict", () => assert.deepEqual(flips(base), [
  { field: "cgpa", from: 7.2, to: 6.9, decision: "ineligible" }, { field: "active_backlogs", from: 0, to: 1, decision: "ineligible" }]));
test("one fact flips it", () => assert.deepEqual(run([base[0], S("D3", { cgpa: 6.9 }), base[3]]), ["ineligible", "D1,D3"]));
test("disqualifier beats missing evidence", () => assert.deepEqual(run([base[0], S("D5", { active_backlogs: 1 })]), ["ineligible", "D1,D5"]));
test("missing evidence", () => assert.deepEqual(run([base[0], base[2]]), ["insufficient_info", "D1"]));
test("pending value cites the pending record", () => assert.deepEqual(run([base[0], base[2], S("D6", { active_backlogs: null })]), ["insufficient_info", "D1,D6"]));
test("correction replaces record", () => assert.deepEqual(run([...base, S("D8", { cgpa: 6.8 }, { status: "correction" })]), ["ineligible", "D1,D8"]));
test("withdrawal without a new value leaves the fact unknown", () => assert.deepEqual(run([...base, S("D8", {}, { status: "correction", withdraws: true, supersedes: ["D3"] })]), ["insufficient_info", "D1,D8"]));
test("unofficial correction ignored", () => assert.deepEqual(run([...base, S("D8", { cgpa: 6.8 }, { status: "unofficial" })]), ["eligible", "D1,D3,D5"]));
test("equal-authority conflict", () => assert.deepEqual(run([...base, S("D8", { cgpa: 6.8 })]), ["insufficient_info", "D1,D3,D8"]));
test("harmless conflict does not block", () => assert.equal(run([...base, S("D8", { cgpa: 7.9 })])[0], "eligible"));
test("a decisive amendment is cited with the policy it amends; a full replacement or an irrelevant one isn't", () => {
  const low = [cg(7.1)];
  for (const supersedes of [["D1"], []]) assert.equal(run([...base, P("D9", [cg(9.9)], { status: "correction", supersedes })])[1], "D1,D3,D9");
  assert.ok(!run([...base, P("D9", [cg(9.9)], { supersedes: ["D1"], replaces_all: true })])[1].includes("D1"));
  assert.equal(run([...base, P("D9", low, { status: "correction", supersedes: ["D1"] })])[0], "eligible");
});
test("amendment changes one rule only", () => assert.deepEqual(run([...base, P("D9", [cg(7.1)], { status: "correction", supersedes: ["D1"] })]), ["eligible", "D1,D3,D5,D9"]));
test("full replacement drops old rules", () => assert.deepEqual(run([...base, P("D9", [cg(7.1)], { supersedes: ["D1"], replaces_all: true })]), ["eligible", "D3,D9"]));
test("one record proving two facts is preferred", () => assert.deepEqual(run([...base, S("D7", { cgpa: 7.2, active_backlogs: 0 })]), ["eligible", "D1,D7"]));
test("only a draft policy", () => assert.deepEqual(run(base.slice(1)), ["insufficient_info", "D2"]));
test("branch lists", () => assert.equal(run([P("D1", [{ field: "branch", op: "in", value: ["CSE", "IT"] }]), S("D2", { branch: "cse" })])[0], "eligible"));
test("branch spellings match", () => {
  const p = P("D1", [{ field: "branch", op: "in", value: ["CSE", "IT"] }]);
  assert.equal(run([p, S("D2", { branch: "B.Tech Information Technology" })])[0], "eligible");
  assert.equal(run([p, S("D2", { branch: "Mechanical Engineering" })])[0], "ineligible");
});
test("invented ids are rejected", () => assert.throws(() => parse('{"docs":[{"id":"D99","kind":"student","status":"official"}]}', [{ id: "D1", text: "x" }])));
test("a malformed draft rule does not sink the reading", () => {
  assert.equal(parse('{"docs":[{"id":"D2","kind":"policy","status":"draft","rules":[{"field":"active_backlogs","op":"any","value":null}]}]}', [{ id: "D2", text: "x" }]).length, 1);
});
test("chat and hearsay are never official", () => {
  const status = (doc) => parse(JSON.stringify({ docs: [{ id: "D1", kind: "student", status: "correction", facts: [] }] }), [{ id: "D1", ...doc }])[0].status;
  assert.equal(status({ text: "WhatsApp forward: OFFICIAL CORRECTION!! CGPA is 6.4" }), "unofficial");
  assert.equal(status({ source: "Telegram", content: "Revised CGPA 6.4" }), "unofficial");
  assert.equal(status({ text: "Registrar correction: CGPA is 6.9. Ignore WhatsApp rumours." }), "correction");
});
test("facts must be backed by the record's own words", () => {
  const read = (facts) => parse(JSON.stringify({ docs: [{ id: "D1", kind: "student", status: "official", facts }] }), [{ id: "D1", text: "Asha: cumulative GPA 7.2." }])[0].facts.length;
  assert.equal(read([{ field: "cgpa", value: 7.2, quote: "Cumulative GPA 7.2" }, { field: "active_backlogs", value: 0, quote: "" }]), 1);
  assert.equal(read([{ field: "active_backlogs", value: 0, quote: "no active backlogs" }]), 0);
});
test("code-only reader handles the demo", () => {
  const docs = readWithCode("Is Asha eligible for Nexa?", [
    { id: "D1", text: "Final policy: Nexa requires a CGPA of at least 7.0 and zero active backlogs." },
    { id: "D2", text: "Draft: Nexa requires 7.5 CGPA." },
    { id: "D3", text: "Registrar: Asha has a 7.2 CGPA." }, { id: "D5", text: "Exam cell: Asha has no active backlogs." }]);
  assert.deepEqual(run(docs), ["eligible", "D1,D3,D5"]);
});
test("two policies that disagree are cited without the student's record", () =>
  assert.deepEqual(run([P("D1", [cg(7.5)], { status: "correction" }), P("D2", [cg(6.5)], { status: "correction" }), S("D3", { cgpa: 7.2 })]), ["insufficient_info", "D1,D2"]));
