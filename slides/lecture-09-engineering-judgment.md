# Lecture 9: Engineering judgment

## Presentation

```yaml
version: 1
title: "Lecture 9: Engineering judgment"
start: l09-slide-01
theme:
  background: "#f8f6f0"
  text: "#17201d"
  muted: "#53635d"
  accent: "#134e4a"
  headingFont: Literata, Georgia, serif
  bodyFont: system-ui, sans-serif
  codeFont: ui-monospace, Menlo, monospace
  headerRule: false
  footerRule: false
pdf:
  fonts:
    - family: Literata
      source: ./assets/literata-latin.woff2
```

## Slide: What would you build differently next time?

```yaml
id: l09-slide-01
type: material
chapter: Compare
next: l09-slide-02
```

Lecture 9 · Compare

Pair up with another team.
If you had to maintain the tracker next term, which build would each team choose?
Which observation would lead you to change one part of that build?

<!-- speaker-notes -->

Sources: lecture_plan.md#9-compare-discussion-and-course-reflection; specifications/03_compare.md#final-comparison

## Slide: Three builds create contrast, not a controlled ranking

```yaml
id: l09-slide-02
type: material
chapter: Compare
next: l09-slide-03
```

Between A, B, and C, several things may change:

- model and harness;
- stack and architecture;
- student knowledge and practice;
- scope interpretation;
- hardware and deployment environment;
- orchestration and review process.

The shared specification and protocol make differences discussable, not perfectly attributable.

<!-- speaker-notes -->

Sources: book/00_introduction.md; book/03_compare/09_recap.md

## Slide: What belongs in your comparison table?

```yaml
id: l09-slide-03
type: material
chapter: Compare
next: l09-slide-04
```

Choose which of these to show in your A–B–C table:

- required behavior and correctness;
- runtime pressure and resource use;
- architecture and failure recovery;
- setup, change, test, review, and operational friction;
- AI assistance and human correction;
- deployment and maintenance obligations;
- cost, sustainability, and known limits.

Missing evidence should remain visible.

<!-- speaker-notes -->

Sources: book/03_compare/09_recap.md; specifications/03_compare.md

## Slide: Separate observation, inference, and proposal

```yaml
id: l09-slide-04
type: material
chapter: Compare
next: l09-slide-05
```

**Observation**

What happened on the revision you tested under declared conditions?

**Inference**

What explanation is consistent with the evidence, and what alternatives remain?

**Proposal**

What should be changed or chosen next, given the goal and constraints?

Do not write an inference as though it were measured fact.

<!-- speaker-notes -->

Sources: book/03_compare/09_recap.md

## Slide: Name the threats to attribution

```yaml
id: l09-slide-05
type: material
chapter: Compare
next: l09-slide-06
```

Before claiming that a tool or architecture caused a result, consider:

- practice effects between phases;
- unequal implementation scope;
- stack and dependency differences;
- hardware and service variation;
- measurement noise;
- missing failed attempts;
- review standards that changed over time.

A narrower claim is often the more useful engineering claim.

<!-- speaker-notes -->

Sources: book/03_compare/09_recap.md

## Slide: Defend a conditional decision

```yaml
id: l09-slide-06
type: material
chapter: Compare
next: l09-slide-07
```

Use this structure:

> For **[goal and constraints]**, choose **[architecture and development workflow]** because **[strongest evidence]**.
> Reject **[alternative]** because **[trade-off or unsupported assumption]**.
> Revisit the decision when **[pressure or boundary]** changes.

The decision should name who owns its operational and correction obligations.

<!-- speaker-notes -->

Sources: book/03_compare/09_recap.md

## Slide: What did the fleet record explain?

```yaml
id: l09-slide-07
type: material
chapter: Compare
next: l09-slide-08
```

- Think of one debugging finding from the fleet run that produced C.
  What would a reader of the final code have missed?
- Which observation supports your explanation?
  What else could account for it?
- Which part of your target design still needs testing?
  What would you measure next?

Optional: use the supplied matched pair to discuss what changed under its recorded conditions.
Keep those results separate from your team's B–C comparison.

<!-- speaker-notes -->

Sources: lecture_plan.md#9-compare-discussion-and-course-reflection; specifications/03_compare.md#final-comparison

## Slide: Complete the Compare record

```yaml
id: l09-slide-08
type: material
chapter: Compare
next: l09-slide-09
```

Nothing is due today.
Submit frozen C and final evidence together for TA inspection by **22 March, 23\:59 Helsinki time**.
Finish the experiment and deployment on a separate copy or branch of A, B or C for Lecture 10.

| Evidence index         | What to link                                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| Implementation         | Frozen C revision, setup, common checks, engineering session, A and B records                                   |
| Fleet                  | Handoff, checked correction, human acceptance, measured B–C comparison                                          |
| Scaling and deployment | Application model, scaling change, before/after results, new failure or recovery check, deployed workload rerun |
| Decision               | A–B–C table, chosen architecture and workflow, trade-offs, owner, when to revisit                               |

<!-- speaker-notes -->

Sources: specifications/00_introduction.md#submit-each-phase-in-stages; specifications/03_compare.md#what-to-do-and-submit

## Slide: Which idea changed for you?

```yaml
id: l09-slide-09
type: material
chapter: Compare
next: l09-slide-10
wordCloud: true
```

**What is scalability to you?** Send a word or short phrase to the class cloud.

When both clouds are on screen, compare today’s words with January’s.
Which word means something different to you now?
What happened in one of your builds that explains the change?

<!-- speaker-notes -->

Sources: lecture_plan.md#9-compare-discussion-and-course-reflection

## Slide: Your team’s Compare presentation

```yaml
id: l09-slide-10
type: material
chapter: Compare
next: l09-slide-11
```

Present live on Zoom with the TAs on **Monday 22 March, 10\:15–12\:00 Helsinki time**.
Choose the questions that fit your experience, in any order.

- Which measurement or failure made you rethink a decision?
- Did a question in Lecture 9 change your interpretation?
- Which build would you maintain, and what would change your mind?

Find the Zoom link and your team’s turn in [MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783).

<!-- speaker-notes -->

Sources: docs/spring-2027-course-plan.md#compare-presentation-guidance-for-students

## Slide: Your private Compare portfolio

```yaml
id: l09-slide-11
type: material
chapter: Compare
```

After class, your Lecture 9 diary note offers a two-part cache question.
You can also use an idea from today’s discussion or a connection to your project.

Label each selected diary entry by lecture.
Check that you have a [writing point](https://scalableweb.dev/project/learning-diary/) for the idea or connection in at least seven different lectures across your portfolios.

After Lecture 10, submit your confidential final assessment covering A, B and C.
Propose a grade and assess yourself and each teammate.
Use a result that changed your thinking, a decision or check you influenced and what you’d do differently.

Submit your private portfolio in [MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783) by **Wednesday 24 March, 23\:59 Helsinki time**.
You can include a Lecture 10 diary reflection in your portfolio.

<!-- speaker-notes -->

Sources: specifications/grading.md#mandatory-individual-work; specifications/spring_2027_deadlines.md
