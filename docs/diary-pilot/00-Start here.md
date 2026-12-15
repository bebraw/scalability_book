# My learning diary

Obsidian calls this **Course diary** folder a _vault_.
Each lecture note is a text file you can edit. [First-time setup with screenshots](https://scalableweb.dev/diary/#start-with-the-first-lecture)

On desktop, choosing **Trust author and enable plugins** when opening this course starter enables the **Course diary** commands.

After the first lecture, open [Lecture 1 - Scalability](01%20-%20Establish/Lecture%201%20-%20Scalability.md) and write your own response to the cache question on a new line below the prompt.
Obsidian saves as you type.
Next time, expand **01 - Establish** in the file list and open **Lecture 1 - Scalability** to find your prediction again.
Paste a screenshot or drop a recording into the lecture note beside the observation it supports.
Obsidian keeps the file in that phase’s **Attachments** folder and creates the folder on first use.

Start with something you noticed, questioned or tried.
If the page feels blank, use the lecture question or replace the bracketed words in a sentence starter with your own.
A few sentences in your own words, or a reference to an audio or video entry, can capture the idea.

| Phase                                                   | Lecture notes                                                                                                                                                                                                                                                                              | Project                           |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| [Establish](01%20-%20Establish/Establish%20Overview.md) | [1 · Scalability](01%20-%20Establish/Lecture%201%20-%20Scalability.md) · [2 · Agent-supported development](01%20-%20Establish/Lecture%202%20-%20Agent-supported%20development.md) · [3 · Measurement and evidence](01%20-%20Establish/Lecture%203%20-%20Measurement%20and%20evidence.md)   | Build and measure A               |
| [Challenge](02%20-%20Challenge/Challenge%20Overview.md) | [4 · Web architecture](02%20-%20Challenge/Lecture%204%20-%20Web%20architecture.md) · [5 · Development friction](02%20-%20Challenge/Lecture%205%20-%20Development%20friction.md) · [6 · Assumptions under pressure](02%20-%20Challenge/Lecture%206%20-%20Assumptions%20under%20pressure.md) | Build B and examine an assumption |
| [Compare](03%20-%20Compare/Compare%20Overview.md)       | [7 · Agent fleets](03%20-%20Compare/Lecture%207%20-%20Agent%20fleets.md) · [8 · Scaling responses](03%20-%20Compare/Lecture%208%20-%20Scaling%20responses.md) · [9 · Engineering judgment](03%20-%20Compare/Lecture%209%20-%20Engineering%20judgment.md)                                   | Build C and defend a decision     |

## Before and after class

For lectures 4 and 7, open **Zoom session guide** in your lecture note.
Bring evidence from your team’s project to present and discuss with other teams and a teaching assistant in your breakout room.
For other lectures, open **Lecture slides (draft)** and jot down one question you want to bring.
After class, add an observation from a demonstration, a team presentation or your project that helped you answer a question.
Each note also links to an optional self-study activity. [Lecture slides and session guides](https://scalableweb.dev/slides/)

## Keep an optional exercise

Choose **Copy exercise template** on the question in the book and paste it into the lecture note.
For a longer answer, create a note in the same phase folder and link to it from the lecture note.
With the new note open, choose **Templates: Insert template** in the command palette, select **Exercise note** and paste the question under **My working**.
Open [My exercise notes](My%20exercise%20notes.base) to find it again by its name, folder or finding. [Exercise note walkthrough](https://scalableweb.dev/diary/#try-a-chapter-exercise-in-your-diary)

## An example diary entry

> I expect a second worker to drain our queue faster.
> I’ll time how long one worker and then two take to finish the same 600 jobs.
>
> One worker took 61 seconds and two took 60. The trace showed both workers waiting for a database connection.
> Before trying a third worker, I’d measure how much time each job spent waiting for a connection.

## Open readings inside Obsidian

On desktop, you can read the book beside your notes with the built-in Web viewer.
It works in Restricted Mode.

1. Open **Settings → Core plugins** and turn on **Web viewer**.
2. In the Settings sidebar, choose **Web viewer** and turn on **Open external links**.
3. Open [Lecture 1 - Scalability](01%20-%20Establish/Lecture%201%20-%20Scalability.md).
   Right-click the note’s tab and choose **Split right** to keep your diary visible on the left.
4. In the right pane, follow **Reading** in the lecture note.
   The chapter should open beside your note. [Obsidian Web viewer](https://obsidian.md/help/plugins/web-viewer)

## Keep a passage

Select a sentence in the book and choose **Copy highlight**.
Click where you want it in your open lecture note and paste.
The quote includes a link back to the passage.
Below the quote, add what made you pause. [Course diary guide](https://scalableweb.dev/diary/)

When a result or someone’s feedback changes your thinking, return to the original entry.
Add the date and what you would say now.
Keeping the earlier prediction gives you something concrete to compare.

At the end of a phase, [prepare your private portfolio](04-Portfolio.md) from passages you choose.
For spring 2027 at Aalto, open the current phase in CS-E4770 and submit your selections through its individual portfolio assignment. [Deliverables and deadlines](https://scalableweb.dev/project/deadlines/) · [Spring 2027 MyCourses workspace](https://mycourses.aalto.fi/course/view.php?id=50783)
The current rubric calls for entries from at least seven of the nine lectures.
If your run uses an earlier rubric, follow the edition supplied by your instructor.
Keep this folder outside the group's project repository.
For shared specifications, decisions and test results, open your team's project repository as a second vault. [Group work in Obsidian](https://scalableweb.dev/diary/#work-with-your-project-group-in-obsidian)
The course accepts written, audio and video diaries. [Diary and participation criteria](https://scalableweb.dev/project/grading/#participation-and-learning-diary-3-points-per-lecture)

## Ask the course TA

For spring 2027 at Aalto, use the staff contact in MyCourses for questions about your coursework.
You can share an observation or question in the forum your instructor announces there.

To try the optional desktop assistant with a public book example, select the passage you want to discuss.
With the course plugin, right-click the selection, choose **Discuss with the course TA** and review your question.
For example, “What observation would challenge my explanation?”
Choose **Use OpenAI in Obsidian** if you have an OpenAI API key.
API usage is billed separately from ChatGPT.
For Codex with ChatGPT access, another provider or a local model, choose **Use a standalone companion**.
In the book, paste the reviewed excerpt and choose **Send message** when you are ready. [TA setup](https://scalableweb.dev/diary/#discuss-a-question-with-the-ta)

Back in your diary, add what you now think or what you still want to check.
If you keep wording from the assistant, identify it as such.

If your course uses the book’s peer discussion, select your saved initial thinking and choose **Use as my initial thinking** from the right-click menu.
Review the book passage before opening the class discussion.
You can write a separate question or reply for your group once you are there.
