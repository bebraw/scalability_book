# Lecture 4 · Establish presentations and web architecture

[Challenge overview](Challenge%20Overview.md)

Before the Zoom session, choose a working path in implementation A and one result that surprised your team.
In your breakout room, show the path and its evidence.
A teaching assistant will facilitate as teams present and discuss each other's findings. [Zoom session guide](https://scalableweb.dev/slides/lecture-4/)

During the closing introduction to Challenge, look for the measurements you’ll repeat on B, the fresh build with one small-model agent. [Challenge brief](https://scalableweb.dev/project/challenge/)

Which observation in an A presentation would you carry into an architectural choice for B?
What might work differently in your project? [Reading](https://scalableweb.dev/chapters/architecture/)

**An architectural choice for B.** In the presentation, [component] owned [state or decision].
In B I would give that responsibility to [component] because [constraint in our project].

## Optional exercise · Can a teammate reopen this view?

In your tracker, start with test events of at least two types.
Filter the activity feed to work-item creation and copy the address from the browser.
Predict which events a teammate will see when they open it.

Open the link in a fresh browser session with the same workspace access.
Keep the data fixed for this first check.
Record the selected filter and the visible event IDs in both sessions.
If the filter travels with the link, create one more test item and reopen the same address.
Does the link promise the same selection or the same rows? [How a filtered link behaves](https://scalableweb.dev/chapters/architecture/#what-does-a-feed-link-reproduce)

Record your own evidence, observation and result.
One possible entry follows.

- **Evidence.** I saved the copied address (`/events`) and a screenshot of each view.
- **Observation.** My filtered feed showed creation event 41. Opening the link in the fresh session showed creation event 41 and completion event 42.
- **Result.** I could share the feed but not my filter.
  If teammates need to share a selection, I would include the event type in the URL and repeat the check.

[Optional discussion · When two teams say “closed”](https://scalableweb.dev/chapters/architecture/#when-two-teams-say-closed)

[Optional self-study](https://scalableweb.dev/learn/pilot/architecture/)
