# Durable workflows and retry-safe effects

A subscriber sees a notification in their inbox.
The worker that sent it crashes before recording the delivery.
When the worker restarts, its list of unfinished jobs still includes that notification.
Should it send it again?

## Durable execution preserves coordination progress

A queue can preserve a pending work item, but an asynchronous multi-step operation that must survive process failure also needs durable coordination state.
An explicit application state machine can store each transition and its current state in a database.
A replay-based workflow engine instead persists scheduling decisions and task results, then reconstructs logical control state by replaying deterministic orchestration code against that history.
In the replay-based design, calls to databases, APIs, models, and tools sit behind external-work boundaries; replay reuses results that reached workflow history rather than issuing those calls again :citep[burckhardt2021durablefunctions].

[Durable orchestration](/concepts/#durable-workflow) does not guarantee exactly-once external effects.
Suppose the worker delivers the notification by sending a webhook for event `E42` to the subscriber’s service.
In both crash histories the workflow records “deliver `E42` scheduled” but has no delivery result.
The receiver could already have accepted the webhook, or the worker could have crashed before sending it.
Skipping the [retry](/concepts/#retry) risks losing the notification in the first case.
Retrying risks a duplicate in the second.
Temporal documents this boundary explicitly for Activities: an Activity may be retried and should therefore tolerate repeated execution, and a stable business idempotency key enforced by the called service is one way to make a non-idempotent effect safe to repeat :citep[temporal2026activitydefinition].
The caller must reuse that key across attempts, and the called service must apply the effect and record the key atomically.
The receiver may get two requests for `E42` even when it applies the effect only once.
If it cannot recognize the retry, it may apply the effect a second time.
Identify what an operator could compensate or repair if that happens.

The event store is [authoritative](/concepts/#state-authority) for whether `E42` happened.
The workflow history tells you what the worker recorded.
Only the subscriber’s service can confirm what reached its inbox.
Bound total retry time and resource cost, classify permanent errors, and expose terminal states.
Cancellation is a request to stop: it may not preempt an in-flight external effect and does not by itself undo one that already completed.
Every approach adds durable state and operational ownership; replay-based engines also require replay-compatible code evolution and management of history growth and retention.

### Field note — Preserve partial value during model refinement

In [Slideotter](/case-studies/slideotter/) I also need to resume without discarding useful work.
Here I can see what the local model returned.
The question is which parts of the slide to keep.
A model may return structurally valid slide data that still contains metadata-like language in audience-visible fields.
Slideotter treats this as a [semantic leak](https://github.com/bebraw/slideotter/blob/ab84d4ff679d485640c1774d20b86ad5a650d5a8/docs/adr/implemented/0050-visible-text-quarantine.md): authoring instructions, schema labels, sourcing notes, or layout guidance have crossed into presentation content.

The [implemented progressive-generation workflow](https://github.com/bebraw/slideotter/blob/ab84d4ff679d485640c1774d20b86ad5a650d5a8/docs/adr/implemented/0012-progressive-slide-generation-preview.md) preserves completed slides and allows generation to resume from the failed slide.
That is better than restarting the entire deck, but retry is not always the right product concept.
Parts of the rejected slide may already be correct, and blindly regenerating it can discard useful work.

I now see this as a refinement problem.
Transport failures and malformed structured output can be retried internally, but semantically questionable content should become a partial candidate.
The system should preserve valid fields, quarantine the rejected parts, and let the user edit them, regenerate only those fields, or request a broader rewrite.

This changes the workflow state from `failed → retry` to something closer to `drafted → needs refinement → approved`.
Suppose the author saves a corrected title and generation crashes while rewriting the body.
On reopening, I’d want the corrected title, the last saved body and a clear indication that the rewrite is unfinished.

## Durable effect retry lab

The same webhook reaches a subscriber twice because the worker crashes before recording the first delivery.
Compare what appears in the subscriber's inbox when the receiver ignores the key, recognizes it, or sees a new one.

{{ import "site/includes/durable-retry-demo.html" }}

The simulation holds the failure point constant.
It demonstrates how one bounded retry contract behaves; it does not establish that every receiver, workflow engine, or external operation exposes the same enforcement boundary.

:::details[Optional exercise — Compare retry keys after a worker restarts]

Reuse your receiver from the [worker restart exercise](/chapters/architecture/#check-what-survives-a-worker-restart), or follow `persisted-retry/README.md` in the [course workspace](/downloads/labs/course-workspace.zip) to implement the missing receiver operation.
Suppose the worker stops after the receiver commits but before the worker records completion.
How many effects do you expect after a retry with the original key?
What if the worker generates a new key?
Compare your predictions with the two sets of SQLite records from the process tests.
Why can a receiver that passed every atomicity check still record two effects?
:::
::label[local-practice-persisted-retry]

## Audit the effect boundary

Pick an operation in your own application that calls another service.
Imagine the caller stops just after the other service acts.
Which record would tell you what happened, and could you look it up after a restart?

For the notification, a delivery key identifies one intended delivery of `E42` to one subscriber.
With that same key and [atomic deduplication](/concepts/#idempotency) at the receiver, the worker can retry and recover the original result without adding another inbox entry.
Keep the key and result through the last permitted retry, including manual retries after an outage.
Once the receipt expires, reconcile with the subscriber before resending.
If the receiver offers neither a way to look up the result nor a way to recognize a retry, what would you show an operator before asking them to resend?
