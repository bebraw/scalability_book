# Challenge evidence index

This is a working scaffold for the existing [common submission bundle](/project/procedures/#submit-one-evidence-bundle-per-phase) and [Challenge brief](/project/challenge/).
Fill relevant entries as work happens; do not complete this entire file before starting.
Link an artifact once and reuse it where useful.
Placeholders are not evidence, and the assigned course checklist remains authoritative.

**Authorship**

_In a few sentences, say what your team wrote or implemented, what AI contributed and what you checked or changed yourselves.
If a section or artifact was produced differently, name it here or add a note beside it._ [Authorship examples](/project/procedures/#authorship)

## Setup and provenance

- Group or approved solo identifier, phase B, full submitted commit, and frozen archive: _fill in at submission_.
- Assigned requirement edition and exact published environment configuration: _link the retained versions; record deviations_.
- Actual setup: _confirm the model and route, list fallbacks and relevant unknowns.
  Reference unchanged course defaults and your README._
- Starter source/revision and retained manifest or original ZIP: _record before changes; retain dirty flags and file hashes for draft exports_.
- Material starter adaptations and inherited assumptions: _briefly explain; link consequential decisions_.
- Reproducible setup, demonstration-data reset, and validation: [phase README](../README.md), updated with actual commands.

## Effort and representative task

Record elapsed time, estimated active human time, and model usage or resource use across attempts, including failures and corrections.
State the pricing or departmental resource-cost basis separately from personal spending; mark unavailable measurements.

For one representative AI-assisted task, capture this compact record as the work happens:

- [Engineering session](/project/procedures/#shared-engineering-sessions): _who did what, predictions before agent use and challenged assumption.
  Use the checks and decision below, or link a separate session record._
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

Preserve failed checks and incomplete outcomes.

## Engineering explanation

- Current architecture and core-event data flow: [architecture.md](../architecture.md).
- Frozen [specification](../../../specifications/application.md) and [ADRs](../../../docs/adrs/README.md): _check these links in the extracted ZIP or replace them with links to the exact revisions._
- One evidenced development bottleneck: _phase/revision, observation, response and rationale, check result or justified next step_.
- Reflection: _separate observation from possible explanation and unsupported inference_.

## Peer reviews

- [Peer review you gave](/project/procedures/#review-another-team-s-application): _link the frozen revision and your short comparison, including the ADR you chose, supporting evidence and what you learned_.
- Review you received and your response: _link both and any follow-up to your ADR_.

Keep private diaries, self/peer assessment, and individual portfolios outside this technical index.

## Challenge additions

- A's frozen submission and evidence: _link the existing record_.
- B's architecture hypothesis and relevant earlier decisions retained, revised, or rejected: _link rationale and fresh B evidence_.
- [Repeat A’s pressure](/project/procedures/#explain-your-pressure-test): _link results, explain any differences in conditions and compare with your prediction._
- One bounded correctness or recovery case: _prediction, challenged assumption, actual check and acceptance decision_.
- Little’s Law: _use A, B or the [supplied example](/project/challenge/#apply-runtime-pressure).
  Compare L with λW for the same work and window.
  Was flow balanced?_
- Justified response to a failed assumption or approaching limit: _pattern and its new correctness/failure/operational/recovery obligation; label an unimplemented response as proposed_.
- One A–B difference: _what mattered, evidence from both builds, one explanation you checked against code, a trace or a rerun, an alternative and what remains uncertain._

Freeze source and initial evidence at the implementation deadline; add the review report and response in the later evidence stage without replacing that frozen record.
