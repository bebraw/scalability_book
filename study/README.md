# Self-study pilot

The site build exports nine learning modules to `/learn/pilot/`.
Each module is a short independent adaptation of its matching book chapter and lecture.
Presentation-led sessions become conceptual exercises, with classroom logistics omitted.
Obsidian remains the source for live teaching; `pilot/` is the versioned publication source.

## Build and preview

Run `rtk npm run build` or `rtk npm run dev` as usual.
For an independent export, run `rtk npm run study:export -- /tmp/study-review-1` with a new destination, then serve that directory over HTTP.
Do not open the generated pages through `file://`.

`exporter.json` pins the public Lecture Studio repository to a full commit.
On a cold build, `scripts/lib/study-build.ts` fetches that commit into a temporary directory, runs `npm ci` with the upstream lockfile and install scripts disabled, then builds `@bebraw/study-exporter`.
Only the standalone package remains in `.local/study-exporter/<revision>-study/`.
It includes the CLI, JavaScript API, learner runtime, Mermaid and styles.
The site build prepares the slide handouts first, then restores the [production build cache](../docs/development.md#export-build-cache) or starts the self-study export while the rest of the site builds.
This keeps the two npm installs from competing for disk access.
The first build needs Git, [the book’s Node version](../docs/development.md#local-development), npm and network access to GitHub and npm.
Later builds reuse the cached toolchain.
Only the generated public bundle is copied into the site output; the Studio server and source decks are never hosted.

Update the pin deliberately when Studio changes, then rebuild and review the complete bundle.
For a separate consumer, run `npm pack ./.local/study-exporter/<revision>-study --pack-destination .local` with the actual revision substituted, then follow the [standalone package instructions](https://github.com/bebraw/lecture-studio/blob/9a6947663e3c0e6ea2fd3acc9d63e0333e451e1b/docs/self-study-handover.md#standalone-exporter).

## Editing and publication

1. Review changes to the Markdown, public `study` explanations, activities, and referenced assets in `pilot/`.
2. Keep slide IDs stable.
   Update diagrams/posters along with the model they explain.
3. Run the site build, unit checks, and `rtk npm run e2e -- tests/e2e/self-study.spec.ts`.
4. Review the pages under `/learn/pilot/`, including narrow screens and reading without JavaScript.
5. Deploy the complete site through its normal deployment process; do not overlay individual chunks from different exports.

Local Markdown images and `demoPoster` assets are embedded by the exporter.
The pilot includes the book's pressure-to-evidence SVG and six interactive models: Amdahl, Little's Law, delivery acceptance, request boundaries, development friction, and saturation.
The four newly copied HTML demos and posters come from the Obsidian lecture assets; published copies are maintained here.
The request-path and acceptance demos include mobile wrapping fixes in these local copies.
No live agent service is required by the agent-development exercises.
These are illustrative models, with assumptions and public explanations beside them.
The SVG posters are authored static illustrations, not recorded demo state.
Studio hides posters only after a demo initializes successfully; print, failed-demo, and no-JavaScript views retain them.

`study.exclude` removes classroom logistics.
Speaker notes remain private to the source deck.
The two `PRIVATE_…` markers in the scalability source exercise these export boundaries; they must not appear in the emitted site.
Public JSON contains formative answers by design.
Reflections have no invented correct option.
Progress and demo state stay in the learner's browser, keyed by module revision; changed public content starts fresh progress.

The production Worker and development server use `shared/study-headers.ts` to sandbox direct demo responses, serve `.mjs` as JavaScript, and revalidate stable export filenames.
The exporter retains its iframe sandbox and restrictive demo CSP.
The site uses the generated bundle directly, without HTML normalization or CSS fallback patches.
No audience service, authentication, or Studio server is required to use the pilot.

Canonical exporter contract: [Lecture Studio self-study handover](https://github.com/bebraw/lecture-studio/blob/9a6947663e3c0e6ea2fd3acc9d63e0333e451e1b/docs/self-study-handover.md).

## Module map

| Lecture / chapter             | Published module  | Interactive model                |
| ----------------------------- | ----------------- | -------------------------------- |
| 1 Scalability                 | scalability       | Amdahl                           |
| 2 Agent-supported development | agent-development | Delivery acceptance              |
| 3 Measurement                 | measurement       | Little’s Law                     |
| 4 Architecture                | architecture      | Request boundaries               |
| 5 Development friction        | friction          | Workflow timings                 |
| 6 Assumptions under pressure  | pressure          | Retry safety                     |
| 7 Agent fleets                | fleets            | Amdahl                           |
| 8 Scaling responses           | responses         | Saturation                       |
| 9 Engineering judgment        | judgment          | Comparison tables and reflection |

Every module has five sections, formative feedback, an application prompt, and a chapter link.
The established course ID and `/learn/pilot/` URLs remain stable during this expansion.
Existing modules retain their IDs and content so adding modules does not invalidate their saved progress.
Use `/chapters/benchmarking/` or `/` for pages on the book host and `../scalability/index.html` for a sibling module.
Check the exported anchors in a browser: an unsupported URL can appear as literal Markdown without triggering a broken-link report.
