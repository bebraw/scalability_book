# Challenge evidence index

Link each result once and mark gaps.
Use your own B evidence.
[Example from A](../../../docs/establish-example.md) · [Challenge brief](/project/challenge/) · [Submission checklist](/project/procedures/#submit-one-evidence-bundle-per-phase)

**[Authorship](/project/procedures/#authorship):** What did you write, what did AI contribute and what did you check or change?
Keep private portfolios separate.

## Setup and provenance

- Group or solo ID · B · full commit and archive at freeze · frozen A record.
- [Setup](/project/procedures/#development-setup): requirements edition, configuration, actual model, route, one-agent controls and deviations.
- Original starter manifest or ZIP, revision, inherited assumptions and changes.
  Link the [setup, reset and validation commands](../README.md).

## Effort and representative task

- [Phase totals](/project/procedures/#effort-and-execution): elapsed and active human time, usage including retries, cost basis and gaps.
- [One session](/project/procedures/#shared-engineering-sessions): link the [brief](../../../tasks.md), starting commit, decision, setup and [token counts](../../../README.md#record-token-usage).
- Who predicted what?
  Who challenged the agent’s work?
  Show the check, actual result, correction or retry and who accepted what.
  You can use the recovery case below.

## Product and measurement evidence

- Link the walkthrough, application checks, failed cases, local run and known gaps.
- [Baseline](/project/procedures/#measure-the-application): link your workload decision, instructions, inputs, boundary, all baseline and pressure trials, variation, outcome checks and resource use.

## Engineering explanation

- Trace the change in [architecture.md](../architecture.md).
  Link the frozen [specification](../../../specifications/application.md) and [decisions](../../../docs/adrs/README.md).
- Where did development slow down?
  Show the evidence, response and result or a justified next step.

## Peer reviews

After freezing B, link the [review you gave](/project/procedures/#review-another-team-s-application), the review you received and your response.
Preserve the frozen submission.

## Challenge additions

- Architecture prediction: [repeat A’s pressure](/project/procedures/#explain-your-pressure-test).
  What changed, what stayed fixed and which assumption did you test?
- One correctness or recovery case.
  What response would you propose and what new risk would it introduce?
- Little’s Law: compare L and λW over the same window in A, B or the [supplied example](/project/challenge/#apply-runtime-pressure).
  Was flow balanced?
- One A–B difference: show both results, check an explanation against code, a trace or a rerun, and consider an alternative.
  What remains uncertain?
