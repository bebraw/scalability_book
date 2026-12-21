# Optional course workload runner

This runner implements the fixed [Work Activity Tracker baseline](https://scalableweb.dev/project/procedures/#shared-baseline-workload).
Students may use it or build another runner under the same protocol.
It schedules and measures logical operations; a small application-specific adapter exercises and validates the real application and persistence path.
The runner contains no reference application or preferred storage schema.

Node.js 24 or newer is required; there are no package dependencies.

```sh
npm test
node cli.mjs /path/to/your-adapter.mjs /path/to/new-report.json course-2026
```

Choose a new output file for each attempt.
The CLI reserves it before starting, checkpoints completed repetitions through atomic file replacement, retains failed and partial runs and exits with code 2 when results are incomplete or checks/resources are missing.
Inspect the report rather than treating an exit code or checklist as a grade.
Preserve reports from unsuccessful attempts and disclose why another attempt was made.

`protocolVersion` identifies the workload the runner implements.
To record the course edition in the same report, set `metadata.requirementVersion` in your adapter to the edition your instructor assigned.
Older reports always wrote `requirements: "2026-10-v2"`.
For those reports, look up the assigned edition in the team's shared specification.

## Try one create operation

Start with a disposable workspace in a local test instance of your tracker.
[The example](example-create.mjs) sends a real request and checks the receipt.
Adapt its route, payload and response fields to the interface your team built.
The application in this example returns HTTP 201 and a JSON item after committing its creation event and item together.

From the runner directory, open `node` and enter the following.
Substitute the URL of your test instance and the ID of your disposable workspace.

```js
const { executeCreate } = await import("./example-create.mjs");
const { makeOperations } = await import("./protocol.mjs");
const operations = makeOperations(20, "first-check", "first-check");
const create = operations.find(
  (op) => op.kind === "create" && op.workspaceKey === "workspace-01",
);
const workspaceIds = new Map([["workspace-01", "your-workspace-id"]]);
await executeCreate("http://localhost:3000", workspaceIds, create, {
  signal: AbortSignal.timeout(10_000),
});
```

A valid result means the response contained an item ID and matched the requested workspace, title, actor and initial state.
Open the tracker and check that the item and its creation event appear once.
If the receipt check fails, inspect the stored outcome before trying again.
A write can succeed even when its response is lost.

For the full baseline, populate `workspaceIds` in `reset`.
In your adapter’s `execute(operation, context)`, handle `operation.kind === "create"` by returning `executeCreate(baseUrl, workspaceIds, operation, context)`.
The runner then times the call and records the outcome.
Add your other operations and the checks below for the full workload.

For example, `dispatchedAtMs: 12` and `latencyMs: 38` mean the runner dispatched the operation 12 ms into the repetition and the adapter returned 38 ms later.
If the adapter checked only the receipt, a `valid` result tells you the receipt passed those checks.
If reconciliation later reveals a missing creation event, keep the receipt timing and report the failed storage check.
See [Read your first baseline](https://scalableweb.dev/chapters/benchmarking/#read-your-first-baseline) for how to interpret the run.

## Fixed procedure

The fixture is eight workspaces with fifty items each: twenty initial, fifteen active and fifteen finished, plus their implied events and four deterministically distributed actors.
`protocol.mjs` defines stable fixture keys and a seeded operation sequence; the adapter maps keys to actual identifiers.
Transition and rejection operations use distinct existing targets so the baseline does not create same-item contention.

| Profile                                   | Operations | Maximum concurrency | Repetitions |
| ----------------------------------------- | ---------: | ------------------: | ----------: |
| Warm-up, excluded from measured summaries |        100 |                   1 |           1 |
| Steady                                    |        500 |                   4 |           3 |
| Higher concurrency                        |        200 |                  16 |           3 |

Reset and reseed before each profile/repetition, including after warm-up.
The mix is 30% feed, 15% summary, 20% creation, 15% start, 10% finish and 10% expected unsupported transitions.
Feed reads divide evenly among unfiltered, workspace-filtered and event-type-filtered reads.
Each worker dispatches its next logical operation only after the previous operation completes or reaches its deadline.
The default limits are ten seconds per operation and five minutes per repetition; library overrides require the instructor's advance agreement for a comparison.
There are no adapter retries in the baseline.

The report retains operations, observations, failures, censored outcomes, queued work, write reconciliation, post-run checks and an application resource proxy.
Valid latencies include expected rejections only after unchanged state and history are checked.
The p95 is the nearest-rank observation at `ceil(0.95*n)` and is conditional on valid completion; a timeout is a lower bound, never a successful completion latency.
The report keeps each measured repetition, with read, write and expected-rejection counts shown separately.
For each profile it takes the median of the repetitions’ throughput values and the median of their p95 latencies.
If any repetition has no valid completions, the profile’s median p95 is unavailable.
Do not rank hardware, APIs and browser-visible boundaries as if their conditions were controlled.

## Adapter contract

Export `async function createAdapter()` returning these properties and methods.
The operation context contains an `AbortSignal`; pass it to external requests and bounded waits.
An abort does not establish that an application write was cancelled.

| Property or method                                                    | Required responsibility                                                                                                                                             |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `metadata`                                                            | Nonempty strings for `name`, `version`, `implementation`, `commit`, `environment`, `configuration`, `boundary`, `persistence`, `retryPolicy`, `cachePolicy`         |
| `reset(fixture, {signal})`                                            | Quiescently replace only the isolated synthetic fixture; map stable workspace/item keys to real identifiers and record all implied creation/transition events       |
| `execute(operation, {signal})`                                        | Exercise the actual application, validate its response and return `{outcome: "valid"}` or the specifically checked `{outcome: "expected_rejection"}`                |
| `quiesce({signal})`                                                   | Establish that outstanding work cannot contaminate the next reset and return literal `true`; an unproven result stops the suite                                     |
| `reconcile(operations, {signal})`                                     | Return each uncertain write's `id`, outcome `committed`, `not_committed` or `unresolved`, and optional explanatory `detail`                                         |
| `verify({fixture, operations, observations, reconciliation, signal})` | Return `{checks: [{name, ok, detail?}]}` covering actual state, events, filters and summaries, including missing and unexpected changes                             |
| `resource({signal})`                                                  | Observe the application resource proxy, returning `{name, unit, kind, value, boundary}` with kind `cumulative` or `gauge`; unavailable observations remain explicit |

This is a conceptual shape, not a required API design for the application itself:

```js
export async function createAdapter() {
  return {
    metadata: {
      name: "my-application-adapter",
      version: "1",
      implementation: "implementation-A",
      commit: "the-full-submitted-revision",
      environment: "the-actual-runtime-and-hardware",
      configuration: "published-config-version-and-actual-deviations",
      boundary: "request-to-validated-acknowledged-result",
      persistence: "what-the-acknowledgement-establishes",
      retryPolicy: "no-adapter-retries; application-policy-described",
      cachePolicy: "actual-reset-and-cache-policy",
    },
    // Implement the six methods above for your real application.
  };
}
```

`makeFixture()` and `makeOperations()` export the precise payloads for inspection.
Operations have `id` and `kind`, plus relevant `workspaceKey`, `itemKey`, `title`, `actor`, `state` or `eventType`.
Kinds are `feed`, `summary`, `create`, `start`, `finish`, `reject`.
The `reject` case targets an initial item with a direct finish attempt; validate its rejection and unchanged item/events inside the timed logical operation.
Never acknowledge a request as valid merely because it returned HTTP 200.

Quiescence, reconciliation, resource observations and correctness checks occur outside the reported operation-latency window, and have their own bounded observation deadline.
The resource boundary must say whether these observations are included; cumulative counters use after minus before, while gauges report the observed final value and are not labeled as a peak.
Do not substitute the runner's own memory or CPU for the application's resource use.
If verification or reconciliation is unavailable, retain the missing evidence rather than inventing a successful check or a zero.

## Scope

The runner implements the closed-loop baseline only.
For claims about sustained demand, queue growth, or admission control, use a generator that can schedule arrivals independently of completions. [Project evidence requirements](https://scalableweb.dev/project/procedures/#arrival-controlled-overload-and-recovery)
Custom pressure tooling may reuse this protocol module, but diagnostic runs with different counts or conditions must be labeled and do not replace a required baseline.
Before a full custom run, try the summary on a small trial.
Check that it selects the exact implementation revision and condition, and counts the expected repetitions for each group.
For example, a summary for a concurrency limit of 2 should exclude runs with a limit of 20.
The tests use explicitly synthetic adapters to test scheduling and reporting; their observations are not application performance evidence.
