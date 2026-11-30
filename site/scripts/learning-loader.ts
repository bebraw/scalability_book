import { legacyRecovery } from "./learning-diary.ts";
import { diaryAttemptMarker } from "./learning-diary-attempt.ts";
import { mountHighlightCapture } from "./learning-highlight.ts";
import { readingSelection } from "./learning-selection.ts";
import {
  readLearningSession,
  type AssistantSection,
} from "./learning-session.ts";
import type { LearningAction } from "./learning-actions.ts";

declare const __LEARNING_WORKSPACE_URL__: string;
let loaded: Promise<void> | null = null;
async function openAssistant(resume = false, section?: AssistantSection) {
  // Capture before focusing the assistant can alter the selection.
  const selection = resume || section === "peers" ? null : readingSelection();
  if (!(await loadLearning())) return;
  document.dispatchEvent(
    new CustomEvent("book-learning-open", {
      detail: { selection, resume, section },
    }),
  );
}
async function loadLearning() {
  if (!loaded)
    loaded = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = __LEARNING_WORKSPACE_URL__;
      script.onload = () => resolve();
      script.onerror = () => {
        loaded = null;
        reject(new Error("Reload the page to load the learning tools."));
      };
      document.head.append(script);
    });
  try {
    await loaded;
    return true;
  } catch (error) {
    window.alert(
      error instanceof Error ? error.message : "Learning tools could not load.",
    );
    return false;
  }
}
document.addEventListener("book-learning-request", (event) => {
  const action = (event as CustomEvent<LearningAction>).detail;
  void loadLearning().then((ready) => {
    if (ready)
      document.dispatchEvent(
        new CustomEvent("book-learning-action", { detail: action }),
      );
  });
});
mountHighlightCapture();
const assistant = document.querySelector<HTMLButtonElement>(
  '[data-learning-toggle="assistant"]',
);
const search = new URLSearchParams(location.search);
const requestedSection = search.has("inquiry")
  ? "peers"
  : search.get("assistant") === "1"
    ? "agent"
    : undefined;
if (assistant) {
  assistant.hidden = false;
  assistant.closest<HTMLElement>(".learning-launchers")!.hidden = false;
  assistant.addEventListener("click", () => void openAssistant());
  if (!legacyRecovery) {
    if (requestedSection) void openAssistant(false, requestedSection);
    else if (readLearningSession().assistantOpen) void openAssistant(true);
  }
}

for (const demo of document.querySelectorAll<HTMLElement>(
  "[data-demo-anchor]",
)) {
  const button = document.createElement("button");
  button.type = "button";
  const controls = document.createElement("div");
  controls.className = "demo-result";
  controls.dataset.learningCapture = "";
  controls.append(button);
  button.textContent = "Capture demo result";
  button.addEventListener("click", () =>
    document.dispatchEvent(
      new CustomEvent("book-learning-request", {
        detail: { kind: "capture-demo", demoId: demo.id },
      }),
    ),
  );
  demo.append(controls);
}
window.addEventListener("hashchange", () => {
  const url = new URL(location.href);
  if (
    assistant &&
    url.searchParams.get("inquiry") === "1" &&
    url.hash.includes(diaryAttemptMarker)
  )
    void openAssistant(false, "peers");
});
