# Pull the Proof

An entry for **Problem 1, Context War** (Klymb Vibe Code Hackathon).

Given a question and a packet of records, it decides whether a student qualifies for a campus drive and cites the fewest records that prove it. On the page you can pull out a cited record, or edit a fact, and watch the verdict change.

- Live: https://context-war.suyashdwivedi.workers.dev
- Deployed commit: `ee96b73` (later commits change only this README and the AI-usage log)

## How it works

1. **Read.** Chats, hearsay and personal emails are set aside first, so no model ever sees them. A language model turns records into facts (`src/reader.js`). It must quote the words behind every student fact. If a quote isn't in the record, code drops that fact and asks the second model to read the case too. If it skips a record that names the student or the drive, it is asked again with only the relevant records. The model is never asked for a verdict.
2. **Resolve.** Code drops drafts and unofficial messages, then applies corrections, replacements, withdrawals and waivers (`public/engine.js`). Chat messages and hearsay are never official, even if the model says so (`src/source.js`).
3. **Decide.** Each rule passes, fails, conflicts or is missing, including either/or rules and cutoffs per branch. A value that can't be compared counts as missing, never as a failure (`public/values.js`). One proven failure is enough for `ineligible`. Otherwise any gap or conflict gives `insufficient_info`.
4. **Prove.** For `eligible` and `ineligible`, code tries every set of 1, then 2, up to 5 records and returns the first that still proves the verdict. If a proof needs more than 5, it returns 5 of them, the most the rules allow.

**A second opinion.** At the same time, an independent checker lists every requirement in the policy in plain words and settles them one by one (`src/check.js`). It copes with rules the first reader has no fields for, such as a rank, a gap year or a cutoff that depends on the drive's date. Code compares the numbers. If the two verdicts differ, a third call looks at the exact point in dispute. The result goes through the same steps 3 and 4, so the proof can still be tested on the page.

If the main model (Gemma 4 26B) fails, returns a doubtful reading or takes over 8 seconds, gpt-oss-120b reads the case too. Both run on Cloudflare Workers AI. If both fail, or neither gives a clean reading, Gemini 3.1 Flash-Lite reads the case on Google's separate free allowance, with Gemini 3.5 Flash-Lite behind it. If that fails too, a simple code-only reader answers. Whatever hangs, the API stops waiting after 25 seconds; the organisers allow 30. It understands only plainly worded CGPA and backlog records.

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

## Run it

```
npm install
npx wrangler login
echo 'GEMINI_API_KEY=your-key' > .dev.vars     # optional, for the Google backup; git ignores this file
npm run dev
npm test                                   # engine, reader checks and output contract, no AI needed
node test/live.js http://localhost:8787    # scores the cases using the published formula; SET=hard runs the 68 hard ones, SET=official the 21 in the organisers' format, SET=tricky 39 near-miss ones, SET=unseen and SET=unseen2 24 with unusual rules
```

## Limits

- The model can still misread a record. The quote check catches invented text, not every wrong interpretation.
- The test cases were written by us, so their scores don't predict the organisers' results.
- It runs on free daily AI allowances, Cloudflare's first and then Google's. After both run out, the code-only reader answers.
- Google may use free-tier requests to improve its products, so send only fictional data.

## Disclosures

Built after kickoff with Claude Code. See [PROMPTS.md](PROMPTS.md). Nothing was pre-built. The typeface is [Anek Latin](https://github.com/EkType/Anek) (SIL Open Font License). All names and records are fictional.
