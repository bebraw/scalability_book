# State, contracts and failure boundaries

If a retry records the same action twice, start with [state and retries](#state-and-retries).
For a button that appears before it works, see [interface delivery](#interface-delivery).
For a cache that returns the wrong page, check the [HTTP contracts](#http-contracts).

## State and retries

Alice clicks **Start** on a task.
One server records the change, but its reply never reaches her browser.
The browser retries and a different server receives the request.
What would that server need to know to return the original result without recording a second start?

### Stateless requests still depend on state

A stateless server can process Alice’s retry without remembering an earlier conversation with her browser.
It can still consult a shared database.
Three identifiers answer different questions:

- **Which task?** The task ID tells the server what to look up.
- **Which attempt?** A new request ID lets the team trace the retry separately from the original request.
- **Which action?** The browser sends the same command ID on both attempts so the server can recognize one click.

None of these identifiers tells the server whether Alice may start the task.
It must authenticate the caller and check access to the task on each request.

### What survives a retry on another server?

Suppose Alice’s first request carries command ID `C7`.
The server saves the task’s new state, its activity event and the result for `C7` in [one transaction](#preserve-durable-invariants-with-transactions).
The second server can now look up `C7` in the shared store, verify that the caller, workspace, operation and arguments match, and return the saved result.
What would happen if the first server kept the result only in memory?

The second server could see that the task had started.
It couldn’t tell from that fact alone whether Alice’s first attempt succeeded or someone else started the task.
That distinction matters if the application promises to tell Alice whose action succeeded.

Now suppose Bob has permission to record events elsewhere in the same organization but has no access to Alice’s workspace.
Knowing its ID doesn’t let him write there.
If the workspace is later archived and becomes read-only, even Alice’s **new** command should fail with a result such as `workspace_archived`.
For a matching retry of `C7`, check her current permission to read the receipt.
If she still has it, return the original success without another write.
Across the original request, the retry and both rejected writes, the history should show one start.

### Distinguish HTTP method semantics from domain retry safety

For each method in :ref[table:http-method-properties], what can a client infer about retries from the method alone?
In [RFC 9110, sections 9.2.1–9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2), **safe** means the client requests no state change, while **idempotent** means repeating the request preserves its intended server effect.

| Method          | Safe? | Idempotent by method semantics? |
| --------------- | ----- | ------------------------------- |
| `GET`, `HEAD`   | Yes   | Yes                             |
| `PUT`, `DELETE` | No    | Yes                             |
| `POST`          | No    | No general guarantee            |

::caption[Selected HTTP methods and their standardized properties.]
::label[table:http-method-properties]

A `DELETE` request asks the server to remove a resource, so it’s unsafe in the HTTP sense.
It can still be idempotent.
The server might confirm deletion with `204 No Content` and answer a retry with `404 Not Found` because the resource is already absent.
The replies differ, yet the intended removal happened once.
The RFC also permits incidental effects such as an access-log entry per request.
In Alice’s case, recording exactly one activity event for the transition is part of the promise to the user.

A `POST` command can have an application-specific retry guarantee.
For Alice’s command ID to work as an [idempotency key](/concepts/#idempotency), the server must also handle two attempts arriving at once.
If both check for `C7` before either saves it, what prevents both from applying the change?
One option is to enforce uniqueness in the shared store as part of the transaction.
After a uniqueness conflict, roll back the losing attempt and read the winner’s committed receipt in a fresh transaction.
Check access and compare the command details before returning that same result.
Specify how long the server retains the result and what happens if a caller reuses the key with different arguments.
[Appendix D](/appendices/durable-workflows/#audit-the-effect-boundary) follows a retry across a service boundary where the caller’s transaction cannot protect the receiver.

**Try it with a request from your own application.**
Which effects should happen once, and which records would you expect to see for every attempt?
What would the client need to know before retrying automatically?
The [retry exercise](/chapters/reality/#exercise-pressure-retries) lets you check that distinction on a task transition.

### Preserve durable invariants with transactions

A database transaction groups operations into one unit with four commonly named properties: atomicity, consistency, isolation, and durability, or ACID :citep[haerder1983recovery].
**Atomicity** means the operations commit together or not at all.
**Consistency** means a committed transaction leaves the data within its declared [invariants](/concepts/#invariant); the database cannot invent those application rules, so they still have to be expressed through constraints, guarded writes, or validated domain logic.
**Isolation** describes how concurrent [transactions](/concepts/#transaction) are allowed to observe and affect one another.
The exact guarantee depends on the selected isolation level rather than on the mere presence of a transaction.
**Durability** means a successful commit survives the failures covered by the storage system's contract.

When Alice starts a work item, the tracker has two writes to commit together: the new state and the corresponding activity event.
If either write escapes alone, the activity feed and work item disagree.

Even if the writes stay together, two decisions made from the same old state can produce two starts, visible in the history.
An early success reply risks a different failure: a crash can erase both writes.
The records agree, yet Alice can show a confirmation for work that disappeared.
If several replicas can accept the write, examine [what happens when they lose contact](#partitions-and-replicated-state).

### ACID transaction lab

The tracker marks an item finished but fails before it can record the completion event.
With separate writes, the item says “Finished” and the completion is missing from its history.
Switch to one transaction and compare the two records after the same failure.

Now change one condition at a time:

- **Concurrent requests.** Two handlers check the same old state before writing.
  Keep the displayed program fixed and compare the histories under read committed and serializable isolation.
  Then try the alternative that checks the state as part of the write.
- **Restart.** Keep the transaction fixed and change only whether the server acknowledges success before or after the durable commit.
  Compare the confirmation Alice sees with the records that survive the restart.

{{ import "site/includes/acid-transaction-lab.html" }}

The program traces execute no SQL and do not imply that every database implements an isolation level or durable commit in the same way.
In `persisted-retry/` in the [course workspace](/downloads/labs/course-workspace.zip), locate the unfinished receiver operation.
Where should its SQLite transaction begin and end to save the effect and receipt together?
What would the partial-write check catch that restarting a worker after a successful commit would miss?
For an implementation-specific claim, identify the real transaction boundary, constraints, isolation setting, acknowledgment point and documented failure model, then test the claimed property against that storage path.

### Model valid data combinations

Suppose a transition result has an `accepted` flag and optional fields for the next item, event and rejection reason.
What prevents a caller from receiving a success with no event?
A tagged union makes each outcome carry its own required fields:

```ts
type TransitionDecision =
  | { kind: "accepted"; next: WorkItem; event: ActivityEvent }
  | { kind: "rejected"; current: WorkItem; reason: TransitionError };
```

A caller that checks `kind` can use the fields in that branch.
The type still allows a well-formed event for the wrong work item.
Which check would reject that pairing before commit?
What would you validate if the decision arrived as JSON?

### Partitions and replicated state

The [Scaling chapter](/chapters/scaling/#partitions-force-an-operational-choice) asks which operations a service can still support when replicas lose contact.
The proof and lab below examine a design that replicates authoritative reads and writes across those nodes.
The CAP result is narrower than a general slogan about balancing consistency and availability.
For a distributed read-write object in an asynchronous network, a network [partition](/concepts/#partition) can prevent a design from guaranteeing both atomic consistency and an available response from every non-failing node :citep[gilbert2002brewer].
Here **atomic consistency**, or **linearizability**, means each operation appears to take effect at one instant between its invocation and response, in an order that respects real time.
If a write completes before a read begins, that read must see the written value or a later write in that order.
**Availability** means every request to a non-failing node eventually completes with a response allowed by the object's contract; this guarantee does not impose a latency bound.
The model permits a partition that never heals.
Waiting for the link to return could leave a request unanswered forever, even though availability allows any finite delay.

**A register proof.** Consider a register initially holding `0`, replicated at nodes L and R, with communication between them partitioned:

::label[a-register-proof]

1. In execution A, no write occurs and a client reads at R.
   A valid read returns `0`.
2. In execution B, a client writes `1` at L and receives success, then another client begins a read at R.
   Linearizability requires `1`, since no later write occurs.
3. R has received no message about the write, so its local observations can be identical in A and B.
   Returning `0` violates B; guessing `1` violates A.
   Waiting indefinitely for communication sacrifices availability, and refusing the read does not fulfill the register's read contract.

Requiring L to wait before acknowledging the write moves the availability loss to the write; it does not remove the conflict.
This is the indistinguishability argument behind the impossibility result :citep[gilbert2002brewer].

A system that requires a majority quorum may preserve one history by rejecting or delaying a request that reaches an isolated minority.
A system that accepts writes on both sides may keep responding, but the replicas can diverge and later need domain-specific reconciliation.
Neither label chooses the right policy on its own.
The decision depends on which operations may be stale, rejected, delayed, merged, compensated, or repaired without violating the domain.

### CAP partition lab

Split one region from a two-region majority and apply the same two work-item transitions under both policies.
Inspect the replies before healing the network: reconciliation can change stored state, but it cannot retract a success that a user already observed.

{{ import "site/includes/cap-partition-lab.html" }}

The lab models one write invariant and a fixed topology; preserving that invariant alone does not establish linearizability for every read and write.
Linearizability's real-time ordering is also distinct from **ACID atomicity**, which concerns a transaction taking effect entirely or not at all.
Real systems need explicit definitions for reads as well as writes, failure detection and timeouts, quorum membership, leases, conflict resolution, and the consistency guarantee exposed to clients.

### Rebuild a view without repeating its effects

A retained event history can support several derived views when it records the inputs needed to compute them.
:citet[kreps2013log] explains how deterministic processing of the same ordered history reconstructs state.
Changing the computation can instead produce a new view from that history.

Suppose a workspace dashboard currently counts all activity and now needs separate counts for started and completed work.
An illustrative retained fixture contains `E1: work_started`, `E2: work_completed`, and `E3: work_started`, all for workspace `W1` in that order.
Replaying those records through the new aggregation gives two starts and one completion.

How can the dashboard keep serving readers during the rebuild?
Write a separate summary and record its last processed position.
Keep serving the old summary until the new one catches up to an agreed position and passes verification.

Suppose `E4` arrives during verification.
If the new summary is verified through `E3`, switch readers to that version and have its worker resume strictly after its saved `E3` checkpoint.
Commit the effect of `E4` and the new checkpoint together.

Recomputing the summary must not resend the notifications originally triggered by those events.
Keep the projection that updates the summary separate from notification delivery.
If delivery itself needs recovery, its durable record and receiver-enforced idempotency belong to the effect boundary described in [Appendix D](/appendices/durable-workflows/#durable-execution-preserves-coordination-progress).
Rebuilding derived data and resuming a workflow are different uses of history.

Record the event identities, workspace, type, schema and aggregation versions, ordering, retained starting point, and acceptable summary lag.
Expired or incomplete records may prevent a rebuild; the course tracker's activity history does not necessarily contain every work-item field or permission.
Name which views the retained facts support and who owns their rebuild and freshness.

## Interface delivery

A form can be visible before it is ready to submit.
Follow the form from the first HTML response to the moment a user can submit it.

### Activate delivered interfaces

Compare when the controls become usable under each [activation strategy](/concepts/#rendering) in :ref[table:client-activation-approaches].

| Approach              | Activation unit                         | Main benefit                                           | Main constraint                                                  |
| --------------------- | --------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------- |
| Hydration             | Selected client component trees         | Reuses server HTML for interactive regions             | Runs client code to recover state and listeners                  |
| Progressive hydration | Ordered portions of a client tree       | Prioritizes important interaction                      | Selected client regions still require hydration                  |
| Islands architecture  | Explicit interactive regions            | Static HTML elsewhere; work can be deferred or avoided | Shared state, navigation, and communication across islands       |
| Resumability          | Serialized state and handler boundaries | Continues without replaying the application            | Serializable state and framework compiler or runtime constraints |

::caption[Client activation approaches and their principal trade-offs.]
::label[table:client-activation-approaches]

A page can combine these strategies.
An island can use hydration to make one region interactive while the surrounding text stays static.
If two islands edit the same item, which one learns about a change first, and how does the other find out?

**Trace one control.** Use :ref[table:client-activation-approaches] to compare one server-rendered event form:

Suppose this form has no native submission path.
Until the handler is ready, the submit button is disabled and a click sends nothing.
Compare that choice with a form whose first click triggers loading or submits directly to the server.

::label[follow-one-control-from-html-to-interaction]

```text
HTML arrives → content can be displayed → required behavior becomes available
             → user submits → handler validates → authoritative result renders
```

For hydration, identify which client tree runs to recover state and listeners before the submit handler is ready.
For an island, identify the region and the event that triggers its loading; the island may still hydrate.
For resumability, identify the serialized state and handler reference that permit continuation without replaying the application.
A delayed dynamic import by itself does not establish resumability.

:::details[Optional exercise — Trace a form from the initial HTML to submission]

Before inspecting a real page, predict which work runs before the first interaction and which work the interaction may wait for.
Use one production build of your chosen project: preserve the initial HTML, inspect its network and execution records, then submit the form and verify the accepted result.
Record the activation strategy, state owner and communication path you can support from those records.
One inspected build does not compare frameworks, and this exercise does not require implementing several frameworks or assuming typical transfer sizes.
:::
::label[trace-a-form-to-submission]

For a generated event form, decide which choices belong to the application.
A model could suggest labels while the application controls when submission is possible and how it reports acceptance.

## HTTP contracts

Who decides which URL the client should use to start a work item?
Choose an exchange that fits your clients, [test the state and event they should observe](#executable-http-contracts), and [check what shared caches may reuse](#endpoint-and-cache-policy).

### Choose an application interaction style

What does a client have to know in advance about the server’s addresses, operations, data formats and errors?
The interaction styles in :ref[table:api-interaction-styles] can expose the same behavior, yet a change of address may require a client update in one style and leave another client working as before.

| Style                  | What the consumer knows in advance                         | Where change pressure concentrates                         | Typical operational concern                         |
| ---------------------- | ---------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------- |
| Resource-oriented HTTP | Resource addresses, representations, methods, and statuses | Resource and representation compatibility                  | Caching, idempotency, pagination, and versioning    |
| Hypermedia-driven REST | Entry points, media types, and stable relation semantics   | Relation semantics and completeness of advertised controls | Link validity, client interpretation, and adoption  |
| GraphQL                | A typed schema and the fields needed for each operation    | Schema governance, field evolution, and deprecation        | Authorization, resolver behavior, and query cost    |
| RPC                    | Named methods and request or response message contracts    | Method and message compatibility                           | Deadlines, retries, idempotency, and streaming flow |

::caption[Application interaction styles and where each places coupling.]
::label[table:api-interaction-styles]

[GraphQL](https://spec.graphql.org/September2025/) and [RPC](https://grpc.io/docs/what-is-grpc/core-concepts/) can both use HTTP.
Knowing the transport alone tells you little about what a client must know in advance.

**Two ways to start work on item 42.** Compare a client that constructs the request with one that follows a control supplied by the server :citep[fielding2000architectural].
These compact exchanges are illustrative contracts, not executed requests or interchangeable protocol definitions.
Every server still owns authorization, lifecycle validation and the atomic state-and-event commit.

::label[compare-four-annotated-exchanges]

**Resource-oriented HTTP.** The consumer knows the route, PATCH representation and state vocabulary in advance.

```http
PATCH /work-items/42
Content-Type: application/json

{"state":"in_progress"}

HTTP/1.1 200 OK
Content-Type: application/json

{"id":"42","state":"in_progress","title":"Prepare room","workspace":{"id":"w7","name":"Course"},"allowedTransitions":["done"]}
```

What happens to this client if the server moves transitions to a separate endpoint?

**Hypermedia-driven REST.** The consumer knows the entry resource and the media type's `start` relation, including its POST semantics; it follows the advertised address.

```http
GET /work-items/42

HTTP/1.1 200 OK
Content-Type: application/vnd.course.work-item+json

{"id":"42","state":"open","_links":{"start":{"href":"/actions/start-42"}}}

POST /actions/start-42

HTTP/1.1 200 OK
Content-Type: application/vnd.course.work-item+json

{"id":"42","state":"in_progress","title":"Prepare room","workspace":{"id":"w7","name":"Course"},"_links":{"complete":{"href":"/actions/complete-42"}}}
```

If the server changes `/actions/start-42`, a client that follows `start` can still find the operation.
What if the address stays the same but the meaning of `start` changes?

:::details[Optional exercise — Check whether an old consumer still works]

Preserve a runnable copy of the old consumer, including its response parser and the code that uses the result.
Add an optional field on the server and run that unchanged client against a fresh fixture.
Check its expected response and the state/event outcome; then make an intentionally incompatible change in a disposable copy and confirm that the check detects it.
:::
::label[check-an-old-consumer]

### Executable HTTP contracts

An API description becomes more durable when representative requests and expected responses are executable.
[Hurl](https://hurl.dev/) expresses HTTP sessions in plain text and can assert status codes, headers, and response bodies without depending on the application's implementation language.
For example, check that moving a work item into its active stage updates its state and records one corresponding activity event.
The routes and JSON below are illustrative; adapt them to the application's public contract.
Before each run, seed workspace `workspace-9` with an `open` work item `item-42` and no `work_started` event for that item.
Configure the local test server to recognize the synthetic bearer token `fixture-student-7` as `student-7` and grant that user access to the workspace.
The server checks permission on each request and records the actor from the authenticated identity, not from a name supplied in the JSON body.

```text
POST {{base_url}}/work-items/item-42/transitions
Authorization: Bearer {{test_token}}
Content-Type: application/json
{
  "to": "in_progress"
}

HTTP 200

GET {{base_url}}/work-items/item-42
Authorization: Bearer {{test_token}}

HTTP 200
[Asserts]
jsonpath "$.id" == "item-42"
jsonpath "$.state" == "in_progress"

GET {{base_url}}/events?workItemId=item-42&type=work_started
Authorization: Bearer {{test_token}}

HTTP 200
[Asserts]
jsonpath "$.items" count == 1
jsonpath "$.nextCursor" == null
jsonpath "$.items[0].type" == "work_started"
jsonpath "$.items[0].workItemId" == "item-42"
jsonpath "$.items[0].workspaceId" == "workspace-9"
jsonpath "$.items[0].actor" == "student-7"
```

Save the scenario as `lifecycle.hurl` and supply the local instance's base URL and test token:

```sh
hurl --test --variable base_url=http://localhost:3000 --variable test_token=fixture-student-7 lifecycle.hurl
```

This integration test assumes that both reads see the committed transition immediately.
For repeatable results, reset the fixture before each run, isolate it from other writers and control any external dependencies.
If the activity feed updates asynchronously, poll until the agreed deadline instead of assuming the first read is current.
A passing check covers one successful HTTP transition.
What would you add to catch a duplicated event after a retry?
Use a browser test to check what the person who clicked **Start** actually sees.

### Endpoint and cache policy

**Automated consumers.** Suppose a team dashboard polls the feed every second.
What happens to a quota per IP address if a classroom shares one public address?
An HTTP [`429 Too Many Requests`](https://www.rfc-editor.org/rfc/rfc6585.html#section-4) response can include `Retry-After`.
The server still checks access to the workspace on every request.
::label[automated-consumers-change-demand-and-exposure]

**Cache identity.** Compare `/feed?category=urgent` with `/feed?category=all`.
What happens if the [cache](/concepts/#cache) uses only the path?
Which other inputs could change the response even when the URLs match?
::label[query-parameters-and-cache-identity]

Try two accounts with different permissions on the same workspace.
Before sharing a cached response, check who may receive it and whether a cache hit would bypass a required access check.

### HTTP cache directives and validators

When checking [the tracker’s cache policy](/chapters/architecture/#http-cache-control-is-application-policy), inspect the response that actually reaches each cache.
The [HTTP caching specification](https://httpwg.org/specs/rfc9111.html) distinguishes permission to store a response from permission to reuse it.
For instance, `no-cache` allows storage but requires validation before reuse, while `no-store` prohibits storage.
See [MDN’s caching guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) for freshness and shared-cache rules.

Suppose the origin includes `ETag: "v7"` with a summary.
To validate that copy, the cache can send `If-None-Match: "v7"`.
For an otherwise successful `GET` with [this single condition](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.2), the origin uses weak comparison: `W/"v7"` matches `"v7"` even if the bodies differ byte for byte.
A match yields `304 Not Modified` without the body.
A mismatch yields `200 OK` with the current body.
An access denial takes precedence over a matching tag.
If neither an `ETag` nor a `Last-Modified` validator is available, the cache may have to fetch the full response again.

## Use the boundary that matches the risk

Start with a failure you need to prevent.
If a retry produces a second activity event, check where the command key and the event commit together.
If a form appears before it can accept input, trace its activation in the browser.
If a cache reuses the wrong response, compare its key with the inputs that selected the representation.
Choose the smallest boundary that makes the relevant decision observable and enforceable.
