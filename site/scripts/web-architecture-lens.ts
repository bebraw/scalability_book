{
  type UpdateFlow = "mpa" | "hda" | "spa";
  const formBody = "event=login-fix-started";
  const eventLabel = "Maya started fixing the login form";
  const list = `<ul id="activity-list"><li>Lee opened the issue</li><li>${eventLabel}</li></ul>`;
  const bodyBytes = (body: string) => new TextEncoder().encode(body).length;
  const flows: Record<
    UpdateFlow,
    {
      title: string;
      steps: [
        direction: "request" | "response" | "browser" | "server",
        label: string,
      ][];
      response: string;
      body: string;
      scope: string;
      owner: string;
    }
  > = {
    mpa: {
      title: "Full-document navigation",
      steps: [
        ["request", `Submit form: POST /events · ${bodyBytes(formBody)} B`],
        ["server", "Commit event"],
        ["response", "303 Location: /activities · 0 B body"],
        ["request", "Follow redirect: GET /activities"],
        ["response", "200 HTML document"],
        ["browser", "Replace document"],
      ],
      response: "303 redirect → 200 text/html (complete document)",
      body: `<!doctype html><html lang="en"><title>Tracker</title><nav><a href="/">Home</a></nav><main><h1>Activity</h1>${list}</main></html>`,
      scope: "Whole document",
      owner:
        "After the redirect, the server renders a complete page with Maya’s event in the list. The browser replaces the old page.",
    },
    hda: {
      title: "Targeted HTML update",
      steps: [
        [
          "request",
          `Follow form control: POST /events · ${bodyBytes(formBody)} B`,
        ],
        ["server", "Commit event and render list"],
        ["response", "200 HTML fragment"],
        ["browser", "Swap #activity-list"],
      ],
      response: "200 text/html (activity-list fragment)",
      body: list,
      scope: "#activity-list only",
      owner:
        "The server renders the fragment; the browser applies it to the declared target.",
    },
    spa: {
      title: "JSON and client rendering",
      steps: [
        ["request", `Client sends POST /events · ${bodyBytes(formBody)} B`],
        ["server", "Commit event"],
        ["response", "201 JSON event"],
        ["browser", "Update client state and render #activity-list"],
      ],
      response: "201 application/json (one new event)",
      body: JSON.stringify({ label: eventLabel }),
      scope: "Client state and activity-list view",
      owner:
        "The server defines the data contract; client code owns the resulting view and state update.",
    },
  };

  for (const root of document.querySelectorAll<HTMLElement>(
    "[data-architecture-lens]",
  )) {
    const choices = Array.from(
      root.querySelectorAll<HTMLInputElement>(
        "[data-architecture-lens-interaction]",
      ),
    );
    const readFlow = (): UpdateFlow =>
      (choices.find((choice) => choice.checked)?.value as UpdateFlow) ?? "mpa";
    const render = () => {
      const flow = readFlow();
      const selected = flows[flow];
      root.querySelector<HTMLElement>(
        "[data-architecture-lens-title]",
      )!.textContent = selected.title;
      root.querySelector<HTMLElement>(
        "[data-architecture-lens-summary]",
      )!.textContent = selected.owner;
      root
        .querySelector<HTMLElement>("[data-architecture-lens-trace]")!
        .replaceChildren(
          ...selected.steps.map(([direction, label]) => {
            const li = document.createElement("li");
            li.dataset.direction = direction;
            const route = document.createElement("small");
            route.textContent = {
              request: "Browser → Server",
              response: "Browser ← Server",
              browser: "Browser",
              server: "Server",
            }[direction];
            const carriesBody =
              direction === "response" && !label.startsWith("303");
            li.append(
              route,
              carriesBody ? `${label} · ${bodyBytes(selected.body)} B` : label,
            );
            return li;
          }),
        );
      root.querySelector<HTMLElement>(
        "[data-architecture-lens-response]",
      )!.textContent = selected.response;
      root.querySelector<HTMLElement>(
        "[data-architecture-lens-scope]",
      )!.textContent = selected.scope;
      root.querySelector<HTMLElement>(
        "[data-architecture-lens-bytes]",
      )!.textContent =
        `${bodyBytes(formBody)} B sent · ${bodyBytes(selected.body)} B downloaded`;
      root.querySelector<HTMLElement>(
        "[data-architecture-lens-body]",
      )!.textContent = selected.body;
    };
    choices.forEach((choice) => choice.addEventListener("change", render));
    render();
  }
}
