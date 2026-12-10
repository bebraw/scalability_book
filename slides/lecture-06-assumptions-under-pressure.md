# Lecture 6: Assumptions under pressure

## Presentation

```yaml
version: 1
title: "Lecture 6: Assumptions under pressure"
start: l06-slide-01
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

## Slide: Which web application assumptions fail under pressure?

```yaml
id: l06-slide-01
type: material
chapter: Challenge
next: l06-slide-02
```

Lecture 6 · Challenge

Which assumption would you revisit when a queue keeps growing or a retry produces a second event?

<!-- speaker-notes -->

Sources: course_plan.md; book/02_challenge/06_reality.md

## Slide: Pressure reveals hidden assumptions

```yaml
id: l06-slide-02
type: material
chapter: Challenge
next: l06-slide-03
```

Common examples:

- requests do not overlap;
- retries are rare or harmless;
- one instance owns the relevant state;
- data remains small and uniformly useful;
- dependencies fail together or recover quickly;
- every tenant behaves similarly;
- automated demand is cooperative;
- delayed work eventually completes once.

<!-- speaker-notes -->

Sources: book/02_challenge/06_reality.md

## Slide: Repeat the primary pressure and investigate correctness

```yaml
id: l06-slide-03
type: material
chapter: Challenge
next: l06-slide-04
```

Repeat A’s **primary pressure** on B with the same workload and procedure where practical.
Record any difference that limits the comparison.

For one bounded **correctness or recovery case**, predict the outcome and check what actually happens.
Would you accept the result?
Evidence from the engineering session can serve here.

For example, two clients attempt the same transition.
Which state and activity events should they observe?

<!-- speaker-notes -->

Sources: book/02_challenge/06_reality.md; specifications/02_challenge.md

## Slide: Failed assumptions point toward response patterns

```yaml
id: l06-slide-04
type: material
chapter: Challenge
next: l06-capacity
```

| Failed assumption                   | Candidate response               |
| ----------------------------------- | -------------------------------- |
| Reads and writes need the same path | Separate read and write models   |
| A request can wait for all work     | Queue or defer non-critical work |
| Retries are harmless                | Idempotency and deduplication    |

<!-- speaker-notes -->

Sources: book/02_challenge/06_reality.md

## Slide: Which assumption fails at capacity?

```yaml
id: l06-capacity
type: material
chapter: Challenge
next: l06-slide-05
```

| Failed assumption                    | Candidate response                            |
| ------------------------------------ | --------------------------------------------- |
| All consumers deserve equal capacity | Quotas, admission control, or isolation       |
| Demand remains below capacity        | Backpressure, rate limiting, or load shedding |
| Every feature must remain available  | Graceful degradation                          |
| All historical data stays hot        | Index, derive, archive, or delete             |

<!-- speaker-notes -->

Sources: book/02_challenge/06_reality.md

## Slide: How does the other tracker handle the same request?

```yaml
id: l06-slide-05
type: material
chapter: Challenge
next: l06-slide-06
```

Open your frozen Establish build and the frozen A your team audited.
Try one operation on both, such as reading a workspace summary.

- **Measure.** Match the data, load and measurement boundary.
  Which requests completed, and how long did they take?
- **Explain.** Ask an approved agent to trace the peer’s request path read-only.
  Check its explanation against code, a trace or another run.
- **Apply.** What did you learn from a difference or similarity?
  What will you check in B?

Keep one short entry in B’s evidence index. [Peer benchmark activity](https://scalableweb.dev/chapters/reality/#activity-and-project-evidence)

<!-- speaker-notes -->

Sources: book/02_challenge/06_reality.md#activity-and-project-evidence; specifications/02_challenge.md#benchmark-an-unfamiliar-implementation; specifications/grading.md#participation-and-learning-diary-3-points-per-lecture

## Slide: Does the observed wait fit Little’s Law?

```yaml
id: l06-slide-06
type: material
chapter: Challenge
next: l06-slide-07
```

Suppose a queue averaged **120 waiting jobs** and **8 jobs started service per second**.
If arrivals and starts balanced over that window, the implied average wait is **120 ÷ 8 = 15 seconds**.

In A **or** B, choose one boundary.
For the same window, record average work in progress (_L_), average completion rate (_λ_) and average time observed inside (_W_).

Were arrivals and completions balanced?
Does _L ≈ λW_ fit your observations?

<!-- speaker-notes -->

Sources: book/02_challenge/06_reality.md; specifications/02_challenge.md#apply-runtime-pressure

## Slide: Retry safety belongs at the effect boundary

```yaml
id: l06-slide-07
type: material
chapter: Challenge
next: l06-slide-08
```

Retries can duplicate externally visible effects even when the request handler looks correct.

Trace:

**request identity → command identity → attempt → effect receiver → recorded outcome**

Ask where duplicate work can be recognized, which operation is safe to repeat, and how a late success is reconciled after a timeout.

<!-- speaker-notes -->

Sources: book/02_challenge/06_reality.md; book/04_appendices/D_durable_workflows.md

## Slide: Compare A and B without inventing attribution

```yaml
id: l06-slide-08
type: material
chapter: Challenge
next: l06-slide-09
```

Separate:

- **observation:** what the evidence shows;
- **plausible explanation:** what may have produced the difference;
- **alternative explanation:** stack, hardware, scope, learning, or noise;
- **next check:** evidence that would discriminate between explanations.

Two implementations do not establish a universal model or tool ranking.

<!-- speaker-notes -->

Sources: book/02_challenge/06_reality.md; specifications/02_challenge.md

## Slide: Bring the A–B comparison to lecture 7

```yaml
id: l06-slide-09
type: material
chapter: Challenge
next: l06-slide-10
```

Freeze B before lecture 7 with its setup instructions, validation steps and available evidence.

Which result changed your view of B’s architecture?
Use the repeated pressure or correctness case to explain one response you would choose and the new failure or recovery obligation it brings.
In B, the response may still be a design hypothesis.

What else could explain the difference between A and B?

<!-- speaker-notes -->

Sources: lecture_plan.md#7-challenge-presentations; specifications/02_challenge.md#apply-runtime-pressure; specifications/00_introduction.md#submit-each-phase-in-stages

## Slide: Compare · How will you check the handoff?

```yaml
id: l06-slide-10
type: material
chapter: Challenge
```

On **1 March**, start C in a clean directory.
Use two independent agent runs in sequence.

**First run.** Implement a work-item transition.
Hand over the revision and the expected state and event history.

**Second run.** Exercise the transition through the running tracker.
If the event is missing, correct the revision, rerun the check and have a teammate decide whether to accept it.

How did time and review effort compare with B? [Compare brief](https://scalableweb.dev/project/compare/)

<!-- speaker-notes -->

Sources: specifications/03_compare.md#what-did-the-fleet-build; specifications/03_compare.md#what-did-delegation-change
