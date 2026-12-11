import {
  exercises,
  validateExerciseResponse,
  checkExercise,
  type ExerciseResponse,
} from "../../shared/exercises.ts";
import { exerciseDiscussion } from "../../shared/exercise-discussion.ts";
import { requestLearning } from "./learning-actions.ts";
import { pageSource } from "./learning-context.ts";
import { mountExerciseTemplate } from "./exercise-template.ts";

const roots = [...document.querySelectorAll<HTMLElement>("[data-exercise]")];
initializeExerciseTabs();
for (const root of roots) {
  mountExerciseTemplate(root);
  mount(root);
}

function mount(root: HTMLElement) {
  const id = root.dataset.exercise!;
  const work = root.querySelector<HTMLElement>(".exercise-work")!;
  const inputs = [
    ...root.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
      "[data-field]",
    ),
  ];
  const check = root.querySelector<HTMLButtonElement>("[data-check]")!;
  const result = root.querySelector<HTMLElement>("[data-result]")!;
  const discuss = root.querySelector<HTMLButtonElement>("[data-discuss]")!;
  const preview = root.querySelector<HTMLDetailsElement>(
    "[data-assistant-preview]",
  )!;
  let checked: ExerciseResponse | null = null;
  work.hidden = false;
  for (const input of inputs) {
    input.addEventListener("input", () => {
      if (checked) result.textContent = "Answers changed. Check them again.";
      checked = null;
      discuss.disabled = true;
      preview.hidden = true;
      preview.querySelector("pre")!.textContent = "";
      for (const feedback of root.querySelectorAll<HTMLElement>(
        "[data-feedback]",
      ))
        feedback.hidden = true;
      root.dispatchEvent(
        new CustomEvent("exercise-checked", { detail: false }),
      );
    });
  }
  check.addEventListener("click", () => {
    const answers = Object.fromEntries(
      inputs.map((input) => [input.dataset.field!, input.value]),
    );
    checked = validateExerciseResponse(id, answers);
    if (!checked) {
      result.textContent = "Complete every field before checking your answer.";
      return;
    }
    const evaluation = checkExercise(id, checked);
    result.textContent = evaluation.correct
      ? "Correct — all parts passed. Exercise complete."
      : "Not yet — review the feedback and try again.";
    for (const field of evaluation.fields) {
      const feedback = root.querySelector<HTMLElement>(
        `[data-feedback="${field.id}"]`,
      )!;
      feedback.hidden = false;
      feedback.textContent =
        (field.correct ? "Correct. " : "Not quite. ") + field.explanation;
    }
    root.dispatchEvent(
      new CustomEvent("exercise-checked", { detail: evaluation.correct }),
    );
    discuss.disabled = false;
    preview.hidden = false;
    preview.querySelector("pre")!.textContent = exerciseDiscussion(id, checked);
  });
  discuss.addEventListener("click", () => {
    if (!checked) return;
    requestLearning({
      kind: "discuss",
      draft: {
        source: {
          ...pageSource(),
          anchor: root.id,
          excerpt: exercises[id]!.prompt,
        },
        question: exerciseDiscussion(id, checked),
      },
    });
  });
}

// Move existing nodes rather than remounting demos or answer controls.
function initializeExerciseTabs() {
  for (const root of roots) {
    const exerciseId = root.dataset.exercise!;
    const pair = exercises[exerciseId]?.demo;
    if (!pair) continue;
    const { id: demoId, label } = pair;
    const exercise = document.getElementById("exercise-" + exerciseId);
    const demo = document.getElementById(demoId!);
    if (!exercise || !demo || exercise.parentElement !== demo.parentElement)
      continue;
    const galleryGroup = exercise.parentElement?.closest<HTMLElement>(
      "[data-exercise-tabs]",
    );
    const group = galleryGroup ?? document.createElement("div");
    const list =
      group.querySelector<HTMLElement>(".exercise-tab-list") ??
      document.createElement("div");
    if (!galleryGroup) {
      group.className = "exercise-tabs";
      group.dataset.exerciseTabs = exerciseId;
      const first =
        exercise.compareDocumentPosition(demo) &
        Node.DOCUMENT_POSITION_FOLLOWING
          ? exercise
          : demo;
      first.before(group);
      list.className = "exercise-tab-list";
      group.append(list);
    }
    list.setAttribute("role", "tablist");
    list.setAttribute("aria-label", label + " exploration and practice");
    const links = Array.from(list.querySelectorAll("a"));
    const buttons: HTMLAnchorElement[] = [];
    const panels: HTMLElement[] = [];
    for (const [index, content] of [demo, exercise].entries()) {
      const button = links[index] ?? document.createElement("a");
      button.href = `#${content.id}`;
      button.id = `${exerciseId}-tab-${index}`;
      button.setAttribute("role", "tab");
      button.textContent = index === 0 ? "Explore" : "Practice";
      const panel = document.createElement("div");
      panel.id = `${exerciseId}-panel-${index}`;
      panel.className = "exercise-tab-panel";
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", button.id);
      panel.tabIndex = 0;
      button.setAttribute("aria-controls", panel.id);
      panel.append(content);
      buttons.push(button);
      panels.push(panel);
      if (!button.parentElement) list.append(button);
      group.append(panel);
    }
    function select(index: number, focus = false) {
      buttons.forEach((button, i) => {
        button.setAttribute("aria-selected", String(i === index));
        button.tabIndex = i === index ? 0 : -1;
        panels[i]!.hidden = i !== index;
      });
      if (focus) buttons[index]!.focus();
    }
    function followHash(scroll: boolean) {
      let id: string;
      try {
        id = decodeURIComponent(location.hash.slice(1));
      } catch {
        return;
      }
      const target = document.getElementById(id);
      const index = panels.findIndex(
        (panel) => target && panel.contains(target),
      );
      if (index < 0) return;
      select(index);
      if (scroll)
        requestAnimationFrame(() => target!.scrollIntoView({ block: "start" }));
    }
    buttons.forEach((button, index) => {
      button.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        select(index);
        history.pushState(
          null,
          "",
          "#" + (index === 0 ? demo.id : exercise.id),
        );
      });
      button.addEventListener("keydown", (event) => {
        if (event.key === " ") {
          event.preventDefault();
          button.click();
          return;
        }
        let next: number;
        if (event.key === "ArrowRight" || event.key === "ArrowLeft")
          next = 1 - index;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = 1;
        else return;
        event.preventDefault();
        select(next, true);
        history.replaceState(
          null,
          "",
          "#" + (next === 0 ? demo.id : exercise.id),
        );
      });
    });
    exercise.addEventListener("exercise-checked", (event) => {
      buttons[1]!.textContent = (event as CustomEvent<boolean>).detail
        ? "Practice · Complete"
        : "Practice";
    });
    select(0);
    followHash(true);
    window.addEventListener("hashchange", () => followHash(true));
    window.addEventListener("popstate", () => followHash(true));
  }
}
