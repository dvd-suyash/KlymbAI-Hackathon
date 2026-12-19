// Five full packets from tricky.json, plus variants in which one or two records change and so does the answer.
import { readFileSync } from "node:fs";
const { cases } = JSON.parse(readFileSync(new URL("./tricky.json", import.meta.url)));
const base = cases.map(({ request, expected }) => ({ id: request.case_id, decision: expected.decision, accept: [expected.evidence], request }));
const vary = (n, name, decision, accept, changes) => {
  const { request } = base[n - 1], id = `placement-0${n}-${name}`;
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
];
