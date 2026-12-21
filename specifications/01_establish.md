# Establish Project

## Implementation A: Large Model, Single Agent

**Can another team run your build, and what is likely to become difficult first as people use or change it?**
Build the first version of your team’s Work Activity Tracker.
Freeze and submit A before lecture 4 so the class can discuss the applications, diagrams and benchmarks.

::label[purpose]

## Your first session with a coding agent

In the first week, try one small change with the approved large model and one coding agent.
Work in `projects/01-establish/` in the [course project starter](/downloads/project/project-starter.zip), using the supplied stack or one you choose.

1. Agree on a check before opening the agent.
   A workspace you create should still appear in the list after a server restart.
2. Try a short brief such as “Let a user create a workspace and list it.
   Explain where you will store it.
   Leave the other features for later.”
   Use a disposable store and a separate test port for checks.
   Tell the agent it needs your approval before changing data outside that store.
3. Find where the proposed change saves the name.
   Run the test instance yourself, enter a new name, then restart it with the same test store and look for that name in the list.
4. If the name disappears, tell the agent what you observed and repeat the check after the correction.
   If it persists, point to the code that explains the result and decide whether to accept the change.
   Use that decision in your existing session note.

If setup or the check stalls, bring the command you ran and what happened to the course staff.
The [starter walkthrough](https://github.com/bebraw/scalability_book/blob/main/course-tools/project-starter/README.md#your-first-working-session) shows the same session in its repository layout.

## Work with one approved large model

::label[development-system-constraint]

Start fresh and use one coding agent at a time across the team, without delegation.
Use only the approved large-model endpoint or departmental service.
Disable alternative routes and automatic fallbacks.
You may restart the agent, work by hand, and use deterministic tools and permitted non-generative documentation or search.
Record the actual configuration, model usage, failed attempts and consequential human interventions as you work. [Transfer rules](project_procedures.md#start-each-implementation-fresh)

## What to do and submit

::label[required-work]

### Build a change you can check

::label[implement-the-common-core]

Follow one action from user input to stored state, recorded event and visible result.
Describe this loop and what you deferred.
In your [engineering session](project_procedures.md#shared-engineering-sessions), agree on a check before using the agent.
Try a case that could break the change, then explain your acceptance decision.

::label[team-focus-in-this-phase]

Complete the [common acceptance scenarios](00_common_project.md#show-one-item-from-start-to-finish) and [setup and checks](project_procedures.md#set-up-a-reproducible-build).
In the browser, find two events of different types.
Filter the feed by one type and check that the matching event stays visible and the other disappears.
Record the course starter’s source and revision in A’s evidence index. Review planned removals and document consequential changes and inherited assumptions, including those from any additional template you use.

### Explain your stack choice

::label[record-the-stack-hypothesis]

Before you settle on a stack, consider one your team would rarely choose.
What could you learn by building your tracker with it? [Example stacks and questions](/parts/establish/#choose-an-implementation-direction)

Start your decision log with the question behind your choice, why the stack fits and how the agent handled it.
Identify setup, operation or change risks.
Explain which choice gets harder to reverse and what would make you reconsider. [Decision-log example](/chapters/friction/#keep-a-decision-log)

### Investigate two limits

::label[analyze-initial-scalability]

Run the [shared baseline](project_procedures.md#shared-baseline-workload).
Beyond the baseline, two claims are enough for A.

1. **Runtime demand or data.** Choose one workload change that B and C can repeat.
   For example, keep four workers, grow the event history and ask whether a feed read returns more bytes or takes longer.
   Run the change if feasible and label any projection.
   Before a long run, you can check a short trial report for the build revision, exact condition labels and repetition counts.
2. **Contributors or change.** Use a change scenario or peer review to explain where a contributor may struggle.
   For example, where would a teammate need help to add a state transition?

For each claim, use the [pressure record](project_procedures.md#pressure-record-template) to show its scope, the first likely limit and signal, a possible response and its cost, and the evidence.

### Explain what the team accepted

::label[establish-the-evidence-baseline]

Your [ownership card](project_procedures.md#ownership-card) and workflow reflection can draw on the same change.
Show what the model handled well and where it needed context, smaller tasks or correction.
Distinguish model behavior from effects of tools, hardware, project or team.

Link your results, independent review and response in one [evidence bundle](project_procedures.md#submit-one-evidence-bundle-per-phase).
Follow the [submission stages](00_introduction.md#submit-each-phase-in-stages) for the frozen build, final evidence and private portfolio. [Establish scoring](grading.md#establish-specific-criteria-10-points)

::label[evaluation-emphasis]

## Solo route

For an approved solo project, agree on access and timing with the instructor.
Follow the [solo session](project_procedures.md#shared-engineering-sessions) and [review arrangements](project_procedures.md#solo-review-arrangements).
Predict which event a transition should produce, test a failure case and discuss the result with the instructor.
Use the independent reviewer's experience to distinguish observed difficulties from predictions about a future contributor. [Solo portfolio and lecture work](00_introduction.md#approved-solo-route)

---

## Instructor Notes

Publish the approved environment and permitted documentation tools before work begins.
Check unusual stack requirements early, make manual corrections explicitly acceptable, and record differences in hardware or model configurations when interpreting results.
