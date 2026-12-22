# Spring 2027 course delivery plan

CS-E4770 meets on Mondays, **10:15–12:00 Helsinki time**, from **11 January to 22 March 2027**.
There is a break on **22 February** for Aalto's assessment week.
All ten lectures offer diary credit.
Strongly encourage attendance and reflection for Lectures 1 and 10, while allowing students to miss both.
Lecture 10 is the Compare presentation and course recap on Zoom.
[January and February bookings](https://sisu.aalto.fi/kori/api/study-events/aalto-SE-ASIO-9008305-7333152) · [March bookings](https://sisu.aalto.fi/kori/api/study-events/aalto-SE-ASIO-9008305-7333158) · [Aalto academic calendar](https://www.aalto.fi/en/student-guide/academic-calendar)

Teams build the same Work Activity Tracker three times.
Lectures 3 and 6 end with short previews of Challenge and Compare.
In Lectures 4 and 7, teams present **Establish** and **Challenge** live on Zoom.
After the joint reflection, the lecturer introduces **Challenge** in Lecture 4 and **Compare** in Lecture 7.
Each of the four TAs leads a breakout room where up to five teams present and discuss one another’s results.
For **Compare**, teams meet the TAs live on Zoom on **Monday 22 March, 10:15–12:00 Helsinki time**.
The group presentations come first, followed by the lecturer’s course recap in the main room.
Teams can use the Lecture 9 discussion to refine their conclusions before presenting. [Project introduction](../specifications/00_introduction.md)

**MyCourses is the submission destination for all three phases.** One teammate submits the group project on behalf of the team.
Each student submits their own portfolio through a separate private assignment.
This keeps assessed copies in Aalto's own course workspace. [Submission decision](adrs/accepted/ADR-070-use-mycourses-for-aalto-submissions.md)

## Before the first lecture

Work through the [MyCourses setup checklist](spring-2027-mycourses.md) in order.
Rehearse Establish before copying the activities.

- **Fri 11 Dec 2026.** Agree who handles group formation, technical support and grading.
  Schedule all four TAs for the Zoom sessions on 1 February, 1 March and 22 March.
  Prepare the Establish group assignment and private portfolio assignment. [Spring 2027 MyCourses workspace](https://mycourses.aalto.fi/course/view.php?id=50783)
  In the diary ZIP for this run, add the portfolio assignment’s published name and direct link to **Start here**, **Establish Overview** and **04-Portfolio**.
  Repeat for Challenge and Compare as their assignments open.
- **During the December pilot.** Ask the pilot student to work through the project starter, from setup to recording the workspace restart check in the Establish evidence index.
  Note where they need help understanding the task or checking the result, and use that observation to revise the first-week instructions. [Project starter](../course-tools/project-starter/README.md)
  Try the [authorship note](../specifications/project_procedures.md#authorship) on one completed section.
  Ask a TA to identify the student’s contribution from the note, then compare their reading with the student’s account.
  Try [the three-server question](../book/02_challenge/05_friction.md#would-you-share-these-three-servers) with the pilot student.
  Ask which reason they could substantiate before and after reading the ADR, even if their recommendation stayed the same.
- **Fri 18 Dec.** Rehearse one Establish hand-in in MyCourses with fictional teams.
  Have one team submit, its assigned reviewers download that exact revision and return a review, and a classmate try to open it before and after the review window closes.
  Have a student open the distributed diary ZIP, follow its Establish link through Aalto sign-in, submit a private portfolio and check the returned staff feedback.
  Verify that only the student and authorized staff can read the entries, confidential assessment and individual scores.
- **Mon 21 Dec.** Publish the assessment criteria in the MyCourses syllabus, including the agreed late-work rule and how to request an extension.
  This is three weeks before Lecture 1. Explain the rule again at the opening lecture. [Aalto syllabus timing](https://www.aalto.fi/en/programme-directors-handbook/curriculum-information-about-study-units-and-study-unit-implementations) · [Aalto assessment guidance](https://www.aalto.fi/en/teachers-handbook/learning-assessment-at-aalto-university)
- **Fri 8 Jan 2027.** Publish the teaching calendar, submission links and remote participation arrangements.
  Identify Lectures 4 and 7 as online and post the Zoom joining details in MyCourses.
  Test the approved Establish model, access, cost policy and fallback.
  Link the [weekly reading guide](https://scalableweb.dev/project/deadlines/#weekly-reading-guide) from MyCourses.
  Allow about 45–60 minutes per lecture for reading and practice.
  No time log or extra hand-in is needed.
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
  Assign each group a TA and tell the group how to contact them.
  Allow corrections through **Mon 18 Jan**.
  Once confirmed, groups stay together for all three phases.
  If a student withdraws, keep the remaining members in their original group. [Group formation rules](../specifications/00_introduction.md#shared-work-and-individual-assessment)

Each TA meets with each of their groups once during Establish, once during Challenge and once during Compare.
Ask what the group has tried, where they need help and what they plan to do next.

## Choosing a technology stack

At the first project session, ask teams to share a stack they might try and one question they could investigate with it.
List their ideas where everyone can see them and invite teams still deciding to explore a direction nobody has picked yet.
Teams with similar interests can choose the same stack. [Example stacks and questions](https://scalableweb.dev/parts/establish/#choose-an-implementation-direction)

Each team chooses its primary language and framework family in Establish and normally keeps them for Challenge and Compare.
Teams start each implementation from fresh source.
A team can earn full credit with the same stack throughout. [Technical freedom](../specifications/00_common_project.md#where-your-design-can-differ) · [Fresh-build rules](../specifications/project_procedures.md#start-each-implementation-fresh)

Teams can change stacks between builds without instructor approval.
Ask them to record their learning question in the existing decision log and keep the acceptance scenarios and shared workload the same.
For example, if B takes longer to build after a framework switch, both learning the framework and working with the smaller model could explain the extra time.
Discuss those possibilities in the final comparison. [Challenge starting conditions](../specifications/02_challenge.md#starting-conditions)

## Teaching calendar

| Monday                   | During class                                                                                                 | Work around the lecture                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| 11 Jan · 1               | Introduce the tracker and grading, help students find teammates and save the opening scalability word cloud. | Teams try their first agent session with staff support and students record their response to the cache question.            |
| 18 Jan · 2               | Use a coding-agent example to practise deciding whether a change works.                                      | Teams get A running with one large-model agent and demonstrate a repeatable check, with TAs helping resolve setup problems. |
| 25 Jan · 3               | Interpret benchmark results, preview Challenge and choose a baseline observation to present.                 | Teams finish A’s baseline while staff assign reviewers and arrange the Zoom presentations.                                  |
| 1 Feb · 4                | On **Zoom**, teams present their baselines and reflect with the TAs, then the lecturer introduces Challenge. | Teams review an assigned frozen A and begin a fresh build B with one small-model agent.                                     |
| 8 Feb · 5                | Revisit an Establish prediction and examine a development bottleneck the teams encountered.                  | Staff return A feedback in time for teams to use it on B.                                                                   |
| 15 Feb · 6               | Offer an optional peer benchmark, preview Compare and prepare the A–B presentations.                         | Teams test B under pressure and check one explanation for a difference between their builds.                                |
| 22 Feb · Assessment week | No lecture.                                                                                                  | Teams can submit B early if they wish.                                                                                      |
| 1 Mar · 7                | On **Zoom**, teams present an A–B difference and reflect with the TAs, then the lecturer introduces Compare. | Teams begin fresh build C with the approved fleet and carry out their assigned review of B.                                 |
| 8 Mar · 8                | Discuss a team's scaling experiment and agree what to measure next.                                          | Teams test an intervention, deploy the selected revision and rerun the workload.                                            |
| 15 Mar · 9               | Compare decisions in small groups and discuss two contrasting cases together.                                | Teams discuss work in progress and choose a final check without submitting anything.                                        |
| 22 Mar · 10              | Teams present Compare on Zoom and reflect with the TAs before the lecturer recaps the course.                | Frozen C and final evidence are due together by 23:59 on 22 March and private portfolios by 23:59 on 24 March.              |

Keep the assessment week free of course deadlines.

Before each Zoom session, assign every team a room and a turn.
Publish the order and slot length in MyCourses so teams know how much time to leave for questions.
At full enrollment, 60 students in trios means 20 teams.
Assign five teams to each TA.
Give each team six minutes to present and four for questions.
Keep ten minutes of the hour for transitions, technical issues and discussion.
With fewer teams, distribute them evenly across the four rooms.
The lecturer hosts the main room and leads the debrief using examples the TAs bring back from their rooms. [Presentation timetable and TA prompts](../lecture_plan.md#project-presentations)

Before Lecture 6, check that each team can reopen the Establish submission it reviewed in early February and run its own frozen A alongside it.
Have another frozen build or a runnable staff reference ready for blocked access.
This comparison uses released Establish work while teams are still building B. [Challenge activity](https://scalableweb.dev/project/challenge/#benchmark-an-unfamiliar-implementation)

Before Lecture 4, verify the small-model setup so the lecturer can walk teams through the first steps for B.
At the start of each build, give teams time to make one small change with the assigned model and their chosen harness and run its check.
In week one, help teams run the [first Establish session](../specifications/01_establish.md#your-first-session-with-a-coding-agent) and check their own workspace after a restart.
In Compare, use two independent agent runs in sequence and help teams check the handoff.
For the Zoom presentations, teams can share their running application or a result from their existing evidence index.

Compare has the largest project allocation at **39 hours per student**, with three weeks from the start of build C on **1 March** to the combined hand-in on **22 March**.
Rehearse the fleet handoff before the **1 March** briefing.
By **19 February**, prepare the matched traces and check the free-tier examples in the [hosting guide](hosting-the-tracker.md).
Check that students can use a compact run log to explain a fleet failure and can analyze the supplied traces with the published instructions. [Course workload](../course_plan.md#workload) · [Compare brief](../specifications/03_compare.md#what-to-do-and-submit)

During Lecture 9, ask “What is scalability to you?” a second time and collect the new word cloud before revealing January's.
Teams can draw on the discussion when they present Compare on 22 March.

After Lecture 9, offer the opening cache question as a private diary prompt for the Compare portfolio.
Students first record whether they would keep the cache and what they would measure.
Then they open the shift-handover observation and compare their reasoning with their January entry. [Lecture 9 teaching notes](../lecture_plan.md#9-compare-discussion-and-course-reflection) · [Lecture 9 diary note](diary-pilot/03%20-%20Compare/Lecture%209%20-%20Engineering%20judgment.md)

### How much deployment to require

Aalto's sixth learning outcome calls for practical experience designing, building and deploying web applications that scale.
The fifth asks students to evaluate scalability.
One deployment can serve both outcomes when students use it to test whether a conclusion from their development environment still holds. [Aalto course learning outcomes](https://www.aalto.fi/en/open-university-course-list/designing-and-building-scalable-web-applications-d)

Teams choose their own host without instructor approval.
The department provides no hosting.
A free service such as Render with a suitable database is sufficient if it supports the application and permits the shared workload.
Each team chooses A, B or C, deploys the revision from its scaling experiment, reruns the shared baseline workload and explains one observed difference or limit.
Use the existing evidence index for the steps and results.
Local run evidence is sufficient for the operational requirement in Establish and Challenge.
The deployed baseline rerun and interpretation earn one of the four points for scaling and deployment in Compare.
It has no separate deployment passing threshold. [Compare brief](../specifications/03_compare.md#validate-one-realistic-deployment) · [Assessment rubric](../specifications/grading.md#compare-specific-criteria-10-points)

Offer the Chapter 8 Kubernetes lab as an optional way to explore orchestration.
Students can terminate a pod, watch the controller replace it and check whether requests succeed.
Teams can earn full credit on the simpler deployment route.
If we decide to make deployment of a team's own project optional, first identify where each student will get hands-on deployment practice, for example through a guided release on a prepared service, and revise the Compare brief and rubric accordingly. [Chapter 8 orchestration lab](../book/03_compare/08_scaling.md#orchestration-control-loop-lab)

## Hand-ins and staff feedback targets

Use the [spring deliverables and deadlines](../specifications/spring_2027_deadlines.md) when setting up the MyCourses assignments.
Staff aim to return Establish feedback by **Fri 12 Feb** and Challenge feedback by **Fri 12 Mar**.
Return Compare feedback by **Wednesday 31 March 2027**.
Set the Compare portfolio deadline separately from the team deadline in MyCourses.
Include Lecture 10 in the Compare portfolio and use the [120-point gradebook](ta-grading-guide.md).
Count any seven distinct lectures earning a writing point, including reflections written without attendance. [Learning diary guide](../specifications/learning_diary.md)
Good Friday (26 March) and Easter Monday (29 March) leave three working days after the 24 March portfolio deadline: 25, 30 and 31 March.
Collect [separate sharing choices](spring-2027-mycourses.md#sharing-choices) once at course entry.
After the Establish and Challenge freezes, staff give the assigned reviewers the permitted frozen source or a staff reference build.
Teams choose a decision from their own ADRs to investigate.
Once the review window closes, staff open permitted technical work for optional study in [Learn from other teams](spring-2027-mycourses.md#learn-from-other-teams).
The team links its response and final evidence to the frozen submission in MyCourses.

For Compare, create one MyCourses group assignment due **22 March at 23:59 Helsinki time**.
Leave 15 March free of deadlines.
Give the assigned TA access to the frozen revision, setup, checks and completed evidence index. Count a late submission once.
Do not create a peer-review assignment, response requirement or late deduction for a review.
Teams link the baseline, experiment and deployment revisions in their index.
Open class browsing for permitted Compare submissions after that deadline.

Each student submits diary selections, participation evidence and an authorship note privately each phase. [Submission stages and class access](../specifications/00_introduction.md#submit-each-phase-in-stages)
For [remote participation](../specifications/spring_2027_deadlines.md#participation-without-attending-live), use the existing portfolio and the weekly Apply question.
Collect the confidential final self- and peer-assessment once alongside Compare by 24 March at 23:59.
Offer a completion opportunity for missing assessments and reserve instructor time for [boundary reviews](ta-grading-guide.md#grade-confirmation).

### Preparing staff to mark Establish

Before the first feedback round, have the markers assess two fictional conclusions from Lecture 3 under the _Scalability_ criterion.
One team concludes that service improved because p95 fell from 240 ms to 40 ms.
The other reports that p95 fell for completed responses, both runs served 18 of 20 requests within the user's 120 ms deadline, and timeouts rose from zero to two.
Compare the marks and the feedback each marker would give.
What evidence would the first team need to support its claim? [Lecture 3 case](https://scalableweb.dev/chapters/benchmarking/#which-requests-counted) · [Project rubric](../specifications/grading.md#common-criteria-20-points)

With 60 students in 20 trios, allow for 60 group projects and up to 600 lecture entries across 180 private portfolios.
Each Zoom session would host 20 team presentations across its breakout rooms.
During the rehearsal, time how long it takes to find the evidence and give feedback on one consequential claim.
If teams struggle to explain what their measurements support, show an example from a different domain before the next hand-in.

### Late submissions

Accept each hand-in through the same Helsinki time seven calendar days after its deadline, including any approved extension.
Follow the [spring correction policy](../specifications/spring_2027_deadlines.md#what-can-we-correct-after-submission) for later clarifications and fixes.
Keep frozen archives intact and arrange late first submissions privately in MyCourses.
Mark the evidence against the rubric first.
For each student, use the [spring late-submission rule](../specifications/spring_2027_deadlines.md#late-submissions) and the due time that applies to them, including any approved extension.
Show the capped phase deduction as a separate line in their MyCourses grade breakdown.
If a team misses the Establish or Challenge source freeze, staff should give its reviewers another frozen submission or adjust their review deadline.
Give authors time to respond if their reviewers return a review late.

## Compare presentation guidance for students

Present your comparison live to the TAs on 22 March.
Open your evidence index and show the result behind one decision.
Choose the questions that best tell your team's story and take them in whatever order works for you.

- What did you expect when you started?
  Which observation made you reconsider?
- Where did your way of working matter most?
  You might revisit a change that was easy in one build and difficult in another, or a fleet handoff that needed someone to intervene.
- Which measurement, failure or piece of feedback most influenced your thinking?
  Show it and explain what you think it tells you.
- Did a question in the final lecture or a peer reviewer's finding give you a different interpretation of your results?
- If you had to maintain the tracker next term, which implementation would you choose and how would you develop it?
  What would change your mind?

One well-explained decision can carry the presentation.
Use a demo, trace or result from your existing evidence wherever it helps the audience follow your reasoning.

## Before opening the assignments

- Name the staff contact for each phase and confirm that the marking team can meet the feedback targets.
- Post the Zoom link, room and team order in MyCourses before 22 March.
- Enter the confirmed deadlines from the student page in each MyCourses activity and check the dates and times in the student view.
  Publish the cutoff for accepting late work, the route for completing missing work and the staff contact for extensions in MyCourses.
- Publish the [presentation guidance](#compare-presentation-guidance-for-students) with the Compare group assignment in MyCourses.

## After marking Compare

Where students include both cache responses in their portfolios, compare their January and March choices of measurement and their reasons.
Then look at how the shift-handover observation changed what they would check.
Use a recurring gap to choose one case to revise for the next run. [Research behind the diary comparison](https://doi.org/10.1145/3808702)
Record where teams needed help with setup or with finding the right evidence, and compare actual marking time with the estimate from rehearsal.
