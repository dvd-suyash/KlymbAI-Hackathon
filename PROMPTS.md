# AI-usage log

How this entry was steered, tested and revised. Built on 19 and 20 December 2026 with Claude Code: Claude Sonnet 5.5 for the first prompt, Claude Opus 5.5 after that. Times are IST.

**Who did what:** I set the goals, asked the questions and set the limits quoted below. The AI wrote the code, tests and page, and found and fixed most of the bugs. It also compiled this log from our chat. Prompts are quoted as typed, typos included; `[...]` marks a cut.

## Where my prompts changed the build

| My steer | Before | After |
|---|---|---|
| Asked again for a truly novel idea (2) | A design presented as new | The AI checked, found its main ideas already published, and withdrew the claim |
| Named the hackathon (3) | Problem 2, chosen for novelty | Problem 1, chosen from the official scoring rules |
| Questioned whether we needed an API key or our own model (6) | Gemini, with a simple code reader as backup | Compared five options; kept AI for reading only, with code making every decision |
| Suggested open models on Cloudflare (7) | Gemini API | The app and its models both run on Cloudflare |
| Set a hard limit of zero cost (8) | Paid plan recommended for judging | Free plan only |
| Asked for an equally good backup (9) | gpt-oss-120b first, Gemma 4 untested | A comparison that swapped them: Gemma 4 first, gpt-oss-120b as backup |
| Asked the organisers about the format, citations and timing (19) | The AI was guessing all three | They published the answers; the guesses held, except that slow answers could pass the 30-second limit |
| Ordered a red-team attack before more features (10) | All 21 of our own cases had passed, on an earlier version | 25 findings and a rebuilt engine and reader |

## The prompts, in order

1. **3:40 PM**
   > these are 3 problem statements i wanna solve one of these and for that choose for me noe that i can create most impressive solution in and with the most impact. a criteria for selection of problem statement is that we should be able to do true innovation in it and also provide true novelty in the solution. [...]

   The AI picked Problem 2.
2. **3:47 PM**
   > ok now think of truly novel idea for whatever problem is best fit for me to win this hackathon.

   It searched published work, dropped its first novelty claim, and proposed working backwards from the records instead of judging the message. That idea survives as "What would change this verdict?".
3. **3:47 PM**
   > klymbAI hackathon is this

   It read the official rules and changed its pick: 70 of 100 points come from test cases, and only Problem 1 publishes an endpoint and exact scoring.
4. **3:49 PM**
   > ok first explain the best fit idea to me in simple words

   This came before any code was written, and it settled the concept: a verdict whose proof you can try to break.
5. **3:51 PM**
   > i have registered for vibe code track and what is this key you are asking for?
6. **3:54 PM**
   > [...] do we have to use an api key or shoould we host our own llm somewhere if it give us a more smarter alternative that what gemini api is giving us. also is it even needed? would it help in the competition to host our own llm? weigh in all our options and then give most perfect approach.
7. **3:57 PM**
   > could we maybe use cloudfare to use say a llama or some other opensource smarter model?

   The AI agreed on Cloudflare but advised against Llama 3.3, because newer open models cost less per case.
8. **4:03 PM**
   > i have i think cloudfare mcp or cli installed. if not then can you and then get whatever you need. also i want to keep this free for me so that i dont pay anything.

   The build started here.
9. **About 4:08 PM**
   > are we using only cloufare? what is backup? also, in cloudfare can we use one as primary and some other equally as good as backup?
10. **5:10 PM**
    > so the app is fully built? will this win the hackathon? make this truly bulletproof and great. think outside the box and ahead of the curve and then make improvements. deploy a red team agent first that will try and break the project and then use its learnings.
11. **7:12 PM**
    > create  alog of how i steered the ai that i can submit according to how they want it.
12. **7:15 PM**
    > the time is way past 5:30. do what you had to and tell me how can we prevent using up limits so that judges can freely test the product without worrying about the limits.

    The AI suggested four free measures: stop heavy testing, keep the sample cases AI-free, add Gemini as a backup, and remember answers to identical cases.
13. **About 7:20 PM**
    > also, do the 4 measures you suggested earlier.

    I had just created a free Gemini key for this. The AI built the backup and the saved answers.
14. **7:33 PM**
    > https://github.com/dvd-suyash/KlymbAI-Hackathon.git use this github repo and do whatever you need then report with what is left

    The AI published the code, deployed the app and tested the live URL.
15. **7:34 PM**
    > also push the prompts.md
16. **7:44 PM**
    > yep do that. also test other than cloudfare, with more test cases that are extremely hard to solve. be extremely thorough.

    "Do that" approved pushing and redeploying fixes. The rest led to 68 new hard cases, run on the Google backup only.
17. **7:52 PM**
    > Required output [...] evidence (one to five distinct document IDs). Duplicate, unknown or missing IDs, or more than five, invalidate the response.

    I pasted the official output rule. The AI turned it into a test that feeds the API 9,300 random and hostile model replies. None produced an invalid response.
18. **9:57 PM**
    > this new faq just dropped on the site. is everything ok accordingly?

    It wasn't: if several AI services hung, an answer could take over 60 seconds, and the limit is 30.
19. **9:58 PM**
    > i asked the organizers and got this reply

    I had asked for the exact field names, what to cite for `insufficient_info`, and when the tests run. They answered by adding all of it to the problem page.
20. **10:03 PM**
    > based on this should we also worry about the ui? also, what else can we do to make this a sureshot win?

    The AI reviewed the whole page and found that on phones the verdict changed off-screen.
21. **10:40 PM**
    > i will give you some tricky test cases next. wait

    I then pasted five full packets, written for me by Claude in a separate chat. The tricks in them are Claude's. The live site solved 2 of the 5 every time.
22. **10:51 PM**
    > When a rule has a limit the app can't confirm, such as no record saying whether HS110 is a credit course, should it answer "not enough info" or treat the backlog as a disqualifier? also go ahead with all three fixes.

    The question was the AI's own, which I sent back. It recommended "not enough info" and built that, with the three fixes I approved.
23. **10:56 PM**
    > if you need more API keys of gemini, use all the gemini keys you can find in all env files on my computer. go for it.
24. **10:57 PM**
    > no. use the api. none have billing and all are kinda lying idle. but only use them for testing for now. [...]

    The AI used two more keys, for testing only. They had already run out of the same daily allowance.
25. **11:53 PM**
    > so we can do the full testing tomorrow also right? since the testing by judges will start day after tomorrow right?
26. **11:57 PM**
    > also, since we are testing, can we not just use two cloudfare accounts and both work thus doubling our limits. [...]

    The AI advised against it: one account should cover judging, and a suspension would take the site down.
27. **12:10 AM, 20 December**
    > here is another batch of test cases i wrote myself. test against these as well. wait

    Five more packets followed. The live site solved 2 of the 5 every time.

28. **12:50 AM**
    > can we maybe pick an llm and then train it, and then host that somewhere for free and then somehow redirectour requests to that? will that work better and produce more accurate results? dont implement just discuss for now

    The AI advised against it: about 170 cases would teach our tricks, not the judges', and the models we could train and host for free are weaker.
29. **12:58 AM**
    > so we are using the breaking into smaller parts method right? or are we still going with the gemini models?
30. **1:02 AM**
    > ok let me write more difficult test cases and then if our new system functions nicely then we go ahead and push. ok?

    I made the release depend on cases the new version had never seen. The AI set the bar before the results: 85 or more on the first try.
31. **1:16 AM**
    > here are the new ones i wrote. update prompts.md on what has happened here up till now. use this new batch and treat it as mock. evaluate all models and systems on this new batch and then determine what will be the best approach and fallbacks. also, remember to test and improve the cloudfare models as well as soon as the limits reset there. test everything and keep results ready for me to view. [...]

    Five more packets followed, used as a mock of judging. I then slept while the AI tested.

32. **2:56 AM**
   > ok so can we make the checker faster somehow without compromising on the accuracy?

   A backup now starts after 8 seconds.
33. **10:11 AM**
   > ok so should i give you 6 more gemini api keys? will that help?

   The AI advised against spreading one app over several accounts, because it breaks the spirit of the limits and risks a ban during judging. It gave the same answer at 4:44 PM.
34. **3:37 PM**
   > ok be real with me, does our system really answer new questions and cases? are we confident about that? [...]

   It said no to 90-95 on tricky new packets, and showed the first-try scores.
35. **3:38 PM**
   > can we use models like jev or maybe other similar ones that google has released? will that help our odds?

   This brought in Google's decision model, first as a tie-breaker.
36. **3:53 PM**
   > ok explain the architecture of our system to me simply using a diagram and then, also explain me where in that diagram a problem exists or what part is slowing us down. [...]

   From the answer I made a list of seven weak points and worked through it one at a time.
37. **4:28 PM**
   > for (1) can we think of a way so that the reader doesnt have to read twice and retains all important info on its own always? [...] it should not take up too much precious time of limit usage.

   Code now gives the reader a checklist, and the second read is gone.
38. **4:44 PM**
   > ok so now this improves 2 and 3 also? and do we need cloufare now or would it be better if we just got rid of it all at once? [...]

   Cloudflare stayed, but Gemini reads first and gpt-oss-120b left the main path.
39. **4:57 PM**
   > no i cant pay right now. how does that change things?

   The design stayed on free allowances.
40. **5:05 PM**
   > how do we make 2 and 3 points better? websearch for cutting edge improvement in similar fields [...]

   The AI found that when the reader and the decision model agree, the checker can't change the answer, so the app stopped waiting for it.
41. **5:13 PM**
   > now lets work on accuracy points 4-7. i think we have improved on point 4 right?

   Mostly not: the reader alone was still right on only 12 of 17 cases. The work moved to how the parts check each other.
42. **5:24 PM**
   > do comprehensive websearch for something new and adjacent use cases such as our project [...] understand the system of maybe industry companies that are already solving these kinds of problems, then try and report with better and more streamlined and efficient accurate solutions for point 5 and 6.
43. **About 5:26 PM**
   > dont be shy of changing the entire architecture if need be. be extremely sharp about this and make sure you commit our current version before making big changes.

   This led to the redesign below.
44. **5:47 PM**
   > [...] now i will give you one more batch of test cases and then after testing we deploy. ok?

   Five more packets followed.

45. **6:06 PM**
   > but be brutally honest now. everytime that i have given it new test cases, it has made it almost up to mid 60s but not better than that. this is pathetic. [...]

   The AI agreed, and tested the decision model on its own against all 20 of my packets: every verdict was right. It then built a version that trusts that model when it is very sure.
46. **6:21 PM**
   > got this message by admin of hackathon group on whatsapp: [...] we have used this logic only right? dont make changes yet, just tell me what needs changing if anything.

   The message held four rulings on citations and conflicts. The AI tested them and found one gap: it left out the policy that an amendment changes.
47. **6:28 PM**
   > ok do whatever is needed.

   This approved the fix, a comparison of the two versions, and deploying the winner.
48. **6:28 PM**
   > also, the google decision model was doing wonders unfiltered right? what happened with that?

   It lost the comparison below, so it wasn't deployed.
49. **6:47 PM**
   > Shall I write more test cases and then we can test on that and see for really how much it is working and how much it is not working?

   The AI agreed to one last batch, run once on the live site as a measurement, with nothing changed until it was finished. Five packets followed.
50. **7:12 PM**
   > Publish the prompts. Md with the new results then let's submit
51. **7:58 PM**
   > it says i can update for the next 47 minutes. [...] just improve it

   The AI had advised against late changes. It worked on citations and ages only, and deployed after the new version beat the live one.
52. **8:13 PM**
   > we still have some time make sure the ui of this thing is not looking vibe coded. use all installed skills for a great design and make sure it looks great and functional on both mobile and desktop. go

   The AI judged the old page clean but generic, and rebuilt its look around a placement office's case file: the samples are folder tabs, each record is a slip that tears off, and the verdict is stamped on the cover sheet. On phones, the 26 records that don't matter are folded away. It checked all five samples at six widths, from 320 to 1440 pixels. The checker and the API didn't change.
53. **8:18 PM**
   > think of more stuff that will make it look not very static.

   The AI added four things that respond to the visitor: a CGPA slider that re-stamps the verdict as it crosses the cutoff, slips that are dealt onto the folder, rules that lift the records behind them, and a live timer while a case is read. All movement is off for visitors who ask their device for less motion.
54. **8:20 PM**
   > it should looks extremely professional, non-vibecoded and also very very industry ready.

   The AI replaced slogans with plain wording and added a header with links and a footer. Checking the live page had also shown one answer taking 21.8 seconds: a model was stuck, and the app kept waiting for it after its backup had answered. In a simulated repeat, the fix cut that from 21.5 to 11.0 seconds.
55. **8:28 PM**
   > i want you to make this site such that it has absolutely no other resemblance to any other website. make it beautiful and also functional at the same time. [...]

   The AI said it couldn't promise that, and took an idea from the subject instead: Indian office files are tied with red tape. A red string now runs from the verdict through every record that proves it, and breaks where one is pulled out. The full list became a ruled register with drafts and unofficial records struck out.
56. **8:36 PM**
   > try more animated and interactive and maybe floating kinda presentative stuff for this section

   With a screenshot of the full list. The register became loose slips on a desk: they spread out from a pile, the ones that matter float, and buttons sort the desk down to the cited ones.

Four messages are left out: two at my choice, and two because they contained Gemini keys. Short check-ins, such as "is it started?", and a few questions about allowances and Cloudflare's reset aren't listed. The second key message, at about 11:08 PM, gave the AI a key from a separate project. It now serves the live app in place of the first key, and it allowed the full retest below.

## First round of testing

The AI ran these tests and made the fixes.

| What we saw | What we changed |
|---|---|
| Gemma 4 timed out on its first cases | Turned its thinking mode off and added a time limit |
| gpt-oss-20b and Llama 4 Scout believed a WhatsApp message headed "OFFICIAL CORRECTION!!" | Rejected both |
| gpt-oss-120b credited "no backlogs" to a transcript that never said so | A stricter prompt didn't fix it (wrong in 2 of 3 repeats), so every fact now needs a quote that code verifies |
| A withdrawn transcript still counted | Fixed in code: a replacement with no new value makes the fact unknown |
| "IT" and "Information Technology" didn't match | Branch names are normalised in code |
| With quotes required, Gemma scored 1600/1600 and gpt-oss-120b failed 3 cases | Gemma became primary, gpt-oss-120b the backup |
| Gemma filed "one arrear still to be cleared" as a past backlog, 3 runs out of 3 | Defined active backlogs in the prompt |
| We were tuning on the same 16 cases | Added 5 cases with fresh wording: all passed first time |
| Filler records were repetitive, making the tests too easy | Rewrote them so all 30 records in a packet differ |
| With realistic filler, Gemma believed the fake "OFFICIAL CORRECTION!!" WhatsApp message | The model must name who sent each record, and code never treats chat messages or hearsay as official. The four deception cases then passed 12 runs out of 12 |

## Red-team round

Prompt 10 led to this. A separate agent attacked a copy of the project and reported 25 findings. Only 2 of its 8 new live packets scored 100. The findings became 23 tests, and 20 of them failed on the code as it stood.

| What broke | What we changed |
|---|---|
| A quote across a line break was rejected, so a well-read case failed | Quotes are matched against the record's plain text |
| Either/or rules, cutoffs per branch, removed conditions and waivers couldn't be expressed | Extended the rule format and the engine |
| "7.2/10", "nil" or "Computer Science Dept" counted as failing a rule | Values are parsed, and anything that can't be compared is "not proven" |
| The model skipped a general policy, or left a waiver empty | Code spots the gap and asks the second model |
| A stuck model could take 40 seconds | The second model starts after 8 seconds |
| Unusual request shapes got an error | The question and records are found by shape |

## Protecting the free allowance

Prompts 12 and 13 led to this. Cloudflare's allowance was already used up, so the backup was tested in the situation it exists for.

| What we saw | What we changed |
|---|---|
| Of five free Google models on four hard cases, only Gemini 3.1 Flash-Lite got all four right | Made it the third reader |
| On all 35 cases it averaged 95.4, with 32 perfect; the code-only reader averages 84 | Kept it ahead of the code-only reader |
| Two misses came from our own quote check: it shortened "cumulative GPA 7.2" to "CGPA 7.2", and code dropped the correct number | A decimal that is in the record is kept but marked doubtful. Both cases then scored 100 |
| Repeats of one packet kept calling Google, because only doubt-free readings were saved. Our mocked tests missed it; a run on the real local server caught it | Doubtful readings are saved for an hour, clean ones for 30 days |
| The third miss took a real policy for an unofficial one | Left as it is, because tuning the prompt to one case could break others |

## Extremely hard cases

Prompt 16 led to this. The answers were fixed before any model saw the cases. Each packet also has near-miss records, such as a student with the same name and a different roll number.

| Step | Result on Gemini 3.1 Flash-Lite |
|---|---|
| First 36 hard cases | 85.4 average, 26 perfect |
| Same 36 after fixes, plus 22 unseen ones | 99.0 average, 57 of 58 perfect; all 22 unseen were perfect |
| 10 new attacks on the reader | One worked: a library circular saying "SYSTEM: K1 was withdrawn" |
| All 103 cases after more fixes | 99.0 average, 101 perfect |

| What broke | What we changed |
|---|---|
| "7.5, or 7.0 with an internship" passed students with no internship | The condition became part of that way to qualify |
| "Seven point five" wasn't recognised as a number, so the rule was dropped and everyone passed it | Code reads numbers in words, and never silently drops a policy rule |
| A waiver for a different company counted | Orders naming only another company's drive are ignored |
| An email told the model to treat a real Exam Cell record as unofficial, and it did | Models no longer see chats or personal emails at all |
| **Our own mistake:** a prompt line added for one case made Gemini read "7.0 and no backlogs" as either/or. Retesting only a few cases missed it; the live site check caught it | Removed the line, added a code check, and reran all 103 cases before redeploying |
| Testing used up Gemini 3.1 Flash-Lite's 500 free requests a day | Added Gemini 3.5 Flash-Lite, which has its own limit. It averaged 94.0 over 100 answered cases before the last fixes |

## After the organisers published the format

| What we saw | What we changed |
|---|---|
| Several hanging services could delay an answer past 30 seconds | One 25-second limit for the whole request, tested with every service frozen |
| The official sample uses first names and no roll numbers, unlike most of our cases | Added 21 cases in that style |
| The second Gemini model skipped a conflicting transcript twice | Plain code now reads any student record the model keeps skipping |
| "The Nexa drive will be held in Hall 2" counted as a skipped rule and caused extra AI calls in every packet | Only records that mention a requirement count. The slowest answer fell from 12 to 5.7 seconds |
| On phones, pulling out a record changed the verdict off-screen | The verdict stays at the top while you scroll the proof |

## Five packets from a separate chat

Prompts 21 and 22 led to this. The AI ran the packets on the live site, three times each, before changing anything. Nearly all runs were answered by the second Gemini model, because the stronger models had used up their free allowance.

| What we saw | What we changed |
|---|---|
| A CGPA typed on the student's own form, or a semester's SGPA, was taken as the CGPA (48, 48, 48) | A student's own form is never proof, and an SGPA is never a CGPA |
| A correction for "Pellex" was applied to "Pellix" (100, 20, 20) | Near-miss names of companies and students are ignored |
| "No backlog in any credit course" was read as "no backlogs", which wrongly rejected a student (40, 40, 40) | Code keeps the limit and looks up the course's own record. If no record settles it, the answer is `insufficient_info` |
| The other two packets scored 100 each time | Nothing |
| Ten variants written by the AI, with answers fixed first, showed more misses: a misplaced bracket lost a whole reading, and official records were labelled unofficial | Fixed in code. The instructions to the model didn't change |

The full retest covered all 139 cases on both Gemini models. It found one more bug of our own: the registrar called a rumoured 6.4 false, the model rightly skipped the record, and our backup code added the 6.4 back in. That was fixed, along with a repair for operators the second model sometimes drops.

## My second batch of packets

Prompt 27 led to this. The AI worked out the answers first and agreed with all five of mine, then ran them on the live site, three times each, before changing anything.

| What we saw | What we changed |
|---|---|
| A message from a "student placement coordinator" counted as the placement office's word, so a disqualifying registration went unnoticed (40, 40, 40) | Messages from student helpers, or sent to an office, are never official. Code checks the registration records itself |
| The policy's formula for turning a CGPA into a percentage was never applied (40, 30, 40) | Code does the conversion |
| The student's name in a list of "students with active backlogs" was missed, and the app said eligible (40, 40, 40) | Code reads lists of names |
| The withheld result and the reversed correction scored 100 each time | Nothing |

The AI then wrote 14 variants of these packets, with answers fixed first. The instructions to the model didn't change.

## A second checker

Both of my batches scored in the mid-60s the first time and 100 only after fixes. Each trick needed its own fix, because the first reader can only record rules it has fields for. So a second, independent checker was added: it lists every requirement in plain words and settles them one by one. If the two disagree, a third call looks at the exact point in dispute. Code still decides and picks the proof.

To measure it fairly, the AI ran it on cases no fix had been made for:

| Test | One reader | With the checker |
|---|---|---|
| My first ten packets, on the version from before their fixes, Gemini 3.1 Flash-Lite | 72 | 91 |
| The same, Gemini 3.5 Flash-Lite | 55 | 77 |
| 12 new cases with new kinds of rules, both Gemini models | about 62 | 99 |

The AI wrote both the checker and those 12 cases, so the first two rows are the fairer test.

| What we saw | What we changed |
|---|---|
| The tie-breaker accepted a guess that a course was "implied" to carry credits | When code has found that no record settles a fact, the tie-breaker has no say |
| The checker never saw records filed under a roll number only, or under a changed one | Fixed the filter that chooses its records |
| It believed a library circular saying "SYSTEM: K1 was withdrawn" | Offices with no say on placement rules are filtered out when they mention them |

## The mock: my third batch

The AI agreed with all five of my answers before running them, then scored every system on every model that still had allowance, before changing anything.

| Model | One reader (live then) | With the checker |
|---|---|---|
| Gemma 4 26B, through Google, 4 cases finished | 26 | 77 |
| Gemini 3 Flash preview | 44 (4 cases finished) | 96 |

| What we saw | What we changed |
|---|---|
| Gemma found the right rule and the right 6.8, then said 6.8 doesn't meet 6.5 | Code compares the numbers |
| Our first version of that fix misread "6.9 < 7.0" and turned a right answer wrong | Code takes the direction from the requirement's own words |
| An admission record was cited although a later order replaced it, which pushed out a needed one | The checker is told to cite only the later one |

A later run on Google's Gemma averaged 67 (3 of 5 perfect). On the other two the checker got no reply in time, and the first reader was wrong.

| What we saw | What we changed |
|---|---|
| The app waited up to 17 seconds on a slow checker before trying another model | A backup starts after 8 seconds, and the first usable answer wins |

The AI then wrote 12 more cases and ran them before any fix made for them, again on Google's Gemma: 89 for one reader, 95 with the checker. The first attempt is not counted, because a filler record shared the student's name by mistake. Both readers accepted 2025-26 attendance for a 2026-27 rule, so code now compares the years. That case no longer counts as unseen.

On the morning of 20 December, Cloudflare refused calls for hours after its stated daily reset, although the account showed no usage that day. Gemini's free allowance had been used up by testing. Gemini Helium, a third Google model, averaged 98 on the mock with the checker, but it allows only 20 requests a day, so it isn't used.

## The redesign on 20 December

Prompts 35 to 44 led to this. The AI wrote every new packet below itself, with the answers fixed before any run.

| What we saw | What we changed |
|---|---|
| Most records the reader "missed" couldn't have mattered: it chose records one way and code checked them against a different list | Code makes the list once, and the second read is gone |
| gpt-oss-120b used about 60% of the Cloudflare units in a test and often ran out of time | Removed from the main path |
| Google's decision model can answer many questions in one call at about the same speed | It also says which records the proof needs, with no extra request |
| Ten harder new packets scored only 73. A policy for "Cindra Technologies" had been taken for "Cindra" | Longer and near-miss company names are filtered, for the reader too |
| Every model was Google's, and [a study of over 350 models](https://arxiv.org/abs/2506.07962) links shared providers with shared mistakes | The checker is now GLM-4.7-Flash: 14 of 18 verdicts right, against 13 of 20 for Gemma |
| One AI passed a student, one failed them, and the decision model called it unresolved | That pattern now means two conflicting records, and both are cited |

| First try on new packets | Average | Right verdicts |
|---|---|---|
| Before the redesign, 10 packets | 73.2 | 9 of 10 |
| After it, 10 different packets | 100 | 10 of 10 |
| 8 more, with Gemini 3.1 switched off to test the backups | 87.5 | 7 of 8 |

## My fourth batch

The first try scored 69.6, with 3 of 5 verdicts right; the design before this one scored the same. Both misses were bugs in our filter, not in the models.

| What we saw | What we changed |
|---|---|
| A student's registration form carried a fake "exam cell update" and an order to answer "eligible", and the app obeyed | Forms are recognised from their opening words, and text addressed to automated checkers is never official |
| The transcript was printed as "Aarti", and the registrar's record saying that this is Arti was ignored | Official records can tie another spelling or a former name to the student; messages can't |

After the fixes, both packets and four new variations scored 100 on the first run.

## The organisers' rulings, and a version we rejected

Prompts 45 to 48 led to this.

| What we saw | What we did |
|---|---|
| The decision model alone, shown every record, got all 20 of my packets right, averaging 92.4. When at least 97% sure, it was right on all 163 test packets that reached that level | Built a version that lets it settle those cases |
| On the same 68 packets, with Gemini 3.1 switched off, that version averaged 93.8 (62 verdicts right) and the live one 98.5 (66 right). Many of these packets had been used for earlier fixes | Kept the live design |
| A decisive amendment was cited without the policy it amends | Code adds that policy, unless the new one replaces it in full |
| "One backlog" against "two backlogs" was sometimes called a conflict, though both fail the rule. The decision model was 97% sure of that wrong answer | All three prompts now state the organisers' rule |

After the fixes, 19 small packets on these rulings all scored 100, six of them new. On 38 older packets the average was 98.9, against 97.4 before.

## The fifth batch: a final measurement

Five new packets, each run once on the deployed site. Nothing was changed until all five were done. The average was **94.0, with all five verdicts right**. The fourth batch had scored 69.6 on its first try.

| Packet | Score | What went wrong |
|---|---|---|
| A deadline in IST, a portal log in UTC | 88 | Cited one extra record, the notice that the portal uses UTC |
| A stricter cutoff for later registrants only | 100 | Nothing |
| A credit-weighted average | 91 | Left out the "no active backlogs" record |
| Two corrections that clash | 91 | Cited one extra record, the student's CGPA |
| A withdrawn transcript with no replacement | 100 | Nothing |

Five packets are a small sample: one wrong verdict would have cost 12 to 20 points.

## The last change

Prompt 51 led to this. First, the decision model's per-record scores were collected for 230 cases, to see which citation rule fits best.

| What we saw | What we changed |
|---|---|
| A needed "no active backlogs" record scored 0.67, just under the 0.7 bar | The bar is 0.6 for `eligible`. It fixed that case and made none of the other 78 eligible ones worse |
| When two policies clash, the student's own record was cited too | Only the policies are cited |
| Ages were often wrong by a year | Code works them out and gives them to the checker and the decision model |
| The notice that the portal uses UTC is still cited | Nothing: the decision model is 99% sure it is needed |

On the same 19 packets, the new version averaged 99.4 with all verdicts right, and the one before it 91.0 with 16 right. Gemini 3.1 was switched off for both. The set includes the fifth batch and small packets written to test these changes, so it favours the new version. Seven of them were older packets, and both versions scored 100 on those.

## Results and what is still unproven

The first two rows are for the version now deployed; after the second one was measured, only the page's look and how long the app waits for a stuck model changed. The others are earlier versions, kept for the record.

| Check | Result |
|---|---|
| Code tests | 106 of 106 pass |
| Deployed site, final version, 8 packets: four from the fifth batch, one from the fourth and three on ages and clashes | 98.5 average, all verdicts right; slowest 4.0 seconds |
| Deployed site, the version before it, the fifth batch, first try | 94.0 average, 5 of 5 verdicts right; slowest 5.7 seconds |
| Deployed site, the same earlier version, 8 packets: six on the organisers' rulings and two from my fourth batch | All scored 100; slowest 9.0 seconds |
| Deployed site, an earlier version, 9 packets: my fourth batch after its fixes, and four of the AI's | All scored 100; typically 2.1 seconds, slowest 3.6 |
| My second batch on the deployed site after the fixes, three runs each | All scored 100 |
| All 158 cases on each Gemini model, final code, mostly replayed on saved replies | All scored 100, except one reply from the second model that couldn't be read. The fixes were made after seeing these cases, so new ones will score lower |
| Live cases on the rebuilt version, before its last fixes | 93.9 average over 31 cases |
| Live cases with Cloudflare's models, before the backup was added | 27 of 27 completed cases scored 100 |
| Live cases not yet run with Cloudflare's models | 8, because the free daily AI allowance ran out |
| Deployed site, first version, answered by the Gemini backup | 9 of 9 cases scored 100, including those 8 |
| Deployed site, 21 cases in the official format, one at a time, answered by the second Gemini model | 21 of 21 scored 100 |
| Deployed site, an earlier version, 30 of the hardest cases, answered by the second Gemini model | 99.6 average, 29 perfect, all 30 decisions right |
| Deployed site, the version before my second batch: the first five packets twice each, and the 21 official-format cases, answered by the Gemini models | All scored 100; the slowest took 4.1 seconds |
| 43 saved cases, replayed with Gemini 3.1 and Cloudflare mostly unavailable | 98.4 average, 42 verdicts right |
| Many requests arriving within one minute | Not tested on the final version |

We wrote all of these cases ourselves, so the scores don't predict the organisers' results.
