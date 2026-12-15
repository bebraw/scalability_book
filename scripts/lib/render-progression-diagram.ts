export type ProgressionStage = {
  build: string;
  phase: string;
  setup: readonly [string, string];
};

export type ProgressionDiagram = {
  carryForward: string;
  description: string;
  id: string;
  outcome: {
    detail: string;
    title: string;
  };
  reset: readonly [string, string];
  shared: {
    detail: string;
    title: string;
  };
  stages: readonly ProgressionStage[];
  title: string;
};

const stageWidth = 212;
const stageHeight = 184;
const stageGap = 14;
const left = 6;
const stageTop = 140;

export const courseProgressionDiagram: ProgressionDiagram = {
  id: "course-progression",
  title: "One application, three development systems",
  description:
    "A shared Work Activity Tracker specification feeds three fresh implementations. Domain knowledge, evidence, and development skill accumulate from Establish through Challenge and Compare, while application code and implementation-specific tests do not carry between builds. Establish uses a large model, Challenge a small model, and Compare a declared fleet of small models, large models, or a mixture. The three results are compared at the end.",
  shared: {
    title: "One Work Activity Tracker specification",
    detail: "Acceptance material · pressures · reporting categories",
  },
  stages: [
    {
      phase: "Establish",
      build: "Implementation A",
      setup: ["Large model", "Single-agent workflow"],
    },
    {
      phase: "Challenge",
      build: "Implementation B",
      setup: ["Small model", "Single-agent workflow"],
    },
    {
      phase: "Compare",
      build: "Implementation C",
      setup: ["Declared agent fleet", "Small, large, or mixed"],
    },
  ],
  outcome: {
    title: "Compare three builds and development systems",
    detail: "Reflect on evidence, trade-offs, and fit",
  },
  carryForward: "Domain knowledge · evidence · development skill",
  reset: [
    "Start each phase with a fresh implementation.",
    "Application code and implementation-specific tests do not carry forward.",
  ],
};

export function renderProgressionDiagram(diagram: ProgressionDiagram): string {
  if (diagram.stages.length < 2) {
    throw new Error("A progression diagram requires at least two stages");
  }

  const sharedWidth =
    diagram.stages.length * stageWidth + (diagram.stages.length - 1) * stageGap;
  const width = sharedWidth + left * 2;
  const height = 600;
  const stageCenters = diagram.stages.map(
    (_stage, index) => left + index * (stageWidth + stageGap) + stageWidth / 2,
  );
  const railY = 371;
  const titleId = `${diagram.id}-title`;
  const descriptionId = `${diagram.id}-description`;
  const arrowId = `${diagram.id}-arrow`;
  const sharedArrowId = `${diagram.id}-shared-arrow`;

  return `<svg
  class="book-diagram progression-diagram"
  data-book-diagram="${escapeXml(diagram.id)}"
  data-progression-diagram="${escapeXml(diagram.id)}"
  viewBox="0 0 ${width} ${height}"
  role="img"
  aria-labelledby="${titleId} ${descriptionId}"
  preserveAspectRatio="xMidYMid meet"
>
  <title id="${titleId}">${escapeXml(diagram.title)}</title>
  <desc id="${descriptionId}">${escapeXml(diagram.description)}</desc>
  <defs>
    <marker id="${arrowId}" class="progression-arrow-marker" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M 0 0 L 8 4 L 0 8 z"></path>
    </marker>
    <marker id="${sharedArrowId}" class="progression-shared-arrow-marker" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M 0 0 L 8 4 L 0 8 z"></path>
    </marker>
  </defs>

  <g class="progression-shared" data-progression-container="shared">
    <rect x="${left}" y="6" width="${sharedWidth}" height="100" rx="12"></rect>
    <text class="progression-kicker" x="${left + 22}" y="32">SHARED ACROSS EVERY BUILD</text>
    <text class="progression-shared-title" x="${left + 22}" y="63">${escapeXml(diagram.shared.title)}</text>
    <text class="progression-detail" x="${left + 22}" y="88">${escapeXml(diagram.shared.detail)}</text>
  </g>

  <g class="progression-shared-links" aria-hidden="true">
    ${stageCenters
      .map(
        (center) =>
          `<path d="M ${center} 106 V ${stageTop - 5}" marker-end="url(#${sharedArrowId})"></path>`,
      )
      .join("\n    ")}
  </g>

  <g class="progression-stages">
    ${diagram.stages.map((stage, index) => renderStage(stage, index)).join("\n    ")}
  </g>

  <g class="progression-learning" data-progression-container="carry-forward" aria-hidden="true">
    ${stageCenters
      .map(
        (center) =>
          `<path d="M ${center} ${stageTop + stageHeight} L ${center} ${railY}"></path>`,
      )
      .join("\n    ")}
    <path d="M ${width / 2} ${railY} V 418" marker-end="url(#${arrowId})"></path>
    <rect x="${left}" y="350" width="${sharedWidth}" height="42" rx="21"></rect>
    <text x="${width / 2}" text-anchor="middle" y="376">CARRY FORWARD · ${escapeXml(diagram.carryForward)}</text>
  </g>

  <g class="progression-outcome" data-progression-container="outcome">
    <rect x="${left}" y="424" width="${sharedWidth}" height="98" rx="12"></rect>
    <text class="progression-kicker" x="${left + 22}" y="450">FINAL REFLECTION</text>
    <text class="progression-outcome-title" x="${left + 22}" y="480">${escapeXml(diagram.outcome.title)}</text>
    <text class="progression-detail" x="${left + 22}" y="505">${escapeXml(diagram.outcome.detail)}</text>
  </g>

  <g class="progression-reset" data-progression-container="reset">
    <rect x="${left}" y="536" width="${sharedWidth}" height="58" rx="9"></rect>
    <text x="${left + 22}" y="559">${escapeXml(diagram.reset[0])}</text>
    <text x="${left + 22}" y="579">${escapeXml(diagram.reset[1])}</text>
  </g>
</svg>`;

  function renderStage(stage: ProgressionStage, index: number): string {
    const x = left + index * (stageWidth + stageGap);

    return `<g class="progression-stage" data-progression-container="stage-${index + 1}" data-progression-stage="${escapeXml(stage.phase.toLocaleLowerCase())}">
      <rect x="${x}" y="${stageTop}" width="${stageWidth}" height="${stageHeight}" rx="12"></rect>
      <text class="progression-kicker" x="${x + 20}" y="${stageTop + 31}">PHASE ${index + 1} · ${escapeXml(stage.phase.toLocaleUpperCase())}</text>
      <text class="progression-stage-title" x="${x + 20}" y="${stageTop + 70}">${escapeXml(stage.build)}</text>
      <text class="progression-detail" x="${x + 20}" y="${stageTop + 104}">
        <tspan x="${x + 20}" dy="0">${escapeXml(stage.setup[0])}</tspan>
        <tspan x="${x + 20}" dy="25">${escapeXml(stage.setup[1])}</tspan>
      </text>
      <g class="progression-fresh" data-progression-container="stage-${index + 1}-fresh-codebase">
        <rect x="${x + 20}" y="${stageTop + 141}" width="166" height="30" rx="15"></rect>
        <text x="${x + 33}" y="${stageTop + 161}">FRESH CODEBASE</text>
      </g>
    </g>`;
  }
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
