# Worked example: Establish evidence index

This fictional team used one session for its representative task and its architecture example.
The filenames below stand in for the team’s own links.
The files and results are illustrative.
In your index, link your actual records and identify any gaps.
See [good and excellent entries for the same task](/chapters/scalable-development/#what-makes-a-good-evidence-entry).

**Authorship.** The agent drafted the handlers and initial tests.
We designed the failure check, corrected the transaction, ran the measurements and wrote the conclusions.

## Setup and provenance

- Team Birch · A · `birch-a.zip` · `7c4a0b81d3f26e9ca179b50527d14ee892b14816`.
- `setup.md`: requirements `2026-12-v18`, fictional department profile A1, model Large-A via the course gateway, one Codex session at a time, delegation and fallback disabled.
  Other settings matched A1.
- `starter-manifest.json`: original starter revision and hashes.
  We kept Node, added SQLite storage to the stateless stub and wrote application tests.
  The smoke check only verified startup.
- `README.md`: installation, disposable store, reset, seed and test commands.

## Effort and representative task

- `usage.csv`: 31 hours elapsed, 19 active person-hours across the team.
  The gateway reported 92,400 input and 8,100 output tokens including retries.
  We used tokens as the resource measure.
  No departmental price was available.
- `tasks.md`, Start at `ab318dc`, same A1 setup: “Start an initial item and save exactly one start event.” We used the state rule in `application.md` and the transaction decision in ADR-002 to design the failure check.
- `start.log`: 18 minutes elapsed, 31 active person-minutes, 4,800 input and 620 output tokens included in the totals above.
  Mia ran `node --test tests/start.test.mjs` against a fresh store each time.

Jo and Mia expected rollback.
Lee spotted two commits in the agent’s handler and predicted the first would survive an event failure.
Mia forced that failure on item 17 and read back an active item with zero start events.
Jo moved the commit after both writes.
Mia repeated the check: initial, zero start events.
Without the fault: active, one start event.
We accepted the fix because the second check ruled out a handler that always rejects starts.
Simultaneous starts remain untested.

## Product and measurement evidence

- `walkthrough.md` and `tests.log`: two workspaces, lifecycle, invalid transitions, filters, summary and restart passed locally.
  Filtering for creations hid item 17’s start and kept its creation.
- `load.mjs` and `baseline.json`: we modelled a shift change because people start work together. ADR-003 explains why we varied concurrency instead of history size.
  We restored the same synthetic shift and replayed the same 350 requests per trial. Three trials per condition let us check whether the direction repeated, but tell us little about rare delays.
  Timed from sending the HTTP request to reading the full response.
  Writes acknowledge commit.
  Our script checked state and event history after each write.
- `baseline.json` covers the frozen revision.
  At four workers, p95 latency was 12, 14 and 13 ms and throughput was 495, 481 and 489 valid operations/s.
  At sixteen, p95 was 31, 29 and 34 ms and throughput was 775, 791 and 762 valid operations/s.
  All 2,100 measured operations matched expectations, including expected rejections.
  No timeouts.
  Peak server memory was 74 MiB.
- We completed more work per second at sixteen workers, but p95 latency more than doubled.
  We need a breakdown by operation before blaming the writes.

## Engineering explanation

`architecture.md` traces Start from the button through the handler to the SQLite transaction in `startItem`.
The feed reads committed events.
ADR-002 and the session above explain why we kept the writes together.
An asynchronous event writer would shorten the request but could leave readers seeing an active item without its history.

## Peer reviews

`review-given.md`: we compared ADR-002 with Pine’s queued writer at `c287e9a`.
Their worker can retry after a crash.
We kept the transaction because our feed must reflect a successful start immediately.
`review-received.md`: Ash followed the README from a clean copy and asked what happens if two users start the same item.
We linked the check that sends both requests and verifies that the feed shows one start event.

## Establish additions

- First working loop: create a workspace and list it after restart.
  We deferred search.
  ADR-001 explains why we chose SQLite and when we would revisit it.
- **Runtime prediction:** more concurrent users would increase waiting on writes. Latency rose under pressure, but we would need lock timings to distinguish contention from other delays.
- **Contributor prediction:** adding a transition could leave the summary out of date because it has its own state list.
  Check whether a teammate has to edit both lists.
  A shared definition would reduce duplication but couple the summary to lifecycle changes.
- **Workflow:** the agent handled the successful start.
  Our first brief described only success, which may explain why its tests missed rollback.
  We added “If either write fails, save neither” for the next task.
  The transaction covers these database writes; it cannot ensure the client receives the reply.
