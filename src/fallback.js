// Last resort when no model answers. Reads common wording only, and adds an unreadable condition
// rather than guess, so that it leans towards "insufficient_info".
import { aboutRules, BRANCH, coversAll, isHearsay, mentions, ROLL, strings, target } from "./source.js";

// "The message giving Asha a 6.4 is false": the number in it is the rumour, not the record.
const DENIED = /\b(message|rumou?r|screenshot|claim|post|forward|image|notice)\b.*\b(is|are|was|were) (false|fake|untrue|fabricated|baseless|not genuine)\b/i;
const COUNT = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4 };
const first = (t, ...patterns) => { for (const p of patterns) { const m = t.match(p); if (m) return m[1]; } };

function measures(text) {
  const t = text.replace(/\bsgpa\D{0,32}?\d+(\.\d+)?/g, " "); // one semester's average is not the CGPA
  const n = (v) => (v === undefined ? undefined : Number(v));
  return {
    cgpa: n(first(t, /gpa\D{0,32}?(\d{1,2}(?:\.\d+)?)(?!\s*%)/, /(\d{1,2}(?:\.\d+)?)\s*c?gpa/)),
    tenth_percent: n(first(t, /(\d+(?:\.\d+)?)\s*% in (?:class )?(?:10|x)\b/, /class 10\D{0,20}(\d+(?:\.\d+)?)\s*%/)),
    twelfth_percent: n(first(t, /(\d+(?:\.\d+)?)\s*% in (?:class )?(?:12|xii)\b/, /class 12\D{0,20}(\d+(?:\.\d+)?)\s*%/)),
    attendance_percent: n(first(t, /attendance\D{0,40}(\d+(?:\.\d+)?)\s*%/)),
    graduation_year: n(first(t, /graduat\w*\D{0,10}(20\d\d)/)),
  };
}
const NONE = /\b(no|zero|0|without|any)\s+(?:\w+\s+)?(?:backlogs?|arrears?|kts?|papers)\b|\bnone remain|\bnothing outstanding/;
function backlogs(t) {
  if (NONE.test(t)) return 0;
  const n = first(t, /backlogs?(?: allowed)?\s*[:=]\s*(\d+)/, /\b(\d{1,2}|an?|one|two|three|four)\s+(?:\w+\s+)?(?:backlogs?|arrears?|kts?|papers?)\b/);
  return n === undefined ? undefined : COUNT[n] ?? Number(n);
}

export function readWithCode(question, documents) {
  const { rolls, student, drive } = target(question);
  const out = [];
  for (const d of documents) {
    const { id, ...fields } = d;
    const raw = strings(fields).join(" . ").replace(/\s+/g, " ");
    const theirs = raw.match(ROLL) || [];
    const about = theirs.length && rolls.length ? theirs.some((r) => rolls.includes(r)) : mentions(raw, student);
    const general = coversAll(raw);
    if (!about && !mentions(raw, drive) && !general) continue;
    const t = raw.split(/(?<=[.!?;])\s+/).filter((part) => !DENIED.test(part)).join(" ").replace(ROLL, " ").toLowerCase()
      .replace(/\b(with )?cgpa (is )?(converted|multiplied)[^.;]*?[×x*] ?\d+(\.\d+)?( ?[-−–+] ?\d+(\.\d+)?)?/g, " "); // settle.js applies the formula
    const status = isHearsay(d) || /^\W*(e-?mail|message|mail|note)\b|\bi think\b/.test(t) ? "unofficial"
      : /\b(draft|proposed|for comment|for discussion|tentative)\b/.test(t) ? "draft"
      : /\b(correct(ion|ed)|erratum|amend\w*|replaces|revised)\b/.test(t) ? "correction" : about ? "official" : "final";
    const base = { id, status, supersedes: documents.map((x) => x.id).filter((x) => x !== id && /\d/.test(x) && new RegExp(`\\b${x.replace(/\W/g, "\\$&")}\\b`).test(raw)) };
    const found = measures(t), count = backlogs(t);
    if (about) {
      const facts = Object.entries(found).filter(([, v]) => v !== undefined).map(([field, value]) => ({ field, value }));
      if (count !== undefined) facts.push({ field: "active_backlogs", value: count });
      if (/\bwithdrawn|recalculated|withheld/.test(t)) facts.push({ field: "cgpa", value: null });
      else if (/\b(pending|awaited)\b/.test(t) && !facts.length) facts.push({ field: /backlog|arrear/.test(t) ? "active_backlogs" : "cgpa", value: null });
      const branch = first(t, BRANCH, /\bbranch:? (cse|it|ece|eee|ee|me|ce)\b/);
      if (branch) facts.push({ field: "branch", value: branch });
      if (facts.length) out.push({ ...base, kind: "student", facts });
      continue;
    }
    const rules = Object.entries(found).filter(([, v]) => v !== undefined)
      .map(([field, value]) => ({ field, op: field === "graduation_year" ? "==" : /\b(strictly|above|more than|exceed)/.test(t) ? ">" : ">=", value }));
    if (count !== undefined) rules.push({ field: "active_backlogs", op: "<=", value: count });
    const open = raw.match(/open to ((?:[A-Z]{2,4}(?:, | and | or )?)+)/);
    if (open) rules.push({ field: "branch", op: "in", value: open[1].match(/[A-Z]{2,4}/g) });
    // Wording this reader can't interpret: give up on the whole record instead of half-reading it.
    if (/\b(or at least|either|unless|except|exempt\w*|waive\w*|removed|respectively|cannot|may not|withdrawn|only)\b|;/.test(t) || (t.match(/gpa/g) || []).length > 1) rules.splice(0, rules.length, { field: "unreadable_condition", op: "==", value: true });
    if ((rules.length && aboutRules(raw)) || status === "draft") out.push({ ...base, kind: "policy", scope: general ? "general" : "drive", replaces_all: /\bin full\b/.test(t), rules });
  }
  return out;
}
