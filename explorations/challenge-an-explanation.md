## Scenario

A worker records one event for request `C7` in a store that survives worker restarts.
A teammate asks the agent what happens if the client retries.

> After a request completes, its identifier is remembered.

## Investigate

1. Before looking at the code, write down which part of the system you think remembers `C7`.
   If the worker restarts and the client retries, how many events do you expect in the store?
   What did you have to assume?
   If you have a partner, compare your predictions after you have each written one.
2. Read the recorder below.
   The agent also claims that a retry cannot append another event, even after a worker restarts.
   Predict the stored event count after the first call, a retry on the same recorder and a retry on a fresh recorder, all with `C7`.
   Ask the agent to propose a check for its restart claim, or consider a test that calls `record("C7")` twice on the same recorder and checks that the store contains one event.
   Could that test pass even if the restart claim were false?
   Fix the test if needed, then run or trace all three calls against one shared event list.
3. Use your results to rewrite the agent's sentence.
   Say who remembers the ID and how long.
   Give a partner only your rewrite and ask them to predict the three counts and point to the words that justify each one.
   Working alone, cover the code and do the same check.
   If a reader has to guess, revise the sentence.
4. In a later session, without the agent or explanation, predict what happens if the retry reaches a second worker with its own fresh recorder and the same store.
   What would have to change to support the agent's restart guarantee?
   Keep your reasoning in your existing learning notes. [Appendix C's state-placement audit](/appendices/advanced-web-boundaries/#stateless-requests-still-depend-on-state) examines which state must survive.

## Recorder

This invented example extends the [review-evidence exercise](/appendices/evaluating-agentic-workflows/#review-evidence-exercise).
For the trace, start with an empty store and one newly created recorder.
All calls are sequential and concern the same authorized workspace and unchanged payload.
Assume `appendEvent` adds a new durable event on every call, without its own duplicate check; stored events survive a worker restart.

```js
function makeRecorder(appendEvent) {
  const completed = new Set();

  return async function record(requestId) {
    if (completed.has(requestId)) return;
    await appendEvent(requestId);
    completed.add(requestId);
  };
}
```
