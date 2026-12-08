# ADR-077: Serve reader search as static assets

**Status:** Implemented  
**Date:** 2026-12-08

## Context and trigger

Readers need to find terms inside sections and discover where a concept is taught.
The public MCP service already searches at request time, but arbitrary reader queries should not generate Worker compute or add downloads to ordinary reading pages.

## Decision and consequences

Generate a Pagefind index from the existing public passage projection and authored concept registry.
Keep the search document and its dependencies in an asset-first subtree.
Only a submitted query loads the engine and term shards; result details include the concept's authored teaching links.
The cost is a JavaScript requirement and first-query latency.

## Alternatives

A server-rendered search could reuse the MCP ranker but would invoke the Worker for each uncached query.
A small heading list cannot find a phrase within a passage.
A single prose download supports that use case but transfers the entire corpus and requires maintaining a second ranker.

## Implementation and verification

The [index builder](../../../scripts/lib/reader-search.ts) selects records; the [reader test](../../../tests/e2e/reader-search.spec.ts) exercises loading and links.
The [development guide](../../development.md#reader-search) describes the routes and generated output.
Local checks do not establish production deployment or billing.
