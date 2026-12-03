# Spring 2027 course delivery plan

CS-E4770 meets on nine Mondays, **10:15–12:00 Helsinki time**, from **11 January to 15 March 2027**.
There is a break on **22 February** for Aalto's assessment week.
The lecture dates are booked.
Staff preparation dates, submission deadlines and feedback dates below are working targets for the first run. [January and February bookings](https://sisu.aalto.fi/kori/api/study-events/aalto-SE-ASIO-9008305-7333152) · [March bookings](https://sisu.aalto.fi/kori/api/study-events/aalto-SE-ASIO-9008305-7333158) · [Aalto academic calendar](https://www.aalto.fi/en/student-guide/academic-calendar)

Teams build the same Work Activity Tracker three times.
They present **Establish** and **Challenge** live when the class is about to start the next build.
For **Compare**, each team records a **10–15 minute presentation** after the final lecture.
That leaves Lecture 9 available to discuss what the teams learned, and gives teams time to consider the peer audit before recording. [Project introduction](../specifications/00_introduction.md)

**MyCourses is the submission destination for all three phases.** One teammate submits the group project on behalf of the team.
Each student submits their own portfolio through a separate private assignment.
This keeps assessed copies in Aalto's own course workspace. [Submission decision](adrs/accepted/ADR-070-use-mycourses-for-aalto-submissions.md)

## Before the first lecture

- **Fri 11 Dec 2026.** Agree who handles group formation, technical support and grading.
  Prepare the Establish group assignment and private portfolio assignment. [Spring 2027 MyCourses workspace](https://mycourses.aalto.fi/course/view.php?id=50783)
  In the diary ZIP for this run, add the portfolio assignment’s published name and direct link to **Start here**, **Establish Overview** and **04-Portfolio**.
  Repeat for Challenge and Compare as their assignments open.
- **During the December pilot.** Ask the pilot student to try the optional project starter, from setup to checking that a newly created workspace survives a restart.
  Note where they need help understanding the task or checking the result, and use that observation to revise the first-week instructions. [Project starter](../course-tools/project-starter/README.md)
- **Fri 18 Dec.** Rehearse one Establish hand-in in MyCourses with fictional teams.
  Have one team submit, its assigned reviewers download that exact revision and return an audit, and a classmate try to open it before and after the audit window closes.
  Have a student open the distributed diary ZIP, follow its Establish link through Aalto sign-in, submit a private portfolio and check the returned staff feedback.
  Verify that only the student and authorized staff can read the entries, confidential assessment and individual scores.
- **Mon 21 Dec.** Publish the assessment criteria in the MyCourses syllabus, including the agreed late-work rule and how to request an extension.
  This is three weeks before Lecture 1. Explain the rule again at the opening lecture. [Aalto syllabus timing](https://www.aalto.fi/en/programme-directors-handbook/curriculum-information-about-study-units-and-study-unit-implementations) · [Aalto assessment guidance](https://www.aalto.fi/en/teachers-handbook/learning-assessment-at-aalto-university)
- **Fri 8 Jan 2027.** Publish the teaching calendar, submission links and remote participation arrangements.
  Test the approved Establish model, access, cost policy and fallback.
  Starting from the student view of MyCourses, find the first reading, optional practice, required project evidence and next deadline.
  Walk through the first lecture using those links. [Course environment sheet](../specifications/course_environment.md) · [First-lecture preparation](course-system.md#prepare-the-first-lecture)

## Forming project groups

- **Before registration closes.** Staff prepare numbered project groups in MyCourses, a Group choice activity with three places per group, and a private way to request a match.
  Sisu registration closes on **Mon 4 Jan at 23:59**.
  Confirmed registration gives students access to participate in the course workspace. [Spring 2027 Sisu registration](https://sisu.aalto.fi/kori/api/course-unit-realisations/aalto-cur-P-c235ee0b-0fd6-11f1-8c99-0050569455c9) · [Aalto’s MyCourses access guide](https://www.aalto.fi/en/services/mycourses-setting-up-the-workspace) · [MyCourses group setup](https://www.aalto.fi/en/services/mycourses-groups-and-groupings)
- **Tue 5 Jan.** Open optional sign-up through **Fri 8 Jan**.
  Publish the dates, the MyCourses Group choice link and the private staff contact for matching when sign-up opens.
  Students who want to work together each select the same numbered group.
  A pair can leave its third place open.
  A student looking for teammates can join an open group or ask staff privately to place them.
- **Mon 11 Jan, Lecture 1.** Make time for students to meet, including anyone joining for the first time.
  Staff introduce students looking for teammates to pairs with an open place and help resolve access issues.
- **Fri 15 Jan.** Staff check the confirmed roster, place anyone still waiting and publish approved team memberships in MyCourses.
  Allow corrections through **Mon 18 Jan** and use the approved groups for the Establish hand-in. [Group formation rules](../specifications/00_introduction.md#shared-work-and-individual-assessment)

## Choosing a technology stack

At the first project session, ask teams to share a stack they might try and one question they could investigate with it.
List their ideas where everyone can see them and invite teams still deciding to explore a direction nobody has picked yet.
Teams with similar interests can choose the same stack. [Example stacks and questions](https://scalableweb.dev/parts/establish/#choose-an-implementation-direction)

Each team chooses its primary language and framework family in Establish and normally keeps them for Challenge and Compare.
Teams start each implementation from fresh source.
A team can earn full credit with the same stack throughout. [Technical freedom](../specifications/00_common_project.md#where-your-design-can-differ) · [Fresh-build rules](../specifications/project_procedures.md#start-each-implementation-fresh)

A team with a specific learning question can propose a stack change to the instructor before starting the affected build.
If approved, record the question in the existing decision log and keep the acceptance scenarios and shared workload comparable.
For example, if B takes longer to build after a framework switch, both learning the framework and working with the smaller model could explain the extra time.
Discuss those possibilities in the final comparison. [Challenge starting conditions](../specifications/02_challenge.md#starting-conditions)

## Teaching calendar

| Monday                   | In the room                                                                                                  | Work around the lecture                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| 11 Jan · 1               | Introduce the tracker and grading, help students find teammates and save the opening scalability word cloud. | Students try the Establish tools and record their own response to the cache question in their diary.                        |
| 18 Jan · 2               | Use a coding-agent example to practise deciding whether a change works.                                      | Teams get A running with one large-model agent and demonstrate a repeatable check, with TAs helping resolve setup problems. |
| 25 Jan · 3               | Interpret benchmark results and decide which claims the measurements support.                                | Teams finish A's baseline while staff assign reviewers, arrange the live presentations and verify the small-model setup.    |
| 1 Feb · 4                | Teams present A live and use their baseline observations to frame Challenge.                                 | Teams audit an assigned frozen A and begin a fresh build B with one small-model agent.                                      |
| 8 Feb · 5                | Revisit an Establish prediction and examine a development bottleneck the teams encountered.                  | Staff return A feedback in time for teams to use it on B.                                                                   |
| 15 Feb · 6               | Benchmark the same operation on a peer’s frozen A and the team’s own frozen A.                               | Teams check an agent’s explanation against the peer code, relate the finding to B and run B’s pressure and recovery checks. |
| 22 Feb · Assessment week | No lecture.                                                                                                  | Teams can submit B early if they wish.                                                                                      |
| 1 Mar · 7                | Teams present B live, explain one consequential A–B difference and hear the brief for Compare.               | Teams begin fresh build C with the approved fleet and carry out their assigned review of B.                                 |
| 8 Mar · 8                | Discuss a team's scaling experiment and agree what to measure next.                                          | Teams test an intervention, deploy the selected revision and rerun the workload.                                            |
| 15 Mar · 9               | Compare decisions in small groups and discuss two contrasting cases together.                                | Reviewers audit C and students can include the closing reflection in their private portfolios.                              |

Keep the assessment week free of course deadlines.

Before Lecture 6, check that each team can reopen the Establish submission it audited in early February and run its own frozen A alongside it.
Have another frozen build or a runnable staff reference ready for blocked access.
This comparison uses released Establish work while teams are still building B. [Challenge activity](https://scalableweb.dev/project/challenge/#benchmark-an-unfamiliar-implementation)

At the start of each phase, give teams time to make one small change with the assigned model and their chosen harness and run its check.
In Compare, use a delegated task so staff can help resolve fleet setup problems before the main build.
For the live presentations, teams can use a result or screenshot from their existing evidence index as a project card.

Compare has the largest project allocation at **39 hours per student**, with two weeks from launch to source freeze.
By **19 February**, staff should rehearse the fleet, prepare the matched traces and test one simple deployment route so teams can start building on 1 March.
Check that students can use a compact run log to explain a fleet failure and can analyze the supplied traces with the published instructions. [Course workload](../course_plan.md#workload) · [Compare brief](../specifications/03_compare.md#what-to-do-and-submit)

During Lecture 9, ask “What is scalability to you?” a second time and collect the new word cloud before revealing January's.
Teams can draw on the discussion and subsequent audit when they record.

After Lecture 9, offer the opening cache question as a private diary prompt for the Compare portfolio.
Students first record whether they would keep the cache and what they would measure.
Then they open the shift-handover observation and compare their reasoning with their January entry. [Lecture 9 teaching notes](../lecture_plan.md#9-compare-discussion-and-course-reflection) · [Lecture 9 diary note](diary-pilot/03%20-%20Compare/Lecture%209%20-%20Engineering%20judgment.md)

### How much deployment to require

Aalto's sixth learning outcome calls for practical experience designing, building and deploying web applications that scale.
The fifth asks students to evaluate scalability.
One deployment can serve both outcomes when students use it to test whether a conclusion from their development environment still holds. [Aalto course learning outcomes](https://www.aalto.fi/en/open-university-course-list/designing-and-building-scalable-web-applications-d)

**First-run proposal.** Give teams one supported route, such as a course-provided VM on which they can start their application as a service.
Each team chooses A, B or C, deploys the revision from its scaling experiment, reruns the shared baseline workload and explains one observed difference or limit.
Use the existing evidence index for the steps and results.
Local run evidence is sufficient for the operational requirement in Establish and Challenge.
The Compare rubric includes the deployed run in a five-point criterion shared with scaling and modelling.
It has no separate deployment passing threshold. [Compare brief](../specifications/03_compare.md#validate-one-realistic-deployment) · [Assessment rubric](../specifications/grading.md#compare-specific-criteria-10-points)

Offer the Chapter 8 Kubernetes lab as an optional way to explore orchestration.
Students can terminate a pod, watch the controller replace it and check whether requests succeed.
Teams can earn full credit on the simpler deployment route.
If we decide to make deployment of a team's own project optional, first identify where each student will get hands-on deployment practice, for example through a guided release on a prepared service, and revise the Compare brief and rubric accordingly. [Chapter 8 orchestration lab](../book/03_compare/08_scaling.md#orchestration-control-loop-lab)

## Proposed hand-ins and feedback

| Phase         | Frozen source and initial evidence due | Peer audit due | Final technical evidence and private portfolio due | Staff feedback target |
| ------------- | -------------------------------------- | -------------- | -------------------------------------------------- | --------------------- |
| Establish (A) | Mon 1 Feb, 09:00                       | Thu 4 Feb      | Mon 8 Feb                                          | Fri 12 Feb            |
| Challenge (B) | Mon 1 Mar, 09:00                       | Thu 4 Mar      | Mon 8 Mar                                          | Fri 12 Mar            |
| Compare (C)   | Mon 15 Mar, 09:00                      | Thu 18 Mar     | Mon 22 Mar, including the team recording           | Fri 2 Apr             |

All times are local to Helsinki.
After each freeze, staff give the assigned reviewers the frozen source and change probe.
Once the audit window closes, staff open the technical work for class browsing.
The team links its response and final evidence to the frozen submission in MyCourses.
Each student submits their diary selections and self- and peer-assessment in the private MyCourses portfolio assignment for that phase. [Submission stages and class access](../specifications/00_introduction.md#submit-each-phase-in-stages)

### Preparing staff to mark Establish

Before the first feedback round, have the markers assess two fictional conclusions from Lecture 3 under the _Scalability evidence and reasoning_ criterion.
One team concludes that service improved because p95 fell from 240 ms to 40 ms.
The other reports that p95 fell for completed responses, both runs served 18 of 20 requests within the user's 120 ms deadline, and timeouts rose from zero to two.
Compare the marks and the feedback each marker would give.
What evidence would the first team need to support its claim? [Lecture 3 case](https://scalableweb.dev/chapters/benchmarking/#which-requests-counted) · [Project rubric](../specifications/grading.md#common-criteria-20-points)

With 50 students in about 17 teams, allow for 51 group projects and up to 450 lecture entries across 150 private portfolios.
At that size, Lectures 4 and 7 would host 34 live presentations between them.
The 17 Compare recordings would take 2 hours 50 minutes to 4 hours 15 minutes to watch before giving feedback.
During the rehearsal, time how long it takes to find the evidence and give feedback on one consequential claim.
If teams struggle to explain what their measurements support, show an example from a different domain before the next hand-in.

### Late submissions

The current rubric has no point deduction for lateness.
The course environment sheet asks staff to publish the rules for the run. [Assessment rubric](../specifications/grading.md#passing-and-final-grade) · [Course workflow](../specifications/course_environment.md#publish-the-course-workflow)

**Option for discussion.** Deduct **one course point per late hand-in**, once, regardless of the length of the delay.
The source freeze, outgoing audit and final technical bundle are three team hand-ins per phase.
A late team hand-in would cost each team member one point.
The Compare recording is part of the final bundle.
A late private portfolio would cost only its author one point.

For example, if the team submits its audit on Friday after a Thursday deadline, staff would score the work against the rubric and record a one-point deduction from each member's course total.
Under this option, the project score still determines whether the team meets the **10/30 project minimum**.
The adjusted course total determines the **50% overall minimum** and grade.
A portfolio accepted late still counts toward the seven-lecture diary requirement.

Use the approved due time for anyone with an extension.
If a team misses the source freeze, staff should give its reviewers another frozen submission or adjust their audit deadline.
Give authors time to respond if their reviewers return an audit late.

Before publishing the syllabus, settle the deduction, the cutoff for accepting late work and the route for completing missing work.
If adopted, include the deduction in the spring rubric and show it separately in the MyCourses grade breakdown. [Requirements editions](../requirements/README.md)

## Compare recording guidance for students

Record a **10–15 minute team presentation** reflecting on what you learned across the three builds.
Link it from the Compare evidence index your team submits in MyCourses.
Choose the questions that best tell your team's story and take them in whatever order works for you.

- What did you expect when you started?
  Which observation made you reconsider?
- Where did your way of working matter most?
  You might revisit a change that was easy in one build and difficult in another, or a fleet handoff that needed someone to intervene.
- Which measurement, failure or piece of feedback most influenced your thinking?
  Show it and explain what you think it tells you.
- Did a question in the final lecture or a peer auditor's finding give you a different interpretation of your results?
- If you had to maintain the tracker next term, which implementation would you choose and how would you develop it?
  What would change your mind?

One well-explained decision can carry the recording.
Use a demo, trace or result from your existing evidence wherever it helps the audience follow your reasoning.

## Decisions before announcing deadlines

- Name the staff contact for each phase and confirm that the marking team can meet the feedback targets, including time to watch the Compare recordings.
- Decide how teams attach or link their Compare recordings in MyCourses and who can view them.
  Set the time of day for the audit, final evidence and portfolio deadlines.
- Publish the [recording guidance](#compare-recording-guidance-for-students) with the Compare group assignment in MyCourses.

## After marking Compare

Where students include both cache responses in their portfolios, compare their January and March choices of measurement and their reasons.
Then look at how the shift-handover observation changed what they would check.
Use a recurring gap to choose one case to revise for the next run. [Research behind the diary comparison](https://doi.org/10.1145/3808702)
Record where teams needed help with setup or with finding the right evidence, and compare actual marking time with the estimate from rehearsal.
