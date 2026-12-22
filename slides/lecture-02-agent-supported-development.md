# Lecture 2: Agent-supported development

## Presentation

```yaml
version: 1
title: "Lecture 2: Agent-supported development"
start: l02-experiences
theme:
  background: "#ffffff"
  text: "#202020"
  muted: "#616161"
  accent: "#e6e6e6"
  headingFont: Georgia, serif
  bodyFont: Arial, sans-serif
  codeFont: Menlo, monospace
```

## Slide: What have you let a coding agent do?

```yaml
id: l02-experiences
type: poll
chapter: Establish
next: "l02-workflow"
poll:
  question: "What have you let a coding agent do?"
  options:
    - id: untried
      label: "Haven’t tried one"
    - id: explanation
      label: "Explained code"
    - id: patch
      label: "Proposed a patch"
    - id: checks
      label: "Edited and ran checks"
  defaultId: untried
room: obsidian-scalable-l02-agent-experience
```

Lecture 2 · Establish

Choose the closest match in Lecture Studio.

Haven’t tried one · Explained code · Proposed a patch · Edited and ran checks

What would you want to check yourself?

<!-- speaker-notes -->

0–12 min.
Show the Lecture Studio audience link, live.scalableweb.dev, on the room display.
Ask students to pick the most independent task they have actually tried.
Give everyone a few seconds to think, then close voting.
Ask two volunteers from different groups what they would want to check themselves.
A show of hands works if the poll is unavailable, and students can offer another answer aloud.

If many students are new to agents, show how an agent reads a file, proposes an edit and runs a command.
With experienced students, ask for a change that took longer to check than to write.
Remember two contrasting replies for the final slide.
Keep Ask a question available throughout.
Review written questions privately and read them aloud without names.

Sources: lecture_plan.md#2-coding-agents-and-first-experiences

## Slide: How did we ship changes before coding agents?

```yaml
id: l02-workflow
type: material
chapter: Establish
next: "l02-compare"
```

A colleague asks for a CSV export from the tracker.

**Agree on an example → Write the exporter → Run tests in CI → Review and release**

The colleague opens the CSV. “Build, measure, learn” fills three columns.
What happens next?

<!-- speaker-notes -->

12–24 min.
Ask a volunteer to describe shipping a CSV export before revealing how a coding agent would tackle it.
Who chose the columns?
Who wrote the test?
Ask how a teammate or user would discover a broken export.
Walk through the issue, code, CI, review, release and feedback.
A developer could already use a CSV library and continuous integration.

Write the title “Build, measure, learn” and the location side by side.
Leave the failure visible for the next two slides.

Sources: book/01_establish/02_scalable_development.md#what-changes-when-agents-implement-code; book/01_establish/02_scalable_development.md#constraint-feedback-through-an-actual-export

## Slide: Who does what when an agent writes the patch?

```yaml
id: l02-compare
type: material
chapter: Establish
next: "l02-csv"
```

| Work      | Developer-led                       | Agent-assisted                            |
| --------- | ----------------------------------- | ----------------------------------------- |
| Specify   | Agree on a sample row with the user | Give the agent the row and allowed fields |
| Implement | Write the exporter and tests        | Agent edits, runs checks and revises      |
| Accept    | A teammate inspects the download    | A teammate inspects the download          |

Who decides whether to add an event ID?

<!-- speaker-notes -->

24–35 min.
Keep the same export request.
Point across one row at a time.
Ask who now writes the first diff, who can decide whether to add a tracker ID, and who has authority to accept the result.
Have the class name which of the teammate’s checks survive the handoff.
Return to the colleague if the required columns are ambiguous.

Sources: book/01_establish/02_scalable_development.md#what-changes-when-agents-implement-code

## Slide: What did the CSV test catch?

```yaml
id: l02-csv
type: material
chapter: Establish
next: "l02-queue"
```

![A CSV export moves from constraints and generation through validation and revision. The first output splits into four fields.](./coding-loop.svg)

<!-- speaker-notes -->

35–44 min.
Trace the book figure from the field constraint through the first output and check. “Build, measure, learn” is one title.
The row should have two fields, title and location.
With the commas unquoted it parses as four.
Ask for one change to the exporter and one input the team should keep as a regression test.

If the projector cannot show the figure, draw the four stages on the board, then have a student count fields in the expected and actual row.

Sources: book/01_establish/02_scalable_development.md#constrain-generate-validate-revise; site/includes/coding-loop-figure.html

## Slide: Where will the patches wait?

```yaml
id: l02-queue
type: poll
chapter: Establish
next: "l02-epilot"
poll:
  question: "Six patches arrive in one hour. A reviewer can check three. Starting empty, how many await review after that hour?"
  options:
    - id: zero
      label: "0 patches"
    - id: two
      label: "2 patches"
    - id: three
      label: "3 patches"
    - id: six
      label: "6 patches"
  defaultId: zero
room: obsidian-scalable-l02-review-capacity
```

| Patches per hour       | Developer drafts | Agent drafts |
| ---------------------- | ---------------: | -----------: |
| Ready for review       |                2 |            6 |
| One reviewer can check |                3 |            3 |

In this example, every patch passes.
Starting empty, how many await review after one hour of agent drafting?

<!-- speaker-notes -->

44–57 min.
Compare a developer producing two equally sized patches per hour with an agent producing six.
Start empty, assume steady arrivals, every patch passes and one reviewer can finish three each hour.
Give students time to predict privately before discussing any totals.
If polling is unavailable, invite students to show the number with their fingers or call out an alternative.

After closing the vote, draw two columns.
With two arrivals, two finish and zero wait.
With six arrivals, three finish and three wait.
Keep the numbers labelled illustrative.
Ask what to measure if the reviewer spends most of the time waiting for a requester to clarify the task.

Sources: book/01_establish/02_scalable_development.md#when-generation-outruns-comprehension; lecture_plan.md

## Slide: Who reviewed the change at epilot?

```yaml
id: l02-epilot
type: material
chapter: Establish
next: "l02-demo"
```

Product, design and support staff requested patches in Slack.
They tried the previews.
Engineers reviewed the code.

| Agent pull requests initiated by non-engineers |  Merged |
| ---------------------------------------------: | ------: |
|                                        **807** | **543** |

What two timestamps would tell you how long a patch waited for review? [Viljami Kuosmanen at SDLCAI · epilot, Feb–Sep 2026](https://www.sdlcai.org/media/talks/non-engineers-vibe-code-production/404574e7-178f-48ea-bca5-02245c74ab6a.pdf#page=22)

<!-- speaker-notes -->

57–67 min.
Viljami Kuosmanen reported 807 agent pull requests initiated by non-engineers at epilot from February through September 2026. Of these, 543 were merged.
In his customer-success example, an engineer declined a proposed duplicate-detection fix and addressed the underlying cause.
Ask what the requester could establish in the preview and what the engineer needed to know about the system.

For waiting time, pair a patch’s ready-for-review timestamp with the start of its first review.
The two reported counts give no waiting times or reasons why the remaining patches had yet to merge.
The talk slides describe one company and one period.

Sources: book/01_establish/02_scalable_development.md#what-changes-when-agents-implement-code; SDLCAI 2026, Kuosmanen, slides 21–22, 41 and 45

## Slide: Can a retry record the event twice?

```yaml
id: l02-demo
type: material
chapter: Establish
next: "l02-concept-05"
```

An agent says a restarted worker still remembers request `C7`.
Predict the stored event count.

| First call | Retry on the same worker | Restart, then retry |
| ---------- | ------------------------ | ------------------- |
| ?          | ?                        | ?                   |

[Inspect the recorder and test the claim](https://scalableweb.dev/explore/challenge-an-explanation/)

<!-- speaker-notes -->

67–84 min.
Open the linked reading and show the makeRecorder function before showing the proposed check.
Have everyone predict three stored event counts for request C7.
Ask an agent to suggest a test, or use the same-recorder test in the reading.
Would it catch a duplicate on a restarted worker?

Run the function from the exercise in a browser console.
Then run this block once per fresh console, using the same event list for all three calls.

```js
const events = [];
const append = (id) => events.push(id);
let record = makeRecorder(append);
await record("C7");
console.log(events.length);
await record("C7");
console.log(events.length);
record = makeRecorder(append);
await record("C7");
console.log(events.length);
```

The counts are 1, 1 and 2. The first recorder keeps a Set in memory.
Starting a fresh recorder replaces that Set.
The event list survives.
Ask a student to draw the Set and the stored events in two columns, erasing only the state replaced by a restart.
This is also the fallback if no console is available.

Sources: explorations/challenge-an-explanation.md; book/01_establish/02_scalable_development.md#test-an-explanation-against-behavior

## Slide: Would you release this patch?

```yaml
id: l02-concept-05
type: material
chapter: Establish
next: "l02-shared"
demo: ./acceptance-statechart.html
demoPoster: ./acceptance-statechart.svg
```

The checks pass, but the reviewer requests changes.
Which evidence still counts after the patch is revised?

[Try the book’s release demo](https://scalableweb.dev/learn/pilot/agent-development/#slide-gates)

<!-- speaker-notes -->

84–96 min.
Ask for a release decision while the first patch’s checks are green.
In the lecturer controls, choose PLAN APPROVED → PATCH READY → TESTS PASS.
Review still waits.
Choose REVIEW START → REQUEST CHANGES.
Ask what the next PATCH READY will permit.

Choose PATCH READY → REVIEW START → APPROVE on the revision.
Pause with the checks running.
Ask why RELEASE is still unavailable.
Choose TESTS PASS and then RELEASE.
Ask how a real team would bind the approval and test results to the revised patch.
If the demo is unavailable, draw separate “checks” and “review” boxes and clear both when the patch changes.

Sources: study/pilot/agent-development.md; book/01_establish/02_scalable_development.md#bound-probabilistic-generation-with-deterministic-controls

## Slide: What will your team check in Implementation A?

```yaml
id: l02-shared
type: material
chapter: Establish
next: ""
```

Pick a tracker transition.
Each teammate predicts what will be stored.

**Operator** guides the agent · **Challenger** tries to break its claim · **Validator** checks the stored result

Which step would you delegate now?
What convinced you?

[Shared engineering session and solo equivalent](https://scalableweb.dev/project/procedures/#shared-engineering-sessions)

<!-- speaker-notes -->

96–105 min.
Ask teams to choose one work-item transition and predict its stored result before consulting the agent.
The operator guides the agent, the challenger questions the claim and the validator inspects the result.
Someone other than the operator explains whether to accept the work.
Teams can explore this question or another course topic in their shared engineering session.
Keep the decision and evidence in the existing project log.
The linked specification covers pairs and the solo equivalent.

Return to two replies from the first poll.
Would the class hand off the same work now?
Which observation changed a student’s answer?
Finish by reading the audience’s written questions from the private Ask a question panel, omitting names.
Save any questions worth retaining in a dated instructor note before loading the next deck.

Sources: specifications/project_procedures.md#shared-engineering-sessions; lecture_plan.md
