# Spring 2027 deliverables and deadlines

One teammate submits the team’s work in [MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783).
Each student submits a private portfolio.

## When is each hand-in due?

All times are **Helsinki time**.

| Activity                | [Establish (A)](01_establish.md#what-to-do-and-submit) | [Challenge (B)](02_challenge.md#what-to-do-and-submit) | [Compare (C)](03_compare.md#what-to-do-and-submit) |
| ----------------------- | ------------------------------------------------------ | ------------------------------------------------------ | -------------------------------------------------- |
| Team · Frozen source    | Mon 1 Feb, 09\:00                                      | Mon 1 Mar, 09\:00                                      | Mon 22 Mar, 23\:59                                 |
| Team · Peer review      | Thu 4 Feb, 23\:59                                      | Thu 4 Mar, 23\:59                                      | None                                               |
| Team · Final evidence   | Mon 8 Feb, 23\:59                                      | Mon 8 Mar, 23\:59                                      | Mon 22 Mar, 23\:59                                 |
| You · Private portfolio | Mon 8 Feb, 23\:59                                      | Mon 8 Mar, 23\:59                                      | Wed 24 Mar, 23\:59                                 |
| Live · Zoom             | [Mon 1 Feb, 10\:15–12\:00](/slides/lecture-4/)         | [Mon 1 Mar, 10\:15–12\:00](/slides/lecture-7/)         | [Mon 22 Mar, 10\:15–12\:00](/slides/lecture-10/)   |

**Compare:** Bring work in progress to the 15 March discussion.
Nothing is due that day.
Present your decision on 22 March and make **one team submission by 23\:59** that evening.
Include frozen C, setup instructions and runnable checks for a TA to inspect, together with your final comparison, experiment and deployment results.
There is no cross-team review or response to submit.
You have until 24 March to submit your portfolio, including a Lecture 10 diary reflection if you choose to write one.

## Week by week

Plan for **45–60 minutes per lecture** to read the suggested sections and try one activity.
Use more or less time as you need.
We don’t track your time.
Reading and practice are ungraded.
The [weekly reading guide](#weekly-reading-guide) suggests where to start.
Explore the rest of the book as questions come up.
Use work you already have for discussion.
The [hand-in dates](#when-is-each-hand-in-due) are separate.

| Lecture                            | What to work on                                                                     | What to discuss                            |
| ---------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------ |
| [1 · 11 Jan](/slides/lecture-1/)   | Join a team and [start A](01_establish.md#your-first-session-with-a-coding-agent).  | What should survive a restart?             |
| [2 · 18 Jan](/slides/lecture-2/)   | Trace one change from the screen to stored data.                                    | How did you check the agent’s work?        |
| [3 · 25 Jan](/slides/lecture-3/)   | [Measure A](project_procedures.md#measure-the-application) and choose one pressure. | What might reach a limit first?            |
| [4 · 1 Feb](/slides/lecture-4/)    | Present A, review another build and [start B](02_challenge.md).                     | What will you try differently?             |
| [5 · 8 Feb](/slides/lecture-5/)    | Finish A’s evidence and try a change in B.                                          | Where did development slow down?           |
| [6 · 15 Feb](/slides/lecture-6/)   | Repeat A’s pressure on B and check one assumption.                                  | What else could explain the result?        |
| [7 · 1 Mar](/slides/lecture-7/)    | Present B, review another build and [plan C’s fleet](03_compare.md#fleet-plan).     | How will you check the handoff?            |
| [8 · 8 Mar](/slides/lecture-8/)    | Finish B’s evidence, check C and choose an improvement.                             | What do you expect it to change?           |
| [9 · 15 Mar](/slides/lecture-9/)   | Discuss work in progress and choose what to check before presenting.                | What could make your recommendation wrong? |
| [10 · 22 Mar](/slides/lecture-10/) | Present your decision and submit frozen C and final evidence together.              | Which build would you maintain?            |

There is no lecture on 22 February (exam week).
For your private portfolio, use Lectures 1–3 for A, 4–6 for B and 7–10 for C. [Diary guide](learning_diary.md#how-do-i-submit-my-entries)

## Participation without attending live

You can earn the same **one participation point per lecture** by answering that lecture’s **Apply** question in the [weekly reading guide](#weekly-reading-guide).
Write two or three sentences under **Participation** in your private MyCourses portfolio for that phase, with the lecture number.
Keep the answer separate from your diary entry.
Only diary writing counts toward the seven-entry minimum.
Use the usual portfolio deadline.
If you participated live, you don’t need to answer the question.

## Weekly reading guide

Open the lecture you’re preparing for. **Apply** gives you a question to take back to your project.
You can start Lecture 1’s reading after we meet.
Read the selections for Lectures 4 and 7 before the Zoom discussions.
There’s nothing extra to submit.

### Lecture 1 · What should still work as demand grows?

- **Read:** [Start with a goal](/chapters/what-is-scalability/#begin-with-the-goal-that-must-continue-to-hold) and [four kinds of pressure](/chapters/what-is-scalability/#four-pressures-on-a-web-application).
- **Try:** In the [growing feed example](/chapters/what-is-scalability/#two-pressures-change-at-once), choose a third run before reading the result.
  How would you separate the effects of more readers and more history?
- **Apply:** What should someone using your tracker still be able to do as the history grows?

### Lecture 2 · Can you trust a passing test?

- **Read:** [Let a failed check guide the next attempt](/chapters/scalable-development/#let-a-failed-check-guide-the-next-attempt) and [the project harness](/chapters/scalable-development/#the-project-harness).
- **Try:** In the [workflow lab](/chapters/scalable-development/#demo-deterministic-boundary-lab), predict what happens when an old patch’s test result arrives after a new patch is approved.
  Check your prediction.
- **Apply:** How do you know the check you ran belongs to the revision you accepted?

### Lecture 3 · Which requests counted?

- **Read:** [Why benchmark?](/chapters/benchmarking/#why-benchmark) and [check measurements against a model](/chapters/benchmarking/#check-measurements-against-a-model).
- **Try:** In the [benchmark lab](/chapters/benchmarking/#simulated-benchmark-lab), increase the share of slow requests.
  When does p95 miss the objective?
- **Apply:** If your slowest requests time out, where would you see them in A’s report?

### Lecture 4 · What if the reply gets lost?

- **Read:** [Where should work happen?](/chapters/architecture/#where-should-work-happen) and [where should state live?](/chapters/architecture/#where-should-state-live).
- **Try:** [Trace a start request](/chapters/architecture/#trace-a-request-across-its-commit-boundary).
  Imagine the connection drops just after the database commits.
  What does the browser know?
- **Apply:** If someone tries again in A, what prevents a second start event?

### Lecture 5 · Why did a small change take so long?

- **Read:** [Where friction comes from](/chapters/friction/#where-does-friction-come-from) and [when a shortcut becomes technical debt](/chapters/friction/#when-does-a-shortcut-become-technical-debt).
- **Try:** Decide whether to [share three identical servers](/chapters/friction/#would-you-share-these-three-servers).
  Read the original decision, then revisit your reasoning.
- **Apply:** Which decision from A saved you time in B, or made a change harder?

### Lecture 6 · When is it safe to trust the result again?

- **Read:** [How failure spreads](/chapters/reality/#how-does-failure-spread) and [how to recognize recovery](/chapters/reality/#when-has-the-system-recovered).
- **Try:** In the [check-in incident](/chapters/reality/#investigate-an-incident-evidence-packet), stop at 09\:10.
  Would you trust the attendance total?
  Check the individual IDs.
- **Apply:** After a retry in B, what would you inspect besides the total event count?

### Lecture 7 · What can a second agent speed up?

- **Read:** [What is an agent fleet?](/chapters/agent-fleets/#what-is-an-agent-fleet) and [how to divide the work](/chapters/agent-fleets/#how-should-agents-divide-the-work).
- **Try:** In the [Amdahl’s Law example](/chapters/agent-fleets/#amdahl-s-law-and-the-sequential-bottleneck), keep parallelizable work at 80% and increase the number of agents.
  Which wait remains?
- **Apply:** What must the second agent know before it can check the first agent’s work on C?

### Lecture 8 · What limits throughput?

- **Read:** [Where the 400 milliseconds went](/chapters/scaling/#where-did-the-400-milliseconds-go) and [what to do about a bottleneck](/chapters/scaling/#what-can-you-do-about-a-bottleneck).
- **Try:** In the [saturation lab](/chapters/scaling/#saturation-boundary-lab), raise demand until one stage limits throughput.
  Increase its capacity.
  What limits throughput next?
- **Apply:** Which measurement would tell you whether your proposed change addresses the first limit?

### Lecture 9 · What would change your recommendation?

- **Read:** [Three connected loops](/chapters/recap/#one-system-three-connected-loops) and [what the comparison can teach you](/chapters/recap/#what-did-the-comparison-teach-you).
- **Try:** Take one row of the [evidence matrix](/chapters/recap/#course-reference-the-evidence-matrix).
  Separate an observation from your explanation.
  Could another explanation fit?
- **Apply:** What could you still check before presenting, even if C is unfinished?

### Lecture 10 · Which build would you maintain?

- **Read:** Revisit [Learning where to look](/chapters/recap/#learning-where-to-look) and one decision in your own evidence index.
- **Try:** Rehearse your recommendation using one result.
  Ask a teammate what they would need to know to restore service after a failure.
- **Apply:** Would taking responsibility for recovery change your choice?
  Use this discussion to prepare your presentation.

## What goes in each hand-in?

1. **Frozen source.** Identify the exact revision.
   Include setup instructions, runnable checks and an index of common and phase evidence so far.
2. **Peer review (Establish and Challenge only).** [Review the assigned frozen build](/project/procedures/#review-another-team-s-application) and send your report to its authors.
3. **Final evidence.** Add your results to the [same index](/project/procedures/#submit-one-evidence-bundle-per-phase).
   In Establish and Challenge, include the review you received and your response.
   Link the frozen revision.
4. **Private portfolio.** Include your participation evidence, [diary entries and authorship note](/project/learning-diary/#how-do-i-submit-my-entries).
   After Lecture 10, submit the [confidential final assessment](/project/grading/#final-self-and-peer-assessment) once by **24 March at 23\:59** for grade confirmation.
   Keep assessments out of the team index.

### What can we correct after submission?

You can clarify documentation or setup instructions without asking for permission.
Send staff a short note in MyCourses naming the phase, frozen revision and clarification.
Leave the submitted archive and original results intact.
If a reviewer needs a missing instruction to complete setup, the [setup rubric](/project/grading/#reproducible-setup) awards one of two points.

Staff assess application functionality on the frozen revision.
If you fix a defect later, you can show what you learned in your review response or evidence index.
Label the new revision and show the original failure alongside the rerun.
The fix does not change the original result or score for that functionality.

### Can I study another team’s code?

Yes.
In MyCourses, open **Learn from other teams** to explore any shared build, beyond the one you review.
Establish and Challenge open after the peer review deadlines (4 February and 4 March at 23\:59 Helsinki time).
Compare opens after the team deadline (22 March at 23\:59).
Until then, use only the work staff assign you for review.

Try tracing one operation, such as starting a task twice.
Where does each build prevent a duplicate event?
You can run checks in an isolated copy with synthetic data.
Keep the files within the course.
Don’t upload them to an AI service or copy another team’s implementation, tests or configuration into your build.
Credit ideas you use in your [evidence index](/project/procedures/#submit-one-evidence-bundle-per-phase).
Browsing is optional and earns no extra points.

In **Start here**, each student can give separate permission for the assigned review exchange and for class browsing.
Staff share a file only with permission from all its authors.
Declining or leaving a question unanswered has no effect on marks or access to shared examples.
Staff arrange alternative review material when needed.
Contact staff privately to change your choices.
Files already downloaded cannot be recalled.
Portfolios, grades and individual feedback stay private.

### What should we present on Zoom?

Find your Zoom link, room and speaking order in MyCourses.
Join the main room at 10\:15.
Each team has **six minutes to present and four for questions**.
Show your build, a diagram or a measurement.
Slides are optional.
No video submission is required.

- **Establish:** Explain one baseline result.
  The [Challenge briefing](/slides/lecture-4/#challenge-what-will-you-test-in-b) follows.
- **Challenge:** Show one A–B difference.
  What else could explain it?
  The [Compare briefing](/slides/lecture-7/#compare-how-will-you-check-the-handoff) follows.
- **Compare:** Use evidence from all three builds to explain one decision.
  The [course recap](/slides/lecture-10/) follows.
  We strongly encourage everyone to attend.
  Your team presents even if an individual member is absent.

### What if the department model goes offline?

You can work by hand or manually switch to a model you already have access to under the [spring outage policy](https://github.com/bebraw/scalability_book/blob/main/specifications/course_environment.md#spring-2027-if-the-department-model-goes-offline).
Choose a similar size and coding capability where possible.
Keep the phase and data rules and return to the assigned route when it recovers.
In **Setup and provenance**, record when and why you switched, the assigned and actual model, route, affected tasks or roles and usage.
Explain how any differences affect your comparison.
You don’t need to pay for access.
Contact staff privately in MyCourses if the outage blocks your work or threatens a deadline.

## Late submissions

You can submit late until **the same Helsinki time seven calendar days after your deadline**.
If staff approve an extension, count from your new deadline.
Without an extension, the Compare cutoffs are **29 March at 23\:59** for the team submission and **31 March at 23\:59** for the private portfolio.

If you miss a source freeze, contact staff privately in MyCourses right away to arrange your first submission.
The late window does not let you replace a frozen archive or move your other deadlines.

Each late hand-in costs **2 course points per started 24 hours**, up to **6 points per student per phase** across the hand-ins due that phase.
A late team submission affects everyone on the team.
The combined Compare source and evidence count as one hand-in.
A late portfolio affects only you.

Contact staff privately in MyCourses if you need an extension, an assignment has closed or another team’s missing submission prevents your review.

### How are deductions calculated?

We measure lateness from your deadline, including any approved extension, to the submission time in MyCourses.
A review submitted 26 hours late costs each teammate 4 points.
If your portfolio is also 3 hours late, you lose 6 points in total.
Your teammates still lose 4.

MyCourses shows deductions separately.
The [10/30 project minimum](/project/grading/#passing-and-final-grade) applies before deductions.
The 50% pass threshold and final grade use your total after deductions.
Accepted late entries count if they earn a writing point.
