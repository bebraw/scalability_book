---
marp: true
paginate: true
title: "Lecture 9: Engineering judgment"
---

# What do three implementations teach us about scalability?

## Lecture 9 · Compare

Pair up with another team.
If you had to maintain the tracker next term, which build would each team choose?
Which observation most influenced your choice?

<!-- [Sources] lecture_plan.md#9-compare-discussion-and-course-reflection; specifications/03_compare.md#final-comparison -->

---

# Three builds create contrast, not a controlled ranking

Between A, B, and C, several things may change:

- model and harness;
- stack and architecture;
- student knowledge and practice;
- scope interpretation;
- hardware and deployment environment;
- orchestration and review process.

The shared specification and protocol make differences discussable, not perfectly attributable.

<!-- [Sources] book/00_introduction.md; book/03_compare/09_recap.md -->

---

# Build one evidence matrix across both systems

Compare each implementation across:

- required behavior and correctness;
- runtime pressure and resource use;
- architecture and failure recovery;
- setup, change, test, review, and operational friction;
- AI assistance and human correction;
- deployment and maintenance obligations;
- cost, sustainability, and known limits.

Missing evidence should remain visible.

<!-- [Sources] book/03_compare/09_recap.md; specifications/03_compare.md -->

---

# Separate observation, inference, and proposal

**Observation**

What happened on the submitted revision under declared conditions?

**Inference**

What explanation is consistent with the evidence, and what alternatives remain?

**Proposal**

What should be changed or chosen next, given the goal and constraints?

Do not write an inference as though it were measured fact.

<!-- [Sources] book/03_compare/09_recap.md -->

---

# Name the threats to attribution

Before claiming that a tool or architecture caused a result, consider:

- practice effects between phases;
- unequal implementation scope;
- stack and dependency differences;
- hardware and service variation;
- measurement noise;
- missing failed attempts;
- review standards that changed over time.

A narrower claim is often the more useful engineering claim.

<!-- [Sources] book/03_compare/09_recap.md -->

---

# Defend a conditional decision

Use this structure:

> For **[goal and constraints]**, choose **[architecture and development workflow]** because **[strongest evidence]**.
> Reject **[alternative]** because **[trade-off or unsupported assumption]**.
> Revisit the decision when **[pressure or boundary]** changes.

The decision should name who owns its operational and correction obligations.

<!-- [Sources] book/03_compare/09_recap.md -->

---

# What did the fleet record explain?

- Think of one debugging finding from the fleet run that produced C.
  What would a reader of the final code have missed?
- Which observation supports your explanation?
  What else could account for it?
- Which part of your target design still needs testing?
  What would you measure next?

Use the supplied matched pair to discuss what changed under its recorded conditions.
Keep those results separate from your team's B–C comparison.

<!-- [Sources] lecture_plan.md#9-compare-discussion-and-course-reflection; specifications/03_compare.md#final-comparison -->

---

# Complete the Compare record

C’s source was due before class.
Once you receive the independent audit, add the report and your response to your team’s evidence index.

| Evidence index         | What to link                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Implementation         | Frozen C revision, common checks, engineering session, audit and response, A and B records                               |
| Fleet                  | Plan, run record, two debugging findings, coordination measures, B–C comparison, supplied trace analysis, workflow model |
| Scaling and deployment | Application model, scaling change, before/after results, new failure or recovery check, deployed workload rerun          |
| Decision               | A–B–C matrix, target architecture, trade-offs, owner, when to revisit                                                    |

<!-- [Sources] specifications/00_introduction.md#submit-each-phase-in-stages; specifications/03_compare.md#what-to-do-and-submit -->

---

# Which idea changed for you?

**What is scalability to you?** Send a word or short phrase to the class cloud.

When both clouds are on screen, compare today’s words with January’s.
Which word means something different to you now?
What happened in one of your builds that explains the change?

<!-- [Sources] lecture_plan.md#9-compare-discussion-and-course-reflection -->

---

# Your team’s Compare recording

After class and the peer audit, record a **10–15 minute team reflection**.
Choose the questions that fit your experience, in any order.

- Which measurement or failure made you rethink a decision?
- Did another team’s question or an audit finding change your interpretation?
- Which build would you maintain, and what would change your mind?

Link the recording from your team’s final Compare evidence index in [MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783).

<!-- [Sources] docs/spring-2027-course-plan.md#compare-recording-guidance-for-students -->

---

# Your private Compare portfolio

After class, your Lecture 9 diary note offers a two-part cache question.
You can also use an idea from today’s discussion or a connection to your project.

Label each selected diary entry by lecture.
Check that your three portfolios together cover at least seven different lectures.

Include your self- and peer-assessment.
Link the evidence for a decision you challenged, tested or reviewed and explain the outcome.

Submit your selections through the individual Compare portfolio assignment in [MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783).

<!-- [Sources] specifications/grading.md#mandatory-individual-work; docs/spring-2027-course-plan.md#proposed-hand-ins-and-feedback -->
