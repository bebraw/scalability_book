# Challenge evidence index

This is a working scaffold for the existing [common submission bundle](https://scalableweb.dev/project/procedures/#submit-one-evidence-bundle-per-phase) and [Challenge brief](https://scalableweb.dev/project/challenge/).
Fill relevant entries as work happens; do not complete this entire file before starting.
Link an artifact once and reuse it where useful.
Placeholders are not evidence, and the assigned course checklist remains authoritative.

**Authorship**

_In a few sentences, say what your team wrote or implemented, what AI contributed and what you checked or changed yourselves.
If a section or artifact was produced differently, name it here or add a note beside it._ [Authorship examples](https://scalableweb.dev/project/procedures/#authorship)

## Setup and provenance

- Group or approved solo identifier, phase B, full submitted commit, and frozen archive: _fill in at submission_.
- Assigned requirement edition and exact published environment configuration: _link the retained versions; record deviations_.
- Actual language, framework, storage, deployment approach, hardware or hosting, runtime and agent-tool versions: _record or reference unchanged published fields_.
- Actual model identities, inference routes, context and tool limits, imported instructions/capabilities, routing and fallback: _confirm what ran; mark unavailable fields_.
- Starter source/revision and retained manifest or original ZIP: _record before changes; retain dirty flags and file hashes for draft exports_.
- Material starter adaptations and inherited assumptions: _briefly explain; link consequential decisions_.
- Reproducible setup, demonstration-data reset, and validation: [phase README](../README.md), updated with actual commands.

## Effort and representative task

Record elapsed time, estimated active human time, and model usage or resource use across attempts, including failures and corrections.
State the pricing or departmental resource-cost basis separately from personal spending; mark unavailable measurements.

For one representative AI-assisted task, capture this compact record as the work happens:

- **Brief and starting revision.** _Name the entry in the [shared task list](../../../tasks.md) or quote the brief you used.
  Give the commit you started this task from and the relevant specification or decision._
- Actual model/harness and attempt conditions: _link the setup above and any deviations_.
- **Token usage.** _Which task or session did you measure?
  Record the input and output tokens your tool reported, including retries._ [Recording example](../../../README.md#record-token-usage)
- Checks and observations: _commands, expected result, actual result, and compact evidence_.
- Human intervention or correction: _include failed and abandoned attempts that matter_.
- Acceptance decision and limits: _who accepted what; remaining gaps_.

The first workspace create/list/restart task can begin this record.
Keep a curated account; an unredacted transcript is not the submission.

## Product and measurement evidence

- Common acceptance scenarios: _results and missing cases_.
- Automated application checks: _commands and results; distinguish supplied setup smoke tests_.
- Repeated shared baseline workload: _adapter, synthetic fixture/reset, measurement boundary, profiles, repetitions, correctness checks, and results_.
- Resource-efficiency proxy: _signal, procedure, units, and limits; do not relabel a resource proxy as energy or carbon_.
- Operational evidence: _local run or deployment, environment, known defects, and incomplete requirements_.
- Primary-pressure record: _link the declared pressure, procedure, observations, interpretation, and limits; extend it under the current phase brief_.

Use the [common workload and pressure record](https://scalableweb.dev/project/procedures/#measure-the-application) rather than inventing a different baseline.
Preserve failed checks and incomplete outcomes.

## Engineering explanation

- Current architecture and core-event data flow: [architecture.md](../architecture.md).
- Shared intent and decision history: [specification](../../../specifications/application.md) and [ADRs](../../../docs/adrs/README.md).
- Readable phase snapshots of those documents: _link retained copies/exports and identify revision; live shared files alone are not a frozen snapshot_.
- One evidenced development bottleneck: _phase/revision, observation, response and rationale, check result or justified next step_.
- Reflection: _separate observation from possible explanation and unsupported inference_.

### Ownership card

**Phase and submitted revision:** B, _full commit_.

| Field                     | Answer or evidence link                                                  |
| ------------------------- | ------------------------------------------------------------------------ |
| Code entry points         | _Source root and composition/request entry for the core event workflow._ |
| State authority           | _Authoritative state and the component allowed to change it._            |
| Public contracts          | _Interfaces, lifecycle, and event-recording obligations._                |
| Dependency direction      | _Which components may depend on which others._                           |
| Excluded responsibilities | _What this workflow or component does not own._                          |
| Validation and acceptance | _Checks, results, and who accepts the work._                             |

## Engineering session and audits

- Engineering session: _prediction, challenged assumption, check, acceptance decision, and responsibility rotation or approved solo passes/instructor discussion_.
- Incoming independent audit: _reviewer, frozen revision, setup/probe conditions, report, and later author response_.
- Outgoing assigned audit: _target/reference, frozen revision, report, and comparison limits_.

Follow the [bounded audit protocol](https://scalableweb.dev/project/procedures/#audit-another-build), retaining setup time separately from the released change-probe time and recording blocked or incomplete outcomes.
Keep private diaries, self/peer assessment, and individual portfolios outside this technical index.

## Challenge additions

- A's frozen submission and evidence: _link the existing record_.
- B's architecture hypothesis and relevant earlier decisions retained, revised, or rejected: _link rationale and fresh B evidence_.
- Repeated A primary pressure: _same workload/procedure where practical; explain differences_.
- One bounded correctness or recovery case: _prediction, challenged assumption, actual check and acceptance decision_.
- Little's Law check: _boundary and consistent observation window; average work in progress L, completion rate λ, time W; whether L ≈ λW is coherent and arrivals/completions sufficiently balanced_.
- Justified response to a failed assumption or approaching limit: _pattern and its new correctness/failure/operational/recovery obligation; label an unimplemented response as proposed_.
- [Peer benchmark](https://scalableweb.dev/project/challenge/#benchmark-an-unfamiliar-implementation): _Give both frozen A revisions, the operation, matched data and load, measurement boundary, and any limits on comparison.
  What did you measure on each?
  Where did the approved agent trace the operation, how did you check its explanation, and what will you take into B?
  Link the results and relevant code or trace here._
- One consequential difference between our A and B: _what changed, why it mattered, evidence from both builds, one other plausible explanation, and the limit of our conclusion_.

Freeze source and initial evidence at the implementation deadline; add the audit report and response in the later evidence stage without replacing that frozen record.
