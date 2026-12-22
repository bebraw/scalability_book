# ADR-091: Consolidate supplementary readings

**Status:** Implemented

**Date:** 2026-12-22

## Context and decision

The editorial review found that students had to leave the incident and orchestration chapters to investigate the evidence in their examples.
Put the trace lab in [Chapter 6](../../../book/02_challenge/06_reality.md) and the Webernetes readiness check in [Chapter 8](../../../book/03_compare/08_scaling.md).
Keep four appendices for experiments, application boundaries, models and durable workflows.
Keep two independent cases: operational scope in Thesis Journey Tracker and architectural growth in Kirjolab.
The latter also shows what Slideotter can reuse.

This supersedes [ADR-010](ADR-010-keep-the-book-core-focused.md) on publishing Slideotter separately and [ADR-072](ADR-072-narrow-the-supplementary-reading.md) on the placement of Webernetes.

## Alternatives and consequences

Keeping three short standalone readings would preserve section-specific bookmarks but repeat chapter setup.
External links alone would lose the interactive trace comparison and the question about a missing test condition.
The [shared redirects](../../../shared/reading-redirects.ts) take each retired URL to one surviving passage.
Old fragments cannot select separate destinations on the server.

## Implementation and verification

The [site configuration](../../../site.config.jsonc) and [PDF contents](../../../scripts/build-pdf.ts) select the same readings.
The [navigation tests](../../../tests/e2e/site-navigation.spec.ts) check the destinations without JavaScript and the [trace tests](../../../tests/e2e/otel-trace-demo.spec.ts) exercise the chapter and gallery.
