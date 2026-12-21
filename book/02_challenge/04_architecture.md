# Where should work happen and state live?

How much freedom do you have to move work between the browser, the network edge and the server?
What limits that freedom when several parts of the application keep copies of the same data?

We’ll trace reads and writes to see where work happens and who can confirm a change.
Then we’ll compare ways to render pages and reuse earlier results, paying particular attention to what readers see while copies disagree.

## A conceptual model: separate roles from locations

Two people open a task tracker.
One reads the latest activity while the other starts a task.
A nearby cache might serve the activity list without contacting the database.
Who can confirm that the task has started, and what must happen before the application tells the user it succeeded?

Labels such as “serverless application” and “single-page application” describe only part of a request's path.
For the feed read and the task start, identify the four architectural roles in :ref[table:web-architecture-roles] before deciding where the work should run.

| Role                                              | Question it answers                                      | Typical examples                                                       |
| ------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------- |
| Consumer                                          | Who or what expresses intent and observes the result?    | A person using a browser, an integration, a crawler, or an agent       |
| Representation                                    | What crosses a boundary to make state or action visible? | HTML, JSON, an image, a stream, a form, or a hypermedia control        |
| Execution                                         | Where is behavior evaluated?                             | A build process, browser, physical server, cloud service, or edge node |
| [Authoritative state](/concepts/#state-authority) | Which component decides and preserves the current truth? | An application service, database, event log, or external system        |

::caption[Four roles that remain useful as web deployment locations change.]
::label[table:web-architecture-roles]

One machine can perform several roles, and several machines can share a role.
In an HTTP exchange, an intermediary can forward a request to the **origin server** that serves the requested resource.
A cluster can perform the origin-server role.
In web security and HTTP URI terminology, an **origin** is the normalized scheme, host, and port tuple, such as `https`, `example.org`, and `443` ([RFC 9110, section 4.3.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-4.3.1)).
CDN discussions also use “origin” as shorthand for the upstream origin server or backend; this placement alone does not identify the authoritative data store.
Likewise, an edge function may execute application logic without becoming the authority for the data it reads.

In the tracker, `GET /events` asks for a representation.
A browser [cache](/concepts/#cache), an edge cache, or the origin may supply it, depending on the freshness policy.
An origin serving a cached summary tells us where the read ran.
Which store could settle a dispute about the count?

To start a task, a teammate submits a form in the browser.
The form data travels in `POST /work-items/item-42/transitions`.
The application server checks the transition and the database preserves the item and event.
Before confirming success, the application must commit the state change and its matching activity event together.
A derived summary may catch up later if its freshness policy allows it.

### Trace a request across its commit boundary

The browser sends `POST start(K)`, where `K` identifies this start-work operation.
The API authorizes and validates the request, then asks the persistent store to commit the state change, activity event, and result for `K` together.

{{ import "site/includes/commit-boundary-figure.html" }}

The browser knows that it did not receive confirmation; it cannot infer that the mutation failed.
A retry with the same logical-operation key can return the stored result when the receiver atomically preserves that key and effect.
With separate writes, a crash after the effect but before the receipt leaves the next server looking up `K` and finding nothing.
Repeating the operation could apply it twice.
Name the owner of authorization, the transaction and the retry result before drawing a deployment diagram.
The route and retry contract are examples; the project permits another interface with the same required behavior.

{{ import "exercise:architecture-outcome" }}

:::details[Optional exercise — Check what survives a worker restart]

Open `persisted-retry/README.md` in the [course workspace](/downloads/labs/course-workspace.zip).
Here the receiver owns the effect and its receipt; the worker, like the browser above, is the caller.
The worker keeps its own completion record.
Predict what each side will have on disk if the worker stops after receiving confirmation but before recording completion.
Implement the missing receiver function, then inspect both records before restarting the worker.
Which record tells you whether the effect happened?
:::
::label[check-what-survives-a-worker-restart]

### Automated consumers change demand and exposure

If a tracker exposes a public feed, a crawler and a teammate refreshing the page can make the same request at very different rates.
An expensive public read may need a quota even when its readers all have permission to see it.
For the event tracker, a public summary might be cached while event writes require an authorized actor and a bounded request rate.
Cooperative crawling rules such as `robots.txt` do not enforce access control.
[Appendix B](/appendices/advanced-web-boundaries/#automated-consumers-change-demand-and-exposure) develops crawler policy, rate-limit identity, and an endpoint review.

> **Sustainability angle**
>
> Placement determines resource flow.
> Chatty APIs, unnecessary round trips, duplicated computation, oversized payloads, heavy client bundles, aggressive polling, and poorly targeted edge execution all turn architectural choices into recurring resource use.
> Check whether moving work relieves the measured bottleneck within the team’s privacy and cost constraints.

## Choose where work runs

An origin-centered application can begin with one server handling requests and storing data.
Separating presentation, application logic, and data into three tiers separates responsibilities; it does not require three machines.
Cloud hosting and edge functions give you more places to handle a request.
For a write, identify which component commits the change and how it can recover the data after a failure.
Use :ref[table:web-placement-choices] to trace which responsibilities stay with the application as you move the work.

| Placement choice            | Pressure it can address                                                 | Obligation to examine                                                     |
| --------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Owned or hosted server      | Predictable workload, hardware control, or data locality                | Capacity planning, replacement, and recovery                              |
| Replaceable cloud instances | Variable demand and automated provisioning                              | Startup delay, quotas, shared state, and downstream saturation            |
| Managed service             | Limited team capacity for operating a database, queue, or storage layer | Provider limits, consistency, cost, export, and recovery contracts        |
| CDN and programmable edge   | Repeated delivery, distant consumers, or early request rejection        | Cache correctness, execution limits, and distance to authoritative writes |

::caption[Placement choices, the pressures they address, and the work they retain.]
::label[table:web-placement-choices]

These choices can coexist in one application.
The [NIST definition of cloud computing](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf) describes how you can draw on a shared pool of resources and release them as demand changes.
Which resource needs to grow?
If the database is already committing writes as fast as it can, adding application servers may just leave more requests waiting for a commit.

A session, upload, or job kept only on one replaceable instance can disappear or become unreachable from the next request.
Show where that state survives and which dependency saturates first.

A [CDN](https://www.rfc-editor.org/rfc/rfc6392.html) moves reusable representations close to consumers; a programmable edge also runs bounded request handling there.
The event tracker can deliver public assets and a cached summary near users while keeping event writes beside the authoritative database.
If an edge function must contact that database on every request, the long trip remains.
Choose placement from reuse, locality, trust, and operational capacity, and show managed dependencies and provider boundaries in the diagram.

### HTTP provides a stable seam

[HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html) define a stateless request-response protocol in which clients act on resources through messages and receive status information and representations in return.
The protocol intentionally hides how a service is implemented behind a uniform interface.
It also allows intermediaries—proxies, gateways, and tunnels—to participate between the user agent and origin.
Those properties let deployment topology change without requiring every consumer to understand the new arrangement.

A request method communicates intent, the target identifies what the request concerns, headers carry metadata and control information, and the response status describes the result.
Correct use of safe and idempotent methods, validators, cache metadata, authentication, and content negotiation affects what browsers and intermediaries are allowed to do.
For a feed that may be five seconds old and is safe to store privately, `Cache-Control: private, max-age=5` lets the browser reuse a matching fresh response.
That can save a round trip and a query at the origin.

HTTP gives each request understandable semantics independently of its connection.
Application identity, continuity, and durable state still need explicit owners; the [data section](#stateless-requests-still-depend-on-state) develops those obligations.

Moving the feed to another server can leave its HTTP contract intact.
Renaming a field in the response can break every client that reads it, even if the deployment stays the same.
[Appendix B](/appendices/advanced-web-boundaries/#choose-an-application-interaction-style) compares what clients need to know when using resource-oriented APIs, hypermedia, GraphQL and RPC.
::label[application-contracts-outlive-deployment-choices]

### Organizational boundaries shape application contracts

In 1968, [Melvin Conway](https://www.melconway.com/Home/pdf/committees.pdf) observed that the structure of a system tends to reflect how the people designing it communicate.
Consider two teams that deploy their services separately but share a data model.
If one team wants to rename a field the other reads, the two have to agree on how to migrate.

If different teams own the writer and reader, who can change the field?
A small, explicit contract gives both teams a way to check compatibility and agree when the old field can be removed.

:::details[Optional exercise — What do the teams mean by closed?]

Two teams publish activity feeds.
Both have an item numbered `42`, and both record it as `closed`.
Including the source team in the identifier distinguishes the items.
Then you learn that one team closes an item when the work is complete, while the other closes it when it is archived, even if unfinished.

You have been asked how many items were completed.
What can you count from the two feeds today?
What would you need to ask the teams before counting completions?
In _First Principles of the Web_, two organizations describe the same turbine under different names.
Consider who would notice if they agreed on an incorrect mapping. [Optional reading on the cost of alignment](https://firstprinciplesoftheweb.org/ch19-building-up.html#the-cost-of-alignment)
:::
::label[when-two-teams-say-closed]

## Rendering moves work across time and place

Maya clicks **Start** on a task to fix a login form.
The server records her action.
Her browser now needs to show “Maya started fixing the login form” below the existing entry, “Lee opened the issue”.
How much of the page would you send back to add that one line?

- **Send a new page.** The server redirects the browser to the activity page.
  The browser requests it and replaces the whole document, including the navigation that hasn’t changed.
- **Send the updated list.** The server returns just the HTML for the list.
  A script replaces the old list and leaves the rest of the page alone.
- **Send the new event.** The server returns Maya’s event as JSON.
  Code in the browser adds it to the events it already knows about and builds the updated list.

Now suppose a teammate added a comment after Maya opened the page but before she clicked **Start**.
The server has all three events.
Which responses could bring Maya up to date even if her browser missed the comment?

### Web architecture lens

If the server renders the list from current data, both the new page and the HTML fragment include the comment.
Maya’s event alone tells the browser nothing about it.
One way to catch up is to ask for everything after Lee’s entry and use event IDs to avoid showing Maya’s action twice.

These examples illustrate three common ways to update a page:

- In the **multi-page application (MPA)**, each navigation loads a complete document.
- In the **hypermedia-driven application (HDA)**, the server supplies the view and its available actions as HTML :citep[gross2022hda].
- In the **single-page application (SPA)**, browser code decides how to present the event data and what actions to offer.

% Web edition only
The demo uses the original two events.
Switch between the three approaches and open **Inspect the downloaded body**.
Which responses include Lee’s entry?
What work would you need to count before concluding that the smallest response also gives Maya the fastest update?

{{ import "site/includes/web-architecture-lens.html" }}

You can’t always identify the architecture by watching the screen.
Both partial updates could look identical, and a hypermedia-driven application can use scripts for local interactions :citep[gross2022hypermediascripting].
Look at the response and ask who decides what the next view contains.

### Who builds the first page?

Before Maya could click **Start**, the application had to turn the task data into a view.
That work is called [rendering](/concepts/#rendering).
The choice for the first page is independent of how later updates arrive.

For a live task list, the server can build HTML when Maya requests it (**server-side rendering**, SSR), or the browser can fetch data and build the view itself (**client-side rendering**, CSR).
A single-page application can also start with server-rendered HTML and attach its behavior in the browser, a process called **hydration** :citep[reactHydrateRoot].

For a help page explaining how to start a task, why repeat the same rendering work for every reader?
You could generate the HTML when publishing the site (**static site generation**, SSG).
If the instructions change often, you could regenerate individual pages after publication (**incremental static regeneration**, ISR).
How long could readers safely use the previous instructions?

_First Principles of the Web_ uses XSLT, a language for transforming XML, to turn selected data into a document.
Chrome 158 disables its built-in XSLT processor by default, with temporary exceptions.
A server can still run the stylesheet and send the resulting HTML to the browser.
Which work moves to the server, and which work does the browser still do? [The author's discussion of browser support](https://firstprinciplesoftheweb.org/ch09-the-mismatches.html#mismatch-three-the-abandoned-seam) · [Chrome's migration guide](https://developer.chrome.com/docs/web-platform/deprecating-xslt)

### What does a feed link reproduce?

Imagine bookmarking the tracker's feed with the work-item creation filter selected.
A teammate opens the bookmark tomorrow, after someone has created another item.
Even if the URL preserves the filter, the new event belongs in the result.
To reproduce yesterday's rows, what else would the tracker need to preserve?
The HTTP specification illustrates the distinction with two identifiers, one for the current weather report and one for the report at a particular time. [RFC 9110 §6.4.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-6.4.2)

Try this with a filtered list you use often.
Open its URL in a second browser session with the same access.
Which settings travelled with the link, and which did the first browser remember for you?

### Activation is a separate architectural decision

Two students open the same chapter.
One looks up a definition and leaves.
The other selects **Annotate** to write a note.
Both can read the definition as soon as the browser displays the HTML, but the editor needs JavaScript before it can accept a keystroke.

::label[runtime-generation-adds-a-control-boundary]

Would you start downloading the editor when the chapter opens or wait until someone selects **Annotate**?
Who waits in each case?

{{ import "site/includes/editor-loading.html" }}

[Alex Russell recommends testing essential tasks under conditions that might otherwise exclude some users](https://infrequently.org/2026/12/contemporary-web-architecture-guidance/).
For an existing site, [he suggests looking at which devices and browsers people use and how long they stay](https://infrequently.org/2026/12/contemporary-web-architecture-repair-playbook/).
Use those observations to choose test conditions for both students, including a slower connection.

Before trying either loading strategy, decide how long each student should have to wait.
Start each trial with an empty browser cache.
For the first student, measure from opening the link until the definition is readable.
For the second, measure from selecting **Annotate** until the editor accepts the first keystroke.
How would your results change if the second student started taking notes immediately instead of reading for a minute first?

Once you choose a strategy, you can have continuous integration flag increases in the amount of JavaScript the chapter loads up front.
If you allow a larger download to make the editor available sooner, who will check that the definition still appears within the agreed time?

[Appendix B](/appendices/advanced-web-boundaries/#activate-delivered-interfaces) compares ways to make delivered HTML interactive and shows how to inspect a real build.

## Data limits how freely responsibility can move

Compute and representations can often be duplicated or replaced more easily than authoritative data.
Identify the **[authoritative state](/concepts/#state-authority)** for each domain outcome and the boundary that owns it.
The book also uses state authority for this ownership question; it is separate from a caller's authorization to request a change.
A read may be served from a replica or cache, but concurrent writes still need a rule for which result becomes true.
Moving execution closer to users without deciding where authority lives can exchange network latency for inconsistent state, complex conflict resolution, or a longer path to the real owner.

For the event tracker, raw events, current work-item state, and derived summaries have different roles.
Raw events may support replay or audit, current state must preserve workflow [invariants](/concepts/#invariant), and summaries can often be rebuilt or temporarily stale.
If the latest event says “started” and the item says “complete”, check the transition contract, retention policy and commit records before repairing either.
The tracker requires a matching event for each accepted transition.
Reconstructing every item field from history would require a further promise.

A derived summary may be rebuilt from retained events only when that history contains the necessary facts.
Recomputing it must not repeat external effects such as notifications, and new events must not be lost during the rebuild.
[Appendix B](/appendices/advanced-web-boundaries/#rebuild-a-view-without-repeating-its-effects) works through a summary rebuild and cutover.

### Data placement follows authority and access

An origin-centered application can keep its primary database close to the application server and pay one predictable network cost for most operations.
Cloud services make storage independently provisioned and managed, and they make replicas, object stores, queues, and analytical systems easier to combine.
Edge execution makes the remaining distance more visible: code may run near a consumer while the authoritative write still has to cross a region or continent.

Choose a data shape from the behavior that must remain correct and the access path that must remain efficient.
A relational database can enforce relationships between records.
A document might group one item’s title, status and version so you can change them together, leaving its growing history in a separate log.
A key-value store can retrieve a receipt by key, and object storage can hold large attachments.
These are composable roles rather than stages of progress.
One application may use a relational source of truth, object storage for attachments, and a derived search index without giving all three equal authority.

Distribution makes four distinctions especially important: authoritative versus derived data, reads versus writes, transactional versus analytical work, and current state versus retained history.
Replicating a read path may reduce latency without changing write authority.
Partitioning can increase capacity or isolation, but then the partition key determines which queries and [transactions](/concepts/#transaction) remain local.

### Stateless requests still depend on state

A workspace handle identifies a workspace but grants no access.
Each server must authenticate the caller, authorize access and find the authoritative state.
If only one server holds that state, requests must return to it.

An [idempotent](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) retry preserves the intended effect, not necessarily the reply.
A second `DELETE` may report that the resource is gone.
For `POST start(K)`, our tracker commits the [idempotency key](/concepts/#idempotency), result and change together so [another server](/appendices/advanced-web-boundaries/#stateless-requests-still-depend-on-state) can return the original result.

### Transactions preserve invariants across failure and concurrency

A transaction groups operations that must commit together and defines how concurrent work may interact.
For the event tracker, a successful lifecycle transition must update current state and append its activity event without allowing either write to escape alone.
The deployed database's constraints, isolation level, acknowledgment point, and failure model determine the actual guarantee.

[Appendix B](/appendices/advanced-web-boundaries/#preserve-durable-invariants-with-transactions) develops ACID, concurrent transitions, and the transaction lab.

What can the application report after the transaction?
If a rejected transition can return both an error and a success event, a caller might display the wrong outcome.
You can [give each outcome a distinct type](/appendices/advanced-web-boundaries/#model-valid-data-combinations) so only a successful result can carry the event.
The transaction still has to keep the stored state and history consistent.
::label[model-valid-data-combinations]

## Caching coordinates controlled copies

Caching began as a central content-delivery technique, but its architectural reach is wider than the CDN.
A browser can keep a private response, a shared intermediary can reuse an HTTP representation, an application can retain a computed result, and a data system can expose a replica or materialized view.
Each case creates a controlled copy whose identity, lifetime, and relationship to authority must be defined.
For each layer in :ref[table:web-cache-layers], who decides when to replace the copy?

| Cache location       | Copy being reused                            | Main benefit                         | Main correctness question                                      |
| -------------------- | -------------------------------------------- | ------------------------------------ | -------------------------------------------------------------- |
| Browser              | A response for one user agent                | Avoids transfer and repeated work    | May this user reuse it, and when must it validate?             |
| CDN or reverse proxy | A response shared across suitable requests   | Reduces latency and origin work      | Which request properties belong in the cache key?              |
| Application          | A query, computation, or assembled view      | Avoids repeated service or data work | What invalidates it, and can callers accept bounded staleness? |
| Data layer           | An asynchronous replica or scheduled summary | Moves or accelerates read work       | How far may it lag behind the authoritative write path?        |

::caption[Caching layers as controlled copies of authoritative or derived state.]
::label[table:web-cache-layers]

An ordinary SQLite index changes in the transaction that updates the item.
A summary refreshed nightly can still show yesterday’s count after that commit.

### HTTP cache control is application policy

An HTTP cache can avoid an origin request, reduce transferred bytes, and hide network latency only when reuse is correct for the response and its consumers.
When the application depends on a particular storage or freshness policy, express it in the response.
Without an explicit freshness lifetime, a cache may estimate one for eligible responses under [RFC 9111 §4.2.2](https://httpwg.org/specs/rfc9111.html#heuristic.freshness).
Validators are optional: if a stored response needs validation but has neither an `ETag` nor a `Last-Modified` value, the cache may need to fetch the full response again.

The [HTTP caching specification](https://httpwg.org/specs/rfc9111.html) defines the core directives and freshness model:

- `public` permits storage by shared caches, while `private` limits a response to private caches.
- `max-age` sets the freshness lifetime.
  For shared caches, [`s-maxage`](https://httpwg.org/specs/rfc9111.html#cache-response-directive.s-maxage) overrides `max-age` and requires successful validation before a stale response can be reused.
- `no-cache` still permits storage, but the stored response has to be validated before reuse.
- `no-store` prohibits both private and shared caches from storing the response or using it to satisfy another request.
- `must-revalidate` prevents reuse of a stale response without successful validation.
- `Vary` makes selected request headers part of response selection.
  This can protect correctness, but every varying dimension can fragment the cache.

The cache key must distinguish requests whose responses or required processing differ.
Query parameters can fragment reuse even when they only describe a campaign, but ignoring an authorization or content-selection parameter can make reuse incorrect.
[Appendix B](/appendices/advanced-web-boundaries/#query-parameters-and-cache-identity) develops the optional `No-Vary-Search` mechanism and its limits.

Validators avoid retransmitting an unchanged body.
An origin can attach an `ETag`; once the stored response needs validation, a cache sends that value through `If-None-Match`.
Consider a `GET` that would otherwise return `200 OK`, with a list of entity tags in [`If-None-Match`](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.2) as its only condition.
The origin uses weak comparison: `W/"v7"` matches `"v7"` even though the two representations need not be byte-for-byte identical.
If the current tag matches a listed tag, the origin returns `304 Not Modified` without the body.
If none matches, it returns `200 OK` with the current body.
An access denial still takes precedence, even if the tag matches.

The [`stale-while-revalidate`](https://httpwg.org/specs/rfc5861.html) extension moves latency again: a cache may immediately serve a stale response for a bounded period while validating it in the background.
That can be appropriate for a public activity summary, but not for every response.
Personalization, authorization, invalidation, and the cache key are correctness and security decisions rather than deployment details.

### Cache decision lab

The lab below follows a second request through browser cache, shared cache, and origin.
For the public summary, the browser follows `Cache-Control` and treats its copy as fresh for 30 seconds.
The shared cache is a CDN that supports [`CDN-Cache-Control`](https://www.rfc-editor.org/rfc/rfc9213.html#section-2.2).
It uses that policy instead: 120 seconds of freshness, then up to 60 seconds during which it can serve the old summary while checking for changes.

Choose a page you use often.
How long would you be willing to see an old version?
Set the time between requests to 60 seconds and mark the representation as changed.
Switch between the public summary and the private dashboard, keeping both settings the same.
Which version does the reader see, and how much work does the origin do in each case?

{{ import "site/includes/cache-control-lab.html" }}

:::details[Optional exercise — Check what the browser reuses from its HTTP cache]

Open `http-cache/README.md` in the [course workspace](/downloads/labs/course-workspace.zip).
It supplies a local origin and browser page, leaving one conditional-response function to implement with your model.
Predict body versions and origin-request counts, then inspect actual browser reuse and network 200/304 records.
Suppose the browser shows the same body twice.
Did it reuse a fresh copy without contacting the origin, or did it first ask the origin whether the copy was still valid?
What would the origin log show for the second read in each case?
It focuses on private browser caching; shared caches and CDN behavior remain separate investigations.
Use your practice time to update the specification and one decision record in the lab project.
You can keep both there for your own reference.
:::
::label[local-practice-http-caching]

Cache behavior should be tested at the deployed boundary because application code is only one participant.
A framework, reverse proxy, CDN, browser, or hosting platform may add, remove, or reinterpret cache metadata.
Record the final response headers, cache status, `Age`, and origin traffic rather than assuming the source-code declaration is the complete policy.

## Architecture is maintained as responsibility moves

Throwaway code, piecemeal growth, and pressure to keep a system working can gradually blur its structure :citep[foote1997mud].
Adding services, edge functions, browser state, or caches creates more responsibilities to keep coherent.
Record their owners, revisit temporary shortcuts, and reorganize code when several unrelated change reasons accumulate together.
Architecture notes and a [decision log](/concepts/#decision-log) preserve those choices for later contributors.

### Field note — When syntax familiarity stopped deciding the stack

Agents let me explore technologies before I know every syntax detail or API.
I am using that capability in an [Apache Jena](https://jena.apache.org/) proof of concept for validating a knowledge base.
I am not a strong Java developer, and I do not yet know whether this is the right architecture; the immediate question is whether the approach produces useful results.

For instance, I could require every claim to cite a source, remove one citation from a known example and check that the validator identifies exactly that claim.
If the prototype proves useful, its architecture, maintainability, and my ability to own it still need review.

### Make the implementation architecture reviewable

Pick an action in an application you know and follow it from the browser to the code that decides whether to accept it.
Can someone else find that decision from your architecture diagram?

For example, a diagram might show a browser, an API and a database connected by arrows.
If two people try to start the same task at once, which component prevents both attempts from succeeding?
Point to the check that settles the race and the result each caller sees.
If the browser simply disables the button after a click, what stops a second browser from submitting the same action?

Compare what you found with the instructions, contracts and decision records in the [project harness](/chapters/scalable-development/#the-project-harness).
If another team owns a dependency, identify which changes you can make yourself and which require agreement.

File size, fan-in, churn concentration, or a crowded directory can act as structural smoke alarms, but none proves that a split is correct.
When such a signal fires, inspect whether several authorities or change reasons have accumulated together.
Consolidate ownership, split responsibilities, or document a justified exception; do not divide a file merely to satisfy a number.

State which failure or future change the proposed repair should improve, then check its consequences.
In a review preprint, :citet[ahmad2026architecturaldegradation] distinguish how often a technique for addressing architectural degradation appears in the literature from the evidence that it works.
Record the repair's cost, later change and review effort, regressions, and whether the original problem returns.
A lower structural metric alone cannot establish that the repair was worthwhile.

## Architectural dimensions for a web application

Placement, rendering, data, and ownership choices interact along several dimensions.
Use :ref[table:web-architectural-dimensions] to compare architectures one dimension at a time.

| Dimension                 | Available choices                                                            | Pressure the choices can address                         | Obligation introduced by the decision                               |
| ------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------- |
| Infrastructure ownership  | Owned server, hosted machine, VM, container, function, managed service       | Provisioning speed, utilization, operational capacity    | Provider contracts, quotas, cost visibility, and recovery           |
| Execution placement       | Build system, browser, origin, cloud region, edge location                   | Latency, elasticity, device capability, or data locality | More boundaries, deployment targets, and partial-failure paths      |
| Representation rendering  | Build time, request time, incremental regeneration, client time              | Freshness, origin work, delivery speed, personalization  | Invalidation, duplicated logic, activation, and fallback behavior   |
| Browser interaction       | Document navigation, hypermedia updates, client-managed navigation           | Interaction richness, continuity, client responsiveness  | Client state, compatibility, accessibility, and recovery            |
| Client activation         | Hydration, progressive hydration, islands, resumability                      | Initial payload and time to useful interaction           | Serialization, loading policy, tooling, and cross-boundary state    |
| Authoritative state owner | Client-local state, application service, database, event log, external owner | Correctness, offline work, audit, and integration        | Invariants, authorization, retries, and lifecycle                   |
| Data distribution         | Central store, replicas, partitions, derived views                           | Volume, locality, isolation, and read or write pressure  | Consistency rules, routing, migration, and reconciliation           |
| Caching and freshness     | Browser, intermediary, application, and data-layer copies                    | Repeated work, transfer, latency, and origin capacity    | Cache identity, freshness, invalidation, privacy, and observability |
| Consumer contract         | HTML and forms, resource HTTP, hypermedia, GraphQL, RPC, events              | Independent evolution and different consumer needs       | Compatibility, idempotency, rate limits, and bounded authority      |
| Operational ownership     | One team and machine through multiple teams, providers, and regions          | Organizational scale and specialized capability          | Explicit ownership, signals, incident paths, and decision records   |

::caption[Architectural dimensions to examine when designing or comparing web applications.]
::label[table:web-architectural-dimensions]

## How fresh is the activity summary?

Suppose a team caches a workspace summary at the edge to reduce repeated database reads.
With no other changes to the workspace, they predict that every read started at that edge location five seconds or more after the write is acknowledged will include the newly started item.

One teammate opens the summary and sees three active items.
Another starts a fourth.
The team starts a timer on receipt of the write acknowledgment.
At six seconds the reader sends a request to the same edge location and gets three.
Before changing the cache lifetime, how would you tell whether the fourth item was ever stored or whether the summary is behind?

The team reads the item from the authoritative database: it is active.
The read they started at six seconds missed the target.
A read sent at four seconds and answered at six would fall outside this promise.
That pair of observations does not yet tell the team whether the edge reused an old response or received an old count from upstream.
If the origin already returns four and the edge is still serving its earlier response, a shorter cache lifetime is worth testing.
On the next trial, warm the edge cache with the old count again.
Start the timer when the write is acknowledged and record the start time and result of each read for the next 30 seconds.
Suppose a read at four seconds returns four, but one at six seconds returns three.
The first read shows that the update was visible early.
The second still violates the freshness target.
Check every sampled read from five seconds onward and report the sampling interval.
Those observations cannot rule out stale responses between samples.
Measure how many more requests reach the database under the same read schedule.

## Project artifact

Think back to the class discussion of your first tracker (A).
Which architectural decision would you revisit in your second build (B)?
Use the [ownership card](/project/procedures/#ownership-card) to connect the decision to the code, the state it changes and the promise it makes to callers.
Predict what will happen under pressure and [check the prediction](/project/challenge/#apply-runtime-pressure).
Link your hypothesis, ownership card and observed result from B’s evidence index for the [team hand-in](/project/deadlines/#what-goes-in-each-hand-in).

The Lecture 4 note in the [course diary starter](/diary/) lets you try the [bookmark comparison](#what-does-a-feed-link-reproduce) with the tracker.

## Summary

To understand an architecture, follow a request.
Who makes it, what representation travels between components, where does the work run and which component has authority to settle the result?

A stable [application contract](/concepts/#contract) lets you move work without forcing every consumer to change with it.
Moving rendering closer to the reader can still leave a long wait for data.
Caching the result can save that trip, but then you need to decide how old a copy may be and how it gets refreshed.

Before moving work, trace a write and the read that follows it.
Can you explain when the writer gets confirmation and when another reader can see the change?
