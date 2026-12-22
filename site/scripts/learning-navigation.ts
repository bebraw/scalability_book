import type { AssistantView } from "./learning-session.ts";

export function syncLearningLaunchers(panel: HTMLDialogElement) {
  const button = document.querySelector<HTMLButtonElement>(
    '[data-learning-toggle="assistant"]',
  );
  button?.setAttribute("aria-expanded", String(!panel.hidden));
  button?.setAttribute("aria-controls", panel.id);
  const label = document.getElementById("study-assistant-label");
  if (label)
    label.textContent = panel.hidden
      ? "Ask the teaching assistant"
      : "Close the teaching assistant";
}

/** Experience navigation owns presentation only, independently of providers/stores. */
export function mountLearningNavigation(
  panel: HTMLDialogElement,
  view: AssistantView,
  navigate: (view: AssistantView) => void,
) {
  const tabs = panel.querySelector<HTMLElement>(".learning-tabs")!;
  tabs.replaceChildren();
  const primary = document.createElement("div");
  primary.className = "learning-tab-primary";
  for (const [id, label] of [
    ["agent", "Discuss"],
    ["peers", "Peer discussion"],
    ["connect", "Connect"],
  ] as const) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-current", String(view === id));
    button.addEventListener("click", () => navigate(id));
    primary.append(button);
  }
  tabs.append(primary);
}
