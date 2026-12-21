# Exercises throughout the book

Thirteen automatically checked exercises cover Chapters 1–8.
Benchmarking has five, Scaling has two, and each remaining chapter in that range has one.
Chapter 9 revisits the distinction between observations, inferences and proposals through an open reflection on a project decision.
Questions use numeric calculations or fixed choices with explicit assumptions.
The demos and explanatory prose remain in their original chapter locations.
The lecture plan links the two cumulative questions for short discussions.
The earlier standalone modules are retained for comparison while this direction is reviewed; the homepage now points into the chapter.

Each question is labeled **Optional practice**.
Readers can attempt the question, check their answer or compare it with the worked answer.
The course brief defines required submissions.
It remains visible without JavaScript; the existing fallback explains how to work on paper and reveal the worked answer.
Question titles, prompts and adjacent prose name the specific reasoning to practice.
The [course specifications](../specifications/README.md#how-chapter-artifacts-become-submissions) retain authority over required work, including any optional activity explicitly assigned before a phase begins.

## Copy an exercise to a note

Each interactive **Optional practice** question offers **Copy exercise template** before the reader enters or checks an answer.
It copies Markdown containing the exercise prompt, the field labels, the available choices or space to enter an answer, and a public link to that exercise in the book.
The template starts blank even if the reader has already attempted the exercise.
Readers paste it into their own notes and can use the source link to return to the checker.
Copying works while signed out.
If clipboard access is blocked, the widget displays the Markdown for manual copying.

## Content and versions

`shared/exercises.ts` is the canonical source for question text, discussion, stable ID, and version.
Insert an exercise in a chapter with `{{ import "exercise:measurement-boundary" }}`.
The same renderer supplies static reading and interactive markup; no second slide explanation is maintained for this pilot.
Separate prediction, setup, and calculation instructions with a blank line in the canonical prompt to render them as distinct paragraphs.
Increment the version when changing what the question asks, and keep its stable ID.

## Optional exercises in chapter prose

When the evidence supports more than one explanation, ask students what observation would distinguish their hypothesis from a plausible alternative.

When a chapter asks readers to perform a task, identify the exercise, its course status, and where the result goes before the instructions.
For a required exercise, use a visible `Exercise — …` heading and link the existing submission in the first sentence; check the requirement against the phase brief or project procedures.
Keep worked examples and questions answered by the surrounding explanation in the reading flow.

For optional work, the exercise label is enough.
If a course run assigns a practice activity, its assignment must say what to turn in, who submits it, where it goes and how to submit it.
For required project evidence, distinguish where students record a result (for example, the phase evidence index) from where they hand it in; link to the current course instructions for the latter.

Use an optional exercise when readers can skip the task and still follow the next paragraph.
Keep the example, finding, or project instruction that the chapter builds on in the main text.
Give the exercise a plain-text summary that names the task, then write its prompt and any self-check as ordinary Markdown inside a ScholarMark disclosure.

```md
:::details[Optional exercise — What would you measure next?]
Which comparison would separate the two explanations?

**Check your reasoning:** Change one condition and keep the other fixed.
:::
::label[what-would-you-measure-next]
```

Start the summary with `Optional exercise — ` and put the stable label on the line after the closing fence.
When converting a subsection, reuse its published heading ID as the label so existing links still open the task.
The website shows the summary in the reading flow and keeps the exercise out of the chapter outline.
Readers can toggle it with the keyboard or follow its direct link, including with JavaScript disabled.
The book PDF omits the optional exercises.
Use an ordinary `:::details` disclosure for a worked example or other supporting material that should also appear in print.
Put `% Web edition only` on its own line before a sentence that invites readers to an optional investigation or depends on an online exercise.
The rest of the paragraph appears on the website.
Start the next paragraph to resume the text shared by both editions.

## Check and discuss an answer

**Check answer** evaluates the current fields in the browser and shows feedback for each part.
Readers can edit any field and check again.
Switching between Explore and Practice keeps the current inputs.
A new visit starts with a blank exercise.
Students can keep their calculations and findings in their diary.

After checking a complete answer, **Discuss my answer** prepares an editable assistant message.
The adjacent preview shows the canonical exercise prompt, ID/version, selected attempt and field-specific checker feedback.
The worked answer and notebook notes are excluded from this handoff.
Preparing it requires neither GitHub nor course sign-in and sends no model request or notebook save.
The existing companion connection and explicit assistant Send action are still required for a reply.

## Local review

Run `rtk npm run dev` and open `/chapters/benchmarking/#demo-tail-latency-simulator`.
Open Practice, enter an answer, and check the field feedback.
Open the same exercise in a fresh tab to start another attempt.
In the gallery, copy a template and follow its source link back to the chapter question.

The retired answer service used the `scalability-book-learning` D1 database and `LOCAL_DATA_DIR/learning.sqlite` in local development.
The backup job retains coverage of historical answers through the original `LEARNING_DB` binding. [Backup and recovery](backups.md)

Version 2 of the three measurement exercises replaces the original free-text pilot.
Exercises introduced in the other chapters start at version 1.
Version 2 of `fleets-amdahl` turns the ideal-speedup calculation into a feature-and-review scenario: learners predict the effect of a larger fleet, calculate isolated completion time and ongoing rates, then interpret accepted throughput and backlog growth.
Version 2 of `pressure-retries` asks learners to inspect both the work-item status and its promised activity event before assessing idempotency and selecting a retry mechanism.
Numeric fields accept finite decimal/scientific notation with exact expected values; the questions specify units and the percentile convention.

## Explore and Practice tabs

Demo/exercise pairs are progressively enhanced into accessible tabs, using the optional `demo` ID and label in the exercise definition.
Place each exercise beside that demo in its chapter.
Exercises without a demo association remain inline.
When removing a demo, remove or update its exercise associations; the site build rejects references to unavailable demos.
Tabs move existing DOM nodes, retaining demo settings and responses on the page.
Arrow keys and Home/End switch tabs; chapter hashes and browser history reveal the referenced panel.
Explore opens by default; direct links to exercises open Practice.
Each exercise gets its own tab rather than an exercise count.
Practice shows completion after checking, and edits clear that completion indicator.
Without JavaScript and when printing, both demo and exercise remain in the reading flow.

The `/demos/` showcase renders every defined exercise exactly once, either beside its associated demo or as standalone practice.
The browser regression checks complete exercise coverage independently of demo associations.
Links return to each exercise in its chapter.
The gallery's **More practice** section has its own full-width exercise cards, a direct `#more-practice` link and an index of the standalone questions.
Answer fields use two columns on wider screens and one on narrow screens; these cards remain outside the demos' sidebar/content frame.
Both locations use the same exercise definitions and checks.

## Concepts across the book

The main navigation links to `/concepts/`, where readers can search for an idea or open the whole-book explorer.
Link directly to the map with `/concepts/?view=all` or to the text directory with `/concepts/?view=list`.
Scoped reading links, searches, and concept fragments open the relevant view directly.
After the explorer, readers can open **Explore with your own agent** for setup instructions, the agent guide, and graph downloads in JSON and Markdown.
Every published chapter, appendix, part introduction, case study, and project brief has a scoped “Follow an idea” index.
Chapter indexes include an ungraded connection prompt; selected terms in the prose also open the reference.
The nine self-study modules link to the matching view of the complete graph.

`shared/concepts.ts` and `shared/book-concepts.ts` own definitions, assumptions, worked examples, common mistakes, and curated teaching locations.
`shared/concept-relationships.ts` and `shared/book-concept-relationships.ts` own explained teaching connections, with directed propositions and undirected comparisons.
Direction follows the qualified authored statement; it does not imply a prerequisite or an unconditional causal claim.
`shared/concept-pages.ts` separately records where ideas are discussed and the chapter connection prompts.
Co-occurrence does not create a conceptual edge.

The site build generates `/concepts/graph.json`, `/concepts/graph.md`, `/concepts/agent-guide.md`, and a short `/llms.txt` discovery index from these registries.
Both graph formats include the complete authored definitions, qualifications, relationship explanations, and reading locations.
The JSON contract has `schemaVersion: 2` and a deterministic content revision; resource and citation URLs use the publication origin or the local preview origin.
The revision identifies authored content, not an archived reading snapshot.
These read-only HTTP and downloadable resources are also available through the public `/mcp` endpoint described in [agent learning resources](agent-learning-resources.md#public-mcp-server).
The guide describes search, neighbor traversal that preserves proposition direction, and reading retrieval so students can use existing retrieval tools or build their own integration.
Students choose a question, state an initial explanation, inspect retrieved passages, and record what they accepted or challenged.
Agents should cite actual retrieved material, preserve usage notes and assumptions, and distinguish the book's authored connections from their own inferences.

The chapters provide the narrative path; optional investigations now have task-based starting points at `/explore/`.
Seven activities live outside the reading flow, with brief invitations in their original passages and links from course tasks and relevant concepts.
Each provides a self-contained `/explore/<id>/agent.md` URL, a direct reading page, and separately retrievable worked reasoning.
The graph carries `explorations` and concept-level `explorationIds` without adding relationships or required deliverables.
See [agent learning resources](agent-learning-resources.md) for the source and conversation contract.

Search narrows both the map and the text directory.
The filters start collapsed.
Open them to narrow the selection by reading or topic, focus on a concept's neighborhood, or adjust graph detail and connection labels.
**Map guide** explains the navigation controls, the role colors, and how to read arrows and plain lines.
Every connection has a short authored label alongside its explanation.
**Show connection labels** affects only the current map.
The option starts off on the whole-book map and on in chapters and reading panes.
Labeled views make additional room for captions without covering concept nodes.
In a focused map, each line between the selected concept and a neighbor carries its own label.
Read a directed connection toward the arrowhead, including when it points back to the selected concept.
In each reading’s “Follow an idea” map, “Enlarge map” increases the drawing size within a scrollable region and preserves the reader's concept selection.
Readers can reach the region with Tab, pan with the arrow keys, and uncheck the box to fit the whole map again.
Shared explorer links can also carry search and filter selections through the query parameters `q`, `reading`, `theme`, `topic`, `subtopic`, and `group-view`.
A deterministic layout is generated from the registry by `scripts/lib/concept-layout.ts`.
Equally sized topic regions form an aligned two-column grid: Architecture and Development above Operations and Evidence.
Named subcategories form rows inside each region; regular concept positions and region dimensions are derived from their membership.
This editorial order favors a predictable reading structure over choosing the shortest connection arrangement on each build.
`scripts/lib/concept-routing.ts` uses pinned libavoid at build time to choose side attachment points and route orthogonal connections around unrelated concept boxes and topic/subcategory headings.
Returned routes and arrows retain the original authored endpoints and proposition direction; geometric placement implies no global sequence.
No per-concept coordinates need maintenance, and no layout engine is downloaded by the reader.

The four topic groups are Evidence, Development, Architecture and Operations.
Little's Law and Lusser's Law live in Evidence, Amdahl's Law in Development, and Contention in Operations.
There is no separate Models topic: laws retain their explanatory-model role alongside the subject matter they explain, and contention remains a phenomenon.
Chapter 2's Agent harness belongs to Agent feedback: it runs the model and executes permitted tool calls.
Project harness belongs to Project foundations: it supplies the repository's instructions and checks.

`shared/concept-presentation.ts` separately assigns an editorial role to each concept: organizing idea, property or phenomenon, mechanism or response, practice or artifact, or explanatory model.
Color, a text legend, and short role labels identify these roles; they are independent of topic membership and do not establish a prerequisite or abstraction hierarchy.
Presentation roles do not change the public graph schema, concept identities, or authored relationships.

The same presentation registry assigns each concept one subcategory within its existing main topic:

| Main topic   | Subcategories                                                                   |
| ------------ | ------------------------------------------------------------------------------- |
| Architecture | Behavior & correctness; State & coordination; Delivery & trade-offs             |
| Development  | Change & decisions; Project foundations; Agent feedback; Parallel work & review |
| Operations   | Pressure & capacity; Flow control; Failure & recovery                           |
| Evidence     | Measurement & flow; Evaluation & proxies; Reliability                           |

These are reading and navigation homes, not exclusive classifications or additional teaching relationships.
Ideas such as Trade-off, Observability and Action authorization still connect beyond their assigned subcategory.
Subcategories and editorial roles remain independent, and neither changes the public graph schema.

The complete graph initially fits the available canvas.
With “Adapt as I zoom”, the fitted overview shows aligned topic regions, readable subcategory names and concept counts where space permits, colored concept markers, and one counted connection per pair of groups.
Compact overviews keep the main topic headings and counts.
A highlighted group or subcategory marks its parent topic here.
Subcategory names and role markers appear when there is room to separate them clearly.
Connection counts summarize the actual cross-group relationships without asserting a single proposition or direction between whole groups.
Hover over a count or focus it with the keyboard to highlight the line and both topic borders.
Select a count to open **Read the relationships** with the connections between those two topics.
Each entry keeps its authored direction, qualification and links to the concepts.
Close the list to return to its count, or choose **Show all relationships** to read the full list.
The view switch, filters, expand button, and zoom controls share a toolbar above the drawing.
Zooming closer reveals concept cards and their roles, then emphasizes the full connection network; hovering or focusing a concept reveals its authored labels.
With all labels visible, hovering or focusing a concept emphasizes its lines, labels and neighboring cards while the other labels stay in place.
Most labels sit directly on their connection, with short leader lines where the surrounding routes leave too little room.
Selecting a region zooms to it; when the region cannot expose readable cards on a compact canvas, the same action opens the existing group-only view.
Selecting a subcategory opens its concepts in the filtered graph and list; the parent topic's Subcategory control provides the same selection on compact screens.
This selection clears the current search, reading and concept focus, sets its parent topic and Show only mode, and can be shared through `subtopic`.
Highlight can show the selected subcategory in context; clearing it returns to the parent topic, while Reset clears both.
Keyboard focus on a concept reveals its readable card, and “All concepts” overrides automatic detail adaptation.
Scoped reading, search, and focused views retain their complete concept cards and existing filtering behavior.
Panning, zooming, expansion, and Graph/List switching preserve the camera; Fit, Reset, or a new filtered view deliberately reframes it.
The SVG and exported images retain every concept and authored connection without JavaScript or semantic zoom.
The filtered text list and relationship explanations provide the same navigation without relying on the diagram.
Static SVG links, reference passages, and relationship text remain available without JavaScript.

Concept links open a keyboard-dismissible reading pane and preserve the reading position and original opener's focus.
Each pane shows the concept's complete neighborhood, including ideas beyond the current chapter.
The reference library is fetched once when needed on reading pages; failed fetches fall back to the ordinary reference URL.
Modified clicks retain normal browser navigation.
The reference page itself is complete static HTML and needs no library fetch.

To add an idea, author its passages and teaching locations, add relationships with short labels and explanations, and assign relevant reading memberships, a presentation role and a subcategory within its main topic.
Keep a separate concept only when it adds a distinct explanation or reasoning task: mean and tail latency share one Latency card, while the tail-latency simulator remains a separate practice activity.
Resource associations describe what the current activity teaches, rather than every topic mentioned in its surrounding chapter.
Concept teaching locations can link directly to local practice instructions, including HTTP caching and persisted retry, without treating a downloadable lab as a browser demo.
Use ordinary Markdown links such as `[idempotency](/concepts/#idempotency)` at useful teaching occurrences, rather than automatically linking every mention.
Build-time integration inserts the scoped index before the first second-level heading without changing source offsets used by paragraph feedback.
Concept reference links are excluded from paragraph identity hashes so adding these reading aids preserves existing feedback targets.
The registry tests check published-page coverage, relationship integrity, role coverage, complete and unique subcategory membership, topic decomposition, separate regions, fitted scale and canvas occupancy, routed endpoint identity, obstacle avoidance, crossing reduction, and caption spacing in overview, focused, and scoped layouts.
`tests/e2e/concept-semantic-zoom.spec.ts` covers fitted overview counts, stable positions across detail transitions, role labels, keyboard entry, explicit detail override, compact group entry, and theme accessibility in Chromium and WebKit.
`tests/e2e/concept-subgroups.spec.ts` covers subcategory entry, exact filtered membership, Graph/List parity, shared URLs, parent changes and reset behavior.
Browser checks verify every curated teaching anchor, agent resources and retrieval, search and navigation, local label toggles, contrast in all themes, mobile overflow, accessibility, keyboard dismissal, and the static fallback.

The `measurement-transfer` and `scaling-model-choice` exercises use the same in-browser checks.
Version 2 of `measurement-transfer` makes explicit that the team eventually accepts every submission during the initial steady period, so the first calculation covers all changes in progress.
Their adjacent explanation prompts are ungraded: a correct calculation is not evidence that the learner can justify a boundary or choose an intervention.
The matching self-study modules link to the canonical questions.

The revised Fleets practice follows the same pattern: prediction before calculation, checked values and an interpretation choice, then an ungraded explanation and an assumption change before revealing the worked answer.
Its ongoing rates describe overlapping implementation and review; the question explicitly separates these from startup counts and from the completion time of an isolated feature.

The revised Pressure practice teaches idempotency as a property of all intended effects at the declared boundary.
An unchanged status with a duplicate promised activity event is the misconception checked by the question.
The adjacent ungraded prompt changes the domain event to a diagnostic request log and asks learners to justify the boundary again.
HTTP method properties and response differences are developed in Appendix B, with links from the chapter, concept card, lecture plan, and self-study module.

During teaching, ask learners to explain a connection before opening its reference and to name where an analogy stops.
Use the existing lecture notes and diary prompts to capture recurring confusions; the concept expansion adds no required submission or separate assessment.
