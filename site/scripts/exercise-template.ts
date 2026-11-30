import { exercises, type Exercise } from "../../shared/exercises.ts";
import { bookSourceLink } from "./learning-diary.ts";

function templateMarkdown(exercise: Exercise, source: string) {
  const answers = exercise.fields.map((field) => {
    if (field.kind === "number") return `- ${field.label}: ____`;
    const choices = field.options!.map((option) => `- [ ] ${option.label}`);
    return [field.label, "", ...choices].join("\n");
  });
  return (
    [
      `### ${exercise.title}`,
      `Exercise version ${exercise.version} · ${source}`,
      exercise.prompt,
      ...answers,
    ].join("\n\n") + "\n"
  );
}

export function mountExerciseTemplate(root: HTMLElement) {
  const exercise = exercises[root.dataset.exercise!];
  const controls = root.querySelector<HTMLElement>(".exercise-template");
  if (!exercise || !controls) return;
  const button = controls.querySelector("button")!;
  const status = controls.querySelector<HTMLElement>('[role="status"]')!;
  const gallery = root.closest(
    ".demo-gallery-item, .demo-gallery-practice-item",
  );
  const chapter = gallery?.querySelector<HTMLAnchorElement>(
    `.demo-gallery-chapter-link a[href$="#${root.id}"]`,
  );
  const source = bookSourceLink(
    chapter?.pathname ?? location.pathname,
    root.id,
  );

  button.addEventListener("click", async () => {
    const markdown = templateMarkdown(exercise, source);
    try {
      await navigator.clipboard.writeText(markdown);
      controls.querySelector("textarea")?.remove();
      status.textContent = "Copied. Paste the template into your note.";
    } catch {
      status.textContent =
        "Copy the selected template and paste it into your note.";
      let fallback = controls.querySelector("textarea");
      if (!fallback) {
        fallback = document.createElement("textarea");
        fallback.setAttribute("aria-label", "Exercise template Markdown");
        fallback.readOnly = true;
        controls.append(fallback);
      }
      fallback.value = markdown;
      fallback.focus();
      fallback.select();
    }
  });
  controls.hidden = false;
}
