# Durable workflows and retry-safe effects

A subscriber sees a notification in their inbox.
The worker that sent it crashes before recording the delivery.
When the worker restarts, its list of unfinished jobs still includes that notification.
Should it send it again?

## Durable execution preserves coordination progress

A queue can tell the restarted worker that the notification is still pending.
To resume a sequence of steps after a crash, the worker also needs a durable record of how far it got.

An explicit application state machine can store each transition and its current state in a database.
A replay-based workflow engine instead persists scheduling decisions and task results, then reconstructs logical control state by replaying deterministic orchestration code against that history.
In the replay-based design, calls to databases, APIs, models, and tools sit behind external-work boundaries; replay reuses results that reached workflow history rather than issuing those calls again :citep[burckhardt2021durablefunctions].

[Durable orchestration](/concepts/#durable-workflow) does not guarantee exactly-once external effects.
Suppose the worker delivers the notification by sending a webhook for event `E42` to the subscriber’s service.
In both crash histories the workflow records “deliver `E42` scheduled” but has no delivery result.
If the worker crashed before sending the webhook, skipping the [retry](/concepts/#retry) loses the notification.
If the receiver already accepted it, retrying risks a duplicate.

In Temporal, a workflow can schedule a unit of work called an _Activity_.
An Activity can run again after a failure.
One way to protect a delivery is to give it an idempotency key that the subscriber’s service recognizes :citep[temporal2026activitydefinition].
For this approach to work, the caller must reuse the key across attempts and the receiver must save the key and the inbox entry together, so either both survive or neither does.
The receiver may get two requests for `E42` even when it applies the effect only once.
If it cannot recognize the retry, it may apply the effect a second time.
Identify what an operator could compensate or repair if that happens.

The event store is [authoritative](/concepts/#state-authority) for whether `E42` happened.
The workflow history tells you what the worker recorded.
To confirm what reached the inbox, look for a receipt from the subscriber’s service.

When the worker can’t confirm delivery, limit how long it retries and how much it can spend.
Identify permanent errors and make the final outcome visible to the operator.
Cancellation is a request to stop: it may not preempt an in-flight external effect and does not by itself undo one that already completed.

Someone has to maintain the coordination records in either design.
With a replay-based engine, the team also has to keep new code compatible with recorded histories and decide how much history to retain.

## Durable effect retry lab

Suppose the worker crashes before recording the first delivery and sends the webhook for `E42` again.
Compare what appears in the subscriber's inbox when the receiver ignores the key, recognizes it, or sees a new one.

{{ import "site/includes/durable-retry-demo.html" }}

The crash happens at the same point in each run.
What changes is whether the receiver can recognize the second request as a repeat of the first.
If the worker supplies a fresh key, even a receiver that checks every key can add a second inbox entry.
Before relying on another service to catch retries, check which key it uses and how long it keeps the result.

:::details[Optional exercise — Compare retry keys after a worker restarts]

Reuse your receiver from the [worker restart exercise](/chapters/architecture/#check-what-survives-a-worker-restart), or follow `persisted-retry/README.md` in the [course workspace](/downloads/labs/course-workspace.zip) to implement the missing receiver operation.
Suppose the worker stops after the receiver commits but before the worker records completion.
Predict how many effects the receiver records if the worker retries with the original key, then make a second prediction for a retry with a new key.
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
