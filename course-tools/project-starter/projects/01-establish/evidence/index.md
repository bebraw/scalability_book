# Establish evidence index

Start with one session.
Fill this in as you work, link each result once and mark gaps.
[Worked example](../../../docs/establish-example.md) · [Establish brief](/project/establish/) · [Submission checklist](/project/procedures/#submit-one-evidence-bundle-per-phase)

**[Authorship](/project/procedures/#authorship):** What did you write, what did AI contribute and what did you check or change?
Keep private portfolios separate.

## Setup and provenance

- Group or solo ID · A · full commit and archive at freeze.
- [Setup](/project/procedures/#development-setup): requirements edition, configuration, actual model, route, one-agent controls and deviations.
- Original starter manifest or ZIP, revision, inherited assumptions and changes.
  Link the [setup, reset and validation commands](../README.md).

## Effort and representative task

- [Phase totals](/project/procedures/#effort-and-execution): elapsed and active human time, usage including retries, cost basis and gaps.
- [One session](/project/procedures/#shared-engineering-sessions): link the [brief](../../../tasks.md), starting commit, decision, setup and [token counts](../../../README.md#record-token-usage).
- Who predicted what?
  Who challenged the agent’s work?
  Show the check, actual result, correction or retry and who accepted what.
  What remains uncertain?

## Product and measurement evidence

- Link the walkthrough, application checks, failed cases, local run and known gaps.
- [Baseline](/project/procedures/#measure-the-application): link your workload decision, instructions, inputs, boundary, all baseline and pressure trials, variation, outcome checks and resource use.

## Engineering explanation

- Trace the change in [architecture.md](../architecture.md).
  Which state and history guarantees did you check?
- Link the frozen [specification](../../../specifications/application.md) and [decisions](../../../docs/adrs/README.md).

## Peer reviews

After freezing A, link the [review you gave](/project/procedures/#review-another-team-s-application), the review you received and your response.
Preserve the frozen submission.

## Establish additions

- First working loop, deferred scope and [stack decision](../../../docs/adrs/ADR-001-stack.md).
- [One runtime pressure](/project/procedures/#explain-your-pressure-test) and one contributor difficulty: what would reveal each, what could help and at what cost?
  Label projections.
- Reuse your session above.
  Where did the model need help?
  What else could explain the result?
