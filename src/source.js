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

export const coversAll = (text) => /\b(every|all|any)\b[^.]{0,30}\b(drives?|companies|recruiters?)\b/i.test(text);

const AUTHORITY = /registrar|exam|controller|academic office|placement|admissions|t&p|dean|department|master record/i;
const CHANNEL = /\bwhats ?app\b|\btelegram\b|\bgroup chat\b|^\W*(fwd?|forward(ed)? (by|from))\b|\b(facebook|instagram|discord|slack|signal|reddit|linkedin|sms)\s+(post|message|dm|chat|group|story|forward|thread)\b|\b(by|from) (a|my|his|her|some) (classmate|friend|senior|student)\b/i;
const PERSONAL = /\b(senior|classmate|friend|roommate|resume|cv|rumou?r|self[- ]?reported|heard)\b/i;
const HEARSAY = /\b(i heard|trust me|someone said)\b/i;

export function isHearsay({ id, ...fields }) {
  return strings(fields).some((text) => {
    // The sender is named just before the first colon, or at the very start.
    const colon = text.search(/:\s/);
    const head = colon > 0 && colon < 120 ? text.slice(0, colon).split(/[.!?]\s+/).pop() : text.slice(0, 40);
    return CHANNEL.test(head) || (!AUTHORITY.test(head) && (PERSONAL.test(head) || HEARSAY.test(text)));
  });
}
