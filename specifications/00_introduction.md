# Course Project Introduction

## Three projects, one application

You’ll build the same Work Activity Tracker from scratch three times.
How does each version handle more work?
What makes it easier or harder for your group to change the application?

1. [**Establish**](01_establish.md) — Build A with one agent using an approved large model.
   Measure how the application behaves under load.
2. [**Challenge**](02_challenge.md) — Build B with one agent using an approved small model.
   Test an architectural assumption and identify what slowed development.
3. [**Compare**](03_compare.md) — Build C with a fleet of agents.
   Declare which approved model each agent uses and compare the three applications and development workflows.

You’ll know more about the tracker each time you build it.
If B takes half as long as A, for example, how much of that difference might come from solving a familiar problem?

## Working with your group

::label[shared-work-and-individual-assessment]

Groups normally have three members.
With instructor approval, a group can have up to four.
If you already have teammates, sign up for the same group.
A pair can leave one place open.
If you need a group, ask the instructor privately to place you.

Check the group list and report any errors before staff confirm it.
Stay in the same group and use the same group number throughout all three phases.
If a teammate withdraws, the remaining members continue as a smaller group.
Contact the instructor privately if you join late, need individual support or plan to withdraw.

Agree on when to meet and how to stay in touch.
**Meet with your assigned teaching assistant (TA) once per phase** to discuss what you’ve tried, where you’re stuck and what to do next.

::label[guidelines-for-course-work]

Rotate the [operator, challenger and validator roles](project_procedures.md#working-as-a-three-person-team).

::label[protect-learning-not-only-output]

Use agents for hints, critique and checks.
Practise explaining and changing the code yourself.

## Your learning diary

::label[personal-notes-and-learning-diaries]

Keep your diary private and outside the group repository.
The [Obsidian starter](/diary/) includes a question for each lecture.
You can also use another Markdown editor.

**Submit diary entries as text only.** A few sentences in your own words can be enough.
Describe one idea, failure or trade-off from the lecture and connect it to project evidence, an earlier assumption or a decision you would revisit.

Label each entry by lecture.
Include entries for **at least seven of the nine lectures** across your three portfolios.
See the [learning-diary criteria](grading.md#participation-and-learning-diary-3-points-per-lecture) and the [diary guide](/diary/#prepare-material-for-your-portfolio).

## Submissions and assessment

::label[groups-submissions-and-access]

### Submit each phase in stages

One teammate submits the group’s work.
Everyone in the group must understand and approve it.
Each student submits a separate private portfolio.

1. **Freeze.** Submit your implementation, setup instructions, runnable checks and initial evidence.
2. **Review.** Run [another group’s frozen build](project_procedures.md#review-another-team-s-application).
   Choose one of your own architecture decision records (ADRs), compare approaches and share your review with the authors.
3. **Complete.** Add your results, the review you received and your response to the same evidence index. Keep the original revision intact.
4. **Reflect.** Submit your selected diary entries and confidential self- and peer-assessment in your private portfolio.

### What should we record?

::label[keep-one-evidence-bundle]

Chapter activities build toward [one evidence bundle per phase](project_procedures.md#submit-one-evidence-bundle-per-phase).
You can use the same evidence for several activities without submitting it again.

::label[record-assistance-and-acceptance-evidence]

Keep your specifications and ADRs up to date.
In your AI-use log, record the assistance you used, corrections you made and checks that led you to accept the result.
Include a short [authorship note](project_procedures.md#authorship) in both the group’s evidence index and your private portfolio.

::label[follow-external-contribution-policies]

For external issues and pull requests, check the project’s contribution and AI policies before you write or submit anything. [The contribution-policy guide](/appendices/agent-system-security/#external-contribution-policies) explains what to check.

### Browse other groups’ submissions

Assigned reviewers get access after the implementation deadline.
Once the review period ends, the class can explore the submitted projects.
Try changes in your own copy.
Acknowledge ideas you adopt and follow the [rules on reuse](project_procedures.md#start-each-implementation-fresh).
Keep personal information, credentials and individual assessments out of shared work.

### How are points shared?

Everyone in your group receives the same project score.
Your individual scores and feedback are private.

| Work                                              | Score      | Maximum per student |
| ------------------------------------------------- | ---------- | ------------------: |
| Three projects                                    | Group      |           90 points |
| Participation and diary entries for nine lectures | Individual |           27 points |
| Three self- and peer-assessments                  | Individual |           36 points |

The required work can earn grade 5. See the [assessment rubric](grading.md) for passing requirements and grade thresholds.

## Getting started

::label[begin-the-first-project]

1. Sign up for a group or ask staff to place you.
2. Create your group repository from the [required project starter (ZIP)](/downloads/project/project-starter.zip).
   You can replace the supplied application stack.
3. Read the [common contract](00_common_project.md) and the [Establish brief](01_establish.md).
4. Check the [course environment sheet](https://github.com/bebraw/scalability_book/blob/main/specifications/course_environment.md) for models, tools and budgets.
   Set up your development environment and private diary.
5. Arrange your first meeting with your TA.
