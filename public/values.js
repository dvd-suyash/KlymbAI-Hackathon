// Compares a recorded value with a rule's value. Returns true, false, or null when they can't be compared:
// a value we can't understand must never count as a failed rule.
const ZERO = /^(none|nil|zero|no|false)$/;

function number(v) {
  if (typeof v === "number") return v;
  if (v === false) return 0;
  const s = String(v).trim().toLowerCase();
  if (ZERO.test(s)) return 0;
  const m = s.match(/^(-?\d+(?:\.\d+)?)\s*(%|percent|\/\s*10(?:\.0+)?|cgpa|gpa|lpa|years?|months?|marks|backlogs?|arrears?)?\+?$/);
  return m ? Number(m[1]) : null;
}
export function date(v) {
  const s = String(v ?? "").trim();
  if (!/\b(19|20)\d\d\b/.test(s) || !/[-/ ]/.test(s)) return null;
  const t = Date.parse(/^\d{4}-\d\d-\d\d$/.test(s) ? s : `${s} UTC`);
  return isNaN(t) ? null : t;
}
// A count answers a yes/no rule: one published paper means yes, 0 means no.
const truth = (v) => (/^\d+$/.test(v) ? Number(v) > 0 : /^(true|yes|y)$/i.test(v) ? true : /^(false|no|n)$/i.test(v) ? false : null);

const BRANCHES = [
  ["aiml", /^(ai|ai ?ml|artificial intelligence.*|machine learning)$/], ["ds", /^(ds|data science)$/],
  ["cse", /^(cse|cs|computers?|computer science)( .*)?$/], ["it", /^(it|information technology)$/],
  ["ece", /^(ece|ec|electronics communications?|electronics)$/], ["eee", /^(eee|electrical electronics)$/], ["ee", /^(ee|electrical)$/],
  ["me", /^(me|mech|mechanical)$/], ["ce", /^(ce|civil)$/], ["che", /^(che|chemical)$/], ["bt", /^(bt|biotech|biotechnology)$/],
];
function branch(v) {
  const s = String(v).toLowerCase().replace(/\./g, "").replace(/[^a-z0-9]+/g, " ").trim()
    .replace(/\b(btech|b tech|mtech|m tech|be|bachelor|master|technology(?= in)|dept|department|branch|engineering|engg|eng|and|of|in|students?)\b/g, " ")
    .replace(/\s+/g, " ").trim().replace(/ [a-d]$/, "");
  return BRANCHES.find(([, re]) => re.test(s))?.[0] ?? s;
}
const plain = (v) => String(v).toLowerCase().replace(/[^\p{L}\p{N}.+#]+/gu, " ").trim();

function same(field, v, t) {
  if (typeof t === "number") { const n = number(v); return n === null ? null : n === t; }
  if (typeof t === "boolean" || typeof v === "boolean") { const a = truth(String(v)), b = truth(String(t)); return a === null || b === null ? null : a === b; }
  if (/branch|department|stream|discipline/.test(field)) {
    const a = branch(v), b = branch(t);
    if (a === b) return true;
    // Overlapping but unrecognised names ("Electronics Instrumentation" vs "Electronics") are unclear, not a mismatch.
    const known = (x) => BRANCHES.some(([k]) => k === x);
    return known(a) && known(b) ? false : a.split(" ").some((w) => w.length > 2 && b.split(" ").includes(w)) ? null : false;
  }
  const n = number(v), m = number(t);
  return n !== null && m !== null ? n === m : plain(v) === plain(t);
}

export function compare(field, value, op, target) {
  if (value === null || value === undefined) return null;
  if (op === "in" || op === "not_in" || op === "==" || op === "!=") {
    const list = Array.isArray(target) ? target : typeof target === "string" && op.endsWith("in") ? target.split(/\s*(?:,|\/|\bor\b|\band\b)\s*/).filter(Boolean) : [target];
    const results = [value].flat().flatMap((v) => list.map((t) => same(field, v, t)));
    const hit = results.includes(true) ? true : results.includes(null) ? null : false;
    return hit === null ? null : op === "in" || op === "==" ? hit : !hit;
  }
  let a = date(value), b = date(target);
  if (a === null || b === null) { a = number(value); b = number(target); }
  if (a === null || b === null || Array.isArray(value)) return null;
  if (/cgpa|gpa/.test(field) && (a > 10) !== (b > 10)) return null; // a percentage against a 10-point cutoff
  return op === ">=" ? a >= b : op === ">" ? a > b : op === "<=" ? a <= b : op === "<" ? a < b : null;
}
