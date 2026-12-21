# TA grading guide · Spring 2027

Use the [course rubric](../specifications/grading.md) and [late policy](../specifications/spring_2027_deadlines.md#late-submissions) for decisions.
This is a blank setup template.
Keep student work, scores and feedback in MyCourses.

## Team project · mark once per team

Start at the frozen revision and its evidence index.
Use the five common rows and the three rows for the current phase.
In MyCourses, set the group assignment maximum to **30**, choose **Rubric** and create levels from zero through each row’s maximum.
Use the rubric’s full-credit descriptions and agree on examples of partial credit before the first marking round.
Reuse the common rows in B and C.

| Criterion            |    Max | Look for                                                          |
| -------------------- | -----: | ----------------------------------------------------------------- |
| Working application  |      6 | Walkthrough, invalid action, restart and known gaps               |
| Reproducible setup   |      4 | Fresh checkout, demo data and working checks                      |
| Scalability          |      5 | Measured boundary, workload and a claim the results support       |
| Architecture         |      3 | One traceable change, state owner and consequences                |
| Development workflow |      2 | Agent work, failures, human corrections, acceptance and resources |
| **Common subtotal**  | **20** |                                                                   |

| Phase | Criterion                   | Max | Look for                                                                                                       |
| ----- | --------------------------- | --: | -------------------------------------------------------------------------------------------------------------- |
| A     | Workflow and setup          |   4 | One large-model agent, repeatable steps and manual work                                                        |
| A     | Baseline and predictions    |   4 | Repeatable load and pressure, runtime and contributor predictions                                              |
| A     | Ownership and reflection    |   2 | Ownership card and plausible explanations for the result                                                       |
| B     | Comparable build            |   3 | Fresh small-model build, same behavior and declared differences                                                |
| B     | Architecture under pressure |   5 | Hypothesis, pressure and recovery or correctness checks, Little’s Law, ownership, reviews and friction finding |
| B     | A–B comparison              |   2 | Evidence from both builds, another explanation and uncertainty                                                 |
| C     | Fleet and integration       |   3 | Handoff, checked correction, acceptance and measured cost against B                                            |
| C     | Scaling and deployment      |   5 | Prediction, before and after, new failure or recovery check and deployed rerun                                 |
| C     | Final decision              |   2 | Evidence matrix, rejected alternative and what would change the decision                                       |

Give each team one specific observation and one useful next check.
For example: “Your cache cut database reads, but the measured p95 stayed flat.
Trace the slow requests before claiming that users saw a faster feed.”
Explain deductions beside the affected criteria.
Keep individual comments private.

## Private portfolio · mark once per student

| Criterion                                  |    Max | Look for                                                                                |
| ------------------------------------------ | -----: | --------------------------------------------------------------------------------------- |
| Self-assessment                            |      3 | Contribution, decision, learning and improvement                                        |
| Peer feedback                              |      3 | Specific observations about each teammate’s work                                        |
| Response and reflection                    |      3 | Agreement or disagreement, working conditions and an adjustment                         |
| Reliable contribution and shared ownership |      3 | Commitments, review and acceptance supported by project history and peer reports        |
| **Assessment subtotal**                    | **12** | Use [solo equivalents](../specifications/solo.md#individual-assessment) where approved. |

For each of Lectures 1–10, award one point for live participation or the announced remote equivalent.
Award the two writing points independently: one for a specific idea, observation, question or expectation and one for explaining its significance for understanding or a decision.
**Count a lecture toward the seven-entry minimum only if the diary earns a point for the idea, the connection or both.**
A zero-point entry does not count, even if the student earned the participation point.
Count each lecture once across all portfolios.
Strongly encourage Lectures 1 and 10 and their reflections.
Students may skip both.
For example, “I expected a faster server to fix every slowdown.
Now I’d check whether the queue is at the database before buying capacity” can earn both writing points without attendance.

Use the [learning diary example](../specifications/learning_diary.md#what-does-a-useful-entry-look-like) to discuss how to award the two writing points before marking.

## MyCourses gradebook setup

Use numeric grade items.
The IDs below are suggestions for a rehearsal with fictional submissions.
Keep calculated totals hidden until all expected work is marked and approved exceptions have been checked.
Leave unmarked work pending.
A formula can treat a blank as zero.

| Suggested IDs      | Enter once                                           | Use                                                        |
| ------------------ | ---------------------------------------------------- | ---------------------------------------------------------- |
| `A`, `B`, `C`      | Raw project marks, each out of 30                    | Apply the same mark to the team members for that phase.    |
| `IA`, `IB`, `IC`   | Private assessments, each out of 12                  | Individual points                                          |
| `L1` through `L10` | Lecture points, each out of 3                        | Individual points                                          |
| `D1` through `D10` | Diary earned at least one point: 1 or 0              | Exclude participation and use this flag for counting only. |
| `PA`, `PB`, `PC`   | Confirmed deductions per student and phase, each 0–6 | Subtract once from course points.                          |

For each late hand-in, use the effective deadline including approved extensions.
Deduct two points per started 24 hours.
Combine the team deductions (source, final evidence and, in A and B only, peer review) and the student’s portfolio deduction, capped at six per phase.
Apply the project minimum to the raw mark.

### Calculation templates for the standard 156-point route

Create separate calculated items for `Entries` (maximum 10), `Points` (maximum 156) and the final grade (maximum 5).
Use explicit formulas so helper items do not add extra points to the total.
Rehearse these in the course workspace before release; argument separators depend on language settings.

**Entries**

```text
=[[D1]]+[[D2]]+[[D3]]+[[D4]]+[[D5]]+[[D6]]+[[D7]]+[[D8]]+[[D9]]+[[D10]]
```

**Points**

```text
=[[A]]+[[B]]+[[C]]+[[IA]]+[[IB]]+[[IC]]+[[L1]]+[[L2]]+[[L3]]+[[L4]]+[[L5]]+[[L6]]+[[L7]]+[[L8]]+[[L9]]+[[L10]]-[[PA]]-[[PB]]-[[PC]]
```

**Final grade**

```text
=if(min([[A]],[[B]],[[C]])<10,0,if([[Entries]]<7,0,if([[Points]]*100>=156*90,5,if([[Points]]*100>=156*80,4,if([[Points]]*100>=156*70,3,if([[Points]]*100>=156*60,2,if([[Points]]*100>=156*50,1,0)))))))
```

### Rehearsal cases

Use fictional records.
Check the student view for privacy and confirm the group mark reaches every intended member.

| Case                                                                                                         | Expected result                                                     |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| All projects at least 10, seven qualifying entries, 77 points after deductions                               | Fail; below 50%                                                     |
| Same conditions, 78 points and entries for Lectures 2–8 only                                                 | Grade 1                                                             |
| Seven entries submitted, six earn diary points and the seventh earns only participation                      | Fail; six qualifying entries                                        |
| Seven entries including Lecture 10 each earn one diary point, all projects at least 10 and 78 points overall | Grade 1 even if the student missed those live sessions              |
| 120 points, six entries                                                                                      | Fail; diary minimum                                                 |
| 120 points, nine entries, B scored 9                                                                         | Fail; project minimum                                               |
| A scored 10, its team review was 26 hours late and the student’s portfolio was three hours late              | A still meets its minimum; deduct six course points for that phase. |
| All minima met, 140 then 141 points                                                                          | Grades 4 then 5                                                     |
| Mark missing, extension unresolved or individual minimum or denominator adjusted                             | Hold for instructor review.                                         |

[Aalto: assignment rubrics](https://www.aalto.fi/en/services/mycourses-assignment-activity) · [Aalto: calculations and Sisu export](https://www.aalto.fi/en/services/mycourses-grading)
