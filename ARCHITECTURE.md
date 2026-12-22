# Architecture

This file describes the current system and its cross-cutting boundaries.
The [ADR index](docs/adrs/README.md) distinguishes this baseline from accepted changes awaiting implementation.

## Runtime and composition

The repository combines a course book, interactive learning material, reader feedback, and a course submission and assessment workspace.
It uses npm and the Node version range in [package.json](package.json).

| Surface                      | Entry point                                                                                                                                      | Responsibility                                                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Static website               | [scripts/build-site.ts](scripts/build-site.ts), [site.config.jsonc](site.config.jsonc)                                                           | Render selected book chapters, appendices, case studies, course briefs, and interactive assets into `build/`.           |
| Local development            | [scripts/dev-site.ts](scripts/dev-site.ts)                                                                                                       | Serve and rebuild local output, expose local editing, and adapt local persistence to the application APIs.              |
| Deployed application         | [worker/index.ts](worker/index.ts), [wrangler.jsonc](wrangler.jsonc)                                                                             | Serve static assets and authenticated APIs on Cloudflare Workers.                                                       |
| Course domain                | [shared/course.ts](shared/course.ts), [worker/courses.ts](worker/courses.ts), [worker/course-administration.ts](worker/course-administration.ts) | Define course records and rubric calculations; enforce authorization, submission windows, revisions, and assessments.   |
| Course persistence           | [worker/course-store.ts](worker/course-store.ts), [scripts/lib/local-courses.ts](scripts/lib/local-courses.ts)                                   | Provide record/history and file storage with production and local adapters.                                             |
| Course interface             | [site/scripts/course.ts](site/scripts/course.ts)                                                                                                 | Serve book-hosted runs through instructor-issued student links and the staff interface at `/admin/courses/`.            |
| Formative exercises          | [shared/exercises.ts](shared/exercises.ts), [exercise UI](site/scripts/exercises.ts)                                                             | Check versioned questions and copy selected work to the student’s diary.                                                |
| Concepts and agent resources | [scripts/lib/concept-export.ts](scripts/lib/concept-export.ts), [shared/explorations.ts](shared/explorations.ts)                                 | Publish authored concept connections, visuals, and optional activity resources for readers and external agents.         |
| Public learning MCP          | [worker/public-mcp.ts](worker/public-mcp.ts), [shared/book-retrieval.ts](shared/book-retrieval.ts)                                               | Serve stateless public retrieval at `/mcp` through the Worker and local server, independently of private learner state. |
| Private feedback MCP         | [worker/feedback-mcp.ts](worker/feedback-mcp.ts), [worker/index.ts](worker/index.ts)                                                             | Serve editorial feedback and optional issue resolution through an owner credential backed by `COMMENTS_KV`.             |
| Self-study export            | [scripts/lib/study-build.ts](scripts/lib/study-build.ts), [study/](study/README.md)                                                              | Build pinned public learning bundles without hosting the authoring service.                                             |
| Portable editions            | [scripts/build-pdf.ts](scripts/build-pdf.ts), [scripts/build-lecture-pdfs.ts](scripts/build-lecture-pdfs.ts)                                     | Generate reading and lecture PDFs from versioned content.                                                               |

Course preparation tooling is separate from the website application and course records.
From `2026-12-v21`, teams own their specifications, portable acceptance checks and benchmark under the [project procedures](specifications/project_procedures.md#measure-the-application).
[The legacy benchmark CLI](course-tools/benchmark/cli.mjs) remains available for pinned editions and staff use; [the tooling guide](docs/course-tooling.md) owns that contract and validation.
The generic tool does not import the private reference, whose standalone source, SQLite state, adapter, frozen archives and withheld probes stay under ignored `.local/course-preparation/`.
The site download builder packages only `course-tools/benchmark/`; reference source never enters the public build or download inputs.

The [course project starter](course-tools/project-starter/README.md) provides the required reporting structure for new runs.
It contains shared student specifications and decision history, a first-session walkthrough and three independent application stubs that teams may replace.
Each phase's `server.mjs` is its own loopback HTTP entry point and owns no domain state; no phase imports runtime code, configuration or tests from another.
The shared documents carry behavioral intent and reasoning, while each phase owns its implementation, architecture and evidence.
[project-starter-download.ts](scripts/lib/project-starter-download.ts) packages an explicit file allowlist and a generated source/contract provenance manifest at `/downloads/project/project-starter.zip`.
Inside the starter, [submission.mjs](course-tools/project-starter/submission.mjs) optionally reads a team’s local Git commit, checks the selected phase and shared records, and prepares a verified ZIP and review files under ignored `submissions/`. It has no application runtime or course service dependency.
Each run’s requirement edition defines what teams submit.
The starter’s smoke checks exercise the supplied application stubs.

The [local practice workspace](labs/README.md) shares installation and command dispatch across four independent teaching exercises, separately from the private course reference.
[labs/workspace.mjs](labs/workspace.mjs) selects one exercise; [scripts/lib/lab-downloads.ts](scripts/lib/lab-downloads.ts) allowlists the root files and exercise directories for the primary workspace ZIP.
The root owns no domain state or global feature gate; each exercise owns its specification, gap, fixtures and evidence.
In [the CSV starter](labs/csv-export/README.md), the browser owns filtering and visible rows, `export.mjs` owns the one missing pure serialization function, and the loopback server serves only the fixed fixture assets.
Supplied Node and browser checks own literal contract expectations and actual download inspection; generated evidence stays in ignored `test-results/` and is excluded from lab archives.
The website publishes the source ZIP and links, without executing a student model or depending on the lab server at runtime.
The [retry starter](labs/persisted-retry/README.md) separates receiver and worker SQLite files; the missing receiver operation owns atomic effect-and-receipt recording while the supplied worker/harness owns attempts, interruption and restart.
The [HTTP starter](labs/http-cache/README.md) separates a missing pure response-policy function, a loopback origin with volatile synthetic versions/request logs, and an ordinary browser fetch UI.
Its direct HTTP checks verify response behavior; isolated browser checks verify actual cache reuse and the distinction between network 304 and the browser-visible stored body.
These fixtures do not import production course state, share an application runtime with the Worker or expose a model execution service.

Browser code lives in typed modules under `site/scripts/`; templates and styles live under `site/`.
The concept graph's authored registries remain separate from [editorial subcategories and presentation roles](shared/concept-presentation.ts).
[The build-only layout adapter](scripts/lib/concept-layout.ts) places equally sized topic regions in an aligned grid, with regular concept rows inside named subcategories and dimensions derived from their membership.
[The routing adapter](scripts/lib/concept-routing.ts) uses pinned libavoid WebAssembly only during the build to route authored connections around concept boxes and topic/subcategory headings, preserving proposition endpoints and direction.
[The camera](site/scripts/concept-viewport.ts) owns pan/zoom state; [semantic zoom](site/scripts/concept-semantic-zoom.ts) owns counted group summaries, subcategory entry and detail presentation, while [concepts.ts](site/scripts/concepts.ts) retains filters, shareable subcategory selection, reading navigation and reference panes.
[Topic connection counts](site/scripts/concept-topic-connections.ts) open the matching entries in the map’s existing relationship list.
[Whole-book label placement](shared/concept-route-labels.ts) uses the routed line segments and reserves space for cards and headings in both the explorer and the static export.
These presentation owners do not change the public graph schema or require a browser layout engine.
[The explicit browser floors](package.json) drive every site-owned JavaScript transform through [browser-targets.ts](scripts/lib/browser-targets.ts), including lazy vendor bundles.
CSS is inlined without compatibility transformation; the browser baseline covers its required features as well as JavaScript and DOM APIs.
[The development guide](docs/development.md#browser-support) owns supported versions and verification limits; the separately pinned study exporter owns its generated assets.
Production builds can restore self-study output, lecture handouts, concept layout, Markdown renders and PNGs independently from a [signed R2 build cache](scripts/lib/export-cache.ts).
[ADR-080](docs/adrs/implemented/ADR-080-cache-self-study-exports.md) records the trust boundary and fallback; [ADR-081](docs/adrs/implemented/ADR-081-cache-site-transforms.md) explains the per-input reuse and snapshot storage.
[The published-link checker](scripts/check-links.ts) reads the candidate static build through [its inspection and HTTP-check module](scripts/lib/link-check.ts), independently of runtime application state.
Local targets and fragments are checked during validation and deployment; external missing-page checks run through [CI](.github/workflows/links.yml), with generated reports kept in `.local/`.
See [the development guide](docs/development.md#published-link-checks) for failure criteria and inconclusive external responses.
The optional local learning companion exposes the legacy notebook and private study-activity API independently of course storage and model providers.
[learning-cli.ts](scripts/lib/learning-cli.ts) owns setup, authentication entry, startup and local diagnostics for both the repository command and the built [npm package](packages/learning-companion/package.json).
Its terminal-only `project` entry delegates to [learning-project.ts](scripts/lib/learning-project.ts) for course phase selection, credential reuse, profile preparation and interactive coding-agent launch.
[learning-project-config.ts](scripts/lib/learning-project-config.ts) owns the bundled phase configurations, prompts, checker and strict validation of Codex-appended project trust records.
[learning-project-codex.ts](scripts/lib/learning-project-codex.ts) owns credential-free version probing and selection: prefer the first executable `codex` on `PATH` when it reports a stable version at least 0.154.0, otherwise use the private pinned 0.154.0 fallback; `--managed-codex` explicitly selects that fallback.
[learning-project-process.ts](scripts/lib/learning-project-process.ts) owns private pinned Codex installation and child-process lifecycle; selection never updates a global installation.
[learning-project-preflight.ts](scripts/lib/learning-project-preflight.ts) owns disposable checks, worker-session attribution and receipt caching; [learning-project-boundary.ts](scripts/lib/learning-project-boundary.ts) rejects project-local Codex configuration in the pinned CLI's applicable project range while preserving `AGENTS.md` discovery.
Conflicting configuration remains untouched for review or manual harness use; the managed course fields cannot be replaced by appended settings.
These project owners depend on shared credential/storage primitives, while the notebook, browser tool broker and teaching-provider adapters remain independent of project execution.
Project state has its own lease in the sibling `<companion-directory>-projects`: `tools/` holds the managed CLI, `harness-probe/` isolates version-probe state, `profiles/` holds versioned phase profiles and session traces, and `checks/` retains individual check inputs, events and summaries.
Installed CLI profiles append `-installed-<version>` to the phase profile name, keeping their state separate from the pinned fallback.
The exact configuration/harness/runtime/fixture identity bounds each successful preflight receipt, including the actual executable source, path and version.
Version eligibility alone does not establish compatibility: the selected harness must pass the phase preflight, and failures retain their evidence and stop launch without automatic model retries through another harness.
New project keys use the project credential identity in the OS store; an existing book Aalto key may be read without changing book settings.
The launcher ships in companion 0.4.0 and introduces no browser machine-execution API; [ADR-063](docs/adrs/implemented/ADR-063-launch-course-coding-agents-from-the-companion.md) records that boundary.
[learning-storage.ts](scripts/lib/learning-storage.ts) owns stable per-user directories, directory leases and explicit copy migration; [learning-database.ts](scripts/lib/learning-database.ts) validates schemas read-only and backs up atomic upgrades.
[learning-connection.ts](shared/learning-connection.ts) distinguishes package, browser protocol, storage/archive and compatible-provider versions.
Package assembly bundles existing state/provider owners and authored resource registries; the runtime has no website-build or provider-SDK dependency.
The maintainer entry [release-learning-companion.ts](scripts/release-learning-companion.ts) composes [learning-release.ts](scripts/lib/learning-release.ts), existing artifact checks, GitHub Actions and npm; student runtime modules never depend on release tooling.
The [version preparation owner](scripts/lib/learning-release-prepare.ts) edits and commits only the explicit package/shared/README version changes before a normal push; it rejects unrelated working-tree changes.
The release owner binds a clean pushed revision, tested tarball integrity and exact source/published workflow runs in an ignored local receipt under `.local/companion-release/`, preserving the tested artifact across retries.
The pinned `@napi-rs/keyring` runtime dependency provides native OS credential storage, loaded only for saved API credentials.
[Its shared contract](shared/learning-workspace.ts), [SQLite owner](scripts/lib/learning-notebook.ts) and [HTTP boundary](scripts/lib/learning-companion-http.ts) separate learning records, local persistence and origin-gated browser sessions.
The HTTP boundary binds to loopback, accepts session bootstrap only from an exact configured website origin and issues an origin-bound token for private API routes.
The CLI trusts only `https://scalableweb.dev` by default; local development requires explicit `--origin`.
[ADR-037](docs/adrs/implemented/ADR-037-connect-to-the-local-companion-without-pairing-codes.md) records that website trust boundary and the removal of manual pairing.
The [course diary guide](docs/course-diary.md) and [starter vault](docs/diary-pilot/) are the entry point for student writing.
The numbered phase folders sort in teaching order.
Each contains a phase overview and three Markdown notes named by lecture number and topic.
Obsidian creates `Attachments/` in the phase folder when the student first pastes an attachment into a lecture note.
Each lecture note links to its [lecture materials](slides/README.md) and [self-study module](study/README.md).
The [core Obsidian template](docs/diary-pilot/Templates/Exercise%20note.md) lets students keep a question in its own Markdown file.
The [Base](docs/diary-pilot/My%20exercise%20notes.base) lists tagged exercise notes with their folder, date and finding.
The numbered URLs under `/slides/` stay stable for existing vaults.
Lectures 4 and 7 open instructions for the Zoom team presentations.
The other lectures open the student edition of the versioned slide deck.
For every lecture, including the three Zoom session guides, the [pinned Lecture Studio renderer](slides/exporter.json) owns the live deck format, public handout and fixed-canvas PDF. [ADR-079](docs/adrs/implemented/ADR-079-use-lecture-studio-for-every-session.md)
The book build adds navigation and publishes the reviewed PDFs; the teaching vault consumes copies of the repository decks. [ADR-076](docs/adrs/implemented/ADR-076-render-lecture-one-with-lecture-studio.md)
The site build [packages the vault and a plugin-only update](scripts/lib/course-diary-download.ts) with the same bundled [desktop Obsidian plugin](packages/obsidian-course-diary/).
The student's files own diary entries and private portfolio drafts.
The plugin uses the active note and selected excerpt to identify the reading for discussion and the lecture for portfolio preparation.
Its commands call Obsidian's editor, vault and workspace APIs.
The book’s [highlight toolbar](site/scripts/learning-highlight.ts) offers **Copy highlight**, which copies a Markdown quote and its public source link for the reader to paste into an open note.
In desktop Obsidian the plugin reads those quotes from Markdown notes in the current vault and matches them against the cited passages in book Web viewers.
The Web viewer paints matching text ranges.
The vault owns the saved quotes, and the plugin sends neither note text nor filenames to the book service.
The plugin’s **Discuss with the course TA** command previews the selected question and public reading.
It opens the reading in the default browser with `diaryTA=1` for the built-in OpenAI host or `diaryTA=standalone` for the separate companion.
Students use Chrome for the connection and choose when to send.
The student’s selection stays out of the URL.
For class discussion, the plugin can supply two opaque identifiers for a saved selection in the URL fragment.
The book consumes them in the tab and waits for the student to reveal the discussion.
Existing course enrollment and audience checks still apply.
The book owns exercise checking, interactive demos and TA presentation.
The local companion owns agent conversations, connection settings and prior Notebook records.
The desktop plugin can host the same conversation and HTTP handlers for a discussion-only OpenAI session, using Obsidian’s secret storage and a separate history directory for each vault and book origin. [ADR-067](docs/adrs/implemented/ADR-067-use-the-diary-plugin-for-course-discussion.md)
Those histories live under `scalableweb-obsidian` beside the standalone companion's data directory, so migrating a standalone installation only copies its own records.
MyCourses holds submissions for Aalto spring 2027. Book-hosted runs keep their records in the course workspace.
The [recovery page](docs/learning-companion-setup.md#keep-your-work-portable) reads the local companion to download a complete JSON archive or all current entries in Markdown.
[The assistant panel](site/scripts/learning-pane.ts) owns discussion, peer inquiry and connection settings. [Reply rendering](site/scripts/learning-reply.ts) restricts assistant Markdown, and [browser evidence](site/scripts/learning-evidence.ts) keeps observations with the associated turn.
[The selected exchange preview](site/scripts/learning-note-preview.ts) retains one editable question and reply in the tab.
Normal reading flows export selected material to Markdown.
[learning-conversations.ts](scripts/lib/learning-conversations.ts) owns private conversation persistence and selected-context requests, while [learning-provider.ts](scripts/lib/learning-provider.ts) owns the provider port and three bounded tool schemas.
[learning-codex.ts](scripts/lib/learning-codex.ts) adapts the local Codex app-server through a dedicated profile, with browser or stdin API-key authentication owned by [learning-codex-login.ts](scripts/lib/learning-codex-login.ts) and stored through Codex's OS keyring mode.
[learning-local.ts](scripts/lib/learning-local.ts) adapts a student-operated loopback OpenAI-compatible model server; [learning-api.ts](scripts/lib/learning-api.ts) adapts the documented HTTPS Chat Completions interfaces of OpenAI, Anthropic, Gemini, OpenRouter and explicitly configured compatible services.
[learning-chat.ts](scripts/lib/learning-chat.ts) shares bounded context, replay, cancellation and validated tools across both direct transports, while each adapter owns its request dialect and endpoint checks.
[learning-api-model.ts](scripts/lib/learning-api-model.ts) owns API diagnostics and safe transport errors; [learning-api-credentials.ts](scripts/lib/learning-api-credentials.ts) owns endpoint-bound OS keychain entries, a stable nonsecret credential identity and explicit environment references.
[learning-keychain.ts](scripts/lib/learning-keychain.ts) owns lazy native access and requires a persistent Secret Service store on Linux; unavailable or denied storage never falls back to a file.
The terminal setup owners [learning-setup.ts](scripts/lib/learning-setup.ts) and [learning-api-setup.ts](scripts/lib/learning-api-setup.ts) keep credentials out of browser flows, settings, reports and notebook archives.
Setup retains trusted website origins and port in the existing settings owner; no model generation follows from setup or connection.
[learning-provider-context.ts](scripts/lib/learning-provider-context.ts) builds selected turn context, with relevant authored navigation for local models.
[learning-local-model.ts](scripts/lib/learning-local-model.ts) owns endpoint validation and read-only model diagnostics, while [learning-local-history.ts](scripts/lib/learning-local-history.ts) retains exact private context/message snapshots in schema-1 `local-provider.sqlite`.
The shared [chat history owner](scripts/lib/learning-chat-history.ts) retains separate local and API schema-1 databases and thread namespaces.
Both transcript stores and nonsecret `credential-identity.json` belong to the companion directory lease and directory migration/backup, independently of portable notebook archives.
Directory migration recursively excludes externally created Codex `auth.json` files, preserving profile threads without copying those secrets.
API keychain identity survives a same-machine directory move; another computer requires login, and Codex's path-bound keyring identity requires login after relocating its profile.
Local sessions bind to endpoint/model/tool mode; context budgeting omits whole completed turns visibly, preserves current selections and rejects oversized current/tool context.
Discussion-only is the local default; an explicit native-tool mode uses the same browser broker and approval boundary, with no automatic model downloads, Codex sign-in or model-server browser connection.
The shared [agent contract](shared/learning-agent.ts) owns the provider-independent teaching policy, role, manner, policy identity/version and student-selected help needs.
Adapters advertise the policy they actually apply; conversations retain that policy and provider version on each new student/reply exchange, alongside requested help and supplied-note identities.
Earlier turns remain unversioned or keep their original metadata when resumed; no inferred learner profile or notebook migration follows from a policy change.
The browser presents an automated study role and reply metadata, while runtime access and demo approvals remain enforced outside the prompt.
[learning-demos.ts](site/scripts/learning-demos.ts) exposes actual rendered controls and observations; proposed agent changes require student review in [learning-agent-ui.ts](site/scripts/learning-agent-ui.ts).
[learning-context.ts](site/scripts/learning-context.ts) derives chapter/page links, authored concept membership and explicitly selected passage context, with selection captured by the lightweight [learning-selection.ts](site/scripts/learning-selection.ts).
[learning-session.ts](site/scripts/learning-session.ts) retains the assistant panel, current section, unfinished question, source and conversation across navigation in the same tab.
[demo-result.ts](site/scripts/demo-result.ts) captures a demo’s current controls, assumptions and displayed output on request.
The book can copy that snapshot with its source into a note or open it in an editable TA draft.
The [agent contracts](shared/reading-investigation.ts) still validate recorded activity turns in the standalone companion.
[learning-practice.ts](site/scripts/learning-practice.ts) presents optional independent cases from [learning-activities.ts](shared/learning-activities.ts), snapshots their versions into portable sources and links separately saved attempts/reflections.
[course-inquiry.ts](shared/course-inquiry.ts) owns peer audiences and historical access, and [the inquiry handler](worker/course-inquiry.ts) enforces them through the existing course API in both local development and the Worker.
[learning-peers.ts](site/scripts/learning-peers.ts) reveals peer work after a private initial attempt and supports selected shared contributions, individual reflection and separately consented editorial offers.
[learning-inquiry.ts](shared/learning-inquiry.ts) owns optional reasoning/responsibility prompts and selected-contribution copies; peer summaries use the existing course contribution contract, while individual cases/reflections stay in the local notebook.
[The workspace guide](docs/learning-workspace.md) owns these contracts and their deployment/evaluation limits.
The static build owns [the compiled asset URL registry](scripts/lib/site-assets.ts): production HTML and lazy loaders reference content-fingerprinted CSS/JS, while editable previews use stable filenames.
The Worker owns browser cache policy, keeping fingerprinted CSS/JS immutable and revalidating HTML and stable CSS/JS; [the development guide](docs/development.md#asset-urls-and-caching) describes compatibility copies and deployment limits.
`site/scripts/course-administration.ts` owns the focused staff forms, while `site/scripts/course.ts` coordinates navigation, requests and student/review workflows.
`worker/course-administration.ts` validates configuration updates against the latest course snapshot; `worker/courses.ts` authorizes and persists them.
Staff-only fingerprints expose the fields owned by each form, while the store's whole-record compare-and-swap remains the final concurrency boundary.
Runtime adapters depend on shared domain contracts, while shared domain calculations remain independent of browser rendering and storage providers.
New course capabilities should preserve this direction and use the same domain rules locally and in the Worker.

Course sign-in enters through `/api/course-auth/` in both adapters.
The shared [website account contract](shared/site-account.ts) projects verified GitHub and course sessions through `/api/account/status` in both adapters.
[account.ts](site/scripts/account.ts) owns the **Account & settings** dialog behavior and in-place email-link requests.
[account-client.ts](site/scripts/account-client.ts) owns its status requests and tab-scoped course preference.
The [shared layout](site/layouts/BaseLayout.html) renders the theme picker in the dialog, and [theme.ts](site/scripts/theme.ts) applies the browser’s preference independently of account status.
The account projection does not link identities or grant course permissions.
The [formative checker](shared/exercises.ts) runs in the book.
Students can use [Copy exercise template](site/scripts/exercise-template.ts) to paste the blank question into a lecture note and record their own answer and finding there.
Exercise state has no website account owner.
The account view checks only an already-connected companion's status and does not read notes or start a provider.
[exercise-discussion.ts](shared/exercise-discussion.ts) builds the selected attempt/checker handoff, while [learning-actions.ts](site/scripts/learning-actions.ts) and the lazy loader deliver explicit navigation or discussion drafts to the workspace.
Neither action sends a model message or creates a notebook record.
`worker/course-auth.ts` owns token/session and mail-delivery rules; `worker/course-auth-store.ts` shares atomic SQL through the D1 and local SQLite ports.
`shared/course-roster.ts` owns CSV parsing and mapping, while the administration domain validates identities and merges enrollment into the current course snapshot.
`site/scripts/course-signin.ts` renders the email request and explicit link-confirmation flow.
Email requests can carry a bounded internal return destination; the mail link retains it and the browser validates it again after verification.
Peer inquiry displays the sharing account/audience and retains identity-scoped unsent contributions in bounded tab storage, independently of notebook and course persistence.
`worker/course-mail.ts` adapts login messages to Cloudflare Email Sending with a server-configured sender; the Worker selects it only when its binding, valid `COURSE_EMAIL_FROM` secret and explicit enablement variable are present.
`worker/course-forwarding.ts` owns incoming mail, invoked by the Worker's `email()` entry point through an exact Email Routing rule.
It accepts only the configured course inbox and forwards the original message to the verified `COURSE_EMAIL_FORWARD_TO` destination; neither address nor message content is published, stored or logged by the application.

Group formation enters through `/api/courses/:course/formation/:phase`, student preference/proposal/confirmation routes and the existing staff Groups save.
`shared/course-formation.ts` owns types and public projection; `worker/course-formation.ts` owns validation and consent changes; `site/scripts/course-formation.ts` renders the staff/student flow.
Phase formation state lives in the course snapshot, with history and atomic course revision checks.
Staff Groups fingerprints cover allocation and formation responses; student actions also check their own preference/proposal revision.
Working agreements are separate ungraded records, private to their group and staff.

From `2026-12-v14`, `site/scripts/course-final.ts` renders the confidential Compare assessment and instructor boundary review.
`worker/courses.ts` stores `final-assessment` and `calibration` separately from scored portfolios, checks the review roster and binds decisions to the relevant revisions.
`shared/course.ts` defines the eligible grade options and confirmation rules used by staff, released results and CSV export.

From `2026-12-v20`, staff can allocate pairs without a size exception and reuse one student’s initial solo approval across phases.
The run’s requirement edition governs these rules.
Allocations and independent reviews remain phase-specific.
`shared/course-solo.ts` owns route detection, equivalent assessment criteria, review records and grading freshness; `worker/course-solo.ts` validates reference assignments and independent review evidence.
The staff-only solo-review API persists versioned records through the existing store/history.
Outgoing peer reviews use the existing `audit` API and record type.
`site/scripts/course-solo.ts` renders review and reference forms.
The pinned requirements determine whether a legacy reference prompt is required.
Submission, portfolio and grade flows remain shared.
Review corrections invalidate affected assessments, and old runs retain their published editions.
See [the operating guide](docs/course-system.md#solo-route-across-all-three-phases) for allocation, privacy and assessment boundaries.

Enrollment arrangements enter through staff-only `/api/courses/:course/enrollment` and the Students/review-queue interface.
`shared/course-enrollment.ts` owns active-student/group projections and pending catch-up/withdrawal tasks; `worker/course-enrollment.ts` records arrivals, departures, private review notes and reinstatement; `site/scripts/course-enrollment.ts` renders the workflow.
Enrollment metadata lives on the student's stable course identity in the course snapshot, guarded by the Students fingerprint and final whole-record revision check.
Students receive only their own plan and dates/status, with staff reasons and withdrawal-review notes removed.
Withdrawal preserves frozen membership, records, files and assessments; the affected student retains read-only access.
Active projections govern new allocation, assessment and release; withdrawn students receive a blank final grade and marked export row.
Reinstatement restores ordinary requirements without rewriting evidence or granting waivers.

Submission checklists enter through the shared course submission API and `site/scripts/course-evidence.ts`.
`shared/course-requirements.ts` owns versioned evidence-index entries; each run pins an edition, and `requirements/` retains the corresponding owner documents and digests.
`scripts/lib/course-requirements.ts` rejects source/checklist drift and the site build publishes archived readable briefs and downloads.
`worker/course-submission.ts` validates indexed/missing evidence, technical attachments and earlier A/B references.
Final evidence lives on new submission revisions; frozen source/setup/initial evidence/checklist/membership remain unchanged.
Private draft redaction and file authorization stay in `worker/courses.ts`; submitted final evidence changes assessment freshness using the existing revision boundary.

Each run’s pinned rubric determines how `shared/course.ts` counts individual evidence for results and exports.
For new runs the count comes from distinct lecture entries in the submitted phase portfolios; the point scores continue to determine the numerical grade.
The gradebook stores approved course-wide diary arrangements in the course snapshot.
Earlier rubrics retain their per-phase adjustments. [ADR-068](docs/adrs/implemented/ADR-068-count-lecture-diary-entries-across-the-course.md)
The [submission decision](docs/adrs/implemented/ADR-005-submit-reproducible-source-with-phase-checklists.md) records this extension and its verification.

Teacher rehearsal enters through instructor-only `/api/simulation/` and the shared course interface's simulation context.
`worker/course-simulation.ts` separates the verified controller from the selected mock student and invokes the existing course/auth handlers.
`worker/course-simulation-store.ts` scopes records, files, login credentials, quotas and mock mail by instructor and reset generation; `shared/course-simulation.ts` owns the browser/control state contract.
Simulation state is a revision-checked record in dedicated storage, including its clock and selected role; requests retain their generation and cannot fall through to live adapters.
`worker/course-simulation-environment.ts` checks positive D1/R2 environment markers and rejects aliases to live resources; `scripts/lib/local-course-simulation.ts` provides a separate local directory with read-only initialization checks.
`site/scripts/course-simulation.ts` owns teacher controls, persistent indication and request/download context; ordinary forms and grade calculations remain shared.
Reset selects a new namespace and clears its login without deleting backing resources; old synthetic generations remain inaccessible through the course API.
`worker/course-simulation-fixtures.ts` owns versioned synthetic source/evidence; `worker/course-simulation-seed.ts` constructs presets through the shared handlers and replays their validated records/history in resumable batches.
Control state retains preparation progress, while the staged generation stays inaccessible until complete.
A [complete browser walkthrough](tests/e2e/course-simulation-walkthrough.spec.ts) verifies creation, consent/allocation, all three submission/audit/portfolio phases, assessment, release and marked export through the shared interface.
Versioned grading-review presets also exercise retained work through withdrawal, private teacher review and read-only student access with no final grade, as recorded in [ADR-007](docs/adrs/implemented/ADR-007-provide-an-isolated-teacher-simulation.md).

## State and access

The public MCP server reads the deployment's graph, rendered prose index and activity Markdown through a restricted public-asset reader.
Reader search at `/search/` uses [a separate build-time Pagefind index](scripts/lib/reader-search.ts) of the published passages and authored concepts.
The primary navigation opens the same search inline in a native dialog, with `/search/` as the link fallback.
The [search page](site/layouts/search.html) and its assets use static delivery; the [browser](site/scripts/search.ts) ranks results locally.
`scripts/lib/book-passages.ts` extracts prose from published renderings into `/concepts/passages.json`; drafts, author notes, interactive UI and worked exercise answers are excluded.
`shared/book-retrieval.ts` owns lookup and search; `worker/public-mcp.ts` adapts them to the official MCP SDK without importing companion, account or course persistence.
The local server supplies files from its current build and the Worker supplies its `ASSETS` binding; domain behavior is shared.
There is no MCP conversation/session database or model invocation.
[The resource contract](docs/agent-learning-resources.md#public-mcp-server) owns the tools and limits; [the published setup guide](docs/external-agent-setup.md) owns connection instructions.

The private feedback MCP at `/api/admin/feedback/mcp` checks the dedicated credential and current feedback-admin allowlist before opening the MCP transport.
It reuses the Worker's feedback readers and returns an explicit projection of comment and reply fields.
The MCP and dashboard write resolutions to per-issue keys in `COMMENTS_KV`, and local synchronization uses the same resolution format.
[Feedback setup](docs/feedback-setup.md#private-feedback-mcp) defines access, tools, and provisioning.

| Data                                        | Local storage                                     | Production storage                                       |
| ------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------- |
| Course records and revision history         | `.local/course.sqlite`                            | Dedicated `COURSE_DB` D1 binding                         |
| Course source archives and attachments      | `.local/course-files/`                            | Private `COURSE_FILES` R2 binding                        |
| Teacher simulation and revision history     | `.local/course-simulation/course.sqlite`          | `COURSE_SIMULATION_DB` (D1) when provisioned             |
| Simulation archives and attachments         | `.local/course-simulation/course-files/`          | `COURSE_SIMULATION_FILES` (R2) when provisioned          |
| Reader feedback                             | `.local/comments.json`                            | `COMMENTS_KV`                                            |
| New chapter exercise notes                  | Markdown in the student’s phase folder            | Student-managed files                                    |
| Private learning diary and portfolio drafts | Markdown in the student’s vault                   | Student-managed files                                    |
| Legacy Notebook and private study records   | `notebook.sqlite` in the companion data directory | Student's local companion; never Worker storage          |
| Private agent conversations                 | `conversations.sqlite` in that directory          | Student's local companion; excluded from notebook export |
| Shared learning inquiries and offers        | Course record/history store                       | Existing `COURSE_DB`; source-scoped paginated reads      |

The [backup runbook](docs/backups.md) covers the course database and its referenced attachments, production feedback, the historical exercise store, the book source, and the owner's default local project data.
Snapshots are verified locally and copied to a private EU R2 bucket with a checksum manifest.

The production Worker binds the dedicated EU course D1 database and private EU R2 attachment bucket in `wrangler.jsonc`.
The book can run without course storage.
Inquiry records use the existing course identity and allocation authority, with record revision checks and an atomic course revision guard.
The ordinary course response excludes inquiry records; their dedicated API owns audience projection and initial-work gating.
The notebook and provider credentials never enter course persistence.
The packaged companion defaults to `~/Library/Application Support/scalableweb-companion/` on macOS and an absolute `$XDG_DATA_HOME/scalableweb-companion/` or `~/.local/share/scalableweb-companion/` on Linux.
The repository entry retains `.local/learning-companion/`; an explicit `--directory` takes precedence.
An optional dedicated `codex/` profile is separate from both databases and portable notebook archives.
Removing a package does not remove these records; [student setup and recovery](docs/learning-companion-setup.md) owns migration and rollback instructions.
See [course-system.md](docs/course-system.md) and [chapter-exercises.md](docs/chapter-exercises.md) for configuration and state details.

Staff authentication uses GitHub OAuth with a verified numeric GitHub identity.
The course domain also supports institutional roster identities and course-scoped email sessions.
Auth tokens, sessions, rate counters and access activity use dedicated tables in the course database, outside submission records and grade history.
Local development and teacher simulation use explicit mock mail; production uses a gated native Cloudflare binding.
Domain setup, incoming forwarding and instructor-controlled live sign-in delivery were verified in [ADR-006](docs/adrs/implemented/ADR-006-use-cloudflare-for-course-email.md).
Production sends sign-in links for active enrollments using the configured course sender.
Existing GitHub-keyed student records retain their keys during migration to preserve historical ownership.
Course staff permissions are separate from reader-feedback moderation permissions.
Development-only local identities and explicitly enabled browser-test headers are not deployed authentication methods.

Course authorization belongs in the API, including every file download.
Reviewers and classmates receive access to technical submissions at separate deadlines; individual portfolios and grades remain private.
Frozen records, membership snapshots, optimistic revision checks, and assessment freshness preserve what was submitted and assessed.
The existing [grading decision](docs/adrs/implemented/ADR-008-require-individual-work-for-course-credit.md) and [record/access decision](docs/adrs/implemented/ADR-009-preserve-evidence-and-control-submission-access.md) capture these constraints.

## Documentation ownership

| Document                                                                                                                     | Owns                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [README.md](README.md)                                                                                                       | Discovery and common entry points                                                             |
| This file                                                                                                                    | Current system composition and global boundaries                                              |
| [AGENTS.md](AGENTS.md)                                                                                                       | Concise navigation and development expectations for coding agents                             |
| [docs/development.md](docs/development.md)                                                                                   | Commands, generated output, and verification                                                  |
| [docs/course-system.md](docs/course-system.md)                                                                               | Implemented course behavior and operating instructions                                        |
| [docs/learning-workspace.md](docs/learning-workspace.md)                                                                     | Learning workspace, private companion setup, portability and executable integration contracts |
| [docs/adrs/](docs/adrs/README.md)                                                                                            | Decision rationale, alternatives, accepted future constraints, and history                    |
| [specifications/](specifications/README.md)                                                                                  | Published student project and assessment contracts                                            |
| [requirements/](requirements/README.md)                                                                                      | Immutable run requirement editions, archived owner documents and their publication workflow   |
| `book/`, `case-studies/`, [site.config.jsonc](site.config.jsonc)                                                             | Reading content and its published organization                                                |
| [docs/chapter-exercises.md](docs/chapter-exercises.md), [docs/agent-learning-resources.md](docs/agent-learning-resources.md) | Formative exercise, concept discovery, and external-agent resource contracts                  |
| [study/README.md](study/README.md), [slides/README.md](slides/README.md)                                                     | Versioned self-study and lecture sources, export behavior, and publication limits             |

Keep each fact in its owning document and link to it from other entry points.
Update behavior documentation and the student-facing contract together when a course change affects both.
ADRs explain the reason for a decision; they do not replace setup instructions or duplicate entire phase briefs.

## Recovered historical decisions

The [retrospective ADRs](docs/adrs/README.md#retrospective-records) explain the publishing pipeline, rendering trust boundary, feedback privacy, local preview lifecycle, typed demos, learning resources, portable editions, course comparison design, evidence protocols, and prose review.
Each links historical commits and current implementation evidence.
Their implemented status identifies repository behavior or published course contracts, with operational limits stated in the record.
