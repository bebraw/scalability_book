# Lecture 7 · Challenge presentations on Zoom and Compare briefing

## Presentation

```yaml
version: 1
title: "Lecture 7 · Challenge presentations on Zoom and Compare briefing"
start: l07-slide-01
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

## Slide: Lecture 7 · Challenge presentations on Zoom

```yaml
id: l07-slide-01
type: material
chapter: Challenge
next: l07-slide-02
```

Open the Zoom link in MyCourses and check your team’s breakout room and speaking order.
Your TA leads a breakout room of five teams from 10\:20 to 11\:20.
You have **six minutes to present and four for questions**.
Share your screen.
Slides are optional.

Show one consequential difference between your frozen A and B.
Use evidence from both builds and explain what you think caused the difference.
Ask the room what else could explain it and how you could tell. [Challenge brief](https://scalableweb.dev/project/challenge/#compare-the-two-single-agent-workflows)

Read the fleet chapter before the session. [Agent fleets](https://scalableweb.dev/chapters/agent-fleets/)

In the main room, compare explanations from the breakout rooms.
Which observation from another team would change how you check your fleet’s work in C?

## Slide: Joint reflection · Where could a second agent help?

```yaml
id: l07-slide-02
type: material
chapter: Challenge
next: l07-slide-03
```

**11\:20 · Main room.** Each TA shares one discovery and one difficulty that several teams encountered.

Choose a task that slowed a team down in B.
Where did the time go?

**In C**, which part would you delegate, and what would the next agent need to know?

How will you tell whether the handoff saved time once you include integration and human review?

## Slide: Compare · How will you check the handoff?

```yaml
id: l07-slide-03
type: material
chapter: Challenge
```

**11\:35 · Project briefing.** Leave the final five minutes for questions.

On **1 March**, start C in a clean directory.
Here’s one way to start: use two independent agent runs in sequence.

**First run.** Implement a work-item transition.
Hand over the revision and the expected state and event history.

**Second run.** Exercise the transition through the running tracker.
If the event is missing, correct the revision, rerun the check and have a teammate decide whether to accept it.

**15 March:** Discuss work in progress. **22 March:** Present your decision and submit frozen C and final evidence together by 23\:59 Helsinki time. [Compare brief](https://scalableweb.dev/project/compare/)

<!-- speaker-notes -->

Sources: specifications/03_compare.md#what-did-the-fleet-build; specifications/03_compare.md#what-did-delegation-change
