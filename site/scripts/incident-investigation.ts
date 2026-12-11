import { requestLearning } from "./learning-actions.ts";
import { pageSource, textOf } from "./learning-context.ts";

const stages = [
  {
    label: "Your hypothesis or starting question",
    action: "Discuss a hypothesis",
    prompt:
      "Help me brainstorm two plausible explanations, then ask what observation could distinguish them.",
  },
  {
    label: "What would you inspect next?",
    action: "Discuss the next check",
    prompt:
      "Challenge my proposed check. Ask what different results would mean for the competing explanations.",
  },
  {
    label: "Your proposed recovery action",
    action: "Discuss the recovery plan",
    prompt:
      "Help me test a recovery decision. Ask what it might make worse and which signal would justify continuing or reversing it.",
  },
  {
    label: "How did your plan differ?",
    action: "Discuss the debrief",
    prompt:
      "Help me compare my reasoning with the operator’s account. Ask which observation would have changed my decision at the time.",
  },
];

const activity = document
  .getElementById("investigate-an-incident")
  ?.closest("details");
for (const incident of activity?.querySelectorAll<HTMLDetailsElement>(
  ":scope > details",
) ?? []) {
  const name = textOf(incident.querySelector("summary")!);
  const evidence: string[] = [];
  let reveal: HTMLDetailsElement | null = incident;
  for (const stage of stages) {
    const observation: HTMLElement | null =
      reveal?.querySelector(":scope > p") ?? null;
    if (!observation) break;
    evidence.push(textOf(observation));
    addDiscussion(observation, name, evidence.join("\n\n"), stage);
    reveal = reveal?.querySelector(":scope > details") ?? null;
  }
}

function addDiscussion(
  observation: HTMLElement,
  name: string,
  evidence: string,
  stage: (typeof stages)[number],
) {
  const panel = document.createElement("div");
  panel.className = "incident-discussion";
  panel.dataset.learningCapture = "";
  panel.innerHTML = `<label><strong></strong><textarea rows="2" maxlength="1600" placeholder="Write an idea or leave blank for help getting started."></textarea></label>
    <button type="button"></button>
    <details><summary>Preview assistant message</summary><pre></pre></details>`;
  panel.querySelector("strong")!.textContent = stage.label;
  const input = panel.querySelector("textarea")!;
  const discuss = panel.querySelector("button")!;
  discuss.textContent = stage.action;
  const preview = panel.querySelector("pre")!;
  function question() {
    return [
      `Investigating ${name}. ${stage.prompt}`,
      "Use only the evidence below. Don’t supply later events from memory, invent observations, or grade my response. Ask one question and wait.",
      `Case so far:\n${evidence}`,
      `My thinking: ${input.value.trim() || "I’d like help getting started."}`,
    ].join("\n\n");
  }
  function updatePreview() {
    preview.textContent = question();
  }
  updatePreview();
  input.addEventListener("input", updatePreview);
  discuss.addEventListener("click", () =>
    requestLearning({
      kind: "discuss",
      draft: {
        source: pageSource({
          anchor: observation.id,
          text: textOf(observation),
        }),
        question: question(),
      },
    }),
  );
  observation.after(panel);
}
