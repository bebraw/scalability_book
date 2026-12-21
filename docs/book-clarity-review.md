# Clarity review for Elements of Scalable Web Development

Author’s revision checklist · 17 December 2026 · [Reviewed revision `b3219e5`](https://github.com/bebraw/scalability_book/tree/b3219e53a94dfe62090ae46b65a9e09e37ed8888)

Each checkbox points to a passage where a student might form a different picture from the one you intended.
The bold question is for you as the author.
Tick the box when you have revised the passage or decided the reader should work it out.
Line links refer to the local manuscript at the reviewed revision.
Search for the quoted words if the lines move.

**Revision pass · 21 December 2026.** All 171 items have been addressed, including eight discussed with the author.
Where a question assumed an incident the author didn’t recall, the revision describes the observation or practice the author could confirm.

## Where I’d start

**Follow Friday’s completion through the book.** Put one completion behind twenty newer starts.
Ask what the first two rows should contain in each version of the feed.

| What the reader asks for                                                                                   | First row           | Second row        |
| ---------------------------------------------------------------------------------------------------------- | ------------------- | ----------------- |
| [Latest 20 events](../book/01_establish/01_what_is_scalability.md#L44-L48)                                 | Newest start        | Next newest start |
| [Completed work first, within the latest 20](../book/01_establish/02_scalable_development.md#L177-L180)    | Newest start        | Next newest start |
| [Completed work first, across the full history](../book/01_establish/02_scalable_development.md#L177-L180) | Friday’s completion | Newest start      |
| [Only completions](../book/01_establish/03_benchmarking.md#L541-L546)                                      | Friday’s completion | No second row     |

The example assumes exactly 21 events, with the most recent first within each group.
The first two interpretations look identical in this example.
Move the completion to position 20 and they separate.
The last two look identical if a test checks only the first row.
By the [recap](../book/03_compare/09_recap.md#L90-L95), which of these promises did the second agent check?

**Then revisit three passages where your answer changes what students take away.**

1. [Chapter 1 on speed blindness](../book/01_establish/01_what_is_scalability.md#L161-L168).
   A technically good change can still take a project in the wrong direction.
   What made you notice that in your own work?
2. [Chapter 4 on the six-second read](../book/02_challenge/04_architecture.md#L445-L458).
   A request started at four seconds and answered at six could change the verdict.
   Which timestamp did the team record?
3. [Chapter 7 on removing a reviewer](../book/03_compare/07_agent_fleets.md#L98-L103).
   A reviewer who rejects everything would shine in the experiment as written.
   What happens when the same reviewer sees a correct revision?

## Find a reading

Each link opens the notes for that reading.
The last column suggests one passage to tackle first if time is short.
The complete checklist follows in reading order.

| Reading                                           | Topic                              | First passage to revisit                              |
| ------------------------------------------------- | ---------------------------------- | ----------------------------------------------------- |
| [Introduction](#introduction)                     | Two kinds of scalability           | L9 · What does “first” mean?                          |
| [Part I](#part-i)                                 | Establish                          | L44 · Which hypothesis goes in the decision record?   |
| [Chapter 1](#chapter-1)                           | Scalability                        | L161 · Losing sight of the goal                       |
| [Chapter 2](#chapter-2)                           | Coding agents                      | L93 · The interrupted CSV prediction                  |
| [Chapter 3](#chapter-3)                           | Benchmarking                       | L206 · Time to deliver a fix and time to index a file |
| [Part II](#part-ii)                               | Challenge                          | L47 · Which workload carries over to B?               |
| [Chapter 4](#chapter-4)                           | Architecture                       | L445 · When did the read begin?                       |
| [Chapter 5](#chapter-5)                           | Development friction               | L96 · What must a reversal preserve?                  |
| [Chapter 6](#chapter-6)                           | Production failures                | L175 · Who saw two successes?                         |
| [Part III](#part-iii)                             | Compare                            | L34 · Deploying after an unsuccessful experiment      |
| [Chapter 7](#chapter-7)                           | Agent fleets                       | L98 · The reviewer who always rejects                 |
| [Chapter 8](#chapter-8)                           | Scaling responses                  | L302 · Holding the arrival rate steady                |
| [Chapter 9](#chapter-9)                           | Recap                              | L90 · When does the missing event become a defect?    |
| [Appendices](#appendices)                         | Choosing a method                  | L6 · Browser timing or server trace?                  |
| [Appendix A](#appendix-a)                         | Reproducibility                    | L36 · A setup that needed manual help                 |
| [Appendix B](#appendix-b)                         | Web application boundaries         | L114 · The missing SQLite transaction                 |
| [Appendix C](#appendix-c)                         | Formal models                      | L121 · Which second steps were observed?              |
| [Appendix D](#appendix-d)                         | Durable workflows                  | L33 · What the webhook and the slide have in common   |
| [Appendix E](#appendix-e)                         | Observability                      | L45 · Finding both records of one check-in            |
| [Slideotter](#slideotter)                         | Presentation authoring             | L40 · A slide that missed your point                  |
| [Thesis Journey Tracker](#thesis-journey-tracker) | Supervision                        | L36 · Editing a note twice                            |
| [Kirjolab](#kirjolab)                             | Scientific writing                 | L53 · What changed in your template?                  |
| [Webernetes](#webernetes)                         | Comparing a simulator to a cluster | L23 · Which check restarted the container?            |
| [Hosting guide](#hosting-guide)                   | Optional project guide             | L24 · What survived the restart?                      |
| [Agent security guide](#agent-security-guide)     | Optional project guide             | L10 · Work after cancellation                         |

## Introduction

**[Elements of Scalable Web Development](../book/00_introduction.md)**

The Monday feed makes the two kinds of scalability tangible.
The first place I lose the thread is the moment a change to the sort order also seems to change what belongs on the page.

- [x] [L9–11](../book/00_introduction.md#L9-L11) “completed work to appear first” can mean sorting the latest entries or searching the entire history for completions.
      A perfectly fresh cache could show the wrong set if the team chose the wrong rule. **Should the reader notice that ambiguity now, or should the opening isolate the stale copy and save the ambiguity for Chapter 2?**

- [x] [L26–30](../book/00_introduction.md#L26-L30) “When a check fails” follows an agent acting as a user.
      I had to go back to decide whether the check failed while the agent was using the application or while it was implementing a feature. **Whose failed check are we looking at, and what result does the developer see?**

- [x] [L46–49](../book/00_introduction.md#L46-L49) “How this book was made” names the models and dates.
      The preceding pages have made me curious about your own judgment. **Which suggestion about this book did you reject or substantially change, and what did you see that the agent missed?** A short example here could lead into the field note in Chapter 1.

- [x] [L101–104](../book/00_introduction.md#L101-L104) “which explanation fits the evidence” may leave a student expecting the three builds to separate the effects of experience, model and design. **If C took half the time of A, what is one conclusion you would accept and one you would challenge?**

- [x] [L112–120](../book/00_introduction.md#L112-L120) “the named phase record” and “the phase evidence index” arrive together just as a new student is deciding where to put work. **Could you follow the two-minute edit and twenty-minute test search from the previous paragraph into the team hand-in and the individual reflection?**

## Part I

**[Establish — Build and measure a baseline](../book/01_establish/00_establish.md)**

The restart check gives the first agent session a useful, visible result.
I'd give the stack choice the same precision.

- [x] [L30–42](../book/01_establish/00_establish.md#L30-L42) “what updates in the other” tests synchronization, whereas the Elixir question asks how much browser code the team writes. **What would a student have to inspect after the second browser updates to answer the question you posed?**

- [x] [L44–49](../book/01_establish/00_establish.md#L44-L49) “Revisit your hypothesis after the first check” could refer to the workspace surviving a restart or to the team’s question about its chosen stack. **Which prediction belongs in the first decision record, and what result would make the team revise it?**

## Chapter 1

**[What does it mean to scale?](../book/01_establish/01_what_is_scalability.md)**

Keep the two cases at [L186–190](../book/01_establish/01_what_is_scalability.md#L186-L190).
They let the reader predict why another server might help or lengthen the queue.
The passages below would benefit from that same opportunity to make a prediction.

- [x] [L3–15](../book/01_establish/01_what_is_scalability.md#L3-L15) “how long your teammate waited to see it” sets up a question the [worked example](../book/01_establish/01_what_is_scalability.md#L38-L44) leaves open.
      A request can return seeded events in 10 ms while live updates take ten seconds to appear. **Does the wait start at commit or when the teammate opens the feed, and which part ends before rendering?**

- [x] [L19](../book/01_establish/01_what_is_scalability.md#L19) “one accepted event” sounds precise until two people try to complete the same active task. **What should each person see, and how many events should the team find afterward?** That case would distinguish one event per request from one per accepted transition.

- [x] [L24–28](../book/01_establish/01_what_is_scalability.md#L24-L28) “pressure P” introduces six letters before the reader has made a claim.
      Only a few are explicitly mapped back to the example. **Which part of the four-client experiment is a constraint, which is the boundary, and what would the letters help a student do next?**

- [x] [L38–40](../book/01_establish/01_what_is_scalability.md#L38-L40) “no request may fail or remain unfinished” leaves the end of the run open.
      A request sent at 4 minutes 59.990 seconds might finish 20 ms later. **When do clients stop sending, and when do you count a request as unfinished?** Separating order, timeliness and completion would make each verdict easier to check.

- [x] [L73–77](../book/01_establish/01_what_is_scalability.md#L73-L77) “without collapsing into one score” anticipates a score the reader hasn’t yet seen. **What bad decision might a team make if faster feed reads could offset a week of extra review time in its score?**

- [x] [L81–83](../book/01_establish/01_what_is_scalability.md#L81-L83) “the work displaced elsewhere” gives me no place to look. **If the server sends the whole history and the browser finds the latest 20 entries, whose resource use should I measure?**

- [x] [L91–93](../book/01_establish/01_what_is_scalability.md#L91-L93) “the authoritative outcome and acceptable user experience” abstracts away the contrast between the person and the integration. **Which saved fact must both be able to rely on, and how would each learn that the operation succeeded?**

- [x] [L97–102](../book/01_establish/01_what_is_scalability.md#L97-L102) “the useful write, read, analytical, deletion, archival, and recovery paths can diverge” asks the reader to picture six changes at once. **Which two operations could initially use the same event list, and what would make you separate them as history grows?**

- [x] [L106–108](../book/01_establish/01_what_is_scalability.md#L106-L108) “accepted product output” could mean merged patches, released features or work a user can now complete. **If three patches implement one improvement that has yet to ship, how much output would you count?**

- [x] [L116–122](../book/01_establish/01_what_is_scalability.md#L116-L122) “production data adopts a representation” hides the moment a choice becomes expensive. **What does the first real write leave behind that reverting the code cannot undo?**

- [x] [L124–154](../book/01_establish/01_what_is_scalability.md#L124-L154) “Check a decision's reversibility” gives change a four-step method, a rehearsal and a decision log.
      The other three pressures receive much shorter treatments. **How much must a student be able to do here before following the rest of the chapter, and which steps could wait for Friction?**

- [x] [L138–149](../book/01_establish/01_what_is_scalability.md#L138-L149) “retain the stored categories” is followed by continued reading and, temporarily, writing.
      I know what must survive before I know what the team wants to undo. **At the end of the reversal, what can a user still see and what can they no longer do?**

- [x] [L161–168](../book/01_establish/01_what_is_scalability.md#L161-L168) “speed blindness” describes losing sight of the intended direction.
      A change can be well understood, defect-free and entirely unnecessary. **Can you recall a change you nearly accepted because it was ready, then realized you didn’t want?** That moment would tell me what to watch for in my own work.

- [x] [L167–168](../book/01_establish/01_what_is_scalability.md#L167-L168) “alternate rapid generation and bounded changes” gives me two conditions that can overlap. **Would you vary how quickly patches arrive, how much each patch contains or how often you pause to reconsider the goal?**

- [x] [L179–184](../book/01_establish/01_what_is_scalability.md#L179-L184) “distinguish user-visible failure from waiting, overload, duplication, or stale derived state” puts symptoms and possible causes side by side.
      A duplicate is itself visible. **What does the operator see that distinguishes two saved events from one event displayed twice?**

- [x] [L229–239](../book/01_establish/01_what_is_scalability.md#L229-L239) “pressure → binding limit → response → trade-off → evidence” introduces a second framework.
      The goal and boundary from the first have disappeared from the diagram. **When should students move from stating the claim to investigating a limit, and what should they carry over unchanged?**

- [x] [L247–249](../book/01_establish/01_what_is_scalability.md#L247-L249) “move repeatable findings earlier” leaves the finding and the timing implicit. **What would a check catch while the agent is still working that a human would otherwise find during review?**

- [x] [L283–289](../book/01_establish/01_what_is_scalability.md#L283-L289) “the activity feed's p95” assumes the abbreviation is familiar.
      The embedded exercise also uses it. **Could the earlier 95% example introduce the term and point ahead to [how Chapter 3 chooses which requests count](../book/01_establish/03_benchmarking.md#L16-L36)?**

## Chapter 2

**[Where do coding agents help?](../book/01_establish/02_scalable_development.md)**

The proposed repair that strips commas from a title is an excellent trap.
A student can see exactly what a passing check would have missed.
The chapter loses some of that momentum when a different example interrupts a prediction.

- [x] [L8–21](../book/01_establish/02_scalable_development.md#L8-L21) “LLM and its observe–decide–act loop” sits under controller, while the harness runs tools, keeps state and returns results.
      The table gives me nowhere obvious to put the harness. **When the model requests a forbidden file, which part of this table actually stops the read?**

- [x] [L38–52](../book/01_establish/02_scalable_development.md#L38-L52) “Generators transform declared models” follows an explanation where a model chooses actions.
      A novice could read both uses of _model_ as an LLM. **Could the table name the calendar schema as the generator’s input and show what the coding agent still has to decide?**

- [x] [L54–71](../book/01_establish/02_scalable_development.md#L54-L71) “Give the agent the failing row” comes directly after a duplicate-record incident.
      I initially pictured a database row from that incident.
      The first malformed CSV row appears further down. **Could you show the calendar row as you return to the export task, before telling the reader what to give the agent?**

- [x] [L80–81](../book/01_establish/02_scalable_development.md#L80-L81) “each **accepted change**” settles when to count a change.
      It leaves the unit open. **If one contributor fixes quoting, filtering and empty exports in one patch and another sends three patches, would their throughput differ?** [Chapter 3](../book/01_establish/03_benchmarking.md#L200-L212) gives a reason to care.

- [x] [L93–123](../book/01_establish/02_scalable_development.md#L93-L123) “predict how many fields a CSV parser will read” is a good invitation.
      A diagram, a table and a possible third column intervene before I can compare my answer with yours. **Would you let me see the four parsed values before introducing the event ID decision?**

- [x] [L149–154](../book/01_establish/02_scalable_development.md#L149-L154) “a browser that needs the fallback” assumes I know what the browser normally does for me. **Which of the three clicks would behave incorrectly without the fallback, and how would I know I exercised that path?**

- [x] [L177–180](../book/01_establish/02_scalable_development.md#L177-L180) “Should Friday's completion appear on the first page?” is a wonderfully precise question.
      A yes still permits a page of completions only or a page with starts below them. **With just one completion in the entire history, what should appear in the other 19 slots?** This sets up the [filter in Chapter 3](../book/01_establish/03_benchmarking.md#L541-L546).

- [x] [L241–265](../book/01_establish/02_scalable_development.md#L241-L265) “whether the work continues depends on where that process runs” leaves me deciding between the editor, the harness and the command it started. **If I close the editor while tests run, what would I need to know about who launched them and who keeps the session alive?** The Pi and Zed pairing could carry this explanation.

- [x] [L296–300](../book/01_establish/02_scalable_development.md#L296-L300) “Agents learn patterns from your codebase” can sound like a claim about lasting changes to the model.
      The incident concerns code a later task can see. **What would a fresh session have to read to repeat the authorization shortcut?**

- [x] [L318–338](../book/01_establish/02_scalable_development.md#L318-L338) “check returns success” covers a scheduler finishing its pass, while the patch exercise concerns a real test result reaching the wrong revision. **What question about the evidence connects these cases?** I would ask what completed and which job or patch that completion belongs to.

- [x] [L342–355](../book/01_establish/02_scalable_development.md#L342-L355) “Package a reusable capability” introduces a long list, then switches among a guide, a dependency and a skill. **If you extracted just the logout-dialog check, which files would travel with it and which decisions would the receiving project still make?**

- [x] [L361–372](../book/01_establish/02_scalable_development.md#L361-L372) “more pull requests per week” and “longer on average to complete tasks” are easy to read as opposing answers to one question. **Could the same developer finish more pull requests and spend longer on each task in a single week?** Asking that before the studies would give the reader a reason to notice the units.

- [x] [L445–452](../book/01_establish/02_scalable_development.md#L445-L452) “what question could the number of starts answer after an item finishes?” changes the subject from current work to historical events halfway through a handover. **If the active item finishes now, which number changes immediately and which stays the same?** That small calculation could make the question about labels much easier to answer.

## Chapter 3

**[What can a benchmark tell you?](../book/01_establish/03_benchmarking.md)**

The opening table earns its space.
It lets readers calculate two apparently contradictory results from the same twenty requests.
I’d carry that habit of naming exactly what gets counted into the agent and overload examples.

- [x] [L46–50](../book/01_establish/03_benchmarking.md#L46-L50) “no additional customer a timely reply” goes beyond the counts.
      The same 18 requests needn’t have succeeded in both runs, and one customer might send several. **Are you claiming the total stayed flat or that nobody benefited individually?**

- [x] [L55–79](../book/01_establish/03_benchmarking.md#L55-L79) “repeat the workload above” gives me 100 posts a second and two buffer sizes.
      I still can’t tell how many notifications I should expect. **For one post, which clients are owed a notification, and what happens to a notification recovered on reconnect after the deadline?**

- [x] [L128–143](../book/01_establish/03_benchmarking.md#L128-L143) “sent only half the planned traffic” could mean a misconfigured generator, or that the system slowed and the clients waited.
      The second possibility is the lesson [later in the chapter](../book/01_establish/03_benchmarking.md#L225-L232). **Which log entry would justify treating the 190 ms run as a missing trial?**

- [x] [L147–166](../book/01_establish/03_benchmarking.md#L147-L166) “one attempted **trial**” comes just after you increase the retry allowance. **If an agent tries three patches in one session and the reviewer accepts the third, how many trials, retries and accepted outcomes go in the report?** A single filled row would help more than another definition.

- [x] [L171–186](../book/01_establish/03_benchmarking.md#L171-L186) “how much time that finding saved” has two possible starting times.
      The comment appeared fifteen minutes after the report.
      An agent handed that clue at the start of a replay skips whatever investigation went into it. **Are you timing diagnosis after the handoff or the whole wait from the original report?**

- [x] [L206–212](../book/01_establish/03_benchmarking.md#L206-L212) “how soon after a repository update” sounds like an example of elapsed time from assignment to rollout.
      One clock measures the indexing service and the other measures the team. **What target must the deployed index meet before you stop the team’s clock?**

- [x] [L246–267](../book/01_establish/03_benchmarking.md#L246-L267) “Count offered, admitted, and completed work separately” leaves out a distinction the next example needs. **If 420 starts were scheduled, 410 sent and 400 admitted, which number would you call offered load, and where would you report the ten missed starts?**

- [x] [L262–270](../book/01_establish/03_benchmarking.md#L262-L270) “about six seconds” is a useful estimate for clearing 30 outstanding requests.
      A reader might report that estimate as the recovery time. **If the queue empties in six seconds but the next ordinary request takes twice as long as before, has the service recovered?**

- [x] [L283–287](../book/01_establish/03_benchmarking.md#L283-L287) “three miss the deadline” is the precise point where the p95 objective can still pass. **Would you ask the reader to locate the 57th result among 60, then predict the verdict if just one more request became slow?** That separates a percentile objective from a deadline for every request.

- [x] [L325–343](../book/01_establish/03_benchmarking.md#L325-L343) “Mean latency can improve while tail latency or error rate becomes worse.” That can happen without anyone optimizing a target. **What might a team change specifically to improve the mean, and which users would lose out?** This would show the incentive behind Goodhart’s law.

- [x] [L460–487](../book/01_establish/03_benchmarking.md#L460-L487) “A rejected entry must never appear.” A pending row could be visible while the server decides. **Is showing a clearly marked pending entry allowed, or must the browser wait for acceptance before displaying anything?** Two teams could implement different interfaces and both believe they protected the user.

- [x] [L501–514](../book/01_establish/03_benchmarking.md#L501-L514) “55 additional task successes” is a difference between two totals.
      It can sound as if every previous success survived and exactly 55 failures were repaired. **Would you call this a net gain and ask which individual tasks changed verdict?**

- [x] [L550–561](../book/01_establish/03_benchmarking.md#L550-L561) “the runner records a valid latency” comes before the stored item and event are checked. **If the receipt passed in 38 ms but the event is missing afterward, what stays in the latency report and what claim must the team withdraw?** That would bring the opening dashboard problem back into the student’s own project.

## Part II

**[Challenge — Expose architectural assumptions](../book/02_challenge/00_challenge.md)**

The browser that silently sorts each page again gives readers a good reason to trace the whole request.
I wanted to follow that mistake a little further before moving on to development tools.

- [x] [L16–25](../book/02_challenge/00_challenge.md#L16-L25) “Technical debt reduces optionality” — The example shows an extra editing cost.
      The heading makes a further claim about losing choices. **What could the team once change independently that it now has to release in step with something else?**

- [x] [L29–34](../book/02_challenge/00_challenge.md#L29-L34) “added earlier structural feedback” — I can picture a reviewer noticing the duplicate sort too late.
      I have a harder time picturing what changed in your own practice. **Which mistake in Kirjolab prompted a particular check, and when would that check now interrupt an agent?**

- [x] [L47–56](../book/02_challenge/00_challenge.md#L47-L56) “apply the same pressure” — The nearest comparison is the benchmark on two teams’ builds.
      Chapter 6 asks students to repeat their own first build’s primary pressure, which could be a different workload. **If I benchmarked a peer’s summary endpoint but varied history size in my own feed, which run do I repeat on B?**

## Chapter 4

**[Where should work happen and state live?](../book/02_challenge/04_architecture.md)**

Maya’s missing comment makes the difference between sending a page, a list and a single event easy to see.
The sections on HTTP and storage would benefit from the same device, a small change that makes two plausible designs behave differently.

- [x] [L10–18](../book/02_challenge/04_architecture.md#L10-L18) “For either request” — The previous sentence names two application styles.
      The two requests are back in the opening scene.
      A reader could start comparing serverless applications with single-page applications here. **Could you name the feed read and the task start again, then fill in the four roles for one of them?**

- [x] [L23–34](../book/02_challenge/04_architecture.md#L23-L34) “A cluster can perform the origin-server role.” — The reader has just learned four roles.
      A fifth appears alongside two meanings of “origin” before we see the tracker again. **If the origin returns a cached summary, which question in the opening table does that answer, and which one remains open?**

- [x] [L43–46](../book/02_challenge/04_architecture.md#L43-L46) “storing the receipt after the effect leaves a failure window” — The diagram loses a reply after a complete transaction.
      This sentence introduces a different failure halfway through two separate writes.
      The consequences are easy to conflate. **If the process stopped between those writes, what would the next server find when it looked up K?**

- [x] [L70–74](../book/02_challenge/04_architecture.md#L70-L74) “removes a justified constraint” is hard to reconcile with Chapter 1, where a constraint such as privacy or a budget is something the team must respect. **Do you mean relieving a measured bottleneck, or getting the team to reconsider a limit it chose?**

- [x] [L113–118](../book/02_challenge/04_architecture.md#L113-L118) “HTTP is therefore architectural material” — I have a list of HTTP features, but I still need to see how one of them changes where work happens. **Which response header could let the next feed request end in the browser, and whose work would that save?**

- [x] [L212–225](../book/02_challenge/04_architecture.md#L212-L225) “turn selected data into a document” — We were investigating which parts of a view a bookmark preserves.
      The XSLT example changes the question to where the view gets built, just as I expect to compare the two browser sessions. **Would “Who builds the first page?” be a better home for this example, or does moving the transformation change what the bookmark reproduces?**

- [x] [L254–260](../book/02_challenge/04_architecture.md#L254-L260) “Raw events may support replay or audit” — I can see how the summary could be rebuilt.
      I still can’t tell whether a complete history is assumed for the tracker, or whether the current item record can contain facts missing from the events. **If the latest event says “started” and the item says “complete”, what would you inspect before repairing either record?**

- [x] [L268–271](../book/02_challenge/04_architecture.md#L268-L271) “a document can keep an aggregate together” — Five storage choices share one sentence. “Aggregate” is especially hard to place when an activity summary could also be called an aggregate. **Which pieces of a work item would you read and change together, and would you include its entire history in that document?**

- [x] [L303–314](../book/02_challenge/04_architecture.md#L303-L314) “A read replica, index, or materialized result” puts three things under one question about lag.
      A student might assume that every index has an independent refresh schedule. **In the tracker, which copy changes as part of the write and which one could still show yesterday’s answer after the write commits?**

- [x] [L393–398](../book/02_challenge/04_architecture.md#L393-L398) “whether the approach produces useful results” — Your account of working outside your strongest language makes this a useful test of what you can delegate.
      The reader needs one result you know how to judge independently of the generated code. **What mistake in the knowledge base would you expect the Jena prototype to catch?**

- [x] [L445–454](../book/02_challenge/04_architecture.md#L445-L454) “Six seconds after the application accepts the write” — The promise uses the start of a read and the acknowledgment of a write.
      The later trial records read starts explicitly.
      A read begun at four seconds could return the old count at six without breaking that promise. **Did the reader send the request at six seconds, or receive the answer then, and which clock starts at zero?**

## Chapter 5

**[Why are simple changes sometimes so hard?](../book/02_challenge/05_friction.md)**

The twelve-minute setup and the query that takes seconds make the cost of review easy to picture.
Returning to them in the summary works well.
I’d carry that reviewer through the decision log and the choice of checks so students can see which work the team actually keeps.

- [x] [L17–25](../book/02_challenge/05_friction.md#L17-L25) “decide what an omitted category means” — Leaving the category blank when creating an event and clearing a filter when reading the feed are two different actions.
      Both could be described as omitting the category. **Which control is on the submission form, which is on the feed, and what should each blank value do?**

- [x] [L28–31](../book/02_challenge/05_friction.md#L28-L31) “Inspecting the query result helps distinguish the two.” — On a cache hit, the failing request might never run the query.
      A correct query rerun in isolation still leaves several ways for the wrong rows to reach the screen. **What would you record on the actual failing request to tell which filter populated the cached response?**

- [x] [L78–84](../book/02_challenge/05_friction.md#L78-L84) “reduced the developer’s wait to 10 seconds” appears beside a five-minute setup.
      One reader may think the setup work vanished, another that it happened before the developer arrived. **Which clock would still be running if the prepared environment went unused?** This is a chance to introduce the later distinction between waiting and effort.

- [x] [L96–102](../book/02_challenge/05_friction.md#L96-L102) “an ordinary code revert no longer restores the prior state” — An older release might work perfectly while leaving new category values in storage.
      Restoring the exact old data would discard accepted information, which Chapter 1 asks us to preserve. **What must be true after a safe reversal, and whose ability to read the saved categories matters?**

- [x] [L124–134](../book/02_challenge/05_friction.md#L124-L134) “Link tests for uncategorized events and older clients” — The table looks like a completed decision record, yet its evidence field gives the writer an instruction.
      A student could copy it without distinguishing a planned check from an observed result. **At the point the team accepts the trial, what has it actually checked and what remains to be demonstrated before release?**

- [x] [L178–185](../book/02_challenge/05_friction.md#L178-L185) “one understandable owner for each rule” — In a few lines, an owner could be the code that rejects a value, the contract that promises a behavior or the document a person edits first. **If the specification allows a category that the database rejects, where should a contributor look to decide which one to change?**

- [x] [L189–196](../book/02_challenge/05_friction.md#L189-L196) “the versions the authors classified as cleaner” — We move from a teammate maintaining an unfamiliar stack to an agent rereading files.
      I don’t know which property of the repositories might explain the difference or how it bears on the teammate. **Which concrete feature of the cleaner version would you ask a maintainer to look for in the tracker?**

- [x] [L217–235](../book/02_challenge/05_friction.md#L217-L235) “Ordinary project readiness” — The validation and migration examples appear twice, but the table leaves the baseline abstract.
      Two teams might put the same migration check in different stages and disagree about when it must run. **For the category change, which checks run on every contribution and which become necessary because this change touches stored events?**

- [x] [L278–285](../book/02_challenge/05_friction.md#L278-L285) “on the next run” — The arithmetic makes the break-even point clear.
      If the same reviewer uses the script again, both familiarity and automation still favor the faster run. **Would you time setup separately, try a fresh reviewer, or change the order of the manual and scripted runs to distinguish the explanations?**

## Chapter 6

**[What breaks in production?](../book/02_challenge/06_reality.md)**

The two histories behind one timeout and the two ways to get a total of four check-ins are especially effective.
Several other passages could use that same precision about what an observer saw and what they can infer.

- [x] [L29–39](../book/02_challenge/06_reality.md#L29-L39) “traffic exposed a second path with the same problem” — The second outage is the part I most wanted to understand.
      The diagram tells me there were two paths.
      During the incident you knew about only one. **What did you see that pointed you to the first path, and which page or request might have exposed the second one earlier?**

- [x] [L69–81](../book/02_challenge/06_reality.md#L69-L81) “The earlier test had used warm caches” — The opening clue and the recovery account mention a ten-minute test, a slow disk rebuild, draining another zone and restarting nodes.
      I lost track of which machines could still handle authentication at the moment of the decision. **When responders considered one more restart, which nodes were already unavailable and what would another restart put at risk?**

- [x] [L149–154](../book/02_challenge/06_reality.md#L149-L154) “failed forward” — Readers who skip the optional incident reveals encounter this phrase without the decision that gives it meaning.
      It can sound like another failed recovery attempt, especially with “Fix forward” appearing later. **Could you name the writes GitHub kept and the ones it still had to reconcile in the table itself?**

- [x] [L159–164](../book/02_challenge/06_reality.md#L159-L164) “In the existing pressure probe” — The passage goes from a study of catastrophic failures to an instruction that presumes a particular experiment is already running.
      A student who has only tested a growing feed may never have seen a dependency error. **Which probe do you have in mind, and what could that student do if the run produced no errors?**

- [x] [L175–188](../book/02_challenge/06_reality.md#L175-L188) “Request-success metrics look healthy” — The browser saw a timeout.
      The origin may have logged two successful writes, and the feed may still show nothing.
      Each would give a different account of success. **Which component reports the healthy metric, and what exactly does it count as one success?**

- [x] [L196–199](../book/02_challenge/06_reality.md#L196-L199) “within the caller’s scope” — A user could have access to two workspaces and issue command C7 in both.
      Appendix B spells out several checks that a reader could miss here. **When is the second C7 a retry, when is it a separate operation and when should the receiver reject it as conflicting reuse?**

- [x] [L225–229](../book/02_challenge/06_reality.md#L225-L229) “gains on two web-generation benchmarks with different success measures” — “Gains” could mean more correct repairs, fewer attempts or less time.
      The following exercise asks readers to choose a check without seeing what either benchmark rewarded. **What did each benchmark count as success, and could one of them have passed a repair that lost a change on reload?**

- [x] [L258–265](../book/02_challenge/06_reality.md#L258-L265) “strong observation” is the condition for fixing forward.
      An operator could satisfy that wording with a dashboard that stays green while attendance is wrong. **Which count or comparison from the check-in incident would tell you it was safe to continue the repair?**

- [x] [L270–277](../book/02_challenge/06_reality.md#L270-L277) “once requests succeed again” — A successful HTTP response can still show the wrong attendance count.
      An operator and an organizer might hear very different promises in “service restored”. **Which capability could the operator honestly say was back, and what warning would people at the door still need?**

- [x] [L306–325](../book/02_challenge/06_reality.md#L306-L325) “interactive work is 12 s old and rising” — This might be the oldest queued request, an average across waiting work or the age of an item already being processed.
      None directly tells me how long a particular attendee waited. **Which event starts the twelve-second clock, which items does it cover and what other timestamp would connect it to the dashboard?**

## Part III

**[Compare — Evaluate workflows and scaling responses](../book/03_compare/00_compare.md)**

The two opening questions make the same cache look attractive or expensive depending on what changes next.
The project overview could use that same precision about what stays fixed across builds.

- [x] [L26–28](../book/03_compare/00_compare.md#L26-L28) “check C against the same browser behavior as A and B” — Suppose A and B both show an error on a rejected transition, but only B leaves the history unchanged.
      A reader could treat a previous build as the reference. **Which shared expectation should settle what C has to reproduce?**

- [x] [L34–38](../book/03_compare/00_compare.md#L34-L38) “when you deploy the revised application” — Chapter 8 allows the experiment to justify keeping the original design.
      A team whose new cache made the feed slower may be unsure which revision to deploy for the comparison. **If the team rejects the change, which revision do you want it to run in the deployment exercise?**

## Chapter 7

**[When are multiple agents better than one?](../book/03_compare/07_agent_fleets.md)**

The narrow-screen label is a strong test of the chapter’s central question.
Both implementations pass the supplied checks, yet a reader on a phone has a reason to prefer one.
Bring that distinction between passing a check and earning acceptance into the experiments and the handoffs.

- [x] [L9–15](../book/03_compare/07_agent_fleets.md#L9-L15) “In a second, independent run” — The reviewer necessarily depends on the implementer’s revision.
      One student might share the implementer’s reasoning, another just the rule and the code. **Which information should the second agent see if you want an independent interpretation of the rule?**

- [x] [L46–49](../book/03_compare/07_agent_fleets.md#L46-L49) “Integrated fleet” — The earlier choices tell me when agents work together.
      The last tells me how software manages them.
      A dispatcher could run the same sequential handoff as a person. **Can a team choose both sequential delegation and an integrated fleet, and what decision does each choice settle?**

- [x] [L82–88](../book/03_compare/07_agent_fleets.md#L82-L88) “with messaging enabled and disabled” — If the agents can still see each other’s edits, logs or failing tests, a finding can travel without a message. **In the run with messaging disabled, what can the second agent learn about the first agent’s work before integration?**

- [x] [L98–103](../book/03_compare/07_agent_fleets.md#L98-L103) “how often each workflow rejects the faulty version” — A reviewer that rejects every revision immediately would score perfectly on both detection and speed. **What would you learn by slipping a corrected version into the trials without telling the reviewer which version it received?**

- [x] [L142–149](../book/03_compare/07_agent_fleets.md#L142-L149) “whether adding agents improved” — A shorter review queue could mean fewer submissions, more abandoned changes or more acceptances.
      The optional exercise near the end distinguishes these outcomes. **Which counts should a student follow here to tell whether the reviewer accepted more changes per hour?**

- [x] [L186–200](../book/03_compare/07_agent_fleets.md#L186-L200) “Independent checks passed after the run” — The later browser check is also described as independent.
      Hearing that both versions passed 24 of 24, I wondered whether the screen width had been checked and judged acceptable. **Could the table name what those 24 checks covered while saving the separate phone test for the reveal?**

- [x] [L212–217](../book/03_compare/07_agent_fleets.md#L212-L217) “found issues my usual reviewer had missed” — The interesting part of this field note is your judgment about which findings to pursue. **Can you recall one finding you accepted and one you dismissed as a preference, and what a person using the software would have noticed in each case?**

- [x] [L226–243](../book/03_compare/07_agent_fleets.md#L226-L243) “Treat optional guidance as a workflow hypothesis.” The proposed comparison holds mandatory constraints fixed, but a student still has to decide what may be removed. **Could you give two lines from the same project instructions, one you would omit for the trial and one you would keep in both runs?**

- [x] [L308–316](../book/03_compare/07_agent_fleets.md#L308-L316) “observability, predictability, and directability” — The concrete dispute about changing an event schema disappears just when it could explain all three terms. **What would the interface agent actually send you that would let you see what changed, anticipate a broken client and stop the migration?**

- [x] [L345–361](../book/03_compare/07_agent_fleets.md#L345-L361) “Model, harness, limits and actual resource records” — The packet starts as instructions for future work and ends with information available only after a run. **If I hand you the packet halfway through an interrupted task, which fields should already be filled in, and who updates the rest?**

- [x] [L436–446](../book/03_compare/07_agent_fleets.md#L436-L446) “until someone accepted the result” — The comparison counts failed attempts, but its clock has no endpoint for an entire run that exhausts its budget without acceptance. **How would you put a twenty-minute failed run beside a fifteen-minute accepted one without losing either the effort or the difference in outcome?**

## Chapter 8

**[Which bottleneck should you tackle first?](../book/03_compare/08_scaling.md)**

The two 400 ms requests give the reader a reason to learn how a system works.
I’d use them to introduce the response table, then return to them when an apparently obvious fix needs a second look.

- [x] [L9–36](../book/03_compare/08_scaling.md#L9-L36) “common pressures to the contracts each response adds” — The opening asks where one second went.
      Before I can investigate, I have to absorb seven families of responses, including partitioning and load shedding. **Would the table work better as a reference after the reader has made a first choice between requests A and B?**

- [x] [L62–65](../book/03_compare/08_scaling.md#L62-L65) “Choosing between these explanations” — A slow query can occupy the connection that the next request is waiting for.
      Both explanations can be true in the same trace. **Which two competing explanations for the delay in releasing that connection would lead you to try different fixes?**

- [x] [L90–93](../book/03_compare/08_scaling.md#L90-L93) “blocked threads can make a CPU-based autoscaler misread demand” — The retry example walks through every step.
      This one leaves me to infer even the direction of the mistake. **If every worker is waiting for a database connection, what might the CPU chart show while the request queue grows, and what would the autoscaler do?**

- [x] [L97–108](../book/03_compare/08_scaling.md#L97-L108) “retries can consume headroom before useful demand changes” — The lab explicitly gives each event one visit per stage and excludes retries.
      A student could leave looking for the setting that produced this conclusion. **What would the offered rate become if ten of every hundred original requests returned for one more attempt?**

- [x] [L115–120](../book/03_compare/08_scaling.md#L115-L120) “Do backlog, throughput, and average time agree?” — If backlog counts only people waiting and average time includes service, the student is counting different parts of the journey. **For a request that waits 300 ms and runs for 5 ms, during which intervals would it count toward the average number in the system?**

- [x] [L151–155](../book/03_compare/08_scaling.md#L151-L155) “Reported evidence” — GitHub’s figure describes a change after an intervention.
      Spotify’s delay and Shopify’s full queues describe the original trouble.
      The shared column makes it easy to read all three as verdicts on the fixes. **Which rows let us judge how much better the service became?**

- [x] [L160–164](../book/03_compare/08_scaling.md#L160-L164) “Scaling techniques have resource profiles.” The [later example](../book/03_compare/08_scaling.md#L246-L255) makes this far more vivid by halving the bytes per read while daily traffic rises. **Could you ask the reader here to predict when the saving disappears, then let the later calculation answer it?**

- [x] [L193–199](../book/03_compare/08_scaling.md#L193-L199) “approaches an application requirement” — I can picture round-trip time approaching a deadline.
      I struggle to picture a regional failure or a residency rule approaching a requirement. **What would force the tracker to keep data in a region even if every request were already fast enough?**

- [x] [L207–212](../book/03_compare/08_scaling.md#L207-L212) “the isolated minority” — I pictured one voting replica in Alice’s region and one in Bob’s.
      Once separated, neither has a majority.
      The appendix lab introduces a third region. **Where are the votes in this flight example, and which side can still confirm a seat?**

- [x] [L266–271](../book/03_compare/08_scaling.md#L266-L271) “responsiveness where it mattered” — The commit interval tells me how quickly the implementation changed.
      The panel replacement tells me what the browser did.
      I still want to hear what improved for you as an adviser. **What interruption in a supervision session did the partial refresh remove?**

- [x] [L302–308](../book/03_compare/08_scaling.md#L302-L308) “at the same request rate” — Chapter 1’s four readers each wait for a response before sending another request.
      A slower fallback would make those same readers send fewer requests per second, easing the load during the outage. **Should this test hold the reader count fixed or keep requests arriving at the original rate?**

## Chapter 9

**[What would you build differently next time?](../book/03_compare/09_recap.md)**

Returning to Friday’s completion gives the book a satisfying ending.
Keep the line about the code starting fresh while the people don’t.
The main opportunity is to let readers see when the missing completion changes from a legitimate result into a defect.

- [x] [L30–32](../book/03_compare/09_recap.md#L30-L32) “completed work first” — Chapter 3 used the same Friday event to ask for completions **only**.
      Both rules can put it first, which conceals the difference. **With one completion and twenty newer starts, what should a reader see in the second row under each rule?**

- [x] [L56–63](../book/03_compare/09_recap.md#L56-L63) “comparing the summary with the event history” — The counts could disagree while an update waits in a healthy queue or because the server never enqueued it. **What observation would let the operator tell a delayed update from one that will never arrive without intervention?**

- [x] [L65–67](../book/03_compare/09_recap.md#L65-L67) “one useful result” — If nobody opens the summary, the worker can complete a thousand updates while the number of views stays zero. **Would you count an up-to-date summary, a summary someone actually viewed, or a decision it helped them make?**

- [x] [L90–95](../book/03_compare/09_recap.md#L90-L95) “caught the missing completion” — Under the opening rule, the page could legitimately leave that event out.
      Here it counts as a mistake, but we never hear which ordering rule the team chose. **Which ordering rule had the team chosen when the second agent raised the alarm?**

- [x] [L103–116](../book/03_compare/09_recap.md#L103-L116) “show the trade-offs of your preferred design in the matrix” — The displayed table pairs each topic with a question.
      I have to invent where A, B, C and a proposed combination of their best features belong. **Could one filled-in feed row show how to place a measured result, a missing measurement and a proposed design side by side?**

- [x] [L127–129](../book/03_compare/09_recap.md#L127-L129) “As in art, part of the skill is knowing where to look.” — The next two sentences sound distinctly personal, and I wanted to stay with that experience. **Which explanation in this book forced you to change your mind when you tried to describe what the user would actually see?**

## Appendices

**[Appendices](../book/04_appendices/00_appendices.md)**

The questions make this a useful page to return to when something goes wrong.
A reader who has only a symptom may still have two plausible starting points.

- [x] [L6–11](../book/04_appendices/00_appendices.md#L6-L11) “Where did a slow request spend its time” — A student sees a slow check-in at the door.
      They may have no idea yet whether the request itself was slow. **What clue would send them first to A to time the interaction or to E to inspect the server trace?**

## Appendix A

**[Reproducible development environments](../book/04_appendices/A_reproducible_environments.md)**

The creation timeline makes two different measurements of one operation easy to see.
The setup audit and the page comparison could use the same precision about what counts as success.

- [x] [L13–15](../book/04_appendices/A_reproducible_environments.md#L13-L15) “above roughly three times the benchmark specification” — The sentence moves from infrastructure errors to agents choosing different solutions.
      I can picture a run failing for lack of memory, but the second finding needs a different mental picture. **What could an agent choose to do with the extra resources that would fail on a teammate’s machine?**

- [x] [L36–46](../book/04_appendices/A_reproducible_environments.md#L36-L46) “any undocumented intervention or retry” — A reviewer installs a missing package by hand.
      The authors add it to the instructions and CI passes on an image that already has it. **What would the replay in step 4 have to start without to show that the revised instructions fixed the problem?**

- [x] [L48–52](../book/04_appendices/A_reproducible_environments.md#L48-L52) “the weakest environment contract that still supports the decision” — The four choices read like successive levels of protection.
      An isolated build could still put the current time into its output, giving two builders different files. **Which of the four promises can a team meet independently, and which does the course expect together?**

- [x] [L108–123](../book/04_appendices/A_reproducible_environments.md#L108-L123) “the browser check found the new item and its event” — A check might find a node in the page while an overlay still blocks the user.
      Later the filter example asks for visible, usable rows. **At 160 ms, what exactly did the check observe, and what could the user still be waiting for?**

- [x] [L161–168](../book/04_appendices/A_reproducible_environments.md#L161-L168) “When did the main content appear?” — The banner example has just separated the largest element from the content the reader came to use.
      The table’s first question quietly puts them back together. **If the banner paints first and the list arrives a second later, which question about the page can LCP answer?**

- [x] [L191–198](../book/04_appendices/A_reproducible_environments.md#L191-L198) “Did the result stand out from the variation between runs?” — Imagine the median improves, the ranges overlap and one run after the change is slower than all five earlier runs.
      Two teams could draw opposite conclusions. **What would you say about that result, and what would make you run the comparison again?**

## Appendix B

**[Advanced control boundaries in web applications](../book/04_appendices/B_advanced_web_boundaries.md)**

Alice’s lost reply gives the reader a reason to care about every identifier.
The hardest passages change the question halfway through an example, especially when moving from a saved decision to its consequences for a caller.

- [x] [L28–40](../book/04_appendices/B_advanced_web_boundaries.md#L28-L40) “Hidden protocol session” — Both rows show the client sending an identifier, and both allow a deployment to route it back to one server.
      The word “hidden” is doing a lot of work. **What fact about Alice’s earlier request does the server have to remember in one design and receive explicitly in the other?**

- [x] [L44–56](../book/04_appendices/B_advanced_web_boundaries.md#L44-L56) “command should fail” — The emphasis on a new command invites a question about the original one.
      Suppose the workspace becomes read-only after Alice’s first write but before her retry, and she still has read access. **What should she receive for C7 now, and which permission governs access to that saved result?**

- [x] [L77–81](../book/04_appendices/B_advanced_web_boundaries.md#L77-L81) “enforce uniqueness in the shared store” — I can see how the losing transaction avoids a second event.
      Its caller might still receive a database error, a rejected transition or the first caller’s success. **What should the losing request do after the conflict to deliver the retry guarantee Alice was promised?**

- [x] [L98–102](../book/04_appendices/B_advanced_web_boundaries.md#L98-L102) “The same invariant is threatened” — After an early success reply and a crash, both writes could be missing together.
      The work item and its history would agree perfectly, yet Alice would have lost acknowledged work. **Which promise does each failure break, and whose observation would reveal it?**

- [x] [L114–117](../book/04_appendices/B_advanced_web_boundaries.md#L114-L117) “find the SQLite transaction” — A student opening the linked starter will find a deliberately unimplemented receiver operation.
      They could spend time hunting for working transaction code elsewhere. **Should they identify where the transaction belongs in the starter, or inspect a receiver they have already completed?**

- [x] [L169–185](../book/04_appendices/B_advanced_web_boundaries.md#L169-L185) “Waiting indefinitely for communication sacrifices availability” — The definition allows any finite delay.
      A reader picturing the lab’s heal button could reasonably suggest waiting until the link comes back. **Can you state before the proof whether the network is ever required to heal, and why that matters to the argument?**

- [x] [L209–213](../book/04_appendices/B_advanced_web_boundaries.md#L209-L213) “catches up to an agreed position” — The example ends at E3 just as the hard part begins.
      Suppose E4 arrives while the new summary is being verified. **If the team switches at E3, which process counts E4, and what saved position tells it where to start?**

- [x] [L257–269](../book/04_appendices/B_advanced_web_boundaries.md#L257-L269) “required behavior becomes available” — The diagram puts readiness before submission, while the exercise allows the interaction itself to trigger loading.
      A plain HTML form might already submit without any client code. **What happens to the first click on this particular form if the JavaScript handler has yet to load?**

- [x] [L280–297](../book/04_appendices/B_advanced_web_boundaries.md#L280-L297) “The application controlled geometry, spacing, overflow, and media placement.” — The field note moves from when a form works to who decides a slide’s layout.
      The shared renderer explains preview fidelity, but I lost the link to the preceding exercise. **What decision about a generated interface should the reader carry from Slideotter back to the event form?**

- [x] [L408–412](../book/04_appendices/B_advanced_web_boundaries.md#L408-L412) “preserve one old consumer request or script” — Replaying an old request can still return a valid response that an older client refuses to parse.
      A script running the old parser would expose that failure. **Which part of the old consumer must the team preserve to justify saying it still works?**

## Appendix C

**[Formal scalability and reliability models](../book/04_appendices/C_scalability_models.md)**

The four-event timeline and the 100 adjudicated attempts let readers check the arithmetic themselves.
A few changes of population, time window and target are easier to miss than the mathematics.

- [x] [L70–74](../book/04_appendices/C_scalability_models.md#L70-L74) “which portions of their residence times lie outside the window?” — B completes at exactly three seconds.
      Its completion falls outside the shortened window even though all two seconds of its stay contribute to the area. **Could you ask readers to account for B and C separately before comparing the arrival rate with A’s duration?**

- [x] [L99–110](../book/04_appendices/C_scalability_models.md#L99-L110) “including rejected, stopped, and failed attempts” — All 100 attempts in the example produce an initial result.
      A model call that times out before returning anything gives the reviewer no prediction to mark right or wrong. **Where does that attempt go in the counts for initial correctness, detection and final completion?**

- [x] [L121–126](../book/04_appendices/C_scalability_models.md#L121-L126) “each correct on 90 of 100 runs” — The example assumes both outcomes are observable on every run.
      In a workflow that stops on the first failure, step two may run only 90 times. **How would you distinguish the success rate a team can observe there from the second step’s success rate across all 100 inputs?**

- [x] [L130–134](../book/04_appendices/C_scalability_models.md#L130-L134) “whether the workflow remains above 50% correct completion” — Readers first predict against 50%, then the lab recommends a repair setting against 95%.
      The default result of 60.6% clears one and misses the other. **What should a student conclude from that difference before moving a slider?**

- [x] [L138–142](../book/04_appendices/C_scalability_models.md#L138-L142) “assigns the first terminal outcome to the whole run” — A detected, unrepaired error visibly stops the workflow.
      An undetected error might let the remaining steps run. **If step two silently goes wrong and step three stops safely, which category does the lab count, and what assumption makes that choice reasonable?**

- [x] [L156–161](../book/04_appendices/C_scalability_models.md#L156-L161) “find the first concurrency level after the modeled peak” — The lab shows up to 32 workers.
      With α = 0.03 and β = 0.0005 the curve is still rising at 32, so a student following the instructions may never see a decline. **How should they report a peak they cannot locate within the displayed range?**

- [x] [L170–174](../book/04_appendices/C_scalability_models.md#L170-L174) “25,000 slot requests per second” — Seeing 60,000 queries finish per second beside that figure made me wonder how more work could leave than enter.
      The calculation checks the population inside MySQL, but the relationship to slot requests stays open. **What, if anything, does the report establish about how many statements use one slot?**

## Appendix D

**[Durable workflows and retry-safe effects](../book/04_appendices/D_durable_workflows.md)**

The subscriber can see what the worker has forgotten.
That contrast makes the opening memorable.
The same concrete treatment would help when the text moves into replay and the recovery of partially reviewed work.

- [x] [L12–19](../book/04_appendices/D_durable_workflows.md#L12-L19) “replay reuses results that reached workflow history” — The distinction between replaying a decision and repeating an external call hinges on the word “reached.” **At the instant of the crash, which entry for E42 would appear in the workflow history, and which missing entry leaves the worker unsure whether to send again?**

- [x] [L33–41](../book/04_appendices/D_durable_workflows.md#L33-L41) “I have encountered this problem repeatedly” — Coming from the webhook, I expected another case where nobody knew whether an action had happened.
      Here the model returned a slide and the author knows which words are wrong. **What specific recovery problem do the two stories share, and where does the analogy end?**

- [x] [L43–49](../book/04_appendices/D_durable_workflows.md#L43-L49) “the user's evolving presentation intent” — A reader could preserve the prompt, the last approved slide or every field the user edited and believe they had captured that intent. **If the author fixes a title and generation crashes while rewriting the body, what should still be there when the deck reopens?**

- [x] [L78–80](../book/04_appendices/D_durable_workflows.md#L78-L80) “the worker can retry and recover the original result” — The lab restarts the worker while the receipt still exists.
      A worker offline over a long weekend may retry after the receiver has discarded it. **How long must the receiver remember the delivery key relative to the last retry the worker or an operator may initiate?**

## Appendix E

**[Observability and request tracing](../book/04_appendices/E_observability.md)**

The two check-ins give the trace an immediate purpose.
Request C is a particularly good opportunity to show where a trace stops answering questions and which record to consult next.

- [x] [L28–34](../book/04_appendices/E_observability.md#L28-L34) “leaving 16 ms elsewhere in the request” — Some of the remainder is still visible.
      Publishing the dashboard update takes 5 ms in A and 8 ms in B, and validation takes the same time in both. **Could you ask students to separate the extra 3 ms they can name from the 13 ms between or outside recorded child spans?**

- [x] [L36–38](../book/04_appendices/E_observability.md#L36-L38) “Could one request be holding a connection that another needs?” — A slow write and a long wait in the same trace can make that explanation feel persuasive.
      The wait in B happens before B’s own write. **What would you need to see in another request’s timeline or in the pool records to support that explanation?**

- [x] [L45–48](../book/04_appendices/E_observability.md#L45-L48) “using the check-in’s identifier” — Looking up the event ID returned by the successful attempt could find one row even if the timed-out attempt created a different row. **Which identifier is shared across both attempts, and what would you count to catch two records for one check-in?**

- [x] [L59–64](../book/04_appendices/E_observability.md#L59-L64) “Repeat the same workload and compare the two traces.” — A student could inject the delay before capturing either trace, then run the delayed case twice.
      The prediction also comes after the instruction to cause the fault. **Which run should they capture first, and when should they write down their prediction for the second?**

## Slideotter

**[Slideotter – Learning faster than the product converged](../case-studies/slideotter.md)**

The question of whether a presenter brings a second paper gives the case a strong ending.
I'd want that test of usefulness in mind when reading about the first month of work.

- [x] [L3–7](../case-studies/slideotter.md#L3-L7) “the studio gained a more specific use” could describe a workflow you implemented or one presenters actually adopted. **By August, had you watched anyone make and rehearse a talk with it, or had you reached the point where you could try that experiment?**

- [x] [L28–34](../case-studies/slideotter.md#L28-L34) “the server writes the change when the author applies it” sounds like the acceptance step.
      Later the author approves a digest and reviews the outline. **If I apply a slide edit, have I also endorsed its interpretation of the paper, or is that a separate decision?**

- [x] [L40–43](../case-studies/slideotter.md#L40-L43) “Some slides still missed my point.” This is where your memory of using the tool could do more than the model name. **Can you give one slide’s intended claim, the emphasis the model chose and the edit you made before you would present it?**

- [x] [L47–58](../case-studies/slideotter.md#L47-L58) “broadened the operating model” makes an interesting cost hard to picture. **Which simple change to the local studio forced you to do extra work for desktop or cloud delivery before a second presenter needed it?**

- [x] [L67–70](../case-studies/slideotter.md#L67-L70) “reserves 2½ minutes” made me wonder whether that time was for questions, transitions, or a safety margin. **Who chose that allowance, and which assumption about the remaining 17½ minutes would rehearsal test?**

- [x] [L81–85](../case-studies/slideotter.md#L81-L85) “the source figure is corrected to 600 ms” is a subtle example.
      At least 95 searches within 0.6 seconds still implies at least 95 within 0.8 seconds. **Did you choose this direction deliberately to show why a source change can merit review even when the slide remains true?** Reversing the correction would pose a different problem.

## Thesis Journey Tracker

**[Thesis Journey Tracker – Keeping a supervision dashboard small](../case-studies/thesis-journey-tracker.md)**

The decision to drop calendar integration gives “small” a useful meaning.
The story is clearest whenever I can tell which responsibility the adviser kept and which one the software took on.

- [x] [L3–5](../case-studies/thesis-journey-tracker.md#L3-L5) “a team of two” sets the scale for the whole case.
      I can imagine two advisers using the tool, two people maintaining it or one of each. **Who entered the notes, and who had to restore service if something went wrong?**

- [x] [L24–32](../case-studies/thesis-journey-tracker.md#L24-L32) “hardened import for production rollout” is the first hint of an existing source of records. **What was being imported, and what mistake would have made it unsafe to use the dashboard at the next meeting?** A fictional example would be enough.

- [x] [L36–39](../case-studies/thesis-journey-tracker.md#L36-L39) “saving a note could advance an internal recurring schedule” makes an ordinary edit sound consequential. **If you reopen yesterday’s note to correct a typo, what keeps the meeting from moving ahead a second time?** This would make the meaning of _saving_ concrete.

- [x] [L46–54](../case-studies/thesis-journey-tracker.md#L46-L54) “The release checks the author needs” leaves the central judgment to the reader. **Which one of July’s checks would you insist on seeing before a push today, and what failure could you live with learning about afterward?**

- [x] [L58–65](../case-studies/thesis-journey-tracker.md#L58-L65) “still agree” is the proposed recovery check.
      A restored note and a restored schedule could agree while both are a meeting behind. **What known meeting date and next occurrence would you put in the synthetic data before taking the backup?**

## Kirjolab

**[Kirjolab – When code production scaled faster than architecture](../case-studies/kirjolab.md)**

The 12,495-line file is vivid enough to become the reader’s entire explanation.
The case becomes much more useful once the reader can follow a particular change through the old and new designs.

- [x] [L7–10](../case-studies/kirjolab.md#L7-L10) “an integration I could not have achieved alone in the same time” asks readers to know three other products. **What could a researcher do from finding a paper to changing a sentence that previously required moving between tools?**

- [x] [L39–45](../case-studies/kirjolab.md#L39-L45) “Finding the owner of an editor action” might mean finding a maintainer or locating the code that decides what happens. **Which edit were you trying to make on 25 July, and where did you first look in vain?**

- [x] [L47–49](../case-studies/kirjolab.md#L47-L49) “sorting through that inherited material” hints at a cost of the same template that protected the refactor. **Which inherited instruction or skill sent you or an agent in the wrong direction, and what would you leave out next time?**

- [x] [L53–59](../case-studies/kirjolab.md#L53-L59) “I brought this part of the development loop back into my template.” The antecedent could be the directory structure, the refactoring practice or a new analysis step.
      Mutation checks were already present at [L28](../case-studies/kirjolab.md#L28). **What precisely changed in the template as a result of this experience?**

- [x] [L63–79](../case-studies/kirjolab.md#L63-L79) “an owner outside the manuscript” introduces a proposed design, an implemented service and a package shared by two products. **If a researcher corrects a PDF annotation today, which product can see the correction, and which would need the proposed live connection?** The same example could join the diagram to the implementation history.

- [x] [L81–87](../case-studies/kirjolab.md#L81-L87) “a reason to keep two responsibilities together or move one out” leaves me with a good exercise and no example of your judgment. **Which answer about a new edition would persuade you to keep source registration and claim approval together?**

## Webernetes

**[Webernetes – Comparing generated behavior with a real cluster](../case-studies/webernetes.md)**

The missing observation between two passing checks is the heart of this short case.
Make it easy to tell which experiment the reader is watching.

- [x] [L3–10](../case-studies/webernetes.md#L3-L10) “deploy the broken release” takes readers into [Chapter 8’s lab](../book/03_compare/08_scaling.md#L172-L184).
      The next section describes a separate test on two systems. **Which result can I observe in the browser, and which claim would require running the same test on a real cluster?**

- [x] [L16–21](../case-studies/webernetes.md#L16-L21) “Both checks could pass” is the surprise.
      The first might run before the container starts and the second after its endpoint recovers. **Could you put the missing observation between them in the prose and ask what the container, probe and pod should each report at that instant?**

- [x] [L23–26](../case-studies/webernetes.md#L23-L26) “That check could restart the container” follows a section about readiness.
      A new reader could attribute the restart to the readiness check. **Which check could trigger a restart, which one affects routing, and which one should have completed first?**

## Hosting guide

**[Hosting the tracker](hosting-the-tracker.md)**

The distinctive work item gives a beginner something they can recognize after a restart.
I’d carry that specificity into the choice of environment and the benchmark.

- [x] [L3–14](hosting-the-tracker.md#L3-L14) “start with a free service” could send a student straight to signup.
      The [Compare brief](../specifications/03_compare.md#L84-L88) calls for an instructor-approved environment. **What should a course team check before choosing a host, especially if its current tracker uses a local SQLite file?**

- [x] [L24–29](hosting-the-tracker.md#L24-L29) “recover the data it wrote” could suggest a backup was restored.
      The application instance was replaced while the database remained available. **Which failure has the student just survived, and which separate test would establish recovery from loss of the database?**

- [x] [L31–33](hosting-the-tracker.md#L31-L33) “the same revision, fixture resets, and timing boundary” makes resetting a remote database sound routine. **How should a first-time deployer recognize a disposable benchmark workspace and confirm that the reset cannot touch anyone else’s work?**

## Agent security guide

**[Agent security readings](agent-security-reading.md)**

The page can serve as a short route from permission to enforcement to evidence.
At present the three links ask the reader to supply that connection.

- [x] [L3–8](agent-security-reading.md#L3-L8) “enforce that decision” takes me from the person allowed to approve an action to a tool that limits directory access, then to a project’s contribution policy. **If an agent may read a repository privately, which further decision determines whether it may draft the public issue text?**

- [x] [L10–14](agent-security-reading.md#L10-L14) “account for retries and cancelled work” sounds like a cost exercise in a security guide. **What would a request made after the parent task was cancelled tell you to investigate about the worker’s permission to continue?**
