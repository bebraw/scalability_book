# Decision history

An **Architecture Decision Record (ADR)** tells a future teammate what you chose, why, and what would make you reconsider.
Begin with [ADR-001: stack hypothesis](ADR-001-stack.md), even if you keep the starter’s stack.

## Does this task need an ADR?

Ask **“What will later work depend on, and how hard would it be to change this choice?”** A ten-minute task can settle where all future writes go.

Here is how a team choosing storage for the [restart task](../../tasks.md) could explain its choice in ADR-001.

> We chose SQLite for the first single-server build.
> A JSON file would also survive a restart, but we would have to coordinate overlapping writes ourselves.
> We’ll revisit the choice if we need two servers on separate hosts to write to the same store.

Update the existing record when a task tests a choice you have already made.
For the storage example, put the restart result in the phase evidence index and link it from ADR-001.
If a later task introduces a separate decision with its own alternatives and consequences, start a record from [template.md](template.md).
For routine edits such as renaming the helper that opens the database, the commit is enough.

If an agent says the task is too small for an ADR, ask it to identify the choice, a realistic alternative and who would have to adapt if you reversed it.
Decide as a team which reasoning to keep.
Reviewers assess how you used that reasoning.

This setup borrows the separation of specifications and decision history from [vibe-template](https://github.com/bebraw/vibe-template).
The specification describes current intent, the log preserves rationale, and each phase's architecture note describes the system that actually runs.

## How to write the record

Use the [Simplified Technical English style from vibe-template](https://github.com/bebraw/vibe-template/blob/07c8ec8d7a14f6b6a37be68e17c49b03147c8c19/docs/adrs/implemented/ADR-084-use-ste-for-adr-prose.yaml).
Start with the problem, your choice, and the reason for it.
Give each sentence one main idea.
Name the actor when it matters: “We chose SQLite” records a team decision. “The server listed the workspace after a restart” records an observation.
Use the second statement only if you observed that result.
Link the evidence for that phase and revision.

When you shorten a sentence, keep the project terms and any conditions that limit the claim.
For example, “after an ordinary restart” and “after a crash” describe different checks.

## Lifecycle

1. **Proposed:** State the problem, alternatives, tentative choice, assumptions, owner, and what evidence would change it.
2. **Accepted:** Record the choice the group or solo author has adopted and why.
   Acceptance does not prove implementation or validation, and does not add an instructor-approval step where the course does not require one.
3. **Implementation evidence:** Update the phase table with the actual revision, checks, results, and remaining gaps.
   A choice can be implemented in A while not yet implemented in B or C.
4. **Superseded:** Retain the old record, name and link its replacement, and explain what changed.
   Never silently rewrite the earlier rationale or reuse its identifier.

Keep records in this directory; file movement is unnecessary because implementation status differs by phase.
Revisit relevant decisions for B and C even when retaining the same choice.
Explain why evidence still supports it or why it changed.
Reasoning may transfer, but earlier application code, tests, and configuration may not.

At each phase freeze, retain readable snapshots of the relevant records and link them from the phase's evidence index.
Use evidence links rather than copying measurements into several places.

| Record                                        | Decision status               | Scope                                           |
| --------------------------------------------- | ----------------------------- | ----------------------------------------------- |
| [ADR-001: stack hypothesis](ADR-001-stack.md) | Proposed; prompts to complete | Initial stack choice, revisited in A, B, and C. |
