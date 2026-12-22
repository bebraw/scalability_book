import { expect, test } from "@playwright/test";

const bookTitle = "Elements of Scalable Web Development";

test("reading progress follows the page and stays at the top after reflow", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/chapters/what-is-scalability/");
  await page.evaluate(() => document.fonts.ready);
  const track = page.getByRole("progressbar", { name: "Reading progress" });
  const fraction = () =>
    track.evaluate((bar: HTMLProgressElement) => bar.position);
  await expect(track).toBeVisible();
  await expect.poll(fraction).toBe(0);
  await page.evaluate(() =>
    scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2),
  );
  await expect.poll(fraction).toBeCloseTo(0.5, 2);
  await expect
    .poll(() => track.evaluate((el) => el.getBoundingClientRect().top))
    .toBe(0);
  await page.evaluate(() => {
    document.body.style.paddingBottom = `${document.body.scrollHeight}px`;
  });
  await expect.poll(fraction).toBeLessThan(0.3);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(fraction).toBeCloseTo(1, 2);
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(fraction).toBe(0);
});

for (const path of ["/", "/demos/", "/appendices/scalability-models/"]) {
  test(`a late font does not replace painted headings at ${path}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const gate = Promise.withResolvers<void>();
    const font = "**/assets/fonts/**/latin.woff2";
    await page.route(font, async (route) => {
      await gate.promise;
      await route.continue();
    });
    const requested = page.waitForRequest(font);
    const headingWidths = () =>
      page.locator("h1, .home-main h2").evaluateAll((headings) =>
        headings.map((heading) => {
          const range = document.createRange();
          range.selectNodeContents(heading);
          return range.getBoundingClientRect().width;
        }),
      );
    let before;
    try {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await requested;
      await expect(
        page.getByRole("heading", { level: 1 }).first(),
      ).toBeVisible();
      // Keep the response late enough to miss the browser's optional font window.
      await page.waitForTimeout(500);
      before = await headingWidths();
    } finally {
      gate.resolve();
    }
    await page.evaluate(() => document.fonts.ready);
    expect(await headingWidths()).toEqual(before);
  });
}

for (const width of [390, 1440]) {
  test(`header links keep their position during startup at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    const gate = Promise.withResolvers<void>();
    const permissions = Promise.withResolvers<void>();
    await page.route("**/api/auth/status", async (route) => {
      await permissions.promise;
      await route.fulfill({ json: { admin: true, user: { login: "editor" } } });
    });
    await page.route(
      /\/(?:account|learning-loader)(?:\.[a-f0-9]+)?\.js$/,
      async (route) => {
        await gate.promise;
        await route.continue();
      },
    );
    const header = page.locator(".site-header");
    const navigation = header.getByRole("navigation", { name: "Primary" });
    const account = header.getByRole("button", { name: "Account & settings" });
    const assistant = header.getByRole("button", {
      name: "Study tools",
    });
    const geometry = () =>
      Promise.all(
        [header, navigation, account, assistant].map((element) =>
          element.boundingBox(),
        ),
      );
    let before;
    try {
      await page.goto("/", { waitUntil: "commit" });
      await expect(header).toHaveCSS("border-bottom-width", "1px");
      await expect(account).toBeVisible();
      await expect(assistant).toBeVisible();
      await expect(account).toBeDisabled();
      await expect(assistant).toBeDisabled();
      before = await geometry();
    } finally {
      gate.resolve();
      permissions.resolve();
    }
    await expect(account).toBeEnabled();
    await expect(assistant).toBeEnabled();
    await expect(page.locator("[data-feedback-admin-link]")).toHaveJSProperty(
      "hidden",
      false,
    );
    expect(await geometry()).toEqual(before);
  });
}

for (const collapsed of [false, true]) {
  test(`first chapter layout respects desktop sidebar collapsed=${collapsed}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    if (collapsed)
      await page.addInitScript(() =>
        localStorage.setItem("book-navigation-collapsed", "true"),
      );
    const gate = Promise.withResolvers<void>();
    await page.route("**/*.js", async (route) => {
      await gate.promise;
      await route.continue();
    });
    try {
      await page.goto("/chapters/benchmarking/", { waitUntil: "commit" });
      await expect(page.locator(".chapter-main")).toBeVisible();
      const sidebar = page.locator("[data-book-navigation]");
      await expect(sidebar).toHaveJSProperty("open", !collapsed);
      await expect(sidebar.locator("summary")).toHaveAccessibleName(
        collapsed ? "Show navigation" : "Hide navigation",
      );
      if (!collapsed)
        await expect(
          sidebar.getByRole("navigation").first(),
        ).toHaveAccessibleName("Book contents");
    } finally {
      gate.resolve();
      await page.waitForLoadState("load");
    }
  });
}

for (const width of [390, 320]) {
  test(`public header and settings are keyboard accessible at ${width}px`, async ({
    page,
    browserName,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.route("**/api/auth/status", (route) =>
      route.fulfill({
        json: { available: true, authenticated: false, admin: false },
      }),
    );
    await page.route("**/api/account/status", (route) =>
      route.fulfill({
        json: {
          local: false,
          github: {
            available: true,
            user: null,
            loginUrl: "/api/auth/github/start",
          },
          course: { available: true, emailAvailable: true, user: null },
        },
      }),
    );
    await page.goto("/");
    const header = page.locator(".site-header");
    const nav = header.getByRole("navigation", { name: "Primary" });
    const brand = header.getByRole("link", {
      name: bookTitle,
      exact: true,
    });
    const links = [
      "Contents",
      "Project",
      "Cases",
      "Demos",
      "Concepts",
      "Search",
    ].map((name) => nav.getByRole("link", { name, exact: true }));
    const assistant = header.getByRole("button", {
      name: "Study tools",
      exact: true,
    });
    const settingsButton = header.getByRole("button", {
      name: "Account & settings",
      exact: true,
    });
    await expect(header.getByRole("link", { name: /diary/i })).toHaveCount(0);
    await expect(header.getByRole("combobox", { name: "Theme" })).toHaveCount(
      0,
    );
    await expect(assistant).toBeVisible();
    await expect(settingsButton).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const headerBox = (await header.boundingBox())!;
    if (width === 390) expect(headerBox.height).toBeLessThan(96);
    const logo = brand.getByRole("img", { name: bookTitle, exact: true });
    await expect(logo).toBeVisible();
    await expect
      .poll(() =>
        logo.evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0);

    // On macOS, Option-Tab includes links in Safari’s keyboard navigation.
    const tab =
      browserName === "webkit" && process.platform === "darwin"
        ? "Alt+Tab"
        : "Tab";
    await page.getByRole("link", { name: "Skip to content" }).focus();
    const boxes = [];
    for (const control of [brand, ...links, assistant, settingsButton]) {
      await page.keyboard.press(tab);
      await expect(control).toBeFocused();
      await control.click({ trial: true, timeout: 5_000 });
      const box = (await control.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(box.y + box.height).toBeLessThanOrEqual(
        headerBox.y + headerBox.height,
      );
      boxes.push(box);
    }
    const primary = boxes.slice(0, 1 + links.length);
    const actions = boxes.slice(primary.length);
    expect(
      Math.max(...primary.map((box) => box.y + box.height)),
    ).toBeLessThanOrEqual(Math.min(...actions.map((box) => box.y)));
    for (const row of [primary, actions]) {
      for (const [i, box] of row.slice(1).entries()) {
        const previous = row[i];
        const startsNewLine = box.y >= previous.y + previous.height;
        if (width === 390 || !startsNewLine) {
          expect(box.x).toBeGreaterThanOrEqual(previous.x + previous.width);
        }
      }
    }
    await page.keyboard.press("Enter");
    const settings = page.getByRole("dialog", {
      name: "Account & settings",
      exact: true,
    });
    await expect(
      settings.getByRole("link", { name: "Sign in with GitHub" }),
    ).toBeVisible();
    await expect(
      settings.getByRole("button", { name: "Email me a sign-in link" }),
    ).toBeVisible();
    const picker = settings.getByRole("combobox", {
      name: "Theme",
      exact: true,
    });
    // Tab through the dialog's opening controls to the theme picker.
    for (
      let i = 0;
      i < 3 && !(await picker.evaluate((el) => el === document.activeElement));
      i++
    ) {
      await page.keyboard.press(tab);
    }
    await expect(picker).toBeFocused();
    await page.keyboard.press("d");
    await expect(picker).toHaveValue("dark");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.keyboard.press("Escape");
    await expect(settings).toBeHidden();
    await expect(settingsButton).toBeFocused();
    await assistant.click();
    await header
      .getByRole("button", { name: "Ask the teaching assistant" })
      .click();
    await expect(
      page.getByRole("dialog", { name: "Teaching assistant" }),
    ).toBeVisible();
  });
}

test("the home logo and editorial chapter tools fit on one row at 1104px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1104, height: 800 });
  await page.goto("/chapters/what-is-scalability/");
  const header = page.getByRole("banner");
  const home = header.getByRole("link", { name: bookTitle, exact: true });
  await expect(home).toHaveAttribute("href", "/");
  const controls = [
    home,
    header.getByRole("navigation", { name: "Primary" }),
    header.getByRole("button", { name: "Study tools" }),
    header.getByRole("button", { name: "Account & settings" }),
    header.getByRole("button", { name: "Editorial tools", exact: true }),
  ];
  for (const control of controls) {
    await expect(control).toBeInViewport({ ratio: 1 });
  }
  await page.evaluate(() => document.fonts.ready);
  const boxes = await Promise.all(
    controls.map(async (control) => (await control.boundingBox())!),
  );
  // Controls of different heights should share a horizontal band.
  expect(Math.max(...boxes.map((box) => box.y))).toBeLessThan(
    Math.min(...boxes.map((box) => box.y + box.height)),
  );
  expect((await header.boundingBox())!.height).toBeLessThan(96);
});

test("theme changes work while account status is pending and after it fails", async ({
  page,
}) => {
  let failRequest!: () => void;
  const pending = new Promise<void>((resolve) => {
    failRequest = resolve;
  });
  await page.route("**/api/account/status", async (route) => {
    await pending;
    await route.fulfill({ status: 503 });
  });
  try {
    await page.goto("/");
    const requested = page.waitForRequest("**/api/account/status");
    await page.getByRole("button", { name: "Account & settings" }).click();
    await requested;
    const settings = page.getByRole("dialog", { name: "Account & settings" });
    const picker = settings.getByRole("combobox", { name: "Theme" });
    await picker.selectOption("sepia");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "sepia");
    failRequest();
    await expect(settings.getByRole("status")).toContainText(
      /could not|unavailable/i,
    );
    await expect(picker).toHaveValue("sepia");
    await picker.selectOption("contrast");
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      "contrast",
    );
  } finally {
    failRequest();
  }
});

type ThemeFrame = { theme?: string; scheme: string; background: string };
type ThemeWindow = Window & { themeFrames: ThemeFrame[] };

const scenarios = [
  {
    name: "saved dark",
    stored: "dark",
    system: "light",
    theme: "dark",
    scheme: "dark",
    background: "rgb(18, 21, 20)",
  },
  {
    name: "system dark",
    stored: null,
    system: "dark",
    theme: "dark",
    scheme: "dark",
    background: "rgb(18, 21, 20)",
  },
  {
    name: "saved light overrides system dark",
    stored: "light",
    system: "dark",
    theme: "light",
    scheme: "light",
    background: "rgb(248, 246, 240)",
  },
  {
    name: "saved high contrast",
    stored: "contrast",
    system: "light",
    theme: "contrast",
    scheme: "dark",
    background: "rgb(0, 0, 0)",
  },
  {
    name: "invalid saved theme",
    stored: "unknown",
    system: "dark",
    theme: "dark",
    scheme: "dark",
    background: "rgb(18, 21, 20)",
  },
  {
    name: "unavailable storage",
    stored: null,
    system: "dark",
    theme: "dark",
    scheme: "dark",
    background: "rgb(18, 21, 20)",
  },
] as const;

for (const scenario of scenarios) {
  test(`${scenario.name} is applied before the deferred theme bundle on Concepts`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: scenario.system });
    await page.addInitScript(
      ({ stored, blocked }) => {
        if (stored) localStorage.setItem("theme", stored);
        if (blocked) {
          Object.defineProperty(window, "localStorage", {
            get() {
              throw new DOMException("Storage disabled", "SecurityError");
            },
          });
        }
        const frames: ThemeFrame[] = [];
        (window as ThemeWindow).themeFrames = frames;
        const sample = () => {
          if (
            document.body &&
            getComputedStyle(document.body).getPropertyValue("--bg")
          ) {
            frames.push({
              theme: document.documentElement.dataset.theme,
              scheme: getComputedStyle(document.documentElement).colorScheme,
              background: getComputedStyle(document.body).backgroundColor,
            });
          }
          if (frames.length < 4) requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      },
      {
        stored: scenario.stored,
        blocked: scenario.name === "unavailable storage",
      },
    );
    // Exercise the reported link navigation as well as cold page loads.
    if (scenario.name === "saved dark") {
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    }
    let release!: () => void;
    let requested!: () => void;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    const received = new Promise<void>((resolve) => {
      requested = resolve;
    });
    await page.route(/\/theme(?:\.[a-f0-9]+)?\.js(?:\?|$)/, async (route) => {
      requested();
      await held;
      await route.continue();
    });
    try {
      if (scenario.name === "saved dark") {
        await page.getByRole("link", { name: "Concepts", exact: true }).click({
          noWaitAfter: true,
        });
        await page.waitForURL("**/concepts/", { waitUntil: "commit" });
      } else {
        await page.goto("/concepts/", { waitUntil: "commit" });
      }
      await received;
      await expect(
        page.getByRole("heading", {
          name: "Concept explorer",
          exact: true,
        }),
      ).toBeVisible();
      await page.waitForFunction(
        () => (window as ThemeWindow).themeFrames.length >= 4,
      );
      const frames = await page.evaluate(
        () => (window as ThemeWindow).themeFrames,
      );
      expect(frames).toEqual(
        Array(4).fill({
          theme: scenario.theme,
          scheme: scenario.scheme,
          background: scenario.background,
        }),
      );
      await expect(page.locator("html")).toHaveCSS(
        "background-color",
        scenario.background,
      );
    } finally {
      release();
      await page.waitForLoadState("domcontentloaded");
    }
    await page
      .getByRole("button", { name: "Account & settings", exact: true })
      .click();
    const picker = page
      .getByRole("dialog", { name: "Account & settings" })
      .getByRole("combobox", { name: "Theme", exact: true });
    await expect(picker).toHaveValue(scenario.theme);
    await picker.selectOption("sepia");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "sepia");
    await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(244, 236, 217)",
    );
    if (scenario.name !== "unavailable storage")
      expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe(
        "sepia",
      );
  });
}

test("saved dark sets the browser color scheme before stylesheets arrive", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("theme", "dark"));
  let release!: () => void;
  let requested!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const received = new Promise<void>((resolve) => {
    requested = resolve;
  });
  await page.route(/\.css(?:\?|$)/, async (route) => {
    requested();
    await held;
    await route.continue();
  });
  try {
    await page.goto("/concepts/", { waitUntil: "commit" });
    await received;
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(
      await page.evaluate(() => document.documentElement.style.colorScheme),
    ).toBe("dark");
  } finally {
    release();
    await page.waitForLoadState("domcontentloaded");
  }
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
});
