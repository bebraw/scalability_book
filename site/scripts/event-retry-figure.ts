type Actor = "Browser" | "Server" | "Database" | "Cache";
type Message = {
  from: Actor;
  to: Actor;
  label: string;
  lost?: boolean;
  effect?: "commit" | "refresh";
};

const actors: Actor[] = ["Browser", "Server", "Database", "Cache"];
const lane = (actor: Actor) => 70 + actors.indexOf(actor) * 145;

function firstAttempt(lostRequest: boolean): Message[] {
  if (lostRequest) {
    return [{ from: "Browser", to: "Server", label: "POST lost", lost: true }];
  }
  return [
    { from: "Browser", to: "Server", label: "POST event" },
    { from: "Server", to: "Database", label: "Commit event", effect: "commit" },
    { from: "Server", to: "Browser", label: "201 lost", lost: true },
  ];
}

const retryAndRead: Message[] = [
  { from: "Browser", to: "Server", label: "Retry POST" },
  { from: "Server", to: "Database", label: "Commit event", effect: "commit" },
  { from: "Server", to: "Browser", label: "201 Created" },
  { from: "Browser", to: "Cache", label: "Read feed" },
  { from: "Cache", to: "Browser", label: "Old snapshot" },
  { from: "Cache", to: "Server", label: "Refresh feed" },
  { from: "Server", to: "Database", label: "Read events" },
  { from: "Database", to: "Server", label: "Event rows" },
  { from: "Server", to: "Cache", label: "New snapshot", effect: "refresh" },
  { from: "Browser", to: "Cache", label: "Read again" },
  { from: "Cache", to: "Browser", label: "Updated feed" },
];

function drawMessage(message: Message, index: number) {
  const y = 55 + index * 36;
  const start = lane(message.from);
  const target = lane(message.to);
  const end = message.lost ? (start + target) / 2 : target;
  const tip = message.lost
    ? `stroke-dasharray="4 3"`
    : `marker-end="url(#retry-arrow)"`;
  return `<text x="${(start + target) / 2}" y="${y - 6}" text-anchor="middle">${message.label}</text>
    <path d="M${start} ${y}H${end}" fill="none" stroke="currentColor" stroke-width="2" ${tip}/>
    ${message.lost ? `<path d="M${end - 5} ${y - 5}l10 10m0 -10l-10 10" stroke="currentColor" stroke-width="2"/>` : ""}`;
}

const figure = document.querySelector<HTMLElement>("#event-retry-sequence");
if (figure) {
  const select = figure.querySelector("select")!;
  const next = figure.querySelector<HTMLButtonElement>("[data-next]")!;
  const diagram = figure.querySelector("svg")!;
  const trace = diagram.querySelector("[data-trace]")!;
  const result = figure.querySelector<HTMLElement>("[data-result]")!;
  let step = 0;
  function render() {
    const first = firstAttempt(select.value === "request");
    const messages = [...first, ...retryAndRead].slice(0, step);
    const height = 50 + step * 36;
    diagram.setAttribute("viewBox", `0 0 575 ${height}`);
    trace.innerHTML =
      actors
        .map(
          (actor) =>
            `<text x="${lane(actor)}" y="21" text-anchor="middle" font-weight="bold">${actor}</text><path d="M${lane(actor)} 28V${height}" stroke="currentColor" opacity=".3"/>`,
        )
        .join("") + messages.map(drawMessage).join("");
    diagram.querySelector("desc")!.textContent = messages
      .map((m) => `${m.from} to ${m.to}: ${m.label}`)
      .join(". ");
    const committed = messages.filter((m) => m.effect === "commit").length;
    const cached = messages.some((m) => m.effect === "refresh") ? committed : 0;
    const last = messages.at(-1);
    const action = last
      ? `${last.from} → ${last.to}: ${last.label}.`
      : "Ready to send the first request.";
    result.textContent = `${action} Database: ${committed} ${committed === 1 ? "event" : "events"}. Cached feed: ${cached}.`;
    if (step === first.length) {
      result.textContent +=
        " The browser sees a timeout. Predict both counts after the retry, before the cache refreshes.";
    }
    next.textContent = step === first.length ? "Send the retry" : "Next step";
    next.disabled = step === first.length + retryAndRead.length;
    const canvas = diagram.parentElement!;
    canvas.scrollTop = canvas.scrollHeight;
  }
  function reset() {
    step = 0;
    render();
  }
  next.addEventListener("click", () => {
    step++;
    render();
  });
  select.addEventListener("change", reset);
  figure.querySelector("[data-reset]")!.addEventListener("click", reset);
  render();
  figure.hidden = false;
}
