// node test/live.js <base-url> : scores cases on a running server like the organisers do, four at a time.
// ONLY=id,id limits the cases; REPEAT=n runs each one n times. SET=hard, SET=official, SET=tricky or SET=unseen uses another set. Exits 1 unless every run scores 100.
import { cases, packet, score } from "./cases.js";
import { hard } from "./hard.js";
import { official } from "./official.js";
import { tricky } from "./tricky.js";
import { unseen } from "./unseen.js";
import { unseen2 } from "./unseen2.js";
const all = { hard, official, tricky, unseen, unseen2 }[process.env.SET] || cases;
const base = process.argv[2], only = process.env.ONLY?.split(",");
const queue = all.filter((c) => !only || only.includes(c.id)).flatMap((c) => Array(Number(process.env.REPEAT || 1)).fill(c));
const runs = queue.length;
let total = 0, neurons = 0, second = 0;
const ms = [];
async function worker() {
  for (let c; (c = queue.shift()); ) {
    const t = Date.now();
    const res = await fetch(`${base}/api/context-war?trace&fresh`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(packet(c)), signal: AbortSignal.timeout(120000) });
    const out = await res.json();
    ms.push(Date.now() - t); if ((out.trace?.calls || 1) > 1) second++;
    const s = out.decision ? score(c, out) : 0;
    total += s; neurons += out.trace?.neurons || 0;
    if (/neurons|quota|4006/i.test(String(out.trace?.errors))) { console.log("STOPPED: free AI allowance used up", String(out.trace.errors).slice(0, 200)); process.exit(2); }
    console.log(`${String(s).padStart(3)} ${c.id}: ${out.decision} [${out.evidence}] via ${out.trace?.reader}`, out.trace?.errors?.length ? String(out.trace.errors).slice(0, 300) : "");
    if (s < 100) console.log("    ", JSON.stringify({ want: [c.decision, c.accept], docs: out.trace?.docs, error: out.error }));
  }
}
await Promise.all([1, 2, 3, 4].map(worker));
ms.sort((a, b) => a - b);
console.log(`median ${ms[ms.length >> 1]} ms, slowest ${ms.at(-1)} ms, second opinion used ${second} times`);
console.log(`average ${(total / runs).toFixed(1)} over ${runs} runs, neurons ${neurons.toFixed(0)}`);
process.exitCode = total === runs * 100 ? 0 : 1;
