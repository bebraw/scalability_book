# Lecture 1A: Course welcome and project launch

## Presentation

```yaml
version: 1
title: "Lecture 1A: Course welcome and project launch"
start: l01-orientation
theme:
  background: "#f8f6f0"
  text: "#17201d"
  muted: "#53635d"
  accent: "#134e4a"
  headingFont: Literata, Georgia, serif
  bodyFont: system-ui, sans-serif
  codeFont: ui-monospace, Menlo, monospace
  headerRule: false
  footerRule: false
pdf:
  fonts:
    - family: Literata
      source: ./assets/literata-latin.woff2
```

## Slide: Designing and Building Scalable Web Applications

```yaml
id: l01-orientation
type: title
layout: image-only
chapter: Course welcome
source: Course plan
next: l01-staff
```

![Your team will build the same tracker three times. Which version would you choose, and why?](./assets/lecture-01-cover.svg)

<!-- speaker-notes -->

Minutes 0–10 cover the welcome, introductions and a brief tour.
Turn Live on and show the audience link or QR code.
Point out Ask a question now so students can submit in writing throughout this presentation.
Save minutes 45–55 for their questions.

Sources: course_plan.md; specifications/00_introduction.md

## Slide: Meet the people teaching the course

```yaml
id: l01-staff
type: material
layout: split-title
chapter: Course welcome
source: CS-E4770 in MyCourses
next: l01-concept-07
```

**Juho Vepsäläinen** · course instructor

**Teaching assistants** · introductions and how to reach us

For spring 2027, sign in with your Aalto account to find staff contacts, group sign-up and assignments. [CS-E4770 in MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783)
After class, follow the [diary setup guide](https://scalableweb.dev/diary/).

<!-- speaker-notes -->

Introduce yourself and invite each TA to give their name and one example of something they can help with.
Show this run’s Moodle links and contact route, the numbered groups in MyCourses and a sample diary.
Point out the linked setup guide for after class.

Sources: site.config.jsonc; specifications/course_environment.md#publish-the-course-workflow

## Slide: Why build the same tracker three times?

```yaml
id: l01-concept-07
type: material
layout: split-title
chapter: Course welcome
source: Three-project brief
next: l01-learning-outcomes
```

Use the course project starter to report your work.
Choose your stack and build the Work Activity Tracker afresh in each phase.

| Establish              | Challenge              | Compare        |
| ---------------------- | ---------------------- | -------------- |
| One agent, large model | One agent, small model | An agent fleet |

Present Compare live on Zoom with the TAs on **Monday 22 March, 10:15–12:00 Helsinki time**.
[Three-project brief](https://scalableweb.dev/project/)

<!-- speaker-notes -->

Minutes 10–18.
Trace the same tracker action through three fresh implementations.
Establish uses the approved large model with one coding agent at a time, Challenge the approved small model, and Compare a fleet with declared assignments.
Refer to this run’s environment sheet for specific models and tools.

Sources: specifications/00_introduction.md#three-projects-one-application; specifications/00_common_project.md

## Slide: What will you be able to do?

```yaml
id: l01-learning-outcomes
type: material
layout: split-title
chapter: Course welcome
source: Course learning outcomes
next: l01-assessment
```

**Establish.** Build a baseline.
Run a repeatable test with more requests or more data.
Does the tracker still meet your goal?

**Challenge.** Run the same workload on your tracker and another team’s tracker.
Which design choices might explain the results?

**Compare.** Use a scalability law and evidence from all three builds to choose a change.
Deploy it and measure again.

<!-- speaker-notes -->

Return to the opening question: which tracker would you choose, under what pressure, and what evidence would change your mind?
Establish introduces dimensions of scalability (LO1) and starts the practical work of building and deploying (LO6).
In Challenge, teams compare their own A and B.
They can also explore a peer’s build in Lecture 6.
Trace the same request through both implementations (LO5) and check a possible design explanation against the code and measurements (LO3).
In Compare, students use a law such as Little’s Law (LO4) to inform an architectural response (LO2), then check the result after deployment (LO6).
These outcomes recur across the phases.

Sources: course_plan.md#learning-outcome-alignment

## Slide: Your grade out of 120 points

```yaml
id: l01-assessment
type: material
layout: split-title
chapter: Course welcome
source: Grading rubric
next: l01-grade-scale
```

![Of 120 points, three group projects contribute 90 and participation and diary 30.](./assets/lecture-01-points.svg)

Each project is worth 30 points.
The usual pass threshold is 60 points.

<!-- speaker-notes -->

Minutes 18–32 cover points, grades and individual assessment.
Introduce the two components before explaining the two minimums.

## Slide: How do points become a grade?

```yaml
id: l01-grade-scale
type: material
layout: split-title
chapter: Course welcome
source: Grading rubric
next: l01-self-and-peer
```

Earn at least **10/30 on each project** and a [diary writing point](https://scalableweb.dev/project/learning-diary/) for **any 7 of 10 lectures**.
We strongly recommend Lectures 1 and 10 and both reflections.
Each is optional.

Once you meet both minimums, use your percentage of available points:

**1** at 50% · **2** at 60% · **3** at 70% · **4** at 80% · **5** at 90%\
[Grading rubric](https://scalableweb.dev/project/grading/)

<!-- speaker-notes -->

Minutes 18–32 cover points, grades and individual assessment.
The three projects supply 90 points and lecture participation and diaries 30. Show how 70% earns grade 3 when the student has at least 10/30 on every project and has earned a writing point for each of at least seven distinct lectures.
A concrete idea or a connection to evidence in an entry can count with partial credit.
Attendance alone supplies no diary entry.
Final assessment is required for confirmation and carries no points.

Sources: specifications/grading.md#passing-and-final-grade; specifications/grading.md#mandatory-individual-work

## Slide: How does self- and peer-assessment work?

```yaml
id: l01-self-and-peer
type: material
layout: split-title
chapter: Course welcome
source: Grading rubric
next: l01-formation
```

**Your work.** Propose a grade from 1 to 5.
Which result changed your thinking?
Which decision or check did you influence?
What would you do differently?

**Your team.** Rate yourself and each teammate in five categories.
Give one contribution and one improvement.

Submit privately once after Lecture 10 to confirm your grade.
Within two points of a boundary between passing grades, the instructor reviews the evidence and may choose either adjacent grade.

[Deliverables and deadlines](https://scalableweb.dev/project/deadlines/) · [Weekly reading guide](https://scalableweb.dev/project/deadlines/#weekly-reading-guide)

<!-- speaker-notes -->

Give one example: a teammate reproduced a duplicate completion, linked the failing check and reviewed the fix.
Show the first reading and activity.
Suggest 45–60 minutes per lecture at their own pace, with no extra submission.
Explain how to describe that contribution in the private portfolio, including what happened.
Students supply evidence and feedback, and the instructor assigns the individual result.

Sources: specifications/grading.md#final-self-and-peer-assessment

## Slide: Find your project group

```yaml
id: l01-formation
type: material
layout: split-title
chapter: Course welcome
source: Spring 2027 course plan
next: l01-midpoint-questions
```

If you’ve already joined a group, arrange a first build session with your teammates.

Joining as a pair or trio?
Each of you chooses the same numbered group in MyCourses.
Looking for teammates?
Join a group with an open place or ask the teaching staff privately to match you.

[Open CS-E4770 in MyCourses](https://mycourses.aalto.fi/course/view.php?id=50783)

<!-- speaker-notes -->

Minutes 32–45.
Show the numbered groups in MyCourses and explain how to ask the teaching staff privately for help finding teammates.

Sources: docs/spring-2027-course-plan.md#forming-project-groups

## Slide: Questions?

```yaml
id: l01-midpoint-questions
type: question
layout: split-title
chapter: Course welcome
source: Lecture 1 teaching plan
publication:
  body: |
    During class, use **Ask a question** on the Lecture Studio audience page.
    After class, bring any remaining question to the teaching staff in MyCourses.
```

Open **Ask a question** in Lecture Studio and send your question in writing.
We’ll go through the queue together.

<!-- speaker-notes -->

Minutes 45–55.
Take general questions from the room on anything so far.
In Responses, select Questions to read the private queue.
Choose Discuss for a question you want to project, or read it aloud.
Copy questions you want to retain into the dated private instructor follow-up note before choosing Done.
Before loading the chapter deck, copy remaining questions you plan to follow up.
Starting a new lecture clears this queue.
Show the audience link after starting the chapter.

Sources: lecture_plan.md
