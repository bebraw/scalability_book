# ADR-079: Use Lecture Studio for every session

**Status:** Implemented

The request for one editor across lectures extends the [Lecture 1 pilot](ADR-076-render-lecture-one-with-lecture-studio.md).
The repository owns ten Studio Markdown sources for nine sessions, including the two one-slide Zoom guides.
The same pinned renderer produces rehearsal slides, public handouts and offline PDFs.
Numbered student URLs and heading links remain the public contract.

Keeping Marp sources and converting at export time would leave polls, demos and publication overrides outside the editable deck.
Instead, edit repository sources directly and copy reviewed sources and their assets to the teaching vault for live use.
Older vault decks are not build inputs.
The local visual editor is optional; the publishing build does not depend on it.

The [publication workflow](../../../slides/README.md#publish-a-revision) and [slide tests](../../../tests/lecture-slides.test.ts) cover the shared routes, private notes, live-demo fallback and Zoom guidance.
