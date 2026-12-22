# Lecture Studio: outstanding self-study integration work

These notes apply to the [pinned exporter](exporter.json) used for `/learn/pilot/`.

## Relative links

At [revision `186da32`](https://github.com/bebraw/lecture-studio/tree/186da328a3deea328c85b566d107174ce645552c), the exporter renders these links as literal Markdown:

```md
[Read the chapter: Measurement and observability](/chapters/benchmarking/)
[Revisit scaling pressure](../scalability/index.html) or [return to the book](/).
```

In `lib/material.ts`, Studio’s MarkdownIt `validateLink` override accepts `./` paths, HTTPS URLs and selected `/lecture-assets/` images.
From module pages, use `./../../../chapters/benchmarking/`, `./../scalability/index.html` and `./../../../` for the destinations above.

Before removing the workaround:

1. Verify the new exporter renders all three original links as anchors with the intended destinations, keeps `./` and HTTPS links working and still rejects unsafe schemes.
2. Update the pin, rebuild and validate the site.
   Run the [self-study browser checks](../tests/e2e/self-study.spec.ts) against the exported pages.
   Checking HTTP status alone misses links rendered as plain text.

## Optional standalone exporter

The [build adapter](../scripts/lib/study-build.ts) installs a full Studio checkout to run `scripts/export-study.ts`.
A standalone npm package could expose a CLI and JavaScript API with just the parser, demo bridge, learner runtime, styles, Mermaid support and assets.

Test a clean export without a Studio checkout, server, Obsidian or audience backend.
Preserve the public bundle format, deterministic content revisions, exclusion rules and refusal to overwrite an existing export directory.
