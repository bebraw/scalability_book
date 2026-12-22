# Common Project Specification

Design a **Work Activity Tracker** for a kind of work you choose.
Decide what counts as a work item, how items belong together in a workspace, and what it means for that work to start and finish.
Build three fresh versions of your web application so you can compare how each behaves as demand grows and how the development workflow affects the result.
Use a large model and one agent in [Establish](01_establish.md), a small model and one agent in [Challenge](02_challenge.md), and a declared agent fleet in [Compare](03_compare.md).

## Show one item from start to finish

::label[4-common-acceptance-scenarios]

Use your own terms and data to demonstrate the following behavior.
Give each workspace, item and event a unique identifier so a reviewer can follow an item through its history.

::label[3-required-behavior]

1. **Organize the work.** Create two named workspaces and add a titled item to each.
   Each item starts in its initial state and has one creation event.
2. **Follow a change.** Try finishing an item before starting it.
   The application explains why it refused the change, keeps the item in its initial state and records no successful transition.
   Then move the item from its initial state to active and finally to finished.
   Each successful transition records exactly one corresponding event.
3. **Read the history.** For each event, show what happened, which item and workspace it concerned, who acted and when.
   Document the order in which events appear so a reviewer can reproduce it.
   Show that filtering by workspace excludes other workspaces and that filtering the full feed by event type excludes other types.
4. **Check the result.** For one workspace, verify a summary against its items or history.
   Count either items by state or events by type.
   After an application restart, the workspaces, items, states and events are still there.
   Missing or invalid input produces an understandable error, keeps stored data intact and keeps secrets and stack traces private.

## Where your design can differ

::label[5-technical-freedom-and-experimentation]

Choose the terminology, interface, architecture and storage that suit your interpretation.
Give a reviewer enough context to identify a workspace, follow an item and check that its current state agrees with its history.
Use the course project starter for all three builds.
Keep its shared specification, decision log and phase reporting structure when you replace the supplied application code, language or framework. [Setup and reporting](project_procedures.md#set-up-a-reproducible-build)

The workload assumes you keep the same language and framework across all three builds.
You can earn full credit with the supplied Node stack or another stack you choose.
A more complex stack earns no extra points.

You may change stacks between builds without instructor approval.
In your existing decision log, explain what you hope to learn from the change.
Keep the application requirements and shared workload the same.
When comparing results, explain what the switch might account for.
For example, if B took longer, how much time did you spend learning the new framework?

## What to compare in each phase

- **Behavior under pressure.** Run the same baseline on all three builds and choose one pressure that matters to yours.
  Keep the checks and failed runs that explain your conclusion. [Benchmark and pressure procedures](project_procedures.md#shared-baseline-workload)
- **Engineering judgment.** Give another team a way to run your build and find the code that changes an item's state.
  Show one decision you accepted or revised after checking the agent's work.
  In Establish and Challenge, review another team’s build and respond to the review you receive.
  In Compare, submit the frozen build for a TA to inspect. [Team session](project_procedures.md#shared-engineering-sessions) · [Evidence and source bundle](project_procedures.md#submit-one-evidence-bundle-per-phase) · [Peer review](project_procedures.md#review-another-team-s-application)

Carry your findings into the next build.
Each phase brief lists what to submit. [What you may reuse](project_procedures.md#start-each-implementation-fresh) · [Assessment rubric](grading.md)
