# Establish Project

## Implementation A: Large Model, Single Agent

**Can another team run your build, and what is likely to become difficult first as people use or change it?**
Build the first version of your team’s Work Activity Tracker.
Freeze and submit A before lecture 4 so the class can discuss the applications, diagrams and benchmarks.

::label[purpose]

## Work with one approved large model

::label[development-system-constraint]

Run one coding agent at a time across the team.
Use only the approved large-model route and disable delegation and automatic fallbacks.
You may restart the agent, work by hand and use deterministic tools and permitted non-generative documentation or search.
Record your configuration, usage, failed attempts and consequential corrections. [Transfer rules](project_procedures.md#start-each-implementation-fresh)

### Your first session with a coding agent

In the first week, try one small change with the approved large model and one coding agent.
Work in `projects/01-establish/` in the [course project starter](/downloads/project/project-starter.zip), using the supplied stack or one you choose.

1. Choose a user action with two plausible interpretations.
   Agree on a rule, record the alternative in your decision log and write a check that distinguishes them.
2. Give the agent your example and the smallest change you want to try.
   Ask where the state will live and how the change will affect the history.
   Use a disposable store and a separate test port. Require approval before changing data outside that store.
3. Run the check yourself with distinctive synthetic data. Restart with the same store and check what survived.
4. If the result surprises you, trace the difference to the code or an assumption in your brief.
   Repeat the check after any correction and record your acceptance decision in the session note.

If setup or the check stalls, bring the command you ran and what happened to the course staff.
The [starter walkthrough](https://github.com/bebraw/scalability_book/blob/main/course-tools/project-starter/README.md#your-first-working-session) shows the same session in its repository layout.

## What to do and submit

::label[required-work]

### Build a change you can check

::label[implement-the-common-core]

Follow one action from user input to stored state, history and visible result.
Describe this loop and what you deferred.
In your [engineering session](project_procedures.md#shared-engineering-sessions), agree on a check before using the agent.
Try a case that could break the change, then explain your acceptance decision.

::label[team-focus-in-this-phase]

Complete your [acceptance examples](00_common_project.md#what-must-a-reviewer-be-able-to-check) and [setup and checks](project_procedures.md#set-up-a-reproducible-build).
In the browser, show how someone finds the right activity. Include a record that should stay out.
Record the course starter’s source and revision in A’s evidence index. Review planned removals and document consequential changes and inherited assumptions, including those from any additional template you use.

### Explain your stack choice

::label[record-the-stack-hypothesis]

Before you settle on a stack, consider one your team would rarely choose.
What could you learn by building your tracker with it? [Example stacks and questions](/parts/establish/#choose-an-implementation-direction)

In your decision log, connect the stack choice to your application promises and explain how the agent handled it.
Identify setup, operation or change risks.
Explain which choice gets harder to reverse and what would make you reconsider. [Decision-log example](/chapters/friction/#keep-a-decision-log)

### Investigate two limits

::label[analyze-initial-scalability]

[Design your benchmark](project_procedures.md#measure-the-application) and run it under baseline and increased pressure.
Two claims are enough for A.

1. **Runtime demand or data.** Choose one workload change that B and C can repeat.
   For example, keep four workers, grow the event history and ask whether a feed read returns more bytes or takes longer.
   Predict the first limit before running the test. Compare the prediction with your observations and distinguish any further projections.
2. **Contributors or change.** Use a change scenario or peer review to explain where a contributor may struggle.
   For example, where would a teammate need help to add a state transition?

For each prediction, explain what would reveal the difficulty and what a possible response would cost. [Questions to guide your test](project_procedures.md#explain-your-pressure-test)

### Explain what the team accepted

::label[establish-the-evidence-baseline]

Use the same change to [explain your architecture](project_procedures.md#explain-your-architecture) and reflect on how you worked.
Show what the model handled well and where it needed context, smaller tasks or correction.
Distinguish model behavior from effects of tools, hardware, project or team.

## Before you submit

In A’s [evidence index](project_procedures.md#submit-one-evidence-bundle-per-phase), link the specification, decisions, working build and checks, benchmark and results, two predictions and architecture note.
Add the peer reviews and your response when available.

[Submission stages](00_introduction.md#submit-each-phase-in-stages) · [Establish scoring](grading.md#establish-specific-criteria-10-points)

::label[evaluation-emphasis]

---

## Instructor Notes

Publish the approved environment and permitted documentation tools before work begins.
Check unusual stack requirements early, make manual corrections explicitly acceptable, and record differences in hardware or model configurations when interpreting results.
