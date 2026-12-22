# Compare evidence index

Link each result once and mark gaps.
Use your own C evidence.
[Example from A](../../../docs/establish-example.md) · [Compare brief](/project/compare/) · [Submission checklist](/project/procedures/#submit-one-evidence-bundle-per-phase)

**[Authorship](/project/procedures/#authorship):** What did you write, what did AI contribute and what did you check or change?
Keep private portfolios separate.

## Implementation

### Setup and provenance

- Group or solo ID · C · full commit and archive · frozen A and B records.
- [Setup](/project/procedures/#development-setup): requirements edition, configuration, actual models, roles, routes and deviations.
- Original starter manifest or ZIP, revision, inherited assumptions and changes.
  Link the [setup, reset and validation commands](../README.md).

### Effort and representative task

- [Phase totals](/project/procedures/#effort-and-execution): elapsed and active human time, usage across workers and retries, cost basis and gaps.
- [One session](/project/procedures/#shared-engineering-sessions): link the [brief](../../../tasks.md), starting commit, decision, setup and [token counts](../../../README.md#record-token-usage).
- Who predicted what?
  Who challenged the result?
  Use the fleet correction below for the check and acceptance decision if it covers this task.

### Product and measurement evidence

- Link the walkthrough, application checks, failed cases, local run and known gaps.
- [Baseline](/project/procedures/#measure-the-application): link your workload decision, instructions, inputs, boundary, all baseline and pressure trials, variation, outcome checks and resource use.

### Engineering explanation

Trace the change in [architecture.md](../architecture.md).
Link the frozen [specification](../../../specifications/application.md) and [decisions](../../../docs/adrs/README.md).

## Fleet evidence

- Before building: link the [fleet plan](/project/compare/#fleet-plan), permissions, budgets, handoff and stop conditions.
- Actual run: show the handoff, failed check or mistaken assumption, correction, rerun and human acceptance.
- Compare B and C: what did you deliver, how long did it take and what did people and agents spend?
  Explain one difference and consider another cause.

## Scaling and deployment experiment

- Repeat your pressure on C and compare A, B and C.
  Link one model prediction, assumptions, calculation and limits.
- Preserve the selected baseline.
  Link the original and changed commits, matched before/after runs and one new failure or recovery check.
- [Deployment](/project/compare/#validate-one-realistic-deployment): link the deployed revision, setup and baseline rerun.
  What changed and what remains uncertain?

## Final decision

- Link one A–B–C table.
  Which architecture and workflow would you choose?
  Why reject the alternative?
  Who operates it and what would change your mind?
- Spring 2027: discuss work in progress in Lecture 9. Present on Zoom on 22 March at 10\:15 and submit frozen C, setup, checks and final evidence together by 23\:59 Helsinki time.
