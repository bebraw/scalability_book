type FlowNode = {
  detail: readonly string[];
  id: string;
  kicker: string;
  title: string;
  tone?: "danger" | "emphasis";
};

type FlowNote = {
  detail: string;
  id: string;
  kicker: string;
};

export type LinearFlowDiagram = {
  description: string;
  feedback?: string;
  id: string;
  nodes: readonly FlowNode[];
  notes?: readonly FlowNote[];
  title: string;
};

const nodeHeight = 82;
const nodeGap = 24;
const step = nodeHeight + nodeGap;

export const pressureEvidenceDiagram: LinearFlowDiagram = {
  id: "pressure-evidence",
  title: "Reason from pressure to evidence",
  description:
    "A five-step reasoning chain moves from a named pressure to the first binding limit, a targeted response, its new trade-off, and evidence that can challenge the claim and begin another pass.",
  nodes: [
    {
      id: "pressure",
      kicker: "1 · INPUT",
      title: "Pressure",
      detail: ["Name what changes", "and its plausible range"],
    },
    {
      id: "binding-limit",
      kicker: "2 · LOCATE",
      title: "Binding limit",
      detail: ["Find the first boundary", "that threatens the goal"],
    },
    {
      id: "response",
      kicker: "3 · INTERVENE",
      title: "Response",
      detail: ["Act at that limit", "rather than elsewhere"],
      tone: "emphasis",
    },
    {
      id: "trade-off",
      kicker: "4 · ACCOUNT",
      title: "Trade-off",
      detail: ["Name cost, waiting,", "complexity, or risk", "moved elsewhere"],
    },
    {
      id: "evidence",
      kicker: "5 · CHALLENGE",
      title: "Evidence",
      detail: ["Repeat a bounded", "observation of the goal"],
    },
  ],
  feedback: "Evidence can revise the limit, response, or original claim",
};

export const dependencyFailureDiagram: LinearFlowDiagram = {
  id: "dependency-failure",
  title: "How exhausting the site's GitHub API quota took the site offline",
  description:
    "High production traffic passed through two incorrectly cached Next.js paths. Site demand was amplified into GitHub API traffic until the quota was exhausted, and the site had no meaningful fallback. Local traffic never reached the limit; load testing, quota monitoring, and a fallback would have exposed or reduced the risk.",
  nodes: [
    {
      id: "production-traffic",
      kicker: "PRESSURE",
      title: "Production traffic",
      detail: ["High-volume page", "requests arrive"],
    },
    {
      id: "cache-paths",
      kicker: "AMPLIFICATION",
      title: "Two uncached paths",
      detail: ["Requests bypass the", "intended caching"],
      tone: "emphasis",
    },
    {
      id: "github-traffic",
      kicker: "DEPENDENCY",
      title: "GitHub API traffic",
      detail: ["Site demand becomes", "backend API demand"],
    },
    {
      id: "quota",
      kicker: "BINDING LIMIT",
      title: "Quota exhausted",
      detail: ["GitHub rejects calls", "until the reset"],
      tone: "danger",
    },
    {
      id: "outage",
      kicker: "USER OUTCOME",
      title: "Site-wide outage",
      detail: ["Meaningful content", "has no fallback"],
      tone: "danger",
    },
  ],
  notes: [
    {
      id: "local-blind-spot",
      kicker: "WHY LOCAL LOOKED HEALTHY",
      detail: "Development traffic never approached the external quota.",
    },
    {
      id: "missing-controls",
      kicker: "CONTROLS THAT WOULD HAVE HELPED",
      detail: "Load testing · quota monitoring · a bounded fallback",
    },
  ],
};

export function renderLinearFlowDiagram(diagram: LinearFlowDiagram): string {
  if (diagram.nodes.length < 2) {
    throw new Error("A linear flow diagram requires at least two nodes");
  }

  const width = 512;
  const left = diagram.feedback ? 34 : 6;
  const center = (width + left - 6) / 2;
  const noteTop = 6 + diagram.nodes.length * step;
  const height =
    noteTop + (diagram.notes?.length ?? 0) * 70 + (diagram.feedback ? 46 : 0);
  const markerId = `${diagram.id}-arrow`;
  const titleId = `${diagram.id}-title`;
  const descriptionId = `${diagram.id}-description`;

  return `<svg
  class="book-diagram linear-flow-diagram"
  data-book-diagram="${escapeXml(diagram.id)}"
  viewBox="0 0 ${width} ${height}"
  role="img"
  aria-labelledby="${titleId} ${descriptionId}"
  preserveAspectRatio="xMidYMid meet"
>
  <title id="${titleId}">${escapeXml(diagram.title)}</title>
  <desc id="${descriptionId}">${escapeXml(diagram.description)}</desc>
  <defs>
    <marker id="${markerId}" class="book-diagram-marker" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 0 L 8 4 L 0 8 z"></path>
    </marker>
  </defs>

  <g class="linear-flow-connectors" aria-hidden="true">
    ${diagram.nodes
      .slice(0, -1)
      .map((_node, index) => {
        const y = 6 + index * step + nodeHeight;
        return `<path d="M ${center} ${y} v ${nodeGap - 4}" marker-end="url(#${markerId})"></path>`;
      })
      .join("\n    ")}
  </g>

  <g class="linear-flow-nodes">
    ${diagram.nodes
      .map((node, index) => renderNode(node, index))
      .join("\n    ")}
  </g>

  ${diagram.feedback ? renderFeedback(diagram.feedback) : ""}
  ${diagram.notes ? renderNotes(diagram.notes) : ""}
</svg>`;

  function renderNode(node: FlowNode, index: number): string {
    const top = 6 + index * step;
    const detailY = top + nodeHeight / 2 + 5 - (node.detail.length - 1) * 10;
    const classes = [
      "book-diagram-node",
      "linear-flow-node",
      node.tone ? `is-${node.tone}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    return `<g class="${classes}" data-diagram-container="${escapeXml(node.id)}" data-diagram-node="${escapeXml(node.id)}">
      <rect x="${left}" y="${top}" width="${width - left - 6}" height="${nodeHeight}" rx="10"></rect>
      <text class="book-diagram-kicker" x="${left + 18}" y="${top + 31}">${escapeXml(node.kicker)}</text>
      <text class="book-diagram-title" x="${left + 18}" y="${top + 59}">${escapeXml(node.title)}</text>
      <text class="book-diagram-detail" y="${detailY}">${renderLines(node.detail, 290, 20)}</text>
    </g>`;
  }

  function renderFeedback(label: string): string {
    return `<g class="linear-flow-feedback" data-diagram-container="feedback">
      <path d="M ${center} ${noteTop - nodeGap} V ${noteTop + 20} H 6 V 47 H ${left - 4}" marker-end="url(#${markerId})"></path>
      <rect x="${left}" y="${noteTop}" width="${width - left - 6}" height="40" rx="20"></rect>
      <text x="${center}" y="${noteTop + 25}" text-anchor="middle">${escapeXml(label)}</text>
    </g>`;
  }

  function renderNotes(notes: readonly FlowNote[]): string {
    return `<g class="linear-flow-notes">
      ${notes
        .map((note, index) => {
          const top = noteTop + (diagram.feedback ? 46 : 0) + index * 70;
          return `<g class="linear-flow-note" data-diagram-container="${escapeXml(note.id)}">
          <rect x="${left}" y="${top}" width="${width - left - 6}" height="62" rx="10"></rect>
          <text class="book-diagram-kicker" x="${left + 18}" y="${top + 24}">${escapeXml(note.kicker)}</text>
          <text class="book-diagram-detail" x="${left + 18}" y="${top + 46}">${escapeXml(note.detail)}</text>
        </g>`;
        })
        .join("\n      ")}
    </g>`;
  }
}

function renderLines(
  lines: readonly string[],
  x: number,
  lineHeight: number,
): string {
  return lines
    .map(
      (line, index) =>
        `<tspan x="${x}" dy="${index === 0 ? 0 : lineHeight}">${escapeXml(line)}</tspan>`,
    )
    .join("");
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
