## Chapter purpose

Help students decide when another agent contributes enough to justify the work of coordination, integration and human acceptance.

## Teaching sequence

1. Ask which label change students would ship before revealing the mobile layout.
   The clock stopped at integration.
   Neither the repair time nor active human effort is known.
2. Contrast two independent sessions in sequence with one agent playing several roles.
   Let students identify who coordinates the work and who enforces limits.
3. Decide what to share with an independent reviewer.
   For the code graph example, show the original caller list, then reveal the bulk action in the diff.
   Ask students to predict the result of querying the unchanged index again before checking the new call in the source.
   Reuse the saved list to simulate a delayed publication without provisioning Spanner.
   Compare model assignments separately from delegation and consider spending extra requests on planning.
4. Work through the fixed-work estimate before adding coordination costs.
   The five minutes per extra agent are hypothetical.
   Four agents minimize this example’s elapsed time.
   The author’s three threads describe attention across projects, not an optimal worker count.
5. Trace the revision, port and test store each worker uses.
   Compare separate worktrees with the shared-tree study and ask what evidence peers could see.
   Identify where the coordinator must stop.
6. Contrast feedback on an implementation with discarding a spike.
   Use the cancelled request to distinguish incomplete accounting from incomplete work, then rehearse takeover with the notification exercise.
7. Revisit the label experiment.
   Include attention during execution, failed attempts and final acceptance.
   One matched pair cannot establish that delegation caused a quality difference.
8. Use the existing fleet plan, correction trace and B–C comparison.
   Importing traces, running a matched pair and fitting a model remain optional.
9. Ask which contribution the team would pay for again and what evidence supports the decision.

Use Chapter 2’s constrain–generate–validate–revise loop throughout; task-graph dependencies are an instance of the loop, not another stage vocabulary.
Start with two independent runs in sequence, a handoff, a correction and a human check of the integrated revision, or integrate parallel contributions.
Use measured coordination costs in the project comparison.
Teach Amdahl’s Law as a worked example for teams who want to model the workflow.
Distinguish executing agents from started changes awaiting human acceptance; the optional work-in-progress comparison varies admission while keeping the worker limit fixed and records actual concurrency separately.

Revisit the [secondary teaching intention](../00_introduction.notes.md#secondary-teaching-intention-from-prompting-to-loops): show how an existing workflow can continue, verify, and repair within a budget without a fresh human prompt for every routine step.
Use this as a teaching opportunity within the existing fleet work, with explicit escalation and human acceptance.

## Notes for further development

- Add a small trace-transformation example that maps an export from the assigned fleet harness to the common project model.
  Include failure, retry, review, and human-intervention events when the source tool exposes them.
- Show the distinction between state and history: a task may currently be complete even though its trace contains failed attempts, repeated work, rejected reviews, or expensive handoffs.
- Include a before/after example where a vague task fails because the project is illegible, then succeeds after adding tests, task boundaries, and instructions.
- Connect the fleet discussion more explicitly to evolvability: API contracts, migrations, feature flags, and compatibility tests make it safer for humans and agents to change the system.
- Consider Acolyte as a future comparison point for a controlled agent runtime.
  Verify its daemon architecture, task lifecycle, workspace sandboxing, SKILL.md support, memory model, and trace commands with the author before making specific claims.
- Consider Mastra as a future extension about production agent workflows inside web applications.
  Verify its current workflows, evals, observability, Studio, Server, Memory Gateway, and framework integration with the authors before making specific claims.
- Obsidian candidate: `Clippings/_Processed/The Orchestration Tax.md` can support the discussion of review backpressure and scaling fleet size to review capacity.
- Obsidian candidate: `Clippings/_Processed/Harness engineering for coding agent users.md` can sharpen the vocabulary for project guidance and feedback mechanisms.
- Obsidian candidate: `Clippings/_Processed/A Survey on Large Language Model Impact on Software Evolvability and Maintainability the Good, the Bad, the Ugly, and the Remedy.md` can provide a research-backed maintainability caution.
- Obsidian candidate: `Clippings/_Processed/Durable Execution Solutions.md` can connect development-time fleets to durable production workflows.

## Common mistake

The common mistake is to treat a fleet as a way to avoid thinking.
The useful version is the opposite: decomposition, constraints, evidence, and integration become more explicit because more work can happen in parallel.
