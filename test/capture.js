// node test/capture.js <base-url> : saves real reader output for the page's sample cases.
import { writeFileSync } from "node:fs";
import { cases, packet } from "./cases.js";
const titles = { demo: "The demo case", "fake-correction": "A fake correction", injection: "“Ignore the rule”", amendment: "The cutoff moved", conflict: "Records disagree" };
const samples = [];
for (const [id, title] of Object.entries(titles)) {
  const c = cases.find((x) => x.id === id), p = packet(c);
  // Number records D1 to D30; the demo keeps the IDs used in the problem statement.
  const fixed = id === "demo" ? { K1: "D1", K2: "D2", K3: "D3", K4: "D5" } : {};
  const free = p.documents.map((_, i) => `D${i + 1}`).filter((x) => !Object.values(fixed).includes(x));
  const rename = Object.fromEntries(p.documents.map((d) => [d.id, fixed[d.id] ?? free.shift()]));
  p.documents = p.documents.map((d) => ({ ...d, id: rename[d.id] })).sort((a, b) => a.id.slice(1) - b.id.slice(1));
  const out = await (await fetch(`${process.argv[2]}/api/context-war?trace`, { method: "POST", body: JSON.stringify(p) })).json();
  const right = out.decision === c.decision && c.accept.some((a) => a.map((k) => rename[k]).sort().join() === [...out.evidence].sort().join());
  console.log(right ? "ok  " : "WRONG", id, out.decision, out.evidence?.join(), out.trace?.reader);
  if (!right) process.exit(1);
  samples.push({ ...p, title, docs: out.trace.docs });
}
writeFileSync(new URL("../public/samples.json", import.meta.url), JSON.stringify(samples));
