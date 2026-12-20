// Decides eligibility from extracted facts. No AI here: same facts in, same verdict out.
// doc:  { id, kind: "policy"|"student", status: "final"|"draft"|"official"|"correction"|"unofficial", issued_by, date,
//         a fact may list `needs`: other records it only holds together with.
//         scope: "drive"|"general", supersedes: [id], replaces_all, withdraws, removes: [field], rules, facts: [{field,value}] }
// rule: { field, op, value, when? } | { any: [rule], when? } | { all: [rule], when? }
import { compare, date } from "./values.js";

const list = (v) => (Array.isArray(v) ? v : []);
export const conditions = (rule) => (rule.any || rule.all ? [...list(rule.any), ...list(rule.all)].flatMap(conditions) : [rule]);
const fieldsOf = (rule) => conditions(rule).map((c) => c.field);
const key = (rule) => [...new Set(fieldsOf(rule))].sort().join();
const JUNIOR = /notice ?board|department|coordinator|faculty|mentor|tutor|club|hostel/i;

// Applies corrections, replacements, withdrawals and removed conditions.
export function resolve(docs) {
  const usable = docs.filter((d) => d.status !== "draft" && d.status !== "unofficial");
  const names = (o, d) => list(o.supersedes).includes(d.id) && o.id !== d.id;
  const revoked = (d, seen = []) => usable.some((o) => o.withdraws && names(o, d) && !seen.includes(o) && !revoked(o, [...seen, o]));
  const live = usable.filter((d) => !revoked(d));
  const later = (o, d) => date(o.date) !== null && date(d.date) !== null && date(o.date) > date(d.date);
  const scope = (d) => d.scope || "drive";

  const replaced = (d, has) => live.some((o) => {
    if (o.id === d.id || o.kind !== d.kind || o.withdraws) return false;
    if (names(o, d)) return o.replaces_all || has(o);
    if (!has(o) || scope(o) !== scope(d) || names(d, o)) return false;
    if (o.status === "correction" && d.status !== "correction") return !list(o.supersedes).length;
    // Same standing: the later correction wins, and so does the later policy for the same drive.
    return o.status === d.status && (o.status === "correction" || o.kind === "policy") && later(o, d);
  });

  const reqs = live.filter((d) => d.kind === "policy").flatMap((d) => list(d.rules)
    .filter((r) => !replaced(d, (o) => list(o.rules).some((x) => key(x) === key(r) && (!x.when || JSON.stringify(x.when) === JSON.stringify(r.when)))))
    .map((rule) => ({
      doc: d.id, scope: scope(d), rule,
      removedBy: live.filter((o) => o.id !== d.id && (names(o, d) || !list(o.supersedes).length) && list(o.removes).some((f) => fieldsOf(rule).includes(f))).map((o) => o.id),
    })));

  const facts = {};
  const add = (d, field, value, needs) => (facts[field] ||= []).push({ doc: d.id, value, needs: list(needs), junior: JUNIOR.test(d.issued_by || "") });
  for (const d of live.filter((d) => d.kind === "student"))
    for (const f of list(d.facts)) if (!replaced(d, (o) => list(o.facts).some((x) => x.field === f.field))) add(d, f.field, f.value, f.needs);
  // A withdrawn record leaves its facts unknown, unless an earlier one stands again.
  const notices = live.filter((o) => o.withdraws);
  for (const o of notices)
    for (const d of usable.filter((d) => names(o, d) && d.kind === "student"))
      for (const f of list(d.facts)) if (!facts[f.field]) add(o, f.field, null);
  for (const f in facts) if (facts[f].some((x) => !x.junior)) facts[f] = facts[f].filter((x) => !x.junior);

  return { reqs, facts, notices: notices.filter((o) => usable.some((d) => names(o, d) && d.kind === "policy")).map((o) => o.id) };
}

// Three-valued check of one rule: pass, fail, or not settled, with the reason.
function check(rule, facts) {
  if (rule.when) {
    const body = check({ ...rule, when: undefined }, facts);
    const applies = check(Array.isArray(rule.when) ? { all: rule.when } : rule.when, facts);
    return applies.v === false || body.v === true ? { v: true } : applies.v === null ? applies : body;
  }
  if (rule.any || rule.all) {
    const parts = (rule.any || rule.all).map((r) => check(r, facts)), settles = Boolean(rule.any);
    return parts.find((p) => p.v === settles) || parts.find((p) => p.v === null) || { v: !settles };
  }
  const found = (facts[rule.field] || []).map((f) => ({ ...f, v: compare(rule.field, f.value, rule.op, rule.value) }));
  const good = found.find((f) => f.v === true), bad = found.find((f) => f.v === false), unclear = found.find((f) => f.v === null);
  if (good && bad) return { v: null, why: "conflict", field: rule.field, docs: [good.doc, bad.doc], values: [good.value, bad.value] };
  // A pending result can add a backlog but never remove one.
  if (unclear && !(bad && /backlog|arrear/.test(rule.field))) return { v: null, why: "missing", field: rule.field, docs: [unclear.doc] };
  if (!good && !bad) return { v: null, why: "missing", field: rule.field, docs: [] };
  return { v: Boolean(good), field: rule.field, values: [(good || bad).value] };
}

const within = (facts, ids) => Object.fromEntries(Object.entries(facts).map(([k, v]) => [k, v.filter((f) => [f.doc, ...f.needs].every((id) => ids.includes(id)))]));
function implies(a, b) {
  if (a.when || b.when || a.any || b.any || a.all || b.all || a.field !== b.field) return JSON.stringify(a) === JSON.stringify(b);
  if (a.op !== b.op) return false;
  return JSON.stringify(a.value) === JSON.stringify(b.value) || (/^>/.test(a.op) ? compare(a.field, a.value, ">=", b.value) === true : /^</.test(a.op) && compare(a.field, a.value, "<=", b.value) === true);
}

// Checks every rule using only the records in `ids` (all records when omitted).
export function judge(world, ids) {
  const has = (id) => !ids || ids.includes(id);
  const facts = ids ? within(world.facts, ids) : world.facts;
  const checks = world.reqs.map((r) => {
    if (ids ? r.removedBy.some(has) : r.removedBy.length) return { ...r, state: "waived" };
    const shown = has(r.doc) || world.reqs.some((q) => has(q.doc) && !q.removedBy.length && implies(q.rule, r.rule));
    if (!shown) return { ...r, state: "uncited" };
    const c = check(r.rule, facts);
    return { ...r, ...c, state: c.v === true ? "pass" : c.v === false ? "fail" : c.why };
  });
  // Two policies for the same drive that disagree, with nothing saying which one stands.
  for (const a of checks) for (const b of checks)
    if (a.state === "fail" && b.state === "pass" && a.doc !== b.doc && a.scope === "drive" && b.scope === "drive" && a.rule.field && a.rule.field === b.rule.field && !a.rule.when && !b.rule.when)
      a.clash = b.doc;
  for (const c of checks) if (c.clash) c.state = "clash";
  const decision = checks.some((c) => c.state === "fail") ? "ineligible"
    : checks.length && checks.every((c) => c.state === "pass" || c.state === "waived") ? "eligible" : "insufficient_info";
  return { decision, checks };
}

function* subsets(items, size, start = 0) {
  if (size === 0) { yield []; return; }
  for (let i = start; i <= items.length - size; i++)
    for (const rest of subsets(items, size - 1, i + 1)) yield [items[i], ...rest];
}
function smallest(candidates, proves) {
  const ids = [...new Set(candidates)];
  for (let n = 1; n <= Math.min(5, ids.length); n++) for (const s of subsets(ids, n)) if (proves(s)) return s;
  return ids.slice(0, 5);
}

// The organisers' rule: when an amended clause affects the decision, cite the amendment and the policy it amends.
// A policy that replaces another in full, or withdraws it, stands alone.
export function withOriginal(evidence, docs) {
  const policies = docs.filter((d) => d.kind === "policy" && d.status !== "draft" && d.status !== "unofficial");
  const amends = (o, d) => o.id !== d.id && (list(o.supersedes).includes(d.id) || (o.status === "correction" && d.status === "final" && !list(o.supersedes).length && (o.scope || "drive") === (d.scope || "drive")));
  const cited = policies.filter((o) => evidence.includes(o.id) && !o.replaces_all && !o.withdraws);
  const originals = policies.filter((d) => cited.some((o) => amends(o, d))).map((d) => d.id);
  return [...new Set([...evidence, ...originals])].slice(0, 5);
}

export function decide(docs, allIds = docs.map((d) => d.id)) {
  const world = resolve(docs), { decision, checks } = judge(world);
  const records = (rule) => [...conditions(rule), ...[rule.when || []].flat().flatMap(conditions)].flatMap((c) => (world.facts[c.field] || []).flatMap((f) => [f.doc, ...f.needs]));
  let evidence;
  if (decision === "eligible") {
    evidence = smallest(checks.flatMap((c) => [c.doc, ...c.removedBy, ...records(c.rule)]), (s) => judge(world, s).decision === decision);
  } else if (decision === "ineligible") {
    evidence = checks.filter((c) => c.state === "fail")
      .map((c) => smallest([c.doc, ...records(c.rule)], (s) => s.includes(c.doc) && check(c.rule, within(world.facts, s)).v === false))
      .sort((a, b) => a.length - b.length)[0];
  } else {
    const c = checks.find((c) => c.state === "clash") || checks.find((c) => c.state === "conflict") || checks.find((c) => c.state === "missing");
    if (c?.state === "clash") evidence = [c.doc, c.clash]; // the two policies are the conflict; the student's record isn't
    else if (c) evidence = [c.doc, ...c.docs];
    // No policy in force: cite the withdrawal, or the closest thing to a policy, since one ID is required.
    else evidence = [world.notices[0] ?? docs.find((d) => d.kind === "policy")?.id ?? docs[0]?.id ?? allIds[0]];
  }
  return { decision, checks, evidence: withOriginal([...new Set(evidence)], docs) };
}

// The nearest single change to a number that gives a different verdict. Each one is checked by deciding again.
export function flips(docs) {
  const base = decide(docs), world = resolve(docs), best = {};
  for (const c of world.reqs.flatMap((r) => conditions(r.rule))) {
    const now = world.facts[c.field]?.[0];
    if (typeof c.value !== "number" || typeof now?.value !== "number") continue;
    const step = /cgpa|gpa/.test(c.field) ? 0.1 : 1;
    for (const to of [c.value - step, c.value, c.value + step].map((n) => Math.round(n * 100) / 100)) {
      if (to < 0 || to === now.value) continue;
      const decision = decide(change(docs, c.field, to)).decision;
      if (decision === base.decision || decision === "insufficient_info") continue;
      if (!best[c.field] || Math.abs(to - now.value) < Math.abs(best[c.field].to - now.value)) best[c.field] = { field: c.field, from: now.value, to, decision };
    }
  }
  return Object.values(best);
}
export function change(docs, field, value) {
  const live = (resolve(docs).facts[field] || []).map((f) => f.doc);
  return docs.map((d) => (d.kind === "student" && live.includes(d.id) ? { ...d, facts: d.facts.map((f) => (f.field === field ? { ...f, value } : f)) } : d));
}
