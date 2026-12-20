// Twenty full packets from tricky.json to tricky4.json, plus variants in which one or two records change and so does the answer.
import { readFileSync } from "node:fs";
const cases = ["./tricky.json", "./tricky2.json", "./tricky3.json", "./tricky4.json"].flatMap((f) => JSON.parse(readFileSync(new URL(f, import.meta.url))).cases);
const base = cases.map(({ request, expected }) => ({ id: request.case_id, decision: expected.decision, accept: [expected.evidence], request }));
const vary = (n, name, decision, accept, changes) => {
  const { request } = base[n - 1], id = `${request.case_id}-${name}`;
  return { id, decision, accept, request: { ...request, case_id: id, documents: request.documents.map((d) => ({ ...d, text: changes[d.id] ?? d.text })) } };
};
const DULL = "Canteen notice: the juice counter reopens on Monday.";
export const tricky = [
  ...base,
  vary(1, "low-semester", "eligible", [["D11", "D26", "D8"]], { D18: "Semester 6 grade card (exam cell), Tara: SGPA 6.1.", D26: "Official transcript, Tara: CGPA 7.3 after six semesters." }),
  vary(1, "only-semester", "insufficient_info", [["D11"]], { D26: DULL }),
  vary(2, "own-correction", "ineligible", [["D10", "D25"]], { D25: "Official correction issued by the Controller of Examinations, Rohan: CGPA corrected from 7.3 to 6.8 after a Semester 5 grade-entry error." }),
  vary(3, "only-other-company", "ineligible", [["D7", "D18"]], { D9: "Official correction to the Pellex final policy, issued by the Training and Placement Officer on 2 Dec: no more than one active backlog; 'zero' was an error.", D5: "Pellex drive policy (final): CGPA of at least 7.0 and zero active backlogs.", D15: DULL }),
  vary(3, "corrected-again", "ineligible", [["D27", "D18"], ["D7", "D18"]], { D27: "Official correction to the Pellix final policy, issued by the Training and Placement Officer on 6 Dec, replacing the 28 Nov correction: zero active backlogs." }),
  vary(4, "unknown-course", "insufficient_info", [["D9", "D14"]], { D21: DULL }),
  vary(4, "credit-course", "ineligible", [["D9", "D14", "D21"]], { D21: "Academic regulations (Dean Academics): HS110 Constitution of India carries 2 credits." }),
  vary(4, "core-course", "eligible", [["D9", "D12", "D14", "D21"]], { D9: "Trellon drive policy (final): CGPA of at least 7.5 and no active backlog in any core course.", D21: "Academic regulations (Dean Academics): HS110 Constitution of India is an open elective, not a core course." }),
  vary(4, "two-courses", "ineligible", [["D9", "D14", "D27"]], { D14: "Exam cell record, Meera: two active backlogs (HS110, ME204).", D27: "Academic regulations (Dean Academics): ME204 Thermodynamics carries 4 credits." }),
  vary(5, "low-attendance", "ineligible", [["D22", "D9"]], { D9: "Attendance record (academic office), Anaya: 74% in Semester 7." }),
  vary(6, "one-drive", "eligible", [["D17", "D14", "D5", "D25"]], { D25: "Placement cell registration record (2 Jan), Varun: registered for Halcyon." }),
  vary(6, "cancelled", "eligible", [["D17", "D14", "D5", "D30"]], { D30: "Placement cell registration record (4 Jan), Varun: Halcyra registration cancelled; registered for Halcyon only." }),
  vary(6, "no-record", "insufficient_info", [["D17"]], { D25: DULL }),
  vary(7, "released", "eligible", [["D18", "D21", "D3"]], { D21: "Exam cell record, Isha: revaluation complete; her CGPA after Semester 6 is 7.4." }),
  vary(7, "backlog-anyway", "ineligible", [["D18", "D3"]], { D3: "Exam cell record, Isha: one active backlog (EC301)." }),
  vary(8, "lower-still", "ineligible", [["D17", "D6"]], { D6: "Official correction (Controller of Examinations, 10 Dec), Kavya: the 3 Dec correction to her record contained an error. Kavya's CGPA is 6.9." }),
  vary(9, "kinder-formula", "eligible", [["D23", "D12", "D6"]], { D23: "Vantro drive policy (final): an aggregate of at least 65% and zero active backlogs. CGPA is converted to a percentage as CGPA × 9.5." }),
  vary(9, "formula-elsewhere", "ineligible", [["D23", "D12", "D25"]], { D23: "Vantro drive policy (final): an aggregate of at least 65% and zero active backlogs.", D25: "Academic regulations (Dean Academics): a CGPA is converted to a percentage as (CGPA − 0.75) × 10." }),
  vary(9, "no-formula", "insufficient_info", [["D23"], ["D23", "D12"]], { D23: "Vantro drive policy (final): an aggregate of at least 65% and zero active backlogs." }),
  vary(9, "exactly", "eligible", [["D23", "D12", "D6"]], { D23: "Vantro drive policy (final): an aggregate of at least 63.5% and zero active backlogs. CGPA is converted to a percentage as (CGPA − 0.75) × 10." }),
  vary(10, "near-name", "eligible", [["D17", "D11", "D5"], ["D17", "D11", "D13"]], { D13: DULL, D24: "Exam cell record (2 Jan): students with active backlogs, who may therefore sit the January supplementary exam: Kiran, Farhan, Divya, Rohit." }),
  vary(10, "only-the-list", "ineligible", [["D17", "D24"]], { D5: DULL }),
  vary(10, "cleared-list", "eligible", [["D17", "D11", "D13"]], { D5: DULL, D13: "Exam cell record (2 Jan): students cleared to collect degree-verification forms, having no active backlogs: Diya, Arjun, Sana.", D24: DULL }),
  vary(10, "one-allowed", "insufficient_info", [["D17", "D24"]], { D5: DULL, D17: "Quintar drive policy (final): CGPA of at least 7.0 and no more than one active backlog." }),
];
