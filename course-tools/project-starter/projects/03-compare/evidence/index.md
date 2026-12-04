# Compare evidence index

This is a working scaffold for the existing [common submission bundle](https://scalableweb.dev/project/procedures/#submit-one-evidence-bundle-per-phase) and [Compare brief](https://scalableweb.dev/project/compare/).
Fill relevant entries as work happens; do not complete this entire file before starting.
Link an artifact once and reuse it where useful.
Placeholders are not evidence, and the assigned course checklist remains authoritative.

**Authorship**

_In a few sentences, say what your team wrote or implemented, what AI contributed and what you checked or changed yourselves.
If a section or artifact was produced differently, name it here or add a note beside it._ [Authorship examples](https://scalableweb.dev/project/procedures/#authorship)

## Implementation

### Setup and provenance

- Group or approved solo identifier, phase C, full submitted commit, and frozen archive: _fill in at submission_.
- Assigned requirement edition and exact published environment configuration: _link the retained versions; record deviations_.
- Actual language, framework, storage, deployment approach, hardware or hosting, runtime and agent-tool versions: _record or reference unchanged published fields_.
- Actual model identities, inference routes, context and tool limits, imported instructions/capabilities, routing and fallback: _confirm what ran; mark unavailable fields_.
- Starter source/revision and retained manifest or original ZIP: _record before changes; retain dirty flags and file hashes for draft exports_.
- Material starter adaptations and inherited assumptions: _briefly explain; link consequential decisions_.
- Reproducible setup, demonstration-data reset, and validation: [phase README](../README.md), updated with actual commands.

### Effort and representative task

Record elapsed time, estimated active human time, and model usage or resource use across attempts, including failures and corrections.
State the pricing or departmental resource-cost basis separately from personal spending; mark unavailable measurements.

For one representative AI-assisted task, capture this compact record as the work happens:

- **Brief and starting revision.** _Name the entry in the [shared task list](../../../tasks.md) or quote the brief you used.
  Give the commit you started this task from and the relevant specification or decision._
- Actual model/harness and attempt conditions: _link the setup above and any deviations_.
- **Token usage.** _Which task or session did you measure?
  Record the input and output tokens across the coordinator, workers and retries, and say which counts you could recover._ [Recording example](../../../README.md#record-token-usage)
- Checks and observations: _commands, expected result, actual result, and compact evidence_.
- Human intervention or correction: _include failed and abandoned attempts that matter_.
- Acceptance decision and limits: _who accepted what; remaining gaps_.

The first workspace create/list/restart task can begin this record.
Keep a curated account; an unredacted transcript is not the submission.

### Product and measurement evidence

- Common acceptance scenarios: _results and missing cases_.
- Automated application checks: _commands and results; distinguish supplied setup smoke tests_.
- Repeated shared baseline workload: _adapter, synthetic fixture/reset, measurement boundary, profiles, repetitions, correctness checks, and results_.
- Resource-efficiency proxy: _signal, procedure, units, and limits; do not relabel a resource proxy as energy or carbon_.
- Operational evidence: _local run or deployment, environment, known defects, and incomplete requirements_.
- Primary-pressure record: _link the declared pressure, procedure, observations, interpretation, and limits; extend it under the current phase brief_.

Use the [common workload and pressure record](https://scalableweb.dev/project/procedures/#measure-the-application) rather than inventing a different baseline.
Preserve failed checks and incomplete outcomes.

### Engineering explanation

- Current architecture and core-event data flow: [architecture.md](../architecture.md).
- Shared intent and decision history: [specification](../../../specifications/application.md) and [ADRs](../../../docs/adrs/README.md).
- Readable phase snapshots of those documents: _link retained copies/exports and identify revision; live shared files alone are not a frozen snapshot_.
- One evidenced development bottleneck: _phase/revision, observation, response and rationale, check result or justified next step_.
- Reflection: _separate observation from possible explanation and unsupported inference_.

#### Ownership card

**Phase and submitted revision:** C, _full commit_.

| Field                     | Answer or evidence link                                                  |
| ------------------------- | ------------------------------------------------------------------------ |
| Code entry points         | _Source root and composition/request entry for the core event workflow._ |
| State authority           | _Authoritative state and the component allowed to change it._            |
| Public contracts          | _Interfaces, lifecycle, and event-recording obligations._                |
| Dependency direction      | _Which components may depend on which others._                           |
| Excluded responsibilities | _What this workflow or component does not own._                          |
| Validation and acceptance | _Checks, results, and who accepts the work._                             |

### Engineering session and audits

- Engineering session: _prediction, challenged assumption, check, acceptance decision, and responsibility rotation or approved solo passes/instructor discussion_.
- Incoming independent audit: _reviewer, frozen revision, setup/probe conditions, report, and later author response_.
- Outgoing assigned audit: _target/reference, frozen revision, report, and comparison limits_.

Follow the [bounded audit protocol](https://scalableweb.dev/project/procedures/#audit-another-build), retaining setup time separately from the released change-probe time and recording blocked or incomplete outcomes.
Keep private diaries, self/peer assessment, and individual portfolios outside this technical index.

## Fleet evidence

- Fleet plan before implementation: _tasks, approved models, permitted changes, expected outputs, handoff, integration owner and stop conditions.
  Record access and budgets under the assigned configuration_.
- Actual-run record: _actual models and routes, handoff, failed check or mistaken assumption, correction, result of the rerun and who accepted the integrated revision_.
- B–C workflow comparison: _compare accepted work, time through acceptance, human effort and model usage or cost.
  Use waiting, integration, review or rework to explain an observed difference.
  Include retries, failed attempts, accounting basis and limits_.
- Supplied matched-trace activity: _link your existing comparison, including the trace source, controls, checked outcomes, human and model resources, corrections and limits_.

Use a real fleet for fresh C.
Supplied observations are not measurements of your own run; label synthetic evidence.
A second debugging finding and a formal workflow model are optional.
Trace import, a live matched pair and a model-assignment comparison are also extensions.

## Scaling and deployment experiment

- A–B–C primary-pressure comparison: _same procedure where practical, results, differences, and limits_.
- Application-level formal model: _design decision, variables, assumptions, calculation or reasoning, and where the measurements support or limit the model_.
- Selected A, B, or C revision and justified scaling response: _preserved baseline, proposed effect, implemented change, and new failure/recovery obligation_.
- Before/after checks: _same fixture, workload, correctness and measurement procedure; all repetitions, latency, throughput, errors, correctness, resource proxy, and failure/recovery result_.
- Realistic deployment: _instructor-approved environment outside the author's development process; selected post-experiment revision, configuration/steps, rerun baseline workload, local/deployed differences, first limit, and what remains unproven_.

Preserve an unsuccessful or inconclusive experiment and explain it.
Further pressure scenarios are optional.
If your selected claim concerns sustained demand, queue growth, or admission control, link the results from your independently scheduled arrivals here. [Project evidence requirements](https://scalableweb.dev/project/procedures/#arrival-controlled-overload-and-recovery)

## Final decision

- Frozen A and B submission/evidence references: _link the existing records rather than re-uploading their archives_.
- A–B–C evidence matrix: _accepted behavior, architecture, pressure/measurement/recovery, friction, human–agent workflow, and resources; mark missing observations_.
- Target architecture and scaling trade-offs: _distinguish implemented results from proposals_.
- Conditional engineering argument: _what stayed stable and differed, the results that informed your choice, other explanations, comparison limits, rejected alternatives, who would operate and correct the system, and when to revisit the decision_.
- **Team recording for Aalto, spring 2027.** _After Lecture 9 and the peer audit, add the link to your 10–15 minute team reflection here before submitting this final index in MyCourses_.

Label consequential claims as observed, inferred, or proposed.
Three fresh builds and one matched trace pair do not establish a general ranking of models or fleets.
Freeze C source and initial evidence, then add the independent audit and author response through the later evidence stage.
