{
  type UpdateFlow = "mpa" | "hda" | "spa";
  const flows: Record<
    UpdateFlow,
    {
      title: string;
      steps: [
        direction: "request" | "response" | "browser" | "server",
        label: string,
      ][];
      response: string;
      scope: string;
      owner: string;
    }
  > = {
    mpa: {
      title: "Full-document navigation",
      steps: [
        ["request", "Submit form: POST /events"],
        ["server", "Commit event"],
        ["response", "303 Location: /activities"],
        ["request", "Follow redirect: GET /activities"],
        ["response", "200 HTML document"],
        ["browser", "Replace document"],
      ],
      response: "303 redirect → 200 text/html (complete document)",
      scope: "Whole document",
      owner:
        "After the redirect, the server renders a complete page with Maya’s event in the list. The browser replaces the old page.",
    },
    hda: {
      title: "Targeted HTML update",
      steps: [
        ["request", "Follow form control: POST /events"],
        ["server", "Commit event and render list"],
        ["response", "200 HTML fragment"],
        ["browser", "Swap #activity-list"],
      ],
      response: "200 text/html (activity-list fragment)",
      scope: "#activity-list only",
      owner:
        "The server renders the fragment; the browser applies it to the declared target.",
    },
    spa: {
      title: "JSON and client rendering",
      steps: [
        ["request", "Client sends POST /events"],
        ["server", "Commit event"],
        ["response", "201 JSON event"],
        ["browser", "Update client state and render #activity-list"],
      ],
      response:
        '201 application/json · {"label":"Maya started fixing the login form"}',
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
            li.append(route, label);
            return li;
          }),
        );
      root.querySelector<HTMLElement>(
        "[data-architecture-lens-response]",
      )!.textContent = selected.response;
      root.querySelector<HTMLElement>(
        "[data-architecture-lens-scope]",
      )!.textContent = selected.scope;
    };
    choices.forEach((choice) => choice.addEventListener("change", render));
    render();
  }
}
