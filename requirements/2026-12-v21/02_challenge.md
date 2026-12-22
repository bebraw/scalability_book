# Challenge Project

## Implementation B: Small Model, Single Agent

**What changed when you built the same tracker with one small-model agent, and what evidence helps explain the difference?**

Freeze and submit B before lecture 7, when teams discuss their results.

### Starting conditions

Build the [common project specification](00_common_project.md) afresh in the starter’s `projects/02-challenge/` directory.
Carry over written lessons and specifications from A under the [transfer policy](project_procedures.md#start-each-implementation-fresh).
We recommend keeping A’s stack.
If you [switch stacks](00_common_project.md#where-your-design-can-differ), record your learning question in the decision log.

Use the approved small-model route for planning, implementation, testing, explanation and review.
Run one coding agent at a time across the team.
Disable delegation and prevent fallback to unapproved models.
Record the actual model, hosting, harness and consequential manual corrections.

::label[development-system-constraint]

## What to do and submit

Use B's [evidence index](project_procedures.md#submit-one-evidence-bundle-per-phase) for the work below.
In B’s [architecture note](project_procedures.md#explain-your-architecture), show how your design handles the change and its history.
Update the relevant specifications and decision log with what B's evidence supports or changes, preserving A's reasoning.

Repeat your acceptance examples and [benchmark](project_procedures.md#measure-the-application) with A’s units and measurement boundary.
Challenge one assumption in the method. Could the same result mean something different on B?
Explain why you kept or revised the method. If it changed, [check comparability](project_procedures.md#when-the-method-changes).
Keep failed attempts.

::label[repeat-the-evidence-collection]

### Apply runtime pressure

Repeat A's primary pressure on B with the same procedure where practical, and explain any material difference in conditions.
Test one hypothesis about B's architecture with a bounded correctness or recovery case.
For example, two clients trying to start the same item can reveal whether the state and event history stay consistent.

Your [engineering session](project_procedures.md#shared-engineering-sessions) can supply this evidence.
Have each member predict the outcome before using the agent, then record the check, its result and what the team accepts or revises.

::label[team-focus-in-this-phase]

Propose one response to a limit or failed assumption and name the new correctness, operational or recovery obligation it would introduce.

**Check [Little’s Law](/concepts/#little-law) once.** Use a queue, pool or request path from A or B, or use the example below if you lack suitable measurements.
For the same work and observation window, report average work in progress (`L`), completion rate (`λ`) and average time in the system (`W`).
Check whether `L ≈ λW`, whether arrivals and completions were sufficiently balanced, and what you can infer about that boundary.

**Supplied example.** A synthetic queue starts and ends empty.
Over 60 seconds, 300 jobs enter and all 300 leave the queue to start service.
The time average is 4 jobs waiting.
The mean wait before service is 800 ms.
Use the queue alone as your boundary.
What is the rate per second?
Do the averages agree?
Could the queue still have grown briefly?
Label this as a worked example in your evidence.

### Benchmark an unfamiliar implementation

**Explore in Lecture 6.** If the A you reviewed is available after the review closes, [compare one operation on both A builds](/chapters/reality/#activity-and-project-evidence).
You can skip this exercise.
It has no hand-in and does not affect your score.

### Compare the two single-agent workflows

Compare **your own A and B**.
Choose one difference that affected the product or the effort needed to build, check or change it.
Show evidence from both revisions, explain what might account for the difference, give one plausible alternative and state what the comparison leaves uncertain.
Consider the team’s experience with A and any differences in stack, environment or scope when weighing those explanations.
Check one explanation against code, a trace or a focused rerun.
What did that check change or confirm?

Where did development slow down?
Show what you tried and the result, or justify your next step.
The same incident can explain your A–B difference.

## Before you submit

Link B’s checks, architecture note, pressure test, Little’s Law calculation and A–B comparison in one evidence index.
Add both peer reviews and your response when available.

[Submission stages](00_introduction.md#submit-each-phase-in-stages) · [Challenge scoring](grading.md#challenge-specific-criteria-10-points)

---

## Instructor Notes

- Choose the approved small model and agent environment before the phase begins.
- Keep the single-agent boundary operationally clear.
  A tool that silently delegates to several agents may invalidate the intended comparison.
- If a team changed stacks, ask which results the switch might explain.
- Check that the team compared equivalent work and explained any change of method.
