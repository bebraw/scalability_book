import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire, isBuiltin } from "node:module";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { webcrypto } from "node:crypto";
import * as http from "node:http";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { buildCourseDiaryPlugin } from "../scripts/lib/course-diary-download.ts";
import {
  canonicalBookOrigin,
  localizeBookLinks,
} from "../scripts/lib/starter-book-links.ts";
import {
  obsidianCompanionAddress,
  obsidianCompanionPort,
} from "../shared/learning-connection.ts";
import { teachingPolicyIdentity } from "../shared/learning-agent.ts";
import {
  citedHighlights,
  highlightRanges,
} from "../packages/obsidian-course-diary/saved-highlights.js";

const previewOrigin =
  "https://class-pilot-scalability-book.survivejs.workers.dev";
const source = await buildCourseDiaryPlugin(process.cwd(), previewOrigin);
const loadBuiltin = createRequire(import.meta.url);

test("saved highlights recover the literal book selection and ignore uncited or fenced diary text", () => {
  const link =
    "[Book source](https://scalableweb.dev/chapters/benchmarking/#p-requests)";
  const content = [
    "A private observation.",
    "",
    "> Count \\*all\\* requests\\.",
    "> Then compare p95\\.",
    "",
    link,
    "",
    "> A private blockquote with no citation.",
    "",
    "A different paragraph.",
    link,
    "",
    "~~~md",
    "> Fenced example.",
    "",
    link,
    "~~~",
    "",
    "> A quote from another site.",
    "",
    "[Book source](https://example.invalid/chapters/benchmarking/#p-requests)",
  ];
  assert.deepEqual(
    citedHighlights(content.join("\r\n")).map(({ path, anchor, text }) => ({
      path,
      anchor,
      text: text.replaceAll("\r\n", "\n"),
    })),
    [
      {
        path: "/chapters/benchmarking/",
        anchor: "p-requests",
        text: "Count *all* requests.\nThen compare p95.",
      },
    ],
  );
});

test("ambiguous or stale citations never mark a different passage that happens to match", () => {
  const chunks = [
    {
      anchor: "p-1",
      blockStart: true,
      text: "Measure all requests. Measure all requests.",
    },
    { anchor: "p-2", blockStart: true, text: "Measure " },
    { anchor: "p-2", blockStart: false, text: "all requests." },
  ];
  for (const anchor of ["p-1", "p-removed", ""]) {
    assert.deepEqual(
      highlightRanges(chunks, [{ anchor, text: "all requests." }]),
      [],
    );
  }
  assert.deepEqual(
    highlightRanges(chunks, [{ anchor: "p-2", text: "Measure all" }]),
    [[1, 0, 2, 3]],
  );
});

test("standalone discussion opens the cited passage without starting the built-in provider", async () => {
  const h = diary();
  const reading = "/chapters/benchmarking/";
  h.webViewer(previewOrigin + reading);
  h.select(
    "01 - Establish/Lecture 3 - Measurement and evidence.md",
    "Which requests count?",
    `> Which requests count?\n\n[Book source](https://scalableweb.dev${reading}#which-requests-counted)\n\nPrivate notes`,
  );
  await h.run("discuss");
  h.ui.get("textarea").value = "My reviewed question";
  await h.click("Use a standalone companion");
  assert.deepEqual(h.external, [
    previewOrigin +
      reading +
      "?assistant=1&diaryTA=standalone#which-requests-counted",
  ]);
  assert.equal(h.clipboard, "My reviewed question");
  assert.equal(h.inputs.size, 0);
  assert.equal(h.run("stop-obsidian-ta"), false);
  h.unload();
});

test("the distributed desktop plugin connects a reviewed reading and retains a first TA reply in private storage", async (t) => {
  const home = await mkdtemp(path.join(tmpdir(), "obsidian-ta-"));
  const model = "synthetic-course-model";
  const key = "synthetic-course-key";
  const reply = "Which offered requests were still waiting at the end?";
  const calls: { url: string; auth?: string; body: string }[] = [];
  let delayDiscovery: (() => void) | undefined;
  const provider = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    calls.push({
      url: req.url!,
      auth: req.headers.authorization,
      body: Buffer.concat(chunks).toString(),
    });
    if (delayDiscovery && req.url === "/v1/models") {
      delayDiscovery();
      return;
    }
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify(
        req.url === "/v1/models"
          ? { data: [{ id: model }] }
          : {
              model,
              choices: [
                {
                  finish_reason: "stop",
                  message: { role: "assistant", content: reply },
                },
              ],
            },
      ),
    );
  });
  provider.listen(0, "127.0.0.1");
  await once(provider, "listening");
  const address = provider.address();
  assert.ok(address && typeof address === "object");
  const h = diary({
    desktop: { home, provider: new URL("http://127.0.0.1:" + address.port) },
  });
  async function stop() {
    const before = h.notices.length;
    if (h.run("stop-obsidian-ta")) {
      const deadline = Date.now() + 2000;
      while (!h.notices.slice(before).includes("Obsidian TA stopped.")) {
        assert.ok(
          Date.now() < deadline,
          "Timed out stopping the plugin's companion",
        );
        await delay(10);
      }
    }
  }
  t.after(async () => {
    await stop();
    h.unload();
    await new Promise<void>((resolve) => provider.close(() => resolve()));
    await rm(home, { recursive: true, force: true });
  });
  const question = "Which requests should I count?";
  const privateText = "Unselected private details about the team.";
  const reading = "/chapters/benchmarking/";
  h.webViewer(previewOrigin + reading);
  h.select(
    "02 - Challenge/Lecture 6 - Assumptions under pressure.md",
    question,
    "> " +
      question +
      "\n\n[Book source](https://scalableweb.dev" +
      reading +
      "#which-requests-counted)\n\n" +
      privateText,
  );
  const menu = h.editorMenu();
  assert.deepEqual([...h.commands.keys()].sort(), [
    "discuss",
    "initial-thinking",
    "portfolio",
    "stop-obsidian-ta",
  ]);
  await menu.get("Discuss with the course TA")!();
  assert.equal(h.ui.get("textarea").value.trim(), question);
  const reviewed = question + " How would I check them?";
  h.ui.get("textarea").value = reviewed;
  await h.click("Use OpenAI in Obsidian");
  h.inputs.get("OpenAI model")!.value = model;
  h.inputs.get("OpenAI API key")!.value = key;
  await h.click("Start TA and open reading");
  assert.deepEqual(
    h.external,
    [previewOrigin + reading + "?assistant=1&diaryTA=1#which-requests-counted"],
    h.notices.join("\n"),
  );
  assert.equal(h.clipboard, reviewed);
  assert.deepEqual(Object.entries(h.settings), [["taModel", model]]);
  assert.deepEqual([...h.secrets.values()], [key]);
  assert.deepEqual(
    calls.map((call) => call.url),
    ["/v1/models"],
  );
  let token = "";
  async function call(endpoint: string, body?: object, origin = previewOrigin) {
    return new Promise<Response>((resolve, reject) => {
      const req = http.request(
        obsidianCompanionAddress + endpoint,
        {
          port: h.port,
          method: body ? "POST" : "GET",
          headers: {
            Host: new URL(obsidianCompanionAddress).host,
            Origin: origin,
            ...(body ? { "Content-Type": "application/json" } : {}),
            ...(token ? { Authorization: "Bearer " + token } : {}),
          },
        },
        async (res) => {
          const chunks = [];
          for await (const chunk of res) chunks.push(chunk);
          resolve(
            new Response(Buffer.concat(chunks).toString(), {
              status: res.statusCode,
            }),
          );
        },
      );
      req.once("error", reject);
      req.end(body ? JSON.stringify(body) : undefined);
    });
  }
  assert.equal(
    (await call("/connect", {}, "https://scalableweb.dev")).status,
    403,
  );
  token = (await (await call("/connect", {})).json()).token;
  assert.ok(token);
  const status = await (await call("/status")).json();
  assert.equal(status.provider, "OpenAI API");
  assert.deepEqual(status.teaching.policy, teachingPolicyIdentity);
  assert.ok(status.storage.startsWith(home + path.sep));
  const start = await call("/agent/conversations", {
    source: {
      url: previewOrigin + reading,
      kind: "page",
      title: "Synthetic reading",
      anchor: "",
      excerpt: "",
      revision: null,
      conceptIds: [],
    },
  });
  const conversation = await start.json();
  assert.equal(start.status, 201, JSON.stringify(conversation));
  const endpoint = "/agent/conversations/" + conversation.id;
  const sent = await call(endpoint, {
    text: h.clipboard,
    mode: "explanation",
    noteIds: [],
    browserId: webcrypto.randomUUID(),
  });
  assert.equal(sent.status, 202, await sent.text());
  const deadline = Date.now() + 3000;
  for (;;) {
    const updated = await (await call(endpoint)).json();
    if (updated.state === "idle") {
      assert.equal(
        updated.messages.at(-1).text,
        reply,
        JSON.stringify(updated),
      );
      break;
    }
    assert.ok(Date.now() < deadline, JSON.stringify(updated));
    await delay(20);
  }
  assert.deepEqual(
    calls.map((call) => call.url),
    ["/v1/models", "/v1/chat/completions"],
  );
  for (const call of calls) assert.equal(call.auth, "Bearer " + key);
  const payload = JSON.parse(calls[1]!.body);
  assert.equal(payload.model, model);
  assert.ok(calls[1]!.body.includes(question));
  assert.ok(calls[1]!.body.includes("Distinguish authored claims"));
  for (const text of [key, privateText])
    assert.ok(!calls[1]!.body.includes(text));
  // A running TA opens the reading directly. A blocked clipboard leaves the reviewed
  // question available for manual copy before the browser opens.
  h.blockClipboard();
  await h.run("discuss");
  h.ui.get("textarea").value = "A second, reviewed question.";
  await h.click("Use OpenAI in Obsidian");
  assert.equal(h.ui.get("title"), "Copy your reviewed question");
  assert.equal(h.ui.get("textarea").value, "A second, reviewed question.");
  assert.equal(h.external.length, 1);
  await h.click("Open reading");
  assert.equal(h.external.at(1), h.external[0]);
  assert.equal(
    calls.filter((call) => call.url === "/v1/chat/completions").length,
    1,
  );
  await stop();
  assert.equal(h.run("stop-obsidian-ta"), false);
  await h.run("discuss");
  await h.click("Use OpenAI in Obsidian");
  assert.equal(h.inputs.get("OpenAI model")!.value, model);
  h.inputs.get("OpenAI API key")!.value = "";
  await h.click("Start TA and open reading");
  await h.click("Open reading");
  token = (await (await call("/connect", {})).json()).token;
  assert.equal(
    (await (await call(endpoint)).json()).messages.at(-1).text,
    reply,
  );
  await stop();

  // Unloading while the provider is still checking this account must release
  // the lock, discard pending settings and leave the reading closed.
  await h.run("discuss");
  await h.click("Use OpenAI in Obsidian");
  h.inputs.get("OpenAI model")!.value = "pending-model";
  h.inputs.get("OpenAI API key")!.value = "pending-key";
  const discovering = new Promise<void>((resolve) => {
    delayDiscovery = resolve;
  });
  const opening = h.click("Start TA and open reading");
  await discovering;
  h.unload();
  await opening;
  assert.equal(h.external.length, 3);
  assert.deepEqual(Object.entries(h.settings), [["taModel", model]]);
  assert.deepEqual([...h.secrets.values()], [key]);
  assert.equal(h.run("stop-obsidian-ta"), false);
});

// Obsidian supplies its CommonJS API at runtime. Run its shipping entry point
// against an in-memory vault so these tests cannot touch someone's notes.
function diary({
  bookOrigin = canonicalBookOrigin,
  desktop = undefined,
}: {
  bookOrigin?: string;
  desktop?: { home: string; provider: URL };
} = {}) {
  const notices: string[] = [];
  const external: string[] = [];
  const files = new Map<string, TFile>();
  const commands = new Map();
  const editorMenus = new Set<
    (menu: unknown, editor: Editor, view: MarkdownView) => void
  >();
  const cleanups: (() => void)[] = [];
  const ui = new Map();
  const inputs = new Map<string, { value?: string }>();
  const secrets = new Map<string, string>();
  let settings = {};
  let port = 0;
  let modal: Modal;
  let active: MarkdownView;
  let clipboard = "";
  let clipboardWritable = true;
  const paragraphs: string[] = [];

  class Modal {
    declare onOpen?: () => void;
    declare onClose?: () => void;
    titleEl = { setText: (title: string) => ui.set("title", title) };
    contentEl = {
      createEl: (tag: string, options: { text?: string } = {}) => {
        if (tag === "p" && options.text) paragraphs.push(options.text);
        const node = {
          focus() {},
          select() {},
          ...options,
          createEl: (child: string, attributes?: { text?: string }) => {
            const result = this.contentEl.createEl(child, attributes);
            if (tag === "label" && child === "input" && options.text)
              inputs.set(options.text, result);
            return result;
          },
          addEventListener: (_name: string, action: () => void) =>
            ui.set(options.text, action),
        };
        ui.set(tag, node);
        return node;
      },
      empty: () => {
        if (modal === this) ui.clear();
      },
    };
    open() {
      modal = this;
      paragraphs.length = 0;
      ui.clear();
      this.onOpen?.();
    }
    close() {
      this.onClose?.();
    }
  }
  class FuzzySuggestModal extends Modal {
    declare getItems: () => { number: number }[];
    declare getItemText: (item: { number: number }) => string;
    declare onChooseItem: (item: { number: number }) => Promise<void>;
    setPlaceholder() {}
  }
  class Notice {
    constructor(message: string) {
      notices.push(message);
    }
  }
  class Plugin {
    manifest = { version: "test" };
    loadData() {
      return Promise.resolve(settings);
    }
    saveData(value: object) {
      settings = value;
      return Promise.resolve();
    }
    register(cleanup: () => void) {
      cleanups.push(cleanup);
    }
    registerEvent(unsubscribe: () => void) {
      this.register(unsubscribe);
    }
    addCommand(command: { id: string }) {
      commands.set(command.id, command);
    }
  }
  class TFile {
    path: string;
    text: string;
    constructor(path: string, text: string) {
      this.path = path;
      this.text = text;
    }
  }
  type Editor = {
    getValue(): string;
    getSelection(): string;
    getCursor(side: string): number;
    posToOffset(position: number): number;
    offsetToPos(offset: number): number;
    replaceRange(body: string, offset: number): void;
  };
  class MarkdownView {
    file: TFile;
    editor: Editor;
    constructor(file: TFile, editor: Editor) {
      this.file = file;
      this.editor = editor;
    }
    getMode() {
      return "source";
    }
  }
  const leaves: object[] = [];
  const app = {
    metadataCache: {
      resolvedLinks: {} as Record<string, Record<string, number>>,
    },
    secretStorage: {
      getSecret: (key: string) => secrets.get(key),
      setSecret: (key: string, value: string) => secrets.set(key, value),
    },
    vault: {
      getMarkdownFiles: () =>
        [...files.values()].filter((file) => file.path.endsWith(".md")),
      cachedRead: async (file: TFile) => file.text,
      on: () => () => {},
      adapter: {
        getBasePath: () => {
          assert.ok(desktop);
          return desktop.home;
        },
      },
      getAbstractFileByPath: (path: string) => files.get(path),
      read: async (file: TFile) => file.text,
      process: async (file: TFile, edit: (text: string) => string) => {
        file.text = edit(file.text);
      },
      create: async (path: string, text: string) => {
        assert.ok(!files.has(path));
        const file = new TFile(path, text);
        files.set(path, file);
        return file;
      },
    },
    workspace: {
      onLayoutReady: (ready: () => void) => ready(),
      on: (event: string, handle: () => void) => {
        if (event === "editor-menu") editorMenus.add(handle);
        return () => editorMenus.delete(handle);
      },
      getActiveViewOfType: () => active,
      getLeavesOfType: (type: string) => (type === "webviewer" ? leaves : []),
    },
  };
  const obsidian = {
    Plugin,
    MarkdownView,
    TFile,
    Modal,
    FuzzySuggestModal,
    Notice,
  };
  const module: { exports?: new () => { app: typeof app; onload(): void } } =
    {};
  runInNewContext(source, {
    module,
    URL,
    TextEncoder,
    process: Object.assign(Object.create(process), {
      env: {
        ...process.env,
        XDG_DATA_HOME: desktop?.home,
        LOCALAPPDATA: desktop?.home,
      },
    }),
    Headers,
    Response,
    Request,
    ReadableStream,
    AbortController,
    AbortSignal,
    Buffer,
    Uint8Array,
    setTimeout,
    clearTimeout,
    structuredClone,
    crypto: webcrypto,
    require: (name: string) => {
      if (name === "obsidian") return obsidian;
      if (name === "node:os" && desktop)
        return { ...loadBuiltin(name), homedir: () => desktop.home };
      if (name === "node:http" && desktop)
        return {
          ...http,
          // Run the shipped host on an ephemeral socket during tests so a real
          // Obsidian vault can keep its own listener and data directory.
          createServer: (handler: http.RequestListener) => {
            const server = http.createServer(handler);
            const listen = server.listen.bind(server);
            server.listen = ((requested: number, host: string) => {
              assert.equal(requested, obsidianCompanionPort);
              assert.equal(host, "127.0.0.1");
              server.once("listening", () => {
                const address = server.address();
                assert.ok(address && typeof address === "object");
                port = address.port;
              });
              return listen(0, host);
            }) as typeof server.listen;
            return server;
          },
        };
      if (name === "node:https")
        return {
          request: (
            url: URL,
            options: http.RequestOptions,
            callback: (res: http.IncomingMessage) => void,
          ) => {
            assert.ok(desktop);
            assert.equal(url.origin, "https://api.openai.com");
            assert.ok(
              ["/v1/models", "/v1/chat/completions"].includes(url.pathname),
            );
            return http.request(
              new URL(url.pathname, desktop.provider),
              options,
              callback,
            );
          },
        };
      if (isBuiltin(name)) return loadBuiltin(name);
      assert.equal(name, "electron");
      return {
        shell: {
          openExternal: async (url: string) => {
            external.push(url);
          },
        },
      };
    },
    navigator: {
      clipboard: {
        writeText: async (text: string) => {
          if (!clipboardWritable) throw new Error("Clipboard blocked");
          clipboard = text;
        },
      },
    },
  });
  assert.ok(module.exports);
  const plugin = new module.exports();
  plugin.app = app;
  plugin.onload();
  function addNote(filePath: string, text: string) {
    const file = new TFile(filePath, text);
    files.set(filePath, file);
    return file;
  }
  const starter = "docs/diary-pilot";
  for (const filename of readdirSync(starter, { recursive: true })) {
    if (filename.endsWith(".md"))
      addNote(
        filename.split(path.sep).join("/"),
        localizeBookLinks(
          readFileSync(path.join(starter, filename)),
          bookOrigin,
        ).toString("utf8"),
      );
  }
  return {
    files,
    addNote,
    resolvedLinks: app.metadataCache.resolvedLinks,
    get port() {
      return port;
    },
    inputs,
    secrets,
    get settings() {
      return settings;
    },
    notices,
    external,
    commands,
    paragraphs,
    blockClipboard() {
      clipboardWritable = false;
    },
    ui,
    get clipboard() {
      return clipboard;
    },
    set clipboard(text: string) {
      clipboard = text;
    },
    unload() {
      cleanups.forEach((cleanup) => cleanup());
    },
    webViewer(current: string) {
      const containerEl = {
        querySelector: (tag: string) =>
          tag === "webview" ? { getURL: () => current } : null,
      };
      const leaf = { view: { containerEl } };
      leaves.push(leaf);
      return {
        close() {
          leaves.splice(leaves.indexOf(leaf), 1);
        },
      };
    },
    run: (id: string) => {
      const command = commands.get(id);
      if (command.checkCallback) return command.checkCallback(false);
      return command.callback
        ? command.callback()
        : command.editorCallback(active.editor, active);
    },
    editorMenu() {
      const actions = new Map<string, () => Promise<void>>();
      const menu = {
        addItem(build: (item: typeof menuItem) => void) {
          build(menuItem);
        },
      };
      const menuItem = {
        title: "",
        setTitle(title: string) {
          this.title = title;
          return this;
        },
        setIcon() {
          return this;
        },
        onClick(action: () => Promise<void>) {
          actions.set(this.title, action);
        },
      };
      editorMenus.forEach((handler) => handler(menu, active.editor, active));
      return actions;
    },
    selectLecture: (label: string) => {
      const picker = modal;
      assert.ok(picker instanceof FuzzySuggestModal);
      const item = picker
        .getItems()
        .find((lecture) => picker.getItemText(lecture) === label);
      assert.ok(item, `Missing lecture choice: ${label}`);
      return picker.onChooseItem(item);
    },
    click: (label: string) => ui.get(label)(),
    select(path: string, selection: string, extra = "") {
      const file = files.get(path)!;
      let text = extra ? file.text + "\n" + extra : file.text;
      const from = text.indexOf(selection);
      assert.ok(from !== -1);
      active = new MarkdownView(file, {
        getValue: () => text,
        getSelection: () => selection,
        getCursor: (side: string) =>
          side === "from" ? from : from + selection.length,
        posToOffset: (position: number) => position,
        offsetToPos: (offset: number) => offset,
        replaceRange: (body: string, offset: number) => {
          text = text.slice(0, offset) + body + text.slice(offset);
        },
      });
      return active.editor;
    },
  };
}

test("a phase portfolio draft receives only the approved selection and survives a repeated export", async () => {
  const h = diary();
  const selection = "We measured cold reads before setting the TTL.";
  h.select(
    "03 - Compare/Lecture 9 - Engineering judgment.md",
    selection,
    "Private meeting notes.\n\n## Later reflection\n" + selection,
  );
  const path = "Portfolio - Compare.md";
  await h.run("portfolio");
  assert.ok(!h.files.has(path));
  await h.click("Add to private draft");
  const draft = h.files.get(path)!;
  assert.match(draft.text, /Course lecture 9 · Portfolio lecture 3/);
  assert.ok(draft.text.includes(selection));
  assert.ok(!draft.text.includes("Private meeting"));
  draft.text += "\nA follow-up I added myself.\n";
  const original = draft.text;
  await h.run("portfolio");
  await h.click("Add to private draft");
  assert.equal(draft.text, original);
  const reflection = "I now check the cost of stale reads before caching.";
  h.select("03 - Compare/Lecture 10 - Looking back.md", reflection, reflection);
  await h.run("portfolio");
  await h.click("Add to private draft");
  assert.ok(draft.text.startsWith(original));
  assert.match(draft.text, /Course lecture 10 · Portfolio lecture 4/);
  assert.ok(draft.text.includes(reflection));
});

for (const kind of ["highlight", "exercise"]) {
  test(`TA and portfolio use the second copied ${kind} for the student's observation`, async () => {
    const h = diary();
    const file = h.files.get("01 - Establish/Lecture 1 - Scalability.md")!;
    const first = "https://scalableweb.dev/chapters/scaling/#recovery";
    const second =
      "https://scalableweb.dev/chapters/benchmarking/#which-requests-counted";
    const passage = (title: string, source: string) =>
      kind === "highlight"
        ? `> ${title}\n\n[Book source](${source})`
        : `### ${title}\n\nExercise version 1 · [Book source](${source})`;
    const thought = "I would include the requests that timed out.";
    h.select(
      file.path,
      thought,
      [
        passage("Recovery time", first),
        "I measured time to recover.",
        passage("Request counts", second),
        thought,
      ].join("\n\n"),
    );

    await h.run("discuss");
    const destination = new URL(second);
    destination.search = "?assistant=1";
    assert.ok(h.paragraphs.includes(`Lecture 1 · ${destination.href}`));
    await h.run("portfolio");
    await h.click("Add to private draft");
    const draft = h.files.get("Portfolio - Establish.md")!.text;
    assert.ok(draft.includes(`${thought}\n\n[Lecture reading](${second})`));
  });
}

test("a linked exercise uses its lecture for TA, peer and portfolio review", async () => {
  const h = diary();
  const thought = "I would count the abandoned requests.";
  const practice = h.addNote(
    "01 - Establish/Mean and tail latency.md",
    thought,
  );
  const measurement = "01 - Establish/Lecture 3 - Measurement and evidence.md";
  h.resolvedLinks[measurement] = { [practice.path]: 1 };
  h.select(practice.path, thought);
  await h.run("discuss");
  assert.ok(
    h.paragraphs.includes(
      "Lecture 3 · https://scalableweb.dev/chapters/benchmarking/?assistant=1#which-requests-counted",
    ),
  );
  await h.run("initial-thinking");
  assert.equal(
    h.ui.get("input").value,
    "https://scalableweb.dev/chapters/benchmarking/#which-requests-counted",
  );
  await h.run("portfolio");
  assert.match(h.ui.get("pre").text, /Course lecture 3 · Portfolio lecture 3/);
  assert.ok(!h.files.has("Portfolio - Establish.md"));

  // A student can also link from their exercise note to the lecture.
  delete h.resolvedLinks[measurement];
  h.resolvedLinks[practice.path] = { [measurement]: 1 };
  practice.text +=
    "\n\n[Book source](https://scalableweb.dev/chapters/benchmarking/#exercise-measurement-prediction)";
  h.select(practice.path, thought);
  await h.run("discuss");
  assert.ok(
    h.paragraphs.includes(
      "Lecture 3 · https://scalableweb.dev/chapters/benchmarking/?assistant=1#exercise-measurement-prediction",
    ),
  );
  await h.run("initial-thinking");
  assert.equal(
    h.ui.get("input").value,
    "https://scalableweb.dev/chapters/benchmarking/#exercise-measurement-prediction",
  );
});

test("an unlinked or ambiguously linked phase note keeps a source or gets an explicit lecture choice", async () => {
  const h = diary();
  const thought = "I would count the abandoned requests.";
  const loose = h.addNote("01 - Establish/Scratch.md", thought);
  h.select(loose.path, thought);
  await h.run("discuss");
  await h.selectLecture("Lecture 4 - Web architecture · Challenge");
  assert.ok(
    h.paragraphs.includes(
      "Lecture 4 · https://scalableweb.dev/chapters/architecture/?assistant=1",
    ),
  );
  h.resolvedLinks["01 - Establish/Lecture 1 - Scalability.md"] = {
    [loose.path]: 1,
  };
  h.resolvedLinks["01 - Establish/Lecture 3 - Measurement and evidence.md"] = {
    [loose.path]: 1,
  };
  await h.run("initial-thinking");
  assert.equal(h.ui.get("input").value, "");
  await h.run("portfolio");
  await h.selectLecture("Lecture 3 - Measurement and evidence · Establish");
  assert.ok(!h.files.has("Portfolio - Establish.md"));
  assert.match(h.ui.get("pre").text, /Course lecture 3 · Portfolio lecture 3/);
  await h.click("Add to private draft");
  assert.match(
    h.files.get("Portfolio - Establish.md")!.text,
    /Course lecture 3 · Portfolio lecture 3/,
  );

  loose.text +=
    "\n\n[Book source](https://scalableweb.dev/chapters/scaling/#recovery)";
  h.select(loose.path, thought);
  await h.run("discuss");
  assert.ok(
    h.paragraphs.includes(
      "https://scalableweb.dev/chapters/scaling/?assistant=1#recovery",
    ),
  );
  assert.equal(h.ui.get("textarea").value.trim(), thought);
  assert.deepEqual(h.external, []);
  loose.text +=
    "\n\n## A different investigation\n\nWhat would happen with no cache?";
  h.select(loose.path, "What would happen with no cache?");
  await h.run("initial-thinking");
  assert.equal(
    h.ui.get("input").value,
    "",
    "A URL in a different section does not supply the peer discussion for this selection.",
  );
  await h.run("portfolio");
  await h.selectLecture("Lecture 4 - Web architecture · Challenge");
  assert.match(
    h.ui.get("pre").text,
    /https:\/\/scalableweb.dev\/chapters\/architecture\//,
  );
  assert.doesNotMatch(h.ui.get("pre").text, /scaling\/#recovery/);
});

test("a fresh preview or local lecture keeps discussions on its book and portfolio links shareable", async () => {
  const reading = "/chapters/what-is-scalability/";
  const highlighted = "/chapters/benchmarking/#which-requests-counted";
  for (const origin of [previewOrigin, "http://127.0.0.1:3000"]) {
    const h = diary({ bookOrigin: origin });
    const file = h.files.get("01 - Establish/Lecture 1 - Scalability.md")!;
    const reflection = "I would measure the first request.";
    file.text += "\n\n" + reflection;
    h.select(file.path, reflection);
    await h.run("discuss");
    assert.ok(
      h.paragraphs.includes("Lecture 1 · " + origin + reading + "?assistant=1"),
    );
    await h.run("portfolio");
    await h.click("Add to private draft");
    assert.ok(
      h.files
        .get("Portfolio - Establish.md")!
        .text.includes(
          "[Lecture reading](https://scalableweb.dev" + reading + ")",
        ),
    );
    const quote = "Count the offered requests.";
    file.text +=
      "\n\n> " +
      quote +
      "\n\n[Book source](https://scalableweb.dev" +
      highlighted +
      ")";
    h.select(file.path, quote);
    await h.run("discuss");
    assert.ok(
      h.paragraphs.includes(
        "Lecture 1 · " + origin + highlighted.replace("#", "?assistant=1#"),
      ),
    );
    await h.run("initial-thinking");
    assert.equal(h.ui.get("input").value, origin + highlighted);
  }
});

test("another branch's reading cannot start the TA or become portfolio attribution", async () => {
  const h = diary();
  const file = h.files.get("01 - Establish/Lecture 1 - Scalability.md")!;
  file.text = file.text.replace(
    "https://scalableweb.dev",
    "https://other-scalability-book.survivejs.workers.dev",
  );
  h.select(file.path, "Would you keep the cache?");
  await h.run("discuss");
  assert.match(h.notices.at(-1) ?? "", /public course reading link/);
  await h.run("portfolio");
  await h.click("Add to private draft");
  assert.doesNotMatch(
    h.files.get("Portfolio - Establish.md")!.text,
    /Lecture reading/,
  );
});

test("a saved diary selection opens the reviewed paragraph with only opaque attempt references", async () => {
  const h = diary();
  const file = h.files.get(
    "02 - Challenge/Lecture 5 - Development friction.md",
  )!;
  const thought = "I expect the queue to drain more slowly.";
  const paragraph =
    "https://scalableweb.dev/chapters/benchmarking/#p-count-all-requests";
  const editor = h.select(
    file.path,
    thought,
    "> Count all offered requests.\n\n[Book source](" +
      paragraph +
      ")\n\n" +
      thought +
      "\n\nA confidential observation about my team.",
  );
  h.clipboard = "existing clipboard";
  const action = h.editorMenu().get("Use as my initial thinking");
  assert.ok(action);
  await action();
  assert.equal(h.ui.get("blockquote").text, thought);
  assert.equal(h.ui.get("input").value, paragraph);
  assert.deepEqual(h.external, []);
  await h.click("Open class discussion");
  assert.match(h.notices.at(-1)!, /Save this note/);
  assert.deepEqual(h.external, []);

  // The editor normalizes newlines; the original file can have CRLF.
  file.text = editor.getValue().replaceAll("\n", "\r\n");
  await h.click("Open class discussion");
  assert.equal(h.clipboard, "existing clipboard");
  assert.equal(h.external.length, 1);
  const destination = new URL(h.external[0]!);
  const [anchor, references] = destination.hash.split("&diaryAttempt=");
  assert.equal(destination.search, "?inquiry=1");
  assert.equal(destination.origin + destination.pathname + anchor, paragraph);
  const ids = references!.split(".");
  assert.equal(ids.length, 2);
  assert.notEqual(ids[0], ids[1]);
  for (const id of ids)
    assert.match(
      id,
      /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
    );
});

test("a student's own reflection heading can start peer discussion for that lecture's reading", async () => {
  const h = diary();
  const file = h.files.get("01 - Establish/Lecture 1 - Scalability.md")!;
  const thought = "The cached case took longer on the first request.";
  const editor = h.select(
    file.path,
    thought,
    "## A later reflection\n\n" + thought,
  );
  file.text = editor.getValue();
  await h.run("initial-thinking");
  assert.equal(
    h.ui.get("input").value,
    "https://scalableweb.dev/chapters/what-is-scalability/",
  );
});

test("peer handoff validates the edited source and rechecks the saved passage at confirmation", async () => {
  const h = diary();
  const file = h.files.get("01 - Establish/Lecture 1 - Scalability.md")!;
  const thought = "I counted requests that timed out.";
  const editor = h.select(file.path, thought, thought);
  file.text = editor.getValue();
  await h.run("initial-thinking");
  const address = h.ui.get("input");
  for (const invalid of [
    "https://scalableweb.dev/course/private-assessment/",
    "https://scalableweb.dev/chapters/unknown/",
    "https://scalableweb.dev/chapters/benchmarking/?private=info",
    "https://scalableweb.dev/chapters/benchmarking/#p-a&diaryAttempt=x.y",
    "https://student:secret@scalableweb.dev/chapters/benchmarking/",
    "https://some-other-worker.survivejs.workers.dev/chapters/benchmarking/",
    "https://another-branch-scalability-book.survivejs.workers.dev/chapters/benchmarking/",
    "https://scalableweb.dev.example/chapters/benchmarking/",
  ]) {
    address.value = invalid;
    await h.click("Open class discussion");
    assert.match(h.notices.at(-1)!, /published course reading URL/);
    assert.deepEqual(h.external, []);
  }
  address.value = "http://127.0.0.1:3000/chapters/benchmarking/";
  editor.replaceRange("I revised this before confirming.\n", 0);
  await h.click("Open class discussion");
  assert.match(h.notices.at(-1)!, /note changed/);
  assert.deepEqual(h.external, []);
});

test("the peer handoff accepts reviewed page links and paragraph links on course previews", async () => {
  const h = diary();
  const file = h.files.get("03 - Compare/Lecture 8 - Scaling responses.md")!;
  const thought = "Cold starts might change this result.";
  for (const source of [
    "http://localhost:3000/chapters/scaling/",
    previewOrigin + "/chapters/scaling/?inquiry=1#p-compare",
  ]) {
    const editor = h.select(file.path, thought, thought);
    file.text = editor.getValue();
    await h.run("initial-thinking");
    h.ui.get("input").value = source;
    await h.click("Open class discussion");
    const opened = new URL(h.external.at(-1)!);
    const chosen = new URL(source);
    assert.equal(
      opened.origin + opened.pathname,
      chosen.origin + chosen.pathname,
    );
    assert.equal(
      opened.hash.slice(1).split("&diaryAttempt=")[0],
      chosen.hash.slice(1),
    );
  }
});

test("the diary suggests the open book's origin only for an unambiguous matching reading", async () => {
  const h = diary();
  const file = h.files.get("01 - Establish/Lecture 1 - Scalability.md")!;
  const thought = "An offered request can time out.";
  const reading = "/chapters/benchmarking/";
  const anchor = "#p-requests";
  const canonical = "https://scalableweb.dev" + reading + anchor;
  h.select(
    file.path,
    thought,
    "[Book source](" + canonical + ")\n\n" + thought,
  );
  h.webViewer("https://elsewhere.test" + reading);
  h.webViewer(previewOrigin + "/chapters/scaling/");
  await h.run("initial-thinking");
  assert.equal(h.ui.get("input").value, canonical);
  const preview = h.webViewer(
    previewOrigin + reading + "?private=skip#unrelated",
  );
  await h.run("initial-thinking");
  assert.equal(h.ui.get("input").value, previewOrigin + reading + anchor);
  const local = "http://localhost:3000";
  h.webViewer(local + reading);
  await h.run("initial-thinking");
  assert.equal(h.ui.get("input").value, canonical);
  preview.close();
  await h.run("initial-thinking");
  assert.equal(h.ui.get("input").value, local + reading + anchor);
});
