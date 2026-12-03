# ADR-073: Letter appendices in reading order

**Status:** Implemented

**Date:** 2026-12-03

## Context

Removing two appendices left the book contents with entries B, C, E and F.
Keeping the original letters preserved references in older editions, but readers looking for Appendix A could no longer find it.

## Decision

Letter the published appendices consecutively from A in reading order in the website and the reading PDF.
Update references in current teaching material when the letters change.
Use topic URLs and named anchors to keep links to readings, sections and tables valid across editions.

This supersedes the appendix-lettering decision in [ADR-072](ADR-072-narrow-the-supplementary-reading.md).

## Implementation and verification

The [publication configuration](../../../site.config.jsonc) lists the letter-prefixed appendix sources in order.
The [book layout tests](../../../tests/e2e/book-layout.spec.ts) check the contents labels alongside their topic links and follow a numbered table reference to its named anchor.
The [publishing guide](../../development.md#website-configuration) describes how to update the two editions when the reading order changes.
