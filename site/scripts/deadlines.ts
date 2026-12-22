const article = document.querySelector<HTMLElement>(
  '[data-project-phase="deadlines"] .project-prose',
);
const sessions: Record<string, string> = {
  "/slides/lecture-4/": "Present A · Challenge briefing",
  "/slides/lecture-7/": "Present B · Compare briefing",
  "/slides/lecture-10/": "Present C · Course recap",
};

function disclosures(root: HTMLElement) {
  for (const heading of root.querySelectorAll("h3")) {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    heading.before(details);
    summary.append(heading);
    details.append(summary);
    while (
      details.nextElementSibling &&
      !details.nextElementSibling.matches("h2,h3")
    ) {
      details.append(details.nextElementSibling);
    }
  }
  function reveal() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !root.contains(target)) return;
    const details = target.closest("details");
    if (details) {
      details.open = true;
      target.scrollIntoView();
    }
  }
  reveal();
  window.addEventListener("hashchange", reveal);
}

type EventDate = {
  cell: HTMLTableCellElement;
  combinedCell?: HTMLTableCellElement;
  label: string;
  day: string;
  start: string;
  end: string;
  time: string;
};

function readDates(table: HTMLTableElement, year: string) {
  const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
  const phases = [];
  for (const header of Array.from(table.rows[0]!.cells).slice(1)) {
    const events: EventDate[] = [];
    for (const row of table.tBodies[0]!.rows) {
      const cell = row.cells[header.cellIndex];
      if (cell?.textContent.trim() === "None") continue;
      const match = cell?.textContent
        .trim()
        .match(/^(\w{3} (\d{1,2}) (\w{3})), (\d\d:\d\d)(?:–(\d\d:\d\d))?$/);
      if (!cell || !match) return;
      const [, day, date, month, start, end] = match;
      const number = months.indexOf(month!) + 1;
      if (!number) return;
      const prefix = `${year}-${String(number).padStart(2, "0")}-${date!.padStart(2, "0")}T`;
      const label = row.cells[0]!.textContent.trim();
      // Only source and evidence form a single hand-in when due together.
      const source = events.find(
        (event) =>
          event.label === "Team · Frozen source" &&
          event.start === prefix + start,
      );
      if (source && label === "Team · Final evidence") {
        source.label = "Team · Frozen source and final evidence";
        source.combinedCell = cell;
        continue;
      }
      events.push({
        cell,
        day: day!,
        label,
        start: prefix + start,
        end: prefix + (end ?? start),
        time: end ? `${start}–${end}` : start!,
      });
    }
    phases.push({
      header,
      events: events.sort((a, b) => a.start.localeCompare(b.start)),
    });
  }
  return phases;
}

function schedule(table: HTMLTableElement, year: string) {
  const phases = readDates(table, year) ?? [];
  if (!phases.length) return;
  const controls = document.createElement("div");
  controls.className = "schedule-switch";
  const status = document.createElement("div");
  status.className = "schedule-status";
  status.setAttribute("role", "status");
  const timeline = document.createElement("div");
  timeline.className = "schedule-timeline";
  table.before(controls, status);
  table.after(timeline);
  for (const [label, view] of [
    ["Table", table],
    ["Timeline", timeline],
  ] as const) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-pressed", String(view === table));
    button.onclick = () => {
      for (const other of controls.children)
        other.setAttribute("aria-pressed", String(other === button));
      table.hidden = view !== table;
      timeline.hidden = view !== timeline;
    };
    controls.append(button);
  }
  timeline.hidden = true;

  const groups: HTMLElement[] = [];
  const entries = phases.flatMap(({ header, events }) => {
    const phase = document.createElement("section");
    const heading = document.createElement("h3");
    heading.append(
      header.firstElementChild?.cloneNode(true) ?? header.textContent,
    );
    const phaseLink = header.querySelector("a");
    const parts = phaseLink?.textContent.match(/^(.+) \(([A-Z])\)$/);
    if (phaseLink && parts) {
      phaseLink.setAttribute("aria-label", phaseLink.textContent);
      const name = document.createElement("span");
      name.className = "schedule-full";
      name.textContent = parts[1] + " ";
      phaseLink.replaceChildren(name, parts[2]!);
    }
    phase.append(heading);
    timeline.append(phase);
    groups.push(phase);
    let day: HTMLDivElement;
    return events.map((event, index) => {
      if (event.day !== events[index - 1]?.day) {
        day = document.createElement("div");
        day.className = "schedule-day";
        const date = document.createElement("strong");
        date.textContent = event.day;
        day.append(date);
        phase.append(day);
        groups.push(day);
      }
      const item = document.createElement("div");
      item.className = "schedule-item";
      const time = document.createElement("time");
      time.dateTime = event.start;
      time.textContent = event.time;
      const link = event.cell.querySelector("a");
      const text = document.createElement(link ? "a" : "span");
      if (link) text.setAttribute("href", link.href);
      text.textContent = (link && sessions[link.pathname]) || event.label;
      const target = link ?? event.cell;
      const weekday = document.createElement("span");
      weekday.className = "schedule-full";
      weekday.textContent = event.day.slice(0, 4);
      target.replaceChildren(weekday, event.day.slice(4) + ", ", event.time);
      event.combinedCell?.replaceChildren(
        weekday.cloneNode(true),
        event.day.slice(4) + ", ",
        event.time,
      );
      item.append(time, text);
      day.append(item);
      return { ...event, header, item, phase: heading.textContent };
    });
  });
  const clock = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Helsinki",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  function update() {
    // Compare local calendar minutes. A hand-in remains due through its listed minute.
    const now = clock.format(new Date()).replace(" ", "T");
    const pending = entries.filter(({ start, end }) =>
      start === end ? now <= end : now < end,
    );
    const first = pending.sort((a, b) => a.start.localeCompare(b.start))[0];
    const next = pending.filter((event) => event.start === first?.start);
    for (const event of entries) {
      for (const el of [event.item, event.cell, event.combinedCell]) {
        if (!el) continue;
        el.classList.toggle("schedule-past", !pending.includes(event));
        el.classList.toggle("schedule-next", next.includes(event));
      }
    }
    for (const group of groups)
      group.classList.toggle(
        "schedule-past",
        !group.querySelector(".schedule-item:not(.schedule-past)"),
      );
    for (const { header } of phases)
      header.classList.toggle(
        "schedule-past",
        !pending.some((event) => event.header === header),
      );
    const title =
      first && first.start !== first.end && first.start <= now
        ? "Live now"
        : "Next";
    const message = first
      ? `${title}: ${first.phase} · ${next.map((e) => e.label.split(" · ").at(-1)).join(" + ")} · ${first.day}, ${first.time}`
      : "All scheduled dates have passed.";
    if (status.textContent !== message) status.textContent = message;
  }
  function tick() {
    update();
    window.setTimeout(tick, 60000 - (Date.now() % 60000));
  }
  tick();
  document.addEventListener("visibilitychange", update);
}

if (article) {
  disclosures(article);
  const table = article.querySelector("table");
  const year = article.querySelector("h1")?.textContent.match(/\d{4}/)?.[0];
  if (table && year) schedule(table, year);
}
