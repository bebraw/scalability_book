# CS-E4770 · Spring 2027 MyCourses setup checklist

Open [CS-E4770 in MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783).
Set up Establish first.
Rehearse with fictional submissions in a test workspace before copying the activities.
Use the [student deadlines](../specifications/spring_2027_deadlines.md) and [rubric](../specifications/grading.md) if a copied setting differs.
All times below are **Helsinki time**.
Activity names are suggestions.

## 1. Prepare the course page

- [ ] Confirm the syllabus contains the assessment criteria, late rule, extension route and completion policy.
      The [delivery plan](spring-2027-course-plan.md#before-the-first-lecture) set 21 December as the publication target.
- [ ] Name the responsible teacher, the TA for each team and the staff contacts for matching, technical problems and private extension requests.
      Publish the class forum and link [participation without attending live](https://scalableweb.dev/project/deadlines/#participation-without-attending-live) in each portfolio activity.
- [ ] Publish the [late policy](../specifications/spring_2027_deadlines.md#late-submissions), private contact for late archives and [correction policy](../specifications/spring_2027_deadlines.md#what-can-we-correct-after-submission).
      Keep the due dates for calculating deductions.
      Set the acceptance cutoff to the same Helsinki time seven calendar days later, counting from any approved extension.
      Check Compare after the clock change: 29 March at 23:59 for teams and 31 March at 23:59 for portfolios.
- [ ] In **Start here**, link the [student sharing rules](https://scalableweb.dev/project/deadlines/#can-i-study-another-team-s-code) and collect [two separate permissions](#sharing-choices) before the first freeze.
      Repeat the audience and timing in each technical Assignment. [Aalto Assignment guidance](https://www.aalto.fi/en/services/mycourses-assignment-activity)
- [ ] Add **Start here**, **01 Establish**, **02 Challenge** and **03 Compare**.
      In Start here link the [project](https://scalableweb.dev/project/), [weekly reading guide](https://scalableweb.dev/project/deadlines/#weekly-reading-guide), [deadlines](https://scalableweb.dev/project/deadlines/), [grading](https://scalableweb.dev/project/grading/), [starter ZIP](https://scalableweb.dev/downloads/project/project-starter.zip) and [optional diary tools](https://scalableweb.dev/diary/).
- [ ] By **8 January**, test the [first session](../specifications/01_establish.md#your-first-session-with-a-coding-agent) with student access.
      Publish the [run configuration](../specifications/course_environment.md#publication-rule), cost policy, fallback and support contact.
      Repeat before B and C.
- [ ] Post the [spring outage policy](../specifications/course_environment.md#spring-2027-if-the-department-model-goes-offline) with each model assignment.
      Identify permitted data and services, a no-cost route for blocked students and who handles extensions.
      Rehearse a failed request and a documented manual switch with a disposable task.

## 2. Create groups before enabling group submissions

- [ ] In **Participants → Groups → Auto-create groups**, use `Team #`, 20 groups and **No allocation** for 60 students.
      Add all to a new **Project teams** grouping.
      Keep Sisu groups intact. [Aalto group instructions](https://www.aalto.fi/en/services/mycourses-groups-and-groupings)
- [ ] Add **Group choice** with only Project teams, one choice per student and three places per team.
      Open optional sign-up **5–8 January**.
      Offer private matching and help people meet on **11 January**.
- [ ] By **15 January**, place remaining students and publish memberships and TA contacts.
      Allow corrections through **18 January**.
      Check each student belongs to exactly one project team.
      Pairs left after allocation or withdrawal can continue without an exception.
      Record [solo approval](../specifications/solo.md) once for the remaining course.
      A fourth member still needs approval.
      Keep the same teams across phases and retain membership at each freeze.
- [ ] Assign five teams per TA at full enrollment.
      Schedule one meeting per team per phase.
      Post Zoom links, four rooms and speaking order for **1 February, 1 March and 22 March, 10:15–12:00**.
      Allow six minutes to present and four for questions per team.

## 3. Build Establish

Create separate Assignments for team work and individual work.
Check **Group submission settings** and the grouping before enabling each team activity.
Aalto warns these settings can become locked. [Assignment settings](https://www.aalto.fi/en/services/mycourses-assignment-activity)

| Suggested activity    | Due         | Who submits  | Grade              |
| --------------------- | ----------- | ------------ | ------------------ |
| A · Frozen source     | 1 Feb 09:00 | One teammate | No separate mark   |
| A · Peer review       | 4 Feb 23:59 | One teammate | No separate mark   |
| A · Final evidence    | 8 Feb 23:59 | One teammate | A, 30 points       |
| A · Private portfolio | 8 Feb 23:59 | Each student | L1–L3 individually |

- [ ] **Team Assignments:** select group submission and **Project teams**.
      Require membership.
      One teammate submits with the team’s agreement; disable any requirement for every member to click Submit.
      Check file types, file count and size with the rehearsal ZIP.
- [ ] **Frozen source:** request the [source ZIP](../specifications/project_procedures.md#package-the-source), full commit, setup, runnable checks and initial evidence index.
      For activities collecting source, including combined Compare, lock submissions at the freeze time.
      During the seven-day window, reopen only for teams missing their first submission and lock the archive on receipt.
      Keep the original due date unless an extension was approved.
      A due date alone can leave files editable.
      Preserve the submitted copy, timestamp, team, byte size and SHA-256 in approved storage before releasing a copy.
      Keep setup clarifications as dated notes against the frozen revision and relay them to assigned reviewers without reopening the Assignment.
- [ ] **Peer review:** collect one timestamped [short review](../specifications/project_procedures.md#review-another-teams-application) per team.
      Reviewers choose one of their own architecture decisions and compare it with the assigned build.
      A trial change is optional.
- [ ] **Final evidence:** collect the completed index linking the frozen revision, review given, review received and response.
      Use **Grade → Points → 30 → Rubric** with the [eight scoring rows](ta-grading-guide.md#team-project--mark-once-per-team) starting at zero.
      Retain the original archive.
- [ ] **Private portfolio:** use an individual Assignment with group submission off.
      Accept text with lecture numbers, selected diary passages, participation evidence and an authorship note.
      For each missed lecture, students can include a two- or three-sentence answer to its **Apply** question under **Participation**.
      Use the same portfolio deadline.
      Keep the rest of the diary private.
      Record points in the lecture items only. [Portfolio instructions](../specifications/learning_diary.md#how-do-i-submit-my-entries)
- [ ] Put the published portfolio name and direct link in the distributed diary’s **Start here**, **Establish Overview** and **04-Portfolio**.
      Repeat for B and C.
      Test the links through Aalto sign-in.

## 4. Arrange access for the technical review

### Sharing choices

Create one ungraded **Feedback** activity called **Sharing project work** for the whole run.
Record names, restrict results to teachers and leave both questions optional with no preselected answer. [Aalto survey tools](https://www.aalto.fi/en/services/mycourses-survey-tools)
Use the following introduction and two yes/no questions:

> These choices cover your contributions during spring 2027. Technical files may identify authors and can be downloaded.
> Sharing is optional.
> Your choices do not affect grades or access to examples.
> Contact staff privately to change a choice.
> We can remove access but cannot recall downloaded copies.
>
> 1. May staff share my team’s frozen code, setup, checks and technical evidence with our assigned reviewers in Establish and Challenge, and our review reports with the teams we review?
> 2. May staff share my contributions to the code, setup, checks, technical evidence, reviews and responses with enrolled students for study after each review deadline, or after the Compare team deadline?

Keep two staff-only columns per team: **Review** and **Class**.
Mark each yes only when every contributor agreed to that use.
Missing answers count as no.
Check the authors at each freeze and recheck after team changes or a private request.
For reports, responses and linked files involving two teams, check both teams before release.
Remove affected copies and links promptly if permission changes.
Keep the assessment originals private.

### Assigned exchange in Establish and Challenge

- [ ] Assign one outgoing and one incoming review per team.
      For 20 teams, Team 1 reviews Team 2 and so on, with Team 20 reviewing Team 1. Keep this assignment list in MyCourses.
- [ ] Keep Assignment originals private.
      Create one ordinary **Folder** per recipient team, restricted to its project group.
      Reuse it for both phases after checking membership and removing obsolete copies.
      Put the permitted frozen ZIP for that team to review and the incoming report on its own build there, clearly labelled by phase and purpose.
      If permission is missing, use a staff reference build for the outgoing review and arrange staff feedback for the affected authors.
      Verify actual file access from each role.
      A hidden link alone provides no access control.
- [ ] Assign a TA to handle missing archives or reports.
      Supply another frozen build or adjust the reviewer’s deadline.
      Give authors time to respond to late feedback.

### Learn from other teams

- [ ] Create one **Learn from other teams** section.
      Set **Restrict access → Role → Student** so a general Aalto login is insufficient.
      Add a date restriction to each phase’s materials: after 4 February, 4 March and 22 March at 23:59 Helsinki time respectively.
      Check extensions before opening access and delay release where needed to protect an independent review. [Aalto access settings](https://www.aalto.fi/en/services/mycourses-editing-the-workspace)
- [ ] Try one **Student folder** per phase, importing from its source Assignment with teacher-controlled publication.
      Start hidden and verify that a group ZIP appears once and stays private until released.
      Never enable automatic publication.
      If imports duplicate group files, expose unwanted details or cannot be held for review, use an ordinary staff-managed **Folder** per phase with checked copies instead.
      Neither approach requires a second student upload. [Aalto Student folder instructions](https://www.aalto.fi/en/services/mycourses-adding-resources)
- [ ] Use team numbers in the index. Include permitted source, setup, checks and evidence, adding reports and responses as available.
      Check archive contents and linked destinations for credentials, personal records, confidential feedback and material without sharing rights.
      Withhold unsafe files.
      Keep grades, portfolios and confidential assessments out of all shared folders.
      Check that assigned reviewers can reopen A for Lecture 6. Close student access to shared copies at the end of the run.

## 5. Set up Grades

Use the [gradebook formulas and rehearsal cases](ta-grading-guide.md#mycourses-gradebook-setup).
Keep marks hidden until reviewed. [Aalto grading guidance](https://www.aalto.fi/en/services/mycourses-grading)

- [ ] Use **A, B, C** once each out of 30. Create **L1–L10** out of 3: one participation point and two independent writing points.
      Set **D1–D10** to 1 only when that lecture earns a writing point, otherwise 0. Exclude these flags from points.
- [ ] Enter **PA, PB, PC** per student: two points per started 24 hours late per hand-in, capped at six per phase.
      Use approved deadlines.
      Team lateness affects teammates; a late portfolio affects its author.
      Subtract each phase deduction once.
- [ ] Check all three minima: each raw project ≥10/30, seven distinct qualifying lectures, and at least 60/120 after deductions on the standard route.
      Keep unmarked work and individual adjustments pending.
      Exclude helper items from totals.
- [ ] Keep a separate confirmed grade for release.
      Apply [grade confirmation](ta-grading-guide.md#grade-confirmation) privately, including boundary review.
      Verify the responsible teacher’s route to Sisu and [record retention](course-system.md#student-records-at-aalto).

## 6. Rehearse before copying

Use three fictional teams and test accounts with student permissions.
Use short test deadlines.
Keep personal data and grades out of this checklist.

- [ ] Give Birch both permissions, Pine review only and Ash one missing answer for class browsing.
      Verify students cannot see anyone else’s choices.
- [ ] **Birch** submits A.
      A teammate sees the same submission.
      After the freeze neither can replace it.
      Send a missing setup command to staff and check that Pine receives the clarification separately from the original ZIP.
      Test a late first submission for Ash without reopening Birch’s archive.
      Check that submissions close after the late window and a private extension shifts only the intended deadline and cutoff.
- [ ] **Pine** downloads Birch’s exact ZIP.
      Match its SHA-256, return a report and confirm Birch can read it. **Ash** cannot open either file by direct URL during review.
- [ ] After release, Ash can browse Birch’s permitted code.
      Pine’s ZIP, Ash’s ZIP and Pine’s report on Birch stay out of class browsing.
      Birch adds a response and final evidence.
      Verify the original archive still matches.
      Check the index and direct file links as a non-enrolled user.
      Withdraw Birch’s class permission and verify Ash can no longer download Birch’s ZIP.
- [ ] Starting signed out, follow the diary link, submit a private portfolio and read returned feedback.
      A teammate and both other teams must be denied access to the portfolio, individual comments and marks.
- [ ] Give two teammates the same project mark and different lecture marks.
      Check each breakdown.
      Test 59 versus 60 points, six versus seven qualifying lectures, and a 9/30 project despite a passing total.
      Try an extension and a capped deduction.
- [ ] Time one team assessment and three portfolios including setup and feedback.
      Confirm four TAs can meet the [feedback targets](spring-2027-course-plan.md#hand-ins-and-staff-feedback-targets).
      Resolve any access, preservation or scoring failures before opening activities.

## 7. Copy for Challenge and simplify Compare

| Activity          | Challenge           | Compare                      |
| ----------------- | ------------------- | ---------------------------- |
| Frozen source     | 1 Mar 09:00         | Included with final evidence |
| Peer review       | 4 Mar 23:59         | None                         |
| Final evidence    | 8 Mar 23:59         | 22 Mar 23:59                 |
| Private portfolio | 8 Mar 23:59 · L4–L6 | 24 Mar 23:59 · L7–L10        |

- [ ] **Challenge:** copy A’s four activities.
      Replace dates, brief, rubric rows, grade ID, portfolio link and review allocations.
      Check that restrictions and attachments point to B.
- [ ] **Compare:** copy only the graded team and private portfolio activities. **15 March is a discussion with no hand-in.** On 22 March collect frozen C, setup, checks and final index together, including A/B references, experiment and deployment.
      Link the [optional hosting guide](https://scalableweb.dev/appendices/hosting/).
      Teams choose their own host and may use a free tier.
      Give the TA access.
      Release permitted technical work after the deadline.
      Test a one-hour delay: two points per teammate for the single hand-in.
- [ ] In the Compare portfolio collect the [confidential final assessment](../specifications/grading.md#final-self--and-peer-assessment) once after Lecture 10, even if the student skips that reflection.
      It earns no points.
      A missing assessment leaves only its author’s grade pending until completion.
- [ ] Check the student calendar, links, submission confirmations and access in every phase.
      Expect **four, four and two hand-ins** respectively.
      Publish the [Compare presentation guidance](spring-2027-course-plan.md#compare-presentation-guidance-for-students) and confirm no duplicate grade items or deadlines.
