// Facts that have to be worked out or looked up, rather than read off one record. Plain code does this after any reader:
// names in an office's list, a CGPA turned into a percentage, and registration for a drive that rules this one out.
import { conditions } from "../public/engine.js";
import { coversAll, isHearsay, mentions, otherDrive, ROLL, strings, target } from "./source.js";

const words = (d) => strings({ ...d, id: "" }).join(" ").trim();
const counts = (d) => d.status !== "draft" && d.status !== "unofficial";
const set = (out, id, fact) => {
  let d = out.find((x) => x.id === id && x.kind === "student");
  if (!d) out.push(d = { id, kind: "student", status: "official", issued_by: null, date: null, supersedes: [], facts: [] });
  d.facts = [...d.facts.filter((f) => f.field !== fact.field), { quote: "", byCode: true, ...fact }];
  return d;
};

// "Students with active backlogs: Kiran, Diya, Rohit". Says whether the student is on it and what that means.
function listed(text, { student, rolls }) {
  const at = text.lastIndexOf(": "), head = text.slice(0, at), names = text.slice(at + 2).split(/,|;|\band\b/);
  if (at < 0 || names.length < 2 || !/\b(students|candidates)\b/i.test(head) || !/backlog|arrear/i.test(head)) return null;
  if (!names.some((n) => mentions(n, student) && (!n.match(ROLL) || !rolls.length || n.match(ROLL).some((r) => rolls.includes(r))))) return null;
  if (/\b(no|zero|without( any)?) (active |pending )?(backlog|arrear)/i.test(head)) return "none";
  return /\b(cleared|past|former)\b/i.test(head) ? null : "some";
}

const N = "(\\d+(?:\\.\\d+)?)", TIMES = "\\s*(?:[×x*]|multiplied by)\\s*";
const SHIFTED = new RegExp(`\\(\\s*cgpa\\s*[-−–]\\s*${N}\\s*\\)${TIMES}${N}`, "i");
const SCALED = new RegExp(`cgpa${TIMES}${N}(?:\\s*([-−–+])\\s*${N})?`, "i");
export function conversion(text) {
  let m = text.match(SHIFTED);
  if (m) return (g) => (g - m[1]) * m[2];
  m = text.match(SCALED) || text.match(new RegExp(`multiply(?:ing)? (?:the |your )?cgpa by ${N}`, "i"));
  return m ? (g) => g * m[1] + (m[3] ? (m[2] === "+" ? 1 : -1) * m[3] : 0) : null;
}

const PERCENT = /\baggregate\b[^.%]{0,40}?(\d+(?:\.\d+)?)\s*%|(\d+(?:\.\d+)?)\s*%\s*aggregate/i;
function convert(out, official, question) {
  const { drive } = target(question), students = out.filter((d) => d.kind === "student" && counts(d));
  if (students.some((d) => d.facts.some((f) => f.field === "aggregate_percent" && f.value !== null))) return;
  for (const policy of out.filter((d) => d.kind === "policy" && counts(d))) {
    const text = words(official.find((d) => String(d.id) === policy.id) || {}), cutoff = text.match(PERCENT);
    if (!cutoff) continue;
    let formula = conversion(text), needs = [];
    if (!formula) {
      // Or the university's own formula. Another company's doesn't count.
      const others = official.filter((d) => conversion(words(d)) && !/\bdraft\b/i.test(words(d)) && (mentions(words(d), drive) || coversAll(words(d)) || !/\bdrive\b/i.test(words(d))) && !otherDrive(words(d), question));
      if (others.length !== 1) continue;
      formula = conversion(words(others[0]));
      needs = [String(others[0].id)];
    }
    // One rule on the percentage, in place of however the reader put it.
    const about = (r) => conditions(r).every((c) => /aggregate|^percent|twelfth|gpa|unreadable/.test(c.field));
    const separate = /cgpa (of|at least|above|not below)/i.test(text) ? policy.rules.filter((r) => r.field === "cgpa") : [];
    const twelfth = /\b(12|12th|xii|twelfth)\b/i.test(text) ? policy.rules.filter((r) => r.field === "twelfth_percent") : [];
    policy.rules = [{ field: "aggregate_percent", op: ">=", value: Number(cutoff[1] ?? cutoff[2]) }, ...separate, ...twelfth, ...policy.rules.filter((r) => !about(r))];
    for (const d of students) {
      const g = d.facts.find((f) => f.field === "cgpa");
      if (g) set(out, d.id, { field: "aggregate_percent", value: typeof g.value === "number" ? Math.round(formula(g.value) * 1e4) / 1e4 : null, quote: g.quote, needs });
    }
    return;
  }
}

// "Students registered for the Halcyra drive are not eligible": look in the office's registration records.
function registrations(out, official, who) {
  for (const policy of out.filter((d) => d.kind === "policy" && counts(d))) {
    const text = words(official.find((d) => String(d.id) === policy.id) || {});
    // A reader may leave this rule out, which would let everyone pass it.
    const barred = text.match(/\bregistered for (?:the )?([A-Z][a-z]+)\b[^.]*\b(?:not eligible|ineligible|may not|cannot|barred)\b/)?.[1];
    if (barred && !policy.rules.flatMap(conditions).some((c) => c.field.toLowerCase().includes(barred.toLowerCase()))) policy.rules.push({ field: `registered_for_${barred.toLowerCase()}`, op: "==", value: false });
    for (const rule of policy.rules.flatMap(conditions).filter((c) => /regist/.test(c.field) && typeof c.value === "boolean")) {
      const other = (text.match(/\b[A-Z][a-z]{3,}\b/g) || []).find((w) => rule.field.toLowerCase().includes(w.toLowerCase()) && !mentions(who.drive || "", w));
      if (!other) continue;
      const found = official.filter((d) => /\bregist(ered|ration)\b/i.test(words(d)) && mentions(words(d), who.student) && String(d.id) !== policy.id
        && (!words(d).match(ROLL) || !who.rolls.length || words(d).match(ROLL).some((r) => who.rolls.includes(r))));
      const on = (d) => new RegExp(`registered for [^.;]*\\b${other}\\b`, "i").test(words(d));
      const off = (d) => new RegExp(`\\b${other}\\b[^.;]*\\b(cancel\\w*|removed|withdrawn|dropped)\\b|\\bnot registered for [^.;]*\\b${other}\\b`, "i").test(words(d));
      for (const d of found) if (off(d) || on(d) || /registered for/i.test(words(d))) set(out, String(d.id), { field: rule.field, value: !off(d) && on(d) });
      for (const d of found.filter(off)) { const x = out.find((o) => o.id === String(d.id)); x.supersedes = [...new Set([...x.supersedes, ...found.filter(on).filter((o) => !off(o)).map((o) => String(o.id))])]; }
    }
  }
}

export function settle(out, documents, question) {
  const who = target(question), official = documents.filter((d) => !isHearsay(d) && !/^\W*draft\b/i.test(words(d)));
  const caps = out.filter((d) => d.kind === "policy" && counts(d)).flatMap((d) => d.rules.flatMap(conditions)).filter((c) => /backlog/.test(c.field)).map((c) => c.value);
  for (const d of official) {
    const is = listed(words(d), who);
    // Being listed means at least one: enough to fail "none allowed", but not to settle a higher limit.
    if (is) set(out, String(d.id), { field: "active_backlogs", value: is === "none" ? 0 : caps.every((v) => v === 0) ? 1 : null });
  }
  convert(out, official, question);
  registrations(out, official, who);
}
