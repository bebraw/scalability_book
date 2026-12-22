# Lecture 10 · Compare presentations on Zoom and course recap

## Presentation

```yaml
version: 1
title: "Lecture 10 · Compare presentations on Zoom and course recap"
start: l10-slide-01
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

## Slide: Lecture 10 · Compare presentations on Zoom

```yaml
id: l10-slide-01
type: material
chapter: Compare
next: l10-slide-02
```

**Monday 22 March 2027, 10\:15–12\:00 Helsinki time.**
Find the Zoom link, your breakout room and your team’s turn in [MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783).

Share your screen and use your final evidence index to explain one decision across builds A, B and C.
Which result changed or confirmed your decision? [Compare brief](https://scalableweb.dev/project/compare/)

Choose the [questions from Lecture 9](https://scalableweb.dev/slides/lecture-9/#your-team-s-compare-presentation) that fit your experience, in any order.
From 10\:20 to 11\:20, your TA leads a breakout room of five teams.
You have **six minutes to present and four for questions**.
Slides are optional.

## Slide: Joint reflection · What did another team see?

```yaml
id: l10-slide-02
type: material
chapter: Compare
next: l10-slide-03
```

**11\:20 · Main room.** Each TA shares one discovery and one difficulty that several teams encountered.

Which finding surprised you?
Would you expect the same result in your own build?
What would you check first?

## Slide: Course recap · What did it take to scale?

```yaml
id: l10-slide-03
type: material
chapter: Compare
```

**11\:35 · Lecturer’s recap.** Questions at 11\:55.

**Establish.** What could a user do with the tracker, under what load and with what result?
A baseline gives you a starting point for the next comparison.

**Challenge.** Which assumption broke when the pressure changed?
Trace the result back to a decision about where work happens or who owns the data.

**Compare.** Where did delegation save time, and where did it add work?
Follow a change through integration and human acceptance.

If you had another week, which decision would you revisit first?
What evidence would change your mind? [Learning where to look](https://scalableweb.dev/chapters/recap/#learning-where-to-look)

**Frozen C and final evidence together:** 22 March, 23\:59. **Private portfolio:** 24 March, 23\:59 Helsinki time.
**Recommended diary reflection:** What would you answer differently since Lecture 1, and why?

<!-- speaker-notes -->

After the breakout rooms, use two contrasting results from the teams to connect application performance with the work of changing the application.
Return to the two perspectives from Lecture 1 and close with the limits of what the three builds can establish.

Sources: book/03_compare/09_recap.md; lecture_plan.md#10-compare-presentations-on-zoom
