import type { AssistantHandoff } from "../../shared/learning-workspace.ts";
import type { AssistantView } from "./learning-session.ts";

export type LearningAction =
  | { kind: "navigate"; view: AssistantView }
  | { kind: "capture-demo"; demoId: string }
  | { kind: "discuss"; draft: AssistantHandoff };

/** Loading or preparing a draft never sends a model message or saves a note. */
export function requestLearning(action: LearningAction) {
  document.dispatchEvent(
    new CustomEvent("book-learning-request", { detail: action }),
  );
}
