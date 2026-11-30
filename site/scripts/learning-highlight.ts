import { highlightMarkdown } from "./learning-diary.ts";
import {
  readingSelection,
  type ReadingSelection,
} from "./learning-selection.ts";

/** Only a selection in published reading material can become a diary highlight. */
export function mountHighlightCapture() {
  const prose = document.querySelector(
    "main article.prose, #content article.prose",
  );
  if (!prose) return;
  const bar = document.createElement("div");
  bar.className = "diary-highlight-actions";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Selected book passage");
  bar.hidden = true;
  const copy = document.createElement("button");
  copy.type = "button";
  copy.textContent = "Copy highlight";
  const manualCopy = document.createElement("textarea");
  manualCopy.setAttribute("aria-label", "Highlight with book source");
  manualCopy.readOnly = true;
  manualCopy.hidden = true;
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  bar.append(copy, status, manualCopy);
  document.body.append(bar);
  let selected: ReadingSelection | null = null;
  function update() {
    if (bar.contains(document.activeElement)) return;
    const range = window.getSelection();
    const published = (node: Node | null | undefined) => {
      const element = node instanceof Element ? node : node?.parentElement;
      return (
        element &&
        prose?.contains(element) &&
        !element.closest(
          "button, input, select, textarea, form, [data-demo-anchor], .paragraph-feedback-actions, [data-paragraph-feedback-panel], [data-learning-capture]",
        )
      );
    };
    selected =
      published(range?.anchorNode) && published(range?.focusNode)
        ? readingSelection("diary")
        : null;
    bar.hidden = !selected;
    status.textContent = "";
    manualCopy.hidden = true;
  }
  document.addEventListener("selectionchange", update);
  document.addEventListener("keydown", (event) => {
    if (
      !bar.hidden &&
      event.key === "Tab" &&
      !event.shiftKey &&
      !bar.contains(document.activeElement)
    ) {
      event.preventDefault();
      copy.focus();
    }
    if (!bar.hidden && event.key === "Escape") {
      window.getSelection()?.removeAllRanges();
      bar.hidden = true;
      selected = null;
    }
  });
  // Pointer interaction must not clear the original selection before click.
  bar.addEventListener("mousedown", (event) => {
    if (event.target instanceof HTMLButtonElement) event.preventDefault();
  });
  bar.addEventListener("focusout", () => setTimeout(update, 0));
  let copying = false;
  copy.addEventListener("click", async () => {
    if (!selected || copying) return;
    copying = true;
    const markdown = highlightMarkdown(selected);
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      status.textContent =
        "Copy the selected Markdown below and paste it into your lecture note.";
      manualCopy.value = markdown;
      manualCopy.hidden = false;
      manualCopy.focus();
      manualCopy.select();
      return;
    } finally {
      copying = false;
    }
    manualCopy.hidden = true;
    status.textContent = "Copied. Paste into your lecture note.";
  });
}
