# TA grading guide · Spring 2027

Use the [course rubric](../specifications/grading.md) and [late policy](../specifications/spring_2027_deadlines.md#late-submissions) for decisions.
Treat a documented [spring outage fallback](../specifications/course_environment.md#spring-2027-if-the-department-model-goes-offline) as an approved route, even when the closest available model differs in size or capability.
Check the affected work, phase rules and limits on the comparison in the existing evidence.
No separate approval or report is needed.
This is a blank setup template.
Keep student work, scores and feedback in MyCourses.

## Team project · mark once per team

Start at the frozen revision and its evidence index.
Use the five common rows and the three rows for the current phase.
In MyCourses, set the group assignment maximum to **30**, choose **Rubric** and create levels from zero through each row’s maximum.
Use the [numbered items](../specifications/grading.md#common-criteria-20-points) as the scoring key.
Award one whole point per verified item and add the points in that row.
From `2026-12-v21`, start with the team’s acceptance examples and ADRs.
Check each shared property in the team’s own terms.
Ask what a fast but incorrect result would look like and how the team would detect it.
Judge whether the workload represents the stated use and whether changes in method limit the A–B–C comparison.
Teams can earn full credit with different domains, tools and workloads.
Raw throughput across teams is not a grading criterion.
Items are independent.
For setup, choose a single level: 2 for independent setup, 1 for success with help, 0 if the reviewer cannot complete setup.
Distinguish a check that reports a defect from an inability to run the check.
Score other verifiable evidence even if setup fails.
Before marking, have each TA independently score the [worked Compare example](../specifications/grading.md#a-worked-compare-score) and discuss any differences.
Reuse the common rows in B and C.

Score application behavior on the frozen revision.
Later fixes can illustrate learning in the review response.
Assess the separately submitted Compare scaling experiment and deployment on their declared revisions as usual.

| Criterion            |    Max | Look for                                                                              |
| -------------------- | -----: | ------------------------------------------------------------------------------------- |
| Working application  |      5 | Creation, transitions, history and filters, summary and restart, invalid actions      |
| Reproducible setup   |      2 | Clean copy, demo data and runnable checks                                             |
| Scalability          |      6 | Measurement design (2), observations (2), interpretation (2)                          |
| Architecture         |      5 | Responsibilities and state (2), choice and alternative (2), change under pressure (1) |
| Development workflow |      2 | Traceable work and resources (1), human verification and acceptance (1)               |
| **Common subtotal**  | **20** |                                                                                       |

| Phase | Criterion                       | Max | Look for                                                                                                       |
| ----- | ------------------------------- | --: | -------------------------------------------------------------------------------------------------------------- |
| A     | Controlled development baseline |   2 | Single-agent conditions, starter and manual changes                                                            |
| A     | Baseline and predictions        |   5 | Repeatable pressure, two predictions and two responses with costs                                              |
| A     | Ownership and reflection        |   3 | Workflow promise and check, model behavior, other influences                                                   |
| B     | Comparable build                |   2 | Fresh single-agent build, matched checks and conditions                                                        |
| B     | Architecture under pressure     |   5 | Prediction, repeated pressure, correctness or recovery, Little’s Law, development bottleneck                   |
| B     | A–B comparison                  |   3 | Evidence from both builds, competing explanations and one explanation checked against code, a trace or a rerun |
| C     | Fleet and integration           |   3 | Handoff, checked correction and acceptance, comparison with B                                                  |
| C     | Scaling and deployment          |   4 | Model prediction, matched experiment, new failure or recovery check, deployed rerun                            |
| C     | Final decision                  |   3 | Team’s A–B–C table, justified choice and rejected alternative, operational responsibility and decision trigger |

Give each team one specific observation and one useful next check.
For example: “Your cache cut database reads, but the measured p95 stayed flat.
Trace the slow requests before claiming that users saw a faster feed.”
Explain missing points by item number, for example “Scalability 4/6: items 4 and 6 lack timeout totals and a limit on the claim.”
Use a shared result for different questions.
Do not penalize the same setup problem again under the development baseline.
Keep individual comments private.

## Private portfolio · mark once per student

For each of Lectures 1–10, award one point for live participation or the announced remote equivalent.
For spring 2027, award the remote point for a two- or three-sentence response to that lecture’s [Apply question](../specifications/spring_2027_deadlines.md#weekly-reading-guide) under **Participation** in the private phase portfolio.
Score participation once per lecture and assess the diary separately.
Award the two writing points independently: one for a specific idea, observation, question or expectation and one for explaining its significance for understanding or a decision.
**Count a lecture toward the seven-entry minimum only if the diary earns a point for the idea, the connection or both.**
A zero-point entry does not count, even if the student earned the participation point.
Count each lecture once across all portfolios.
Strongly encourage Lectures 1 and 10 and their reflections.
Students may skip both.
For example, “I expected a faster server to fix every slowdown.
Now I’d check whether the queue is at the database before buying capacity” can earn both writing points without attendance.

Use the [learning diary example](../specifications/learning_diary.md#what-does-a-useful-entry-look-like) to discuss how to award the two writing points before marking.

## Grade confirmation

Collect one private [final assessment](../specifications/grading.md#final-self-and-peer-assessment) per student alongside Compare.
Use the same questions and 0–5 anchors for self and teammates across all three builds.
For [solo work](../specifications/solo.md#individual-assessment), use independent feedback and the student's response.
Keep ratings and names out of group feedback and grade exports.

1. Check for a proposed grade, rationale and reports on the student and each teammate.
   Treat 0 as unknown.
   Offer completion for missing work and leave that student's final grade pending.
   Never withhold another student's grade for a missing peer report.
2. Calculate the provisional grade after deductions.
   Check all three minima.
   Correct marking errors separately and record the reason.
3. For passing results in 70–74, 82–86, 94–98 or 106–110, ask the instructor to review the boundary.
   For adjusted maxima, use ±2 points around the first integer reaching 60%, 70%, 80% or 90%.
4. Check specific claims against the diary, project history and TA observations.
   Never average ratings.
   If evidence is weak or conflicting, retain the provisional grade.
   Give the student a chance to answer any adverse evidence before lowering a grade.
5. Record the decision and supporting evidence privately.
   Keep the grade or move across that boundary by one grade.
   Leave points intact.
   Explain the decision to the student without quoting confidential reports or naming reviewers.
   Revisit the decision if evidence changes.

## MyCourses gradebook setup

Use numeric grade items.
The IDs below are suggestions for a rehearsal with fictional submissions.
Keep calculated totals hidden until all expected work is marked and approved exceptions have been checked.
Leave unmarked work pending.
A formula can treat a blank as zero.

| Suggested IDs      | Enter once                                           | Use                                                        |
| ------------------ | ---------------------------------------------------- | ---------------------------------------------------------- |
| `A`, `B`, `C`      | Raw project marks, each out of 30                    | Apply the same mark to the team members for that phase.    |
| `L1` through `L10` | Lecture points, each out of 3                        | Individual points                                          |
| `D1` through `D10` | Diary earned at least one point: 1 or 0              | Exclude participation and use this flag for counting only. |
| `PA`, `PB`, `PC`   | Confirmed deductions per student and phase, each 0–6 | Subtract once from course points.                          |

For each late hand-in, use the effective deadline including approved extensions.
Accept work through the same Helsinki time seven calendar days later.
Refer later submissions to the teacher for a private extension decision.
Deduct two points per started 24 hours.
In A and B, count source, peer review and final evidence separately.
In C, count the combined source and final evidence once.
Combine the team deductions and the student’s portfolio deduction, capped at six per phase. [MyCourses setup checklist](spring-2027-mycourses.md)
Apply the project minimum to the raw mark.

### Calculation templates for the standard 120-point route

Create separate calculated items for `Entries` (maximum 10), `Points` (maximum 120) and the provisional grade (maximum 5).
Keep a separate manual confirmed grade out of 5 for release and export after the checks above.
Use explicit formulas so helper items do not add extra points to the total.
Rehearse these in the course workspace before release; argument separators depend on language settings.

**Entries**

```text
=[[D1]]+[[D2]]+[[D3]]+[[D4]]+[[D5]]+[[D6]]+[[D7]]+[[D8]]+[[D9]]+[[D10]]
```

**Points**

```text
=[[A]]+[[B]]+[[C]]+[[L1]]+[[L2]]+[[L3]]+[[L4]]+[[L5]]+[[L6]]+[[L7]]+[[L8]]+[[L9]]+[[L10]]-[[PA]]-[[PB]]-[[PC]]
```

**Provisional grade**

```text
=if(min([[A]],[[B]],[[C]])<10,0,if([[Entries]]<7,0,if([[Points]]*100>=120*90,5,if([[Points]]*100>=120*80,4,if([[Points]]*100>=120*70,3,if([[Points]]*100>=120*60,2,if([[Points]]*100>=120*50,1,0)))))))
```

### Rehearsal cases

Use fictional records.
Check the student view for privacy and confirm the group mark reaches every intended member.

| Case                                                                                                         | Expected result                                                     |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| All projects at least 10, seven qualifying entries, 59 points after deductions                               | Fail; below 50%                                                     |
| Same conditions, 60 points and entries for Lectures 2–8 only                                                 | Grade 1                                                             |
| Seven entries submitted, six earn diary points and the seventh earns only participation                      | Fail; six qualifying entries                                        |
| Seven entries including Lecture 10 each earn one diary point, all projects at least 10 and 60 points overall | Grade 1 even if the student missed those live sessions              |
| 100 points, six entries                                                                                      | Fail; diary minimum                                                 |
| 90 points, nine entries, B scored 9                                                                          | Fail; project minimum                                               |
| A scored 10, its team review was 26 hours late and the student’s portfolio was three hours late              | A still meets its minimum; deduct six course points for that phase. |
| C source and final evidence submitted together one hour late, portfolio on time                              | Deduct two points per teammate for one late hand-in.                |
| All minima met, 107 then 108 points                                                                          | Provisional grades 4 then 5; review both before release             |
| Mark missing, extension unresolved or individual minimum or denominator adjusted                             | Hold for instructor review.                                         |

[Aalto: assignment rubrics](https://www.aalto.fi/en/services/mycourses-assignment-activity) · [Aalto: calculations and Sisu export](https://www.aalto.fi/en/services/mycourses-grading)
