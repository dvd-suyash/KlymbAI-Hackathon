// Dev only, never deployed: runs one case through one chosen model with no fallback.
import { read } from "../src/reader.js";
import { decide } from "../public/engine.js";
export default {
  async fetch(req, env) {
    const { model, question, documents } = await req.json();
    const t = Date.now();
    const r = await read(env, question, documents, model);
    return Response.json({ ...decide(r.docs, documents.map((d) => d.id)), ...r, ms: Date.now() - t });
  },
};
