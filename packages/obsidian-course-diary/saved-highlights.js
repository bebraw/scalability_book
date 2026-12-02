import { isBookOrigin, readingPath } from "./book-origin.js";

// Match the book's clipboard format. A sample inside a Markdown code fence is
// literal text, even when it contains a quotation and a valid book citation.
export function* quotationMatches(markdown) {
  if (!markdown.includes("[Book source](")) return;
  // Consume each blockquote once, including long quotations without a source.
  const entries =
    /^ {0,3}(\x60{3,}|~{3,})([^\n]*)$|(?:^>[^\r\n]*(?:\r?\n|$))+/gm;
  const sourceLine = /\r?\n\[Book source\]\((https?:\/\/[^\s)]+)\)/y;
  let fence = "";
  for (const match of markdown.matchAll(entries)) {
    if (match[1]) {
      if (!fence) fence = match[1];
      else if (match[1].startsWith(fence) && !match[2].trim()) fence = "";
    } else if (!fence) {
      sourceLine.lastIndex = match.index + match[0].length;
      const source = sourceLine.exec(markdown);
      if (!source) continue;
      yield {
        index: match.index,
        length: match[0].length + source[0].length,
        quote: match[0],
        url: source[1],
      };
    }
  }
}

export function citedHighlights(markdown) {
  const found = [];
  for (const { quote, url } of quotationMatches(markdown)) {
    try {
      const source = new URL(url);
      if (
        source.origin !== "https://scalableweb.dev" ||
        source.username ||
        source.password ||
        source.search ||
        !readingPath(source.pathname)
      )
        continue;
      const text = quote
        .replace(/^> ?/gm, "")
        .trimEnd()
        .replace(/\\([\\\x60*_{}\[\]()<>#+.!|~=$-])/g, "$1");
      if (text.trim())
        found.push({
          path: source.pathname,
          anchor: decodeURIComponent(source.hash.slice(1)),
          text,
        });
    } catch {
      /* A student can edit a citation or paste an incomplete link. */
    }
  }
  return found;
}

// Normalize layout whitespace while retaining UTF-16 offsets for DOM ranges.
// The citation identifies where the selection began, including for a quote
// that crosses into a second paragraph. Never guess between repeated phrases.
export function highlightRanges(chunks, quotes) {
  let prose = "";
  let space = false;
  const positions = [];
  for (const [part, chunk] of chunks.entries()) {
    if (chunk.blockStart) space = true;
    for (let i = 0; i < chunk.text.length; i++) {
      const c = chunk.text[i];
      if (/\s/.test(c)) {
        space = true;
      } else {
        if (space && prose) {
          prose += " ";
          positions.push(null);
        }
        space = false;
        prose += c;
        positions.push([part, i]);
      }
    }
  }

  const ranges = new Map();
  for (const { anchor, text } of quotes) {
    const needle = text.trim().replace(/\s+/g, " ");
    if (!needle) continue;
    let only = -1;
    for (
      let at = prose.indexOf(needle);
      at !== -1;
      at = prose.indexOf(needle, at + 1)
    ) {
      if (anchor && chunks[positions[at][0]].anchor !== anchor) continue;
      if (only !== -1) {
        only = -1;
        break;
      }
      only = at;
    }
    if (only === -1) continue;
    const [first, start] = positions[only];
    const [last, end] = positions[only + needle.length - 1];
    const range = [first, start, last, end + 1];
    ranges.set(range.join(","), range);
  }
  return [...ranges.values()];
}

// Runs inside the Electron guest. Keep this function self-contained. No diary
// quotation or vault path enters this context, even when a citation is stale.
export function bookHighlightPage(action, page, token, ranges) {
  if (
    location.origin + location.pathname !== page ||
    location.username ||
    location.password ||
    !globalThis.CSS?.highlights ||
    !globalThis.Highlight
  )
    return null;
  const name = "scalableweb-diary-highlight";
  const key = Symbol.for(name);
  const clearPaint = () => {
    CSS.highlights.delete(name);
    document.getElementById(name + "-style")?.remove();
  };
  if (action === "clear") {
    clearPaint();
    delete window[key];
    return null;
  }
  if (action === "paint") {
    const snapshot = window[key];
    if (!snapshot || snapshot.token !== token) return null;
    delete window[key];
    const highlight = new Highlight();
    for (const [first, start, last, end] of ranges) {
      // Re-rendering a demo, article or control may have replaced nodes since
      // the read. The saved offsets are meaningful only in their original text.
      if (
        !snapshot.nodes
          .slice(first, last + 1)
          .every(
            (node, i) =>
              node.isConnected && node.data === snapshot.chunks[first + i].text,
          )
      )
        continue;
      // Draw only the book's text. A feedback form or paragraph control may
      // sit between the two endpoints of a multi-paragraph quotation.
      for (let i = first; i <= last; i++) {
        const node = snapshot.nodes[i];
        const range = new Range();
        range.setStart(node, i === first ? start : 0);
        range.setEnd(node, i === last ? end : node.length);
        if (!range.collapsed) highlight.add(range);
      }
    }
    if (!highlight.size) {
      clearPaint();
      return null;
    }
    if (!document.getElementById(name + "-style")) {
      const style = document.createElement("style");
      style.id = name + "-style";
      style.textContent =
        "::highlight(scalableweb-diary-highlight) { background-color: #ffe189; color: #2a2111; }";
      document.head.append(style);
    }
    CSS.highlights.set(name, highlight);
    return null;
  }

  const article = document.querySelector(
    "main article.prose, #content article.prose",
  );
  if (!article) {
    clearPaint();
    return null;
  }
  const omit =
    "button, input, select, textarea, form, script, style, nav, [hidden], [contenteditable=true], .heading-anchor, .paragraph-feedback-actions, [data-paragraph-feedback-panel], [data-learning-capture], [data-demo-anchor]";
  const walker = document.createTreeWalker(
    article,
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) =>
        node.nodeType === 1 && node.matches(omit)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT,
    },
  );
  let heading = "",
    previousBlock = null,
    afterBreak = false;
  const nodes = [],
    chunks = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === 1) {
      if (node.matches("h1[id], h2[id], h3[id], h4[id]")) heading = node.id;
      if (node.tagName === "BR") afterBreak = true;
      continue;
    }
    const parent = node.parentElement;
    const block = parent.closest(
      "p, li, pre, td, th, dt, dd, figcaption, h1, h2, h3, h4",
    );
    const target = parent.closest("[id]");
    const anchor = target && article.contains(target) ? target.id : heading;
    chunks.push({
      text: node.data,
      anchor,
      blockStart: afterBreak || block !== previousBlock,
    });
    nodes.push(node);
    previousBlock = block;
    afterBreak = false;
  }
  window[key] = { token, nodes, chunks };
  return chunks;
}

function bookPage(guest) {
  try {
    const url = new URL(guest.getURL());
    if (isBookOrigin(url) && readingPath(url.pathname)) return url;
  } catch {
    /* The Web viewer can be detached or still loading. */
  }
  return null;
}

function guestCall(guest, action, page, token, ranges = []) {
  const args = [action, page, token, ranges]
    .map((value) => JSON.stringify(value))
    .join(",");
  return guest.executeJavaScript(
    "(" + bookHighlightPage.toString() + ")(" + args + ")",
  );
}

export function mountSavedHighlights(plugin) {
  const { workspace, vault } = plugin.app;
  const files = new Map(),
    pendingReads = new WeakMap();
  const guests = new Map(),
    containers = new Map();
  let disposed = false,
    indexed = false,
    timer;

  async function render(guest) {
    const state = guests.get(guest);
    if (!state) return;
    const token = ++state.generation;
    const url = bookPage(guest);
    if (!url) return;
    const page = url.origin + url.pathname;
    const quotes = [];
    for (const records of files.values()) {
      for (const record of records)
        if (record.path === url.pathname) quotes.push(record);
    }
    if (!quotes.length) {
      await guestCall(guest, "clear", page, token);
      return;
    }
    const chunks = await guestCall(guest, "read", page, token);
    const current = bookPage(guest);
    if (
      !Array.isArray(chunks) ||
      guests.get(guest) !== state ||
      state.generation !== token ||
      current?.origin !== url.origin ||
      current.pathname !== url.pathname
    )
      return;
    await guestCall(
      guest,
      "paint",
      page,
      token,
      highlightRanges(chunks, quotes),
    );
  }

  function refresh() {
    if (disposed || !guests.size) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      for (const guest of guests.keys()) void render(guest).catch(() => {});
    }, 40);
  }

  async function read(file) {
    const ticket = {};
    pendingReads.set(file, ticket);
    let records = [];
    try {
      records = citedHighlights(await vault.cachedRead(file));
    } catch {
      /* A file can disappear during indexing. */
    }
    if (
      disposed ||
      pendingReads.get(file) !== ticket ||
      vault.getAbstractFileByPath(file.path) !== file
    )
      return;
    const hadQuotes = files.delete(file);
    if (records.length) files.set(file, records);
    if (hadQuotes || records.length) refresh();
  }

  async function indexVault() {
    if (indexed) return;
    indexed = true;
    for (const file of vault.getMarkdownFiles()) {
      if (disposed) return;
      if (vault.getAbstractFileByPath(file.path) === file) await read(file);
    }
  }

  function detach(guest, state) {
    guests.delete(guest);
    guest.removeEventListener("dom-ready", state.ready);
    guest.removeEventListener("did-navigate-in-page", state.ready);
    const url = bookPage(guest);
    if (url)
      void guestCall(guest, "clear", url.origin + url.pathname, 0).catch(
        () => {},
      );
  }

  function syncViews() {
    if (disposed) return;
    const liveContainers = new Set(),
      liveGuests = new Set();
    for (const leaf of workspace.getLeavesOfType("webviewer")) {
      const container = leaf.view.containerEl;
      if (!container) continue;
      liveContainers.add(container);
      if (!containers.has(container)) {
        const observer = new MutationObserver(syncViews);
        observer.observe(container, { childList: true, subtree: true });
        containers.set(container, observer);
      }
      const guest = container.querySelector("webview");
      if (!guest) continue;
      liveGuests.add(guest);
      if (guests.has(guest)) continue;
      const ready = () => {
        if (!bookPage(guest)) return;
        void indexVault();
        void render(guest).catch(() => {});
      };
      guests.set(guest, { ready, generation: 0 });
      guest.addEventListener("dom-ready", ready);
      guest.addEventListener("did-navigate-in-page", ready);
      ready();
    }
    for (const [container, observer] of containers) {
      if (liveContainers.has(container)) continue;
      observer.disconnect();
      containers.delete(container);
    }
    for (const [guest, state] of guests)
      if (!liveGuests.has(guest)) detach(guest, state);
  }

  plugin.register(() => {
    disposed = true;
    clearTimeout(timer);
    for (const observer of containers.values()) observer.disconnect();
    for (const [guest, state] of guests) detach(guest, state);
    files.clear();
  });
  workspace.onLayoutReady(() => {
    if (disposed) return;
    const update = (file) => {
      if (!indexed) return;
      if (file.children) return;
      if (file.path.toLowerCase().endsWith(".md")) void read(file);
      else remove(file);
    };
    const remove = (file) => {
      pendingReads.delete(file);
      const changed = files.delete(file);
      for (const child of file.children ?? []) remove(child);
      if (changed) refresh();
    };
    for (const event of ["create", "modify", "rename"])
      plugin.registerEvent(vault.on(event, update));
    plugin.registerEvent(vault.on("delete", remove));
    plugin.registerEvent(workspace.on("layout-change", syncViews));
    plugin.registerEvent(workspace.on("active-leaf-change", syncViews));
    syncViews();
  });
}
