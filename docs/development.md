# Development

This document covers local website development, preview, feedback review, and deployment for the course book.

## Development contracts and decisions

Use [ARCHITECTURE.md](../ARCHITECTURE.md) to find runtime and state owners and [the ADR index](adrs/README.md) for lasting decisions.
Accepted ADRs describe agreed changes awaiting implementation; current course behavior is documented in [course-system.md](course-system.md).
The student-facing contracts in [specifications/](../specifications/README.md) own course requirements.
Update the owning documents in the same change as behavior, and record meaningful architectural choices using the [ADR workflow](adrs/README.md#authoring-and-maintenance).

Before materially expanding a capability, identify its entry point, state authority, public contract, and dependency direction.
Review correctness against a concrete user action and outcome, including relevant failure cases.
For bugs, reproduce and minimize the trigger before fixing the cause; add a regression test when a stable boundary makes it useful.
Prefer tests of observable behavior over checks that repeat private implementation details.

## Engineer the verification loop

Before implementation, state the observable acceptance criteria and one plausible wrong outcome a check should reject.
For a bug, establish a failing reproduction before changing the implementation.
Ground expected results in the owning contract, independently specified examples, or domain invariants; avoid calculating expectations with the same production logic under test.
Review agent-generated checks for shared assumptions and whether they tolerate behavior-preserving changes.

Keep repair runs focused and reproducible with isolated state, controlled external inputs, and recorded random seeds where applicable.
Additional generated-input runs can vary seeds; retain meaningful reduced failures as regression cases.
Preserve the first failure and distinguish product defects from test or environment failures; a passing retry alone does not resolve intermittent behavior.
Run the affected-surface checks below before acceptance, and report unresolved instability or omitted verification.

Review ownership, dependency direction, and maintenance consequences alongside behavioral evidence.
Bind reported checks to the revision and environment they exercised.
Improve the loop when a recurring failure exposes a missing constraint, diagnostic, or check; assess the improvement through accepted outcomes and correction effort.
Use existing tools and scale the evidence to the change, including manual inspection for reversible prose edits.

For work that spans sessions, an optional short handoff can live under ignored `.local/handoffs/`.
Keep only the current objective, relevant revision, unresolved decisions or blockers, next check, and links to authoritative documents or retained evidence.
Recheck those sources when resuming; remove completed entries once the change or owning documentation records the outcome.
This is temporary task context, not a second requirements document or a source of additional authorization.

## Verification by change

Use targeted checks during iteration, then verify the affected surface before declaring the change ready.
The following commands use the existing repository tools; they are not new automatic gates.

| Change                                           | Relevant verification                                                                                                                                                                |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Internal Markdown documentation and ADRs         | Prettier on changed files; inspect relative links, ADR IDs/status/index, and `git diff --check`.                                                                                     |
| Published book, course briefs, or site templates | `npm run worker:build`, `npm run validate`, and `npm run check:links`; inspect the affected rendered pages.                                                                          |
| TypeScript behavior                              | `npm run types:check` and relevant unit tests, such as `node --test tests/courses.test.ts`; run `npm run test:unit` when shared behavior or a broad change affects multiple suites.  |
| Browser interactions                             | The affected Playwright test, such as `npx playwright test tests/e2e/course-workspace.spec.ts --project=chromium`; include other configured browsers when compatibility is affected. |
| Course persistence or Worker bindings            | The course verification and local Worker checks in [course-system.md](course-system.md#verification).                                                                                |
| Review report tooling                            | `npm run test:review`.                                                                                                                                                               |
| Course workload runner or download               | `npm run test:benchmark`, the build and download inspection; private reference checks and clean-unpack validation follow [the tooling guide](course-tooling.md).                     |
| PDF layout or publication ordering               | `npm run pdf` and inspection of the affected exported pages.                                                                                                                         |

When changing PDF navigation, follow a chapter link and a cross-chapter section link in the exported book.
Poppler’s `pdfinfo -dests` lists internal destinations and `pdfinfo -url` lists links that leave the PDF.

After `npm run pdf`, run `uv run scripts/check-pdf-layout.py` to flag tables and captioned figures that span pages in the tagged reading PDF.
The optional check uses the script’s pinned Python dependency and accepts another PDF path for comparison.
It reports positions in document order, not chapter numbers.
Keep ordinary tables and figures with their captions, as in [LaTeX floats](https://latexref.xyz/Floats.html).
For a table taller than the printable area, review the flagged pages for intact rows and repeated headers, following the [longtable](https://ctan.org/pkg/longtable) convention.
Use horizontal rules and space rather than a grid of cells in print ([booktabs](https://ctan.org/pkg/booktabs)).
Inspect the rendered pages at reading size as well: tags cannot detect crowded labels, faint arrows or excessive white space.

Check formatting with `npx prettier --check <changed-files>` and apply it with `npx prettier --write <changed-files>`.
Use `npm run format:check` for a repository-wide formatting check when appropriate.
Broaden verification when a new failure, dependency, or unresolved concern justifies it; a passing check does not replace reviewing the changed contract.
Record which checks ran and any material limitations in the change description.

### Published link checks

After building, run `npm run check:links` before committing and pushing published content.
Use `npm run worker:build` before validation on a clean checkout: it builds the site and generates the ignored Worker asset manifest needed by type checking.
The checker reads generated HTML, resolves local pages, downloads and anchor fragments against that build, and checks each distinct external HTTP(S) URL with an anonymous GET that follows redirects.
Missing local targets or anchors and external `404`/`410` responses fail the command and identify the referring HTML files.
An absent or empty build also fails.
The checker uses the site's configured domain, so absolute links to our own pages are checked against the candidate build rather than an older deployment.

`npm run validate` includes the local checks without network access; `npm run check:links -- --local-only` runs that part directly.
Wrangler checks local links before publishing.
External link failures are reported by CI and do not block deployment.
[The Published links workflow](../.github/workflows/links.yml) runs on pushes to `main`, pull requests, manual dispatch, and Monday mornings at 05:23 UTC to detect later external link rot.
It builds and validates the candidate revision and retains `.local/link-check/report.json` as a workflow artifact, including results and referring pages.
Repository check requirements and independently configured automatic deployment ordering remain hosting settings; a parallel CI failure alone does not stop an independently started deployment.

External requests have bounded concurrency and timeouts, with one retry for network errors, rate limits, or server errors.
Bot blocks, authentication responses, timeouts, and other non-success responses besides `404`/`410` are reported as **inconclusive**, not silently counted as verified links or treated as proof of a missing page.
The checker identifies confirmed Cloudflare challenges through the documented [`cf-mitigated: challenge` response header](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/detect-response/), regardless of HTTP status.
A plain `403` remains access denied with an unconfirmed cause; the server name alone does not establish bot protection.
Console warnings group inconclusive results by final destination host, status and reason, so a publisher's challenge after a DOI redirect is attributed to the publisher.
The JSON report retains every original URL, final destination, referring page and check result for inspection.
Inspect these warnings and the report when accepting a publication; a challenge is neither retried nor counted as a verified destination.
External fragments, soft-404 pages returning `200`, and whether a working destination supports the surrounding claim still need editorial review.
Run `node --test tests/link-check.test.ts` when changing the checker.

Coding agents must prefix shell commands with `rtk` as specified in [AGENTS.md](../AGENTS.md); use `rtk proxy` when a command needs unfiltered output.

## Reader search

The site build writes the search page, client, and Pagefind shards under `build/search/`.
The main navigation's Search link opens a keyboard-accessible dialog without leaving the reading; a modified click or the dialog's full-page link opens `/search/`.
Both surfaces share the form, result renderer and theme tokens.
The standalone page applies the book's saved theme through the same pre-paint bootstrap.
It shares the book’s primary destinations and serif heading style.
The build copies the icon and heading font under `/search/` so search and the 404 page remain independent of application services.
The index contains one record per published reading passage and concept definition.
After two typed characters, both search forms fetch a small static list of concept names and reading headings once and filter it locally.
Arrow keys select a suggestion, Enter searches, and Escape dismisses the suggestions.
Free-text searches still work when the list is unavailable.
Concept results include the registry's labeled links to teaching passages; the browser reads those links with the result fragment rather than fetching the concept graph.
The search page has no account, analytics, or other application requests.
Its GET form works with browser history and shareable URLs; ranking and excerpts require JavaScript.
Submitting a nonempty query loads the search engine and matching shards; **Show more results** loads the next five fragments.

Keep all search dependencies under `/search/`: `wrangler.jsonc` makes existing assets there asset-first and leaves other routes Worker-first.
There is no search API that executes arbitrary queries there.
Run `npx playwright test tests/e2e/reader-search.spec.ts --project=chromium` to check deferred loading, authored reading links and pagination.
For size comparisons, distinguish the sum of generated files from the resources a cold browser requests for one query.

## Website Configuration

The book website is configured through [site.config.jsonc](../site.config.jsonc).
Use the `chapters` list there to choose which Markdown chapters are published; omitted chapters are not generated, which keeps work-in-progress material out of the site.
Use the `parts` list to group the nine course chapters into the three course sections and to collect the optional appendices after them.
Each entry can point at its own Markdown introduction and contain its ordered reading list.
The file supports `//` and `/* ... */` comments.

Markdown source files live under [book/](../book/), with each part intro next to its related chapters.
Give published appendix files consecutive uppercase prefixes starting at A in reading order.
For example, `A_topic.md` appears as Appendix A at `/appendices/topic/`.
When the order changes, update the prefixes, the configured source paths, the PDF contents and references that cite an appendix by letter.
Keep the topic slug and named anchors stable so existing links still reach the same reading.
The four appendices follow Chapters 1–9.
The trace lab lives in Chapter 6 and the Webernetes readiness example in Chapter 8.
The two cases are Thesis Journey Tracker and Kirjolab.
Keep the [redirects for retired readings](../shared/reading-redirects.ts) aligned with the surviving passages, including the Slideotter example in Kirjolab.
The optional [tracker hosting walkthrough](hosting-the-tracker.md) accompanies the Compare deployment task.
Its permanent URL, `/appendices/hosting/`, also identifies saved notes and peer discussions.
Use the guide for provider instructions and the Compare brief for the deployment evidence students submit.
HTMLisp templates live under [site/](../site/): page-level templates are in `site/layouts/`, and reusable pieces are in `site/components/`.

Put static book-diagram styles in [figures.css](../site/styles/figures.css).
The website, reading PDF, and standalone figure downloads all use this stylesheet.
On the website, the **Expand diagram** icon opens a copy of the inline SVG that follows the current book theme.
The icon appears above the diagram on the right.
A fading edge indicates additional content in that direction.
The standalone SVG and PNG downloads retain their fixed light palette.
Use **+**, **−** and **0** for zoom and fit, the arrow keys to scroll the focused image region and **Escape** to close.
Drag to pan and pinch or use Ctrl/⌘ + scroll to zoom around a point.
The zoom percentage is relative to the fitted diagram.
The [visual exporter](../scripts/lib/concept-visuals.ts) adds a caption and source link to each diagram.
Add a question in [learning resources](../shared/learning-resources.ts) for each focused graph.
PNG exports render at three times the SVG dimensions except for the already large complete graph, which stays at native scale.
Demo screenshots use a separate pipeline.
Use theme colors and keep labels inside the SVG view box.
The reading export checks the scaled text in each static diagram at the printable width against an 8pt minimum, matching the PDF table text.
If labels are too small, reflow the diagram before increasing its print width.
Check the exported page and both light and dark website themes; the size check cannot detect overlapping labels or arrows.

Keep chapter openings short and unheaded.
Introduce the central question and preview what readers will learn to do.
Use the body to work through the question.
In the summary, return to it with the key conclusions readers can use in their own work.
Put worked examples, research notes, and extended definitions under the first relevant section heading.
Give a subsection its own heading when it introduces a needed concept, develops an example, challenges an assumption, connects ideas or teaches a distinct skill.
Fold brief transitions and pointers into the surrounding discussion.
Before adding an exercise, check what the reader will learn by attempting it, whether the effort is proportionate and whether another exercise or the project already provides that practice.
Use the project artifact to close the practical work with evidence from the chapter.
Introduce new scenarios earlier.
The website inserts the collapsed **Follow an idea** concept list between the opening and the first section; write the opening in the chapter source so it also reads naturally in the PDF.

Chapter dates come from Git author history.
The website shows the last update below the title.
The reading PDF also shows the creation date.
The build follows file renames and omits the dates when Git history is unavailable.
If a deployment checkout is shallow, the build fetches the full commit history before calculating dates.
In disposable Workers Builds checkouts, Git defers historical file contents of 128 KiB or more until needed, for example to follow a rename.
The `Git history fetch` timing covers the initial fetch.
Subsequent on-demand reads count toward source loading.
The build fails if that fetch cannot complete, so it cannot publish misleading dates.

### Editorial rule: match the claim to the evidence

Ground core explanations in established theory, applicable standards or reproducible observations.
Check the relevant passage in the primary source, including its version, before quoting a result.
For an empirical finding, name the population, comparison, outcome and conditions that matter to the conclusion.
Report material uncertainty and exceptions alongside the number, even for peer-reviewed work.

Use preprints selectively and identify them in the prose.
Keep a preliminary finding when it teaches a useful method or tests a specific assumption; the chapter’s main conclusion should stand if the result changes.
Otherwise prefer a worked example or a comparison readers can run.
Attribute vendor reports to their authors, limit their conclusions to the reported setting and mark personal observations as field notes.
For implementation claims, link the reviewed revision and distinguish what a test checks from what someone observed in production.

When reviewing a teaching example, recompute its result from the stated inputs.
Check the glossary and exercise answers against the same assumptions, and try a boundary case in the rendered demo where rounding or an omitted condition could change the verdict.

### Citations and ScholarMark

Scientific references live in [bibliography.bib](../bibliography.bib).
When a table or checklist combines several sources, identify it as the book’s synthesis and cite each source beside the claim it supports.
Distinguish documented behavior and study findings from illustrative examples and recommendations, and state the conditions that limit a claim.
Use `:cite[key]` for a parenthetical citation or `:citet[key]` when the authors form part of the sentence, and place `::bibliography[]` under a `## References` heading in each chapter that cites sources.
The build fails when a citation key is missing from the bibliography.

For a field note, use a heading at the appropriate level with the prefix `Field note — ` and a title describing the observation.
The website and PDF set the label and title apart and keep the note's paragraphs in the normal reading flow.
When retitling a published field note, follow the heading with `::label[old-heading-slug]` to preserve its link.

ScholarMark labels follow the block they identify.
Use `::label[id]` after a heading, paragraph, table, or figure and refer to it with `:ref[id]`.
When folding a short subsection into prose, put its old slug after the opening paragraph as a label.
A saved link then lands at the start of the paragraph.
Every book table should place `::caption[Caption text.]` immediately after the GFM table and a unique `::label[table:descriptive-id]` after the caption.
ScholarMark numbers captioned tables and figures within each chapter (for example, `Table 4.2`), attaches the postfix label directly to the semantic block, and supplies its default reference title; the site adds a caption permalink.
Introduce every book table in the preceding prose with a numbered semantic reference, including tables inside exercises and disclosures.
Give the reader a reason to look, for example `Which requests in :ref[table:feed-request-timings] spent the most time waiting?`.
Use the bare `:ref[table:descriptive-id]` for the introduction so ScholarMark supplies the linked number in the site and PDF.
Avoid hard-coded numbers and positional phrases such as “the table below”; page breaks and edits can move the table.
Later references can use descriptive link text when it reads more naturally.

Course brief tables share the spacing, borders, and row styling of captioned book tables, including when the course table has no caption.
Assessment tables give numeric columns room for a single line; compact tables scroll horizontally when needed.
The grade-threshold table uses a compact width and left-aligned percentage ranges, with a narrow right-aligned grade column.
Chapter 3's buffer comparison lets its three short columns fit side by side on a phone so readers can check delivery time and delivery percentage together.

## Course project starter

The project introduction lives at `/project/` and the application contract at `/project/contract/`.
The shared reading redirects preserve `/project/introduction/`; the introduction offers links for old contract bookmarks because the server never receives URL fragments.
Keep the existing Markdown download names and edition-specific routes stable.

The [student starter](../course-tools/project-starter/README.md) supplies the course’s required reporting structure and a replaceable Node implementation.
Its three phase directories each run with Node's standard library and have no installation step or shared application dependency.
Use the pinned `.nvmrc` runtime when rehearsing the student setup.

```sh
node --test tests/project-starter-download.test.ts tests/project-submission.test.ts tests/zip.test.ts
cd course-tools/project-starter/projects/01-establish
npm test
npm start
```

Repeat the smoke check in `02-challenge` and `03-compare`.
Build with `npm run worker:build`, then unpack `build/downloads/project/project-starter.zip` into a clean directory outside the repository and run all three copies, including one phase with its siblings absent.
The tests cover the explicit archive boundary, provenance and independent runtime baseline; the smoke checks establish only setup, not application acceptance.
Keep generated rehearsal files under `.local/` or a temporary directory.
Run `npm run validate`, `npm run check:links`, and the affected `tests/e2e/project-specification.spec.ts` browser check for changes to its public download entry.
Inspect the rendered project page and the stub in a browser.
The [tooling guide](course-tooling.md#student-project-starter) owns the distribution and first-session workflow.

## Downloadable labs

The [local practice workspace](../labs/README.md) groups CSV export, concern-directed mutation, persisted retry and HTTP cache under one npm setup and exercise index.
From `labs/`, run `npm ci`, `npm run preflight`, then `npm run lab -- <exercise> <command>`; the index documents available commands and expected initial failures.
`npm run browser:install` installs Chromium only when needed by CSV or cache work.
The common preflight verifies setup only; feature checks are selected per exercise and an unrelated unfinished task must not block the selected one.
Keep specifications, decision notes, fixtures and generated evidence inside each independent exercise directory.

[scripts/lib/lab-downloads.ts](../scripts/lib/lab-downloads.ts) owns archive composition.
The primary `/downloads/labs/course-workspace.zip` contains allowlisted root setup files and the four exercise directories.
The same sources also generate independent `/downloads/labs/<directory-name>.zip` archives; the journey and skill-adoption labs remain separate.
Generated archives are build output and should not be committed.
Transient `.git`, `.lab-data`, `node_modules`, `playwright-report`, `test-results`, `.local`, `.env` and `.env.*` files are excluded.
Do not package solutions or private reference inputs.
Reader material links the primary workspace and source.
Run `node --test tests/lab-workspace.test.ts tests/zip.test.ts` for archive boundaries and selected-command failure propagation, then inspect and clean-unpack the actual build ZIP.
Verify its root `npm ci`, setup preflight and selected exercise checks without depending on this checkout’s install.

For [the CSV starter](../labs/csv-export/README.md), run `npm run preflight` in its directory to check the supplied server independently of the unfinished serializer.
`npm run check` retains preflight, contract and browser logs in ignored `test-results/evidence/`; feature failures are expected in the untouched starter.
Verify the seven contract checks and three browser cases with a completed candidate in a separate clean-unpacked copy, preserving both the initial failures and completed results.
Inspect the ZIP to exclude dependencies, generated evidence and any completed solution; verify its pinned `npm ci` setup outside this checkout.

The [persisted retry starter](../labs/persisted-retry/README.md) uses built-in Node SQLite and has five contract tests plus two actual process cases, including a fresh-key negative control.
The [HTTP cache starter](../labs/http-cache/README.md) has six contract tests and three Chromium cases; its browser baseline passes before implementation while the feature cases fail.
Both expose `preflight` and `check` scripts and retain logs in ignored `test-results/`.
Validate completed clean-unpacked candidates and retain the expected unfinished results separately.
Challenge retry checks with an autocommit-only receiver and HTTP checks with always-200 or no-store responses; do not weaken checks to accept those candidates.
The HTTP browser checks use real cache behavior without request routing/mocks; keep manual preview servers off their test port or use `HTTP_LAB_PORT`.
These optional labs use existing practice time and are independent of the private audit reference.

To keep a block of draft material in a chapter without publishing it, wrap it in a Markdown comment block:

```md
::: comment

## A section still under consideration

This draft discusses a case the authors are still reviewing.

:::
```

The opening and closing markers must be on their own lines.
An unclosed comment block causes the build to fail with its starting line number.
Markers inside fenced code blocks are rendered as examples rather than interpreted.

## Local Development

The book site uses Gustwind’s bundled `gustwind/htmlisp` renderer.
Use Node.js 24.15 or later in the 24.x line, or Node.js 26 or newer.

Install dependencies, build the site, and start the local editable server:

```bash
npm install
npm run playwright:install
npm run build
npm run dev
```

The same server exposes public learning retrieval at `http://127.0.0.1:3000/mcp`.
With the development server running, use `node scripts/check-public-mcp.ts` in a second terminal to compare three retrieval tasks with the published guide and graph through both protocol eras.
This check makes no model calls and does not evaluate an external agent's teaching behavior.
To check a local Worker or a deployed service, pass its full MCP endpoint URL as the argument.
Run `node --test tests/public-mcp.test.ts tests/concept-export.test.ts tests/explorations.test.ts` for the retrieval boundary and current/legacy MCP client checks.
For Worker changes, also run `npm run worker:build` and `npx wrangler deploy --dry-run --outdir .local/mcp-worker-dry-run`; exercise the endpoint through `wrangler dev --local` before deployment.
See [the public tool contract](agent-learning-resources.md#public-mcp-server) and [student setup](external-agent-setup.md).

`npm run dev` serves the site locally at `http://127.0.0.1:3000` with **Edit page** available on book pages.
In this mode, all Markdown files referenced by `parts` are shown regardless of the `chapters` list in `site.config.jsonc`, so drafts are easy to edit locally.

Development output is kept in `.local/dev-build/<port>/site/`, separate from the production `build/` directory.
The default port therefore uses `.local/dev-build/3000/site/`; previews on different ports have separate output.
Rebuilds use `site.next/` and `site.previous/` within that same port directory and remove them after a successful swap or a failed build.
On the next rebuild after an interrupted swap, the server restores the previous site if necessary and removes stale staging output.
Set `BUILD_DIR` to override the served directory; its `.next` and `.previous` companions follow the same cleanup rules.
You can therefore build or preview the published site without removing draft chapter routes from a running development server.
To clear all default development output, stop the dev servers and remove only `.local/dev-build/`.
Local feedback and course records live elsewhere in `.local/` and should be retained.

The development server watches `book/`, `explorations/`, `site/`, `shared/`, `specifications/`, `requirements/`, the site build helpers, `bibliography.bib`, and `site.config.jsonc`.
Saving CSS hot-swaps the generated stylesheets without losing page state.
Markdown, template, configuration, and browser-script changes rebuild the development output and automatically reload the page after the atomic output swap.

The editor writes changes back to the Markdown source files and rebuilds the local static output after saving.
The editor uses EasyMDE for Markdown editing, preview, side-by-side view, and fullscreen mode.

For a read-only static preview, use:

```bash
npm run serve
```

The production build emits a static site to `build/` for `scalableweb.dev`.
Use root-relative paths for internal website links, such as `/project/learning-diary/`, so navigation stays on the reader’s current site.
Keep links between source documents relative to their files when the publisher maps them to web routes.
Use absolute URLs for external destinations and standalone materials that need them, such as Lecture Studio decks.
The web handout renderer converts book links back to root-relative paths.
The development server and Cloudflare serve `build/404.html` with HTTP 404 for missing static paths.
It shares the standalone search layout and uses root-relative links so search works from nested URLs.
The deployed site remains read-only because the editing API exists only in the local dev server.

### Chapter navigation

The [shared reading navigation](../site/components/BookNavigation.html) puts the chapter list and the current chapter's outline in one native disclosure.
Project briefs use the same control for the brief list and section outline.
Current project headers link Aalto spring 2027 students to their submissions and grades in MyCourses.
The current introduction and Compare brief include the same spring instructions on the page and in the Markdown download.
Archived headers omit submission links, and their brief navigation stays within the selected edition.
Case studies use it for the collection, source project and case outline.
On wide screens both lists scroll independently in the sidebar.
At 118rem and above, the book contents and a populated page outline sit side by side in the left margin, each using the full sidebar height.
The desktop reading column uses up to 46rem, with body copy capped at 66ch.
It reserves the open sidebar’s space even when folded so paragraphs keep their position and line breaks.
Folding the sidebar gives figures and demos more room.
The [navigation script](../site/scripts/book-nav.ts) remembers the reader's desktop fold choice across chapters.
It runs inline immediately after the disclosure markup so the saved width and list order are in place before the chapter is painted.
At 76rem and below, **Chapter outline** opens the current chapter's sections first, followed by the book contents.
The closed navigation collapses to an icon while scrolling down.
Its label returns on upward scrolling or keyboard focus.
Other reading pages retain the **Navigation** button.
Both controls sit in the lower left.
When a learning tool occupies the bottom of a phone screen, the button sits just above it.
Opening navigation keeps the learning tool available after a section is selected.
Following a section link closes the panel and moves keyboard focus to its heading.
Escape returns focus to the button.
With JavaScript disabled, the native disclosure and both sets of links still work.
The [shared layout](../site/layouts/BaseLayout.html) disables smooth scrolling on pages with reading navigation when JavaScript is disabled.
This lets a reader follow a second section link immediately, even after opening a deep link near the end of a chapter.
The [outline](../site/scripts/toc-highlight.ts) marks the current section as the reader scrolls.
Any scrolling needed to reveal the active link belongs to its own list.
The [shared header](../site/layouts/BaseLayout.html) shows a thin reading progress bar on scrollable pages.
[The header script](../site/scripts/theme.ts) tracks the current page’s vertical scroll position and updates it when the viewport or content changes size.
Scrolling a sidebar leaves the bar unchanged.
The indicator stores no reading history.
Run `npx playwright test tests/e2e/toc-highlight.spec.ts` for the chapter and section journeys, including keyboard and native disclosure use.
The native keyboard check opens the chapter at **Summary**, selects **Four pressures on a web application** and checks that the heading is on screen with both default and reduced motion.

### Course diary starter

To evaluate a change, run `npm run dev` and open `/diary/`.
Download the ZIP and open its extracted **Course diary** folder as a fresh Obsidian vault.
Choose **Trust author and enable plugins** and open **01 - Establish → Lecture 3 - Measurement and evidence**.
Paste a synthetic screenshot into the note and check that Obsidian creates **01 - Establish → Attachments** for the image.
Follow the mean and tail latency link and check that the new exercise note appears alongside Lecture 3 in **01 - Establish**.
Reopening the link should return to the same note.
Insert **Exercise note** into the new note using the Templates command, then paste the Markdown from **Copy exercise template** in the chapter.
Open **My exercise notes** and check that the new note appears in the table and opens with your writing and exercise link intact.
The template itself should stay out of the table.
In both Chrome and Obsidian’s Web viewer, select a passage and choose **Copy highlight**.
Paste into the open lecture note and follow the source link back to the passage.
With the Course diary plugin enabled, check that the Web viewer highlights the saved words, including text that crosses inline formatting.
Reload the reading, switch chapters and return, then remove the quote and source from the note and check that the mark disappears.
Check that a phrase repeated in the cited paragraph and a quote whose words have changed both leave the passage unmarked.
Open the same page in Chrome to verify that the vault’s highlights are visible only in its Web viewer.
Select synthetic writing alongside an unrelated private sentence.
Open **Discuss with the course TA**, review the selection and choose **Use OpenAI in Obsidian**.
Check that the plugin offers model setup on first use and routes a running TA to the selected reading.
Repeat with **Use a standalone companion** and check that the reading offers standalone setup without requesting an Obsidian API key.
Use **Use as my initial thinking** with a saved selection and review its passage.
Choose **Prepare portfolio excerpt** twice for the same text.
Confirm that the local draft contains only one copy of the approved excerpt.
The [student guide](course-diary.md) describes each action.
Its first-use screenshots live in `site/assets/obsidian-setup/`.
Capture updates in an isolated desktop profile using the downloaded starter and synthetic writing.
Use a new filename for a changed image, then check that the guide’s linked thumbnail opens the full-size capture.
The build packages the start and portfolio guides, three phase overviews, ten lecture notes, the exercise template and Base, and the attachment and Templates settings from `docs/diary-pilot/`.
It selects the bundled course plugin for trusted use.
It bundles `packages/obsidian-course-diary/main.js` and its local dependencies as one CommonJS entry point.
It puts identical plugin files into the starter and the versioned plugin-only ZIP linked from the diary guide.
To rehearse an update, install the two files from the plugin ZIP into the existing plugin folder of a synthetic vault.
Check that the lecture notes, plugin settings and TA history are available after reload.
In diary and project starter Markdown, use `[Guide](/project/learning-diary/)` for book pages and file-relative paths for other notes.
The ZIP exporters expand book links to the branch’s Cloudflare alias for a PR preview, the local book address for an editable build and the published book address on `main`.
When a lecture includes a project brief before its assigned chapter, label the chapter link `Reading` so the diary plugin prefers it.
Without that label, the plugin uses the first eligible link.
The **Published links** workflow sets `STARTER_BOOK_ORIGIN` to `http://127.0.0.1:3000` for pull requests so its downloadable **course-diary** artifact works with `npm run dev` on the same checkout, including when Cloudflare Version URLs are disabled.
When testing a preview, follow the illustrated setup guide link from the extracted starter, then open the reading, slide deck and self-study module from **01 - Establish → Lecture 1 - Scalability**.
Open the separate welcome presentation in that note as well.
All five links should open on the same preview.
To check a slide revision locally, open its lecture from `/slides/`, edit the [Markdown deck](../slides/README.md) and reload the numbered page after the development build completes.
Regenerate the revised lecture's PDFs with `npm run slides:pdf -- --lecture=N` (N = 1–10) before the site build and review both handouts and downloads.
The [slide workflow](../slides/README.md#publish-a-revision) covers editing, rehearsal exports and the teaching vault.
For Lectures 4 and 7, follow the corresponding diary links and check that the numbered pages show the Zoom presentation instructions.
The book review URL appears in the plugin before the local TA starts.
Download contents and plugin behavior have focused tests in the unit suite. [ADR-066](adrs/implemented/ADR-066-keep-course-diaries-in-obsidian.md) records diary ownership, and [ADR-067](adrs/implemented/ADR-067-use-the-diary-plugin-for-course-discussion.md) covers the desktop plugin runtime and peer handoff.

### Setup guide layout

The standalone `/diary/`, `/agents/` and `/notebook/setup/` pages use the centered `.guide-main` container and shared `.prose` typography.
Keep code blocks and tables within that reading column at wide and narrow widths.
The guide's minimum inline gutter reserves room for hanging heading links and their keyboard focus outlines.
Long prose links can wrap within the guide's reading column.
The guides should avoid document-level horizontal scrolling; long code remains scrollable inside its own block.
Run `npx playwright test tests/e2e/book-layout.spec.ts --project=chromium --grep 'setup guides'` for the focused layout regression.

Links to guide headings should land with the whole heading visible.
The heading's scroll margin leaves room for the sticky site header, including the extra row its controls can occupy on narrower screens.
On phones the header scrolls away with the page.
The shared reduced-motion rule uses a zero transition duration.
A positive duration, even 0.01ms, lets WebKit measure an intermediate layout when following a fragment on a fresh page.
Run `npx playwright test tests/e2e/setup-guide-navigation.spec.ts` to follow the submission walkthrough links from both editions of the course introduction in Chromium and WebKit.

### Compact site header

The header uses the book’s favicon as its home link, with the full book title as the image’s accessible name and the link’s tooltip.
**Contents** opens the full chapter list at `/contents/`.
Primary links underline the current page or enclosing section.
Chapters, parts and appendices belong to **Contents**.
At 48rem and below, the smaller logo and primary navigation share a row when there is room.
The next row contains **Study tools** on learning pages and **Account & settings** across the site, followed by any available editorial actions.
**Study tools** opens a popover with the in-book teaching assistant and a link to the external agent guide at `/agents/`.
The controls can wrap and their labels stay visible.
Study tools and account buttons occupy their final positions from first paint and remain disabled until their handlers are ready.
Without JavaScript, the header omits both controls.
The theme picker is at the top of **Account & settings** and works while signed out or while account status is loading.
Feedback sign-in is available from the same dialog and from a paragraph’s feedback control.
The header shows **Feedback overview** (**Feedback** on phones) or **Edit page** directly when it is the only action.
**Editorial tools** (**Tools** on phones) groups multiple actions and the feedback view controls.
The header reserves its space from first paint; readers with no editorial actions do not see the button.
The [theme browser suite](../tests/e2e/theme-initialization.spec.ts) checks the single-row chapter header at 1104 pixels, the 390-pixel homepage height budget, keyboard access and theme selection.

### Reading and setup

The homepage’s main landmark includes its introduction and first reading action so the skip link reaches both.
Overflowing prose code blocks and tables join the tab order while they need horizontal scrolling.
Use arrow keys to scroll a focused block or diagram.
The viewer keeps focus on its zoom buttons at either limit.
The contents page lists chapters and appendices in reading order, one link per row.
On phones, reserve space for feedback beside the first line of a paragraph and let later lines use the full width.
Current project pages lead with their title and compact links to the applicable course resources and downloads.
Archived briefs retain their specification headers.
Shell blocks in prose and standalone URL blocks in setup guides offer a copy button.
Copying preserves internal newlines and excludes the final newline added by the Markdown renderer.
If clipboard access fails, the browser selects the example for manual copying.

### Site footer

The [shared layout](../site/layouts/BaseLayout.html) ends with author credit, **Back to top**, and two groups of links.
**Book** leads to the contents, cases, demos and concepts.
**Course** leads to the project briefs, lecture slides and diary guide.
These links work without JavaScript.
The shared layout turns off cross-document view transitions when JavaScript is disabled so a transition cannot intercept the reader’s next click.
Run `npx playwright test tests/e2e/site-navigation.spec.ts` to check the chapter-list and footer journeys across phone, tablet and desktop widths.

### Homepage and book contents

The [homepage](../site/layouts/siteIndex.html) offers **Start reading** for the introduction and **Browse contents** for the complete reading order at `/contents/`.
Its overview links to the introductions for Establish, Challenge and Compare.
Saved links to `/#contents-heading` land on that overview, where readers can open the full contents.

The homepage invites readers to try Chapter 3’s tail latency simulator and links students to the course project.
The demo gallery renders Explore and Practice as fragment links before its script runs.
Each demo footer opens a shared **Jump to demo** menu with the same grouped links as the gallery index.
The script enhances the same controls with keyboard tab navigation and completion status.
Shared practice links and the gallery remain usable without JavaScript.
For optional investigations, use `:::details[Optional exercise — Title]` followed by a stable `::label[...]` after the closing `:::`.
The website labels both expandable and checked exercises “Optional exercise”; the reading PDF omits them.
Keep required course evidence outside the disclosure, naming the existing hand-in in the chapter’s project section.
When a demo slider changes, keep the track, surrounding controls and following content in place.
Reserve space for longer values and explanations at the available panel width, allowing text to wrap rather than clipping it.
The slider check in `tests/e2e/demo-gallery.spec.ts` exercises the shared embeds at phone and desktop widths.
The concept explorer opens the searchable list by default and reserves space for lookup from first paint.
At 38rem and below, focused topic graphs start at the top with one column of neighbors at reading size. **Fit** shows all connections and **Aa** restores the readable scale.
Explicit graph (`?view=all`) and list (`?view=list`) links select the initial view during parsing.
Existing filtered links without a view open the graph.
Without JavaScript, the list still opens each definition inline.
If a reader selects a prediction before the simulator script loads, the run button becomes available at startup without a second selection.
It features the first case study listed in `site.config.jsonc` and links to the complete collection at `/case-studies/`.
When a published page moves into a chapter, [reading redirects](../shared/reading-redirects.ts) take readers from the old URL to the relevant passage in both the local development server and the deployed Worker.

Run `npx playwright test tests/e2e/site-navigation.spec.ts tests/e2e/book-layout.spec.ts` to check reading links and responsive layout.

### Theme initialization

The shared layout runs [the inline theme bootstrap](../scripts/lib/theme-bootstrap.ts) before loading stylesheets.
It selects a configured saved theme, or falls back to the system color preference when storage is unavailable or the saved value is invalid.
It also sets the initial browser color scheme and keeps it through slow stylesheet loads.
The deferred `theme.js` bundle connects the picker and site tools; changing the picker hands the color scheme back to CSS.
Keep theme selection ahead of styles and page content so dark readers do not see a light frame while scripts load.
Both the document root and body use the theme background, including during navigation transitions.

[The theme initialization browser tests](../tests/e2e/theme-initialization.spec.ts) delay the deferred bundle and inspect the first rendered frames in Chromium and WebKit.
They also delay stylesheets and check link navigation, system defaults, saved overrides, unavailable storage, and picker changes after startup.

### Asset URLs and caching

Production builds publish compiled site CSS and JavaScript with a content hash in the filename, such as `/styles.0123456789abcdef.css`.
The hash uses the first 16 hexadecimal characters of SHA-256 over the emitted bytes; unchanged assets keep the same URL across builds.
The build resolves base-layout and page-specific references through [the asset registry](../scripts/lib/site-assets.ts), and injects the published orchestration bundle URL into its lazy loader before hashing the loader.
Compile dependencies before their loaders and register new assets before rendering pages that reference them.

The Worker gives fingerprinted CSS/JS a one-year `immutable` browser cache lifetime.
HTML and stable CSS/JS URLs use `public, max-age=0, must-revalidate`, retaining ETags for conditional requests.
Stable asset copies remain available for older HTML and direct links; new pages use the fingerprinted URLs.
Previously cached stable assets cannot have their old browser headers revoked, but loading current HTML selects the new URLs.
Each deployment contains its current fingerprints; a page left open across a deployment may need reloading if it subsequently requests a removed lazy bundle.

The website uses Literata for reading text and headings, with system fonts for navigation and code.
The shared page layout preloads the upright font.
Serif headings use `font-display: optional`, including gallery and reading titles and the homepage footer title.
If the font misses the initial rendering window, the browser keeps the fallback instead of replacing visible text.
Reading body text keeps its existing swap behavior.
The [vendored fonts](../site/assets/fonts/literata-v40/) contain the Latin roman and italic variable WOFF2 files from Google Fonts and their SIL Open Font License.
The build copies them to the same versioned path under `/assets/fonts/`.
When replacing the font files, use a new directory name and update the URLs in [the theme stylesheet](../site/styles/theme.css) and the [layout preload](../site/layouts/BaseLayout.html) because the Worker caches WOFF2 files for one year.

Editable builds retain stable filenames so CSS hot reload can replace the existing stylesheet URLs.
The pinned exporter owns `/learn/pilot/` asset names and references; its existing revalidation policy still applies.
The publishing decision and verification boundaries are recorded in [ADR-025](adrs/implemented/ADR-025-fingerprint-published-site-css-and-javascript.md).

## Browser support

The interactive site targets Chrome and Edge 111+, Firefox 121+, and Safari/iOS Safari 16.4+.
Use a current browser for ordinary course work.
These explicit floors replace the former Safari 13 declaration, which did not match the site's JavaScript, DOM or CSS requirements.
There are no existing course runs requiring that older baseline.

`package.json` owns the version floors in `browserslist`.
[The target adapter](../scripts/lib/browser-targets.ts) converts those explicit minimum queries to Vite/Oxc targets for every site-owned script and bundle, including the course, learning and lazy orchestration bundles.
Moving queries such as `defaults` are rejected so a dependency update cannot silently change the contract.
Build targets transform syntax; they do not polyfill built-ins, DOM APIs or CSS.
Review those separately before adopting a newer feature or dependency.
The current baseline accommodates dialogs, `crypto.randomUUID()`, `.at()`, `.replaceAll()`, copy-array methods, `color-mix()`, dynamic viewport units and `:has()`.
CSS is emitted without downlevel transformation, and the separately pinned self-study exporter owns `/learn/pilot/` assets.

Run the target regression and affected browser journeys with:

```bash
node --test tests/browser-targets.test.ts
npx playwright test tests/e2e/browser-compatibility-demo.spec.ts tests/e2e/orchestration-demo.spec.ts tests/e2e/course-workspace.spec.ts tests/e2e/account-learning.spec.ts tests/e2e/learning-workspace.spec.ts --project=chromium --project=webkit
```

The compatibility check parses emitted root and `vendor/` JavaScript, including lazy dependencies, and rejects selected post-baseline features with negative controls.
It is a bounded regression guard, not a complete API/CSS compatibility audit.
The runtime journeys use the installed Playwright Chromium and WebKit; they do not run historical minimum versions, branded Safari/iOS or Firefox.
Passing them must not be reported as minimum-version certification.
[ADR-056](adrs/implemented/ADR-056-align-browser-support-with-site-requirements.md) records the baseline rationale and evidence.

### Browser-to-companion connection

The site baseline does not establish support for the optional HTTPS-site connection to the HTTP loopback companion.
The student path currently uses Chrome on the same computer, with local-network access allowed when requested.
Safari is not supported for this connection; this restriction does not change the reading or online course baseline.
See [the setup guide](learning-companion-setup.md#browser-connection-support) for recovery without moving the notebook.

On 17 November 2026, Safari 27.2 on macOS failed to connect from the deployed HTTPS site before any request reached the companion, while the same browser connected and saved a synthetic note from an allowed local HTTP site.
Playwright WebKit reproduced the live failure and explicitly reported blocked mixed content.
Chrome 157.0.8103.79 and Playwright Chromium 148.0.7778.96 connected, saved and reopened synthetic notes through the deployed site with local-network permission granted.
These results are consistent with [WebKit's open loopback mixed-content issue](https://bugs.webkit.org/show_bug.cgi?id=171934); they do not certify historical Safari versions or iOS.
The separate `doctor` command checks local prerequisites, not browser network policy.

Run the browser-origin regression with:

```bash
npx playwright test tests/e2e/learning-https-companion.spec.ts --project=chromium
```

It fulfills only website assets at a synthetic HTTPS origin and uses the real HTTP companion for connection, saving, disconnecting and reconnecting, with explicit local-network permission.
This checks browser origin policy and the production client/server boundary; it does not test TLS certificates, the deployed host or Safari.
For release verification, also rehearse the deployed HTTPS site with normal browser security, a disposable notebook and no model provider, recording the actual browser version and permission state.
The routine HTTP-only journeys cannot replace that check.

Run all configured browser-level checks with:

```bash
npm run e2e
```

## Course workspace

The public `/course/` page directs spring 2027 students to MyCourses.
Staff manage book-hosted runs at `/admin/courses/` and share run-specific workspace links with participants.
It includes course rosters, phase groups, frozen source archives, assigned audits, private portfolios, rubric assessment and grade export.
Local records persist separately in `.local/course.sqlite` and `.local/course-files/`.
See [course-system.md](course-system.md) for the instructor workflow, access rules, production bindings and verification commands.
Published requirements are pinned by run; use [requirements/README.md](../requirements/README.md) when changing course briefs or the authored submission checklist.
The build rejects drift from the current archived requirement edition.
Teacher simulation uses the shared interface with separate adapters and a persistent indicator; local records live in `.local/course-simulation/`.
See [the simulation guide](course-system.md#teacher-simulation) for manual controls, scoped mock login/clock/reset, Worker resource markers and the dedicated local binding check.
The compact and larger presets use versioned synthetic fixtures.
The guide covers interrupted preparation, a complete three-phase teaching walkthrough and the [withdrawal scenario in the grading review](course-system.md#grading-review).
Run `npx playwright test tests/e2e/course-simulation-walkthrough.spec.ts --project=chromium` to verify creation, grouping, all submission/audit/portfolio phases, assessment, release and marked final export through the instructor/student interface.

## Learning companion

The website's **Account & settings** dialog uses `/api/account/status`, with the same verified-session projection in local development and the Worker.
`shared/site-account.ts` distinguishes the GitHub feedback identity and the enrolled course identity.
Chapter exercise checking runs in the browser before sign-in.
Copying the question produces a blank Markdown template even after checking an attempt.
Run `node --test tests/site-account.test.ts tests/learning-auth.test.ts tests/course-auth.test.ts tests/course-mail.test.ts` for account/return-context boundaries, and `npx playwright test tests/e2e/account-learning.spec.ts tests/e2e/chapter-exercises.spec.ts tests/e2e/course-email-signin.spec.ts` for the connected browser journeys.
The account journey runs in Chromium and WebKit, including an actual companion, cross-tab email confirmation and reviewed exercise context.
Use a fresh `E2E_LOCAL_DATA_DIR` when testing synthetic enrollments; retained simulation directories must not be relabeled or deleted to bypass isolation checks.

Run `npm run companion -- --origin http://127.0.0.1:3000` for the optional teaching assistant or Notebook recovery service beside the development website.
Only `https://scalableweb.dev` is trusted by default; specify exact development origins explicitly.
It stores records under `.local/learning-companion/`, independently of the development server's course and feedback data.
See [the learning-workspace guide](learning-workspace.md) for code-free connection, exact origins, portability and the current implementation boundary.
Use `npm run companion -- --codex --origin http://127.0.0.1:3000` for the optional first provider after following [the dedicated-profile setup](learning-companion-setup.md).
For direct local models, load a language model in LM Studio and use `npm run companion -- setup --local --model <exact-model-id>`, then start with the required `--origin`.
Local mode defaults to discussion-only; `--local-url`, `--local-context` and `--local-tools none|native` configure the explicit loopback provider.
The CLI also supports `setup`, `login`, `logout`, `doctor` and `migrate`; for example, `npm run companion -- setup --codex` creates the development profile before `npm run companion -- login`.
Run `npm run companion -- setup` in a terminal for guided notebook, Codex ChatGPT/API-key, direct API or local-model setup.
Setup retains the chosen `--origin` and `--port` for subsequent startup and diagnosis; explicit startup flags override the saved values without changing them.
Direct API setup offers OpenAI, Anthropic, Gemini and OpenRouter presets, plus an explicit compatible HTTPS endpoint; see [API key setup](learning-companion-setup.md#use-an-api-key).
Keys are entered in a hidden terminal prompt, piped with `--with-api-key`, or referenced by `--api-key-env`; never put key values in arguments.
Saved API keys use the OS credential store through pinned `@napi-rs/keyring`; Codex explicitly uses its own keyring credential store.
Linux API storage requires an available Secret Service session; there is no transient keyutils or plaintext-file fallback.
For headless/API environments, explicitly select `--api-key-env`; notebook-only, local-model and environment-backed API use do not load the native keychain module.
Directory migration retains API credential identity and transcripts while excluding Codex `auth.json` files at every depth; moved Codex profiles and another computer require login.
The [student guide](learning-companion-setup.md#use-an-api-key) owns keychain setup, recovery and local logout instructions.
The API model catalog check does not establish inference access or generate a paid reply.
Focused API/authentication checks are `node --test tests/learning-api.test.ts tests/learning-api-credentials.test.ts tests/learning-codex-login.test.ts tests/learning-cli.test.ts`.
The CLI suite includes a synthetic terminal setup journey using Python 3's standard `pty` module on macOS/Linux; automatic checks use synthetic provider responses and injected credential stores, never personal keychain entries.
Native keychain smoke checks, when run, must use a fresh isolated service/account and synthetic value, verify readback/removal and retain their platform-specific limits; they do not verify provider inference.
Focused checks are `node --test tests/learning-notebook.test.ts tests/learning-companion.test.ts tests/learning-agent.test.ts tests/learning-storage.test.ts tests/learning-client.test.ts tests/course-inquiry.test.ts`.
Run `npx playwright test tests/e2e/learning-workspace.spec.ts tests/e2e/learning-onboarding.spec.ts tests/e2e/learning-demo-bridge.spec.ts tests/e2e/learning-peer-inquiry.spec.ts` for read-only Notebook exports, packed-release onboarding, declared demo controls and course-backed peer inquiry in Chromium/WebKit.
The opt-in real-provider check and voluntary learner evaluation are documented in [the workspace guide](learning-workspace.md#verification).

### Course project launcher

The terminal launcher in companion 0.4.0 wraps the course harness with a verified 0.154.0 fallback; it does not add project execution to browser study messages.
From the checkout, use `npm run companion -- project` for guided phase and workspace selection.
Use `npm run companion -- project establish --workspace /absolute/project/path --print` to inspect the selection policy and conditional commands without probing Codex, creating files, reading credentials, installing a harness or contacting the model.
`--check` runs the disposable tool check and stops; normal launch reuses a successful check for the same configuration, actual executable source/path/version, runtime and fixture version.
Unlike `doctor`, this preflight deliberately generates model responses.
An installed version that passes the minimum-version gate must still pass the phase check; failures retain evidence and stop without an automatic fallback and model retry.
Use `--managed-codex` to explicitly select the private pinned baseline for a subsequent run.

The launcher stores project state beside the selected companion directory, in `<directory>-projects`, with its own lease so the book companion can keep running.
`learning-project-config.ts` bundles the phase configuration and check fixtures; package runtime must not read a checkout-only documentation path.
`learning-project-codex.ts` selects the first executable `codex` on `PATH` only when its credential-free version probe reports a stable version at least 0.154.0.
Missing, older, prerelease, unparseable or failed candidates use the private pinned 0.154.0 fallback; no global installation is changed.
Version probes use the isolated `harness-probe/` directory; installed CLI profiles append `-installed-<version>` to the existing phase profile name, preserving the fallback profile.
`learning-project-process.ts` installs the pinned CLI privately with npm lifecycle scripts disabled and a credential-free environment, verifies its version and launches the exact installed entry.
Only the coding process receives the Aalto key, and its configuration excludes that key from ordinary shell tools.
`learning-project.ts` owns the prompt/explicit-option flow, profile preservation, credential lookup and launch; keep it independent of notebook settings and the browser tool broker.
`learning-project-preflight.ts` owns disposable execution, worker-session inspection and success/failure receipts.
`learning-project-boundary.ts` rejects Codex-loaded project configuration from the workspace through the nearest valid `.git` root, following the pinned CLI's default discovery; `AGENTS.md` discovery remains available.
The profile validator accepts only the exact course settings plus strictly parsed Codex project trust records, so ordinary trust decisions can persist without admitting changed model or execution settings.

Run `node --test tests/learning-project*.test.ts` for launcher and process behavior, followed by `npm run companion:pack` and `npm run companion:check` against the distributed artifact.
Verify installed-version selection and fallback, credential-free probes, distinct installed profiles, forced managed selection, changed profiles, failed or tampered checks and interrupted processes through observable launch/refusal behavior; automatic checks use synthetic commands and credentials.
Check that receipts identify the actual executable and that a failed installed-harness preflight cannot trigger another model run through the fallback.
For a live Aalto check, use synthetic inputs, the assigned model, a disposable workspace and an explicit environment reference or endpoint-bound keychain entry; retain first failures and inspect actual worker output for Compare.
Do not claim real-model, platform or package verification from a printed plan alone.
The [student guide](learning-companion-setup.md#start-a-course-coding-project) starts with the published 0.4.0 command and includes checkout usage.

### Demo results and chapter exercises

Run `npx playwright test tests/e2e/demo-result.spec.ts tests/e2e/learning-demo-bridge.spec.ts tests/e2e/chapter-exercises.spec.ts --project=chromium --project=webkit`.
In a demo, change a setting, complete any measurement it requires and choose **Capture demo result**.
Compare its settings, assumptions and displayed values with the run you just completed.
Use **Copy demo result** to paste the snapshot into a diary note, or **Discuss this result** to inspect the prepared TA question before sending.
Change a control, capture again and check that the two snapshots distinguish the runs.
For an exercise, compare the blank template with the canonical fields and choices and open its source link.
Try the deterministic checker both signed out and signed in.

### Build and release the standalone package

`packages/learning-companion/` owns `@scalableweb/companion`; its executable is `scalableweb-companion`.
The package is built from the same CLI, notebook, conversation, provider and authored-resource modules as the repository command.
Its per-user default is independent of the repository's development directory.
The package declares pinned `@napi-rs/keyring` as a runtime dependency, with its matching platform-native package installed by npm; its own `files` allowlist includes only the launcher, compiled module, release metadata, README and license.
The native binding stays external to the bundled CLI and is loaded lazily; package checks must inspect the actual installed dependency, not rely on the checkout's `node_modules`.

```sh
npm run companion:pack
npm run companion:check
```

The first command bundles the runtime and records its Git revision in `packages/learning-companion/dist/release.json`, then writes `.local/companion-release/scalableweb-companion-<version>.tgz`.
Both generated locations are ignored.
Dirty builds are marked explicitly and are useful for iteration; publish only from a clean committed revision.
The checker installs that tarball into a clean temporary directory, uses an isolated per-user home, launches without this checkout's dependencies and verifies retained notes across working directories, code-free connection and prerequisite failures.
The checker also runs the CLI authentication, hidden terminal setup and synthetic API conversation contracts against the installed launcher; these checks require Python 3 on macOS/Linux.
The onboarding browser check also installs the actual tarball, so pack it before running that test.

[The package workflow](../.github/workflows/learning-companion.yml) runs focused tests, packing and clean installation on macOS/Linux with Node 24/26.
Wait for all declared matrix jobs to pass before claiming platform support or publishing.
The verified Codex adapter currently requires CLI 0.154.0; provider verification uses a real separately authenticated profile, while automatic jobs use synthetic records without credentials.
Local provider tests run with `node --test tests/learning-local.test.ts`; `companion:check` verifies setup, discussion and restart from the actual tarball.
Build the companion first, then run `npx playwright test tests/e2e/learning-local-model.spec.ts` for packed-runtime capability/provenance and actual browser observation/declined/approved changes in Chromium and WebKit.
The model responses in that browser check are synthetic; [the evaluation guide](learning-workspace-evaluation.md) owns the real LM Studio/Gemma teaching review and its limits.
To verify a freshly installed tarball, set `LEARNING_COMPANION_BIN` to its launcher and `LEARNING_CODEX_HOME` to its dedicated authenticated profile when running the opt-in browser check.

Companion uses browser protocol 2 for code-free connection.
The browser and setup guide switch to a published version only after registry availability and the distributed-artifact checks are verified.
For an isolated iteration artifact, set `COMPANION_CHECK_ARTIFACT` to its absolute path in both the checker and onboarding browser test.
The publisher is bebraw, with access to the `scalableweb` npm organization.
From a clean `main`, select the next version and run the complete publication command:

```sh
npm run companion:release -- 0.4.1
```

The explicit version updates the package manifest, shared release metadata and pinned package README commands, commits only those version changes, pushes `main`, and continues through publication.
Repeating the same version resumes it without another bump or version commit.
It rejects a dirty checkout, an older version or an already published new target before editing files.
If the version is already prepared and pushed, omit the argument: `npm run companion:release`.

Use Node.js 24 or 26, Python 3, Git, npm and an authenticated GitHub CLI (`gh auth login`).
The package manifest and `shared/learning-connection.ts` must agree on the prepared version.
It checks that both versions agree and the current commit is the remote `main`, builds and tests the tarball, waits for the four source-package jobs, completes npm login when needed, publishes that exact artifact, verifies the downloaded registry bytes, and waits for all four published-package jobs.
If no source workflow exists for that commit, it starts one; a failed job stops publication.
Npm retains its normal browser/2FA prompts, so run the command in a regular interactive terminal.
The helper does not read or save authentication tokens.

For a rehearsal of the current revision that builds and checks the package without login, publication or workflow dispatch:

```sh
npm run companion:release -- --dry-run
```

Add a version to `--dry-run` to preview its preparation without editing, committing or pushing it.
An already published current version can be built and checked in dry-run mode; this does not authorize publishing replacement bytes.
Interrupted releases resume by rerunning the same explicit version from the same clean revision.
The ignored `.local/companion-release/` receipt records the source commit, artifact integrity and exact workflow IDs; keep it with the tested tarball until the release is verified.
If npm accepted a publish before the terminal lost its response, matching registry integrity lets the command continue without publishing again.
A different artifact already published under that version, changed source, a modified tarball or an unknown registry response stops the command with recovery guidance.
If a workflow dispatch loses its response before returning a run ID, the receipt records that uncertainty and requires inspection of GitHub Actions before retrying; the command does not guess a run or dispatch another automatically.
For a failed matrix, inspect the linked run, rerun it in GitHub after addressing the failure, and rerun the release command.
The helper will not move the `latest` tag backwards or choose a replacement version automatically.

The package workflow accepts paired `release-version` and `release-integrity` inputs for published verification.
It checks them against the checked-out version and the actual downloaded tarball before running installation tests.
This matters because source-built tarballs can have different bytes across build installations; the published matrix verifies the exact distributed artifact.
The unit checks for release orchestration use synthetic npm/GitHub responses and temporary files, never a real publication.
Run `node --test tests/learning-release.test.ts` when changing the release owner.

Choose the version explicitly; the command never guesses a patch, minor or major increment.
Commit substantive changes and explain protocol/schema/provider changes before running it.
If a version commit or push fails, its changes remain available for inspection; the command does not roll back or force-push.
Website announcements remain reviewed source changes.
The command does not certify real-provider behavior: complete the provider smoke tests described above before release.
Once the published checks pass, record their source revision, integrity and workflow evidence in ADR-030 and update the website's pending-publication wording and student commands.
These website changes follow the normal commit, deployment and live-verification process.

For manual recovery, the existing `companion:pack` and `companion:check` commands remain available.
Publish an explicitly verified tarball using `npm publish ./.local/companion-release/scalableweb-companion-<version>.tgz --access public --registry=https://registry.npmjs.org`.
See [npm publishing](https://docs.npmjs.com/cli/v11/commands/npm-publish/) for its authentication flow.
Staged publishing is a separate optional npm feature; this release command uses direct publishing.

## Feedback Review

The [book backup and recovery runbook](backups.md) covers production feedback and local-only project data.

The deployed Worker supports private paragraph-level feedback when `COMMENTS_KV` and GitHub OAuth are configured.
The paragraph comment control on book readings, Project briefs and Cases carries a signed-out reader to the same passage in a browser tab for GitHub sign-in.
The browser uses its own session and reopens the paragraph’s feedback form after sign-in.
Reader feedback uses its GitHub identity independently of a course email session. [Student feedback flow](feedback-setup.md#5-student-feedback-flow)
Signing out through **Account & settings** clears feedback controls and refreshes their GitHub status in place.
Students see only their own comments and admin replies to those comments.
Admin users listed in `ADMIN_GITHUB_LOGINS` can see all comments, reply to comments, resolve comments, hide comments that should not be shown back to students, and feature curated reader notes publicly.
Admins can choose **Feedback overview** in the header or under **Editorial tools** to open `/admin/feedback/` and search feedback across pages and project editions.

The [private feedback MCP](feedback-setup.md#private-feedback-mcp) gives the configured book owner access from Codex, with issue resolution enabled explicitly on the credential.
Run `node --test tests/feedback-mcp.test.ts tests/public-mcp.test.ts` to check private authorization, issue retrieval and resolution, and the independent public endpoint with synthetic records.

Local editing uses the `local-editor` identity and stores feedback data in `.local/comments.json`.
To review production feedback locally, pull from Cloudflare KV first:

```bash
npm run comments:pull -- --namespace-id <comments-kv-namespace-id>
npm run dev
```

After replying, featuring, resolving, or hiding comments locally, push the moderation state back to KV:

```bash
npm run comments:push -- --namespace-id <comments-kv-namespace-id>
```

`comments:push` only copies local moderation fields and admin replies to matching remote comments.
It does not overwrite comment bodies or delete comments. `comments:sync` runs push first, then pulls the latest KV state back into `.local/comments.json`.

Feedback setup details are in [feedback-setup.md](feedback-setup.md).

## Cloudflare Worker

The site can be deployed through Wrangler as a Cloudflare Worker with static assets bound from `build/`:

```bash
npm run worker:build
npm run preview:worker
npm run deploy
```

`worker:build` generates the static site and a small asset manifest for the Worker.
Run `preview:worker` or `deploy` directly: the custom build in [wrangler.jsonc](../wrangler.jsonc) runs `worker:build` and checks local links for both commands and for branch version uploads.
`preview:worker` runs the production-style Worker locally without the Markdown editor. `deploy` publishes [worker/index.ts](../worker/index.ts).

To review a pull request online, open its **Workers Builds** check and find the Worker Version ID.
When Version URLs are enabled, the first eight characters identify the uploaded version at `https://<first-eight>-scalability-book.survivejs.workers.dev`.
Append the page path you want to test.
This version uses the Worker's configured bindings, including shared feedback storage.
Use the local test server for checks that write synthetic records.

If the upload succeeds but both the version URL and branch alias return HTTP 404, check **Workers & Pages → scalability-book → Settings → Domains & Routes → Version URLs** in Cloudflare.
A pull request build uploads a version and leaves the Worker's routing settings in place.
When Version URLs are disabled, use `npm run dev` to review the change locally and download a starter whose book links point to that server. [Cloudflare Version URLs](https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/)

Workers Builds logs `[build]` stage times in milliseconds.
Use `BUILD_TIMINGS=1 npm run worker:build` to see them locally.
The site total measures elapsed time from Node startup through site generation, including module imports.
Earlier builds started this timer after imports and concept layout, so compare elapsed time from the `node scripts/build-site.ts` command when looking at older logs.
Dependency installation, Worker manifest generation and deployment are separate.
Exporter times overlap other stages.
The waiting times measure how long site assembly actually paused for each export.
One Node worker routes the whole-book concept map while the main thread loads chapters, compiles assets and renders readings.
Only the complete map export and the concept explorer wait for this shared layout.
Concept visuals run alongside source loading and page rendering, with up to four conversions in flight.
Each ScholarMark numbering helper parses the full document.
The site uses ScholarMark’s default table and figure numbering on unnumbered pages and requests chapter prefixes only for block types that may be present.
Unnumbered pages with labels still override heading numbers so references use the heading title alone.
On shallow checkouts, `Git history fetch` can overlap setup and asset compilation.
`waiting for chapters` measures any remaining delay for chapter text and Git dates after compilation.
These overlapping times are not additive.

Open Graph PNGs begin rendering as each page supplies its preview card.
The timing log reports the final wait and the number reused.
Local builds keep one entry per route under `.local/open-graph/`.
The rendered SVG, Sharp versions, platform, PNG options and image bytes are checked before reuse.
Remove that directory after changing system fonts or to measure a cold build.
Production Workers Builds can restore cards from R2; other CI builds render them from source.

### Export build cache

Workers Builds on `main` uses the private `scalability-book-build-cache` R2 bucket through the Cloudflare API.
The deploy command needs `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` with R2 object read/write access, and a random `STUDY_CACHE_SIGNING_KEY` secret set only on the production build trigger.
Keep the signing key separate from preview builds and Worker runtime settings.
Local builds, branch previews and GitHub Actions export from source.

Look for cache hits, misses and writes in the build log.
All keys cover Node version, platform and architecture.
The study and slide keys also cover `scripts/lib/study-build.ts`.

- `study/`: hashes `study/pilot/` and `study/exporter.json`.
  Keep all course inputs under `study/pilot/`.
- `slides/`: hashes `slides/` (including the pin and images), the handout and index renderers, text helpers and diary lecture layout.
  The build always applies the current site layout to the index, assembles the course CSS and copies the reviewed PDFs.
- `layout/`: hashes the concept and relationship registries, presentation groups, routing and layout code, and npm lockfile.
- `markdown/`: hashes the renderer, text helpers, cache code and lockfile.
  Within the snapshot each render depends on source, numbering, bibliography and resolved imports (including exercises).
  The site always applies current navigation, diagrams and concept links and rebuilds search.
- `cards/` and `figures/`: cache Open Graph and diagram PNGs separately by rendered SVG, rasterization density, Sharp versions, PNG options and `BUILD_FONT_REVISION` (default `1`).
  Changes to the npm lockfile or the corresponding rendering and cache modules invalidate the snapshot.
  Change that build variable when the build environment's fonts change.

For these last three snapshots, a cache hit means the archive was available.
Check the `reused` and `computed` counts for individual results.
Only changed snapshots are uploaded, and each retains just the entries used in that build.
The [adapter](../scripts/lib/export-cache.ts) limits each signed archive to 8 MiB compressed and 32 MiB expanded.
Oversized archives are skipped.

Update the fingerprint when adding an external dependency, and bump the format version for incompatible archive changes.
Remove `<prefix>/<key>` from the bucket to force a fresh export, or unset the signing key to disable all remote reuse.
Rotating the key rejects old signatures.
Unused objects are disposable.
