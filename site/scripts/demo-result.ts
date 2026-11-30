import { requestLearning } from "./learning-actions.ts";
import { pageSource } from "./learning-context.ts";
import { observeLearningDemo } from "./learning-demos.ts";
import { bookSourceLink } from "./learning-diary.ts";

// The reviewed snapshot fits in a TA source excerpt as well as a Markdown note.
function excerpt(text: string, limit: number) {
  return text.length <= limit ? text : text.slice(0, limit) + "…";
}

export function showDemoResult(demoId: string) {
  const demo = document.getElementById(demoId);
  const controls = demo?.querySelector<HTMLElement>(".demo-result");
  if (!demo || !controls) return;
  controls.querySelector("[data-snapshot]")?.remove();
  const result = document.createElement("div");
  result.dataset.snapshot = "";
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  result.append(status);
  controls.append(result);
  let observation: ReturnType<typeof observeLearningDemo>;
  try {
    if (demo.closest("[hidden]") || !demo.getClientRects().length)
      throw new Error("Open the demo to capture its current result.");
    if (demo.hasAttribute("data-demo-result-pending"))
      throw new Error(
        "Complete a run with the current settings, then capture its result.",
      );
    observation = observeLearningDemo(demoId);
  } catch (error) {
    status.textContent =
      error instanceof Error
        ? error.message
        : "The demo result is unavailable.";
    return;
  }
  const settings = observation.controls
    .filter((control) => "value" in control)
    .map((control) => `- ${control.label}: ${control.value}`);
  const report = [
    "Captured " + observation.observedAt,
    "Assumptions\n" + observation.assumptions,
    ...(settings.length
      ? ["Settings\n" + excerpt(settings.join("\n"), 3000)]
      : []),
    "Displayed text\n" + excerpt(observation.visibleText, 7000),
    observation.limitation,
  ].join("\n\n");
  const markdown = [
    "### " + observation.title,
    bookSourceLink(observation.url, demoId),
    report
      .split("\n")
      .map((line) => "    " + line)
      .join("\n"),
  ].join("\n\n");
  const preview = document.createElement("textarea");
  preview.readOnly = true;
  preview.rows = 8;
  preview.setAttribute("aria-label", "Captured demo result");
  preview.value = markdown;
  const copy = document.createElement("button");
  copy.type = "button";
  copy.textContent = "Copy demo result";
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      status.textContent = "Copied. Paste the result into your note.";
    } catch {
      status.textContent =
        "Copy the selected result and paste it into your note.";
      preview.focus();
      preview.select();
    }
  });
  const discuss = document.createElement("button");
  discuss.type = "button";
  discuss.textContent = "Discuss this result";
  discuss.addEventListener("click", () =>
    requestLearning({
      kind: "discuss",
      draft: {
        source: {
          ...pageSource(),
          kind: "demo",
          title: observation.title,
          conceptIds: [...observation.conceptIds],
          anchor: demoId,
          excerpt: report,
        },
        question: "Help me interpret this demo result.",
      },
    }),
  );
  result.append(preview, copy, discuss);
  status.textContent =
    "Result captured. Capture again after changing the demo.";
}
