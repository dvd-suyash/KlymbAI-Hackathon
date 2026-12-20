# Pull the Proof

An entry for **Problem 1, Context War** (Klymb Vibe Code Hackathon).

Given a question and a packet of records, it decides whether a student qualifies for a campus drive and cites the fewest records that prove it. On the page, red tape ties the verdict to the records that prove it. Pull one out and the tape breaks; edit a fact and the verdict is stamped again.

- Live: https://context-war.suyashdwivedi.workers.dev
- Deployed commit: `7f45fc5` (later commits change only this README and the AI-usage log)

## How it works

1. **Filter (code).** Chats, hearsay, personal emails and forms the student filled in are set aside, so no model ever sees them (`src/source.js`). So are policies for companies with a similar name. An official record saying that another spelling or a former name is the student's is followed.
2. **Three independent looks, at the same time.**
   - **Reader** (`src/reader.js`): Gemini 3.1 Flash-Lite turns records into facts. Code gives it a checklist of records it must cover, and it must quote the words behind every student fact.
   - **Checker** (`src/check.js`): GLM-4.7-Flash lists every requirement in plain words and settles them one by one. It copes with rules the reader has no fields for, such as a rank or a gap year, and it comes from a different company, so it is less likely to share the reader's mistakes. Code compares the numbers and works out ages from dates of birth.
   - **Decision model**: Gemini Decision 2 picks a verdict and, in the same call, says for each record whether the proof needs it.
3. **Compare (code).**
   - If the reader and the decision model agree, the answer is ready and nobody waits for the checker.
   - If the reader and the checker agree but the decision model objects, another model checks. The answer changes only if that model sides with the objection.
   - If all three differ, the decision model's verdict and proof are used. If one reading passes the student, one fails them and the decision model says it is unresolved, both conflicting records are shown.
4. **Decide and prove (code).** The engine (`public/engine.js`) applies corrections, replacements, withdrawals and waivers, then the rules. One proven failure is enough for `ineligible`; otherwise any gap or conflict gives `insufficient_info`. For `eligible` and `ineligible` it cites the records the decision model marked as needed, when that model agrees with the verdict. Otherwise the engine finds the smallest set that still proves the verdict.

**When something fails.** Reader: Gemini 3.5 Flash-Lite, then Gemma 4 26B on Cloudflare. Checker: Gemma, then the Gemini models. A backup starts at once after a failure, or after 8 seconds if a model is only slow. Once a backup reader has answered, a stuck one gets 3 more seconds at most. If every model fails, a simple code-only reader answers; it understands only plainly worded CGPA and backlog records. Whatever hangs, the API stops waiting after 25 seconds; the organisers allow 30.

A reading is saved for up to 30 days (an hour if it looked doubtful), so sending the identical question and records again uses no AI. `?fresh` skips the saved copy. The sample cases on the page never call a model.

## API

`POST /api/context-war`

```json
{ "case_id": "demo", "question": "Is Asha eligible for Nexa?",
  "documents": [{ "id": "D1", "text": "Final policy: Nexa requires a CGPA of at least 7.0 and zero active backlogs." }] }
```

```json
{ "case_id": "demo", "decision": "insufficient_info", "evidence": ["D1"] }
```

- `decision`: `eligible`, `ineligible` or `insufficient_info`
- `evidence`: one to five distinct IDs from the request
- Documents may carry any fields besides `id`; all of them are read. Common alternative names (`docs`, `records`, `doc_id`, `documentId`) and an ID-to-text map also work.
- Add `?trace` to see the facts, rule checks and which model read the records.
- Invalid input returns status 400 with an `error`.

## What it cites

This follows the rules published with the problem: the final policy plus the records that prove each requirement, one disqualifier, the gap or the conflict. The spec leaves these choices open:

- **Conflicts that don't matter:** if both values lead to the same result, the conflict doesn't block a verdict.
- **Two policies for one drive:** the later one wins if both are dated. Otherwise they conflict. A general rule and a drive rule both apply.
- **Unequal sources:** a registrar or exam cell record outranks a department notice.
- **Corrections:** cites the correction, not the record it replaced.
- **Amended policies:** when the amended clause affects the decision, cites the amendment and the policy it amends, as the organisers confirmed. A policy that replaces another in full is cited alone.

## Run it

```
npm install
npx wrangler login
echo 'GEMINI_API_KEY=your-key' > .dev.vars     # for the Gemini models; without it, Cloudflare's models do all the work. git ignores this file
npm run dev
npm test                                   # engine, reader checks and output contract, no AI needed
node test/live.js http://localhost:8787    # scores the cases using the published formula; SET=hard runs the 68 hard ones, SET=official the 21 in the organisers' format, SET=tricky 44 near-miss ones, SET=unseen and SET=unseen2 24 with unusual rules
```

## Limits

- The model can still misread a record. The quote check catches invented text, not every wrong interpretation.
- The test cases were written by us, so their scores don't predict the organisers' results.
- It runs on free AI allowances from Google and Cloudflare, with limits per minute and per day. If one runs out, the other covers for it; after both run out, the code-only reader answers.
- Code works out ages, but the models do other date arithmetic, so it can still go wrong.
- Google may use free-tier requests to improve its products, so send only fictional data.

## Disclosures

Built after kickoff with Claude Code. See [PROMPTS.md](PROMPTS.md). Nothing was pre-built. The typeface is [Anek Latin](https://github.com/EkType/Anek) (SIL Open Font License). All names and records are fictional.
