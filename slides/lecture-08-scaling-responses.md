# Lecture 8: Scaling responses

## Presentation

```yaml
version: 1
title: "Lecture 8: Scaling responses"
start: l08-slide-01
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

## Slide: Which bottleneck should you tackle first?

```yaml
id: l08-slide-01
type: material
chapter: Compare
next: l08-slide-02
```

Lecture 8 · Compare

You doubled the number of servers, but users still wait just as long.
What would you measure next?

<!-- speaker-notes -->

Sources: course_plan.md; book/03_compare/08_scaling.md

## Slide: Which limit justifies a change?

```yaml
id: l08-slide-02
type: material
chapter: Compare
next: l08-slide-03
```

Start with an observed limit or a credible projection you can test.

1. What pressure changes?
2. Which part of the system reaches its limit first?
3. What would a user see when it does?
4. How would the proposed change help, and what would it cost?

If the limit is projected, say what observation would confirm or challenge it.

<!-- speaker-notes -->

Sources: book/03_compare/08_scaling.md

## Slide: Different bottlenecks justify different mechanisms

```yaml
id: l08-slide-03
type: material
chapter: Compare
next: l08-slide-04
```

| Observed boundary             | Candidate response                           |
| ----------------------------- | -------------------------------------------- |
| Repeated expensive reads      | Index, cache, or derive                      |
| One authoritative write path  | Partition, serialize, batch, or reduce work  |
| Slow non-critical work        | Queue and process asynchronously             |
| Dependency overload           | Limit, isolate, shed, or degrade             |
| Read locality or availability | Replicate with an explicit consistency model |
| Unequal tenants or consumers  | Quotas, admission control, and isolation     |
| Geographical latency          | Move suitable reads or computation closer    |

<!-- speaker-notes -->

Sources: book/03_compare/08_scaling.md

## Slide: Choose the smallest justified response

```yaml
id: l08-slide-04
type: material
chapter: Compare
next: l08-slide-05
```

Prefer a bounded change such as:

- one missing index;
- one cache with an invalidation rule;
- one idempotency boundary;
- one admission or rate policy;
- one queued effect;
- one isolation boundary;
- one graceful-degradation path.

Choose A, B, or C.
Preserve its accepted revision and baseline measurements.

<!-- speaker-notes -->

Sources: book/03_compare/08_scaling.md

## Slide: Did the change relieve the pressure?

```yaml
id: l08-slide-05
type: material
chapter: Compare
next: l08-slide-06
```

Run the common acceptance scenarios and the selected pressure before and after the change.
Keep the dataset, workload, environment, warm-up and repetition rules fixed.

For claims about sustained demand, queue growth or admission control, [schedule arrivals independently of completions](https://scalableweb.dev/project/procedures/#arrival-controlled-overload-and-recovery).
If you claim the service recovers, show what happens after arrivals stop.

Compare latency, throughput, errors, correctness and your resource-efficiency measure.
Link every repetition to its revision, including runs where the change made things worse.

Did the measurements support your prediction, challenge it or leave the question open?

<!-- speaker-notes -->

Sources: book/03_compare/08_scaling.md; specifications/03_compare.md

## Slide: What can a model tell us?

```yaml
id: l08-slide-06
type: material
chapter: Compare
next: l08-slide-07
```

**Application decision**

Would a larger connection pool help?
Suppose 40 checkouts finish per second and each holds a connection for 0.2 seconds on average.
In a stable interval, Little’s Law gives 8 busy connections on average.
Check the pool limit and observed waits before resizing it.

**Optional workflow example**

Would another agent shorten delivery?
If review takes 30% of a fixed task and must stay sequential, Amdahl’s Law caps ideal speedup at about 3.3×. If the question is how fast patches accumulate, model the review queue.

Use a model for one application decision in your project.
For delegation, check the handoffs, waits and corrections that actually occurred.

<!-- speaker-notes -->

Before showing this slide, ask whether a larger connection pool would help and whether another agent would shorten delivery.
“Which question is about average occupancy, and which is about the fastest we could finish a fixed amount of work? Which law would you reach for in each case?”

Sources: book/03_compare/08_scaling.md; specifications/03_compare.md#compare-one-agent-with-the-fleet; specifications/03_compare.md#analyze-the-three-applications

## Slide: Every response creates a new operational obligation

```yaml
id: l08-slide-07
type: material
chapter: Compare
next: l08-slide-08
```

Examples:

- a cache needs invalidation and cold-start behavior;
- a queue needs retry, deduplication, visibility, and backlog recovery;
- replication needs freshness and conflict rules;
- partitioning needs routing and rebalancing;
- rate limiting needs identity, fairness, and useful rejection behavior.

Exercise one failure or recovery case the change introduces.
For a cache, what does a reader see immediately after an update?

<!-- speaker-notes -->

Sources: book/03_compare/08_scaling.md

## Slide: Compare checkpoint

```yaml
id: l08-slide-08
type: material
chapter: Compare
```

- Repeat the primary pressure on C.
  Compare the result with A and B.
- Show how one formal model informed an application decision and what your measurements support.
- For the response you tried on A, B or C, show the before-and-after measurements and what happened when you exercised its new failure or recovery case.
- Deploy the revision you select after the experiment on a [host your team chooses](https://scalableweb.dev/appendices/hosting/).
  A free tier is fine.
  Rerun the shared baseline workload and explain what differed from the local run.

**Lecture 9:** Bring a result or open question.
Nothing is due.
**Lecture 10:** Present your choice and submit frozen C and [final evidence](https://scalableweb.dev/project/compare/#final-comparison) together by 23\:59 Helsinki time.

<!-- speaker-notes -->

Sources: course_plan.md; specifications/03_compare.md
