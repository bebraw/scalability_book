# Optional course workload runner

This runner supports earlier editions of the [Work Activity Tracker baseline](https://scalableweb.dev/project/requirements/2026-12-v20/procedures/#shared-baseline-workload) and instructor demonstrations.
From edition `2026-12-v21`, teams [design their own benchmark](https://scalableweb.dev/project/procedures/#measure-the-application).
The runner schedules operations and writes a report.
**You supply an adapter** that calls your tracker and checks what it saved.

Unpack the [runner ZIP](https://scalableweb.dev/downloads/project/benchmark-runner.zip) and open `benchmark/` with Node.js 24 or newer.
No dependency installation is needed.
Run `npm test` here to check the runner with synthetic adapters.
To measure your application, [try one write](#try-one-create-operation), [implement the adapter](#adapter-contract), then [run the baseline](#run-the-baseline).

## Try the runner first

From `benchmark/`, run:

```sh
node cli.mjs --diagnostic example-adapter.mjs practice.json
```

Expect 20 valid results, including two checked rejections.
The [example adapter](example-adapter.mjs) uses a tiny in-memory tracker to show all six methods.
Its summary counts items and its resource measurement covers only the serialized events.
Its results cannot count toward your project.

Try the same command with your adapter and a new filename before a full run.
**Both commands reset the fixture.
Use a disposable store.** A diagnostic exercises all operation types with one worker.
It cannot establish baseline performance or concurrency safety.

### If you get stuck

- **File already exists:** keep the earlier attempt and choose a new report path.
- **Wrong item or missing workspace:** check the mapping from fixture keys to application IDs after each reset.
- **Fewer than 20 valid results:** find the first unexpected status in `runs[0].observations`.
  Check the operation with the same ID in `operations`.
- **All operations valid but verification failed:** inspect `verification.checks` and compare the stored events with the accepted writes.
- **Outstanding work:** stop or isolate it before resetting.
  A missing reply does not tell you whether the write committed.

## Try one create operation

Use a disposable workspace in a local test instance.
Adapt [example-create.mjs](example-create.mjs) to your route, payload and response.
The example expects HTTP 201 and a JSON item after the application commits the item and its creation event together.

Start `node` in this directory and paste the following, replacing the workspace ID and server URL:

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

`{ outcome: "valid" }` means the receipt contained an item ID and matched the workspace, title, actor and initial state.
Check that the tracker shows the item and its creation event exactly once.
**Check storage before retrying a failed request.** The write may have succeeded even if the reply was lost.

## Adapter contract

Export `async function createAdapter()` from your `.mjs` file.
Return an object with `metadata` and the six methods below.
Pass each `signal` to requests and waits.
An abort leaves the write outcome uncertain.

Set these `metadata` fields to nonempty strings:

- Adapter: `name`, `version`.
- Build: `implementation`, `commit`, `environment`, `configuration`.
- Measurement: `boundary`, `persistence`, `retryPolicy`, `cachePolicy`.
  Describe what the timed response proves and how you handle retries and caches.

Use `metadata.requirementVersion` to record the instructor-assigned edition.
The report’s `protocolVersion` identifies the workload.
For older reports with a fixed `requirements: "2026-10-v2"`, check the team’s shared specification for the assigned edition.

Implement these methods:

- `reset(fixture, {signal})`: Once previous work has stopped, replace only the isolated test data.
  Create all implied events and map fixture keys to real workspace and item IDs.
- `execute(operation, {signal})`: Call the application and check its response.
  Return `{outcome: "valid"}` or `{outcome: "expected_rejection"}` after the checks below.
- `quiesce({signal})`: Return `true` only when outstanding work cannot affect the next reset.
  Otherwise the suite stops.
- `reconcile(operations, {signal})`: Return an array of `{id, outcome, detail?}` for uncertain writes.
  Use `committed`, `not_committed` or `unresolved`.
- `verify({fixture, operations, observations, reconciliation, signal})`: Return `{checks: [{name, ok, detail?}]}` with boolean results.
  Check stored items, events, filters and summaries for missing or unexpected changes.
- `resource({signal})`: Measure the application’s resource use.
  Return `{name, unit, kind, value, boundary}` with kind `cumulative` or `gauge`.

Inspect `makeFixture()` and `makeOperations()` in [protocol.mjs](protocol.mjs) for the exact inputs.
Handle `feed`, `summary`, `create`, `start`, `finish` and `reject` in `execute`.
For `create`, reuse `executeCreate(baseUrl, workspaceIds, operation, context)` with the map populated by `reset`.
For `reject`, try finishing an initial item directly.
Check the rejection **and** unchanged item and history before returning `expected_rejection`.

## Run the baseline

From this directory, substitute your adapter path and a **new report filename** for each attempt:

```sh
node cli.mjs /path/to/your-adapter.mjs /path/to/new-report.json course-2026
```

The CLI reserves the file and saves each completed repetition.
Read any warnings first.
For example, `steady-2` means the second steady repetition.
Find that `runKey` in `runs` and inspect `observations` for individual operations, `verification.checks` for stored results and `reconciliation` for uncertain writes.
If a create times out, look up its unique title and creation event after outstanding work stops.
If you cannot establish what happened, record `unresolved`.
The terminal shows rounded profile medians.
Link the JSON report directly in your evidence index for the full results.

Exit `1` indicates a command or execution failure.
Exit `2` means the run was incomplete, an operation or check failed, or resource evidence was missing.
Keep partial and failed reports and explain any rerun.

## Fixed procedure

Each repetition starts with eight workspaces of 50 items each (20 initial, 15 active, 15 finished), their events and four actors.
Reset and reseed even after warm-up.

| Profile            | Operations | Maximum concurrency | Repetitions |
| ------------------ | ---------: | ------------------: | ----------: |
| Warm-up (excluded) |        100 |                   1 |           1 |
| Steady             |        500 |                   4 |           3 |
| Higher concurrency |        200 |                  16 |           3 |

The mix is 30% feed, 15% summary, 20% create, 15% start, 10% finish and 10% reject.
Feed reads split evenly between unfiltered, workspace-filtered and event-type-filtered reads.
Transitions and rejections use distinct targets.

Each worker waits for completion or timeout before sending the next operation.
Do not retry in the adapter.
The defaults are 10 seconds per operation and five minutes per repetition.
You can change either without prior approval using the `operationTimeoutMs` and `runDeadlineMs` options of `runBaseline`.
Record the limits and why you changed them, and keep failed runs.
Match limits for direct comparisons or explain how different cutoffs limit your conclusions.

## Read the report

- **Latency** runs from dispatch until `execute` returns its checked result.
  A timeout gives a lower bound.
  Keep receipt timings even if later storage checks fail.
- **Throughput and p95** use valid completions, including checked rejections.
  For each repetition, p95 is the sorted latency at rank `ceil(0.95 × n)`.
  Each profile reports the median throughput and median p95 across repetitions.
  A repetition with no valid completions makes the profile’s median p95 unavailable.
- **Follow-up checks** for outstanding work, uncertain writes, stored results and resources have separate deadlines outside operation latency.
  Report missing evidence explicitly.
- **Resources** measure the application, not the runner.
  State whether follow-up checks are included.
  Cumulative counters use the difference between readings; gauges show the final reading, not a peak.

Compare runs with matching hardware, configuration and measurement boundaries.
[Read your first baseline](https://scalableweb.dev/chapters/benchmarking/#read-your-first-baseline) explains how to interpret failures alongside timings.

## Scope

This is a closed-loop baseline.
To study sustained demand, queue growth or admission control, [schedule arrivals independently of completions](https://scalableweb.dev/project/procedures/#arrival-controlled-overload-and-recovery).
Label custom trials separately and keep the required baseline.
Before summarizing trials, check the exact revision, conditions and repetition count for each group.
