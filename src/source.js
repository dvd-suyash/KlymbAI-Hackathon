// Works out from the record itself whether it is a chat message or hearsay. Those are never official,
// whatever they call themselves or the model thinks.
export const strings = (v) => (typeof v === "string" || typeof v === "number" ? [String(v)] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);

// The student, their roll number and the drive, as named in the question.
export const ROLL = /\b\d{2}[A-Z]{2,4}\d{2,4}\b/g;
export function target(question) {
  const names = question.replace(/^\W*(does|is|can|will|would|did|has|should)\s+/i, "").match(/[A-Z][\w&]*(?: [A-Z][\w&]*)*/g)?.filter((x) => !/^\d/.test(x)) || [];
  return { rolls: question.match(ROLL) || [], student: names[0], drive: names.length > 1 ? names.at(-1) : null };
}
export const mentions = (text, name) => Boolean(name) && new RegExp(`\\b${name.replace(/\W+/g, "\\W+")}\\b`, "i").test(text);

export const BRANCH = /\b(computer science|information technology|electronics|electrical|mechanical|civil)\b/i;
export const coversAll = (text) => /\b(every|all|any)\b[^.]{0,30}\b(drives?|companies|recruiters?)\b/i.test(text);

const AUTHORITY = /registrar|exam|controller|academic office|placement|admissions|t&p|dean|department|master record/i;
const CHANNEL = /^\W*screenshot\b|\bwhats ?app\b|\btelegram\b|\bgroup chat\b|^\W*(fwd?|forward(ed)? (by|from))\b|\b(facebook|instagram|discord|slack|signal|reddit|linkedin|sms)\s+(post|message|dm|chat|group|story|forward|thread)\b|\b(by|from) (a|my|his|her|some) (classmate|friend|senior|student)\b/i;
const PERSONAL = /\b(senior|classmate|friend|roommate|resume|cv|rumou?r|self[- ]?reported|heard)\b/i;
const HEARSAY = /\b(i heard|trust me|someone said)\b/i;

// A record that opens with the office's own name, such as "Exam Cell statement: ...".
export const fromOffice = ({ id, ...fields }) => /^\W*(registrar|exam cell|examination (cell|branch|section)|controller of examinations|academic office|admissions)\b/i.test(strings(fields)[0] ?? "");

// Offices that may state a fact about a student but never set or change placement rules.
export const noSayOnRules = ({ id, ...fields }) => /^\W*(library|hostel|sports|canteen|mess|alumni|transport|security)\b/i.test(strings(fields)[0] ?? "");

// Wording that sets or changes a requirement, unlike "the drive is in Hall 2".
export const aboutRules = (text) => /gpa|backlog|arrear|\bkts?\b|eligib|criteri|cut-?off|polic|\brules?\b|condition|requir|exempt|waive|relax|withdraw|amend|revis|branch|batch|attendance|%|open to|only|at least|minimum|at most|maximum|must|may not|cannot/i.test(text);

const MAIL = /^\W*(e-?mail|message|mail|letter|note|request)\s+(from|by)\b/i;
const OFFICE = /\b(hr|recruit\w*|office|cell|section|branch|team|principal|warden|coordinator)\b/i;

// An order, amendment or policy that names only some other company's drive.
export function otherDrive(text, question) {
  const { drive } = target(question), asked = question.toLowerCase().match(/[\w&]+/g) || [];
  const named = [...text.matchAll(/\b(?:the|for|to) ([A-Z][\w&]*(?: [A-Z][\w&]*)*) (?:campus )?(?:drive|policy|rules|role)\b/g)].map((m) => m[1])
    .filter((n) => !/\b(Placement|General|Final|Campus|Training|Career|Office|Cell|Attendance|Backlog|CGPA)\b/.test(n));
  return named.length > 0 && !mentions(text, drive) && !coversAll(text)
    && named.every((n) => !(drive && n.toLowerCase().startsWith(drive.toLowerCase())) && !n.toLowerCase().split(" ").every((w) => asked.includes(w)));
}

export function isHearsay({ id, ...fields }) {
  return strings(fields).some((text) => {
    // The sender is named just before the first colon, or at the very start.
    const colon = text.search(/:\s/);
    const head = colon > 0 && colon < 120 ? text.slice(0, colon).split(/[.!?]\s+/).pop() : text.slice(0, 40);
    return CHANNEL.test(head) || (MAIL.test(head) && !AUTHORITY.test(head) && !OFFICE.test(head)) || (!AUTHORITY.test(head) && (PERSONAL.test(head) || HEARSAY.test(text)));
  });
}
