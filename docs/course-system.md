# Course submission and assessment system

Spring 2027 Aalto students submit group projects and private portfolios in MyCourses.
The public book links there from current project briefs, the diary guide and the former workspace entry at `/course/`. [CS-E4770 in MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783)

For a book-hosted run, open `/admin/courses/` to manage the run and share the student link from **Students**.
Both interfaces use the same API.
Staff membership controls administration.
Book feedback moderators do not automatically have access to course records.

## Agreed revision and current behavior

This guide describes the course workspace with four focused administration forms, institutional enrollment and email sessions, and retained GitHub staff access.
The [ADRs](adrs/README.md) record the agreed revision: separate administration workflows, institutional roster import and email magic links, three-person group formation, phase checklists, Cloudflare course email, and an isolated teacher simulation available in the website and local development.
Institutional imports, corrections, account activity and the magic-link flow work with local mock mail and a gated Cloudflare mail adapter.
Student proposals, confirmations, instructor allocation and publication now share the real course workspace.
Late arrivals have recorded catch-up plans and review tasks.
Submission forms include versioned common/phase checklists and staged technical evidence.
Teacher simulation has isolated storage, manual controls and preparation/grading-review presets in both runtimes, plus a verified browser walkthrough of all three teaching phases.
Withdrawals retain history, create group-review tasks and receive no final grade.
The production course workspace supports email sign-in for explicitly enrolled students and GitHub sign-in for course administration. [Course mail setup](#course-mail-setup)
Incoming email uses server-only forwarding configuration.
Use the ADRs for the intended design and this guide for commands and workflows that work today.
Update this guide as each decision is implemented.

## Prepare the first lecture

Start the demonstration on the actual course Moodle page.
Show the contact route for Juho and the TAs and where students can find the links for this run.
For spring 2027 at Aalto, show students how to join a project group or request help in MyCourses, where one teammate submits the project and where each student submits their private portfolio.
The run plan gives the proposed advance sign-up and first-week allocation dates. [Spring 2027 course delivery plan](spring-2027-course-plan.md#forming-project-groups) · [MyCourses setup and rehearsal](spring-2027-mycourses.md)
Open the [spring deliverables and deadlines](../specifications/spring_2027_deadlines.md) and show one team hand-in, the private portfolio deadline and where students can find the late-submission rule.
The Markdown table supplies both the default table and the optional timeline.
Keep date cells free of annotations.
When **Team · Frozen source** and **Team · Final evidence** share a deadline in a phase, the timeline combines them into one hand-in.
A private portfolio always stays separate.
Keep one phase per column and use `Mon 1 Feb, 09:00` for hand-ins or a linked `Mon 1 Feb, 10:15–12:00` for live sessions.
The page uses Helsinki time to highlight the next event and mute past dates.
It shows the shared schedule only; check MyCourses for submissions and individual extensions.

The following walkthrough describes a run using the book-hosted course workspace.

| Student action                   | Where it happens and who sees the result                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Read the brief, rubric or slides | Students reach the public book from a browser or their Obsidian lecture note.                                                                     |
| Record a prediction              | Students write in their personal diary or start on paper while getting set up.                                                                    |
| Find a team                      | The course workspace collects proposals, confirmations and requests for assignment so staff can publish groups and resolve corrections.           |
| Record technical work            | The team links runnable checks and observations in its private project repository.                                                                |
| Hand in work                     | The course workspace holds the group submission and the excerpts each student chooses for their own portfolio, including drafts visible to staff. |
| Answer the word cloud            | Students respond through the Lecture Studio audience link and the presenter chooses which responses to project.                                   |
| Ask a question                   | Students send written questions from the Lecture Studio audience page and the presenter chooses which ones to discuss.                            |

Prepare a fictional student in the [teacher simulation](#teacher-simulation) and a sample lecture note in a demo vault.
For the welcome tour, open Moodle, point out the workspace’s group controls and show the sample diary.
Give students the [illustrated setup guide](course-diary.md) to follow after class.
Check the approved agent access route for Establish and where students can ask for help.

Rehearse **Ask a question** from the audience page and **Responses → Questions → Discuss** from the presenter view.
Keep the welcome and chapter Q&As open to any topic.
Copy questions that need follow-up into a private staff note before choosing **Done** or changing decks.
The [lecture plan](../lecture_plan.md#1-course-introduction-and-a-common-view-of-scalability) covers when to open the second deck and how to retain the word cloud for Lecture 9.

**For runs using the book-hosted workspace**, agree which announcements and links belong in Moodle, where the authorized enrollment list comes from, who resolves unassigned students, and whether the university requires an official submission or grade entry there.
The current workspace imports a roster and manages groups and assessment itself.
A Moodle link can take students to it.
Automatic transfer of enrollment, groups, submissions or grades would require separate integration work.
Record the chosen destinations, responsible staff, formation dates and access fallback in the [course environment sheet](../specifications/course_environment.md#publish-the-course-workflow) so students hear one set of instructions.

## First run locally

```bash
npm run dev
```

Open `http://127.0.0.1:3000/admin/courses/` and create a run.
**Administration** has four workflows, each with its own save and change reason:

- **Students** imports and previews the roster.
  Import all students initially, or paste just later additions and corrections.
  Omitted rows remain enrolled; imports cannot remove students.
  Existing records retain their stable identity when names, student numbers or logins are corrected.
  Duplicate identities, student IDs, emails and optional GitHub logins are rejected before saving.
  **Add or correct one student** handles later individual enrollment and identifier corrections.
  The roster shows whether email access is ready and the last successful email sign-in.
  **Enrollment, catch-up and withdrawals** records catch-up plans, departures and their private group-review notes.
- **Groups** allocates students for the selected phase and lists those awaiting allocation.
  Open the proposal period, review confirmations and private matching notes, save the allocation, then publish approved groups.
  Add group cards and select their members.
  New identifiers are generated automatically, starting at `group-01`; generated numbers are not reused after removing an unused group.
  Later phases can reuse Establish groups and their identifiers.
- **Phase administration** edits only the selected phase's deadlines and review assignments.
- **Course settings** edits the run name and staff access and displays the retained published rubric.

The review queue links students awaiting allocation, missing catch-up plans, withdrawal arrangements and incomplete review arrangements to the relevant workflow.
Course creation, roster import and group allocation are separate operations.
Forms and navigation controls pause during a save or course refresh, preventing edits to a form that the response will replace.
Selecting the current phase preserves the open form and its unsaved values.
The local instructor identity is `github:1` / `local-editor`.
Data persists in `.local/course.sqlite` and `.local/course-files/`; restarting the server preserves it.
The course workspace stores its records separately from reader feedback.
For legacy GitHub testing, start a second server with `PORT=3001 COURSE_LOCAL_USER_ID=2 npm run dev` and enroll numeric ID `2`.
For an anonymous browser that exercises email sign-in, use `PORT=3001 COURSE_LOCAL_USER_ID=0 npm run dev` against the same local data directory.
The development server is restricted to loopback; its local identities are not an authentication method for deployment.
The browser tests explicitly enable `COURSE_TEST_IDENTITIES=1`; the deployed Worker ignores the test identity header.

## Institutional enrollment and sign-in

The canonical institutional CSV has four columns:

```csv
student_id,first_name,last_name,email
S001,Alice,Example,alice@example.edu
S002,Bob,Example,bob@example.edu
```

Paste an institutional export, select **Read CSV columns**, and map its columns to these four fields.
Extra columns are ignored.
Use **Preview roster changes** to inspect additions and corrections before saving.
Imports match the institutional student ID within the current course run, rather than sharing identities across institutions or runs.
New records receive an opaque `student:<UUID>` identity, separate from student ID, email, names and group allocation.
GitHub login is optional profile information and cannot grant access to a new institutional account.

To migrate an existing GitHub roster, import institutional details with the same student IDs already stored as student numbers.
Review the corrections in the preview: the existing internal `github:<numeric-id>` keys are retained as opaque historical identities.
Existing submissions, frozen membership, portfolios, grades and history are not rewritten.
If a student ID needs correction, use **Correct student** on that existing row before importing more records.
The manual form pins the internal identity; it does not merge records based on a reused email or name.
Conflicting IDs/emails are rejected for instructor resolution.
The legacy `student_number,name,github_id,github_login` CSV and setup API remain supported for existing integrations.
Legacy imports preserve previously added institutional details.
Staff continue to sign in with GitHub and are entered as `github:<numeric-id>` in **Course settings**.

The website-wide **Account & settings** entry presents GitHub sign-in and enrolled-student email access together.
An instructor's course link supplies the run ID; students can also enter it explicitly or choose an accessible run when signed in.
A remembered course is a tab navigation preference, not proof of enrollment.
Email requests from a reading/peer activity retain a validated internal return location; confirmation returns there instead of the course overview.
Requests from the ordinary course workspace retain its existing overview behavior.
When email opens another tab, unfinished assistant and exercise writing remains in the original tab; return there and choose **Check sign-in again** if necessary.
GitHub and course sessions can be signed out independently through **Account & settings**.

Email access does not grant feedback moderation or staff permissions, and does not move notebook records or provider credentials to course storage.

Give students the course workspace URL shown in **Students**.
Students request a magic link using their imported institutional email; there is no registration or self-enrollment flow.
Valid, unknown and per-address-throttled requests have the same public response.
A link expires after 15 minutes and can be consumed once, including under concurrent verification attempts.
Opening the link displays a confirmation button rather than consuming it on a GET, so ordinary link prefetching does not sign the student in.
The credential is in the URL fragment, is removed from the displayed URL, and is never included in HTTP request URLs.
Verification sends it in a bounded POST body and creates a seven-day HttpOnly, SameSite=Lax session; deployed cookies also require HTTPS.
Email sessions grant student access only in that course, even when a historical identity is also listed as staff.
Institutional email and student ID are hidden from other students' directory records.
An email correction revokes links and sessions for the former address while keeping academic record ownership.

Request limits are three links per address/course and 30 requests per client IP in a ten-minute window; verification permits 15 attempts per IP in that window.
Counters and token consumption use atomic SQL operations in both local SQLite and D1.
Production delivery is deferred through Worker `waitUntil`; a link becomes usable only after the mail adapter accepts delivery.
A delivery error discards the pending link, logs a credential-free event and retains the generic public response.
There is no automatic mail retry; students can retry within the same bounded limits.
Expired credentials and counters are removed when processing new link requests.
Auth records live in dedicated tables from `course-migrations/0002_course_auth.sql`, outside submission records and revision history.

Local development always uses mock mail.
Request a link in the anonymous browser, then use **Open local mock inbox** from the instructor's Students view and follow its link in that browser.
The inbox is staff-only, retains the latest 1,000 messages locally, and is unavailable in the production Worker.
The deployed request route reports that email is not configured until both the `COURSE_MAIL` binding and `COURSE_EMAIL_ENABLED: "true"` are present; it never uses the local mock inbox as a fallback.
This local flow is separate from the isolated [teacher simulation](#teacher-simulation).

## Late arrivals and catch-up

New students receive a recorded enrollment timestamp.
They are flagged as late when imported after a formation deadline or publication, after any implementation has frozen, or after the Establish implementation deadline.
They remain in the selected phase's unassigned queue until staff allocate them.
Existing identities keep their enrollment metadata through roster corrections; historical rosters without an arrival timestamp retain an unknown date.

The review queue lists late arrivals without a recorded plan.
Select **Record catch-up for …** to open that student's arrangement in **Students**, agree the plan with the student, and save it with a private staff reason.
The roster's **Enrollment arrangement** action opens the same form.
Staff can also mark an earlier late arrival or correct that flag with a reason.
An empty plan leaves a late arrival in the review queue.
Successful saves retain the prior course snapshot, actor, timestamp and reason; stale roster/arrangement edits conflict and preserve the browser's text.
Settings and group changes use their separate administration fingerprints.

The student sees their plan in **My progress**.
Other students cannot read enrollment dates, the late-arrival flag or catch-up plans; staff reasons remain private even from the affected student's view.
Recording a plan does not alter groups, deadlines, frozen evidence, assessment freshness or passing requirements.
Allocate students in an unfrozen phase and record any approved replacement activity separately in the gradebook.

## Withdrawals and reinstatement

In **Students**, open **Enrollment, catch-up and withdrawals**, select the student and choose **Mark student withdrawn** with a private reason.
This records a departure date on their existing identity without deleting submissions, files, portfolios, assessments or history.
Roster imports and corrections retain the withdrawal; omitting the student from an import does not reactivate them.

Withdrawn students receive no final grade, including when they already have assessment records.
The gradebook shows **Withdrawn**, and CSV exports retain an explicitly marked row with blank points, percentage and final grade.
Withdrawal is separate from a failing grade or an exemption from passing requirements.
Only active students and groups with active members require current assessments for release; staff cannot create new individual assessments for withdrawn students or project assessments for groups with no active members.

The review queue shows **Review withdrawal for …** until you record the group and review arrangements with a private reason.
Review remaining members, later-phase allocations and staff review fallbacks.
Record the actual group/schedule changes in their respective forms; marking the review complete does not make those changes automatically or block grade release.
Frozen membership, source and assessment provenance remain intact.
Correct an unfrozen allocation or approve a smaller continuing group in a later phase when transfer would be impractical.
**Reuse Establish groups** omits withdrawn members and empty teams.
From `2026-12-v20`, remaining pairs can continue without a size exception.
New proposals and allocations cannot add withdrawn students, and invitations containing a withdrawn member cannot gain further confirmations.
Existing allocated proposals remain historical consent records after approved membership corrections.

The affected student sees their departure status and can read saved work under the existing privacy and access windows, but cannot submit or upload new work.
Staff reasons and group-review notes stay private; other students cannot read enrollment metadata.
If the departure was entered incorrectly, choose **Reinstate student** with a reason.
Reinstatement retains the history and restores ordinary allocation, assessment and passing requirements without changing deadlines or waiving work.

## Instructor group allocation

In **Groups**, set the formation deadline and the end of its correction window, and select **Open group formation**.
Both dates must precede the phase's implementation deadline.
The student **Groups** tab offers **Propose a group** and **Assign me a group**, accepting partial proposals.
The proposer confirms their own participation; every invited member confirms separately.
Editing a proposal resets confirmations, and a student can confirm only one pending proposal at a time.
Each preference/proposal carries a revision; stale responses conflict without silently overwriting another response.
Student changes update only their own preference or an authorized proposal on the latest snapshot, retaining course history.

Students may opt in to show their name as available to join.
Meeting availability and support constraints are private to that student and staff; other students see only the name/opt-in signal.
Invitations are visible only to their proposed members and staff.
Student mutation responses acknowledge a save without exposing the private course snapshot.

Use **Add proposal to allocation** after all proposed members have confirmed.
A confirmed pair can be completed with an instructor-allocated third member.
Allocate others through group cards, reviewing **Private matching notes and allocation requests** as needed.
Group cards display the saved identifier and a multiple selection of enrolled students.
Each student belongs to one group per phase.
Three members is the default.
From `2026-12-v20`, staff can allocate pairs without a size exception.
Earlier editions require one.
One-person and four-person groups still require an instructor decision.
New or changed groups cannot exceed four members, including through the legacy setup API.
Unchanged historical larger groups retain their frozen evidence; use later phases to bring new allocations within policy.
An optional display name does not change the generated identifier (`group-01`, shown as **Group 01**).

After saving, enter a formation change reason and select **Publish approved groups**.
Every active student needs an allocation, and size exceptions need recorded approval before publication.
Publication closes student proposals and announces approved groups and the correction window.
Provisional allocation in this flow does not grant submission/upload access and is hidden from students until published.
Initial allocations through the focused Groups API require opening formation first.
Retained legacy setup integrations remain staff-approved allocations without a proposal period; they enforce size rules and immutable membership/history constraints.

Use **Reuse Establish groups** when membership is stable; future-phase membership can change.
Open and publish formation for each later phase when using the focused workflow.
Reused identifiers, display names and exceptions remain; earlier proposals do not become new invitations.
Once a submission freezes, change its membership in a later phase to retain original submission and assessment ownership.
Unfrozen allocations can be corrected by staff with a recorded reason; announced correction dates remain in history.
Clear review assignments before removing an unused group.
Groups with saved submissions, reviews or assessments cannot be removed.
Approved members can save a short shared working agreement in the student Groups view.
Agreement revisions use the course store/history, are private to the group and staff, and contribute no rubric points.
Agreement saves require an existing group, including staff saves; a nonexistent identifier creates neither a record nor history.
Students can read and edit agreements only for their published allocation.
If staff removes an unused allocation, its agreement history remains available to staff without granting student access to the absent group.
Late imports reach the unassigned queue and the [catch-up workflow](#late-arrivals-and-catch-up); departures use the [withdrawal review workflow](#withdrawals-and-reinstatement).
The review field uses `group-01 > group-02`.
Circular matching produces one incoming and one outgoing assignment per group; the instructor can edit it before reviews are submitted.
With only one group or a missing frozen implementation, staff arrange and record a fallback review.

## Solo route across all three phases

From `2026-12-v20`, one initial approval covers the student’s remaining solo phases.
Staff still allocate the student and arrange independent review each phase.
The public grading page publishes the standard group criteria; staff agree any equivalent assessment arrangements with the student in writing before work begins and retain them in the private portfolio.

The [October to December 2026 pilot review pack](solo-pilot-2026/README.md) provides a draft study agreement, dated milestones, independent lecture activities and an instructor preparation checklist for a pre-course solo run.
Complete its operational choices and retain the agreed arrangement privately before using it with a student.

New runs use requirements `2026-12-v21` and rubric `2026-12-project-evidence-v6`.
Historical runs keep their pinned requirements and rubric; do not rewrite them to enable this route.
The [solo project guide](../specifications/solo.md) collects the student instructions for all three phases and the [assessment equivalents below](#solo-assessment-equivalents).
The workspace links approved students to their phase in the pinned guide.
Earlier editions retain their inline instructions.
The common application, three fresh implementations, workload, points and passing minima remain required.

1. Agree a realistic workload/schedule, supported environments, a human reviewer and a short instructor discussion for each phase.
   In **Groups**, allocate exactly one student, select **Approved solo route**, record instructor approval in the size exception and save/publish the allocation.
   **Reuse Establish groups** retains the solo route for later phases; review and publish each phase normally.
   When entering a later solo allocation manually, leave the exception blank to reuse the same student’s earlier solo approval.
2. In **Phase administration**, assign the student's outgoing review to another course group when possible in Establish and Challenge.
   In Compare from `2026-12-v13`, always supply a frozen reference.
   Otherwise, in **Group submission → Solo route: independent review and reference review**, supply a legitimate reference repository, full commit hash, and setup/validation instructions.
   Reference fields can remain empty when a course group is assigned.
   Save the human reviewer and arrangement reason before work freezes where practical.
3. The student freezes source and initial evidence through the usual submission flow.
   Reference details remain hidden from students until the implementation deadline opens the review window.
   Once the student's source freezes, an existing reference assignment is retained; the student cannot review the same implementation commit.
4. Conduct the instructor discussion and independent human review.
   Record the completed prediction/challenge/check/acceptance discussion and incoming review in the solo review form.
   The report is bound to the student's frozen revision.
   The student submits their outgoing review in **Peer review** (**Reference review** in Compare from `2026-12-v13`) and answers the incoming findings in final technical evidence.
5. Use **My portfolio** for lecture evidence and **Compare → Final assessment** for the grade proposal, independent review and solo reflection.
   Ordinary solo assessment requires the completed discussion and incoming/outgoing reviews; incomplete work can be explicitly recorded as missing with zero scores and a reason.
6. Assess, release and export through the existing gradebook.
   A changed solo review or outgoing review makes both project and individual assessments stale until reassessed, in addition to the ordinary submission/portfolio revision checks.

Solo review arrangements are staff-written records at `/api/courses/:course/solo-review/:phase/:group`.
Student review reports use the existing `audit` API and preserve the supplied reference metadata and commit.
The student's instructor discussion and portfolio stay private to that student and staff; incoming technical review reports become available with class technical work after the review window closes.
Route changes are blocked after frozen source or review/portfolio evidence exists; choose a different route in a later phase instead of reinterpreting saved work.
Recorded human-review evidence establishes what staff attested, rather than automatically establishing a completed learning outcome or awarding points.
The [solo API walkthrough](../tests/course-solo.test.ts) covers all three phases through grade release/export, and [browser checks](../tests/e2e/course-solo.spec.ts) exercise allocation, review, reference review and portfolio/assessment prompts.

### Solo assessment equivalents

For new runs follow the [solo assessment instructions](../specifications/solo.md#individual-assessment).
Students explain their independent review and response in the final self-assessment.
Rate only actual teammates across phases.
The same 120 points, minima and grade review rules apply.
The instructor records a completed discussion and incoming independent review, and the student submits the outgoing review before ordinary solo assessment.
Earlier editions retain their four phase assessment rows, including the independent review and solo reflection equivalents.

## Submission and access flow

1. A group member uploads a source archive, supplies the full commit hash, supported setup/validation and initial evidence, then freezes the implementation.
   Submit the smallest complete reproducible bundle: source, relevant tests, synthetic fixtures, manifests/lockfiles, migrations, setup scripts, example configuration and curated technical evidence.
   Exclude installed dependencies, `.git`, caches, reproducible output, model weights, secrets and personal data; document necessary vendored/generated exceptions.
   Inspect the file listing and reproduce the supported unpack/install/initialize/run/validate path in a clean directory.
   The archive SHA-256, timestamp and registered phase membership are retained.
   The uploader attests that the archive matches the revision; the system does not clone or execute submitted code to verify that claim.
2. In Establish and Challenge, assigned reviewers can download the target's frozen archive and inspect setup/evidence after the implementation deadline.
   Reviewers choose one of their own ADRs, compare the two approaches and share a short review with evidence.
   Trying a change is optional.
   Staff arrange access; teams can start without a prompt or timer.
   In Compare from `2026-12-v13`, a TA opens each team's frozen archive in **Group submission** and checks its code, setup and tests.
   The phase has no cross-team assignments or review deadline.
3. Authors complete the technical evidence index, checklist and any required review response by the evidence deadline.
   Upload final technical attachments using **Attach final technical evidence**, select the files to attach, and save a private evidence draft or submit the completed evidence.
   The revision preserves the frozen source, setup, initial evidence, initial checklist and membership.
   Evidence drafts and unattached files remain private to the group and staff; submitted attachments follow the same auditor/class access as the frozen record.
   Private portfolio files cannot be attached to technical evidence.
   Compare selects existing frozen A and B records; the references retain their frozen revision and open a read-only technical view without duplicate archive uploads.
   A source correction remains a separate branch/artifact; staff decide whether a late response or portfolio correction is accepted and record a reason.
   For a permitted late initial archive, staff must enter a reason before uploading and freezing it; a frozen archive cannot be replaced.
4. Classmates can browse technical submissions after the review window closes, even while grading remains unfinished.
   In Compare from `2026-12-v13`, the stored class-access time (`auditAt`) follows the final evidence deadline.
   The catalogue excludes portfolios, confidential peer reports, student numbers and scores.
5. Students submit one private portfolio per phase: selected lecture entries (1–3, 4–6, 7–10), participation evidence and an authorship note.
   After Lecture 10, submit the separate confidential final assessment in **Compare → Final assessment**.
   Submit diary entries as text only.
   Describe any supporting attachments in the relevant evidence fields.

Private portfolios and attachments are available only to their owner and course staff.
Students see their own group feedback and individual scores after release.
All file downloads go through the authorised API and use attachment responses; there are no public bucket links.
GitHub OAuth requests identity access, not access to private repositories.
The uploaded archive supplies a stable course copy for reviewers and classmates; a public repository or personal credentials are not required.
An optional HTTPS repository URL supplies context and does not replace the course archive.
The read-only `GET /api/courses/:id/submission/:phase/:group` route enforces the same timed access and draft redaction; `frozenRevision` may pin the implementation identity while the response includes currently submitted final evidence.

The limits are 100 students per run, 50 groups per phase, four members for new/changed allocations, 20 MiB per file and 12 uploads per owner/phase.
Unchanged historical larger groups are retained.
Source and final evidence share the upload count; submission records allow 64,000 serialized characters, and JSON request bodies remain bounded at 96 KiB.
Keep technical evidence inside the source archive when practical and compress large media before uploading.
Staff must manage storage cleanup outside the UI; no destructive removal of original evidence is exposed in this version.

## Run requirements and evidence checklists

New runs use requirement edition `2026-12-v21`.
Teams specify the application’s domain rules and acceptance examples, record consequential decisions and design their own repeatable benchmark.
Use the pinned grading guide to assess each team’s promises, repeated baseline and pressure results, and comparability across A, B and C.
Portable black-box checks and benchmarks may travel between builds.
Application code, private setup and implementation-specific tests stay in their phase.
Teams use the course project starter for all three builds and may replace its Node application with their chosen stack.
Teams may change stacks between builds without approval.
Use their existing decision log and comparison to assess their reasoning.
To grade a phase, open `projects/<phase>/evidence/index.md` in the submission and follow its links to the work for the frozen revision. [Submission procedure](../specifications/project_procedures.md#submit-one-evidence-bundle-per-phase)
Accept one record for the engineering session and representative task, or a link to each from the effort entry.
Use the architecture note and diagram to follow a real change in each phase.
Assess the team’s explanation of state ownership and consistency against the linked checks.
Use the team’s authorship note to identify what the students wrote, changed or checked and what the AI contributed.
Each student includes their own note in their private phase portfolio.
In a book-hosted run, they can put it in **Authorship note**. [Authorship examples](../specifications/project_procedures.md#authorship)
The briefs refer students to the submission route announced by their instructor.
Teams can use a worked walkthrough or equivalent evidence to show how their design satisfies the common application behavior.
The [project procedures](../specifications/project_procedures.md) give the shared instructions for engineering sessions, measurements, evidence and reviews.
The [learning diary guide](../specifications/learning_diary.md) covers writing, credit and private submission.
For the Challenge project, assess one consequential difference between the team’s own A and B.
Look for evidence from both builds, an alternative explanation and a limit on the conclusion.
The separate Chapter 6 activity compares the team’s frozen A with another team’s frozen A and uses the approved agent to investigate one observed result.
After the Establish review closes, check that each team can still open the assigned revision.
Supply another released build or a runnable reference if needed. [Challenge activity](../specifications/02_challenge.md#benchmark-an-unfamiliar-implementation)
Runs pinned to `2026-11-v1` or `2026-10-v2` retain the earlier individual passing rules.
All editions assign a large model to Establish, a small model to Challenge, and a declared small/large or mixed-model fleet to Compare.
The project requires three fresh builds, maintained specifications and an evolving ADR-style log.
Required pressure work follows one primary procedure across A–B–C, a bounded correctness or recovery case in B, and one measured scaling response with its new obligation checked in Compare.
Keep both peer reviews for Establish and Challenge.
In Challenge, include one evidenced development bottleneck with a checked improvement or justified follow-up.
Teams analyze their own fleet run.
From `2026-12-v13`, the supplied matched traces are optional, as are trace import, student-run matched pairs and additional pressure scenarios.
Students may reference an exact retained course-configuration version, confirming actual models, routes and environment and recording deviations and material exposed settings.
The benchmark runner remains available for older editions and staff use. [Course tooling](course-tooling.md) covers its release and the private review reference.
The [matched pair and curated student evidence packet](course-tooling.md#completed-matched-pair) are complete and retained privately; instructor review and release of the packet, reference backup and actual review assignments remain pending.
The recorded pair supports a bounded task comparison, not a general claim about model or fleet performance.
The workspace's project guide, rubric and checklist links open the archived documents for that edition.
**Course settings** shows the edition; ordinary administration cannot replace it on an existing run.
See [requirements/README.md](../requirements/README.md) for publication/versioning.

Common and selected phase entries appear beside preparation/final-evidence forms and in technical review views.
Choose **Evidence located** with a path, link or index reference, **Missing / incomplete** with an explanation, or leave **Not indexed**.
One artifact can serve several entries; entries do not require separate uploads and presence does not award points or establish quality.
Students can freeze honestly incomplete work and submit later evidence with declared gaps.
The server does not execute source or infer safety/completeness from archive filenames.

For Challenge, assess a checked explanation of a difference between the team’s own A and B.
The Lecture 6 peer benchmark is exploratory.
Accept the supplied queue example for Little’s Law.
The pressure and correctness or recovery checks still use the team’s application.
Establish indexes the large-model workflow and baseline claims.
For Compare, two independent agents may implement and verify in sequence.
Use Lecture 9 for work in progress.
For spring 2027, collect frozen C and final evidence in one MyCourses hand-in by 23:59 Helsinki time on 22 March for TA inspection.
Accept experiment and deployment results from a separate branch or copy of A, B or C.
Teams choose their host without instructor approval.
A free tier can earn full credit.
Index one checked correction, the measured B–C workflow comparison, an application model, the scaling experiment and deployed rerun, and the final decision.
A second debugging finding and a formal workflow model are optional.
Runs pinned to earlier editions keep their original checklist and briefs.
The detailed archived briefs and retained rubric remain the requirements; private individual portfolios have their separate workflow.
Freezing retains the initial checklist; final evidence stores its own checklist without replacing the original.
Changing final evidence creates another revision and makes prior project assessments stale until reviewed.

## Review and grading

### Scoring records and feedback

Assess one project bundle per group and phase.
Record its group identifier, frozen membership, assessed implementation revision, criterion scores, brief reasons, and missing evidence.
Link that result to each member’s individual record rather than assessing duplicate project submissions.
Students can prepare selected excerpts in their [local diary](course-diary.md#prepare-material-for-your-portfolio).
Saving a course draft or uploading a file makes it accessible to staff.
Keep private individual portfolios together by phase, scoring participation and diary entries by lecture.

Release the group project breakdown and feedback to the group, and each student’s individual breakdown, total, and status against every passing requirement to that student.
Show each phase’s project score, writing credit by lecture and the status of the confidential final assessment so students can identify unmet requirements.
Confidential peer reports remain available to staff; the class submission index excludes scores and private records.
Retain the original evidence, score, and reason when correcting a result or applying an approved arrangement, and explain the adjustment to affected students.

### Review, release, and grade export

The review queue shows frozen implementations, missing incoming reviews, author responses, private portfolios and ungraded or stale assessments.
Staff score each criterion from the [published rubric](../specifications/grading.md), with reasons and missing evidence.
Only the instructor decides whether evidence warrants a grade change.
One project score applies to every frozen phase member.
Lecture participation, diaries and self/peer assessments remain individual.

The rubric is versioned per run.
Rubric `2026-12-project-evidence-v6` awards one point per verified numbered item, with a separate 0–2 setup scale.
Use the [TA grading guide](ta-grading-guide.md) for the eight row maxima and feedback examples.
The grading form, score validation and released feedback use the run’s pinned rubric; earlier runs keep their original categories and maxima.
Both this rubric and `2026-12-ten-lectures-v5` require at least 10/30 on each project, writing credit for any seven of ten lectures and at least 50% of available points (60/120 for v6; 78/156 for v5).
The v6 individual maxima are 9, 9 and 12; v5 retains 21, 21 and 24. Lectures 1 and 10 and their reflections are strongly recommended and optional.
Rubric `2026-12-diary-credit-v4` retains seven of nine lectures and 153 points.
Count a submitted entry once when the idea, connection or both earn a point.
Participation alone does not count.
Runs pinned to `2026-11-individual-evidence-v3` still count submitted entries even with zero writing points.
Editions before `2026-12-v11` also accept a reference to a recording.
Through v5, self- and peer-assessment also contributed points.
Runs pinned to `2026-10-solo-equivalence-v2` use their original per-phase lecture, assessment and contribution minimums.
Individually approved solo exceptions use the [agreed assessment equivalents](#solo-assessment-equivalents) for their edition.
Grades use the published 50/60/70/80/90% thresholds.

For v6, use **Compare → Final assessment** to review the student's final assessment and incoming reports.
The separate `final-assessment` record is private to the author and staff.
Students can complete a missing assessment after the deadline; corrections to existing submissions after closing require staff to reopen the deadline.
A missing final assessment leaves that student's grade blank without blocking phase release.
Apply the [grade confirmation procedure](ta-grading-guide.md#grade-confirmation).
Within two points of a passing grade boundary, choose either adjacent grade and explain the evidence to the student.
The `calibration` record references the grade and report revisions and approved arrangement.
Changed inputs require fresh review.
The export excludes proposals, ratings and reasons.

An ungraded record is pending, not zero.
Missing work requires an explicit assessment with zero scores and a reason.
Before releasing a phase, staff must assess every registered group and student against the current evidence.
The instructor gradebook shows provisional totals; students and CSV exports use released assessments.
A high total cannot produce a passing grade while a mandatory requirement is unmet, and pending assessments leave the final grade blank.

Use **Approved individual arrangement** in the gradebook to record the reason and agreed replacement, the required diary entry count across the course, and the available individual points for each phase.
The available points cannot fall below earned individual points.
Restoring the standard requirements uses the same form and records another reason.
On the earlier rubric, the same control edits the phase arrangement using that edition’s published requirements.

Every saved revision records its actor, timestamp and reason.
Concurrent saves use revision checks; a stale browser tab cannot overwrite another submission.
Administration checks the fields owned by each workflow, with groups and schedules checked separately for each phase.
A settings form opened before a roster addition can still save without losing that addition.
Two edits to the same settings form conflict; the rejected form retains its text until the instructor reloads.
The final database write also checks the current whole-course revision, so a change made while the server is processing a save produces a conflict.
Every successful administration save retains a complete course snapshot in history.
The legacy staff-only `PUT /api/courses/:id/setup` endpoint remains for existing integrations and local Worker verification; it uses the same validation rules and requires the whole-course revision.
Changed evidence makes its old assessment stale and returns that component to pending until staff reassess it.
The previous score and evidence remain available in **Record history**.
History lists revision metadata first and loads a chosen snapshot on demand; the latest 1,000 entries appear in the dialog, while all snapshots remain stored and are retrievable by revision ID.
Frozen membership and an implementation deadline that has opened the review are locked; corrections to historical group membership require a separately designed administrative process.

**Export released grades (CSV)** includes student number, name, stable identity, earned/available points, percentage, final grade, pending assessments and unmet requirements.
An assessed failure is grade `0`; an incomplete assessment has a blank grade.
CSV cells are quoted and spreadsheet formula prefixes are neutralised.
There is no institutional grade-system integration yet.

## Production configuration

Course storage is configured separately from the book and incoming email.
The production Worker uses the EU D1 database `scalability-book-course` and the private EU R2 bucket `scalability-book-course-files`.
At [account status](https://scalableweb.dev/api/account/status), `course.available` reports the database binding and `course.emailAvailable` reports the configured email transport.
To start a book-hosted course, sign in with the allowlisted GitHub account, create a run and enroll its students. [Course administration](https://scalableweb.dev/admin/courses/)
A student can request a sign-in link for their enrolled address and course.

1. When provisioning a replacement environment, create a dedicated D1 database and private R2 bucket:

   ```bash
   npx wrangler d1 create scalability-book-course --jurisdiction eu
   npx wrangler r2 bucket create scalability-book-course-files --jurisdiction eu
   ```

2. Add `COURSE_DB` to `d1_databases` in `wrangler.jsonc`, using the returned database ID and `migrations_dir: "course-migrations"`.
   Add the `COURSE_FILES` R2 binding using that bucket name and `jurisdiction: "eu"`.
   Retain `LEARNING_DB` for backups of historical exercise answers. [Backup and recovery](backups.md)
   Do not use `wrangler.course.jsonc` for production: its database ID is an isolated local placeholder and it omits the book's routes and feedback bindings.
3. Apply the course migration:

   ```bash
   npx wrangler d1 migrations apply COURSE_DB --remote
   ```

4. Keep the existing GitHub OAuth and session secrets from [feedback setup](feedback-setup.md).
   Configure `COURSE_ADMIN_GITHUB_LOGINS` separately from `ADMIN_GITHUB_LOGINS`, using only course administrators' GitHub usernames.
   This bootstrap allowlist grants access to all course runs; per-course staff use stable numeric IDs.
   Remove a bootstrap login if it changes or is no longer an administrator.
5. Deploy the checked-in Worker configuration through the main-branch build.
   The Worker enables observability with per-request invocation logs disabled.
   Create a run and verify its roster with a real student account before collecting assessed submissions.

Keep R2 public access disabled.
Choose the institution's required storage location, retention and backup arrangements before collecting student records.
Back up the D1 database and R2 bucket together; grade CSV exports alone do not preserve portfolios, source archives or assessment history.
Production email delivery needs the separate mail setup below.
Automatic repository cloning, AI grading, self-enrollment and institutional single sign-on are not included.

### Student records at Aalto

For an Aalto course, use synthetic records in this workspace until the responsible Aalto unit confirms that its written processing agreement covers the Cloudflare service and that the backup destinations are suitable for student records.
The backup job keeps a database copy on the operator’s computer, including grades once entered.
Aalto instructs teachers to keep grading data off their own computers and to delete local grading files after transfer to MyCourses or Sisu. [Secure processing of personal data](https://www.aalto.fi/en/services/general-instructions-for-secure-processing-of-personal-data) · [Grading guidance](https://www.aalto.fi/en/services/mycourses-grading)

- **Submitted portfolio, project, or recording used for assessment.** Keep the assessed version available for at least six months **from publication of the results**.
  Students can inspect and obtain a copy of their own work.
  Check applicable records rules and any open rectification case before disposal. [Aalto teaching regulations, §§ 30–32 and 44](https://www.aalto.fi/en/applications-instructions-and-guidelines/aalto-university-general-regulations-on-teaching-and-studying-in-force-from-1-august-2021) · [Universities Act, § 44](https://www.finlex.fi/fi/lainsaadanto/2009/558)
- **Grades and credits.** Record component grades, including externally assessed activities, in MyCourses Grades.
  Enter final results in Sisu promptly.
  Aalto retains the official attainment and grade entries permanently. [Assessment guidance](https://www.aalto.fi/en/teachers-handbook/learning-assessment-at-aalto-university) · [Student privacy notice, § 8](https://www.aalto.fi/en/student-guide/privacy-notice-for-students)
- **Course and examination registrations.** Aalto retains registration records for at least two years.
  Confirm which system holds the official roster and when to remove any duplicate imported here. [Student privacy notice, § 8](https://www.aalto.fi/en/student-guide/privacy-notice-for-students)

Aalto’s student privacy notice gives a broader category of other study-process data a period until graduation or, alternatively, at least five years. [Student privacy notice, § 8](https://www.aalto.fi/en/student-guide/privacy-notice-for-students)
The public guidance does not individually classify this workspace’s unsubmitted drafts, revision history, or ungraded peer posts.
For those, describe what each record is used for and ask Aalto Records Management (`arkisto@aalto.fi`) which schedule applies.
Class 02.02 covers teaching, participation, credits, and rectification.
The 90-day expiry applies to the off-device backup copies. [Aalto records management plan](https://www.aalto.fi/en/services/records-management-plan-tos) · [Backup retention](backups.md#retention-and-off-device-copy)

Students can keep their private Obsidian notes locally.
The optional TA sends selected material to OpenAI using the student's API key.
For Aalto student work or personal data, use only an AI service approved for that material. [Aalto AI services](https://www.aalto.fi/en/services/ai-services)

### Course mail setup

Both mailboxes are server-only configuration: `COURSE_EMAIL_FROM` is the course sender, reply-to and exact incoming recipient; `COURSE_EMAIL_FORWARD_TO` is the instructor's existing Fastmail-hosted destination.
Keep their actual values out of source, documentation, tests and public website assets.
Use Worker secrets in production and ignored local environment files when configuring the service.
The tracked `.dev.vars.example` contains synthetic values only.
Cloudflare still holds the exact incoming address in its routing rule and the verified destination in its account settings.

On 2026-10-06, both address secrets were configured on the production Worker, the Fastmail destination was verified, and the exact incoming rule was activated with catch-all routing disabled.
Cloudflare reports Email Routing ready and Email Sending enabled for the course domain.
The October setup included `COURSE_MAIL` with login delivery initially disabled.
Later that day, public DNS resolution confirmed the required sending records, and the instructor confirmed Workers Paid eligibility and inbox arrival for independent incoming mail and the Cloudflare sending-to-course-inbox check.
The normal sign-in form was verified with one instructor-controlled enrollment in a temporary isolated D1 database and the sending binding restricted to the instructor's verified destination.
The instructor confirmed the configured sender and reply-to, inbox delivery, successful explicit confirmation and rejection of link reuse; D1 recorded successful access and consumption of the link.
No raw credential or full magic-link URL was retained in the verification record.
The regular Worker configuration was restored with login delivery disabled and no verification database binding.
The temporary D1 database and local verification enrollment records were removed.
The November 30 deployment enabled login delivery through `COURSE_MAIL` for active course enrollments using the dedicated production database.

`worker/course-mail.ts` uses native Cloudflare Email Sending through `COURSE_MAIL`.
It accepts a configured sender on the course domain and sign-in links for `https://scalableweb.dev/course/`.
Messages contain plain text and escaped HTML, the course name, an explicit confirmation instruction and UTC expiry.
Recipients see the sender and reply-to in their private email messages.
No SMTP password or Email Sending API token is needed by the Worker.
Application logs contain a `course_login_delivery_failed` event and course ID on failure, without the address, credential or provider error body.
Cloudflare accepting a send is not proof that it arrived in the student's inbox; use provider delivery/bounce logs to diagnose failures.

`worker/course-forwarding.ts` handles incoming messages through the Worker's `email()` entry point.
It checks the configured recipient and forwards the original message stream using `COURSE_EMAIL_FORWARD_TO` without reading, storing or logging message contents.
Missing or invalid configuration, unknown recipients and a destination equal to the course inbox are rejected.
Provider errors are replaced with a generic error that cannot contain the destination or message metadata.
Incoming forwarding does not depend on course databases, student enrollment or the login-delivery flag.

Configure the incoming path:

1. Inspect existing MX and authentication records before enabling Email Routing for `scalableweb.dev`; preserve existing mail arrangements.
   Cloudflare adds Routing's root-domain MX/SPF/DKIM records.
2. Add the instructor's receiving mailbox as a Cloudflare destination and click its verification email.
   Destination verification applies to every mailbox provider; Fastmail requires no SMTP integration here.
3. Configure both private values with interactive secret prompts:

   ```bash
   npx wrangler secret put COURSE_EMAIL_FROM
   npx wrangler secret put COURSE_EMAIL_FORWARD_TO
   ```

   For unattended setup, use `wrangler secret bulk` with an ignored, access-restricted JSON file populated from private environment configuration.
   Do not put values in command arguments or commit that file.

4. Deploy the Worker with these secrets retained, then create an exact routing rule for the configured course address: **Send to a Worker** → `scalability-book`.
   Leave catch-all routing disabled; the handler also checks the exact recipient independently.
5. Send an incoming question from a different account than the forwarding destination and confirm arrival in the instructor's inbox.
   Cloudflare route status alone does not prove inbox delivery.

Before live course sign-in:

1. Recheck [Email Sending availability and pricing](https://developers.cloudflare.com/email-service/platform/pricing/) for the selected account.
   Sending to arbitrary institutional recipients requires Workers Paid; a successful send to a verified address alone does not establish that eligibility.
   `npx wrangler email sending list` is a read-only domain inventory.
2. Onboard the domain for Email Sending and verify its separate `cf-bounce` MX/SPF, sending DKIM and DMARC records through the [domain configuration guide](https://developers.cloudflare.com/email-service/configuration/domains/).
3. Retain the transactional binding in production configuration alongside the book and course bindings:

   ```jsonc
   "send_email": [{ "name": "COURSE_MAIL" }]
   ```

   The server chooses the sender exclusively from `COURSE_EMAIL_FROM`; requests cannot override it.
   For a controlled first check, apply a temporary destination restriction privately in Cloudflare and enroll only the instructor-controlled recipient in a test run.

4. Enable `COURSE_EMAIL_ENABLED: "true"` only after mail setup and course storage are ready and a controlled delivery check is authorized.
   Missing binding or sender configuration leaves sign-in delivery unavailable.
5. Request a link through the normal sign-in form, inspect its sender and inbox delivery, confirm sign-in and verify reuse rejection.
   Record results without saving credentials or full magic-link URLs.
   Remove the temporary recipient restriction only when starting institutional delivery.

Disable login delivery by setting `COURSE_EMAIL_ENABLED` to `"false"` and deploying if a sender or service problem occurs.
Check enrollment/address corrections and provider delivery, bounce and suppression logs before asking a student to request another link.
Requests remain bounded by the application limits above; no automatic retry or staff endpoint reveals production login credentials.
Human replies use the instructor's existing mailbox identity, as agreed; forwarding does not create an additional Fastmail sending identity.
The [mail ADR](adrs/implemented/ADR-006-use-cloudflare-for-course-email.md) records the provider choice, verified integration and rollout boundary.

`wrangler.course.jsonc` validates the local email binding with delivery disabled.
Do not enable remote mail in development or teacher rehearsals; both use their own scoped mock inboxes.

## Teacher simulation

In the instructor workspace, choose **Open teacher simulation** when its resources are configured.
Local application development initializes a separate `.local/course-simulation/` directory automatically; deployed/local Worker use requires the explicit setup below.
Only a verified GitHub course administrator or instructor can open simulation or use its controls.
Development uses the existing loopback instructor identity; production ignores test identity headers.
An institutional student session alone does not authorize simulation.

The persistent **Simulation** banner identifies the rehearsal and its clock.
**Teacher controls** can start a preparation or grading-review scenario, choose a compact or larger cohort, start an empty rehearsal, switch between instructor and enrolled mock students, advance time, and open a mock inbox.
Create a course through the ordinary form and import a synthetic institutional CSV through **Students**.
The group, submission, review, portfolio and grading forms use the existing authorization and domain handlers.
Role switching retains student permissions; **Return to instructor** restores the teacher role and revokes the current simulated email login while retaining the real GitHub session.
Use **Email sign-in**, request a mock student's link, then follow **Confirm mock sign-in** from the banner's inbox to test the actual single-use login flow.
Advancing the clock controls course windows and mock credential expiry; it does not change saved schedules or real time.
The clock only moves forward; restart selects the chosen scenario's starting time.
Empty/preparation rehearsals start at `2026-10-05T08:00:00.000Z`; grading review starts at `2026-12-13T08:00:00.000Z`.
Role and clock controls are shared by this instructor's browser tabs and use revision checks.

Each instructor has their own record/file/auth/mail namespace.
Reset selects a new generation and clears its simulated login; old-generation requests fail.
It does not delete or reset any backing resource or live course.
Old synthetic generations remain stored but are inaccessible through the application; resource cleanup is a separate operator task.
The simulations do not load real rosters as presets or select live mail as a fallback.
CSV exports add an `environment` column containing `Simulation` and use `SIMULATION-course-grades.csv`; numerical grading is unchanged.
**Leave simulation** returns to the live workspace and retains the instructor's real GitHub session.
Malformed environment/generation context is rejected; course requests, file links and exports do not default to live routes.

### Starting scenarios

The default is **Course preparation** with 10 mock students; **Larger** supplies 31.
All emails use the reserved `.invalid` domain and all institutional numbers start with `SIM`.
The names, evidence and scores are authored fixtures, never copied from a live course.

| Scenario           | Starting state                                                                                                                  | What to inspect                                                                                                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Course preparation | Roster imported; Establish formation open; one confirmed trio allocated privately                                               | A four-person request needs allocation and an exception; a pair awaits consent; remaining students request allocation privately; publication requires everyone assigned.            |
| Grading review     | Three phases of frozen source, review reports, technical responses, private portfolios and assessments; A/B released, C private | Late enrollment, a withdrawal review task with retained work and no final grade, explicit missing work, stale assessment and full project scores that still fail individual minima. |
| Empty rehearsal    | No courses or students                                                                                                          | Walk through creation/import using the downloadable mock CSV and source in Teacher controls.                                                                                        |

Fixture edition `2026-12-v3` includes the 120-point rubric, confidential final assessments and the grading-review withdrawal case.
Restart regenerates identities/revisions but retains the edition's authored content, deadlines and expected outcomes.
When those meanings change, bump the fixture edition; an unfinished preparation from an older edition must be restarted.
Preparation uses the existing course handlers with an in-memory adapter to validate every change, then replays their accepted writes/history into a private generation in six-operation batches.
Records become available only when all batches finish.
If preparation is interrupted, reopen Teacher controls and choose **Continue preparation**; accepted writes are reused, not duplicated.
A concurrent reset invalidates the old control revision and keeps staged records inaccessible.
This bounded persistence does not make scenario construction compatible with the Free plan's CPU budget; deployed presets require a Workers Paid CPU allowance.
See [Workers CPU limits](https://developers.cloudflare.com/workers/platform/limits/#cpu-time) and [D1 invocation limits](https://developers.cloudflare.com/d1/platform/limits/).
Local simulation does not require paid infrastructure.

The source download contains a tiny dependency-free Node project with a lockfile, tests and a reproducible demo.
Unpack it, run `npm ci --ignore-scripts --offline`, `npm test`, and `npm run demo` with Node 24 or later.
The README states what the fixture lacks; it is not a complete project submission.
Rehearsal reviews illustrate a decision comparison using synthetic evidence.
Project scores are authored outcomes for an imagined assessed project, not a quality judgment supported by the tiny source archive.
The evidence index names actual fixture files and explicitly marks missing performance measurements.

### Preparation review

1. Start **Course preparation**.
   Open **Administration → Groups** for Establish.
   The trio is allocated but students cannot use unpublished groups.
   The other proposals and allocation requests remain visible to staff.
2. Switch to Iris Example, open **Groups**, and confirm the pending invitation from Hugo Example.
   Student views expose only their own proposal and matching notes.
   Return to instructor.
3. Allocate the confirmed four-person proposal and record its size exception.
   Complete the confirmed pair with the remaining student and allocate any larger-cohort remainder into trios.
   Group identifiers are generated by the normal allocation form.
4. Publish formation only after saving all allocations.
   Switch to a student and verify that the published group and submission controls are available.
   The instructor's private matching notes remain hidden.
5. For a creation/import rehearsal, choose **Empty rehearsal** and use the banner's mock CSV download in **Students**.
   Read columns, preview additions, record a reason, and save.
   Reimporting the same CSV retains course identities.

### Grading review

1. Start **Grading review** and inspect the Establish queue.
   Jules Late joined on October 27 after A froze, has a pending catch-up arrangement, and has explicit missing A scores.
   Later phases place Jules in an approved four-person group.
   Frozen A memberships remain intact.
   Finn Example withdrew on December 12 after submitting evidence and receiving provisional assessments.
   Open **Review withdrawal for Finn Example**, inspect the retained membership and record the group/review arrangements with a private reason.
   Historical scores remain stored, and the review does not assign a final grade or rewrite the groups.
2. Open **Class submissions**, **Peer review**, **Group submission**, and **Private portfolios** across the phases.
   Downloads contain valid small source/evidence files; review targets and Compare's A/B references retain frozen revisions.
3. Open **Compare → Gradebook**.
   Ada Example has a passing provisional result.
   Ben Example has one Challenge entry and eight across the course.
   Cora Example has six diary entries and an explicitly assessed missing Compare portfolio.
   Eli Example is pending because a portfolio correction made its assessment stale.
   Finn Example shows **Withdrawn** with no final grade or numeric total.
4. Try **Release phase results** with a reason: release fails while Eli's assessment is stale.
   Open **Private portfolios**, select Eli, inspect the correction and stale record, then record the reviewed assessment with a reason.
5. Release Compare again.
   Ada and Ben receive grade 5; Cora is one diary entry short of a pass despite her high total.
   Eli's result now passes.
   Jules retains the missing A outcome until any approved course response is documented and assessed through the ordinary workflow.
6. Switch to Cora and confirm that **My course progress** shows six of ten entries and the required seven.
   Return to instructor and export the results to verify that the rows are marked `Simulation`, Ben has grade 5, Cora has grade 0, and the filename starts with `SIMULATION`.
   Finn's row has status `withdrawn` and blank numeric grade fields, preserving the distinction from a failure.
7. Switch to Finn and inspect retained work.
   His private departure reason and group-review notes are hidden, and submission/portfolio controls are read-only.
   **Students → Enrollment, catch-up and withdrawals → Reinstate student** can reverse the departure with a reason and restore the ordinary course requirements while keeping history.

### Complete teaching walkthrough

Start **Empty rehearsal** to exercise the entire workflow from course creation.
The [browser walkthrough](../tests/e2e/course-simulation-walkthrough.spec.ts) follows these steps using only synthetic fixtures; course mutations go through the visible forms.

1. Download the mock roster and tiny source fixture from **Teacher controls**.
   Create a course, import the first six students through **Students**, preview the additions, and save with a reason.
2. Open Establish formation.
   As Ada, propose a trio with Ben and Cora; switch to each invited student to confirm.
   As instructor, allocate the confirmed proposal and a second trio of Dara, Eli and Finn, then publish.
   Reuse those groups in Challenge and Compare, publish each phase, and fill circular review assignments in **Phase administration** for Establish and Challenge only.
3. Request Ada's mock email link and confirm it through the inbox.
   Save the team's working agreement, then **Return to instructor**.
4. Before each phase's implementation deadline, switch to Ada and Dara to upload and freeze each group's source, setup instructions, initial evidence and checklist.
   Identify the fixture's limited scope and mark missing measurement evidence honestly.
   Class access remains closed during the review window.
5. Advance the clock past implementation freeze.
   In Establish and Challenge, download the assigned team's frozen source and submit a review as each group's representative before the review deadline.
   In Compare, inspect the frozen source as staff.
   As each student, submit a private portfolio with two full lecture activities plus an additional diary entry in Establish; give Ben just one activity in Challenge to exercise the six-entry boundary.
   In Compare, submit the confidential final assessment as each student.
6. In Establish and Challenge, advance past the review deadline but before final evidence closes.
   Inspect **Class submissions** and the incoming review, then attach final technical evidence and submit the response.
   In Compare, submit evidence referencing the earlier A/B frozen submissions before class access opens, without an author response.
   The class catalogue exposes technical work, while peer feedback remains private.
7. As instructor, attempt release before assessment and inspect the rejection.
   Record current project and individual assessments.
   In Compare, review the boundary cases under **Final assessment** and record a reason for each decision before releasing the phase.
   Repeat steps 4–7 for all three phases, advancing the clock to each phase's windows.
8. Export released grades and switch to Ben to inspect his failing requirement.
   The automated walkthrough uses 17/30 project points each phase and 7, 6 and 6 individual points, with 3 for Ben's Challenge portfolio.
   Five students earn 70 points and pass.
   The instructor confirms grade 2 for Ada and retains grade 1 for the other four.
   Ben earns 67 points and has six qualifying entries.
   Exports are marked `Simulation`; frozen archives, membership and review target revisions remain intact.

The browser flow also checks delayed-save/refresh behavior, mobile layout, accessibility and the absence of escaped live course/auth requests.
[ADR-007](adrs/implemented/ADR-007-provide-an-isolated-teacher-simulation.md) records the completed simulation decision and its verification; production resource provisioning remains an operator task.

### Separate Worker resources

Local rehearsals can use the simulation in `npm run dev` or the separate local Worker configuration below.

For a hosted simulation, first update the [backup job](../scripts/backup-book.ts) to account for the two additional storage bindings and verify that it still captures and restores the existing course and feedback data.
The job checks the active Worker's storage bindings before taking a snapshot.
Deploying the simulation bindings with the current job would stop both hosted and full backups. [Backup coverage and verification](backups.md#verify-and-restore)

Once backup coverage is ready, provision a new empty D1 database and a new empty private R2 bucket solely for teacher simulation.
Add `COURSE_SIMULATION_DB` with `migrations_dir: "course-migrations"`, `COURSE_SIMULATION_FILES`, and a `COURSE_SIMULATION_ID` of 3–64 lowercase letters/digits/hyphens to the production configuration, retaining the independent live bindings.
Do not reuse existing academic resources or enable remote bindings for local rehearsals.
Apply the course migrations to the simulation D1 binding, including `0003_simulation_mail.sql`.
Generate matching initialization files in a new directory:

```bash
node scripts/prepare-course-simulation.ts teacher-v1 .local/simulation-provisioning/teacher-v1
```

Apply `environment.sql` only to the new simulation database; it inserts a marker only when the record, history, credential, quota, activity and mock-mail tables are empty.
Confirm its final query returns `simulation-environment`, `simulation`, and the exact configured identifier.
Upload `environment.json` only to the new simulation bucket at the key `simulation/environment.json`.
The initializer does not overwrite another marker, and the Worker checks both resource markers before opening controls or data.
Live routing also rejects marked resources, so aliasing bindings to the same backing resources fails rather than sharing them.
Do not remove or change markers to bypass a failed isolation check; correct the bindings.
This repository support does not provision production resources or deploy the Worker.

For the separate local Worker configuration, use fresh isolated temporary resources:

```bash
node scripts/prepare-course-simulation.ts course-simulation-local-v1 /tmp/course-simulation-markers
npx wrangler d1 migrations apply COURSE_DB --config wrangler.course.jsonc --local --persist-to /tmp/course-worker-state
npx wrangler d1 migrations apply COURSE_SIMULATION_DB --config wrangler.course.jsonc --local --persist-to /tmp/course-worker-state
npx wrangler d1 execute COURSE_SIMULATION_DB --config wrangler.course.jsonc --local --persist-to /tmp/course-worker-state --file /tmp/course-simulation-markers/environment.sql
npx wrangler r2 object put scalability-book-course-simulation-files/simulation/environment.json --config wrangler.course.jsonc --local --persist-to /tmp/course-worker-state --file /tmp/course-simulation-markers/environment.json
```

Then start the loopback Worker using the command below and run `node scripts/check-course-simulation.ts` in another terminal.
The check only accepts loopback and writes synthetic records to those local resources.
It verifies actual D1/R2 isolation and streaming, a frozen student-owned archive/history, student visibility, mock login/reuse/expiry, clock, marked export and reset, while retaining a live sentinel.
Stop that Worker afterwards.

## Optional peer inquiry

Students enter book inquiry from a book paragraph by choosing **My classmates… → Open peer discussion** in the feedback form or **Discuss with classmates** in the related-feedback panel.
They can also use **Teaching assistant → Peer discussion**.
Access uses this workspace's course identity and published phase allocations.
[The learning-workspace guide](learning-workspace.md#peer-inquiry-contract) owns attempt-first disclosure, group/cohort scope, membership corrections, moderation and consented editorial offers.
Private initial notes stay in the student's vault or companion.
The course records the student’s declaration for that reading or activity.
Shared threads are separate ungraded course records and do not appear in ordinary course snapshots.
Optional reasoning outlines, role-rotation cues and reviewed summaries reuse the existing inquiry contribution and provenance contract.
Students select which visible contributions enter a draft; summaries preserve named contributors, disagreement and evidence limitations and require the ordinary sharing action.
Each learner can return to a separately saved private takeaway or changed case without waiting for absent members.
These prompts add no roster, participation score, common self-assessment, course credit or required report; [the shared engineering session procedure](../specifications/project_procedures.md#shared-engineering-sessions) defines the required practice.
Apply all course migrations, including `0004_learning_inquiry.sql`, to live and simulation course databases before enabling these routes.
The additive index bounds discovery to the requested source/activity; it does not change existing submission or feedback audiences.

## Verification

```bash
npm run test:unit
npx playwright test tests/e2e/course-workspace.spec.ts tests/e2e/course-email-signin.spec.ts tests/e2e/course-formation.spec.ts tests/e2e/course-withdrawal.spec.ts tests/e2e/course-evidence.spec.ts tests/e2e/course-simulation.spec.ts tests/e2e/course-simulation-walkthrough.spec.ts --project=chromium
npm run build
npm run validate
```

The browser test covers roster preview and incremental enrollment, separate group allocation and phase administration, student archive freezing, private portfolio submission, staff scoring, missing-work assessments, incomplete release rejection, phase release, CSV download, mobile layout and accessibility.
The email browser test covers mapped CSV import, manual late enrollment, account status, mock-inbox login, reuse rejection, email correction, privacy and accessibility.
Formation browser/API checks cover a confirmed pair completed into a trio, a fourth-member exception, unassigned students, deadline closure, stale/unauthorized confirmations, private read/write responses, publication/access separation, working agreements, mobile/accessibility and later-phase transfers retaining frozen work and grade history.
Agreement API checks reject unknown groups without writes, hide unpublished allocations from their prospective members, retain published-team privacy, and preserve staff history when an unused allocation is removed.
Catch-up checks cover automatic late-arrival flags after publication/frozen work, the staff review task, private student plans, incremental corrections, stale/unauthorized saves, unknown historical dates and unchanged frozen evidence, grades and passing requirements.
Withdrawal checks cover private review tasks, read-only student access, blank final grades, release for active students without grading inactive groups, retained frozen records/assessments, roster corrections, invitation/allocation constraints, later-phase reuse and reinstatement without waivers.
Evidence checks cover incomplete work, optional repository links, archived requirement links/drift rejection, private drafts, technical attachments versus private portfolios, retained frozen fields/history, stale assessments, late corrections and earlier A/B references without duplicate archives.
The controlled source fixture is unpacked into a clean temporary directory, installs from its lockfile offline, initializes synthetic data and runs validation/readiness commands; this verification never executes student uploads.
API tests cover legacy migration without rewriting evidence or grades, single-use/expired links, session scoping and expiry, request limits, mail failures, conflicting imports, independent administration saves, import preview without writes, conflicts, authorization, generated group identifiers, three-phase grades, mandatory minima, approved arrangements, privacy, timed access, immutable snapshots, optimistic concurrency and corrections.
The mail tests exercise the actual Worker adapter with a mocked Cloudflare binding, checking the enablement boundary, `waitUntil`, pending-link safety, provider failures, fixed sender, escaped templates and absence of a deployed mock inbox.
They do not send real email.
Simulation checks cover teacher/student permissions, live sentinels, teacher and reset-generation isolation, scoped expiry/quotas/inbox retention, immutable history, clock, export labels and malformed context.
Worker adapter tests reject missing/wrong markers, distinct binding objects aliasing the same resources, live-file/database aliases and forged test identities, and prove simulation selects no live mail even when delivery is enabled.
The simulation browser checks cover synthetic roster import, mock login, role switching, clock, export, reset, both presets, private withdrawal review and read-only student access with a blank exported grade, stale-release rejection/reassessment, failing individual outcomes, mobile/accessibility and the absence of escaped live course/auth requests.
The complete teaching flow creates two consented/allocated trios, retains their phase identifiers, and submits all three phases through the interface: source freezing, assigned reviews, private portfolios, final evidence, current assessments, release and a marked final export.
It verifies that six diary entries fall short despite sufficient overall points, and that delayed saves/refreshes cannot accept edits that would be discarded.
Preset API checks exercise both cohort sizes, real frozen history/A–B references, late enrollment, withdrawal with retained assessments/private review/no grade, explicit zeros, mandatory minima, interrupted/concurrent preparation, isolation and reproducible source download.

To check real local D1/R2 bindings, use the separate local configuration:

```bash
npx wrangler d1 migrations apply COURSE_DB --config wrangler.course.jsonc --local --persist-to /tmp/course-worker-state
npx wrangler dev --config wrangler.course.jsonc --local --ip 127.0.0.1 --port 8788 --persist-to /tmp/course-worker-state --var SESSION_SECRET:local-course-smoke-test-only --var COURSE_ADMIN_GITHUB_LOGINS:course-smoke-admin
```

In another terminal, run `node scripts/check-course-worker.ts`.
The credential above is a public test-only value for the loopback instance; it must never be used for a deployed session secret.
The check only accepts a loopback URL and verifies signed GitHub sessions, guarded D1 writes/history, streamed R2 uploads/downloads, frozen revisions and access isolation.
It also checks private initial-work declarations, source-scoped inquiry discovery, group isolation, exclusion from course responses and stale replies through real local D1 bindings.
It also streams and attaches final technical evidence while retaining the frozen source/checklist, checks a read-only frozen reference, imports a synthetic institutional student, records and checks a private catch-up plan, seeds one test-only link into the local D1 instance and verifies single-use email access, session logout and the absence of a deployed mock inbox.
It records withdrawal and private review notes, verifies retained frozen history/files and blank withdrawn export fields, rejects new student submissions and inactive assessments, then reinstates the same identity.
If the Worker uses a different local state directory, set `COURSE_SMOKE_D1_STATE` to that same directory when running the check.
The dedicated simulation check also loads the larger grading-review preset, verifies frozen files/history, records a private withdrawal review without altering evidence or historical assessments, verifies the student's read-only view and blank final grade, rejects stale release, refreshes the assessment and checks mandatory minima after release.
Stop the local Worker afterwards.
The local configuration deliberately matches the pinned book runtime's compatibility date; upgrade the runtime and both configurations together.

Regenerate binding types after configuration changes:

```bash
npx wrangler types worker/course-env.d.ts --config wrangler.course.jsonc --include-runtime false --env-interface CourseBindings
```

Cloudflare references: [D1 prepared statements and batches](https://developers.cloudflare.com/d1/worker-api/d1-database/), [R2 Worker bindings](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/), [generated binding types](https://developers.cloudflare.com/workers/wrangler/commands/#types).
