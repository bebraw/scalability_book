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
    const wasSingle = toolsPanel.hasAttribute("data-single-tool");
    const toggleFocused = document.activeElement === toolsToggle;
    toolsPanel.toggleAttribute("data-single-tool", available.length === 1);
    toolsToggle.hidden = available.length < 2;
    if (toolsToggle.hidden) {
      setToolsOpen(false);
      if (toggleFocused) available[0]?.focus();
    } else if (wasSingle && toolsPanel.contains(document.activeElement)) {
      setToolsOpen(true);
    }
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

// Chapters update this link alongside their other feedback controls.
if (feedbackAdminLink && !document.querySelector("[data-comments-root]")) {
  enableFeedbackAdminLink(feedbackAdminLink);
}

function enableFeedbackAdminLink(link: HTMLAnchorElement): void {
  let revision = 0;
  let login: string | undefined;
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
        link.hidden = !auth.admin;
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
      link.hidden = true;
    } else {
      if (account.github.user.login !== login) link.hidden = true;
      void refresh();
    }
  });
  void refresh();
}
