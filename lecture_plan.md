# Lecture plan

This is an intentionally loose plan for the first run of the course.
The ten spring 2027 lectures meet on Mondays from 10:15 to 12:00 Helsinki time (105 minutes). [MyCourses syllabus](https://mycourses.aalto.fi/course/info.php?id=50783) · [January and February lecture bookings](https://sisu.aalto.fi/kori/api/study-events/aalto-SE-ASIO-9008305-7333152) · [March lecture bookings](https://sisu.aalto.fi/kori/api/study-events/aalto-SE-ASIO-9008305-7333158)
The first meeting reserves time for questions at the midpoint and the end.
Later sessions can use up to 15 minutes flexibly for questions, technical delays or extended discussion.

The learning outcomes in `course_plan.md` remain the overall design frame.
They do not need to be presented explicitly during each lecture.
Agentic development provides a current context for studying web scalability and building the three projects rather than an additional learning outcome.

## Working approach

The book gives each lecture a shared conceptual starting point, but the session does not have to reproduce the chapter as a presentation.
Lectures can move among a short framing, student impressions, concrete cases, live demonstrations, project experiences, and open discussion.

Use each chapter's “Try a connection” prompt as a short retrieval discussion before opening the [complete concept graph](https://scalableweb.dev/concepts/).
Ask students to explain an edge using project evidence, follow it into another chapter or case, and name an assumption that limits the transfer.
The graph supports discovery and revisiting ideas without adding a separate submission.

The first run should remain adaptable:

- use student questions and project evidence to decide where discussion needs to go deeper;
- prefer a concrete example or live demonstration when terminology becomes abstract;
- capture initial views before introducing the chapter's framing;
- allow unresolved questions and failed attempts to remain visible;
- avoid adding presentation work that is separate from the projects;
- record after each meeting what landed, what remained unclear, and what should change in the next lecture.

Lectures 3 and 6 close with a short preview of the next project and instructions for the team presentations.
Lectures 4, 7 and 10 meet online on Zoom.
Teams present Establish, Challenge and Compare in four parallel breakout rooms, one per TA.
Use the presentations to start the next build in Lectures 4 and 7 and to recap the course in Lecture 10.
In Lecture 9, teams discuss decisions across the three builds and revisit the opening word cloud.
For the Zoom sessions, use the teams’ own evidence and the [breakout timetable](#project-presentations).
Point students to the [weekly reading guide](specifications/spring_2027_deadlines.md#weekly-reading-guide).
Recommend 45–60 minutes for the selected sections and one activity per lecture.
Ask students to read the architecture and fleet selections before Lectures 4 and 7 respectively.
They can do the opening reading after Lecture 1.
The remaining lectures develop the ideas and practices that the teams need for the current project phase.
The course-plan table describes the associated reading and project work as well as class activity; its evidence is not all produced during the lecture itself.

Before each phase begins, complete the [course environment sheet](specifications/course_environment.md) and confirm supported access, budget, and fallback arrangements.
Establish uses a large-model single agent, Challenge a small-model single agent, and Compare a declared fleet that may use small models, large models, or a mixture.
Both single-agent models may be department-hosted; frame size and hosting separately, and keep supplied matched small-model trace analysis and any optional live probe distinct from an optional model-assignment comparison.
Implementation A is submitted before Lecture 4, B before Lecture 7, and C with final evidence by 23:59 on the day of Lecture 10.
Schedule peer reviews after the Establish and Challenge source freezes.
A TA inspects the frozen Compare code.
Teams use the Lecture 9 discussion to prepare for 22 March.

## Lecture sequence

### 1. Course introduction and a common view of scalability

**Monday 11 January 2027**

Use the [welcome deck](slides/lecture-01-orientation.md) for the first 55 minutes and the [scalability deck](slides/lecture-01-what-scalability-means.md) for the remaining 50.
Protect ten minutes at the end of each for written questions on any topic.

| Minutes | In the room                                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------------------- |
| 0–10    | Introduce Juho and the TAs, then show the spring MyCourses assignments and a prepared diary note.             |
| 10–18   | Introduce the tracker and connect each build to what students will learn to measure, explain and decide.      |
| 18–32   | Show how 120 points map to grades and explain the final self- and peer-assessment and boundary review.        |
| 32–45   | Help students check or join a numbered group in MyCourses, meet teammates or ask staff privately for a match. |
| 45–55   | Take general written questions in Lecture Studio.                                                             |
| 55–62   | Collect the class word cloud, invite two students to explain a word and save the result.                      |
| 62–68   | Introduce the book’s definition, then apply it to the running tracker and the team developing it.             |
| 68–76   | Use one tracker example each for demand, data, contributor and change pressure.                               |
| 76–89   | Run the pipeline demo and ask for a prediction before each change.                                            |
| 89–95   | Show the first agent brief and ask how students would check a saved workspace after a restart.                |
| 95–105  | Take general written questions in Lecture Studio.                                                             |

For each deck, turn **Live** on and show the audience link so students can use **Ask a question** as questions occur to them.
At each Q&A, open **Responses → Questions**, choose **Discuss** to show a question and answer it.
Copy questions you want to revisit into a private staff note before choosing **Done** or switching decks.
The second deck starts a fresh queue.

Open the chapter with **What is scalability to you?**
Ask for one word or short phrase before offering examples.
Approve responses, choose **Show approved cloud** and invite students to explain what they had in mind.
Save a screenshot of the approved cloud, or its terms and counts, in a private instructor folder labeled with the course run and date.
In Lecture 9, ask the same question before showing the saved cloud.
If the live activity is unavailable, collect the class’s own words on the board and photograph them.

**Pipeline demonstration.** Open **Can the tracker keep up?** in the live deck.
The same [pipeline model](https://scalableweb.dev/learn/pilot/responses/#slide-capacity) is linked in the student slides.
Ask the class to keep the event queue from growing.
Start at 100 new events per second with retries at zero and admission control off.
The database has room for 10 more events per second.

1. Ask for a prediction, then raise **New work /s** to **150**.
   Read the result together.
   The model's database can handle 110 per second, so the queue grows by 40 per second.
2. Ask whether adding 40 per second of database capacity will close the gap.
   Choose **Add 40/s at limit**.
   The downstream stage can handle 130 per second, leaving 20 per second to accumulate.
3. Ask which two counts students would compare to check the same claim in a real tracker over one minute.
   The displayed rates come from the model.
   A team would need observations of arrivals, completions and anything rejected in its own system.

If the controls are unavailable, draw the two stages with capacities of 110 and 130 on the board.
Offer 150 events in one second and let students work out the excess before and after increasing the database capacity.

After the demo, ask what the team could check about its running tracker and what it could check about changing the code.
Show the [first agent session](specifications/01_establish.md#your-first-session-with-a-coding-agent) and where students can reach staff during the first week.
Ask someone to choose a new workspace name and describe what they would expect to see after the server restarts.
During the first week’s project work, help newcomers complete this create, list and restart check on their own machines.
Have the student enter the name, inspect the change and decide whether to accept it.
If setup fails, help the team run the application before extending the task.
Teams keep the two scalability claims for later checks on A and submit before Lecture 4.
Students follow the [diary setup guide](docs/course-diary.md) independently after class and keep their private cache prediction for Lecture 9.

Before class, rehearse the [systems tour and Q&A controls](docs/course-system.md#prepare-the-first-lecture).
Confirm the TAs’ names and contact route, the course link and group-formation dates.
If time runs short, show the prepared diary note briefly and take one prediction per change in the demo.

### 2. Coding agents and first experiences

**Monday 18 January 2027**

Follow the same CSV export from a colleague’s request to a file they can open.
First have the class describe how a team would deliver it.
Then put an agent in charge of writing the patch and ask what the team is now waiting for. [Student slides](slides/lecture-02-agent-supported-development.md)

| Minutes | In the room                                                                                                      |
| ------- | ---------------------------------------------------------------------------------------------------------------- |
| 0–12    | Poll the class about their own agent experience and ask two people what they would check themselves.             |
| 12–24   | Walk through a developer-led CSV change from a user example to release and a bug report.                         |
| 24–35   | Use the comparison table to decide who supplies the export rules, who makes edits and who can accept the result. |
| 35–44   | Trace the book’s CSV diagram together, using a title containing commas to explain the failing check.             |
| 44–57   | Predict the review queue with a second poll, then work out the flow for both columns.                            |
| 57–67   | Compare the classroom model with the reported contribution and review experience at epilot.                      |
| 67–84   | Predict, test and discuss the tracker’s retry behavior across a worker restart.                                  |
| 84–96   | Drive the release demo through a requested change and ask which checks the new patch still needs.                |
| 96–105  | Apply one check to Implementation A, revisit the opening answers and take written questions.                     |

**Read the room.** Start Lecture Studio’s live session and show the audience link before offering examples.
Give students who have never used a coding agent time to answer.
If many are new, explain how a coding agent reads files, chooses a tool, edits the code and sees the result of a command.
If many have run agents, ask for a recent change that took longer to check than to write.
For either group, ask what would make them give the tool more or less responsibility.
Invite one team to share its workspace restart check and the [token counts it recorded](course-tools/project-starter/README.md#record-token-usage).
Which attempts did those counts cover?
What would the team change in its next brief, and how would it check whether that helped?
Students can use **Ask a question** throughout; review their written questions at the end.
If polling is unavailable, take a show of hands, then invite someone from two different groups to explain their choices.

**Before and after.** Ask who decides the exported columns and who will notice if they change.
Show how a human developer could use a library, tests and continuous integration before delegating edits to an agent.
Point at the same acceptance step in both columns.
In the book figure, the title `Build, measure, learn` is one field and location is the second.
The unquoted commas produce four parsed fields.
Ask what input the team should keep in its test suite and who would decide whether adding an event ID is acceptable.

**Queue poll.** Count a patch when it is ready for review, then again when review finishes.
Assume steady arrivals to an initially empty queue, equal-size patches, no rework and capacity for three reviews per hour.
At two patches per hour, both can clear review and none accumulate.
At six per hour, three clear review and three accumulate each hour.
Ask what students would measure if reviewers instead spent most of their time waiting for the requester to clarify the task.

**epilot.** Viljami Kuosmanen reported that non-engineers initiated 807 agent pull requests from February through September 2026, of which 543 were merged.
In one customer-success case, an engineer declined a proposed duplicate-detection fix and addressed the underlying cause.
Ask which part of that judgment a preview supplied and which part required knowledge of the system.
To estimate review waiting time, pair the time a patch became ready with the time its first review began.
The two counts alone give neither that interval nor the reasons other patches had yet to merge. [Kuosmanen’s SDLCAI slides, pp. 21–22, 41, 45](https://www.sdlcai.org/media/talks/non-engineers-vibe-code-production/404574e7-178f-48ea-bca5-02245c74ab6a.pdf#page=22)

**Recorder demo.** Show the slide with the agent's sentence before opening the code.
Have each student write down who remembers `C7` and the event count they expect after a restart and retry.
Compare two readings.
If the event store checks IDs to prevent duplicates, how many events would you find after the retry?
What if only the worker checks its memory?
Open the [event-recorder exercise](https://scalableweb.dev/explore/challenge-an-explanation/) and show the code.
Ask for the counts after the first call, the same-worker retry and the retry after restart.
Have the agent propose a check, or use the exercise’s same-recorder test.
Ask whether that test would still pass if a restarted worker wrote a duplicate.
To run the comparison, paste the exercise’s `makeRecorder` function into a browser console, then run:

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

The counts are 1, 1 and 2.
Constructing a new recorder clears its in-memory set while the same event list survives.
On the board, keep one column for that set and another for the stored events.
Ask a student to redraw only the state that a restart replaces.
Give pairs a minute to rewrite the agent's sentence.
Have another pair predict the three counts from the rewrite alone and point to the words that justify each count.

**Release demo.** In the [release model](https://scalableweb.dev/learn/pilot/agent-development/#slide-gates), choose **Plan approved**, **Patch ready**, **Tests pass**, **Review start** and **Request changes**.
Have someone predict what will be available after the next **Patch ready**.
Choose **Review start** and **Approve** on the revised patch, then ask why **Release** is still unavailable.
Choose **Tests pass** to enable release.
If projection fails, draw two boxes labeled “checks” and “review” and clear both when the patch changes.

Close by asking which step in the team’s first build they would delegate now and what observation would make them reconsider.
Teams can try this check or explore another course question in their [engineering session](specifications/project_procedures.md#shared-engineering-sessions).
Someone other than the operator explains the result and the team records its decision in the existing project log.

### 3. Measurement and observability

**Monday 25 January 2027**

Possible elements:

- establish the practical vocabulary teams need for workloads, load, latency, throughput, errors, distributions, resource use, logs, metrics, and traces;
- show the two runs in [Which requests counted?](https://scalableweb.dev/chapters/benchmarking/#which-requests-counted) and let students check both the dashboard's p95 and the user's deadline.
  Then give them the sample assistant conclusion and ask for one sentence they would publish;
- discuss [a request to rank contributors by completed items](https://scalableweb.dev/chapters/benchmarking/#should-the-tracker-rank-contributors).
  Ask what decision the lead needs to make and whose work the log leaves out.
  If the aim is to offer help, ask which items students would inspect and whom they would talk to;
- introduce Little's Law as a way to check whether measurements at one declared boundary are coherent;
- use the book's [event-to-review question](https://scalableweb.dev/chapters/benchmarking/#exercise-measurement-transfer) for a brief individual calculation, then compare boundaries and assumptions in pairs;
- demonstrate a benchmark, browser measurement, request trace, or observability workflow;
- connect the examples to the shared baseline workload, one repeatable primary pressure, and development-workflow evidence teams will reuse across A, B, and C.

One or two live demonstrations can be used depending on time and what the teams have already managed to implement.
By the end of the measurement activities, teams should be able to create and interpret a modest, repeatable baseline.

Briefly preview the fresh build with one small-model agent.
Remind teams to freeze A and bring one result to the Zoom presentations on 1 February.

### 4. Establish presentations

**Monday 1 February 2027 · Zoom**

Before the Zoom session, assign the [architecture chapter](book/02_challenge/04_architecture.md).
In each breakout room, have each team screen-share one path through implementation A and a measurement, trace or failure that bears on its scalability claim.
Ask the other teams which architectural decision could explain what they saw and how they would check that explanation in B.
In the main room, ask the TAs for two contrasting decisions from their rooms.
Have the class identify what evidence supports each choice and what the teams would need to measure in B.
Revisit open questions in Lecture 5.

**11:35–11:55 · Introduce Challenge.** Open the [Challenge brief](specifications/02_challenge.md) and show what teams can carry forward from A when they start a fresh implementation with one small-model agent.
Use one baseline result to ask which architectural choice the team might change in B and how it would test the effect under the same pressure.

### 5. Development friction

**Monday 8 February 2027**

Open the discussion by asking students to find one expectation they recorded during Establish in a diary entry or project decision.
Ask them to recall why they thought so and set that expectation beside one thing they have since observed in their own work, a review or another team's demonstration.
For example, a student might have expected setup to slow a newcomer down, then watched a reviewer start the app in a minute and spend twenty finding where a work item is saved.
In their usual diary entry, students explain how that observation supports or changes their expectation and what they will do or check in implementation B.
If the evidence leaves the question open, identify the observation that would help settle it.
Use the same prompt for remote reflection and invite students to share whichever example they choose in discussion.

Trace the chapter’s filter change together.
A reviewer spends twelve minutes recreating an old event to check whether the feed still shows it with the filter off.
What slowed the reviewer down?
What would they miss if they skipped that check?
Have teams use their review records to identify one place where work stalled and propose a change.
Ask what observation would show that the next reviewer could make progress sooner while still catching the same failure.

### 6. Assumptions under pressure

**Monday 15 February 2027**

Offer an optional comparison of the frozen Establish build teams reviewed and their own frozen A.
In this separate activity, benchmark one common operation on both.
Ask teams to use an approved agent to trace the request in the unfamiliar code, then show how they checked the explanation.
If a team lacks a runnable peer build, use their own A and B or skip this activity.

Ask which observation supports the team's explanation and what they would check in B.
There is no hand-in for this exercise.
Students may discuss it in their diary.
Use the [supplied queue](https://scalableweb.dev/project/challenge/#apply-runtime-pressure) for Little’s Law if application measurements are missing.

Possible elements:

- discuss how local correctness leaves production assumptions untested;
- work through one or more concrete failure or incident chains;
- connect pressure, failed assumption, saturation boundary, amplification, user-visible effect, response, and recovery;
- revisit retries, idempotency, queues, backpressure, degradation, and recovery when the cases justify them;
- use the [status-and-activity retry exercise](https://scalableweb.dev/chapters/reality/#exercise-pressure-retries): ask students to predict individually, inspect all promised effects in pairs, and explain their verdict before revealing the worked answer; change the duplicate domain event to a diagnostic request log and revisit the boundary;
- use [Appendix B's HTTP method discussion](https://scalableweb.dev/appendices/advanced-web-boundaries/#distinguish-http-method-semantics-from-domain-retry-safety) when teams need the distinction between method semantics, response differences, and application-specific retry guarantees;
- apply Little's Law to a suitable queue or in-flight boundary;
- connect the discussion to the repeated primary pressure and bounded correctness or recovery investigation required for Challenge.

The lecture can lean toward cases, a live pressure-map exercise, or project discussion depending on which form makes the causal chain clearest to the group.

Briefly preview delegation across agents.
Teams finish B and prepare one A–B comparison for the Zoom session.

> **Monday 22 February 2027 · Exam week.** No lecture.

### 7. Challenge presentations

**Monday 1 March 2027 · Zoom**

Before the Zoom session, assign the [fleet chapter](book/03_compare/07_agent_fleets.md), including task decomposition, authority, integration, review capacity and Amdahl's Law.
In each breakout room, have every team show evidence of one consequential A–B difference.
Teams might compare how the two builds handled the same pressure, recovered from a failure or supported a change.
Ask the other teams which explanations fit the result and what evidence would distinguish a model effect from a change in stack, workflow or team experience.
Back in the main room, ask the TAs for two comparisons that drew different explanations.
Invite students to name a measurement they could carry into C to distinguish those explanations.

**11:35–11:55 · Introduce Compare.** Open the [Compare brief](specifications/03_compare.md) and demonstrate two independent agent runs in sequence.
Show the handoff, a failed check on the integrated revision and the correction a team member accepts after rerunning the check.
Explain how teams will record one such correction in a compact redacted record and compare a measured workflow cost with B when they start C on 1 March.
Point out the optional matched-trace activity in the brief and explain what the staff handout will provide.

### 8. Scaling pressure and justified responses

**Monday 8 March 2027**

Possible elements:

- capture how students currently see scaling pressure and compare the answers with earlier discussions;
- begin from observed or credibly projected limits rather than from a catalog of techniques;
- discuss saturation, formal models, and examples of caching, indexing, queues, partitioning, rate limiting, orchestration, or geographical distribution;
- work through one application model, naming variables, assumptions, evidence and limits.
  If time permits, illustrate how Amdahl's Law could explain sequential integration or review work;
- use the [feature-and-review exercise](https://scalableweb.dev/chapters/agent-fleets/#exercise-fleets-amdahl): have students predict individually whether doubling agents doubles accepted output, calculate in pairs, then explain the review backlog and challenge one assumption before revealing the worked answer;
- revisit Little's Law and Amdahl's Law through the [model-choice question](https://scalableweb.dev/chapters/scaling/#exercise-scaling-model-choice), asking students to justify the choice before opening the references;
- examine how each response moves complexity and creates another failure or recovery obligation;
- connect the discussion to the before-and-after intervention in one selected implementation, a check of its new failure or recovery obligation, and the shared workload rerun after realistic deployment required for Compare.

The balance between cases, interactive demonstrations, and project clinics can follow the evidence teams have available.
Negative or unresolved interventions are worth discussing when the baseline, change, and uncertainty are clear.

### 9. Compare discussion and course reflection

**Monday 15 March 2027**

Invite teams to bring a result or unresolved question from C.
There is no hand-in today.
Teams can finish the scaling experiment and deployment on a separate copy or branch of A, B or C for Lecture 10.
Ask teams to pair up and compare one decision each would make if it had to maintain the tracker next term.
Each team can use a result, trace or review finding it already has.
What did the team observe, and what else could explain it?
What change in load, staffing or review effort might reverse its choice?

Bring two contrasting cases to the whole class.
For example, one team may prefer the build that handled more requests while another values how easily it recovered from a failed change.
Invite classmates to identify the assumptions behind each choice and a measurement that would help them decide.

Ask **“What is scalability to you?”** again.
Collect the new words before showing the class its first answers.
Then show the approved final cloud alongside the opening screenshot or transcription saved for this course run.
Compare the two views and discuss:

- which ideas persisted;
- which became more precise;
- which new dimensions appeared;
- which apparent certainties disappeared;
- what the class still does not know.

**After class.** Offer the two-part cache prompt in the [private Lecture 9 diary note](docs/diary-pilot/03%20-%20Compare/Lecture%209%20-%20Engineering%20judgment.md), including to students using the remote equivalent.
Students first record their recommendation, first measurement and reason independently.
They then open the handover observation and reconsider their answer before rereading their Lecture 1 entry.
They can also choose an idea from the discussion for their portfolio.

## 10. Compare presentations on Zoom

**Monday 22 March, 10:15–12:00 Helsinki time.** Teams present Compare on Zoom with the TAs. [Session guide](slides/session-10-compare.md)
Use the final evidence index to show a decision and discuss which result changed or confirmed it.
Teams choose their own topics and order.
The [presentation prompts](docs/spring-2027-course-plan.md#compare-presentation-guidance-for-students) offer starting points.

**Course recap after the group session.** Bring the teams back to the main room.
Use two contrasting examples from the presentations to revisit what scaled for users and what scaled for developers.
Close by asking which decision students would revisit and what evidence would change their minds.

## Project presentations

Before Lectures 4, 7 and 10, post the Zoom link, breakout room assignments and speaking order in MyCourses.
Divide the teams evenly among the four TAs, with up to five teams in each TA’s room.
The lecturer hosts the main room, opens the session and brings everyone back to compare findings across rooms.
Teams can present directly from their running build, a screenshot or their existing evidence index.

| Helsinki time | Activity                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------------ |
| 10:15–10:20   | Welcome everyone in the main Zoom room, confirm the order and send teams to their TA’s room.           |
| 10:20–11:20   | TAs lead presentations and questions in four parallel rooms.                                           |
| 11:20–11:35   | Everyone returns to the main room to compare observations from the four TAs.                           |
| 11:35–11:55   | The lecturer introduces Challenge (4), demonstrates the Compare handoff (7) or recaps the course (10). |
| 11:55–12:00   | Take questions and close.                                                                              |

At 60 students in trios, plan for 20 teams.
Each TA hears five teams in an hour.
Give each team six minutes to present and four for questions.
That leaves ten minutes per room for handovers, technical problems and further discussion.
Teams can use existing evidence without preparing a slide deck.
If the cause of a result is unclear, the TA can ask, “What would you measure one level deeper to check that explanation?”
Naming the next measurement is enough.
Ask each TA to bring back one discovery and one recurring difficulty.
Invite the class to compare explanations before the lecturer’s talk.
Rooms with fewer teams can use the remaining time to compare results.

Teams screen-share the evidence they chose.
Open class browsing after the Establish and Challenge reviews and after the Compare evidence deadline. [Class browsing](specifications/project_procedures.md#submit-one-evidence-bundle-per-phase)

## Shared engineering sessions

In each phase, have teams choose a course topic to explore together during project work, following the [common protocol](specifications/project_procedures.md#shared-engineering-sessions).
Rotate operator, challenger, and validator responsibilities across Establish, Challenge, and Compare.
Use the existing decision record or AI-use log for its evidence.
These sessions take place within project work and replace ordinary discussion and reflection; they are not additional lecture activities or submissions.

## Learning diary and reflection

The learning diary provides the main individual space alongside the bounded group experience.
Entries do not need a rigid lecture template, but prompts can be offered when useful:

- What idea, case, or project observation changed or sharpened my view?
- What did I learn from another team?
- Which claim or decision would I now revise?
- What did I personally contribute to or investigate in the current phase?
- What remains uncertain, and how might I learn more?

For the final grade proposal, ask what changed the student’s thinking, which decision or check they influenced and what they would do differently. [Rubric](specifications/grading.md#final-self-and-peer-assessment)

At the end of each phase, students can reflect on the relationship between the group's evidence and their own current understanding.
This does not require every student to have completed every task.
It asks them to make their learning, contribution, and remaining questions visible.

## Adapting during the first run

After each lecture, keep a short teaching note:

1. What discussion or demonstration produced useful learning?
2. What concept remained unclear?
3. What recurring project obstacle appeared?
4. What should receive more or less time in the next lecture?
5. Which student question should be carried forward?

This is a working plan rather than a promise to follow the same format every week.
The course should become more specific in response to what the first cohort actually builds, measures, questions, and learns.
