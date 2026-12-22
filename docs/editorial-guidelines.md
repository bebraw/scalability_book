# Editorial guidelines

Use these guidelines when writing and reviewing the book, its examples and supporting explanations.
Read for what a student can follow on a first encounter.
Preserve the author's voice, the rhythm of a story and the opportunity to discover an answer.
The [development guide](development.md) covers chapter structure, evidence, citations and publishing conventions.

## Choose a review pass

For a local edit, choose the pass that addresses the reader's difficulty.
For a chapter revision, start with the [reverse outline](#reverse-outline-a-chapter), then read for one concern at a time.

- **Prerequisites:** Could a first-time reader take the next step with what they already know?
- **Counterexamples:** Under what conditions would the claim fail?
  Would the evidence reveal the failure?
- **Transfer:** Could a reader use the principle in an unfamiliar application without copying the example?
- **Prose:** [Review a section](#review-a-section) for information flow, rhythm and voice once the reasoning holds together.

## Check prerequisites and cognitive load

At each new task, list what the reader has to remember, look up and decide at once.
Bring the relevant constraint or earlier result back beside the decision.
Introduce notation with its first use, including units and what each quantity counts.
When several ideas are new, work through one change with the other conditions fixed before combining them.
Give readers a chance to use the first idea before adding another complication.

## Test premises and causal claims

Find the unstated condition that connects a result to a conclusion.
For example, adding application servers can raise throughput if requests can be divided among them and the shared database has capacity to spare.
State the conditions that would change the decision.

Distinguish what happened next, what varied together and what the evidence establishes about cause.
Explain how the proposed cause could produce the observation.
Name a plausible alternative and a measurement or comparison that would distinguish them.
Keep causal wording conditional while the explanation remains a hypothesis.

Try a counterexample to the rule a student might take away.
If a cache makes every read faster, can the feed still miss its goal?
Show how an old copy can omit the latest event, then refine the rule to include freshness.
Where finding the counterexample is the exercise, leave that step to the reader.

## Check examples, visuals and transfer

Identify the job of each example: introduce a concept, explain a mechanism, challenge an intuition, demonstrate a method, expose a limit or give independent practice.
When two examples do the same work, keep the second if it changes what the reader can infer or do.

Before a table, diagram or demo, give readers a reason to look and a relationship to examine.
Afterwards, explain the inference and its limits without reciting the values.
Read the passage with the interaction unavailable.
Keep enough of the setup and observations in the text or caption for a reader to follow the argument on paper.

To test transfer, change the setting and identify which relationships survive.
Requests and patches can both queue, but a reviewer may return a patch several times.
Specify whether the new comparison counts distinct changes or review attempts.
Then give the reader a fresh case where they have to choose what to count.

## Separate durable lessons from tool details

Name the capability, decision or guarantee that matters before describing how one tool implements it.
Date or version observations likely to change and keep them tied to the source or run that supports them.
Avoid guessing a date from the current revision.
Imagine the named product disappears: could readers still identify the capability they need and check a replacement?
Keep exact commands and settings where they enable reproduction.

## Follow the reader's attention

The **theme** is the point of departure for a sentence.
The **rheme** is what the sentence says about it.
Often the theme is familiar and the rheme carries the news.
Ask what the reader actually knows at this point.
An example introduced several sections ago may need a fresh introduction.

- Give pronouns and phrases such as “the job” a nearby, unambiguous referent.
  After a field note, exercise or long table, name the task or decision again.
- Put important news where it gets emphasis, often at the end of the sentence.
  Keep conditions that determine whether a claim holds close to that claim.
- Prefer concrete subjects and actions.
  If a sentence merely announces that an example or distinction follows, try naming the question it helps answer.

Several patterns can sustain a paragraph:

- **Linear progression:** “The feed reads from a copy.
  The copy can fall behind.
  That delay explains why a fast response can show yesterday’s news.”
- **Constant theme:** “The feed shows twenty events.
  It lists the newest first.
  It includes only events from your workspace.”
- **Derived themes:** “Readers can wait at several points.
  The database may be sorting events.
  The browser may still be drawing the list.”

Choose the pattern that fits the reasoning.
Repeating a precise term can make a connection easier to follow.

## Give each paragraph a purpose

1. State its governing idea to yourself.
   A paragraph can pose a question, develop an observation or guide one step of an investigation.
2. Read the opening against that purpose.
   Does it set up what follows?
   Try moving a stronger sentence forward if the paragraph spends several lines getting started.
3. Check what each sentence contributes: explanation, evidence, example, qualification or consequence.
   Split the paragraph when the reader takes on a new task, such as interpreting measurements after collecting them.
4. Check the ending against the opening.
   Account for each promised distinction.
   Leave the reader with a consequence, a useful uncertainty or a question the next paragraph can pursue.

At a transition, identify what carries forward and what changes.
For example, after discussing three contributors, return to adding `blocked` and hold the number of developers fixed.
The reader can then see how existing clients affect the time to release.
When proposing a remedy, trace it back to the same dependency.
Say which commitments remain.

## Protect the learning task

- Use instructions to give readers something meaningful to do: hold a variable fixed, predict a result, inspect a response or compare two explanations.
  Give enough information for an independent attempt.
  Save the answer for the discussion.
- Separate what someone observed, what might explain it, what they could change and what evidence would challenge the explanation.
  A plausible cause still needs a test.
- Keep study limitations beside the finding and distinguish personal experience from general claims.
  Preserve the quantities, assumptions, attribution and uncertainty that determine the conclusion.
- Let a field note develop a personal observation.
  On returning to the main discussion, restore the context needed for the next step.

## Decide what earns a place

Introduce a concept when the reader has a reason to use it.
Try removing a passage: which later explanation, decision or exercise becomes harder to follow?
Cut repetition that adds no understanding.
Keep a reminder when readers need it to resume an example or enter a chapter independently.
If a distinction appears only once, see whether ordinary language will do.

Move between the concrete and the general.
Start with a recognizable difficulty, explain the principle it illustrates, then return to the example to show what the principle helps the reader decide.
Give a condition under which that reasoning would change.
For instance, a falling review queue might suggest faster reviews until you learn that fewer patches arrived.

Use the same term for the same concept across chapters, exercises and the [concept reference](../shared/concepts.ts).
Check definitions against the reference before introducing a synonym.
Explain a distinction at the point where it changes a prediction or decision, such as when a request succeeds but the user's task remains unfinished.

## Give questions a job

Identify what the reader should do with each question: predict, explain, compare, recall or decide.
If the next sentence simply supplies a fact the reader could only guess, try stating it directly.
When several questions compete, choose the one that advances the argument and turn supporting details into context.
Keep pairs that invite a controlled comparison.

Follow a central question through to an answer, a way to investigate it or an explicit reason it remains open.
Check the heading, prose and exercise together so they don't ask the reader to do the same work three times.

## Listen for the author's voice

Read a passage aloud if the rhythm feels mechanical.
Listen for repeated openings, strings of questions, forced contrasts and conclusions that merely restate a heading.
Vary the pace where the reasoning changes.
Keep distinctive phrasing, personal observations and honest uncertainty.
When revising a field note, check that the author still claims only what they did, observed or believe.

## Review a section

Read only the first and last sentences of each paragraph, including the paragraphs on either side of interruptions.
Can you follow the argument?
Mark abrupt changes, missing referents and openings that promise a different conclusion.
Then read the full section to check the diagnosis.

For each marked passage, ask:

1. What is the paragraph about, and what can the reader already identify?
2. What expectation does the opening create?
   How does each sentence develop it?
3. What has the reader learned by the end?
   Why does the next paragraph follow?
4. What reasoning should the student still do independently?

Make the smallest edit that resolves the difficulty.
Read the result in context, including headings, captions and exercises.
Keep deliberate suspense, short transitions and conversational questions when they serve the reader.

## Reverse outline a chapter

After drafting, put the original plan aside and summarize each paragraph in one sentence.
Capture what it contributes: “The older client exposes a gap in the transition check” is more useful than “Example of a client.”
Include the work done by tables, demonstrations and exercises.

Read the outline on its own:

1. What question does the opening raise?
   What does each section contribute to answering it?
2. Where does a step rely on an idea the reader has yet to meet?
   Move the prerequisite or supply just enough context.
3. Which entries repeat a point, interrupt an example or lead away from the chapter's purpose?
4. Does the summary answer the opening question?
   Name one thing a reader can now do and locate where they learned to do it.

Return to the manuscript to verify each suspected gap or repetition before editing.
Keep the outline as a working aid unless someone needs it for review.
