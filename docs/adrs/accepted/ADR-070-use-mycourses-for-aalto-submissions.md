# ADR-070: Use MyCourses for Aalto course submissions

**Status:** Accepted

**Proposed:** 2026-11-30

**Accepted:** 2026-12-01

## Context and decision

The book offers a hosted course workspace that keeps its own roster, submissions and grades.
Its backups include a copy on the operator's computer.
For the spring 2027 Aalto run, teams submit their group projects and students submit their private individual portfolios directly in MyCourses.
The teaching team chose Aalto's own course workspace to keep assessed work under institutional access and records management.
Students can read the public book and keep working notes in their own Obsidian vault or preferred editor.
An ordinary activity link is sufficient.
Each student signs in with their Aalto account.
The course uses the enrollment confirmed in Sisu and manages phase groups in MyCourses. [Aalto's guide to Sisu and MyCourses](https://www.aalto.fi/en/teachers-handbook/sisu-and-mycourses-the-core-systems)

This removes the need for a second account, roster import, or copy of assessed work on the book service.
Synchronizing Moodle with the existing workspace would create a second set of records for staff to reconcile and retain.
Staff still control access, handle inspection and correction requests, and follow Aalto's retention rules.
Changing a submission link has no effect on records or backups already held. [Student records at Aalto](../../course-system.md#student-records-at-aalto)

## Proposed setup for one phase in MyCourses

Prepare **01 Establish** first.
Once staff have rehearsed it, repeat the setup for **02 Challenge** and **03 Compare**.
Publish activity names, deadlines, the late-work route and a staff contact in the course workspace. [Course workflow checklist](../../../specifications/course_environment.md#publish-the-course-workflow)

1. **Private portfolio.** Create an individual Assignment.
   Students submit selected lecture entries, self-assessment, private peer feedback and a decision they influenced.
   Accept a text excerpt, an audio or video file, or a reference staff can open.
   The submission and individual feedback are visible to the student and authorized staff.
   Seven distinct lectures across the three portfolios satisfy the diary minimum. [Portfolio prompts](../../diary-pilot/04-Portfolio.md) · [Assessment rubric](../../../specifications/grading.md)
2. **Group project.** Set up the phase groups and grouping before enabling group submissions in a separate Assignment.
   One teammate submits the source ZIP, full Git commit ID, setup and validation instructions, and initial evidence for the group.
   Set a final cutoff and record the phase membership and the archive's SHA-256.
   Use one evidence index per group and phase to link that frozen version, the technical audit, the author's response and later evidence.
   Collect later additions separately so the original remains available.
   Compare also identifies the Establish and Challenge revisions used for comparison. [MyCourses Assignment settings](https://www.aalto.fi/en/services/mycourses-assignment-activity) · [Project submission stages](../../../specifications/00_introduction.md#submit-each-phase-in-stages)
3. **Technical audit and discussion.** When the audit opens, give the assigned reviewers access to the frozen archive and the change probe.
   Staff can attach a copy of the frozen ZIP to a MyCourses forum restricted to the author and reviewer groups.
   Reviewers reply with their report and authors add their response.
   If using FeedbackFruits for group reviews, allocate reviewers manually.
   Verify the assigned reviewers can download the exact archive and the authors can read the returned report.
   After the audit window, release the technical submission index to the enrolled class.
   Keep individual peer assessments in the private portfolio.
   Use a MyCourses forum for course discussion. [MyCourses peer review tools](https://www.aalto.fi/en/services/mycourses-peer-review-tools) · [Class browsing rules](../../../specifications/00_introduction.md#browse-other-groups-submissions)
4. **Grading.** Record shared project scores and private individual components in MyCourses Grades.
   Apply the published rubric, retain the assessed version and correction history, and have the responsible teacher confirm final results in Sisu. [Aalto grading guidance](https://www.aalto.fi/en/services/mycourses-grading)

## Published student guidance

The public diary guide, current project pages, course starter downloads, Lecture 1 orientation and the public `/course/` entry direct spring students to the [CS-E4770 MyCourses workspace](https://mycourses.aalto.fi/course/view.php?id=50783).
The [first-lecture walkthrough](../../course-system.md#prepare-the-first-lecture) shows where to find groups, assignments and staff contacts.
Students can copy exercises and highlights and prepare portfolio excerpts locally.
The plugin's portfolio confirmation points to the phase overview. [Diary guide](../../course-diary.md) · [Project layout](../../../site/layouts/projectPage.html) · [Orientation](../../../slides/lecture-01-orientation.md) · [Obsidian plugin](../../../packages/obsidian-course-diary/main.js)

## Student entry points to update

- Keep the project starter and diary vault downloadable from the public book.
  Link to the book’s downloads from MyCourses.
  In **Start here**, the three phase overviews and **Prepare my phase portfolio**, use the actual activity names and links.
  Give the private action a distinct label such as **Submit my Establish portfolio in MyCourses**.
  If a link changes, students can find that Assignment by name on the MyCourses course page.
  Keep URLs free of student identifiers and note text. [Starter vault sources](../../diary-pilot/) · [Download builder](../../../scripts/lib/course-diary-download.ts)
- Publish the class discussion forum and a human TA contact in MyCourses so students can discuss coursework with their Aalto accounts.
  The optional plugin TA sends selected text to OpenAI.
  Use only an Aalto-approved service for AI assistance with student work or personal data. [Aalto AI services](https://www.aalto.fi/en/services/ai-services)
- Publish this run's submission route in its copy of the course environment sheet.
  If a published assessment requirement changes, issue a new requirements edition so earlier runs retain their agreed briefs. [Course environment sheet](../../../specifications/course_environment.md#publish-the-course-workflow)

## Rehearse before opening submissions

Use synthetic material in a MyCourses test workspace.
Verify the run's setup before opening it to students.

- Open the distributed ZIP while signed out.
  Copy an exercise into a lecture note, prepare an excerpt and follow the phase link through Aalto sign-in to the correct private Assignment.
  Check the guide, slides and project page lead to the same route.
  Check that the book receives no enrollment, writing or submission event.
- Submit a small ZIP as one team member.
  A teammate can see the submission.
  After cutoff the author cannot replace it.
  The assigned auditor can download a ZIP whose SHA-256 matches the staff record and return a report to the authors.
  A third team cannot open the audit link.
  After release that team can browse the technical index, and still cannot open an individual portfolio.
  Adding final evidence or an author response preserves the original archive.
- Give two teammates the same project score and different individual scores.
  Each sees their own breakdown.
  Check that six distinct lectures, a project below 10/30, or a total below 50% prevents a pass.
  Verify the responsible teacher's route for recording the final result in Sisu. [Grading contract](../../../specifications/grading.md)
