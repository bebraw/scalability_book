import { EventEmitter } from "node:events";
import { expect, test } from "@playwright/test";
import { mountSavedHighlights } from "../../packages/obsidian-course-diary/saved-highlights.js";

test("the diary highlights cited passages only in its book viewer and follows vault edits", async ({
  page,
  baseURL,
}) => {
  const reading = "/chapters/benchmarking/";
  const address = new URL(reading, baseURL).href;
  const content = `<main id="content"><article class="prose">
    <p id="p-first" data-comment-target="p-first">Measure <strong>all</strong> offered requests. A unique ending.</p>
    <form><label>Feedback type<input></label></form>
    <p id="p-second" data-comment-target="p-second">Measure <em>all</em> offered requests. A second ending.</p>
    <p id="p-third" data-comment-target="p-third">Another paragraph.</p>
  </article></main>`;
  await page.route(address, (route) =>
    route.fulfill({ contentType: "text/html", body: content }),
  );
  await page.goto(address);
  const publicQuote = "all offered requests.";
  const privateText = "SYNTHETIC_PRIVATE_OBSERVATION";
  const quote = (text: string, anchor: string) =>
    `> ${text}\n\n[Book source](https://scalableweb.dev${reading}#${anchor})`;
  const note = {
    path: "01 - Establish/Lecture 1 - Scalability.md",
    extension: "md",
    text: quote("all offered requests\\.", "p-second") + "\n\n" + privateText,
  };
  const notes = [note];
  const scripts: string[] = [];
  const guest = Object.assign(new EventTarget(), {
    getURL: () => page.url(),
    async executeJavaScript(script: string) {
      scripts.push(script);
      return page.evaluate(script);
    },
  });
  const leaf = {
    view: { containerEl: { querySelector: () => guest } },
  };
  const vault = new EventEmitter();
  const workspace = new EventEmitter();
  const cleanups: (() => void)[] = [];
  const listen =
    (emitter: EventEmitter) =>
    (event: string, handler: (...args: unknown[]) => void) => {
      emitter.on(event, handler);
      return () => emitter.off(event, handler);
    };
  const plugin = {
    app: {
      vault: {
        on: listen(vault),
        getMarkdownFiles: () => notes,
        getAbstractFileByPath: (path: string) =>
          notes.find((file) => file.path === path),
        cachedRead: async (file: typeof note) => file.text,
      },
      workspace: {
        on: listen(workspace),
        getLeavesOfType: () => [leaf],
        onLayoutReady: (ready: () => void) => ready(),
      },
    },
    register: (cleanup: () => void) => cleanups.push(cleanup),
    registerEvent: (unsubscribe: () => void) => cleanups.push(unsubscribe),
  };
  const painted = () =>
    page.evaluate(() => {
      const marked = new Map<string, string>();
      for (const highlight of CSS.highlights.values()) {
        for (const range of highlight) {
          const paragraph =
            range.startContainer.parentElement?.closest("p")?.id ?? "";
          marked.set(
            paragraph,
            (marked.get(paragraph) || "") + range.toString(),
          );
        }
      }
      return [...marked];
    });
  // The host window belongs to Obsidian. Its guest uses a real Chromium
  // document below; workspace and guest attachment are explicit fixture events.
  const observer = Object.getOwnPropertyDescriptor(
    globalThis,
    "MutationObserver",
  );
  Object.defineProperty(globalThis, "MutationObserver", {
    configurable: true,
    value: class {
      observe() {}
      disconnect() {}
    },
  });
  try {
    mountSavedHighlights(plugin);
    // Both paragraphs contain these words. Only the cited paragraph is marked,
    // including the part of its quote inside the nested emphasis.
    await expect.poll(painted).toEqual([["p-second", publicQuote]]);
    await expect(page.locator("#p-second em")).toHaveText("all");

    // The selection crosses a paragraph boundary. The open form between
    // the two passages belongs to the interface and has no highlight.
    note.text =
      quote("A unique ending\\.\n>\n> Measure all", "p-first") +
      "\n\n" +
      privateText;
    vault.emit("modify", note);
    const acrossParagraphs = [
      ["p-first", "A unique ending."],
      ["p-second", "Measure all"],
    ];
    const paintedWords = async () =>
      (await painted()).filter(([, text]) => text.trim());
    await expect.poll(paintedWords).toEqual(acrossParagraphs);

    const unrelated = "https://example.invalid" + reading;
    await page.route(unrelated, (route) =>
      route.fulfill({ contentType: "text/html", body: content }),
    );
    await page.goto(unrelated);
    const previousCalls = scripts.length;
    guest.dispatchEvent(new Event("dom-ready"));
    expect(await painted()).toEqual([]);
    expect(scripts).toHaveLength(previousCalls);

    // Returning reconstructs the marker in the new book document.
    await page.goto(address);
    guest.dispatchEvent(new Event("dom-ready"));
    await expect.poll(paintedWords).toEqual(acrossParagraphs);

    notes.length = 0;
    vault.emit("delete", note);
    await expect.poll(painted).toEqual([]);
    expect(
      scripts.some(
        (script) => script.includes(privateText) || script.includes(note.path),
      ),
    ).toBe(false);
    expect(scripts.some((script) => script.includes(publicQuote))).toBe(false);
  } finally {
    for (const cleanup of cleanups) cleanup();
    if (observer)
      Object.defineProperty(globalThis, "MutationObserver", observer);
    else Reflect.deleteProperty(globalThis, "MutationObserver");
  }
});
