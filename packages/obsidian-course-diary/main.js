// Loaded directly by Obsidian. All writing stays in ordinary Markdown files.
const {
  FuzzySuggestModal,
  MarkdownView,
  Modal,
  Notice,
  Plugin,
  TFile,
} = require("obsidian");
const { isInquiryReadingPath } = require("../../shared/concept-pages.ts");
const {
  assistantReading,
  isBookOrigin,
  matchingBookSource,
  onBookOrigin,
  readingPath,
} = require("./book-origin.js");
const { lectures } = require("./lecture-layout.ts");
const {
  mountSavedHighlights,
  quotationMatches,
} = require("./saved-highlights.js");

function publicSource(value) {
  try {
    const url = new URL(value);
    if (isBookOrigin(url) && !url.search && readingPath(url.pathname))
      return url;
  } catch {
    // Notes can contain malformed links.
  }
  return null;
}

function markdownUrl(url) {
  return url.href.replaceAll("(", "%28").replaceAll(")", "%29");
}

// Offsets delimit real Markdown sections, including after a student adds code
// samples containing example headings. Keep the recorded source text intact.
function sections(text) {
  const sections = [];
  let offset = 0;
  let fence = "";
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    const boundary = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (boundary) {
      if (!fence) fence = boundary[1];
      else if (boundary[1].startsWith(fence) && !boundary[2].trim()) fence = "";
    } else if (!fence && /^ {0,3}#{1,6}(?:\s|$)/.test(line)) {
      if (sections.length) sections.at(-1).end = offset;
      sections.push({ start: offset, end: text.length });
    }
    offset += raw.length + 1;
  }
  return sections;
}

function readingIn(text, validate = publicSource) {
  let first = null;
  for (const match of text.matchAll(
    /\[([^\n\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
  )) {
    const url = validate(match[2]);
    if (!url) continue;
    // A lecture can link to a project brief before its assigned reading.
    if (match[1] === "Reading") return url;
    first ??= url;
  }
  return first;
}

// Saved highlights cite the public site; open them on the lecture's own book.
function lectureSource(selected, reading) {
  if (selected?.origin === "https://scalableweb.dev" && reading)
    return onBookOrigin(selected, reading.origin);
  return selected ?? reading;
}

function selectedReading(editor, validate = publicSource) {
  const selected = readingIn(editor.getSelection(), validate);
  if (selected) return selected;
  // A selection inside a saved quotation usually omits the source line.
  const start = editor.posToOffset(editor.getCursor("from"));
  const end = editor.posToOffset(editor.getCursor("to"));
  for (const match of quotationMatches(editor.getValue())) {
    if (start >= match.index && end <= match.index + match.length)
      return validate(match.url);
  }
  return null;
}

function readingAt(editor, validate = publicSource) {
  const selected = selectedReading(editor, validate);
  if (selected) return selected;
  const text = editor.getValue();
  const start = editor.posToOffset(editor.getCursor("from"));
  const headings = sections(text);
  const section = headings.findLast((part) => part.start <= start);
  const from = section?.start ?? 0;
  const end = section?.end ?? headings[0]?.start ?? text.length;

  // Students write below a cited highlight or inside a copied exercise.
  let precedingSource = null;
  for (const match of text
    .slice(from, start)
    .matchAll(/\[Book source\]\((https?:\/\/[^\s)]+)\)/g)) {
    const candidate = validate(match[1]);
    if (candidate) precedingSource = candidate;
  }
  return precedingSource ?? readingIn(text.slice(from, end), validate);
}

function peerSource(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (
    !isBookOrigin(url) ||
    (url.search && url.search !== "?inquiry=1") ||
    (url.hash && !/^#[a-z0-9_-]{1,200}$/i.test(url.hash)) ||
    !isInquiryReadingPath(url.pathname)
  )
    return null;
  return url;
}

async function excerptMarker(lectureNumber, selected) {
  const bytes = new TextEncoder().encode(
    JSON.stringify([lectureNumber, selected]),
  );
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const hash = Array.from(digest, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return `<!-- scalableweb-excerpt:${hash} -->`;
}

function appendText(text, marker, markdown) {
  if (text.includes(marker)) return "";
  const lineEnd = text.includes("\r\n") ? "\r\n" : "\n";
  const gap =
    !text || /\r?\n\r?\n$/.test(text)
      ? ""
      : text.endsWith("\n")
        ? "\n"
        : "\n\n";
  return (gap + markdown.trim() + "\n\n" + marker + "\n").replace(
    /\r?\n/g,
    lineEnd,
  );
}

class LecturePicker extends FuzzySuggestModal {
  constructor(app, select) {
    super(app);
    this.select = select;
    this.setPlaceholder("Choose a lecture");
  }
  getItems() {
    return lectures;
  }
  getItemText(item) {
    return `Lecture ${item.number} - ${item.topic} · ${item.phase}`;
  }
  onChooseItem(item) {
    return this.select(item);
  }
}

class Review extends Modal {
  constructor(app, title, draw) {
    super(app);
    this.title = title;
    this.draw = draw;
  }
  onOpen() {
    this.titleEl.setText(this.title);
    this.draw(this.contentEl, this);
  }
  field(text, tag, attr = {}) {
    const label = this.contentEl.createEl("label", {
      text,
      attr: { style: "display: block; margin-block: 0.75em;" },
    });
    return label.createEl(tag, {
      attr: {
        ...attr,
        style:
          "display: block; width: 100%; box-sizing: border-box; margin-top: 0.4em;" +
          (tag === "textarea" ? " resize: vertical;" : ""),
      },
    });
  }
  action(label, perform) {
    const button = this.contentEl.createEl("button", { text: label });
    button.addEventListener("click", async () => {
      if (this.busy) return;
      this.busy = true;
      button.disabled = true;
      try {
        await perform();
        this.close();
      } catch (error) {
        new Notice(error.message);
      } finally {
        this.busy = false;
        button.disabled = false;
      }
    });
  }
  onClose() {
    this.contentEl.empty();
  }
}

class CourseDiary extends Plugin {
  onload() {
    this.taUnloaded = false;
    mountSavedHighlights(this);
    this.register(() => {
      this.taUnloaded = true;
      void this.diaryAssistant?.stop();
    });
    this.addCommand({
      id: "stop-obsidian-ta",
      name: "Stop Obsidian TA",
      checkCallback: (checking) => {
        if (!this.diaryAssistant?.running) return false;
        if (!checking)
          void this.run(async () => {
            await this.diaryAssistant.stop();
            new Notice("Obsidian TA stopped.");
          });
        return true;
      },
    });
    this.addCommand({
      id: "discuss",
      name: "Discuss with the course TA",
      editorCallback: (editor, view) =>
        this.run(() => this.discuss(editor, view)),
    });
    this.addCommand({
      id: "initial-thinking",
      name: "Use as my initial thinking",
      editorCallback: (editor, view) =>
        this.run(() => this.peerAttempt(editor, view)),
    });
    this.registerEvent(
      this.app.workspace.on("editor-menu", (menu, editor, view) => {
        if (!view.file?.path.endsWith(".md") || !editor.getSelection().trim())
          return;
        menu.addItem((item) =>
          item
            .setTitle("Use as my initial thinking")
            .setIcon("messages-square")
            .onClick(() => this.run(() => this.peerAttempt(editor, view))),
        );
        menu.addItem((item) =>
          item
            .setTitle("Discuss with the course TA")
            .setIcon("message-circle-question")
            .onClick(() => this.run(() => this.discuss(editor, view))),
        );
      }),
    );
    this.addCommand({
      id: "portfolio",
      name: "Prepare portfolio excerpt",
      editorCallback: (editor, view) =>
        this.run(() => this.prepare(editor, view)),
    });
  }
  async run(action) {
    try {
      await action();
    } catch (error) {
      new Notice(error.message);
    }
  }
  choose(action) {
    new LecturePicker(this.app, (lecture) =>
      this.run(() => action(lecture)),
    ).open();
  }
  lectureFor(file) {
    if (!file) return;
    const own = lectures.find((lecture) => lecture.path === file.path);
    if (own) return own;
    const links = this.app.metadataCache.resolvedLinks;
    const related = lectures.filter(
      (lecture) =>
        links[file.path]?.[lecture.path] || links[lecture.path]?.[file.path],
    );
    if (related.length === 1) return related[0];
  }
  lectureFile(lecture) {
    const file = this.app.vault.getAbstractFileByPath(lecture.path);
    if (!(file instanceof TFile))
      throw new Error(
        `Open the course diary vault and check for ${lecture.path}.`,
      );
    return file;
  }
  editorFor(file) {
    const workspace = this.app.workspace;
    const active = workspace.getActiveViewOfType(MarkdownView);
    const editable = (view) =>
      view instanceof MarkdownView &&
      view.file?.path === file.path &&
      view.getMode() === "source";
    if (editable(active)) return active.editor;
    return workspace
      .getLeavesOfType("markdown")
      .find((leaf) => editable(leaf.view))?.view.editor;
  }
  async lectureReading(lecture, validate = publicSource) {
    if (!lecture) return null;
    const file = this.lectureFile(lecture);
    return readingIn(
      this.editorFor(file)?.getValue() ?? (await this.app.vault.read(file)),
      validate,
    );
  }
  async append(file, marker, markdown) {
    // Preserve unsaved editor text and undo history. For inactive notes
    // Vault.process appends to the latest on-disk contents.
    const editor = this.editorFor(file);
    if (editor) {
      const text = editor.getValue();
      const addition = appendText(text, marker, markdown);
      if (!addition) return false;
      editor.replaceRange(addition, editor.offsetToPos(text.length));
      return true;
    }
    let inserted = false;
    await this.app.vault.process(file, (text) => {
      const addition = appendText(text, marker, markdown);
      inserted = Boolean(addition);
      return text + addition;
    });
    return inserted;
  }
  async discuss(editor, view) {
    const selected = editor.getSelection();
    const lecture = this.lectureFor(view.file);
    const reading =
      readingAt(editor) ??
      (view.file?.path !== lecture?.path ? readingIn(editor.getValue()) : null);
    const launch = async (lecture) => {
      const url = lectureSource(reading, await this.lectureReading(lecture));
      if (!url)
        throw new Error(
          "Add a public course reading link to the lecture to open its TA.",
        );
      const destination = assistantReading(this.app, url);
      new Review(this.app, "Discuss with the course TA", (el, modal) => {
        el.createEl("p", {
          text: lecture
            ? `Lecture ${lecture.number} · ${destination.href}`
            : destination.href,
        });
        const writing = modal.field(
          "Review your excerpt and add a question",
          "textarea",
          { rows: "6" },
        );
        writing.value = selected ? selected + "\n\n" : "";
        el.createEl("p", {
          text: "Both options copy your draft and open the reading in your browser. Paste it there and choose Send message when ready.",
        });
        el.createEl("p", {
          text: "The built-in TA uses your OpenAI API key. OpenAI bills API usage separately from ChatGPT.",
        });
        modal.action("Use OpenAI in Obsidian", async () => {
          const { DiaryAssistant } = require("./assistant-ui.js");
          this.diaryAssistant ??= new DiaryAssistant(this, Review);
          const draft = writing.value;
          await this.diaryAssistant.review(destination, (reading) =>
            this.openAssistantReading(
              reading,
              draft,
              this.diaryAssistant.running,
            ),
          );
        });
        el.createEl("p", {
          text: "For Codex with ChatGPT, another API provider or a local model, use the separate companion. Setup instructions open in the book.",
        });
        modal.action("Use a standalone companion", () => {
          destination.searchParams.set("diaryTA", "standalone");
          return this.openAssistantReading(destination, writing.value);
        });
      }).open();
    };
    if (lecture || reading) await launch(lecture);
    else this.choose(launch);
  }
  async openAssistantReading(destination, draft, session) {
    const open = async () => {
      if (
        !this.taUnloaded &&
        (!session || this.diaryAssistant.running === session)
      )
        await require("electron").shell.openExternal(destination.href);
    };
    if (draft.trim()) {
      try {
        await navigator.clipboard.writeText(draft);
      } catch {
        new Review(this.app, "Copy your reviewed question", (el, modal) => {
          const field = modal.field(
            "Copy this text manually, then open the reading and paste it into the assistant.",
            "textarea",
            { rows: "6", readonly: true },
          );
          field.value = draft;
          field.focus();
          field.select();
          modal.action("Open reading", open);
        }).open();
        return;
      }
    }
    await open();
  }
  async peerAttempt(editor, view) {
    const selected = editor.getSelection();
    const file = view.file;
    if (
      !selected.trim() ||
      !(file instanceof TFile) ||
      !file.path.endsWith(".md")
    )
      throw new Error("Select your own initial thinking in a Markdown note.");
    const text = editor.getValue();
    const lecture = this.lectureFor(file);
    const source = lectureSource(
      readingAt(editor, peerSource),
      lecture?.path === file.path
        ? readingIn(text, peerSource)
        : await this.lectureReading(lecture, peerSource),
    );

    new Review(this.app, "Use as my initial thinking", (el, modal) => {
      el.createEl("blockquote", { text: selected });
      const address = modal.field("Book passage for this discussion", "input", {
        type: "url",
        placeholder: "Paste the book passage URL",
      });
      address.value = matchingBookSource(this.app, source)?.href ?? "";
      el.createEl("p", {
        text: "Your words stay in this diary. At the book, choose Reveal peer inquiry to tell the course you saved your initial thinking.",
      });
      modal.action("Open class discussion", async () => {
        const url = peerSource(address.value);
        if (!url)
          throw new Error(
            "Use a published course reading URL, optionally with its paragraph or heading.",
          );
        const saved = await this.app.vault.read(file);
        if (view.file !== file || editor.getValue() !== text)
          throw new Error(
            "The note changed. Close this review and select your passage again.",
          );
        if (saved.replace(/\r\n/g, "\n") !== text.replace(/\r\n/g, "\n"))
          throw new Error(
            "Save this note in Obsidian, then choose Open class discussion again.",
          );
        // These one-handoff references are independent of the note's name and contents.
        url.search = "?inquiry=1";
        url.hash +=
          "&diaryAttempt=" + crypto.randomUUID() + "." + crypto.randomUUID();
        await require("electron").shell.openExternal(url.href);
      });
    }).open();
  }
  async prepare(editor, view) {
    const selected = editor.getSelection();
    if (!view.file || !selected.trim())
      throw new Error(
        "Select the passage you want to add to a private portfolio draft.",
      );
    const lecture = this.lectureFor(view.file);
    const reading =
      readingAt(editor) ?? (lecture ? readingIn(editor.getValue()) : null);
    const review = (lecture) =>
      this.reviewPortfolio(lecture, selected, reading);
    if (lecture) await review(lecture);
    else this.choose(review);
  }
  async reviewPortfolio(lecture, selected, reading) {
    const source = reading ?? (await this.lectureReading(lecture));
    const destination = `Portfolio - ${lecture.phase}.md`;
    const marker = await excerptMarker(lecture.number, selected);
    const markdown =
      `## Course lecture ${lecture.number} · Portfolio lecture ${lecture.slot}\n\n${selected}` +
      (source
        ? "\n\n[Lecture reading](" +
          markdownUrl(onBookOrigin(source, "https://scalableweb.dev")) +
          ")"
        : "");
    new Review(this.app, "Prepare portfolio excerpt", (el, modal) => {
      el.createEl("p", {
        text: `Add to the private draft ${destination}. For submission, see ${lecture.phase} Overview. For spring 2027 at Aalto, use the individual portfolio assignment in MyCourses.`,
      });
      el.createEl("pre", { text: markdown });
      modal.action("Add to private draft", async () => {
        const vault = this.app.vault;
        let file = vault.getAbstractFileByPath(destination);
        if (!file) {
          try {
            file = await vault.create(
              destination,
              `# ${lecture.phase} portfolio draft\n`,
            );
          } catch (error) {
            file = vault.getAbstractFileByPath(destination);
            if (!file) throw error;
          }
        }
        if (!(file instanceof TFile))
          throw new Error(`A folder already uses the name ${destination}.`);
        const inserted = await this.append(file, marker, markdown);
        new Notice(
          inserted
            ? `Added to ${destination}.`
            : "This excerpt is already in the draft.",
        );
      });
    }).open();
  }
}

module.exports = CourseDiary;
