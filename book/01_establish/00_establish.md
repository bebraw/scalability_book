# Establish — Build and measure a baseline

Your team’s activity feed feels slow on Monday mornings.
An agent offers to cache the first page.
What would you measure before accepting the change?

## From scalability claims to comparable evidence

1. [What does it mean to scale?](/chapters/what-is-scalability/) Decide how long readers can wait and which entries they should see as the history grows.
2. [Where do coding agents help?](/chapters/scalable-development/) Give the agent a way to check the entries and decide when it should ask you about an ambiguous rule.
3. [What can a benchmark tell you?](/chapters/benchmarking/) Replay the same feed requests with and without the cache.
   Count stale replies as well as slow ones, and record the work it took to verify the change.

## Implementation A — Work Activity Tracker

In the [Establish project](/project/establish/), build the first version of the tracker with one coding agent using an approved large model.
Before your [first session](/project/establish/#your-first-session-with-a-coding-agent), agree on a check you can run yourselves.
For example, create a workspace, restart the test server with the same data store and look for the workspace in the list.
If it survives, can a teammate point to the code that explains why?
In your [session note](/project/establish/#team-focus-in-this-phase), explain how the check helped you decide whether to accept the change or ask for a correction.

### Instructor perspective — Carry the learning, not the code

When you build the tracker three times, the first attempt changes what you know to ask for.
If you lost a workspace on restart, you might specify what must survive before the next agent chooses how to store it.
That [written lesson can travel to the next build](/project/procedures/#start-each-implementation-fresh) even though each implementation starts from scratch.

## Choose an implementation direction

Which part of your tracker would you like to understand better?
Before settling on a familiar stack, consider one you would rarely choose.
What could it teach you about the same [shared behavior](/project/)?

- **Elixir, Phoenix LiveView and PostgreSQL.** How much browser code would we have to write ourselves to keep two people’s views in sync?
  Change an item in one browser and watch what updates in the other.
  Inspect the browser hooks and scripts you added.
  Which updates did LiveView handle on its own?
- **Clojure, Ring and PostgreSQL.** Could one pure function reconstruct an item's state from its history?
  Store the transitions as events, replay them through the function and check the result against what the user saw.
- **Go’s standard HTTP library and SQLite.** How does one server with an embedded database handle competing writes?
  Have two clients try to start the same item, then check what each client saw and which events were saved.

Share your tentative stack and question with the other teams.
If several teams have the same idea, that’s a chance for someone to explore another direction and bring back a comparison.

Explain your stack choice in the starter’s first **Architecture Decision Record (ADR)**, `docs/adrs/ADR-001-stack.md`, even if you keep the supplied stack.
If the agent calls a task too small for an ADR, ask what later work will depend on the choice.
Choosing how to store the first workspace affects every later write and belongs in that record.
Renaming a helper that opens the store is easy to reverse and can stay in the commit.
Record the prediction behind the stack choice in that ADR.
For example, “LiveView will update both lists without a custom browser hook.”
Revisit it if the second list needs a hook even though the workspace survived the restart.
To try the same judgment on real code, consider [whether to share the starter’s three servers](/chapters/friction/#would-you-share-these-three-servers).

## What makes the first build a useful baseline?

Could another team run the same check and tell whether the result changed?
When you run the [shared baseline](/project/procedures/#shared-baseline-workload), keep the revision, data, workload and checks with the results.
Then [investigate two limits](/project/establish/#investigate-two-limits):

- **Using the application.** What might slow down first as the history grows?
  For example, keep the number of readers fixed and check whether opening the same 20 entries transfers more data or takes longer.
- **Changing the application.** Where might a new contributor need help?
  If you asked them to add a new task state, how would they find every place that decides which transitions are allowed?

For each prediction, what would make you reconsider?
You can repeat the workload on your next two builds and compare your prediction about changing the code with the difficulties an independent reviewer actually encountered.
