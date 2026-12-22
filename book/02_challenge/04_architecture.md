# Where should work happen and state live?

Maya and her teammates use a shared task tracker to see who’s working on what.
Maya opens the instructions for starting a task, reads them and clicks **Start**.
You could prepare the instructions months in advance.
How far in advance could you prepare the answer to her click?

We’ll follow Maya’s request to see where work can move, who can confirm a change and when her teammates can see it.
We’ll also ask how those decisions affect the people and agents that use and develop the tracker.

## What kind of application are you building?

A blog post can look the same to every reader for months.
In a collaborative drawing tool, each stroke may need to reach everyone drawing on the canvas within a fraction of a second.
When someone recommends a web architecture, ask which kind of application they have in mind.
:citet[miller2019holotypes] borrowed the term **holotype** from biology for an example that represents a group of applications with similar features and constraints.

:citet[carniato2022patterns] condensed Miller’s examples into five categories.
We used those categories to investigate where it makes sense to deliver parts of a page from the network edge :citep[vepsalainen2025islands].
Which question in :ref[table:application-holotypes] would you ask about the application you’re building?

| Holotype              | Example                                  | A decision to investigate                                                       |
| --------------------- | ---------------------------------------- | ------------------------------------------------------------------------------- |
| Portfolio             | A personal blog                          | Can we prepare every page when the author publishes?                            |
| Content               | A newspaper                              | How soon must a correction reach readers of an already published story?         |
| Storefront            | An online bookshop                       | Which parts of the product page can everyone share, and when do we check stock? |
| Social network        | A feed of updates from people you follow | Whose updates may appear, and how quickly should a new one reach you?           |
| Immersive application | A collaborative drawing tool             | Can you draw the next stroke while waiting for a teammate’s changes?            |

::caption[Five holotypes adapted from Carniato and Vepsäläinen et al. The examples and design questions are the book’s own.]
::label[table:application-holotypes]

A single product can resemble several of these examples.
The tracker’s instructions resemble a content site.
Its activity feed shares the social network’s questions about visibility and freshness.
If the team adds a drawing surface for sketching a bug, waiting for a server reply before displaying each pen movement could make it unusable.
Which of those requirements should affect how we deliver the instructions?

### Field note — Start with static HTML

I see static generation and hypermedia-driven development as complementary.
In _The Case for HTML First Web Development_ I explore what we can build by starting with the capabilities of HTML :citep[vepsalainen2026htmlfirst].

Take the chapter you’re reading.
I can generate its HTML when I publish the book.
The browser knows how far you’ve scrolled, so it can update the reading progress bar without telling a server.
If you send me feedback, I need a way to receive and keep it.
Adding that capability leaves the reading path simple enough that you can still read the chapter while the feedback service is down.

## Where should work happen?

::label[choose-where-work-runs]

### Separate roles from locations

::label[a-conceptual-model-separate-roles-from-locations]

Lee reads the latest activity while Maya starts a task.
A nearby cache might serve Lee’s list without contacting the database.
Could the same cache confirm that Maya has started the task?

Use the four questions in :ref[table:web-architecture-roles] to trace both requests.

| Role                                              | Question it answers                                      | Typical examples                                                 |
| ------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------- |
| Consumer                                          | Who or what expresses intent and observes the result?    | A person using a browser, an integration, a crawler, or an agent |
| Representation                                    | What crosses a boundary to make state or action visible? | HTML, JSON, an image, a stream, a form, or a hypermedia control  |
| Execution                                         | What work produces the result?                           | Rendering a list, checking permission or applying a transition   |
| [Authoritative state](/concepts/#state-authority) | Which record settles a disagreement?                     | A committed item version, event log or external register         |

::caption[The book’s four questions for tracing a request across deployment locations.]
::label[table:web-architecture-roles]

One machine can perform several roles, and several machines can share a role.
For example, the **origin server** behind a content delivery network (CDN) might be a cluster.
In a browser’s security model, [origin](https://www.rfc-editor.org/rfc/rfc9110.html#section-4.3.1) has a different meaning: the combination of scheme, host and port.

In the tracker, `GET /events` asks for a representation.
A browser [cache](/concepts/#cache), an edge cache, or the origin may supply it, depending on the freshness policy.
An origin serving a cached summary tells us where the read ran.
Which store could settle a dispute about the count?

To start a task, Maya submits a form in the browser.
The form data travels in `POST /work-items/item-42/transitions`.
The application server checks the transition and the database preserves the item and event.
Before confirming success, the application must commit the state change and its matching activity event together.
A derived summary may catch up later if its freshness policy allows it.

### Trace a request across its commit boundary

The browser sends `POST start(K)`, where `K` identifies this start-work operation.
The API authorizes and validates the request, then asks the persistent store to commit the state change, activity event, and result for `K` together.
Follow `K` through the diagram and find the point where the store knows the outcome but Maya’s browser still doesn’t.

{{ import "site/includes/commit-boundary-figure.html" }}

Suppose the connection drops just after the commit.
Maya sees no confirmation.
How can she try again without recording another start?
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

### Which work would you move first?

One server can render the feed, check transitions and store the results.
You can keep those responsibilities separate in the code and deploy them together.
Suppose distant readers wait a second to open the instructions while teammates near the server see them immediately.
Which choice in :ref[table:web-placement-choices] could shorten that wait while leaving the write path alone?

| Placement choice            | Pressure it can address                                                 | Obligation to examine                                                     |
| --------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Owned or hosted server      | Predictable workload, hardware control, or data locality                | Capacity planning, replacement, and recovery                              |
| Replaceable cloud instances | Variable demand and automated provisioning                              | Startup delay, quotas, shared state, and downstream saturation            |
| Managed service             | Limited team capacity for operating a database, queue, or storage layer | Provider limits, consistency, cost, export, and recovery contracts        |
| CDN and programmable edge   | Repeated delivery, distant consumers, or early request rejection        | Cache correctness, execution limits, and distance to authoritative writes |

::caption[The book’s comparison of placement choices, the pressures they address and the work they retain.]
::label[table:web-placement-choices]

One application can combine several of these deployment choices.
The [NIST definition of cloud computing](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf) describes how you can draw on a shared pool of resources and release them as demand changes.

Which resource needs to grow when more people start tasks at once?
If the database is already committing writes as fast as it can, adding application servers may just leave more requests waiting for a commit.

A session, upload, or job kept only on one replaceable instance can disappear or become unreachable from the next request.
Show where that state survives and which dependency saturates first.

A [CDN](https://www.rfc-editor.org/rfc/rfc6392.html) moves reusable representations close to consumers; a programmable edge also runs bounded request handling there.
The event tracker can deliver public assets and a cached summary near users while keeping event writes beside the authoritative database.
If an edge function must contact that database on every request, the long trip remains.
Before moving the write handler, count the trips it makes to the database.
If one browser request becomes five sequential calls across an ocean, who ends up waiting longer?
For a frequently repeated operation, [Appendix A](/appendices/reproducible-environments/#measure-the-energy-cost-of-a-change) shows how to investigate the energy cost too.

### HTTP provides a stable seam

Lee’s browser can send the same `GET /events` whether one machine or a cluster serves the feed.
[HTTP semantics](https://www.rfc-editor.org/rfc/rfc9110.html) give browsers, intermediaries and servers a shared interpretation of methods, headers and response status codes.
That uniform interface lets us put a cache in the request path :citep[fielding2000architectural].
For a feed that may be five seconds old and is safe to store privately, `Cache-Control: private, max-age=5` lets the browser reuse a matching fresh response.
That can save a round trip and a query at the origin.

An HTTP request has the same meaning even if Lee’s browser opens a new connection.
How does the tracker recognize Lee and recover the state of the session?
The [data section](#stateless-requests-still-depend-on-state) examines where identity, session state and durable records live.

Moving the feed to another server can leave its HTTP contract intact.
Renaming a field in the response can break every client that reads it, even if the deployment stays the same.
[Appendix B](/appendices/advanced-web-boundaries/#choose-an-application-interaction-style) compares what clients need to know when using resource-oriented APIs, hypermedia, GraphQL and RPC.
::label[application-contracts-outlive-deployment-choices]

### Organizational boundaries shape application contracts

:citet[conway1968committees] observed that the structure of a system tends to reflect how the people designing it communicate.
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

## How much does the browser need to do?

::label[rendering-moves-work-across-time-and-place]

Return to Maya’s **Start** request, this time with the connection intact.
The server records her action on a task to fix a login form.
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

It’s tempting to call the three responses three different architectures.
Try separating two decisions instead.

**Does the browser navigate to another document?**
In a multi-page application (MPA), the browser loads a new document as you navigate.
A single-page application (SPA) can update the current document as you move between views.
Both the HTML fragment and the JSON event let Maya stay on the same page.

**Who tells Maya what she can do next?**
In a hypermedia-driven application (HDA), the representation includes controls such as links and forms that describe the available actions :citep[gross2022hda].
The server can include a **Finish** form in a full page or in a fragment.
If the server sends only a record saying `active`, browser code needs its own rule connecting that state to **Finish**.
JSON can also carry links and descriptions of actions.

% Web edition only
The demo uses the original two events.
Switch between the three approaches and open **Inspect the downloaded body**.
Which responses include Lee’s entry?
What work would you need to count before concluding that the smallest response also gives Maya the fastest update?

{{ import "site/includes/web-architecture-lens.html" }}

You can’t always identify the architecture by watching the screen.
Both partial updates could look identical, and a hypermedia-driven application can use scripts for local interactions :citep[gross2022hypermediascripting].
Look at the response and ask who decides what the next view contains.

### Field note — How I rediscovered hypermedia

During my doctoral research, I spent a lot of time thinking about when and where to render a page.
With islands architecture, I could give one part of a page interactive behavior while leaving the surrounding HTML alone :citep[vepsalainen2025islands].

A private conversation with Delaney Gillilan, the author of [Datastar](https://data-star.dev/), changed my perspective on web architecture completely.
What struck me about his work was how little I needed in the end.
I began to wonder whether islands had been a stepping stone for me.
The ability to update one part of a page independently was already implicit in the way I could use hypermedia.

I still think we overlook hypermedia too often, a point I explore in the preprint _Revisiting Hypermedia_ :citep[vepsalainen2026revisiting].
I wouldn’t want to wait for a server to tell me where to draw each point in a pen stroke.
But why should I have to teach the browser the tracker’s workflow just to show Maya the next available action?

### How far can you take server-driven updates?

Suppose the feed changes dozens of times a second.
With compression enabled, what would you measure to compare the cost of streaming those updates as HTML fragments or JSON records?

In a master’s thesis I advised, :citet[ait2026hypermedia] compared Datastar, Hotwire and htmx implementations with an SPA in a high-frequency streaming experiment.
Under low to moderate load the implementations performed similarly, and the compressed HTML payloads were close in size to the compressed JSON.
Client-side rendering costs also varied among the hypermedia implementations.

In the one-way broadcast stress test, both Datastar and the SPA passed the 2,000-client step.
At 3,000 clients, both failed the connection-error criterion.
The SPA kept more connections open, but the interval between messages had already started to exceed the study’s 500 ms threshold.
As with a [dashboard that counts only completed requests](/chapters/benchmarking/#which-requests-counted), the choice of metric affects what you can conclude.
If your readers need timely updates, what would you miss by counting open connections alone?

### Who builds the first page?

Before Maya could click **Start**, the application had to turn the task data into a view.
That work is called [rendering](/concepts/#rendering).
The choice for the first page is independent of how later updates arrive.

For a live task list, the server can build HTML when Maya requests it (**server-side rendering**, SSR), or the browser can fetch data and build the view itself (**client-side rendering**, CSR).
A single-page application can also start with server-rendered HTML and attach its behavior in the browser, a process called **hydration** :citep[reactHydrateRoot].

Every reader can use the same instructions for starting a task.
You could generate the help page’s HTML once when publishing the site (**static site generation**, SSG).
If the instructions change often, you could regenerate individual pages after publication (**incremental static regeneration**, ISR).
How long could readers safely use the previous instructions?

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

Starting the download early spends bandwidth even for the student who leaves after reading the definition.
It can save the writer a wait if the editor is ready by the time they select **Annotate**.
On a slow connection, check whether the early download competes with anything needed to read the definition.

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

## Where should state live?

::label[data-limits-how-freely-responsibility-can-move]

Maya and Lee open the same task while it’s waiting to start.
Both see a **Start** button.
Both click it.
Suppose the team allows only one person to claim the task.
Where can we enforce that rule?

**Authorization** tells us whether each person may try to start the task.
Even if both have permission, the [authoritative state](/concepts/#state-authority) must settle which attempt succeeded.
Each browser could disable its own button and still let both requests through.

Which record should you trust when two views of a task disagree?
The current state must preserve workflow [invariants](/concepts/#invariant).
Raw events may support replay or audit, while derived summaries can often be rebuilt or temporarily stale.

If the latest event says “started” and the item says “complete”, check the transition contract, retention policy and commit records before repairing either.
The tracker requires a matching event for each accepted transition.
Reconstructing every item field from history would require a further promise.

A derived summary may be rebuilt from retained events only when that history contains the necessary facts.
Recomputing it must not repeat external effects such as notifications, and new events must not be lost during the rebuild.
[Appendix B](/appendices/advanced-web-boundaries/#rebuild-a-view-without-repeating-its-effects) works through a summary rebuild and cutover.

### Data placement follows authority and access

Suppose every transition affects one item in one workspace.
You could keep the item, its history and the retry receipts together, close to the code that commits the transition.
Large screenshots attached to the item could live in object storage.
Would a delay fetching a screenshot need to hold up a claim on the task?

If one database reaches its limit, you might partition the records by workspace.
The records needed to start a task would still be together.
What happens to the cost of a feed that combines activity from every workspace?
An extra copy organized for that read can help, provided readers know how far behind it may be.

### Stateless requests still depend on state

A workspace handle identifies a workspace.
Knowing its name gives Lee no right to read it.
For each private feed request, the tracker has to establish who Lee is (authentication) and whether Lee can read that workspace (authorization).

A stateless application server can interpret the next request without remembering an earlier exchange with Lee’s browser.
It can still consult a shared database for workspace membership.
If the tracker instead keeps the only copy of Lee’s session in one server’s memory, the next request needs a way back to that server to continue the session.

An [idempotent](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) retry preserves the intended effect, not necessarily the reply.
A second `DELETE` may report that the resource is gone.
For `POST start(K)`, our tracker commits the [idempotency key](/concepts/#idempotency), result and change together so [another server](/appendices/advanced-web-boundaries/#stateless-requests-still-depend-on-state) can return the original result.

### Transactions preserve invariants across failure and concurrency

Suppose both handlers read `waiting` and then each writes `active` followed by a start event.
Even if each pair of writes commits together, what prevents two start events?

One implementation uses a conditional update inside a [transaction](/concepts/#transaction): claim the item only if it’s still waiting.
Only the handler that changes the row may append the start event.
If appending the event fails, roll back the claim too.
For example, [PostgreSQL at Read Committed isolation](https://www.postgresql.org/docs/current/transaction-iso.html#XACT-READ-COMMITTED) rechecks the condition after a competing update commits.
The second handler changes zero rows and can report that the task is already taken.
Other isolation policies can abort a conflicting transaction, so check how your database reports the conflict.

Try two simultaneous starts with **different** operation keys.
Then repeat the winning request with **the same** key.
The first experiment tests the claim rule; the second tests retry safety.

[Appendix B](/appendices/advanced-web-boundaries/#preserve-durable-invariants-with-transactions) develops ACID, concurrent transitions, and the transaction lab.

What can the application report after the transaction?
If a rejected transition can return both an error and a success event, a caller might display the wrong outcome.
You can [give each outcome a distinct type](/appendices/advanced-web-boundaries/#model-valid-data-combinations) so only a successful result can carry the event.
The transaction still has to keep the stored state and history consistent.
::label[model-valid-data-combinations]

## When can we reuse previous work?

::label[caching-coordinates-controlled-copies]

Maya wins the claim.
She sees **Finish**, but Lee still sees **Start**.
The transaction can be correct even though the two screens disagree.
Which copy in :ref[table:web-cache-layers] could explain what Lee sees, and how would you check?

| Cache location       | Copy being reused                            | Main benefit                         | Main correctness question                                      |
| -------------------- | -------------------------------------------- | ------------------------------------ | -------------------------------------------------------------- |
| Browser              | A response for one user agent                | Avoids transfer and repeated work    | May this user reuse it, and when must it validate?             |
| CDN or reverse proxy | A response shared across suitable requests   | Reduces latency and origin work      | Which request properties belong in the cache key?              |
| Application          | A query, computation, or assembled view      | Avoids repeated service or data work | What invalidates it, and can callers accept bounded staleness? |
| Data layer           | An asynchronous replica or scheduled summary | Moves or accelerates read work       | How far may it lag behind the authoritative write path?        |

::caption[The book’s comparison of reusable copies, from HTTP caches to derived data.]
::label[table:web-cache-layers]

A replica can lag even when every HTTP cache is empty.
Conversely, an up-to-date database can sit behind a cache serving an earlier result.
Ask when each copy was produced, who may reuse it and what makes it refresh.

### HTTP cache control is application policy

Suppose the tracker publishes a public count of active tasks.
Every visitor may see the same count, so a shared cache can answer many requests from one response.
Maya’s private dashboard also includes tasks only she can see.
What would happen if the cache used the URL alone to select a dashboard for Lee?

Under [HTTP caching rules](https://httpwg.org/specs/rfc9111.html), `Cache-Control: private, max-age=5` lets a private cache reuse a matching response while its age is under five seconds.
It prevents a shared cache from storing that response.
Those five seconds concern the age of the response.
How old was the count when the server put it in the response?

A cache can also ask whether its copy is still current.
With a matching validator, the origin can answer `304 Not Modified` and save the transfer of the body.
The round trip still costs time.
See Appendix B for [choosing cache keys](/appendices/advanced-web-boundaries/#query-parameters-and-cache-identity) and [interpreting cache directives and validators](/appendices/advanced-web-boundaries/#http-cache-directives-and-validators).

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
What would you expect in the origin log on the second read if the browser reused a fresh copy?
Compare that prediction with the log you’d expect if the browser first asked whether the copy was still valid.

The lab focuses on private browser caching.
Shared caches and CDNs need separate checks.
Use your practice time to update the specification and one decision record in the lab project.
You can keep both there for your own reference.
:::
::label[local-practice-http-caching]

Cache behavior should be tested at the deployed boundary because application code is only one participant.
A framework, reverse proxy, CDN, browser, or hosting platform may add, remove, or reinterpret cache metadata.
Record the final response headers, cache status, `Age`, and origin traffic rather than assuming the source-code declaration is the complete policy.

### How fresh is the activity summary?

Suppose the public count stood at three before Maya started the fourth task.
The team promises that every read started at the same edge location at least five seconds after Maya receives confirmation will show four, assuming no further changes.
Which of these observations would break the promise?

1. Lee sends a request at four seconds and receives three at six seconds.
2. Lee sees four at four seconds, then sends a new request at six seconds and receives three.

The first request started before the deadline.
The second case violates the promise even though Lee saw the update early.
Seeing four once tells us when the change first became visible to Lee in our sample.
It tells us little about the next read.

What should Maya and Lee each see on their next visit to the feed?
Two session guarantees address different parts of that question :citep[terry1994session].
**Read your writes** would let Maya see the effect of her own successful start on subsequent reads in her session.
**Monotonic reads** would keep Lee’s session from going back to a version older than one it had already observed.
Neither sets a five-second deadline for a new reader.

If someone finishes a task, the count can legitimately fall to three again.
Compare versions or event IDs as well as counts.

To investigate, first check Maya’s item in the authoritative store.
Compare the version used to compute the summary at the origin with the one the edge served.
If the origin itself is behind, what would shortening the edge cache lifetime achieve?

For each trial, warm the edge with the old count and start the timer when Maya receives confirmation.
Record the start time and result of each read over the next 30 seconds.
Check every sampled read from five seconds onward and report the sampling interval.
The samples can expose a violation but leave gaps between observations.
If you change the policy, measure how many more requests reach the database under the same schedule.

## How does architecture shape agent-assisted development?

An agent might use the tracker on Maya’s behalf.
Another agent might implement the next change to the tracker.
What can each learn from the way we express the workflow?

### What can an agent discover from the page?

Give an agent the task “Finish the item I started.”
If it receives only `{"status":"active"}`, where would it find the address, method and inputs for the next request?
A labelled **Finish** form can supply all three.
If the item is already complete, the server can leave the form out.

In a position paper, :citet[vepsalainen2026affordances] propose exposing the actions available in the current state through hypermedia controls that people and agents can share.
You could test that proposal by changing the address of the handler while keeping the form’s meaning intact.
Can the agent still finish the right task without new instructions?

The form may already be out of date by the time the agent submits it.
The server must still check permission and the current state.
An authorized agent can also make many more requests than a person clicking through the same feed.
[Appendix B](/appendices/advanced-web-boundaries/#automated-consumers-change-demand-and-exposure) explores how a shared address can affect a request quota.
::label[automated-consumers-change-demand-and-exposure]

### Field note — Designing architecture for agents

I believe we should deliberately design software architectures for coding agents.
The better the primitives I can give an agent, the fewer ways it has to get things wrong.
That’s one reason I’m interested in strong type systems and in proving properties of the systems we build.

For example, I’d like the compiler to tell an agent that a form refers to a handler it just removed.
I’d still want to check what happens when two people submit that form at once.
And I could get both checks to pass while building a workflow that makes no sense to the team using it.

### Which mistakes can the tools catch?

In their preprint on Backend-driven Reactive Hypermedia Controls (BRHC), :citet[carvalho2026brhc] describe a domain-specific language embedded in Kotlin for building HTML with typed Datastar controls.
Instead of spelling a handler’s URL in a string, the developer can refer to the handler function.
The template can also refer directly to a variable representing a reactive value, called a _signal_.
A missing reference can then surface during compilation.

Suppose a coding agent connects **Finish** to an existing handler with a compatible type but the wrong behavior.
What would catch that error?
Run the action in the browser, check the resulting item and inspect the event history.
Ask Maya whether the outcome matches what she expected.

The paper demonstrates the approach through interaction patterns and a Petclinic case study.
Whether these primitives help coding agents make fewer mistakes is a further question.
You could compare the same change with string-based and typed bindings, then [evaluate the agent’s work](/chapters/benchmarking/#observe-the-agentic-workflow-too) by counting accepted changes and retries and measuring review effort.

## How do architectural decisions evolve?

::label[architecture-is-maintained-as-responsibility-moves]

Suppose the team decides to let an owner reopen a finished task.
An agent adds a **Reopen** button, then finds separate lists of allowed transitions in the form builder, the API handler and the event importer.
Which one should it trust?

:citet[parnas1972criteria] proposed organizing modules around design decisions they hide from the rest of the system.
Here, one module could own the transition rules.
The form builder asks which controls to offer, and the write handler consults the same rules against current state before committing.
Try the change again.
How many places now need to know what reopening means?

### Field note — Which architectural decisions I delegate

These days I default to Cloudflare’s edge platform for my own work.
Within that environment, I let the agent choose storage based on what the application needs.

I rely heavily on Architecture Decision Records (ADRs) to inform subsequent decisions.
I also tend to benchmark what we’ve built and optimize based on what I observe.
If I’m revisiting a storage choice, I want to know what led us to it and whether the measurements still support it.

### Make the implementation architecture reviewable

Pick an action in an application you know and follow it from the browser to the code that decides whether to accept it.
Can someone else find that decision from your architecture diagram?

For example, a diagram might show a browser, an API and a database connected by arrows.
Trace Maya’s and Lee’s competing requests on it.
Point to the check that settles the race and the result each caller sees.
Where would you look for the receipt if Maya’s connection dropped?

Compare what you found with the instructions, contracts and decision records in the [project harness](/chapters/scalable-development/#the-project-harness).
If another team owns a dependency, identify which changes you can make yourself and which require agreement.

Temporary shortcuts can accumulate as teams make small changes under pressure :citep[foote1997mud].
If an agent suggests splitting a large file, ask which future change would become easier.
Splitting the three copies of the transition rules into three smaller files still leaves three copies.

State which failure or future change the proposed repair should improve, then check its consequences.
In a review preprint, :citet[ahmad2026architecturaldegradation] distinguish how often a technique for addressing architectural degradation appears in the literature from the evidence that it works.
Record the repair's cost, later change and review effort, regressions, and whether the original problem returns.
A lower structural metric alone cannot establish that the repair was worthwhile.

## Evaluate your architecture

::label[architectural-dimensions-for-a-web-application]

Pick a decision from your own application.
Use :ref[table:web-architectural-dimensions] to find a check that could persuade you to reconsider it.

| Decision                                    | Expected benefit                        | What could challenge the decision?                                             |
| ------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------ |
| Serve instructions from the edge            | Distant readers wait less               | Compare time to readable text from two locations.                              |
| Append only the latest event in the browser | Send less data                          | Does a comment added in another browser appear when Maya starts the task?      |
| Store a receipt with each claim             | A retry can recover a lost reply        | Count the events after dropping the reply and retrying through another server. |
| Cache the public count                      | Reduce database reads                   | Compare origin traffic and the age of the versions readers see.                |
| Centralize transition rules                 | Make a workflow change easier to review | Which rules still need separate edits in the form, handler and importer?       |

::caption[The book’s examples of architectural decisions and checks on their consequences.]
::label[table:web-architectural-dimensions]

Consider the cached count.
An [ADR](/concepts/#decision-log) might record that the team chose a shared cache over computing the count on every read to reduce database load.
The team agreed to reconsider if any read started five seconds or more after confirmation still returned the old version.
Lee’s second observation gives them a reason to reopen that decision.
What would you measure before choosing between a shorter lifetime, explicit invalidation and removing the cache?

### Project artifact

In the [course project](/project/challenge/), you build the same Work Activity Tracker first with a large-model agent (A) and then from scratch with a smaller-model agent (B).
Which architectural decision from the class discussion of A would you revisit in B?
If an agent suggested it, which alternative did your team consider and why did you accept its suggestion?
Use your [architecture diagram](/project/procedures/#explain-your-architecture) to connect the decision to the code, the state it changes and the promise it makes to callers.
Predict what will happen under pressure and [check the prediction](/project/challenge/#apply-runtime-pressure).
Link your hypothesis, diagram and observed result from B’s evidence index for the [team hand-in](/project/deadlines/#what-goes-in-each-hand-in).

The Lecture 4 note in the [course diary starter](/diary/) lets you try the [bookmark comparison](#what-does-a-feed-link-reproduce) with the tracker.

## Summary

Decide where work can happen, who has authority to accept a change and how soon others must see it.
You can prepare Maya’s instructions and the **Start** button in advance.
Another teammate could claim the task while Maya reads, so the service must check availability when it commits her change.

Use application holotypes, or representative kinds of applications, to identify what each part of a site needs.
Trace a write and the read that follows it before moving work between the browser, edge and server.
Check the result under the pressure that motivated the move.

The controls you expose help people and agents discover what they can do.
The primitives you give developers and coding agents determine which mistakes their tools can catch.
Record what you expect the architecture to achieve and what evidence would make you change it.

## References

::bibliography[]
