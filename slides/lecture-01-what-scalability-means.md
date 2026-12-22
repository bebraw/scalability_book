# Lecture 1B: What scalability means

## Presentation

```yaml
version: 1
title: "Lecture 1B: What scalability means"
start: l01-opening-cloud
theme:
  background: "#f8f6f0"
  text: "#17201d"
  muted: "#53635d"
  accent: "#134e4a"
  headingFont: Literata, Georgia, serif
  bodyFont: system-ui, sans-serif
  codeFont: ui-monospace, Menlo, monospace
  headerRule: false
  footerRule: false
pdf:
  fonts:
    - family: Literata
      source: ./assets/literata-latin.woff2
```

## Slide: What is scalability to you?

```yaml
id: l01-opening-cloud
type: question
layout: split-title
chapter: Establish
source: Lecture 1 teaching plan
next: l01-concept-02
wordCloud: true
publication:
  body: |
    In class, the word cloud started with one word or short phrase from each person.
    Which word would you choose, and what experience brings it to mind?
```

Send one word or short phrase to the Lecture Studio word cloud.

Pick a word from the screen.
What experience does it bring to mind?

<!-- speaker-notes -->

Minutes 55–62.
Turn Live on for this deck and show its audience link or QR code.
Ask exactly “What is scalability to you?” and invite a word or short phrase.
Give students time before suggesting examples.
The word collection opens on this slide.
In Responses, approve suitable entries and choose Show approved cloud.
Invite two students to explain different words.
Save a screenshot of the approved projection only, or record the approved terms and counts, in private instructor materials with the course run, date and exact prompt before resetting, reloading or starting another lecture.
At Lecture 9, collect fresh responses before showing this record.
Use Back to slide to continue.
If the service is unavailable, collect and discuss spoken phrases.

Sources: lecture_plan.md#1-course-introduction-and-a-common-view-of-scalability

## Slide: How the book defines scalability

```yaml
id: l01-concept-02
type: material
layout: split-title
chapter: Establish
source: Chapter 1 · What is scalability?
next: l01-application
```

**Scalability** is a system’s ability to keep meeting a stated goal as a named pressure grows or changes.

What changes?
What needs to keep working?

<!-- speaker-notes -->

Minutes 62–68 cover the definition and two dimensions.
Pick one term the audience offered.
Name a pressure that can grow or change and a goal that somebody can observe.
Use the next two slides to ask whose work and which goal the example concerns.

Sources: book/01_establish/01_what_is_scalability.md

## Slide: Application scalability

```yaml
id: l01-application
type: material
layout: split-title
chapter: Establish
source: Chapter 1 · Application scalability
next: l01-development
```

Someone finishes a work item.
Its state changes and exactly one completion appears in the activity feed.

Can the running tracker keep that promise as more people use it?

<!-- speaker-notes -->

Use a completion a person can verify in the running tracker.
Ask a student how they would check that its state and activity feed still agree if several people complete different work items at once.

Sources: book/01_establish/01_what_is_scalability.md#begin-with-the-goal-that-must-continue-to-hold

## Slide: Development scalability

```yaml
id: l01-development
type: material
layout: split-title
chapter: Establish
source: Chapter 2 · Development scalability
next: l01-demand
```

A teammate changes how the tracker records a completion.

As more people work on it, can the team still review, test and ship that change safely?

<!-- speaker-notes -->

Follow the same completion through a change to the code.
Ask what a reviewer would want to see before accepting it.
A repeatable test or a small reviewable change gives the team something to inspect as more people contribute.

Sources: book/00_introduction.md; book/01_establish/02_scalable_development.md

## Slide: Demand pressure

```yaml
id: l01-demand
type: material
layout: split-title
chapter: Establish
source: Chapter 1 · Demand
next: l01-data
```

One person finishes a work item.
Now twenty people finish different items at once.

How long does the last person wait for confirmation?

<!-- speaker-notes -->

Minutes 68–76 cover four pressures.
Keep the data and workflow fixed in this example.
Ask what the last person in a burst can see while waiting for their confirmation.

Sources: book/01_establish/01_what_is_scalability.md#demand-changes-the-distribution-of-web-behavior

## Slide: Data pressure

```yaml
id: l01-data
type: material
layout: split-title
chapter: Establish
source: Chapter 1 · Data
next: l01-contributors
```

Keep the same four readers.
Grow the history from 1,000 events to 10,000.

How long does it take to return the latest 20 events in order?

<!-- speaker-notes -->

Hold the number of readers constant.
Ask which work grows as the history becomes longer and how the team would check that the most recent 20 events still arrive in the right order.

Sources: book/01_establish/01_what_is_scalability.md#data-changes-paths-as-well-as-volume

## Slide: Contributor pressure

```yaml
id: l01-contributors
type: material
layout: split-title
chapter: Establish
source: Chapter 1 · Contributors
next: l01-change
```

Three agents open patches.
One person reviews them.

Which queue would you watch to learn whether the team can accept changes any faster?

<!-- speaker-notes -->

Ask how the team could distinguish time spent writing a patch from time a finished patch waits for the only reviewer.

Sources: book/01_establish/01_what_is_scalability.md#contributors-increase-coordination-pressure

## Slide: Change pressure

```yaml
id: l01-change
type: material
layout: split-title
chapter: Establish
source: Chapter 1 · Change
next: l01-saturation-demo
```

A new tracker client adds a category to events.
Some teams still use last month’s client.

Which read and write would you try before rolling out the change?

<!-- speaker-notes -->

Invite an example read and write involving the older client.
Ask who would notice if it discarded the new category.

Sources: book/01_establish/01_what_is_scalability.md#change-makes-old-commitments-visible

## Slide: Can the tracker keep up?

```yaml
id: l01-saturation-demo
type: material
chapter: Establish
source: Pipeline capacity model
next: l01-concept-06
demo: ./lecture-01-saturation.html
demoPoster: ./lecture-01-saturation.svg
```

Raise incoming work from **100 to 150 events per second**.
Where will work pile up?

Add capacity for **40 more events per second** at that stage.
Will the queue stop growing?

[Run the pipeline demo](https://scalableweb.dev/learn/pilot/responses/#slide-capacity)

<!-- speaker-notes -->

Minutes 76–89.
Reset the model.
Start at 100 new events/s, zero retry overhead and Reject excess at ingress off.
Trace one attempt through each stage.
Point to API 180/s, Database 110/s, Workers 150/s and Downstream 130/s.
Ask for the limiting stage and queue growth before moving New work /s to 150. Database caps throughput at 110/s, so backlog grows by 40/s.
Ask whether adding 40/s at that stage will stop growth.
Take predictions, then choose Add 40/s at limit once.
The database can now serve 150/s and downstream serves 130/s, so backlog still grows by 20/s.
Ask someone to account for that 20. The model uses declared rates.
If the embed is unavailable, follow the independent demo link or work the same two predictions aloud using the four capacities.

Sources: study/pilot/responses.md; lecture_plan.md

## Slide: Implementation A

```yaml
id: l01-concept-06
type: material
layout: split-title
chapter: Establish
source: Establish project brief
next: l01-final-questions
```

Choose between two interpretations of a user action. Record why and brief one approved large-model agent.
Check the rule yourself, restart and verify the history. [First working session](https://scalableweb.dev/project/establish/#your-first-session-with-a-coding-agent)

What will you check as demand or data grows?
What will you check as contributors or requirements change?

Keep those two questions for later checks on A.
Submit A before Lecture 4.

<!-- speaker-notes -->

Minutes 89–95.
Discuss Implementation A using the demo as an example of a claim a measurement can overturn.
Ask for a possible running-tracker claim and a possible team-workflow claim.
Open the first working session and ask how students would verify the promised result after a restart.
Remind them of the Establish brief and that A is due before Lecture 4.

Sources: book/01_establish/01_what_is_scalability.md#project-artifact; specifications/01_establish.md

## Slide: Questions

```yaml
id: l01-final-questions
type: question
layout: split-title
chapter: Establish
source: Lecture 1 teaching plan
publication:
  body: |
    During class, use **Ask a question** on the Lecture Studio audience page.
    After class, bring any remaining question to the teaching staff in MyCourses.
```

On the Lecture Studio audience page, choose **Ask a question**.

What would you like us to go through together?

<!-- speaker-notes -->

Minutes 95–105.
Take general written questions about the lecture or project.
Ask a question remains available during the preceding demo and discussion.
In Responses, select Questions to read the private queue.
Choose Discuss for a question you want to project, or read it aloud.
Copy questions you want to retain into the dated private instructor follow-up note before choosing Done.
Copy outstanding questions for follow-up before resetting, ending or loading another lecture.
Confirm that the approved opening cloud is saved privately for Lecture 9.

Sources: lecture_plan.md
