# Establish — Build and measure a baseline

Establish creates implementation A and a baseline for the later comparisons.
Define what should remain true under pressure, build the common behavior through the approved large-model single-agent workflow, and record what the first implementation actually does.

## From scalability claims to comparable evidence

The three chapters form one progression:

1. [What does scalability mean for web development?](/chapters/what-is-scalability/) identifies the maintained goal, relevant pressures, constraints, and evidence a scalability claim would need.
2. [How can coding agents support scalable development?](/chapters/scalable-development/) treats the application and its development system as connected systems, with explicit constraints, validation, correction, and ownership.
3. [How can we measure web applications and development workflows?](/chapters/benchmarking/) turns runtime behavior and the development process into a repeatable evidence baseline.

Bind implementation A to a declared revision and evidence package so later comparisons can use recorded results.

## Implementation A — Work Activity Tracker

The [Establish project specification](/project/establish/) defines the implementation and evidence requirements.
If this is your first time using a coding agent, start with the [first working session](/project/establish/#your-first-session-with-a-coding-agent).
Ask it to save one workspace, then restart the application and check what survived.
Use its [team guidance](/project/establish/#team-focus-in-this-phase) to share the first build and baseline checks among the operator, challenger, and validator.
Choose a domain interpretation, stack, and architecture that fit the [common contract](/concepts/#contract) and one question you want to investigate.
Record the assumptions and [trade-offs](/concepts/#trade-off) that later builds should test.
Follow the [shared transfer policy](/project/procedures/#start-each-implementation-fresh) when carrying material into those fresh implementations.

### Instructor perspective — Carry the learning, not the code

Building the application three times lets you compare development setups and see how growing domain knowledge changes your decisions.
That learning is part of the course, even though it complicates causal attribution.

Agents can make a fresh implementation inexpensive enough to abandon a weak product interpretation or architecture.
Carry forward the permitted specifications, acceptance material, evidence, and lessons instead of protecting code merely because it took effort to produce.
By the third build, you should be better able to judge both the application and the workflow that produced it.

## Choose an implementation direction

Which part of your tracker would you like to understand better?
Here are three stacks a team could try with the same [shared behavior](/project/).
You can adapt one or bring your own.

- **Elixir, Phoenix LiveView and PostgreSQL.** How much browser code would we have to write ourselves to keep two people’s views in sync?
  Change an item in one browser and watch what updates in the other.
- **Clojure, Ring and PostgreSQL.** Could one pure function reconstruct an item's state from its history?
  Store the transitions as events, replay them through the function and check the result against what the user saw.
- **Go’s standard HTTP library and SQLite.** How does one server with an embedded database handle competing writes?
  Have two clients try to start the same item, then check what each client saw and which events were saved.

Share your tentative stack and question with the other teams.
If several teams have the same idea, that’s a chance for someone to explore another direction and bring back a comparison.
Use these prompts in the specification you already maintain.

```text
Product interpretation and intended user:
One state or ownership boundary to keep visible:
Language, persistence and supported run command:
Hypothesis about this implementation:
Observation that would challenge the hypothesis:
First small check and evidence to retain:
```

Explain your stack choice in the starter’s first **Architecture Decision Record (ADR)**, `docs/adrs/ADR-001-stack.md`, even if you keep the supplied stack.
If the agent calls a task too small for an ADR, ask what later work will depend on the choice.
Choosing how to store the first workspace affects every later write and belongs in that record.
Renaming a helper that opens the store is easy to reverse and can stay in the commit.
Revisit your hypothesis after the first check and record any consequential change.
To try the same judgment on real code, consider [whether to share the starter’s three servers](/chapters/friction/#would-you-share-these-three-servers).
