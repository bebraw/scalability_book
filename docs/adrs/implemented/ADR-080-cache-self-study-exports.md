# ADR-080: Cache self-study exports across production builds

**Status:** Implemented

Workers Builds restores npm downloads, but each clean environment still installs the pinned Studio dependencies.
Cache the small public self-study export rather than the checkout and its installed dependencies.
The [pinned exporter](ADR-019-publish-self-study-through-a-pinned-public-exporter.md) remains the source of truth.

The [build adapter](../../../scripts/lib/study-cache.ts) signs the compressed output and its input fingerprint together.
Only the production trigger gets the signing key: access to the shared Cloudflare build token alone must not authorize replacement of published scripts.
Restore complete bundles into staging and rename into place.
A miss or invalid bundle costs a normal export; an exporter failure still fails the build.
The Worker serves ordinary static assets and has no cache binding.

The [cache tests](../../../tests/study-cache.test.ts) exercise reuse, stale and damaged objects and preview isolation.
See the [build guide](../../development.md#self-study-build-cache) for provisioning and invalidation.
