# ADR-080: Cache self-study exports across production builds

**Status:** Implemented

Workers Builds restores npm downloads, but each clean environment still installs the pinned Studio dependencies.
Cache the small public self-study export rather than the checkout and its installed dependencies.
The [pinned exporter](ADR-019-publish-self-study-through-a-pinned-public-exporter.md) remains the source of truth.

The [build adapter](../../../scripts/lib/export-cache.ts) signs the compressed output and its input fingerprint together.
Only the production trigger gets the signing key: access to the shared Cloudflare build token alone must not authorize replacement of published scripts.
Restore complete bundles into staging and rename into place.
A miss or invalid bundle costs a normal export; an exporter failure still fails the build.
The Worker serves ordinary static assets and has no cache binding.

The lecture handouts use the same policy with an independent fingerprint and R2 prefix.
Cache the renderer's public HTML, navigation metadata and Studio CSS, rather than the finished `/slides/` directory, so changes to the site layout, theme and reviewed PDFs apply even on a hit.
Handout generation needs only production dependencies.
PDF rendering retains a full install.
Self-study caches the [standalone exporter package](ADR-019-publish-self-study-through-a-pinned-public-exporter.md) after a temporary full install.

The [cache tests](../../../tests/export-cache.test.ts) exercise reuse, stale and damaged objects and preview isolation.
See the [build guide](../../development.md#export-build-cache) for provisioning and invalidation.
