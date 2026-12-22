# ADR-072: Narrow the supplementary reading

**Status:** Implemented
The placement of Webernetes was superseded by [ADR-091](ADR-091-consolidate-supplementary-readings.md).
The decision to retain published appendix letters was superseded by [ADR-073](ADR-073-letter-appendices-in-reading-order.md).

**Date:** 2026-12-03

## Context

The project asks students to compare agent-assisted builds and explain what the evidence supports.
The workflow-evaluation appendix also covered designing graders, qualifying model configurations and testing routing policies.
These topics belong to a larger course on evaluating AI systems.
The agent-system security appendix also developed implementation details for teams building agent platforms.
The course project asks teams to bound the authority they delegate and explain one handoff when separate systems dispatch work and grant access.

## Decision

Retire the workflow-evaluation appendix, including the optional Navigator exercise.
Keep the course method in Chapter 3 and offer a worked external example for readers designing their own evaluations.
Retire the agent-system security appendix.
Chapter 7 keeps the course guidance on delegated authority and links to external security guidance.
The fleet trace debugger stays in the demo gallery.
Preserve the published letters of the remaining appendices so existing lecture references and table numbers continue to work.

Retire the Modern Web Guidance and Temper case studies.
Keep Webernetes as a short example of checking whether a simulator and a real cluster agree about when a pod can serve traffic.

This supersedes [ADR-010](ADR-010-keep-the-book-core-focused.md) on the placement of Navigator and the publication of Temper.

## Trigger and trade-off

The instructor identified the evaluation material as outside the scope of the course and questioned what readers could take from the more specialized cases.
A shorter local evaluation appendix would still create a second place to look for the course method.
External reading gives up the extended local exercises and lets the measured comparison stand on its own.

## Implementation and verification

The [benchmarking chapter](../../../book/01_establish/03_benchmarking.md#observe-the-agentic-workflow-too) explains the course method and links to Anthropic’s guide.
Several signed-off project introductions link to the former security appendix’s external contribution policies.
A [short guide at the published URL](../../agent-security-reading.md) keeps those links and saved debugger bookmarks usable.
Rendered introductions use the guide’s current name.
Downloadable requirement editions retain their original wording.
The [historical Webernetes case](https://github.com/bebraw/scalability_book/blob/ac58665/case-studies/webernetes.md) connected readiness to the Chapter 8 lab.
The [publication configuration](../../../site.config.jsonc) and [PDF contents](../../../scripts/build-pdf.ts) select the readings for the two editions.
