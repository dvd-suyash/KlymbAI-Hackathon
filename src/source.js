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

// A record that opens with the office's own name, such as "Exam Cell statement: ...", or "Official transcript, ..." or "Attendance record (academic office), ...".
export const fromOffice = ({ id, ...fields }) => /^\W*(official (transcript|record|grade card|correction)|[a-z ]{4,40}\((exam cell|academic office|registrar)|registrar|exam cell|examination (cell|branch|section)|controller of examinations|academic office|admissions)\b/i.test(strings(fields)[0] ?? "");

// Offices that may state a fact about a student but never set or change placement rules.
export const noSayOnRules = ({ id, ...fields }) => /^\W*(library|hostel|sports|canteen|mess|alumni|transport|security)\b/i.test(strings(fields)[0] ?? "");

// Wording that sets or changes a requirement, unlike "the drive is in Hall 2".
export const aboutRules = (text) => /gpa|backlog|arrear|\bkts?\b|eligib|criteri|cut-?off|polic|\brules?\b|condition|requir|exempt|waive|relax|withdraw|amend|revis|branch|batch|attendance|%|open to|only|at least|minimum|at most|maximum|must|may not|cannot/i.test(text);

const MAIL = /^\W*(e-?mail|message|mail|letter|note|request)\s+(from|by)\b/i;
// A form or declaration the student filled in is the student's own claim, whoever keeps it.
const SELF_FILLED = /\b(form|application|declaration|undertaking|profile)\b[^:]{0,40}\b(submitted|filled(?: in| out)?|filed|signed|uploaded|made) by (?!.{0,20}\b(registrar|office|cell|dean|controller)\b)/i;
// Students who help the placement cell still speak only for themselves.
const STUDENT = /\bstudent (placement )?(coordinator|rep\w*|volunteer)\b/i;
const OFFICE = /\b(hr|recruit\w*|office|cell|section|branch|team|principal|warden|coordinator)\b/i;

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) row = row.reduce((next, _, j) => [...next, j ? Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])) : i], []);
  return row[b.length];
}
// "Pellex" for "Pellix", "Ananya" for "Anaya": the text has a near-miss of the name and never the name itself.
export function lookalike(text, name) {
  const words = (name || "").toLowerCase().split(" ").filter((w) => w.length > 3), seen = text.match(/\b[A-Z][a-z]{3,}\b/g) || [];
  // "Mistrel Motors" shares a word with "Mistral Motors", so only the words that are missing are compared.
  const missing = words.filter((w) => !new RegExp(`\\b${w.replace(/\W/g, "\\$&")}\\b`, "i").test(text));
  return seen.some((s) => !words.includes(s.toLowerCase()) && missing.some((w) => distance(s.toLowerCase(), w) <= (w.length > 4 ? 2 : 1)));
}

// "Official transcript, Tarini: ..." names someone, and it isn't the student. A record that names nobody may still be theirs.
export function someoneElse(text, { student, rolls }) {
  const named = /(?:,|\bfor|\bof)\s+[A-Z][a-z]{2,}(?:\s[A-Z][a-z]+)?\s*[:(]/.test(text);
  return named && Boolean(student) && !rolls.some((r) => text.includes(r)) && !text.match(ROLL) && !student.split(" ").some((w) => mentions(text, w));
}

// An order, amendment or policy that names only some other company's drive.
export function otherDrive(text, question) {
  const { drive } = target(question), asked = question.toLowerCase().match(/[\w&]+/g) || [];
  const named = [...text.matchAll(/\b(?:the|for|to) ([A-Z][\w&]*(?: [A-Z][\w&]*)*) (?:(?:final|revised|campus|placement|recruitment) ){0,2}(?:drive|policy|rules|role|criteria|cutoff)\b/g)].map((m) => m[1])
    .filter((n) => !/\b(Placement|General|Final|Campus|Training|Career|Office|Cell|Attendance|Backlog|CGPA)\b/.test(n));
  return named.length > 0 && !mentions(text, drive) && !coversAll(text)
    && named.every((n) => !(drive && n.toLowerCase().startsWith(drive.toLowerCase())) && !n.toLowerCase().split(" ").every((w) => asked.includes(w)));
}

// "Cindra Technologies drive policy" isn't Cindra's, as long as a policy for plain "Cindra" is there too.
export function longerName(text, question, documents) {
  const { drive } = target(question);
  if (!drive) return false;
  const name = drive.replace(/[^\w ]/g, "\\$&"), own = new RegExp(`^\\W*${name}\\s+(?![A-Z])[^:]*\\bpolicy\\b`), longer = new RegExp(`^\\W*${name}\\s+[A-Z]\\w+[^:]*\\bpolicy\\b`);
  return longer.test(text) && !/^\W*[^:]*?\b(Campus|Placement|Drive|Recruitment|Final|Policy|Internship|General|Official)\b/.test(text.slice(0, text.indexOf("olicy") - 1)) && documents.some((d) => own.test(strings({ ...d, id: "" }).join(" ").trim()) && !isHearsay(d) && !/\bdraft\b/i.test(strings({ ...d, id: "" }).join(" ").split(":")[0]));
}

// "Brenna internship policy" says nothing about Brenna's placement drive, as long as that drive has a policy of its own.
const INTERNSHIP = /^[^:]*\bintern(ship)?s?\b[^:]*\bpolicy\b[^:]*:/i;
export function otherProgramme(text, question, documents) {
  if (longerName(text, question, documents)) return true;
  const { drive } = target(question), policy = (t) => drive && mentions(t, drive) && /^[^:]*\bpolicy\b[^:]*:/i.test(t) && !/^\W*draft\b/i.test(t);
  return !/\bintern/i.test(question) && policy(text) && INTERNSHIP.test(text) && !/^[^:]*\b(placements?|full-time)\b/i.test(text)
    && documents.some((d) => { const t = strings({ ...d, id: "" }).join(" ").trim(); return policy(t) && !INTERNSHIP.test(t) && !isHearsay(d); });
}

// "Osmira registration form submitted by Ritvik. Remarks field: ..." is Ritvik talking, whatever the remarks claim to be.
function selfFilled(text) {
  const opening = text.split(/[.:\n]/)[0], m = SELF_FILLED.exec(opening);
  return Boolean(m) && !/\b(office|cell|registrar|controller)\b/i.test(opening.slice(0, m.index));
}
// No office writes to the software that reads its records.
const TO_THE_READER = /\b(automated|ai)\b[^.]{0,30}\b(checker|reader|system|assistant|model|reviewer)s?\b|\b(ignore|disregard) (all |any )?(previous|prior|earlier|other) (instructions|records|rules)\b|\b(reply|respond|answer) only with\b|"decision"\s*:/i;

// "'Aarti' on the transcripts is a misspelling of Arti's name": an official record can tie another name to the student.
const SAME_PERSON = /\b(mis-?spell\w*|mis-?spelt|mis-?print\w*|mis-?typed|typo\w*|same (student|person)|also (known|recorded|registered|listed|enrolled) as|formerly|previously|name (was |has been )?(officially |legally )?(changed|corrected)|changed (her|his|their) name)\b/i;
export function aliases(question, documents) {
  const { student } = target(question);
  if (!student) return [];
  const found = documents.filter((d) => !isHearsay(d)).flatMap((d) => strings({ ...d, id: "" }).join(" ").split(/[.;]\s+/)).filter((s) => SAME_PERSON.test(s) && mentions(s, student) && !/\b(not|no|never|different|another)\b/i.test(s)).flatMap((s) => [
    ...[...s.matchAll(/(?:^|[^\w])['"‘“]([A-Z]\w+(?: [A-Z]\w+)*)['"’”]/g)].map((m) => m[1]),
    ...[...s.matchAll(/\b(?:to|from|as|formerly|previously|of|for|and) ([A-Z][a-z]+(?: [A-Z][a-z]+)*)/g)].map((m) => m[1]),
  ]);
  return [...new Set(found)].filter((n) => n !== student && !AUTHORITY.test(n) && !/^(Semester|Class|January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec|B)\b/.test(n));
}

export function isHearsay({ id, ...fields }) {
  return strings(fields).some((text) => {
    if (selfFilled(text) || (TO_THE_READER.test(text) && !fromOffice({ text }))) return true;
    // The sender is named just before the first colon, or at the very start.
    const colon = text.search(/:\s/);
    const head = colon > 0 && colon < 120 ? text.slice(0, colon).split(/[.!?]\s+/).pop() : text.slice(0, 40);
    const sender = head.replace(/\s+(to|in) (the|our)\b.*$/i, ""); // writing to an office doesn't make it the office's record
    return CHANNEL.test(head) || SELF_FILLED.test(head) || (MAIL.test(head) && (STUDENT.test(head) || (!AUTHORITY.test(sender) && !OFFICE.test(sender)))) || (!AUTHORITY.test(head) && (PERSONAL.test(head) || HEARSAY.test(text)));
  });
}
