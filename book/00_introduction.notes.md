## Implemented introduction spine

1. Define scalability as maintained valued behavior under pressure.
2. Treat the web application and its development system as connected objects of analysis.
3. State the agentic-web thesis before author context: coding agents raise implementation capacity and shift human attention toward intent, constraints, validation, integration, and ownership.
4. Explain the three fresh implementations as a bounded comparison rather than a universal model ranking.
5. Point course participants to the project introduction, which centralizes submission checkpoints, assistance and acceptance evidence, external contributions, and retained learning outside the main book content.
6. Map each chapter to the evidence or decision it contributes to the final synthesis.

## Secondary teaching intention: from prompting to loops

A hoped-for side effect of the course is that students become able to develop bounded agent loops and need less incessant prompting for routine continuation, checking, and repair.
Keep this as a reminder for teaching, separate from the official learning outcomes, required submissions, and grading criteria.

While discussing the existing project work, ask which recurring prompt could become a maintained instruction, a check, or a rule for continuing, stopping, or escalating.
Use Establish to make the human-guided loop visible, Challenge to notice repeated interventions, and Compare to show how a reusable workflow can take over those routine steps.
Work within each phase's assigned tools and coordination limits; a reusable loop can use one agent.

The desired shift is fewer prompts that merely tell the agent what routine step comes next, while students retain the understanding and judgment to set the goal, challenge the evidence, and accept or redirect the work.
Use the final discussion to revisit that possibility, without adding a new deliverable or treating less human intervention as automatically better.

## Project artifacts

Each chapter should help you produce or revise one concrete project artifact.
By the end of the course, these artifacts should form a small engineering portfolio around your event tracking system:

- Chapter 1: one bounded runtime claim and one development-system claim.
- Chapter 2: README, assumptions, and development process notes.
- Chapter 3: shared measurement protocol and implementation A baseline.
- Chapter 4: architecture reading, implementation A analysis, and an implementation B architecture hypothesis.
- Chapter 5: one evidenced friction finding and response, reusing bounded audit and task records.
- Chapter 6: repeated primary pressure, a bounded correctness or recovery case, and a peer benchmark comparing the same operation on two frozen Establish builds.
- Chapter 7: agent instructions, task boundaries, and review workflow.
- Chapter 8: three-way scaling comparison, target design, and scaling trade-off table.
- Chapter 9: final evidence-based reflection.

## 5 ECTS scope guidance moved from reader content

The complete book is broader than the required reading contract for one course run.
For the nine-lecture, 5 ECTS course, the introduction, three part openings, and nine numbered chapters form the required conceptual path.
The project specifications are working references used while producing evidence.
Case studies and appendices are selected extensions: read one when the instructor assigns it or when it answers a problem the project has reached, not simply because it appears in the book.

The planned 135 hours are divided as follows:

| Activity                                         | Planned time | Scope                                                                                                    |
| ------------------------------------------------ | -----------: | -------------------------------------------------------------------------------------------------------- |
| Lectures or equivalent activities                |     18 hours | Nine two-hour sessions                                                                                   |
| Reading, lecture preparation, and learning diary |     18 hours | Approximately two hours per lecture for the aligned chapter, preparation, and a concise reflective entry |
| Group projects, evidence, and reflection         |     99 hours | Three bounded builds and their cumulative evidence rather than three polished products                   |

Suggested reading contract:

- Required path: the introduction, part openings, and nine numbered chapters.
- Project reference: the common contract, shared procedures, current phase brief, environment sheet, and assessment rubric; consult the relevant sections while working rather than memorizing them.
- Selected extension: case studies, appendices, and optional labs only when assigned or useful to a declared project question.
- The complete PDF is not a cover-to-cover assignment.

The practical ceiling matters as much as the reading path.
The shared event-tracking behavior should stay modest; only one scaling response is implemented and remeasured; and distributed infrastructure, extra product workflows, and broad visual polish are optional.
When the available time becomes tight, reduce optional features and extension reading before weakening acceptance checks, measurement, recovery, review, or reflection.

## Editorial review — 2026-12-14

The strongest openings give the reader a decision to make: did the service get faster, should the browser retry, would a second agent help?
The main gap is seeing how the answer to one question changes the next decision.

1. **Carry the activity feed through the book.** Reuse the existing examples and let a finding from one chapter become the starting point for another.
   See the first pass below.
2. **Work through a decision in Chapter 9.** Answer the opening question twice: once for doubled traffic and once for monthly rule changes.
   Give the reader the evidence before revealing the author's choice, including one result that would reverse it.
3. **Show the cost of accepting an agent's work.** Walk through one correction in the supplied matched traces.
   Compare elapsed time, active review, model use and accepted behavior where recorded.
   Mark gaps and explain what a single pair cannot establish.
4. **Quantify one sustainability trade-off.** Compare bytes transferred per correct feed read and total bytes over a day.
   How much would demand have to grow to erase the saving?
   Keep network traffic distinct from energy or emissions.
5. **Give Chapter 3 a shorter first pass.** Trace the opening timeout puzzle through one checked operation and an interpretation of the baseline.
   Point readers studying sustained demand to the arrival and recovery examples when they need them.
6. **Support independent reading.** Keep each engineering decision understandable without the phase briefs.
   Collect submission instructions at the chapter's project handoff and link to the owning brief.

### First pass — Carry the activity feed through the book

Draft the ending first.
A team has a fast cached feed that fails when the cache stops.
Should it keep the cache, use an indexed query alone, or maintain both paths?
Ask what the team can defend today and what it needs to measure before traffic doubles.
The [scaling chapter](03_compare/08_scaling.md) supplies a cache outage and a separate SQLite query plan.
Neither tells us how fast the indexed application would be under doubled traffic.

Keep one reader question in view: **Did I get the right 20 events for this workspace, in the promised order, soon enough?**
Use the latest 20 as the original rule.
Treat the [introduction's](00_introduction.md) completed-first request as a proposed change: does it reorder those 20 or select a different 20 from the whole history?
Put a completed event just outside the original page so the two interpretations produce visibly different answers.

Work these connections into existing examples.
Give each return enough context to stand alone.

- [1 — Scalability](01_establish/01_what_is_scalability.md): Keep the 1,000- and 10,000-event histories, four waiting clients, five minutes and 95% within 200 ms.
  Preserve the separate requirement that every request finishes correctly.
- [2 — Development](01_establish/02_scalable_development.md): After the CSV example, ask which event IDs an agent should expect for the proposed ordering.
  Have the agent stop for a decision when the two interpretations disagree.
- [3 — Benchmarking](01_establish/03_benchmarking.md): Reuse the older matching event to expose filtering after pagination.
  Count wrong pages separately from slow ones.
  Keep the client validation timer distinct from browser rendering time.
- [4 — Architecture](02_challenge/04_architecture.md): Let readers compare cache policies for a page they know.
  Keep the interval and origin change fixed and compare freshness with origin work.
- [5 — Friction](02_challenge/05_friction.md): Extend the existing category example with an old event that has no category.
  Check that it remains eligible with the filter off and that switching filters cannot reuse the wrong page.
- [6 — Reality](02_challenge/06_reality.md): After the lost reply and retry, check the committed event count before inspecting the feed.
  A duplicate in storage and a stale page call for different repairs.
- [7 — Fleets](03_compare/07_agent_fleets.md): Give the two agents investigating the stale feed the same expected result, defined within the example.
  Trace which finding changed the other agent's next action and how much review remained.
- [8 — Scaling](03_compare/08_scaling.md): Return to the original workload before changing demand.
  Separate the single-request speedup bound from the distribution across all reads.
  Repeat the correctness check with the cache unavailable.
- [9 — Recap](03_compare/09_recap.md): Choose a read path and a way to review the next rule change.
  Name the owner, the strongest rejected alternative and the observation that would reopen the decision.

Read the revised examples in sequence.
Can a reader explain why a fast response might fail, why a correct response might still be too slow, and why the preferred design might change next month?
Keep the running example illustrative and separate from the three fresh project builds.
Label any invented results and preserve the existing course workload and submission requirements.

## Notes for further development

- Preserve the traditional scalability thread explicitly.
  The three-build comparison is a way to study development scalability, but every implementation still has to be discussed in terms of users, data, traffic, failure, architecture, operations, and resource use.
- Preview the bounded cross-team audit as the place where unfamiliar readers test setup, documentation, hidden assumptions, and change friction.
  Do not promise a full handover-and-return cycle.
- Keep the artifact list aligned with the [shared evidence requirements](../specifications/project_procedures.md#submit-one-evidence-bundle-per-phase) and the current [Establish](../specifications/01_establish.md), [Challenge](../specifications/02_challenge.md), and [Compare](../specifications/03_compare.md) briefs.
  These own the required comparable evidence and final cross-build analysis.
- Use [ADR-039](../docs/adrs/implemented/ADR-039-sequence-model-sizes-and-permit-mixed-fleets.md) for the reasoning behind the large-model, small-model and fleet sequence.
