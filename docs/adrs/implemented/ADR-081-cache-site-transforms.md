# ADR-081: Reuse expensive site transformations across production builds

**Status:** Implemented

The [site builder](../../../scripts/build-site.ts) owns the publication list, navigation, search and passage exports.
Restoring finished routes would require tracking changes to these shared outputs and routing all the custom work through Gustwind's route builder.
Instead, rebuild the output directory from the current inputs and reuse individual Markdown results, the whole-book concept layout and PNG conversions.
Every reading still contributes its current passages, even on a hit.

The [Gustwind `createBuildCache` API](https://github.com/gustwindjs/gustwind/blob/v0.181.0/utilities/buildCache.ts) groups JSON results by input fingerprint in one snapshot per transform family.
This trades a larger transfer on a one-page edit for a bounded number of R2 requests.
The [book adapter](../../../scripts/lib/export-cache.ts) owns input selection and the production-only signed storage policy from [ADR-080](ADR-080-cache-self-study-exports.md).
An older snapshot can cause extra work, but only matching fingerprints are reused.
The npm lockfile participates in the Markdown and PNG snapshot keys so upgrading Gustwind invalidates existing snapshots.

The [cache tests](../../../tests/export-cache.test.ts) exercise invalidation, image reuse, signature failures and preview isolation.
See the [build guide](../../development.md#export-build-cache) for the cache keys and reset procedure.
