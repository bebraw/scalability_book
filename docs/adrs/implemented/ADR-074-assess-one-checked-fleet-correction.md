# ADR-074: Assess one checked fleet correction

**Status:** Implemented in the repository

**Date:** 2026-12-03

## Context

Compare is the first time many teams coordinate coding agents.
Earlier editions asked for two debugging findings and separate formal models of the application and development workflow, alongside a fresh build, a scaling experiment and deployment.

## Decision

Two independent runs in sequence are the starting point.
Teams trace a handoff, check one correction and have a person accept the result.
They compare B and C by accepted outcomes, elapsed time, human effort and model usage or cost.
A second finding and a formal workflow model are optional and carry no separate points.

Teams still analyze the supplied matched traces and apply a formal model to an application decision.
They measure a scaling change, investigate its new failure or recovery obligation, rerun the deployed baseline and use evidence from all three builds to justify their decision.

Requiring two findings can encourage teams to hunt for another mistake after they have established what the first one cost.
Dropping workflow evidence altogether would leave teams unable to defend their choice of one agent or a fleet.
The measured comparison gives assessors a basis for that judgment even when a short run cannot support a formal model.

## Implementation and verification

The [Compare brief](../../../specifications/03_compare.md), [rubric](../../../specifications/grading.md) and [edition history](../../../requirements/README.md) define the change for new runs.
The [requirements tests](../../../tests/course-requirements.test.ts) exercise both the new checklist and the earlier edition.

This revises the Compare evidence in [ADR-005](ADR-005-submit-reproducible-source-with-phase-checklists.md), the finding count in [ADR-046](ADR-046-make-fleet-trace-import-an-optional-extension.md) and the workflow model in [ADR-049](ADR-049-focus-required-pressure-investigations-and-offer-extensions.md).
