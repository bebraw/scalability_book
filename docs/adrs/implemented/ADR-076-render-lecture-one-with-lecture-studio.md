# ADR-076: Render Lecture 1 with Lecture Studio

**Status:** Implemented

**Date:** 2026-12-04

## Context and decision

Lecture 1 had two independently editable editions: the instructor's live decks in Obsidian and the book's Markdown reading decks.
They had already diverged on group formation.
The request for consistent rendering made Lecture 1 the pilot for a common source and renderer.

The repository owns the two Studio decks and their demo assets.
Use Studio's presentation mode for rehearsal and its publication model for both the public handout and the PDF download.
Keep the existing numbered URLs and heading links.
Package the reviewed PDFs with the course instead of requiring a browser during site publication.
The slide renderer is pinned separately from the independently maintained self-study modules.

## Consequences and alternatives

The live vault receives teaching copies, so updating it and rebuilding the reviewed PDFs are explicit publication steps.
Matching the old renderer's CSS to Studio would keep two implementations and two sets of slides in sync by hand.
Reading from a private vault during a site build would prevent clean builds elsewhere.
Neither is necessary with Studio's existing handout and PDF exports.

## Implementation and verification

The [slide workflow](../../../slides/README.md#lecture-1-studio-workflow) covers the two export modes, handouts, downloads and vault filenames.
The [slide tests](../../../tests/lecture-slides.test.ts) exercise public navigation, ordering, the demo fallback and presenter-note exclusion.
Other lectures retain their existing renderers pending review of this pilot.
