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

## Spring setup

Follow the [MyCourses setup checklist](../../spring-2027-mycourses.md) for permissions, activities, grading and rehearsal.
Collect [separate permissions](../../spring-2027-mycourses.md#sharing-choices) for assigned review and optional class browsing.
Keep assessed originals private and release permitted technical copies through restricted MyCourses folders for this run only.
Establish and Challenge use [decision-based peer review](../implemented/ADR-082-review-an-architectural-decision.md).
Compare has [one team submission for TA inspection](../implemented/ADR-085-review-compare-code-with-a-ta.md).
Students submit text portfolios privately each phase and include the confidential self- and peer-assessment once alongside Compare. [Submission stages](../../../specifications/00_introduction.md#submit-each-phase-in-stages)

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

Run the [three-team rehearsal](../../spring-2027-mycourses.md#6-rehearse-before-copying) in a MyCourses test workspace.
Check the guide, slides and project page lead to the same route and the book receives no enrollment, writing or submission event.
