# Architecture Decision Records

ADRs record decisions that shape future work on the book, its website, and course administration.
Use them for lasting constraints, choices between credible alternatives, meaningful trade-offs, and decisions that replace earlier ones.
Small, reversible implementation choices do not need an ADR.

This workflow adapts [bebraw/vibe-template's ADR guide](https://github.com/bebraw/vibe-template/blob/27b3fb0571c421a1aacaf7908e2ef333ddb0d4d2/docs/adrs/README.md) and its separation of documentation responsibilities.
The reviewed source revision is `27b3fb0571c421a1aacaf7908e2ef333ddb0d4d2`.
Local numbering starts afresh; upstream ADR numbers are not our decision identifiers.

## Lifecycle

| Directory      | Status      | Meaning                                                                               |
| -------------- | ----------- | ------------------------------------------------------------------------------------- |
| `proposed/`    | Proposed    | A draft requiring discussion; includes the reusable template.                         |
| `accepted/`    | Accepted    | Agreed direction, with some or all implementation still outstanding.                  |
| `implemented/` | Implemented | The repository implements the decision and the record identifies supporting evidence. |

Acceptance is not evidence of implementation or production deployment.
Move a record only when its status changes, and update its links and this index in the same change.
Mark a replaced decision **Superseded by ADR-NNN**, link the replacement in both directions, and retain the old record in its last lifecycle directory.
Never reuse or renumber an assigned ID.

Dates identify when a record was written or accepted.
The initial records dated 2026-10-05 capture earlier discussion; their implementation evidence distinguishes existing behavior from planned work.

## Retrospective records

ADRs 011–024 recover significant prior work from version history and current contracts.
Their date is the recording date, and each names its historical introduction and links the supporting commits.
They document the implemented outcome rather than invent an earlier formal approval event.
Unless an original source explicitly discusses alternatives, the alternatives and trade-offs are retrospective analysis of the chosen design, not a claim about conversations that Git cannot establish.
Implemented status may describe a published course protocol or software capability; it does not establish production provisioning, a completed course run, or external-client compliance.

ADRs retain lasting rationale; completed editorial review reports are recoverable from Git history after their findings are incorporated into the owning material.
Current behavior belongs in the owning contract and operating guide; old follow-up lists do not independently authorize or require new features.

## Proposed

| ADR                                     | Summary                                    |
| --------------------------------------- | ------------------------------------------ |
| [ADR-000](proposed/ADR-000-template.md) | Reusable template; not a product decision. |

## Accepted

| ADR                                                                      | Summary                                                                                  |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| [ADR-070](accepted/ADR-070-use-mycourses-for-aalto-submissions.md)       | Collect spring 2027 Aalto group projects and private individual portfolios in MyCourses. |
| [ADR-078](accepted/ADR-078-count-diaries-for-seven-teaching-sessions.md) | Superseded by ADR-086 before implementation.                                             |

## Implemented

| ADR                                                                                                 | Summary                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ADR-001](implemented/ADR-001-record-decisions-and-retain-development-context.md)                   | Adopt the ADR lifecycle, clear documentation ownership, and focused verification.                                                                           |
| [ADR-002](implemented/ADR-002-separate-course-administration-workflows.md)                          | Separate enrollment, group consent/allocation, phase administration and settings with independent saves.                                                    |
| [ADR-003](implemented/ADR-003-import-students-and-use-email-magic-links.md)                         | Import institutional rosters, preserve record ownership and use course-scoped email sessions.                                                               |
| [ADR-004](implemented/ADR-004-form-three-person-groups-with-instructor-oversight.md)                | Combine consent and instructor allocation; retain history through late arrival, withdrawal and group corrections.                                           |
| [ADR-005](implemented/ADR-005-submit-reproducible-source-with-phase-checklists.md)                  | Retain versioned requirements and indexed/missing evidence, small reproducible source and staged technical completion.                                      |
| [ADR-006](implemented/ADR-006-use-cloudflare-for-course-email.md)                                   | Use Cloudflare sending and Worker forwarding with private address configuration and verified instructor-controlled delivery.                                |
| [ADR-007](implemented/ADR-007-provide-an-isolated-teacher-simulation.md)                            | Exercise real workflows using isolated mock students in the website and local development.                                                                  |
| [ADR-008](implemented/ADR-008-require-individual-work-for-course-credit.md)                         | Require individual participation and assessments alongside shared project scores.                                                                           |
| [ADR-009](implemented/ADR-009-preserve-evidence-and-control-submission-access.md)                   | Preserve assessment evidence and history; stage class access while keeping individual records private.                                                      |
| [ADR-010](implemented/ADR-010-keep-the-book-core-focused.md)                                        | Keep course policies and optional depth outside the main reading argument, with the Navigator and Temper decisions superseded by ADR-072.                   |
| [ADR-011](implemented/ADR-011-publish-markdown-through-a-static-worker-site.md)                     | Publish repository Markdown through a static site with Worker application APIs.                                                                             |
| [ADR-012](implemented/ADR-012-use-scholarmark-with-trusted-host-extensions.md)                      | Use ScholarMark semantics and sanitization with explicit trusted host extensions.                                                                           |
| [ADR-013](implemented/ADR-013-keep-reader-feedback-private-and-sync-moderation-explicitly.md)       | Keep reader feedback private and synchronize moderation through explicit commands.                                                                          |
| [ADR-014](implemented/ADR-014-isolate-and-atomically-rebuild-local-previews.md)                     | Isolate draft previews, preserve complete builds, and recover interrupted swaps.                                                                            |
| [ADR-015](implemented/ADR-015-use-typed-client-modules-and-load-demos-on-demand.md)                 | Use typed browser modules, scoped demo loading, and compatibility checks.                                                                                   |
| [ADR-016](implemented/ADR-016-version-formative-exercises-and-save-private-answers.md)              | Version canonical formative questions, with private answer storage later moved to the diary by ADR-069.                                                     |
| [ADR-017](implemented/ADR-017-export-an-authored-concept-graph-for-reader-agents.md)                | Publish authored concept navigation and read-only resources for students' own agents.                                                                       |
| [ADR-018](implemented/ADR-018-offer-optional-agent-explorations-with-separate-worked-reasoning.md)  | Offer task-based optional explorations, prediction-led guidance, and separate worked reasoning.                                                             |
| [ADR-019](implemented/ADR-019-publish-self-study-through-a-pinned-public-exporter.md)               | Build public self-study modules through a pinned exporter without hosting its authoring service.                                                            |
| [ADR-020](implemented/ADR-020-generate-reading-and-lecture-pdfs-from-versioned-sources.md)          | Regenerate portable reading and lecture artifacts from reviewed sources.                                                                                    |
| [ADR-021](implemented/ADR-021-compare-three-fresh-builds-of-one-common-application.md)              | Superseded by ADR-039; initially compare fresh local-model, comparison-model, and fleet builds of a stable application brief.                               |
| [ADR-022](implemented/ADR-022-use-a-shared-runtime-protocol-and-bounded-pressure-experiments.md)    | Use a shared measurement protocol and bounded, cumulative pressure experiments.                                                                             |
| [ADR-023](implemented/ADR-023-test-unfamiliar-system-work-through-bounded-audits.md)                | Timed cross-team audits, superseded by ADR-082.                                                                                                             |
| [ADR-024](implemented/ADR-024-make-prose-reviewable-and-derive-chapter-dates-from-git.md)           | Keep prose changes inspectable and derive publication dates from complete source history.                                                                   |
| [ADR-025](implemented/ADR-025-fingerprint-published-site-css-and-javascript.md)                     | Fingerprint compiled site CSS/JS and revalidate HTML and stable asset URLs.                                                                                 |
| [ADR-026](implemented/ADR-026-support-an-approved-solo-course-route.md)                             | Preserve all three phases through an approved solo route with independent review and equivalent assessment evidence.                                        |
| [ADR-027](implemented/ADR-027-connect-book-learning-to-student-agents-through-a-local-companion.md) | Connect the whole book to students' own agents through a local companion, shared context and bounded demo actions.                                          |
| [ADR-028](implemented/ADR-028-use-a-private-reflection-notebook-to-support-course-learning.md)      | Keep a portable private notebook with supported reflection, revisable concept self-assessment and selected material for existing submissions.               |
| [ADR-029](implemented/ADR-029-support-asynchronous-peer-inquiry-through-opt-in-annotations.md)      | Add opt-in group/cohort inquiry after individual work, preserving private feedback and deliberate public curation.                                          |
| [ADR-030](implemented/ADR-030-distribute-the-learning-companion-with-guided-student-setup.md)       | Distribute the standalone npm companion with guided setup, stable storage, explicit migration, recovery and verified releases.                              |
| [ADR-031](implemented/ADR-031-adapt-learning-support-to-the-students-current-task.md)               | Adapt help to the student's current thinking and difficulty while preserving help choice and selected-context access.                                       |
| [ADR-032](implemented/ADR-032-connect-notebook-investigations-to-independent-application.md)        | Connect guided investigations to independent application, supported reflection and voluntary learner evaluation.                                            |
| [ADR-033](implemented/ADR-033-scaffold-peer-inquiry-while-preserving-individual-learning.md)        | Support shared reasoning and existing group responsibilities, with private individual application and reflection.                                           |
| [ADR-034](implemented/ADR-034-separate-the-private-notebook-from-the-teaching-assistant.md)         | Separate writing and teaching assistance with deliberate handoffs, shared companion infrastructure and independent record ownership.                        |
| [ADR-035](implemented/ADR-035-ground-the-teaching-assistant-in-a-shared-teaching-policy.md)         | Ground the assistant in a versioned shared teaching policy and recognizable manner, with separate evaluation of support and independent learning.           |
| [ADR-036](implemented/ADR-036-open-notebook-and-assistant-as-independent-panels.md)                 | Open Notebook and the lower-right Teaching assistant independently with a shared connection and separate context.                                           |
| [ADR-037](implemented/ADR-037-connect-to-the-local-companion-without-pairing-codes.md)              | Replace printed pairing codes with explicit origin-gated connection, retaining sessions and preparing protocol 2.                                           |
| [ADR-038](implemented/ADR-038-support-local-models-through-the-learning-companion.md)               | Support a direct local-model provider with retained context, bounded replay and explicit discussion/native-tool modes; LM Studio verified first.            |
| [ADR-039](implemented/ADR-039-sequence-model-sizes-and-permit-mixed-fleets.md)                      | Sequence large-model and small-model single agents, then declared small/large or mixed-model fleets; replace unused pre-course contracts.                   |
| [ADR-040](implemented/ADR-040-integrate-website-sign-in-with-learning-tools.md)                     | Integrate account status and reviewed learning handoffs, with exercise ownership simplified by ADR-069.                                                     |
| [ADR-041](implemented/ADR-041-render-assistant-replies-through-a-restricted-dom.md)                 | Render untrusted assistant Markdown and equations through permitted DOM elements while retaining original reply text.                                       |
| [ADR-042](implemented/ADR-042-expose-public-learning-material-through-stateless-mcp.md)             | Expose bounded public learning retrieval and experiment guidance through stateless MCP, retaining Markdown and companion privacy boundaries.                |
| [ADR-043](implemented/ADR-043-activate-reading-through-shared-investigation-sessions.md)            | Activate the queue-lab reading through shared activity context, actual browser observations, adapted explanations and reviewed notebook handoffs.           |
| [ADR-044](implemented/ADR-044-generalize-the-learning-loop-through-a-contextual-cockpit.md)         | Former browser Cockpit for reading, experiment and reflection (superseded by ADR-069).                                                                      |
| [ADR-045](implemented/ADR-045-check-published-links-during-verification.md)                         | Check candidate-build targets and external missing pages during validation, explicit deployment and recurring CI.                                           |
| [ADR-046](implemented/ADR-046-make-fleet-trace-import-an-optional-extension.md)                     | Require actual fleet-run analysis while making transformation and import into C an optional extension with a full-credit required path.                     |
| [ADR-047](implemented/ADR-047-make-live-paired-experiments-an-optional-extension.md)                | Require supplied matched-trace analysis, superseded by ADR-084.                                                                                             |
| [ADR-048](implemented/ADR-048-require-evolving-decision-records-across-fresh-builds.md)             | Require ADRs or an equivalent log that carries and revisits consequential reasoning across all three fresh builds.                                          |
| [ADR-049](implemented/ADR-049-focus-required-pressure-investigations-and-offer-extensions.md)       | Require one primary pressure, a bounded correctness or recovery case and a measured scaling response; offer further scenarios as optional exploration.      |
| [ADR-050](implemented/ADR-050-focus-friction-reporting-on-evidenced-bottlenecks.md)                 | Retain both audits and require one evidenced bottleneck and response per phase; use the eight friction categories as prompts.                               |
| [ADR-051](implemented/ADR-051-reference-versioned-course-configurations-in-student-evidence.md)     | Reference exact retained course configurations, confirm actual execution conditions and record deviations and material settings.                            |
| [ADR-052](implemented/ADR-052-separate-private-audit-reference-from-public-workload-tooling.md)     | Keep the audit reference private and independently frozen, with a public implementation-independent benchmark runner and explicit adapter responsibilities. |
| [ADR-053](implemented/ADR-053-focus-demos-on-evidence-and-offer-executable-starters.md)             | Focus 29 demos on inspectable reasoning, remove unsupported scoring and provide an optional executable CSV starter.                                         |
| [ADR-054](implemented/ADR-054-correct-demo-inference-and-add-bounded-local-experiments.md)          | Correct demo inference, simplify residual rankings and offer bounded local retry/cache starters.                                                            |
| [ADR-055](implemented/ADR-055-consolidate-local-practice-and-retire-low-value-demo-interactions.md) | Share one local-practice setup, retire twelve widgets and retain sixteen focused demonstrations.                                                            |
| [ADR-056](implemented/ADR-056-align-browser-support-with-site-requirements.md)                      | Align explicit browser floors, all site JavaScript targets and eager/lazy bundle checks with current platform requirements.                                 |
| [ADR-057](implemented/ADR-057-present-concepts-through-topic-regions-and-semantic-zoom.md)          | Lay out concept regions and routes at build time, color independent editorial roles and reveal detail through semantic zoom.                                |
| [ADR-058](implemented/ADR-058-pack-topic-regions-and-route-connections-separately.md)               | Placement superseded by ADR-059; retain four subject-based regions and build-only libavoid routing.                                                         |
| [ADR-059](implemented/ADR-059-organize-concepts-in-aligned-subcategory-rows.md)                     | Align equal topic regions, organize concepts into editorial subcategory rows and expose readable overview/filter navigation.                                |
| [ADR-060](implemented/ADR-060-support-student-api-keys-and-guided-companion-setup.md)               | Add named API providers and guided setup; plaintext credential decisions superseded by ADR-061.                                                             |
| [ADR-061](implemented/ADR-061-store-companion-credentials-in-the-os-keychain.md)                    | Store saved API/Codex credentials in OS stores, retain nonsecret API identity and require explicit environment references for headless use.                 |
| [ADR-062](implemented/ADR-062-provide-a-course-starter-with-independent-phase-stubs.md)             | Provide independent phase stubs and shared records, with optional starter use superseded by ADR-075.                                                        |
| [ADR-063](implemented/ADR-063-launch-course-coding-agents-from-the-companion.md)                    | Provide a guided terminal launcher for the verified course coding harness while preserving study-assistant permissions and harness choice.                  |
| [ADR-064](implemented/ADR-064-expose-reader-feedback-through-a-private-editorial-mcp.md)            | Expose reader feedback and optional issue resolution through an owner credential with account identities omitted.                                           |
| [ADR-065](implemented/ADR-065-back-up-book-data-to-private-r2.md)                                   | Verify book snapshots locally and keep dated copies in private EU R2.                                                                                       |
| [ADR-066](implemented/ADR-066-keep-course-diaries-in-obsidian.md)                                   | Keep diaries in student-owned Markdown, link book highlights and discussion, and retain recovery for existing Notebook records.                             |
| [ADR-067](implemented/ADR-067-use-the-diary-plugin-for-course-discussion.md)                        | Let the desktop diary plugin supply a private attempt or run the book’s local assistant, and distribute plugin updates independently of student notes.      |
| [ADR-068](implemented/ADR-068-count-lecture-diary-entries-across-the-course.md)                     | Require an entry for seven lectures across the course and award individual assessment points toward the total.                                              |
| [ADR-069](implemented/ADR-069-use-the-lecture-vault-for-study-records.md)                           | Keep exercise templates, highlights and observed demo results in student-owned lecture notes grouped by phase.                                              |
| [ADR-071](implemented/ADR-071-investigate-performance-in-an-unfamiliar-codebase.md)                 | Compare two frozen Establish builds in Challenge and check an agent’s explanation against evidence from the unfamiliar tracker.                             |
| [ADR-072](implemented/ADR-072-narrow-the-supplementary-reading.md)                                  | Keep evaluation in Chapter 3 and narrow the supplementary readings and cases, with appendix lettering superseded by ADR-073.                                |
| [ADR-073](implemented/ADR-073-letter-appendices-in-reading-order.md)                                | Letter the published appendices consecutively from A in reading order and preserve their topic URLs.                                                        |
| [ADR-074](implemented/ADR-074-assess-one-checked-fleet-correction.md)                               | Assess one checked fleet correction and a measured workflow comparison, with a second finding and formal workflow model optional.                           |
| [ADR-075](implemented/ADR-075-require-the-project-starter-for-reporting.md)                         | Require the course project starter for reporting and let teams choose their application stack.                                                              |
| [ADR-076](implemented/ADR-076-render-lecture-one-with-lecture-studio.md)                            | Use the same Lecture Studio sources for the Lecture 1 projector, public handouts and PDF downloads.                                                         |
| [ADR-077](implemented/ADR-077-serve-reader-search-as-static-assets.md)                              | Search published passages and concepts in the browser with on-demand static assets.                                                                         |
| [ADR-079](implemented/ADR-079-use-lecture-studio-for-every-session.md)                              | Extend the Lecture Studio source and rendering contract to all nine sessions.                                                                               |
| [ADR-080](implemented/ADR-080-cache-self-study-exports.md)                                          | Reuse signed public self-study and lecture exports across production builds.                                                                                |
| [ADR-081](implemented/ADR-081-cache-site-transforms.md)                                             | Reuse Markdown, concept layout and PNGs across production builds.                                                                                           |
| [ADR-082](implemented/ADR-082-review-an-architectural-decision.md)                                  | Use a team’s own ADR to guide each peer review.                                                                                                             |
| [ADR-083](implemented/ADR-083-count-diary-writing-credit.md)                                        | Require a writing point for each qualifying diary entry in new runs.                                                                                        |
| [ADR-084](implemented/ADR-084-make-supplied-traces-optional.md)                                     | Make the supplied trace comparison optional while retaining evidence from the team’s own fleet.                                                             |
| [ADR-085](implemented/ADR-085-review-compare-code-with-a-ta.md)                                     | Retain the frozen Compare submission for TA inspection and limit cross-team reviews to Establish and Challenge.                                             |
| [ADR-086](implemented/ADR-086-count-any-seven-of-ten-lectures.md)                                   | Count writing credit for any seven of ten lectures, including optional opening and closing reflections.                                                     |
| [ADR-087](implemented/ADR-087-score-project-evidence.md)                                            | Publish point-by-point project criteria and give more weight to scalability and architecture.                                                               |
| [ADR-088](implemented/ADR-088-calibrate-individual-grades.md)                                       | Confirm individual grades with a confidential final assessment and review passing grade boundaries.                                                         |
| [ADR-089](implemented/ADR-089-use-the-architecture-note-for-assessment.md)                          | Assess architecture through the existing note, diagram and checks.                                                                                          |
| [ADR-090](implemented/ADR-090-assess-the-teams-own-comparison.md)                                   | Assess a checked explanation of the team’s own A–B comparison and keep the peer benchmark exploratory.                                                      |
| [ADR-091](implemented/ADR-091-consolidate-supplementary-readings.md)                                | Move trace and readiness investigations into the chapters and keep two independent cases.                                                                   |
| [ADR-092](implemented/ADR-092-team-specifications-and-benchmarks.md)                                | Teams define domain rules and design a repeatable comparison across three fresh builds.                                                                     |

[The learning workspace guide](../learning-workspace.md) records current companion and peer behavior, rollout requirements and learner-evaluation limits.

## Authoring and maintenance

1. Read the owning contract and relevant existing ADRs before drafting a lasting decision.
2. Copy [ADR-000](proposed/ADR-000-template.md) to `proposed/ADR-NNN-short-title.md`, using the next unused sequential ID.
   Find the highest assigned ID across all lifecycle directories rather than keeping a separate next-ID counter.
3. Describe the concrete problem, decision, trigger, consequences, and credible alternatives.
   Separate agreed constraints from unresolved implementation questions.
4. Move an approved decision to `accepted/` and update the index.
   Existing discussion can establish acceptance; an ADR does not introduce a new approval step.
5. Implement the decision within the authorized task, update the owning behavior and operating documents, and record relevant verification and remaining limits.
6. Move it to `implemented/` only when the full recorded decision is reflected in the repository.
   If deployment or external setup remains, state that boundary explicitly.
7. Preserve historical rationale when a later decision supersedes it.

Keep rationale here, current composition in [ARCHITECTURE.md](../../ARCHITECTURE.md), and development commands in [development.md](../development.md).
Use [course-system.md](../course-system.md) for implemented course workflows and [specifications/](../../specifications/README.md) for student-facing requirements.

Search examples:

```bash
rtk rg 'Status:|Superseded by' docs/adrs
rtk rg 'identity|group|submission|simulation' docs/adrs
```
