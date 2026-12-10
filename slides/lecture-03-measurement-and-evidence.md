# Lecture 3: Measurement and evidence

## Presentation

```yaml
version: 1
title: "Lecture 3: Measurement and evidence"
start: l03-slide-01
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

## Slide: How can we measure web applications and development workflows?

```yaml
id: l03-slide-01
type: material
chapter: Establish
next: l03-slide-02
```

Lecture 3 · Establish

A number becomes evidence only after its question and boundary are clear.

<!-- speaker-notes -->

Sources: course_plan.md; book/01_establish/03_benchmarking.md

## Slide: Should the tracker rank contributors?

```yaml
id: l03-slide-02
type: material
chapter: Establish
next: l03-slide-03
```

A team lead asks the Work Activity Tracker to rank each person's contribution by counting the items they marked finished.
In a fictional week, Ari marked three items finished and Kim marked one.
Kim also reviewed and helped unblock all three of Ari's items outside the tracker.

What does the count establish?
What would you ask the lead before agreeing to build the ranking?

If the lead wants to know where to offer help this afternoon, what could the item states and timestamps tell them?
What would they still need to ask someone?

<!-- speaker-notes -->

Sources: book/01_establish/03_benchmarking.md#should-the-tracker-rank-contributors

## Slide: Runtime evidence needs shared vocabulary

```yaml
id: l03-slide-03
type: material
chapter: Establish
next: l03-slide-04
```

| Concept      | Meaning                                                  |
| ------------ | -------------------------------------------------------- |
| Load         | Work offered to the system                               |
| Throughput   | Work completed per unit of time                          |
| Latency      | Time one unit of work spends in the system               |
| Errors       | Work that fails or produces an unacceptable result       |
| Saturation   | A constrained resource approaches or reaches its limit   |
| Resource use | CPU, memory, storage, network, energy, or spend consumed |

<!-- speaker-notes -->

Sources: book/01_establish/03_benchmarking.md

## Slide: Which requests counted?

```yaml
id: l03-slide-04
type: material
chapter: Establish
next: l03-slide-05
```

| Run | Outcomes for 20 offered requests               |
| --- | ---------------------------------------------- |
| A   | 18 responses in 40 ms, two responses in 240 ms |
| B   | 18 responses in 40 ms, two timeouts at 300 ms  |

The dashboard uses nearest-rank p95 for completed responses.
Users want a response in under 120 ms.
Calculate p95 and count how many requests met the goal in each run.

An assistant summarizes these results as “The change improved service for users.”
Would you publish that conclusion?
Write one sentence the measurements support.

<!-- speaker-notes -->

Sources: book/01_establish/03_benchmarking.md#which-requests-counted

## Slide: Logs, metrics, and traces answer different questions

```yaml
id: l03-slide-05
type: material
chapter: Establish
next: l03-slide-06
```

**Logs** preserve discrete events and explanations.

**Metrics** summarize behavior over time.

**Traces** connect work across boundaries and dependencies.

Observability is the ability to investigate relevant internal state from available signals—not the number of dashboards installed.

<!-- speaker-notes -->

Sources: book/01_establish/03_benchmarking.md

## Slide: Little’s Law checks whether averages agree

```yaml
id: l03-slide-06
type: material
chapter: Establish
next: l03-slide-07
```

L = λW

If 20 events arrive each second and each spends 0.5 seconds in the system:

**L = 20 × 0.5 = 10 events in progress on average**

Use the relationship only over a stable observation window with a clearly defined boundary.

It checks consistency; it does not identify the cause of delay.

<!-- speaker-notes -->

Sources: book/01_establish/03_benchmarking.md

## Slide: Run the shared baseline on A, B and C

```yaml
id: l03-slide-07
type: material
chapter: Establish
next: l03-slide-08
```

| Closed-loop profile | Operations | Concurrent workers | Repetitions  |
| ------------------- | ---------: | -----------------: | ------------ |
| Warm-up             |        100 |                  1 | 1 unmeasured |
| Steady              |        500 |                  4 | 3 measured   |
| Higher concurrency  |        200 |                 16 | 3 measured   |

Reset and reseed after warm-up and before each measured repetition.
Keep the operation mix, timing boundary and deadlines consistent.
Record environment differences, outcomes, and the resource proxy alongside latency. [Shared workload and reporting rules](https://scalableweb.dev/project/procedures/#shared-baseline-workload)

<!-- speaker-notes -->

Sources: book/01_establish/03_benchmarking.md; specifications/00_common_project.md

## Slide: Freeze A before Lecture 4

```yaml
id: l03-slide-08
type: material
chapter: Establish
next: l03-slide-09
```

**Group.** One member submits the source archive, full revision, setup and checks, and available evidence.
Include the shared baseline and two claims.
Define one repeatable primary pressure.
Run it if feasible and label any projection.

**After the freeze.** Audit the assigned revision.
Add the audit evidence, your response to the audit of A, and the completed index to the same group record by the evidence deadline.

**Individual.** Submit your lecture diaries and self- and peer-assessment in your private portfolio by its published deadline.

[Establish checklist](https://scalableweb.dev/project/establish/) · [Submission stages](https://scalableweb.dev/project/introduction/#submit-each-phase-in-stages)

<!-- speaker-notes -->

Sources: specifications/01_establish.md; specifications/00_introduction.md#submit-each-phase-in-stages; specifications/project_procedures.md#submit-one-evidence-bundle-per-phase

## Slide: Challenge · What will you test in B?

```yaml
id: l03-slide-09
type: material
chapter: Establish
```

On **1 February**, start a fresh tracker with the approved small model and one coding agent at a time.
Bring A’s specification and decision log.
Build B’s code in a clean directory.

Choose one design decision you want to test.
If two clients start the same work item at once, what state and event history should you see?

Repeat A’s baseline and primary pressure on B.
Which observation would make you revise your design? [Challenge brief](https://scalableweb.dev/project/challenge/)

<!-- speaker-notes -->

Sources: specifications/02_challenge.md#starting-conditions; specifications/02_challenge.md#apply-runtime-pressure; specifications/project_procedures.md#start-each-implementation-fresh
