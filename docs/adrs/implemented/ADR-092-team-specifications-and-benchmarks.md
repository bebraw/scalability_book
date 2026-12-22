# ADR-092: Let teams specify the application and design the benchmark

**Status:** Implemented

**Date:** 2026-12-22

## Context

The fixed task lifecycle and benchmark fixture resolved many of the choices students were meant to reason about.
A team could spend three phases connecting an adapter without deciding what a representative operation was.

## Decision

From `2026-12-v21`, the [common brief](../../../specifications/00_common_project.md) defines observable properties.
Teams resolve domain ambiguity in their specifications, acceptance examples and ADRs.
They justify a workload, repeat a baseline and an increased pressure, and revisit comparability when their method changes.

The [transfer rules](../../../specifications/project_procedures.md#start-each-implementation-fresh) allow portable black-box checks and benchmarks.
Each fresh build owns its implementation-specific setup.
The runner from [ADR-052](ADR-052-separate-private-audit-reference-from-public-workload-tooling.md) remains available for earlier editions and instructor use.

## Trigger

The workload review identified repeated adapter work and a risk that publishing a minimum design would turn decision records into retrospective explanations.

## Consequences

Teams can use different applications and measures.
Graders check the reasoning and evidence within a team’s comparison.
Cross-team performance numbers may have different meanings, and an optional peer experiment may have no equivalent operation.

## Alternatives

A common runner would make comparisons across teams easier.
Offering it as a starter would still suggest a preferred workload.
Entirely unrestricted projects would leave reviewers without common observable outcomes.

## Implementation and verification

The [versioned checklist](../../../shared/course-requirements.ts) and [rubric](../../../specifications/grading.md) keep the point allocation and distinguish current evidence from earlier editions.
Requirement tests verify the frozen documents and anchors.
Browser tests exercise the current benchmark instructions and the legacy download.
Existing runs retain their assigned edition; the starter download follows the current release.
