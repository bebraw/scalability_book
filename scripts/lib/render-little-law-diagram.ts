export function renderLittleLawDiagram(): string {
  const events = [
    { name: "A", start: 0, end: 2 },
    { name: "B", start: 1, end: 3 },
    { name: "C", start: 2, end: 4 },
    { name: "D", start: 3, end: 5 },
  ];
  const seconds = [0, 1, 2, 3, 4, 5, 6];
  const unit = 48;
  const x = (second: number) => 54 + unit * second;
  const bars = events.map(({ name, start, end }, row) => {
    const y = 52 + 21 * row;
    return `<text x="34" y="${y + 10}" text-anchor="end">${name}</text>
      <rect x="${x(start)}" y="${y}" width="${(end - start) * unit}" height="10" />`;
  });
  const columns = seconds.slice(0, -1).map((second) => {
    const count = events.filter(
      ({ start, end }) => start <= second && second < end,
    ).length;
    const height = count * 15;
    return `<rect x="${x(second)}" y="${200 - height}" width="${unit}" height="${height}" />
      <text x="${x(second) + unit / 2}" y="${194 - height}" text-anchor="middle">${count}</text>`;
  });
  const ticks = seconds.map(
    (second) => `<path d="M${x(second)} 48 V132 M${x(second)} 200 v5" />
    <text x="${x(second)}" y="221" text-anchor="middle">${second}</text>`,
  );

  return `<svg class="book-diagram little-law-diagram" data-book-diagram="little-law" viewBox="0 0 360 248" role="img" aria-labelledby="little-law-title little-law-description">
    <title id="little-law-title">Event lifetimes and occupancy on the same clock</title>
    <desc id="little-law-description">A runs from 0 to 2 seconds, B from 1 to 3, C from 2 to 4, and D from 3 to 5. The six one-second intervals contain 1, 2, 2, 2, 1 and 0 unfinished events. The dashed line at 3 seconds ends the shorter window just before B completes and D arrives; C continues across it.</desc>
    <text class="book-diagram-title" x="8" y="19">Time from arrival to completion</text>
    <text x="${x(3)}" y="41" text-anchor="middle">3 s cutoff</text>
    <g class="little-law-grid">${ticks.join("\n")}<path d="M${x(0)} 200 H${x(6)}" /></g>
    <g class="little-law-events">${bars.join("\n")}</g>
    <text class="book-diagram-title" x="8" y="151">Unfinished events</text>
    <g class="little-law-occupancy">${columns.join("\n")}</g>
    <path class="little-law-cutoff" d="M${x(3)} 44 V132 M${x(3)} 155 V202" />
    <text x="${x(3)}" y="242" text-anchor="middle">Time (seconds)</text>
  </svg>`;
}
