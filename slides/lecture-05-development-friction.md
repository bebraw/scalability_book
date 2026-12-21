# Lecture 5: Development friction

## Presentation

```yaml
version: 1
title: "Lecture 5: Development friction"
start: l05-slide-01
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

## Slide: Why are simple changes sometimes so hard?

```yaml
id: l05-slide-01
type: material
chapter: Challenge
next: l05-slide-02
```

Lecture 5 · Challenge

The edit took five minutes.
It reached users two days later.
Where did the time go?

<!-- speaker-notes -->

Sources: course_plan.md; book/02_challenge/05_friction.md

## Slide: What did you expect a newcomer to do?

```yaml
id: l05-slide-02
type: material
chapter: Challenge
next: l05-slide-03
```

Reopen an Establish diary entry or project decision about setting up, changing or checking A.

1. What did you expect, and why?
2. What did you actually see in a review, your own work or another team’s demonstration?
3. Which expectation will you keep, revise or test in B?
   If the question is still open, what would help settle it?

Record your response in your private lecture diary.
Choose what to share in discussion.

<!-- speaker-notes -->

Sources: lecture_plan.md#5-development-friction; specifications/grading.md#participation-and-learning-diary-3-points-per-lecture

## Slide: Where does the filter change stall?

```yaml
id: l05-slide-03
type: material
chapter: Challenge
next: l05-slide-04
```

The tracker now lets people filter events by category.
A reviewer wants to check what happens to events saved before categories existed.

- Recreating one old event takes twelve minutes.
- Running the query takes seconds.
- With the filter off, the old event disappears.

Where did the time go?
What would the team miss if it skipped the check?

<!-- speaker-notes -->

Sources: book/02_challenge/05_friction.md

## Slide: Make the failure easier to reproduce

```yaml
id: l05-slide-04
type: material
chapter: Challenge
next: l05-slide-05
```

Save two events as test data.
One predates categories and the other has a category.

- With the filter off, the check expects both events.
- With the matching category selected, it expects only the categorized event.

On the next fresh checkout, how long does it take to reproduce the original failure?
What evidence would convince you the fixture helped?

<!-- speaker-notes -->

Sources: book/02_challenge/05_friction.md

## Slide: The newcomer path is an architectural test

```yaml
id: l05-slide-05
type: material
chapter: Challenge
next: l05-slide-06
```

Follow the other team’s instructions from a fresh checkout of their frozen revision.

- Can you get the application running?
- Where would you look for the code behind one behavior?
- What did the authors know that a newcomer might miss?

If setup fails, explain where you got stuck and use what you can inspect.

<!-- speaker-notes -->

Sources: book/02_challenge/05_friction.md; specifications/project_procedures.md#review-another-team-s-application

## Slide: Would you make the same decision again?

```yaml
id: l05-slide-06
type: material
chapter: Challenge
next: l05-slide-07
```

Choose one of your team’s architecture decision records (ADRs).

1. How did the other team address the same problem?
2. What would it take to use your approach there?
   Try a small change if it helps.
3. Which assumptions would make you reconsider your choice?

Share a short review with evidence.
If your thinking changed, append a note to your ADR.

<!-- speaker-notes -->

Sources: book/02_challenge/05_friction.md; specifications/00_common_project.md

## Slide: Improve the feedback path with the largest justified payoff

```yaml
id: l05-slide-07
type: material
chapter: Challenge
next: l05-slide-08
```

Possible responses include:

- one supported setup command;
- clearer architecture or feature guidance;
- faster focused tests;
- stable fixtures and demonstration data;
- errors that name the violated contract;
- smaller integration boundaries;
- an explicit recovery or rollback path.

Check the response against the bottleneck you observed.
If you defer the change, explain why and record the next check.

<!-- speaker-notes -->

Sources: book/02_challenge/05_friction.md

## Slide: Challenge checkpoint

```yaml
id: l05-slide-08
type: material
chapter: Challenge
```

**While building B**, keep one concrete friction finding in the evidence index. Record what you observed, how you responded and what happened, or why you chose a follow-up.
An unchanged or worse result still counts as evidence.

**After B freezes**, complete the phase record with the review you wrote and the one you received.
Explain what you learned from the feedback and what you would change.

<!-- speaker-notes -->

Sources: specifications/00_introduction.md#submit-each-phase-in-stages; specifications/project_procedures.md#engineering-explanation; specifications/02_challenge.md
