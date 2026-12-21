# Course Assessment Rubric

## How do I pass, and what grade can I earn?

::label[passing-and-final-grade]

You pass when you meet all three requirements.

- Earn at least **10 of 30 points on each project**.
- For **any seven of the ten lectures**, earn a writing point in your [private diary entry](#mandatory-individual-work).
- Earn at least **50% of the points available to you**.

There are **156 points** in total.
The usual 50% threshold is **78 points**.
Your team earns up to **90** for three projects (30 each).
Individually, you earn up to **30** for ten lectures (3 each) and **36** for three self- and peer-assessments (12 each).

::label[group-and-individual-scores]

Once you meet all three requirements, your grade follows the percentage of available points you earned. **The required work can earn grade 5.**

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
One piece of evidence may support several criteria.
Within each criterion an accomplishment counts once.
Reviewers use the authorship note to identify what the team produced, checked and decided when applying these criteria. [Example notes](project_procedures.md#authorship)

### Common criteria (20 points)

| Up to | What earns full credit on the submitted revision?                                                                                                                                                               |
| ----: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|     6 | **Working application.** Can a reviewer complete the [common walkthrough](00_common_project.md#show-one-item-from-start-to-finish), including invalid actions and a restart, and see any known defects or gaps? |
|     4 | **Reproducible setup.** Can another team start from a fresh checkout, load the demo data and run the checks using your instructions and declared environment?                                                   |
|     5 | **Scalability.** What did you measure at your chosen boundary, under which workload, and how far do the results support your claim about a limit or trade-off?                                                  |
|     3 | **Architecture.** Can a reviewer trace a change through your system, identify who owns the affected state and explain the consequences of your design decisions?                                                |
|     2 | **Development workflow.** Can a reviewer see what the agents did, what failed, what people corrected and accepted, and what resources the work took where measurable?                                           |

Complete, consistent evidence tied to the submitted revision earns full credit.
A result with one important gap earns most credit.
Partial evidence that is hard to reproduce or defend earns some.
Missing, unusable or contradicted evidence earns zero.
Optional work carries no separate points.
Assessors look at how you used your specifications and decision records.

### [Establish-specific criteria](01_establish.md#what-to-do-and-submit) (10 points)

- **4 — Workflow and setup.** Can another team follow your instructions and checks, see how you used one approved large-model agent and identify manual work?
- **4 — Baseline and predictions.** Can later builds repeat your workload and primary pressure, and test your predictions about runtime growth and contributor effort?
- **2 — Ownership and reflection.** What does your ownership card cover, and what evidence helps distinguish the model’s contribution from the tools, environment and people?

### [Challenge-specific criteria](02_challenge.md#what-to-do-and-submit) (10 points)

- **3 — Comparable build.** Did B start fresh with one approved small-model agent, complete the common behavior and document differences from A?
- **5 — Architecture under pressure.** Did the repeated pressure and a correctness or recovery check support your hypothesis about B?
  Explain your Little’s Law result for A or B.
  Link your ownership card and both reviews.
  For one development bottleneck, show what you tried and the result, or justify your next step.
- **2 — A–B comparison.** What consequential difference did you find between your A and B?
  Show evidence from both, another plausible explanation and what remains uncertain.

### [Compare-specific criteria](03_compare.md#what-to-do-and-submit) (10 points)

- **3 — Fleet and integration.** Can a reviewer follow the handoff between two independent agents, one checked correction and the team's acceptance?
  Compare what B and C delivered and what each cost through acceptance.
- **5 — Scaling and deployment.** What did your application model predict, and how did that prediction compare with what you observed?
  Show before-and-after measurements for one implemented response, test its new failure or recovery obligation and rerun the workload after deployment.
- **2 — Final decision.** Which architecture and workflow would you choose across A, B and C?
  Use your evidence matrix to distinguish observations, inferences and proposals, explain a rejected alternative and name a measurement that would change your choice.

### A worked Compare score

Imagine a team that cached the workspace feed.
Their model predicted 20 database reads per 100 feed requests if 80 hit the cache.
With the same workload, the three runs gave p95 read times of 108, 110 and 112 ms before the change and 109, 112 and 113 ms afterwards.
Only 3 requests in 100 hit the cache.
The verifier also created an item and saw that it was missing from the cached feed.
The team reverted the cache and checked that a newly created item appeared immediately.
Here is one possible assessment of their submission.

| Criteria                      |    Points | What the reviewer could verify                                                                                                 |
| ----------------------------- | --------: | ------------------------------------------------------------------------------------------------------------------------------ |
| Working application and setup | 4/6 + 2/4 | A new item survived a restart, but invalid actions went unchecked and the reviewer needed help loading the fixture.            |
| Scalability and architecture  | 3/5 + 2/3 | The three runs and hit counts explained the decision, though the team omitted timeout totals and who owned cache invalidation. |
| Development workflow          |       1/2 | The log identified the verifier and the person who accepted the correction, with some model usage missing.                     |
| Fleet and integration         |       2/3 | The team compared the two-agent handoff, accepted outcomes and elapsed time with B, but had human review time only for C.      |
| Scaling and deployment        |       3/5 | The team reproduced the stale read and checked its rollback locally, but omitted the deployed baseline rerun.                  |
| Final decision                |       1/2 | The team justified dropping the cache but gave little evidence for choosing C's workflow over A's.                             |

That is **18/30** for Compare.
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

### Self- and peer-assessment (12 points per phase)

Each criterion earns up to **3 points**.

- **Self-assessment.** What did you contribute and learn, and what would you improve?
  Link one decision you challenged, tested or reviewed and explain the outcome.
- **Peer feedback.** Give each teammate specific, respectful feedback on work you observed.
- **Response and reflection.** Where did the team agree or differ, what affected the way you worked together and what did you adjust?
- **Reliable contribution and shared ownership.** Which commitments did you keep, and how did you help the team review and accept work?
  The instructor weighs your account, peer reports and project evidence.

Peer reports and individual scores are private.
Your team receives its project breakdown and feedback.
You receive your individual breakdown, total and progress against the passing requirements.
Staff explain corrections to the affected students and retain the original result and reason. [Portfolio submission and access](00_introduction.md#groups-submissions-and-access)
