# Common Project Specification

Choose a setting where people need to know what work has happened and what remains to be done.
Build a web application that helps them answer those questions.
We call it a **Work Activity Tracker**. Your team decides what counts as work, who acts and which changes matter.
Build it afresh with a large model and one agent in [Establish](01_establish.md), a small model and one agent in [Challenge](02_challenge.md), and a declared fleet in [Compare](03_compare.md).

## Define what your application promises

::label[show-one-item-from-start-to-finish]

Before asking an agent to build a feature, describe a person, a situation and the decision they need to make.
Find a rule two teammates could reasonably interpret differently.
For example, if someone repeats an action, does that mean new work happened or that they missed the first confirmation?
What would a user see under each interpretation?

Write your chosen behavior, exclusions and concrete acceptance examples in the starter’s shared specification.
Use your architecture decision records (ADRs) to explain consequential choices as you make them.
What alternative did you consider, what cost did you accept and what observation would change your mind?
Link the decision to a check, then record what the evidence confirmed or changed.
Keep earlier reasoning visible when you revise a decision.

## What must a reviewer be able to check?

::label[4-common-acceptance-scenarios]

Use your own terms and synthetic data to show these properties in each build:

::label[3-required-behavior]

1. **Change.** Perform a meaningful action in the browser. Show what changed and how the recorded history accounts for it.
2. **Selection.** Distinguish at least two contexts of work. Show how a user finds relevant activity and check that unrelated activity stays out.
3. **Overview.** Derive a useful result from the work or its history. Check it independently against the underlying records.
4. **Persistence.** Restart the application. Verify the promised state and history with the same data.
5. **Failure.** Try an invalid or disallowed action. Show a safe, understandable response and verify that the attempt neither corrupts data nor appears as a success.

The book’s workspaces, task states and feed filters illustrate one interpretation.
Choose your own domain rules, interface and storage. A small application can earn full credit.

## Where your design can differ

::label[5-technical-freedom-and-experimentation]

Carry the same essential promises and acceptance examples through A, B and C.
If you uncover an ambiguity, preserve the earlier specification, explain the clarification and identify which results remain comparable.
Record a failed check as a finding even if you later change the requirement.
Use the course project starter for all three builds.
Keep its shared specification, decision log and phase reporting structure when you replace the supplied application code, language or framework. [Setup and reporting](project_procedures.md#set-up-a-reproducible-build)

The workload assumes you keep the same language and framework across all three builds.
You can earn full credit with the supplied Node stack or another stack you choose.
A more complex stack earns no extra points.

You may change stacks between builds without instructor approval.
In your existing decision log, explain what you hope to learn from the change.
Keep your application promises and benchmark comparable.
When comparing results, explain what the switch might account for.
For example, if B took longer, how much time did you spend learning the new framework?

## What to compare in each phase

- **Behavior under pressure.** [Design your benchmark](project_procedures.md#measure-the-application) around one promise. Repeat your baseline and one increased pressure across all three builds.
  Keep the checks and failed runs that explain your conclusion.
- **Engineering judgment.** Give another team a way to run your build and trace a change to stored state and history.
  Show one decision you accepted or revised after checking the agent's work.
  In Establish and Challenge, review another team’s build and respond to the review you receive.
  In Compare, submit the frozen build for a TA to inspect. [Team session](project_procedures.md#shared-engineering-sessions) · [Evidence and source bundle](project_procedures.md#submit-one-evidence-bundle-per-phase) · [Peer review](project_procedures.md#review-another-team-s-application)

Carry your findings into the next build.
Each phase brief lists what to submit. [What you may reuse](project_procedures.md#start-each-implementation-fresh) · [Assessment rubric](grading.md)
