const root = document.documentElement;
const picker = document.querySelector<HTMLSelectElement>("[data-theme-picker]");
const toolsPanel = document.querySelector<HTMLElement>("[data-tools-panel]");
const toolsToggle = document.querySelector<HTMLButtonElement>(
  "[data-tools-toggle]",
);
const feedbackAdminLink = document.querySelector<HTMLAnchorElement>(
  "[data-feedback-admin-link]",
);
const activeTheme = root.dataset.theme || "light";

const demoPicker = document.getElementById("demo-picker");
demoPicker?.addEventListener("click", (event) => {
  if (event.target instanceof Element && event.target.closest("a"))
    demoPicker.hidePopover();
});

// Only add a tab stop when a reader actually needs to scroll the content.
const readingOverflow = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    if (
      target.scrollWidth > target.clientWidth &&
      getComputedStyle(target).overflowX === "auto"
    ) {
      target.setAttribute("tabindex", "0");
    } else {
      target.removeAttribute("tabindex");
    }
  }
});
for (const block of document.querySelectorAll(
  ":is(.prose, .optional-exercise) > :is(pre, table):not([tabindex])",
))
  readingOverflow.observe(block);

// WebKit can focus overflow regions without scrolling them on arrow keys.
document.addEventListener("keydown", (event) => {
  const block = event.target;
  if (
    !(block instanceof HTMLElement) ||
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.shiftKey ||
    !block.matches(
      ':is(.prose, .optional-exercise) > :is(pre, table)[tabindex="0"], .book-diagram-canvas[tabindex="0"], .diagram-viewer [role="region"]',
    )
  )
    return;
  const x =
    event.key === "ArrowRight" ? 48 : event.key === "ArrowLeft" ? -48 : 0;
  const y = event.key === "ArrowDown" ? 48 : event.key === "ArrowUp" ? -48 : 0;
  if (
    (x && block.scrollWidth > block.clientWidth) ||
    (y && block.scrollHeight > block.clientHeight)
  ) {
    event.preventDefault();
    block.scrollBy({ left: x, top: y, behavior: "instant" });
  }
});

// A control can already be in the viewport but behind the sticky result.
document.addEventListener("focusin", ({ target }) => {
  if (!(target instanceof HTMLElement) || !target.matches(":focus-visible"))
    return;
  const summary = target
    .closest("[data-demo-anchor]")
    ?.querySelector(".demo-summary");
  if (
    !summary ||
    summary.contains(target) ||
    getComputedStyle(summary).position !== "sticky"
  )
    return;
  const result = summary.getBoundingClientRect();
  const control = target.getBoundingClientRect();
  if (control.top < result.bottom + 5 && control.bottom > result.top) {
    target.scrollIntoView({ block: "center", behavior: "instant" });
  }
});

// Keep controls outside the code so selection and copying preserve the example.
for (const code of document.querySelectorAll<HTMLElement>(
  ".prose pre > code:is(.language-sh, .language-bash, .language-shell), .guide-main pre > code.language-text",
)) {
  const text = code.textContent.replace(/\n$/, "");
  const url = /^https?:\/\/\S+$/.test(text);
  if (!text || (code.classList.contains("language-text") && !url)) continue;
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "copy-example";
  copy.setAttribute("aria-live", "polite");
  const label = url
    ? "Copy URL"
    : text.includes("\n")
      ? "Copy commands"
      : "Copy command";
  copy.textContent = label;
  let reset: number;
  copy.addEventListener("click", async () => {
    window.clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = "Copied";
    } catch {
      window.getSelection()?.selectAllChildren(code);
      copy.textContent = "Selected — copy manually";
    }
    reset = window.setTimeout(() => {
      copy.textContent = label;
    }, 3000);
  });
  code.parentElement!.before(copy);
}

const readingProgress =
  document.querySelector<HTMLProgressElement>(".reading-progress");
if (readingProgress) {
  const updateProgress = () => {
    const range = root.scrollHeight - root.clientHeight;
    readingProgress.hidden = range <= 0;
    readingProgress.value =
      range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  window.addEventListener("pageshow", updateProgress);
  new ResizeObserver(updateProgress).observe(document.body, {
    box: "border-box",
  });
  updateProgress();
}

const searchLink = document.querySelector<HTMLAnchorElement>(
  "[data-reader-search-link]",
);
const searchDialog = document.querySelector<HTMLDialogElement>(
  "#reader-search-dialog",
);
if (searchLink && searchDialog) {
  const input = searchDialog.querySelector("input")!;
  const fullPage =
    searchDialog.querySelector<HTMLAnchorElement>("[data-full-search]")!;
  searchLink.setAttribute("aria-haspopup", "dialog");
  searchLink.setAttribute("aria-controls", searchDialog.id);
  searchLink.addEventListener("click", (event) => {
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return;
    event.preventDefault();
    searchDialog.showModal();
    input.focus();
    void import(searchDialog.dataset.loader!)
      .then(({ enableSuggestions }) => enableSuggestions(input))
      .catch(() => {
        /* The regular search form remains usable. */
      });
  });
  input.addEventListener("input", () => {
    fullPage.href = input.value.trim()
      ? `/search/?${new URLSearchParams({ q: input.value.trim() })}`
      : "/search/";
  });
  searchDialog
    .querySelector(".reader-search-form")!
    .addEventListener("submit", async (event) => {
      event.preventDefault();
      const query = input.value.trim();
      if (!query) return;
      try {
        const { showSearch } = await import(searchDialog.dataset.loader!);
        await showSearch(query, searchDialog);
      } catch {
        location.assign(`/search/?${new URLSearchParams({ q: query })}`);
      }
    });
  searchDialog.addEventListener("click", (event) => {
    // Same-page result links may change only the fragment.
    if (event.target instanceof Element && event.target.closest("a"))
      searchDialog.close();
    if (event.target === searchDialog) {
      const bounds = searchDialog.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      )
        searchDialog.close();
    }
  });
  searchDialog.addEventListener("keydown", (event) => {
    // Chromium otherwise consumes the first Escape to clear a search input.
    if (event.key === "Escape" && !event.isComposing) {
      event.preventDefault();
      searchDialog.close();
    }
  });
}

if (picker) {
  picker.value = activeTheme;
  picker.addEventListener("change", () => {
    root.dataset.theme = picker.value;
    // Keep the bootstrap scheme through slow CSS loads; CSS owns later choices.
    root.style.removeProperty("color-scheme");
    try {
      localStorage.setItem("theme", picker.value);
    } catch {
      // The picker still works when the browser cannot persist the preference.
    }
  });
}

if (toolsPanel && toolsToggle) {
  const toolControls = Array.from(
    toolsPanel.querySelectorAll<HTMLElement>(
      "[data-editor-toggle], [data-comments-controls], [data-feedback-admin-link]",
    ),
  );

  const setToolsOpen = (open: boolean) => {
    root.dataset.toolsOpen = open ? "true" : "false";
    toolsToggle.setAttribute("aria-expanded", String(open));
  };

  const updateToolsAvailability = () => {
    const available = toolControls.filter((control) => !control.hidden);
    const direct = available.length === 1 && available[0]!.matches("a, button");
    toolsPanel.toggleAttribute("data-direct", direct);
    toolsToggle.hidden = direct || available.length === 0;
    if (toolsToggle.hidden) setToolsOpen(false);
  };

  toolsToggle.addEventListener("click", () => {
    setToolsOpen(root.dataset.toolsOpen !== "true");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && root.dataset.toolsOpen === "true") {
      setToolsOpen(false);
      toolsToggle.focus();
    }
  });

  const closeOnOutside = (event: Event) => {
    if (
      root.dataset.toolsOpen === "true" &&
      event.target instanceof Node &&
      !toolsToggle.contains(event.target) &&
      !toolsPanel.contains(event.target)
    ) {
      setToolsOpen(false);
    }
  };
  document.addEventListener("click", closeOnOutside);
  document.addEventListener("focusin", closeOnOutside);

  const observer = new MutationObserver(updateToolsAvailability);
  for (const control of toolControls) {
    observer.observe(control, {
      attributes: true,
      attributeFilter: ["hidden"],
    });
  }

  updateToolsAvailability();
}

// The header remembers the preview choice even on pages without threads.
const feedbackView = document.querySelector<HTMLSelectElement>(
  "[data-comments-view]",
);
if (feedbackView) {
  try {
    const saved = localStorage.getItem("comments-view-mode");
    if (
      saved &&
      Array.from(feedbackView.options).some((option) => option.value === saved)
    )
      feedbackView.value = saved;
  } catch {
    // Keep the default admin view when browser storage is unavailable.
  }
  feedbackView.addEventListener("change", () => {
    try {
      localStorage.setItem("comments-view-mode", feedbackView.value);
    } catch {
      // The preview still works on this page.
    }
  });
}

// Pages with threads already check feedback permissions in comments.ts.
if (feedbackAdminLink && !document.querySelector("[data-comments-root]")) {
  enableFeedbackTools(feedbackAdminLink);
}

function enableFeedbackTools(link: HTMLAnchorElement): void {
  const controls = document.querySelector<HTMLElement>(
    "[data-comments-controls]",
  );
  const viewControl = document.querySelector<HTMLElement>(
    "[data-comments-view-control]",
  );
  const status = document.querySelector<HTMLElement>("[data-comments-status]");
  let revision = 0;
  let login: string | undefined;
  function showTools(admin: boolean) {
    link.hidden = !admin;
    if (controls) controls.hidden = !admin;
    if (viewControl) viewControl.hidden = !admin;
    if (status) status.textContent = admin ? "Feedback preview" : "";
  }
  async function refresh() {
    const own = ++revision;
    try {
      const response = await fetch("/api/auth/status", {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (!response.ok) return;
      const auth = (await response.json()) as {
        admin?: boolean;
        user?: { login: string };
      };
      if (own === revision) {
        login = auth.user?.login;
        showTools(auth.admin === true);
      }
    } catch {
      // The public reading experience should not depend on admin discovery.
    }
  }
  document.addEventListener("book-account-changed", (event) => {
    const account = (
      event as CustomEvent<import("../../shared/site-account.ts").SiteAccount>
    ).detail;
    if (!account.github.user) {
      revision++;
      login = undefined;
      showTools(false);
    } else {
      if (account.github.user.login !== login) showTools(false);
      void refresh();
    }
  });
  void refresh();
}
