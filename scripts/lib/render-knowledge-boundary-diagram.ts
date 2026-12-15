export function renderKnowledgeBoundaryDiagram(): string {
  const id = "shared-knowledge-boundary";
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const markerId = `${id}-arrow`;
  const title =
    "Proposed design for sharing sources across a deck and a manuscript";
  const description =
    "One knowledge base would hold documents and their provenance, with annotations shared by their authors. Slideotter would refer to a source revision from a deck. Kirjolab would link a manuscript claim to the source and annotation revisions its author reviewed.";

  return `<svg
  class="book-diagram knowledge-boundary-diagram"
  data-book-diagram="${id}"
  viewBox="0 0 640 444"
  role="img"
  aria-labelledby="${titleId} ${descriptionId}"
  preserveAspectRatio="xMidYMid meet"
>
  <title id="${titleId}">${title}</title>
  <desc id="${descriptionId}">${description}</desc>
  <defs>
    <marker id="${markerId}" class="book-diagram-marker" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M 0 0 L 8 4 L 0 8 z"></path>
    </marker>
  </defs>

  <g class="book-diagram-node knowledge-boundary-source" data-diagram-container="knowledge-base" data-diagram-node="knowledge-base">
    <rect x="6" y="6" width="628" height="136" rx="13"></rect>
    <text class="book-diagram-kicker" x="26" y="33">PROPOSED SHARED SOURCE STORE</text>
    <text class="book-diagram-title knowledge-boundary-source-title" x="26" y="65">External knowledge base owns</text>
    <text class="book-diagram-detail" x="26" y="96">
      <tspan x="26" dy="0">Immutable documents + collections</tspan>
      <tspan x="26" dy="25">Relationships + provenance</tspan>
    </text>
    <text class="book-diagram-detail" x="350" y="96">
      <tspan x="350" dy="0">User-owned annotations</tspan>
      <tspan x="350" dy="25">Explicit sharing between people</tspan>
    </text>
  </g>

  <g class="knowledge-boundary-connectors" aria-hidden="true">
    <path d="M159 142 V229" marker-end="url(#${markerId})"></path>
    <path d="M481 142 V229" marker-end="url(#${markerId})"></path>
  </g>

  <g class="knowledge-boundary-link-label" data-diagram-container="slideotter-source-link">
    <rect x="34" y="162" width="250" height="40" rx="20"></rect>
    <text x="159" y="187" text-anchor="middle">Reference exact sources</text>
  </g>
  <g class="knowledge-boundary-link-label" data-diagram-container="kirjolab-evidence-link">
    <rect x="331" y="162" width="300" height="40" rx="20"></rect>
    <text x="481" y="187" text-anchor="middle">Pin source and annotation revisions</text>
  </g>

  ${renderProduct({
    id: "slideotter",
    x: 6,
    kicker: "PRESENTATION ARTIFACT",
    title: "Slideotter owns",
    items: [
      "Presentation metadata",
      "Outline variants",
      "Slide definitions + themes",
      "Approval and revision history",
    ],
  })}
  ${renderProduct({
    id: "kirjolab",
    x: 328,
    kicker: "MANUSCRIPT ARTIFACT",
    title: "Kirjolab owns",
    items: [
      "Manuscripts + prose",
      "Claims + evidence links",
      "Exact reviewed revisions",
      "Review and acceptance state",
    ],
  })}
</svg>`;
}

function renderProduct({
  id,
  items,
  kicker,
  title,
  x,
}: {
  id: string;
  items: readonly string[];
  kicker: string;
  title: string;
  x: number;
}): string {
  const top = 234;

  return `<g class="book-diagram-node knowledge-boundary-product is-${id}" data-diagram-container="${id}" data-diagram-node="${id}">
    <rect x="${x}" y="${top}" width="306" height="204" rx="13"></rect>
    <text class="book-diagram-kicker" x="${x + 22}" y="${top + 31}">${kicker}</text>
    <text class="book-diagram-title" x="${x + 22}" y="${top + 68}">${title}</text>
    ${items
      .map((item, index) => {
        const itemY = top + 106 + index * 24;
        return `<circle class="knowledge-boundary-item-mark" cx="${x + 26.5}" cy="${itemY - 4.5}" r="3.5"></circle>
      <text class="book-diagram-detail" x="${x + 42}" y="${itemY}">${item}</text>`;
      })
      .join("\n    ")}
  </g>`;
}
