# Challenge Project

## Implementation B: Small Model, Single Agent

**What changed when you built the same tracker with one small-model agent, and what evidence helps explain the difference?**

Freeze and submit B before lecture 7, when teams discuss their results.

### Starting conditions

Build the [common project specification](00_common_project.md) afresh in the starter’s `projects/02-challenge/` directory.
Carry over written lessons and specifications from A under the [transfer policy](project_procedures.md#start-each-implementation-fresh).
Keep the primary stack unless the instructor approves a change for a stated learning question.

Use the approved small-model route for planning, implementation, testing, explanation and review.
Run one coding agent at a time across the team.
Disable delegation and prevent fallback to unapproved models.
Record the actual model, hosting, harness and consequential manual corrections.

::label[development-system-constraint]

## What to do and submit

Use B's [evidence index](project_procedures.md#submit-one-evidence-bundle-per-phase) for the work below.
In B’s [architecture note](project_procedures.md#explain-your-architecture), show how your design handles the event workflow.
Update the relevant specifications and decision log with what B's evidence supports or changes, preserving A's reasoning.

Repeat the common acceptance checks and [baseline workload](project_procedures.md#shared-baseline-workload) with A's units and measurement boundary.
Keep failed attempts.

::label[repeat-the-evidence-collection]

### Apply runtime pressure

Repeat A's primary pressure on B with the same procedure where practical, and explain any material difference in conditions.
Test one hypothesis about B's architecture with a bounded correctness or recovery case.
For example, two clients trying to start the same item can reveal whether the state and event history stay consistent.

Your [engineering session](project_procedures.md#shared-engineering-sessions) can supply this evidence.
Have each member predict the outcome before using the agent, then record the check, its result and what the team accepts or revises.

::label[team-focus-in-this-phase]

Use the same run for [Little's Law](/concepts/#little-law) if it captured the measurements below, or use another run from A or B.
Choose one queue, pool or request path.
For the same work and observation window, report average work in progress (`L`), completion rate (`λ`) and average time in the system (`W`).
Check whether `L ≈ λW`, whether arrivals and completions were sufficiently balanced, and what you can infer about that boundary.
Propose one response to a limit or failed assumption and name the new correctness, operational or recovery obligation it would introduce.

### Benchmark an unfamiliar implementation

Use your **Chapter 6 team activity** for this comparison.
After the Establish review closes, compare **your frozen A with the frozen A you reviewed**.
If that build is unavailable or blocked, ask staff for a runnable unfamiliar reference.

1. Benchmark one shared operation on both A revisions with matched data, workload and measurement window.
   Report latency or throughput alongside completions and errors or timeouts.
   Identify environment differences.
2. In a separate checkout and agent session, follow the course tool policy for peer source.
   Have the approved Challenge agent trace the unfamiliar code and suggest an explanation.
   Check its claim yourself against code, a log or another run.
3. Link one team entry with both revisions, the result, the evidence you checked, remaining uncertainty and a written lesson to test in B.
   Each student can cite this lecture activity in their diary.

### Compare the two single-agent workflows

Compare **your own A and B**.
Choose one difference that affected the product or the effort needed to build, check or change it.
Show evidence from both revisions, explain what might account for the difference, give one plausible alternative and state what the comparison leaves uncertain.
Consider the team’s experience with A and any differences in stack, environment or scope when weighing those explanations.

Where did development slow down?
Show what you tried and the result, or justify your next step.
The same incident can explain your A–B difference.

## Before you submit

Link B’s checks, architecture note, pressure test, Little’s Law calculation, Chapter 6 entry and A–B comparison in one evidence index.
Add both peer reviews and your response when available.

[Submission stages](00_introduction.md#submit-each-phase-in-stages) · [Challenge scoring](grading.md#challenge-specific-criteria-10-points)

---

## Instructor Notes

- Choose the approved small model and agent environment before the phase begins.
- Keep the single-agent boundary operationally clear.
  A tool that silently delegates to several agents may invalidate the intended comparison.
- Require the same primary stack by default, but allow justified exceptions.
  Stack experimentation across groups is desirable; uncontrolled stack changes within one group's comparison are harder to interpret.
- Require the published baseline workload and the group's primary-pressure transformation to remain stable so architectural comparisons include measured behavior.
