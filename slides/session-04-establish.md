# Lecture 4 · Establish presentations on Zoom and Challenge briefing

## Presentation

```yaml
version: 1
title: "Lecture 4 · Establish presentations on Zoom and Challenge briefing"
start: l04-slide-01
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

## Slide: Lecture 4 · Establish presentations on Zoom

```yaml
id: l04-slide-01
type: material
chapter: Establish
next: l04-slide-02
```

Open the Zoom link in MyCourses and check your team’s breakout room and speaking order.
Your TA leads a breakout room of five teams from 10\:20 to 11\:20.
You have **six minutes to present and four for questions**.
Share your screen.
Slides are optional.

Show one working path through your frozen A.
Use a measurement, trace or failure to explain a scalability claim.
Ask the room which design choice could explain the result and how you could check that in B. [Establish brief](https://scalableweb.dev/project/establish/)

Read the architecture chapter before the session. [Web architecture](https://scalableweb.dev/chapters/architecture/)

In the main room, compare observations from the breakout rooms.
Which result from another team would change what you test in B?

## Slide: Joint reflection · Which assumption will you test?

```yaml
id: l04-slide-02
type: material
chapter: Establish
next: l04-slide-03
```

**11\:20 · Main room.** Each TA shares one discovery and one difficulty that several teams encountered.

Choose one decision from the presentations.
Where did the team put the work, and which component could confirm the result?

**In A**, what evidence supported that choice?

**In B**, what would you change, and what would you expect to see under the same pressure?

## Slide: Challenge · What will you test in B?

```yaml
id: l04-slide-03
type: material
chapter: Establish
```

**11\:35 · Project briefing.** Leave the final five minutes for questions.

On **1 February**, start a fresh tracker with the approved small model and one coding agent at a time.
Bring A’s specification and decision log.
Build B’s code in a clean directory.

Choose one design decision you want to test.
If two clients start the same work item at once, what state and event history should you see?

Repeat A’s baseline and primary pressure on B.
Which observation would make you revise your design? [Challenge brief](https://scalableweb.dev/project/challenge/)

<!-- speaker-notes -->

Sources: specifications/02_challenge.md#starting-conditions; specifications/02_challenge.md#apply-runtime-pressure; specifications/project_procedures.md#start-each-implementation-fresh
