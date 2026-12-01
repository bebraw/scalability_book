# ADR-012: Use ScholarMark with trusted host extensions

**Status:** Implemented

**Date:** 2026-10-05

**Recorded retrospectively:** Integration began on 2026-07-27.

## Context

The book requires citations, numbered headings and captions, semantic references, diagnostics, and safe authored Markdown.
It also inserts trusted teaching demos and paragraph feedback controls.
With only an HTML string, the book would have to parse the rendered page again to add those controls and recover its navigation data.

## Decision

Use ScholarMark as the Markdown parser and semantic renderer, with a shared BibTeX bibliography.
Consume its sanitized HAST and rendered metadata before stringifying the final page.
Keep author-only preprocessing, validated repository-local includes, feedback identifiers, highlighting, and application controls in the host renderer.
Trusted host extensions do not enable arbitrary authored raw HTML.

Use renderer-provided heading IDs and numbers for navigation rather than maintaining a second numbering implementation.
Use semantic labels, references, and caption metadata for tables and figures.
Fail publication on renderer error diagnostics, including missing citation keys.
Keep book-specific imports and feedback behavior outside the upstream renderer's responsibilities.

## Trigger

The July integration requested sanitized-tree and heading-metadata APIs upstream, then migrated once those interfaces were available.
August work extended the integration to numbered tables and figures.

## Consequences

**Positive:**

- One semantic rendering pipeline supplies page content and navigation metadata.
- The trust boundary between authored Markdown and host-added markup is explicit.

**Negative:**

- Renderer upgrades must preserve host transforms, labels, and feedback identities.
- The build depends on the selected ScholarMark API and bibliography integration.

**Neutral:**

- Application markup remains the host's responsibility after sanitization.

## Alternatives considered

### Reparse returned HTML or duplicate heading rules

Reparsing would require the book to recover heading IDs, numbers, and source positions that ScholarMark already computed.

### Enable arbitrary raw HTML or put book features upstream

Both weaken the separation between a reusable Markdown renderer and this application's trusted extensions.
A callback after sanitization would make a failure in a book-specific transform look like a renderer failure.
Returning the tree lets each component report its own errors.

## Implementation and verification

The host renderer passes the shared bibliography to `renderTreeSync()`, checks diagnostics and adds controls to the returned tree.
It uses ScholarMark’s heading and caption metadata to build navigation and permalinks. [Host renderer](../../../scripts/lib/markdown.ts) · [Bibliography](../../../bibliography.bib)

The renderer tests cover Markdown, safety and feedback targets inside optional disclosures.
Browser layout tests cover caption behavior. [Markdown tests](../../../tests/markdown.test.ts) · [Layout tests](../../../tests/e2e/book-layout.spec.ts)

## Historical evidence

- [July 2026 integration request and subsequent release notes](https://github.com/bebraw/scalability_book/blob/72af714e47a1c6eb10fa6f381ad63305a5e13ef3/docs/scholarmark-integration-report.md).
- [2026-07-27: integrate ScholarMark rendering](https://github.com/bebraw/scalability_book/commit/57ce0bf884bc54ac0b74aa642634fdb169f15ecb).
- [2026-07-27: add scientific citations](https://github.com/bebraw/scalability_book/commit/504d012819aa7c561ab1a300bc8c74d08d1c5cbd).
- [2026-08-26: add numbered tables and figures](https://github.com/bebraw/scalability_book/commit/5809709604ec2259faa977904b2be78d9f7893e3).
