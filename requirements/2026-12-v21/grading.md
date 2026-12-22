# Course Assessment Rubric

## How do I pass, and what grade can I earn?

::label[passing-and-final-grade]

You pass when you meet all three requirements.

- Earn at least **10 of 30 points on each project**.
- For **any seven of the ten lectures**, earn a writing point in your [private diary entry](#mandatory-individual-work).
- Earn at least **50% of the points available to you**.

There are **120 points** in total.
The usual 50% threshold is **60 points**.
Your team earns up to **90** for three projects (30 each).
Individually, you earn up to **30** for ten lectures (3 each).
Submit your [confidential final assessment](#final-self-and-peer-assessment) once after Lecture 10 so your instructor can confirm your grade.
It carries no points.

::label[group-and-individual-scores]

Once you meet all three requirements, your percentage determines your provisional grade.
On the standard scale, grades 1–5 start at **60, 72, 84, 96 and 108 points** respectively.

| Percentage       | Grade |
| ---------------- | ----: |
| 50% to below 60% |     1 |
| 60% to below 70% |     2 |
| 70% to below 80% |     3 |
| 80% to below 90% |     4 |
| 90% or above     |     5 |

Use the rubric published for your run.
For missing work, follow the announced completion and correction process.
Your instructor records any approved replacement activity, adjusted individual requirement or change in available points privately.

## What earns my team’s 30 project points?

::label[project-scoring-30-points-per-phase]

Every registered team member receives the same project score.
Each project offers up to **20 points** for common criteria and **10 points** for the phase.
Reviewers use the starter’s [phase evidence index](project_procedures.md#submit-one-evidence-bundle-per-phase) to find and assess your work, whichever application stack you choose.
**Each numbered item below is worth one point.** Add the points you can demonstrate for the five common criteria and your current phase.
You can earn later points even if you miss an earlier one.
For setup, use the single 0–2 score described below.
Use your existing evidence index. One result can answer several different questions.
For example, a single [engineering session](project_procedures.md#shared-engineering-sessions) can show how you worked with the agent, which failure slowed you down and how you checked the fix.
Link it once and point to the relevant observation for each claim.
Repeating a claim earns no extra credit.
Reviewers use the authorship note to identify what the team produced, checked and decided when applying these criteria. [Example notes](project_procedures.md#authorship)

### Common criteria (20 points)

| Up to | What the reviewer checks                                                                   |
| ----: | ------------------------------------------------------------------------------------------ |
|     5 | [Working application](#working-application) · Does the tracker behave correctly?           |
|     2 | [Reproducible setup](#reproducible-setup) · Can someone else run it?                       |
|     6 | [Scalability](#scalability) · What can you conclude from your measurements?                |
|     5 | [Architecture](#architecture) · Can you explain how your design handles change?            |
|     2 | [Development workflow](#development-workflow) · How did people verify and accept the work? |

#### Working application · 5 points

::label[working-application]

Use the team’s specification and [acceptance examples](00_common_project.md#what-must-a-reviewer-be-able-to-check) on the submitted revision.
Assess the promised outcomes in the team’s own terms.

1. Demonstrate a meaningful change through the browser and verify that the history accounts for it.
2. Show that a user can select relevant activity across distinct contexts and exclude unrelated records.
3. Check a useful overview independently against its underlying records.
4. Verify that the promised state and history survive a restart.
5. Show a safe, understandable response to a disallowed or invalid action and verify that it caused no corruption or false success.

#### Reproducible setup · 2 points

::label[reproducible-setup]

The reviewer starts from a clean copy of your submission in the declared environment. [Setup procedure](project_procedures.md#set-up-a-reproducible-build)

- **2 points:** Your instructions are enough to run the application, load the demo data and run the checks independently.
- **1 point:** The reviewer completes those steps after getting help or filling in a missing instruction.
- **0 points:** The reviewer cannot complete those steps, even with clarification.

A failing application check can still demonstrate a reproducible setup.
Reviewers score other items from whatever evidence they can verify.

#### Scalability · 6 points

::label[scalability]

**Design the measurement (1–2), report observations (3–4) and interpret them (5–6).** Use [your team’s benchmark](project_procedures.md#measure-the-application).

1. State a testable claim, justify the workload against a user need and supply reproducible inputs and instructions.
2. Define the measurement boundary, units and successful outcome, including what completion guarantees.
3. Identify the revision and show repeated baseline and pressure results for latency, throughput and a relevant resource. Justify the repetitions and describe variation.
4. Account for correct completions, failures, timeouts and unfinished work. Show how you checked correctness under pressure.
5. Use the observations to explain a limit or trade-off.
   Point to the signal that supports your explanation.
6. Bound your claim: identify an uncertainty or a condition under which the conclusion could change.

You can earn all six points when a change makes performance worse or the expected bottleneck never appears.

#### Architecture · 5 points

::label[architecture]

Use a real change, your [architecture note and diagram](project_procedures.md#explain-your-architecture) and the relevant decision record.

1. Trace the change from its entry point through the components responsible for it.
2. Identify who owns the affected state and how updates keep it consistent with the recorded history.
3. Use your decision history to explain how a constraint shaped a choice and what a check confirmed or changed.
4. Compare a credible alternative and explain a cost you accepted by choosing your design.
5. Show which parts would have to change under a specific increase in demand, data or development effort, and why.

#### Development workflow · 2 points

::label[development-workflow]

1. Trace the agent and human work through acceptance, including failed attempts and measurable time or resource use.
   Identify gaps in the record.
2. Show what a person checked, what they corrected or accepted and why the result justified that decision.

Missing or contradictory evidence earns no point for the affected item.
Optional activities carry no separate points.

### [Establish-specific criteria](01_establish.md#what-to-do-and-submit) (10 points)

#### Controlled development baseline · 2 points

1. Identify the approved large model, route and tools used for A and show how you kept to one agent at a time.
2. Identify the starter revision, inherited assumptions and consequential manual changes so you can tell what A started with when comparing builds.

#### Baseline and predictions · 5 points

1. Define one change in workload or data that B and C can repeat, identifying what stays fixed.
2. Predict the first runtime limit and name a signal that would test the prediction.
   Label projections clearly.
3. Use a change scenario or peer review to predict where a contributor would struggle and what would reveal that difficulty.
4. Propose a response to the runtime limit and explain its cost.
5. Propose a response to the contributor difficulty and explain its cost.

#### Ownership and reflection · 3 points

1. Explain what your chosen workflow promises, what lies outside its responsibility and which check verified that promise.
2. Use a specific change to explain where the model succeeded or needed help.
3. Explain how tools, environment or team decisions could account for part of that outcome.

### [Challenge-specific criteria](02_challenge.md#what-to-do-and-submit) (10 points)

#### Comparable build · 2 points

1. Show that B started fresh with the approved small model and one agent at a time.
   Identify what you carried over from A.
2. Repeat A’s acceptance examples and question the measurement boundary. Justify keeping or changing it and explain comparability.
   Explain any differences in behavior, stack or test conditions that affect the comparison.

#### Architecture under pressure · 5 points

1. Predict how a specific design choice in B will behave under pressure and explain why.
2. Repeat A’s primary pressure on B and explain how the result supports or challenges that prediction.
3. Test a correctness or recovery case.
   Explain what held or broke and what a proposed response would need to protect.
4. Check Little’s Law for one boundary in A, B or the [supplied queue example](02_challenge.md#apply-runtime-pressure).
   Use the same work and time window for all three quantities and explain whether the flow was stable enough to interpret the result.
5. Show one development bottleneck, what you tried and the result, or justify a specific next step from the evidence.

#### A–B comparison · 3 points

1. Use evidence from your own A and B to show a difference that mattered to users or developers.
2. Explain a likely cause, a plausible alternative and what remains uncertain.
3. Check one explanation of the A–B difference against code, a trace or another run and explain what the check confirmed or changed.

In Establish and Challenge, link both reviews and your response.
They can support the points above, for example by revealing a change risk.

### [Compare-specific criteria](03_compare.md#what-to-do-and-submit) (10 points)

#### Fleet and integration · 3 points

1. Trace a handoff between two independent agents in your own fleet, identifying each agent’s model, route and output.
2. Show a failed check or mistaken assumption, the correction, the rerun and who accepted the integrated result.
3. Compare what B and C delivered and the time, human effort and model use through acceptance.
   Account for retries and explain gaps or other possible causes of the difference.

#### Scaling and deployment · 4 points

1. Apply a scalability law or model to a design decision.
   State the assumptions and compare the prediction with observations.
2. Implement one response and compare before and after using the same fixture, workload and correctness checks.
3. Exercise a failure or recovery obligation introduced by the change and show what happened.
4. Deploy the selected revision, rerun your baseline and explain how the deployment conditions affect the result.

#### Final decision · 3 points

1. Compare A, B and C under the same primary pressure in one table. Flag any differences in method that limit comparison.
   Separate observations, inferences and proposals.
2. Choose an architecture and workflow for your constraints.
   Use evidence to explain why you rejected an alternative.
3. Identify who would operate and correct the system and a measurement that would change your choice.

### A worked Compare score

Imagine a team that cached the workspace feed.
Their model predicted 20 database reads per 100 feed requests if 80 hit the cache.
With the same workload, the three runs gave p95 read times of 108, 110 and 112 ms before the change and 109, 112 and 113 ms afterwards.
Only 3 requests in 100 hit the cache.
The verifier also created an item and saw that it was missing from the cached feed.
The team reverted the cache and checked that a newly created item appeared immediately.
Here is one possible assessment of their submission.

| Criteria               | Points | What the reviewer could verify                                                                                                                       |
| ---------------------- | -----: | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Working application    |    4/5 | The tracker passed checks 1–4, but the team supplied no check of invalid actions.                                                                    |
| Reproducible setup     |    1/2 | The reviewer needed help loading the fixture.                                                                                                        |
| Scalability            |    4/6 | The team justified a repeatable workload and boundary, showed both conditions, variation and resource use, and explained hits. Timeouts and limits were missing. |
| Architecture           |    3/5 | The team traced the read path and justified caching over direct reads, but left state ownership and the effects of growth unclear.                   |
| Development workflow   |    2/2 | The log covered attempts, resource use and the human check that justified accepting the rollback.                                                    |
| Fleet and integration  |    2/3 | The team showed the handoff and correction but omitted the comparison of effort with B.                                                              |
| Scaling and deployment |    3/4 | The model, matched runs and stale-read test earned points 1–3, but the deployed rerun was missing.                                                   |
| Final decision         |    2/3 | The matrix compared all builds and justified the architecture and workflow, but gave no signal for revisiting the choice.                            |

That is **14/20 + 7/10 = 21/30** for Compare.
The team earned credit for finding out why the cache was a poor fit and acting on that evidence.
The phase score clears the 10-point minimum.
Passing the course also depends on the other two project scores, the seven diary entries and the overall points threshold.

## What earns my individual points?

Use your private portfolio’s [authorship note](project_procedures.md#authorship) to make clear which observations, writing and decisions are yours.

### Participation and learning diary (3 points per lecture)

- **1** for participating live or completing the announced remote activity.
- **1** for describing a concrete idea, observation, question or expectation related to the lecture.
- **1** for explaining how it shapes your understanding or a decision you might make.

::label[mandatory-individual-work]

Each lecture counts once toward the seven-lecture minimum if your submitted entry earns a point for the idea, the connection or both.
Participation alone does not count.
We strongly recommend attending Lectures 1 and 10 and writing the opening and closing reflections.
Neither attendance nor an entry for either session is required.
You can earn both writing points even if you missed the session.
See the [learning diary guide](learning_diary.md) for examples and submission instructions.

## Final self- and peer-assessment

Submit once, privately, alongside your Compare portfolio after the last lecture. [Spring deadlines](/project/deadlines/)
You can complete this even if you missed Lecture 10 or skipped its diary entry.
If you miss the deadline, contact staff privately for a completion opportunity.
Your grade stays pending until you submit.
A missing report from a teammate does not block your grade.

### What grade would you propose?

Propose a grade from **1 to 5** for your learning and contribution.
A few sentences with links to your diary or project work can be enough.

- What did you learn about scalability?
  Which result changed your thinking?
- What did you contribute?
  Point to a decision or check you influenced.
- What would you do differently next time?

### How do I assess each person?

Rate yourself and everyone you worked with on a project team once across the course.
For each person, describe their most valuable contribution and suggest one improvement.
If you lack evidence, explain what you could observe. [Solo arrangements](solo.md#individual-assessment)

- **Reliability:** Did they keep commitments and communicate difficulties in time?
- **Initiative:** Did they identify and take on useful work?
- **Contribution:** What did their work add to the result?
- **Engineering judgment:** Did they question assumptions, check results and take responsibility for decisions?
- **Collaboration:** Did they share knowledge, support others and help the team decide?

Use the same scale for each category: **3** met expectations; **2** sometimes fell short; **1** consistently fell short; **4** frequently exceeded expectations; **5** made consistently exceptional contributions.
Use **0** for insufficient information.
Staff treat 0 as unknown.
For example, “Sam reproduced a duplicate event and checked the fix after restart” tells the reviewer more than “Sam worked hard.”

### When can my grade change?

The instructor reviews results **within two points of a boundary between passing grades**, including the boundary itself.
On the standard scale these windows are **70–74, 82–86, 94–98 and 106–110** after any deductions.
For an adjusted maximum, use the first whole point reaching each percentage threshold.
Calibration cannot turn a fail into a pass or a pass into a fail.

The instructor may keep your provisional grade or choose the grade on the other side of that boundary.
Your points and teammates’ grades stay unchanged.
Staff check your account and peer observations against project history, diary entries and TA observations.
They never average ratings into a grade.
A proposal or peer report alone cannot change it.
You can respond to concerns before a lower grade is confirmed.
Your instructor explains the decision privately.

For example, **95/120** gives a provisional 3. If the project history and your diary show you independently diagnosed and corrected a measurement error hidden by the shared mark, the instructor could award 4.
At **96**, a single low peer rating is insufficient to lower a 4.
At **93**, the grade stays 3 unless staff correct a marking error.

Peer reports and individual scores are private.
Your team receives its project breakdown and feedback.
You receive your individual breakdown, total and progress against the passing requirements.
Staff explain corrections to the affected students and retain the original result and reason. [Portfolio submission and access](00_introduction.md#groups-submissions-and-access)
