# Course Project Introduction

The course uses three fresh implementations of the same Work Activity Tracker to study both application scalability and the development workflow that produces the application.
Begin here for the guidelines shared by all three projects, then read the [Common Contract](00_common_project.md) and the current phase brief.

## Three projects, one application

1. [**Establish**](01_establish.md): build implementation A with an approved large model and a single-agent workflow, then record its evidence baseline.
2. [**Challenge**](02_challenge.md): build implementation B with an approved small model and a single-agent workflow, then examine architectural assumptions and development friction.
3. [**Compare**](03_compare.md): build implementation C with a declared agent fleet with approved model assignments, then compare the three applications and development workflows.

The required behavior remains substantially stable while the development setup changes.
Each later phase also benefits from your growing domain knowledge, so the comparison supports a conditional engineering judgment rather than a universal model ranking.

Start your group repository from the [required course project starter (ZIP)](/downloads/project/project-starter.zip).
It gives each phase its own evidence index so that teammates, auditors and graders can find your results in the same place.
You may replace the supplied application stack. [Common project contract](00_common_project.md#where-your-design-can-differ)

## Personal notes and learning diaries

Start your learning diary with the [Obsidian course starter](/diary/).
Open the numbered phase note, find the current lecture and use its question to start writing.
Keep the folder private and outside the group's project repository.
The starter also works in another Markdown editor.

A learning-diary entry identifies one concrete idea, model, failure or trade-off from a lecture and connects it to project evidence, an earlier assumption or a decision you would revisit.
Entries may be written, audio or video; the [learning-diary criteria](grading.md#participation-and-learning-diary-3-points-per-lecture) assess specificity and reflection rather than production polish.
The existing participation, diary and assessment requirements apply whichever tool you use.
Label entries by lecture and include them with your self- and peer-assessment in the phase's private individual portfolio, separately from the group's technical bundle.

Choose the passages or recordings you want to share with staff.
The [diary guide](/diary/#prepare-material-for-your-portfolio) shows how to prepare those selections for the individual assignment.
The instructor publishes submission locations and deadlines in the [course workflow](https://github.com/bebraw/scalability_book/blob/main/specifications/course_environment.md#publish-the-course-workflow).

## Groups, submissions, and access

### Shared work and individual assessment

Groups normally have three members.
A fourth member needs instructor approval; four is the maximum for new groups.
An explicitly approved smaller group may continue after a withdrawal when transferring members would be impractical.
The approved solo route below also permits a one-person allocation from the start.

During the announced formation period, sign up for a group or ask the instructor to place you.
If you already have teammates, each of you signs up for the same group.
A pair can leave a place open for a third member.
The instructor places students who need a group and publishes the memberships for review and correction.
Use your assigned group number, such as **Group 01**, throughout the phase even if you also choose a display name.
Only approved members submit work for the group.

Send meeting availability and relevant support constraints privately to the instructor; do not put institutional emails, student IDs or personal constraints in a class directory or technical bundle.
Agree briefly on availability, communication and handling missed commitments.
This working agreement helps the group operate and is not an additional graded deliverable.
Contact the instructor for a late-arrival catch-up arrangement or withdrawal; neither should erase submitted work or silently waive passing requirements.
The instructor shares your catch-up plan with you privately.
Any change to a deadline or passing requirement needs a separate approved arrangement.

Keep the group stable across Establish, Challenge, and Compare where practical; agree membership changes with the teaching staff and record which group each student belongs to for the affected phase.
One member submits the group bundle on behalf of the registered group, and every member remains responsible for understanding and accepting its work.

Use the [three-person teamwork guide](project_procedures.md#working-as-a-three-person-team) to share planning, implementation, measurement, audit, and submission work through rotating operator, challenger, and validator responsibilities.
Each phase brief explains how those responsibilities change focus as you move from the first baseline to the small-model build and then the fleet comparison.

Each group receives one project score per phase, which every registered member receives.
Individual contribution is assessed through the self- and peer-assessment criteria, while participation and learning diaries are also scored individually.

| Work                                         | Submitted by | Maximum per student across the course |
| -------------------------------------------- | ------------ | ------------------------------------- |
| Three project bundles                        | Group        | 90 points                             |
| Nine lecture participation and diary records | Individual   | 27 points                             |
| Three self- and peer-assessments             | Individual   | 36 points                             |

Submit one private individual portfolio per phase containing the relevant lecture diary entries and self- and peer-assessment.
Label entries by lecture so the instructor can apply the existing three-point lecture criteria.
The [assessment rubric](grading.md) defines the criteria, passing requirements, and grade thresholds.
For the [individual passing requirement](grading.md#mandatory-individual-work), include diary entries for at least seven of the nine lectures across your submitted portfolios.

### Approved solo route

An instructor may approve a one-person group as an individual exception for all three phases.
Agree the route, realistic time budget, supported model/hardware access, independent reviewer and audit arrangements before work begins.
Approval is recorded for each phase; it does not reduce application behavior, evidence, points or passing requirements.
The student completes three fresh implementations and owns their correctness, operation and acceptance.
Keep optional scope small; the instructor may adjust scheduling explicitly rather than expect one student to supply a three-person team's working hours.

Use the solo instructions in each phase brief.
Replace rotating human responsibilities with explicit operator, challenger and validator passes, followed by a short instructor discussion in each phase.
A human reviewer independently audits the student's frozen implementation, and the student audits an assigned group or an instructor-supplied frozen reference implementation.
An agent can help within the announced phase/audit tool policy; it cannot stand in for the independent human reviewer.

Agree any exceptional assessment arrangements with the instructor in writing before work begins, and retain them in the private portfolio.
Keep lecture participation and diary obligations; a project check-in does not automatically count as a lecture activity.
Solo evidence supports conclusions about individual engineering and agent coordination, not claims of practiced human teamwork.

### Submit each phase in stages

Keep one evidence index per group and phase.
Identify the group, phase and frozen implementation revision in it.
The course instructions publish the deadlines and submission locations before work begins.

1. **Freeze the implementation:** submit the implementation revision, setup and validation instructions, and the available common and phase-specific evidence.
2. **Audit:** after the implementation deadline, the assigned group inspects that frozen revision and returns the bounded audit report.
3. **Complete the evidence:** link later technical attachments and the authors' response from the phase evidence index. Preserve the original implementation, setup, initial evidence, checklist and membership.
   Keep evidence drafts private to the group and staff until submission.
   Use the checklist to locate artifacts or declare missing work; it does not assess quality or award points.
   Each student also submits the private individual portfolio by its published deadline.
4. **Assessment:** the instructor records the group project score and each student's individual scores, with criterion-level reasons and any missing evidence.

Label later code corrections separately; they become assessed revisions only when the announced correction policy permits them.
Report a missing audit or access problem to the teaching staff so they can arrange and record a fallback.
Use the [submission bundle](project_procedures.md#submit-one-evidence-bundle-per-phase) to assemble the technical evidence and the [audit procedure](project_procedures.md#audit-another-build) to review another team’s build.

### Browse other groups' submissions

After the phase's common implementation deadline, the assigned auditors receive access to the frozen technical bundles.
The instructor opens a course-only submission index for general class browsing after the audit window closes, so preparation outside the audit does not silently disappear from the recorded effort.
Each entry identifies the group and phase and links the frozen implementation revision, setup and validation instructions, evidence index, and audit report with the authors' response when available.
Classmates receive read access to the submitted source and technical evidence, so browsing supports learning beyond the assigned audit.
Course access is sufficient; public publication is optional.

Run checks or try changes in your own checkout, following the announced course tool policy.
Use synthetic demonstration data and provide access without sharing personal accounts or credentials.
For an assigned audit, declare any prior inspection of the implementation and follow the audit timing protocol.
Looking at another submission does not authorize copying its implementation; follow the [transfer policy](project_procedures.md#start-each-implementation-fresh) and acknowledge ideas that materially inform your decisions.

Keep learning diaries, self- and peer-assessment reports, personal support information, and scoring records in the private course submission channel.
Share useful feedback with teammates, while confidential assessment reports go to the teaching staff.
Each group can see its project score and feedback; each student can see their individual score breakdown, diary entry count, phase assessment results, total, and any unmet passing requirement.

## Guidelines for course work

These guidelines apply across all three implementations.

### Keep one evidence bundle

Each main chapter includes a project or activity checkpoint.
These sections are staged checkpoints for building the current phase's evidence; they do not silently create separate submissions.
Use the current phase checklist and the [shared evidence requirements](project_procedures.md#submit-one-evidence-bundle-per-phase).
One clearly structured artifact may satisfy several chapter checkpoints.
Maintain specifications and an evolving ADR-style decision log throughout the three fresh builds, using the standard ownership card to locate evidence.
The required path supports full credit, including grade 5; additional pressures, trace import into C and student-run matched experiments are optional explorations within the same budget.
The course may provide a benchmark runner for convenience, and students may build their own under the same published measurement protocol.

### Record assistance and acceptance evidence

Record material assistance and human corrections in the AI-use log, and bind checks, acceptance decisions, and known limits to the submitted revision.
Include a short authorship note in the team’s phase evidence index and in your own private phase portfolio. [Authorship instructions and examples](project_procedures.md#authorship)

### Follow external contribution policies

For an external issue or pull request, follow the receiving project's applicable contribution and AI policies.
Read them before preparing the submission: they may govern permitted assistance, who writes and posts public text, and disclosure.
Respect a project's refusal of particular assistance or submissions; disclosure does not make a prohibited contribution acceptable.
An external disclosure rule does not remove the course's evidence requirements.
[Appendix D's review of contribution policies](/appendices/agent-system-security/#external-contribution-policies) separates private assistance from public authorship, disclosure, and follow-up obligations.

### Protect learning, not only output

Immediate task performance is not the only outcome worth protecting.
Use agents for hints, critique, and verification when the underlying skill must remain yours.
Keep enough direct practice to explain and change the implementation yourself.

## Begin the first project

Read the [Common Contract](00_common_project.md) for the behavior each build must demonstrate, then the [Establish brief](01_establish.md) for implementation A.
It links to the shared procedures as you need them.
The [course environment sheet](https://github.com/bebraw/scalability_book/blob/main/specifications/course_environment.md) defines the supported models, tools, access, budgets, privacy, and fallback for the current course run.
Consult the [assessment rubric](grading.md) for the scoring and essential learning outcomes.
