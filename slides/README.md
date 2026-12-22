# Lecture slide drafts

These Lecture Studio decks are the projector and student reading editions for all ten lectures.
Lecture 1 has two presentations.
They follow the topic sequence in `course_plan.md`, use the matching book chapter as their primary source, and end with the project evidence students should produce.
Lectures 3 and 6 close with short previews of Challenge and Compare, respectively.
In Lectures 4, 7 and 10, teams present Establish, Challenge and Compare in parallel Zoom breakout rooms with teaching staff.
After the joint reflection with the TAs, the lecturer introduces Challenge in Lecture 4, introduces Compare in Lecture 7 and recaps the course in Lecture 10.
The session guides below point students to the evidence to bring and the questions to discuss.
Lecture 9 uses small-group comparisons and a closing word cloud.
Teams discuss work in progress in Lecture 9 and submit Compare source and final evidence together after Lecture 10. [Lecture plan](../lecture_plan.md#10-compare-presentations-on-zoom)

Each Zoom guide covers the group session, joint reflection and project briefing or course recap.
Source references and operating instructions belong below `<!-- speaker-notes -->`.

## Publish a revision

Edit the relevant deck or guide below, regenerate its publication PDF and run the normal site build.
The [student slide index](https://scalableweb.dev/slides/) groups both by phase.
Each Obsidian lecture note links to its own numbered page, such as `/slides/lecture-3/`, so students can reopen it after class to see the latest published revision.
Students can also save the link beside a slide heading in their notes.
When retitling a published slide, keep its Studio ID and record its original HTML fragment in `publishedAnchors` in [the handout renderer](../scripts/lib/studio-slides.ts) so saved links still work.
The [self-study modules](../study/README.md) provide separate exercises for the same topics.

In a Lecture Studio checkout with the deck editor, start Studio with `npm start`,
open `/editor` in desktop Chrome or Edge, and choose **Open slides folder**.
Select this repository’s `slides/` directory and choose a lecture.
Click a title,
paragraph or list on the slide to edit it in place.
Select body text to apply
bold, italic or a link.
Use **Slide Markdown** for tables and image references;
the Lecture 1 cover is an SVG, so its lettering belongs to the artwork.
**Save** updates its Markdown file.
The editor previews text, images and layout;
use Studio rehearsal for the interactive demos and polls.

Run `npm run slides:pdf -- --lecture=3 --mode=presentation` for a rehearsal of Lecture 3,
then `npm run slides:pdf -- --lecture=3` for its student PDF.
Substitute any lecture
number or omit `--lecture` to export all eleven decks.
Commit the reviewed publication
PDFs in `output/pdf/lectures/` alongside the source and run `npm run build`.
Every numbered lecture page links its own `slides.pdf`.
For live teaching, copy the reviewed deck and referenced assets into the teaching
vault's presentation folder, preserving their relative paths, and load it in Studio.

### Lecture 1 Studio workflow

Edit `lecture-01-orientation.md` and `lecture-01-what-scalability-means.md` here.
These are the sources for the projector, PDF and HTML, with the live pipeline model and poster alongside them.
Use `layout: split-title` to align a short heading on the teal panel with its explanation on paper.
Leave the layout unset for wide demos that need the whole canvas.
Literata is embedded in the PDFs; install Literata on the projection computer for the same live headings (Georgia is the fallback).
The handout uses the site's web font and keeps a single reading column on phones.
Keep slide IDs and published heading anchors stable.
Use Studio's `publication.body`, `publication.explanation` or `publication.omit` for differences in the reading edition.
Presenter notes are available in the authoring source; both student exports exclude them.

1. Run `npm run slides:pdf -- --lecture=1 --mode=presentation` for rehearsal PDFs under `.local/lecture-rehearsal/`.
2. Run `npm run slides:pdf -- --lecture=1` for the two publication PDFs in `output/pdf/lectures/`.
   Commit these reviewed downloads with source changes.
3. Run `npm run build`.
   The two existing Lecture 1 routes now serve Studio's static handouts and link the corresponding `slides.pdf`.
   Neither the site build nor the export reads the teaching vault.
4. For class, copy the two reviewed sources into the teaching vault's `Lectures/Scalable Web Development/Presentations/` as `01A Course welcome and project launch.md` and `01 Course introduction and scalability.md`, respectively.
   Copy `lecture-01-saturation.html`, `lecture-01-saturation.svg` and the referenced files in `assets/` beside them, preserving their relative paths.
   Edit the repository sources for the next revision.

The [slide exporter pin](exporter.json) is independent of the self-study pin.
The site build uses the [production export cache](../docs/development.md#export-build-cache) when available.
Rendering handouts from source installs Studio's production dependencies in `.local/study-exporter/<revision>-handouts/`.
The PDF command installs the full toolchain in `.local/study-exporter/<revision>/`.
If Studio reports a missing Chromium executable, run `node .local/study-exporter/<revision>/node_modules/playwright/cli.js install chromium` with the revision from the pin.
The normal site build uses the reviewed PDFs and needs no browser to produce the handouts.

After deployment, fetch each public `slides.pdf` with the [book link checker's `User-Agent`](../scripts/lib/link-check.ts).
Check for HTTP 200 and `application/pdf`, then compare the downloaded bytes with the corresponding reviewed file in `output/pdf/lectures/`.
A matching file verifies the published revision; a Cloudflare challenge leaves delivery unverified.

Both decks finish with written questions through Lecture Studio’s **Ask a question** control.
Open the chapter with the moderated word cloud, then use the embedded pipeline demo to vary demand and capacity before discussing Implementation A.
The web pages and PDFs are reading copies.
The [teaching plan](../lecture_plan.md#1-course-introduction-and-a-common-view-of-scalability) covers timing, keeping questions for follow-up and saving the cloud for Lecture 9.

For Lecture 2, open **02 Coding agents and first experiences** in the teaching vault to run the experience poll and the review-queue poll.
The [Lecture 2 teaching plan](../lecture_plan.md#2-coding-agents-and-first-experiences) includes the recorder example, the sequence for the release demo and a board exercise for each.

| Lecture | Deck or session guide                                          |
| ------- | -------------------------------------------------------------- |
| 1       | [Course welcome and project launch](lecture-01-orientation.md) |
| 1       | [What scalability means](lecture-01-what-scalability-means.md) |
| 2       | `lecture-02-agent-supported-development.md`                    |
| 3       | `lecture-03-measurement-and-evidence.md`                       |
| 4       | [Establish presentations on Zoom](session-04-establish.md)     |
| 5       | `lecture-05-development-friction.md`                           |
| 6       | `lecture-06-assumptions-under-pressure.md`                     |
| 7       | [Challenge presentations on Zoom](session-07-challenge.md)     |
| 8       | `lecture-08-scaling-responses.md`                              |
| 9       | `lecture-09-engineering-judgment.md`                           |
| 10      | [Compare presentations on Zoom](session-10-compare.md)         |

Keep projected slides short enough to read at a glance.
A useful classroom starting point is 24 pt for body text and table cells, and 36 pt for slide headings.
Check from the back of the room and move detail into presenter notes or the linked reading when a slide gets crowded. [Aalto’s checklist for accessible learning materials](https://www.aalto.fi/en/services/checklist-for-the-accessibility-of-learning-material-and-digital-content)
A question, a picture or a few figures often gives the lecturer enough to work with.
When a demo can show the idea, pause for a prediction, change one input and discuss what the class observes.
Put operating steps, expected results and a fallback in the private presenter notes.
Link the student-facing demo so students can try it again after class.
