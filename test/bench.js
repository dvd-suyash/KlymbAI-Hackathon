// node test/bench.js <base-url> <model>... : models run side by side, cases one at a time per model.
// ONLY=id,id limits the cases; REPEAT=n runs each one n times.
import { cases as all, packet, score } from "./cases.js";
const only = process.env.ONLY?.split(",");
const cases = all.filter((c) => !only || only.includes(c.id)).flatMap((c) => Array(Number(process.env.REPEAT || 1)).fill(c));
const [base, ...models] = process.argv.slice(2);
await Promise.all(models.map(async (model) => {
  const lines = []; let total = 0, neurons = 0, failed = 0, done = 0; const ms = [];
  for (const c of cases) {
    const res = await fetch(base, { method: "POST", body: JSON.stringify({ model, ...packet(c) }) });
    const out = await res.json().catch(() => ({ errors: ["server error " + res.status] }));
    done++;
    if (out.reader !== model) { failed++; lines.push(`  FAIL ${c.id}: ${out.errors}`.slice(0, 260)); if (failed === 2) { lines.push("  stopped after 2 failures"); break; } continue; }
    const s = score(c, out); total += s; neurons += out.neurons || 0; ms.push(out.ms);
    if (s < 100) lines.push(`  ${s} ${c.id}: got ${out.decision} [${out.evidence}] want ${c.decision} ${JSON.stringify(c.accept)} docs=${JSON.stringify(out.docs)}`.slice(0, 900));
  }
  ms.sort((a, b) => a - b);
  console.log([`${model}: ${done} tried, ${failed} failed, total ${total}/${cases.length * 100}, neurons/case ${(neurons / (ms.length || 1)).toFixed(0)}, ms median ${ms[ms.length >> 1]} max ${ms.at(-1)}`, ...lines].join("\n"));
}));
