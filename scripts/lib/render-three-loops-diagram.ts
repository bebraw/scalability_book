type LoopCard = {
  detail: string;
  id: string;
  kicker: string;
  sequence: readonly string[];
  title: string;
};

const cards: readonly LoopCard[] = [
  {
    id: "application-loop",
    kicker: "KEEP BEHAVIOR USEFUL",
    title: "Application loop",
    detail: "Respond to pressure",
    sequence: [
      "Pressure → challenged assumption",
      "Limit → signal → response",
      "New trade-off → next pressure",
    ],
  },
  {
    id: "development-loop",
    kicker: "PRESERVE OPTIONALITY",
    title: "Development loop",
    detail: "Preserve the ability to change",
    sequence: [
      "Intent → implementation",
      "Validation → accepted change",
      "Project memory → next change",
    ],
  },
  {
    id: "agentic-loop",
    kicker: "BOUND EXECUTION",
    title: "Agentic loop",
    detail: "Turn activity into accepted change",
    sequence: [
      "Authority → execution → trace",
      "Accept or reject → correction",
      "Next bounded delegation",
    ],
  },
];

export function renderThreeLoopsDiagram(): string {
  const id = "three-connected-loops";
  const markerId = `${id}-arrow`;
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const cardWidth = 596;
  const cardHeight = 104;
  const left = 38;
  const top = 124;
  const step = cardHeight + 30;
  const bottom = top + cards.length * step;

  return `<svg
  class="book-diagram three-loops-diagram"
  data-book-diagram="${id}"
  viewBox="0 0 640 ${bottom + 50}"
  role="img"
  aria-labelledby="${titleId} ${descriptionId}"
  preserveAspectRatio="xMidYMid meet"
>
  <title id="${titleId}">Three connected scalability loops</title>
  <desc id="${descriptionId}">Architecture, evidence, and human judgment support three connected feedback loops. Application pressure creates development work, the development system frames bounded agent execution, and accepted change returns to alter the application and its next likely limit.</desc>
  <defs>
    <marker id="${markerId}" class="book-diagram-marker" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M 0 0 L 8 4 L 0 8 z"></path>
    </marker>
  </defs>

  <g class="three-loops-shared" data-diagram-container="shared-foundation">
    <rect x="${left}" y="6" width="${cardWidth}" height="100" rx="12"></rect>
    <text class="book-diagram-title" x="58" y="37">Architecture, evidence and judgment connect the loops</text>
    <text class="book-diagram-detail" x="58" y="65">Boundaries help locate pressure. Observations challenge claims.</text>
    <text class="book-diagram-detail" x="58" y="87">People decide which responses to try and which changes to accept.</text>
  </g>

  <g class="three-loops-connections" aria-hidden="true">
    ${cards
      .slice(1)
      .map(
        (_, i) =>
          `<path d="M336 ${top + i * step + cardHeight} v25" marker-end="url(#${markerId})"></path>`,
      )
      .join("\n")}
    <path d="M336 ${bottom - 30} V${bottom + 22} H8 V${top + cardHeight / 2} H33" marker-end="url(#${markerId})"></path>
  </g>

  <g class="three-loops-cards">
    ${cards
      .map((card, index) => renderCard(card, left, top + index * step))
      .join("\n    ")}
  </g>

  <g class="three-loops-return-label" data-diagram-container="accepted-change-return">
    <rect x="${left}" y="${bottom}" width="${cardWidth}" height="44" rx="22"></rect>
    <text x="336" y="${bottom + 27}" text-anchor="middle">An accepted change can shift the application’s next limit.</text>
  </g>
</svg>`;

  function renderCard(card: LoopCard, x: number, y: number): string {
    return `<g class="book-diagram-node three-loops-card is-${card.id}" data-diagram-container="${card.id}" data-diagram-node="${card.id}">
      <rect x="${x}" y="${y}" width="${cardWidth}" height="${cardHeight}" rx="12"></rect>
      <text class="book-diagram-kicker" x="${x + 20}" y="${y + 31}">${card.kicker}</text>
      <text class="book-diagram-title" x="${x + 20}" y="${y + 59}">${card.title}</text>
      <text class="book-diagram-detail three-loops-purpose" x="${x + 20}" y="${y + 84}">${card.detail}</text>
      <text class="three-loops-sequence" y="${y + 34}">
        ${card.sequence
          .map(
            (line, index) =>
              `<tspan x="${x + 316}" dy="${index === 0 ? 0 : 23}">${line}</tspan>`,
          )
          .join("\n        ")}
      </text>
    </g>`;
  }
}
