# ADR-084: Make the supplied trace comparison optional

**Status:** Implemented

**Date:** 2026-12-21

**Supersedes:** [ADR-047](ADR-047-make-live-paired-experiments-an-optional-extension.md)

## Decision

From `2026-12-v13`, teams can earn full credit in Compare using their own fleet handoff, checked correction and measured B–C comparison alongside the required application work.
Keep the instructor’s matched pair available as an optional exercise.
Running a separate matched pair remains optional.

The supplied pair controls the task and model more closely than the three fresh builds.
Requiring it adds a second workflow analysis during the two weeks between the spring B and C freezes.
Keeping it available lets students investigate alternative explanations without adding a required report.
Teams still have to explain what else might account for their B–C results.

## Implementation and verification

The [Compare brief](../../../specifications/03_compare.md) distinguishes the two activities.
The [checklist tests](../../../tests/course-requirements.test.ts) verify that new runs retain the team's correction and omit the supplied pair, while `2026-12-v12` keeps both.
Point allocations and passing thresholds are unchanged.
