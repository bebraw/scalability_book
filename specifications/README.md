# Course Project Specifications

The course uses one common application contract and three phase-specific development setups:

1. [Project introduction](00_introduction.md) — the three projects, group and individual responsibilities, staged submissions, class access, and shared course guidelines.
2. [Common project specification](00_common_project.md) — the behavior to demonstrate in your own interpretation of the Work Activity Tracker and what to compare across builds.
3. [Establish](01_establish.md) — implementation A with a large-model single agent.
4. [Challenge](02_challenge.md) — implementation B with a small-model single agent.
5. [Compare](03_compare.md) — implementation C with an agent fleet, analysis of its actual execution record, and the final comparison; importing the trace into C is optional.

For Aalto CS-E4770, the [spring 2027 deliverables and deadlines](spring_2027_deadlines.md) list each team and individual hand-in and explain late deductions.
The [course environment sheet](course_environment.md) defines the model, harness, access, budget, privacy, and fallback assignments for the current course run.
The [assessment rubric](grading.md) defines project, participation and diary scoring and explains how the final assessment informs grade confirmation.
The [learning diary guide](learning_diary.md) explains how to write an entry, earn credit and submit a private portfolio.

Begin with the project introduction, then use the current phase brief alongside the common specification.
Each phase opens with a question and identifies the work to link from its evidence index.
Use the [project procedures](project_procedures.md) for shared sessions, setup, measurement, reuse, submission and independent review.
Link the [pressure record](project_procedures.md#pressure-record-template) from each phase evidence index.
Include [peer reviews](project_procedures.md#review-another-team-s-application) in Establish and Challenge.
In Compare, a TA inspects the submitted source.
In Compare, teams analyze their own fleet run.
The supplied matched traces are optional.
Teams choosing to run their own comparisons or import a trace can use the [optional experiments](project_procedures.md#optional-compare-experiments).
Each team rotates responsibilities in its [engineering sessions](project_procedures.md#shared-engineering-sessions).
[Solo projects](solo.md) covers approval, phase-specific work, independent reviews and individual assessment for students working alone.
The rubric gives the points and passing requirements.

## How chapter artifacts become submissions

The project or activity checkpoint in each main chapter supports the existing evidence bundle rather than creating another standalone file.
The common bundle and the current phase specification are the authoritative submission contract.
One clearly structured evidence document may satisfy several checkpoints when its headings make the required evidence easy to locate.

| Phase     | Chapter checkpoints                                                                                                                                                        | Where they are submitted                                                                                                                       |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Establish | Two bounded scalability claims; project harness and representative AI-use record; measurement and observation baseline                                                     | Common bundle plus the Establish ownership card and large-model workflow reflection                                                            |
| Challenge | Architecture hypothesis and ownership card; both reviews and one evidenced friction finding; primary pressure, bounded correctness or recovery case and Little's Law check | Common bundle plus one evidenced A–B difference and the [benchmark of an unfamiliar A](02_challenge.md#benchmark-an-unfamiliar-implementation) |
| Compare   | Fleet handoff, checked correction, measured B–C comparison; three-way scaling comparison, application model, tested response, deployment and final decision                | Common bundle plus the Compare fleet evidence and final A-B-C package                                                                          |

Trace import, a student-run matched pair and additional pressure scenarios are optional; the required path supports full credit.

When a chapter suggests an optional lab or advanced appendix exercise, it becomes required only if the common or phase specification names it or the instructor announces it before the relevant phase begins.

The behavioral and assessment contracts are defined here.
Before each affected phase begins, the instructor must publish its supported assignments in the course environment sheet and the corresponding workflow details for that run.
