interface SearchHit {
  data(): Promise<{
    url: string;
    plain_excerpt: string;
    meta: { title: string; contexts?: string };
  }>;
}

export async function showSearch(query: string, root: HTMLElement) {
  const output = root.querySelector<HTMLElement>("[data-search-output]")!;
  const template = root.querySelector<HTMLTemplateElement>(
    "[data-search-results]",
  )!;
  // A later submission replaces these nodes even if an earlier query is still loading.
  output.replaceChildren(template.content.cloneNode(true));
  const status = output.querySelector<HTMLElement>("[role=status]")!;
  const more = output.querySelector("button")!;
  const list = output.querySelector("ol")!;
  status.textContent = "Searching…";
  try {
    const moduleUrl = "/search/index/pagefind.js";
    const pagefind = await import(moduleUrl);
    await pagefind.options({ baseUrl: "/" });
    const { results }: { results: SearchHit[] } = await pagefind.search(query);
    async function showNext() {
      more.disabled = true;
      try {
        const offset = list.children.length;
        const hits = await Promise.all(
          results.slice(offset, offset + 5).map((hit) => hit.data()),
        );
        for (const hit of hits) {
          const item = document.createElement("li");
          const link = document.createElement("a");
          link.href = hit.url;
          link.textContent = hit.meta.title;
          const excerpt = document.createElement("p");
          excerpt.innerHTML = hit.plain_excerpt; // Pagefind HTML-encodes this field.
          item.append(link, excerpt);
          if (hit.meta.contexts) {
            const contexts: { label: string; href: string }[] = JSON.parse(
              hit.meta.contexts,
            );
            for (const context of contexts) {
              const reading = document.createElement("a");
              reading.href = context.href;
              reading.textContent = context.label;
              const line = document.createElement("p");
              line.append("In the book: ", reading);
              item.append(line);
            }
          }
          list.append(item);
        }
        status.textContent = results.length
          ? `Showing ${list.children.length} of ${results.length} results.`
          : "No results. Try a different term.";
        more.hidden = list.children.length >= results.length;
      } catch {
        status.textContent = "Could not load results. Try again.";
        more.hidden = false;
      } finally {
        more.disabled = false;
      }
    }
    more.addEventListener("click", showNext);
    await showNext();
  } catch {
    status.textContent =
      "Search could not load. Submit your search to try again.";
  }
}

export function enableSuggestions(input: HTMLInputElement) {
  if (input.hasAttribute("aria-autocomplete")) return;
  const form = input.form!;
  const list = form.querySelector<HTMLUListElement>("[role=listbox]")!;
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", list.id);
  input.setAttribute("aria-expanded", "false");
  let catalog: Promise<string[]> | undefined;
  let active = -1;
  let revision = 0;

  function dismiss() {
    revision++;
    active = -1;
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }
  async function update() {
    dismiss();
    const q = input.value.trim().toLowerCase();
    if (q.length < 2 || document.activeElement !== input) return;
    const requested = revision;
    catalog ??= fetch("/search/suggestions.json").then((response) => {
      if (!response.ok) throw Error("Suggestions unavailable");
      return response.json() as Promise<string[]>;
    });
    let terms: string[];
    try {
      terms = await catalog;
    } catch {
      catalog = undefined;
      return;
    }
    if (requested !== revision) return;
    const matches = terms.filter((term) => term.toLowerCase().includes(q));
    const starts = (s: string) => Number(s.toLowerCase().startsWith(q));
    matches.sort((a, b) => starts(b) - starts(a));
    const options = matches.slice(0, 5).map((text, i) => {
      const option = document.createElement("li");
      option.id = `${list.id}-${i}`;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");
      option.textContent = text;
      return option;
    });
    list.replaceChildren(...options);
    list.hidden = !options.length;
    input.setAttribute("aria-expanded", String(!list.hidden));
  }
  function choose(option: Element) {
    input.value = option.textContent ?? "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    form.requestSubmit();
  }
  input.addEventListener("input", update);
  input.addEventListener("blur", dismiss);
  form.addEventListener("submit", dismiss);
  input.addEventListener("keydown", (event) => {
    if (list.hidden || event.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      choose(list.children[active]!);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      list.children[active]?.setAttribute("aria-selected", "false");
      const count = list.children.length;
      active =
        event.key === "ArrowDown"
          ? (active + 1) % count
          : active <= 0
            ? count - 1
            : active - 1;
      const option = list.children[active]!;
      option.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", option.id);
    }
  });
  list.addEventListener("mousedown", (event) => event.preventDefault());
  list.addEventListener("click", (event) => {
    const option =
      event.target instanceof Element && event.target.closest("[role=option]");
    if (option) choose(option);
  });
  if (input.value) void update();
}

const query = new URLSearchParams(location.search)
  .get("q")
  ?.trim()
  .slice(0, 200);
const standalone = document.querySelector<HTMLElement>(
  "[data-standalone-search]",
);
if (standalone) {
  const input = standalone.querySelector("input")!;
  enableSuggestions(input);
  if (query) {
    input.value = query;
    void showSearch(query, standalone);
  }
}
