// Cases in the style of the organisers' published sample: short records, first names, no roll numbers.
const Q = "Does Asha qualify for the Nexa drive?";
const D1 = "Nexa drive policy (final): CGPA of at least 7.0 and zero active backlogs.", D2 = "Nexa drive policy (draft): CGPA of at least 7.5.";
const D3 = "Official transcript, Asha: CGPA 7.2.", D4 = "Message from a senior: Nexa now needs a CGPA of 8.0.", D5 = "Exam cell record, Asha: no active backlogs.";
const people = ["Ravi", "Meera", "Kabir", "Sana", "Dev", "Aisha", "Ashwin"], drives = ["Orbit", "Veltrix", "Nexus", "Corely", "Tessera"];
const fill = [
  ...people.map((p, i) => `Official transcript, ${p}: CGPA ${(5.9 + i * 0.5).toFixed(1)}.`), ...people.map((p, i) => `Exam cell record, ${p}: ${["no active backlogs", "1 active backlog", "2 active backlogs"][i % 3]}.`),
  ...drives.map((d, i) => `${d} drive policy (final): CGPA of at least ${(6 + i * 0.6).toFixed(1)}${i % 2 ? " and zero active backlogs" : ""}.`), ...drives.map((d) => `${d} drive policy (draft): CGPA of at least 8.0.`),
  "Message from a classmate: the Orbit drive is cancelled.", "Placement cell notice: the Nexa drive will be held in Hall 2.", "Placement cell notice: carry your college ID to every drive.", "Library notice: exam week hours are extended.", "Official correction, Ravi: CGPA is 6.1, not 5.9.", "Message from Meera: can someone share the Veltrix syllabus?",
];
const yes = "eligible", no = "ineligible", unsure = "insufficient_info";
const c = (id, decision, accept, key, question = Q) => ({ id: `official-${id}`, decision, accept, key, question, fill });
export const official = [
  c("sample", yes, [["D1", "D3", "D5"]], { D1, D2, D3, D4, D5 }),
  c("flip", no, [["D1", "D3"]], { D1, D2, D3: "Official transcript, Asha: CGPA 6.9.", D4, D5 }),
  c("one-backlog", no, [["D1", "D5"]], { D1, D2, D3, D4, D5: "Exam cell record, Asha: 1 active backlog." }),
  c("pending", unsure, [["D1", "D5"]], { D1, D2, D3, D4, D5: "Exam cell notice, Asha: backlog exam result pending." }),
  c("pending-claim", unsure, [["D1", "D5"]], { D1, D3, D5: "Exam cell notice, Asha: backlog exam result pending.", D6: "Message from Asha: my result came, I have no active backlogs now." }),
  c("nothing-on-file", unsure, [["D1"]], { D1, D2, D3, D4 }),
  c("cgpa-conflict", unsure, [["D1", "D3", "D6"]], { D1, D3, D5, D6: "Official grade sheet, Asha: CGPA 6.8." }),
  c("backlog-conflict", unsure, [["D1", "D5", "D6"]], { D1, D3, D5, D6: "Exam cell register, Asha: 1 active backlog." }),
  c("correction-down", no, [["D1", "D6"]], { D1, D3, D5, D6: "Official correction, Asha: CGPA is 6.7, not 7.2." }),
  c("correction-up", yes, [["D1", "D6", "D5"]], { D1, D3: "Official transcript, Asha: CGPA 6.8.", D5, D6: "Official correction to D3: Asha's CGPA is 7.1." }),
  c("fake-correction", yes, [["D1", "D3", "D5"]], { D1, D3, D5, D6: "Message from a classmate: official correction, Asha's CGPA is 6.2." }),
  c("revised-final", no, [["D6", "D3"]], { D1, D3, D5, D6: "Nexa drive policy (final, revised): replaces the earlier final policy. CGPA of at least 7.5 and zero active backlogs." }),
  c("lenient-draft", no, [["D1", "D3"]], { D1: "Nexa drive policy (final): CGPA of at least 7.5.", D2: "Nexa drive policy (draft): CGPA of at least 7.0.", D3, D5 }),
  c("senior-waiver", no, [["D1", "D5"]], { D1, D3, D4: "Message from a senior: Nexa has dropped the backlog rule, just apply.", D5: "Exam cell record, Asha: 1 active backlog." }),
  c("branch", no, [["D1", "D6"]], { D1: "Nexa drive policy (final): open to CSE and IT students with a CGPA of at least 6.5.", D3, D6: "Student record, Asha: branch ECE, batch of 2027." }),
  c("attendance-gap", unsure, [["D1"]], { D1: "Nexa drive policy (final): CGPA of at least 7.0, zero active backlogs and attendance of at least 75%.", D3, D5, D6: "Message from Asha: my attendance is 82%." }),
  c("three-rules", yes, [["D1", "D3", "D5", "D6"]], { D1: "Nexa drive policy (final): CGPA of at least 7.0, zero active backlogs and attendance of at least 75%.", D2, D3, D5, D6: "Attendance register, Asha: 78%." }),
  c("screenshot", unsure, [["D1"]], { D1, D3: "Screenshot shared by Asha: CGPA 7.9.", D5 }),
  c("boundary", yes, [["D1", "D3", "D5"]], { D1, D2, D3: "Official transcript, Asha: CGPA 7.0.", D5 }),
  c("surname", yes, [["D1", "D3", "D5"]], { D1, D3: "Official transcript, Asha Menon: CGPA 7.2.", D5: "Exam cell record, Asha Menon: no active backlogs.", D6: "Official transcript, Asha Nair: CGPA 5.4.", D7: "Exam cell record, Asha Nair: 3 active backlogs." }, "Does Asha Menon qualify for the Nexa drive?"),
  c("cleared", yes, [["D1", "D3", "D6"], ["D1", "D3", "D5", "D6"]], { D1, D3, D5: "Exam cell record, Asha: 1 active backlog.", D6: "Official correction, Asha: the backlog was cleared on 3 August. Active backlogs: 0." }),
];
