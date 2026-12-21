# Advanced control boundaries in web applications

Where would you look if a retry recorded the same action twice, a button appeared before it worked, or a cache returned the wrong page?
Start with [state and retries](#state-and-retries), [interface delivery](#interface-delivery) or [HTTP contracts](#http-contracts), depending on what went wrong.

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

:ref[table:continuity-designs] compares what a client carries forward and what the deployment must still provide.

| Continuity design           | What a later request carries             | Deployment obligation                                                                                     |
| --------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Hidden protocol session     | A session identifier                     | Route to the instance that owns it, or share the protocol-session state                                   |
| Explicit application handle | A resource handle such as `workspace_id` | Authorize the operation and resolve the referenced state from every eligible instance, or retain affinity |

::caption[Continuity designs and the deployment obligations they retain.]
::label[table:continuity-designs]

Suppose Alice selected workspace W1 earlier.
With a session ID alone the server must remember that selection.
With `workspace_id=W1` the request names it directly.

The distinction matters for agent tools too.
The `2026-07-28` revision of the Model Context Protocol (MCP) removed the initialization handshake and the Streamable HTTP `Mcp-Session-Id` header.
Servers must not infer protocol context from earlier requests on the same connection :citep[modelcontextprotocol2026spec].
An agent can still pass a workspace ID to a tool.
If only the server that created the workspace can resolve that ID, the next call still depends on reaching that server.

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

Identical responses are unnecessary.
For example, an API could return `204` after deletion and `404` on a retry because the resource is already absent; the intended removal still happened once.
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

The work-item lifecycle contains a useful transaction boundary.
A successful transition changes the current state and records the corresponding activity event.
If either write escapes alone, the activity feed and work item disagree.
Two decisions made from the same old state can produce two starts, visible in the history.
An early success reply risks a different failure: a crash can erase both writes.
The records agree, yet Alice can show a confirmation for work that disappeared.
If several replicas can accept the write, examine [what happens when they lose contact](#partitions-and-replicated-state).

### ACID transaction lab

The tracker marks an item finished but fails before it can record the completion event.
With separate writes, the item says “Finished” and the completion is missing from its history.
Switch to one transaction and compare the two records.
For concurrent requests, inspect the displayed stale-check program before comparing its read-committed and serializable histories; compare the conditional-write alternative separately.
For restart, keep the transaction fixed and change only whether acknowledgment precedes or follows the durable commit.

{{ import "site/includes/acid-transaction-lab.html" }}

The program traces execute no SQL and do not imply that every database implements an isolation level or durable commit in the same way.
In `persisted-retry/` in the [course workspace](/downloads/labs/course-workspace.zip), locate the unfinished receiver operation.
Where should its SQLite transaction begin and end to save the effect and receipt together?
What would the partial-write check catch that restarting a worker after a successful commit would miss?
For an implementation-specific claim, identify the real transaction boundary, constraints, isolation setting, acknowledgment point and documented failure model, then test the claimed property against that storage path.

### Model valid data combinations

A transaction constrains how a valid state change becomes durable.
Constructive data modeling asks which combinations ordinary code should be able to construct before that boundary is reached.
In _The Unreasonable Effectiveness of Constructive Data Modeling_, Alexis King describes defining the supported "positive space" with ordinary records and tagged variants, then using exhaustive case analysis where the language supports it :citep[king2026constructive].
King's earlier _Parse, Don't Validate_ frames a boundary check as a transformation that returns a more precise representation carrying what it learned rather than only reporting success :citep[king2019parse].
These are design arguments rather than comparative evidence, and the goal is not maximum type precision.

For the result of a state-transition decision, a loose record does not require the payload that each outcome needs:

```ts
type TransitionDecision = {
  accepted: boolean;
  next?: WorkItem;
  current?: WorkItem;
  event?: ActivityEvent;
  reason?: TransitionError;
};
```

It permits `accepted: true` without a next item or event, and `accepted: false` without a current item or reason.
Model the required payload for each branch instead:

```ts
type TransitionDecision =
  | { kind: "accepted"; next: WorkItem; event: ActivityEvent }
  | { kind: "rejected"; current: WorkItem; reason: TransitionError };
```

The discriminator makes each branch's required payload explicit, and narrowed type-checked code cannot treat a rejected decision as if it exposed a transition event.
It does not prove that the event matches the correct transition unless the inner types or constructor also enforce that relationship.
The value is an in-memory decision, not a durable fact.
Untrusted, untyped, or deserialized input crossing a boundary still needs runtime parsing.
Before committing a decision, the request path must authenticate and authorize the caller; the persistence operation must conditionally match the authoritative state or version, then atomically update the item and append the event.
Malformed deserialization, mutation, or unsafe casts can bypass the representation, while concurrency and retries can violate surrounding invariants even when each individual value is valid.

**Selected-invariant check.**
In the specification or acceptance material you maintain, show one broad record or result and one contradictory value it permits.
Replace it with a stack-native tagged union, sealed hierarchy, or guarded constructor.
Where the stack supports checked variants, add a compile-fail type fixture; add a runtime test for any parser or guarded constructor at a data boundary, and reuse an existing supported-behavior test.
Record one important invariant that remains enforced elsewhere, such as authorization or atomic concurrent transition.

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
The rebuild writes a separate summary and records its last processed position; the application can keep serving the old summary until the new one catches up to an agreed position and is verified.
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

[Rendering](/concepts/#rendering) and navigation do not explain how delivered HTML becomes interactive.
A server-rendered page may contain useful content while the browser still has to recover or load the behavior behind its controls.
That activation work affects payload size, client processing, first-interaction latency, and application structure.
Compare when the controls become usable under each approach in :ref[table:client-activation-approaches].

| Approach              | Activation unit                         | Main benefit                                           | Main constraint                                                  |
| --------------------- | --------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------- |
| Hydration             | Selected client component trees         | Reuses server HTML for interactive regions             | Runs client code to recover state and listeners                  |
| Progressive hydration | Ordered portions of a client tree       | Prioritizes important interaction                      | Selected client regions still require hydration                  |
| Islands architecture  | Explicit interactive regions            | Static HTML elsewhere; work can be deferred or avoided | Shared state, navigation, and communication across islands       |
| Resumability          | Serialized state and handler boundaries | Continues without replaying the application            | Serializable state and framework compiler or runtime constraints |

::caption[Client activation approaches and their principal trade-offs.]
::label[table:client-activation-approaches]

These approaches describe different choices about boundaries and activation, and they can be combined.
Islands can use hydration for their interactive regions.
A page can also combine server-only output with hydrated client components: [React Server Components](https://react.dev/reference/rsc/server-components) keep their implementation out of the browser bundle while composing their output with Client Components.

Islands partition a page into static and interactive regions and attach a loading strategy to each interactive region.
Resumability changes how execution crosses the server-client boundary: component boundaries, application state, and listener references are serialized into the delivered HTML so the browser can continue without replaying the application :citep[vepsalainen2024resumability].
A resumable framework can therefore create fine-grained islands automatically.

The strongest fit for explicit islands is an application with meaningful static regions and a smaller amount of separable interactivity.
Research on edge-powered islands found that work could be deferred or avoided, but also concluded that the benefit becomes harder to obtain as an application grows more dynamic and difficult to divide into independent portions :citep[vepsalainen2025islands].
Inter-island state, navigation, and communication then become architectural costs rather than incidental implementation details.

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

### Field note — Constrain generation around the hard part

::label[runtime-ui-generation-changes-the-control-boundary]

For [Slideotter](/case-studies/slideotter/), reliable layout was essential.
[Geometry](https://github.com/bebraw/slideotter/commit/f7d004f4), [text-fit](https://github.com/bebraw/slideotter/commit/684e4b7c), and [render-baseline](https://github.com/bebraw/slideotter/commit/79301707) checks appeared before the browser studio.

I let the model choose content and select a supported layout.
The application controlled geometry, spacing, overflow, and media placement.

::label[table:runtime-ui-control-boundary]

The [authoring plan](https://github.com/bebraw/slideotter/commit/24d335ec) put validation and approval on the server.
The [implementation](https://github.com/bebraw/slideotter/commit/fa56cd04) accepted only components the renderer already supported.

::label[descriptor-boundary-audit]

Preview and PDF export eventually shared [one renderer](https://github.com/bebraw/slideotter/blob/ab84d4ff679d485640c1774d20b86ad5a650d5a8/docs/adr/implemented/0015-dom-first-rendering-and-validation.md), so the author could inspect the layout the audience would see.

::label[show-the-context-behind-a-generated-view]

For a generated event form, decide which choices belong to the application.
A model could suggest labels while the application controls when submission is possible and how it reports acceptance.

## HTTP contracts

The examples below express the same work-item transition through four interaction styles.
Choose an exchange that fits your clients, [test the state and event they should observe](#executable-http-contracts), and [check what shared caches may reuse](#endpoint-and-cache-policy).

### Choose an application interaction style

An interface distributes knowledge between consumers and providers: which addresses or operations exist, how data is represented, what errors mean, and how either side can change independently.
The interaction styles in :ref[table:api-interaction-styles] can expose the same behavior while placing coupling in different locations.

| Style                  | What the consumer knows in advance                         | Where change pressure concentrates                         | Typical operational concern                         |
| ---------------------- | ---------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------- |
| Resource-oriented HTTP | Resource addresses, representations, methods, and statuses | Resource and representation compatibility                  | Caching, idempotency, pagination, and versioning    |
| Hypermedia-driven REST | Entry points, media types, and stable relation semantics   | Relation semantics and completeness of advertised controls | Link validity, client interpretation, and adoption  |
| GraphQL                | A typed schema and the fields needed for each operation    | Schema governance, field evolution, and deprecation        | Authorization, resolver behavior, and query cost    |
| RPC                    | Named methods and request or response message contracts    | Method and message compatibility                           | Deadlines, retries, idempotency, and streaming flow |

::caption[Application interaction styles and where each places coupling.]
::label[table:api-interaction-styles]

Resource-oriented HTTP uses the uniform method and status semantics of HTTP.
Hypermedia-driven REST adds links or controls so representations advertise available transitions; HATEOAS is therefore a REST constraint rather than a separate peer to REST :citep[fielding2000architectural].
[GraphQL](https://spec.graphql.org/September2025/) lets a consumer select a response shape against a typed schema.
[RPC](https://grpc.io/docs/what-is-grpc/core-concepts/) exposes named operations and explicit messages.
GraphQL and RPC commonly travel over HTTP, so transport and application interaction style remain separate choices.

Event streams, queues, webhooks, and publish-subscribe interfaces add another decision: communication can become asynchronous.
That can reduce temporal coupling while making delivery guarantees, ordering, replay, idempotency, and schema evolution explicit parts of the contract.

**Four ways to start work on item 42.** In each exchange, the client starts the item and retrieves its current state, title, workspace and available next action.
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

Requesting an assignee name requires a documented representation extension or another known resource request.
Resource URLs and HTTP methods alone do not give the client a discoverable workflow.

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

An advertised `assignee` relation can supply the next address, but the client must already understand that relation's meaning.
Changing a URL does not require client reconstruction when it actually follows the control; changing relation semantics still requires coordination.

**GraphQL.** The consumer knows the schema and selects the result fields; the transport status is separate from the operation's result and errors.

```text
mutation Start($id: ID!) {
  startWorkItem(id: $id) {
    item { id state title workspace { name } availableActions }
  }
}
variables: {"id":"42"}

result:
{"data":{"startWorkItem":{"item":{"id":"42","state":"in_progress","title":"Prepare room","workspace":{"name":"Course"},"availableActions":["complete"]}}}}
```

Adding `assignee { name }` changes the selection when that field is available.
The server still has to authorize and execute its resolver work; one endpoint is not a cost bound.

**RPC.** The consumer knows the service, method and message schema, often through a generated client.

```text
WorkItemService.StartWork({work_item_id: "42"})

=> WorkItemView {
  id: "42", state: IN_PROGRESS, title: "Prepare room",
  workspace_name: "Course", available_actions: [COMPLETE]
}
```

Returning an assignee name requires a compatible message change or another method call.
The function-like notation does not remove deadlines, ambiguous outcomes or retry obligations.

Use :ref[table:api-interaction-styles] to locate the consumer knowledge in each exchange.
No style wins every row: choose from consumers, change patterns, network conditions, tooling and ownership.

:::details[Optional exercise — Check whether an old consumer still works]

Preserve a runnable copy of the old consumer, including its response parser and the code that uses the result.
Add an optional field on the server and run that unchanged client against a fresh fixture.
Check its expected response and the state/event outcome; then make an intentionally incompatible change in a disposable copy and confirm that the check detects it.
This optional extension uses the contract exercise below and the existing project, rather than requiring four API implementations.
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
It can be run locally or in continuous integration, and a failure points to the request or assertion that no longer matches the implementation.
If implementations A, B, and C expose a compatible HTTP boundary and equivalent fixtures, use the same scenario with each instance’s base URL and test token.
These checks cover one successful transition; separate rejection, retry, and concurrency cases are needed to establish their corresponding guarantees.

Hurl does not replace browser testing: it checks the HTTP boundary, while a tool such as Playwright checks behavior through a browser, including rendering and interaction.
Although Hurl can repeat requests and assert response duration, a small contract scenario is not evidence that the system will behave well under representative load.
The common project specification does not require an HTTP API, so this technique is optional for implementations that expose one rather than a universal project requirement.

### Endpoint and cache policy

Use these details when automated demand or fragmented cache reuse is a relevant pressure in the [Architecture chapter](/chapters/architecture/).

**Automated consumers.** A crawler, integration, monitoring probe, authorized agent, and abusive bot can send technically similar HTTP requests while creating different value, cost, and risk.
Agents can traverse interfaces quickly, retry ambiguous failures, and act without a person inspecting every screen.
The same operation should retain its authoritative meaning whether invoked by a form, integration, or agent.
Architecture should therefore distinguish which representations are intentionally public, which actions require identity and authorization, which expensive paths need a quota or admission boundary, and which automated uses the product is willing to support.

::label[automated-consumers-change-demand-and-exposure]

The [Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309.html) lets a cooperating crawler discover access preferences in `/robots.txt`.
It is not authorization or a content-security boundary, and listing a path there makes the path discoverable.
Information that must remain private still needs an application-layer access control; public information should be designed with the assumption that a permitted consumer can copy it.

Rate limiting controls resource use rather than deciding whether every automated consumer is malicious.
An HTTP `429 Too Many Requests` response can explain the limit and carry `Retry-After`, but [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html#section-4) deliberately leaves the identity and counting policy to the application.
Limits based only on an IP address can group unrelated users or be distributed across many addresses, while limits tied to an account, tenant, capability, or costly operation require their own fairness and privacy decisions.

The [OWASP automated-threat catalog](https://owasp.org/www-project-automated-threats-to-web-applications/assets/oats/EN/OAT-011_Scraping) treats scraping as one form of automated use among several, and its practical implication here is to begin from the endpoint and intended outcome rather than from a generic “block bots” goal.
For one exposed path, record the legitimate consumers, information returned, authoritative action or cost triggered, likely abuse pattern, first useful signal, control point, acceptable false-positive cost, and recovery or override path.
Cache safe public reads, minimize exposed and retained data, protect expensive or consequential actions, and observe origin work per useful outcome before adding a challenge to every request.

**Cache identity.** Query parameters can fragment the [cache](/concepts/#cache) even when the response is identical.
For example, `/offer?utm_source=newsletter` and `/offer?utm_source=search` may serve the same page but occupy separate cache entries.
The proposed `No-Vary-Search` response header lets an origin declare which query parameters a supporting cache may ignore when matching URLs:

::label[query-parameters-and-cache-identity]

```http
No-Vary-Search: params=("utm_source" "utm_medium")
```

With this policy, differences in those campaign parameters can permit reuse of a stored response, while a content-changing parameter such as `colour` still distinguishes responses.
Unlike `Vary`, which selects responses using request headers, `No-Vary-Search` concerns the URL's query component.
It changes matching, without rewriting the URL or relaxing storage, freshness, or validation requirements.

List only parameters known to be safe to ignore so that new, unknown parameters still distinguish responses.
Identical HTML is insufficient if reuse would bypass required server processing, such as authorization or signature verification.
An ignored parameter also cannot be relied on to bypass the cache for debugging.
As of October 2026, the [HTTP Working Group specification](https://httpwg.org/http-extensions/draft-ietf-httpbis-no-vary-search.html) remains a draft: verify syntax and behavior in the target caches before relying on it.
Harry Roberts's [practical introduction](https://csswizardry.com/2026/05/better-browser-caching-with-no-vary-search/) develops the campaign-URL example further.

### HTTP cache directives and validators

When checking [the tracker’s cache policy](/chapters/architecture/#http-cache-control-is-application-policy), inspect the response that actually reaches each cache.
The [HTTP caching specification](https://httpwg.org/specs/rfc9111.html) distinguishes permission to store a response from permission to reuse it:

- `public` explicitly permits shared caching.
  An unqualified `private` limits storage to private caches.
- `max-age` sets the freshness lifetime.
  For shared caches, [`s-maxage`](https://httpwg.org/specs/rfc9111.html#cache-response-directive.s-maxage) overrides `max-age` and requires successful validation before stale reuse.
- `no-cache` permits storage but requires successful validation before reuse.
- `no-store` prohibits storing the response or using it to satisfy another request.
- `must-revalidate` prevents reuse of a stale response without successful validation.

Without an explicit lifetime, a cache may [estimate freshness](https://httpwg.org/specs/rfc9111.html#heuristic.freshness) for eligible responses.
The [`stale-while-revalidate`](https://httpwg.org/specs/rfc5861.html) extension can allow a cache to serve a stale response for a bounded period while checking for changes in the background.
`Vary` names request headers that affect selection of a stored response.
Each additional distinction can reduce reuse.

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
