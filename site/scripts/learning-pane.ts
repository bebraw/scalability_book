import {
  LearningClient,
  LearningConnectionError,
  standaloneCompanionAddress,
} from "./learning-client.ts";
import { mountLearningAssistant } from "./learning-assistant.ts";
import {
  readDiaryAttempt,
  diaryAttemptMarker,
  type DiaryAttempt,
} from "./learning-diary-attempt.ts";
import { mountLearningNavigation } from "./learning-navigation.ts";
import {
  currentReading,
  linkedInquirySource,
  pageSource,
} from "./learning-context.ts";
import {
  readingSelection,
  type ReadingSelection,
} from "./learning-selection.ts";
import type {
  SessionState,
  AssistantSection,
  AssistantView,
} from "./learning-session.ts";
import {
  obsidianCompanionAddress,
  type CompanionStatus,
} from "../../shared/learning-connection.ts";
import { prepareLearningHelp } from "./learning-agent-ui.ts";
import type {
  NotebookEntry,
  AssistantHandoff,
  DiaryTakeaway,
  LearningSource,
} from "../../shared/learning-workspace.ts";

export interface LearningSnapshot {
  connected: boolean;
  companionStatus: CompanionStatus | null;
  entries: NotebookEntry[];
}
export interface LearningPaneServices {
  client: LearningClient;
  session: SessionState;
  save: (patch: Partial<SessionState>) => void;
  refresh: (readAttempts?: boolean) => Promise<void>;
  recordAttempt: (entry: NotebookEntry) => void;
  connection: (connected: boolean) => void;
  open: () => void;
  close: () => void;
  write: (value: DiaryTakeaway) => void;
}
function enablePanelResize(panel: HTMLDialogElement) {
  const grip = document.createElement("button");
  grip.type = "button";
  grip.className = "learning-resize";
  grip.title = "Drag or use arrow keys to resize. Click to expand or reset.";
  grip.setAttribute("aria-label", "Resize teaching assistant");
  panel.append(grip);

  function resize(width: number, height: number) {
    panel.style.setProperty("--assistant-width", `${width}px`);
    panel.style.setProperty("--assistant-height", `${height}px`);
  }
  let dragged = false;
  grip.onpointerdown = (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    dragged = false;
    const { clientX, clientY, pointerId } = event;
    const { width, height } = panel.getBoundingClientRect();
    grip.setPointerCapture(pointerId);
    grip.onpointermove = (move) => {
      if (move.pointerId !== pointerId) return;
      const dx = clientX - move.clientX;
      const dy = clientY - move.clientY;
      if (!dragged && Math.hypot(dx, dy) < 4) return;
      dragged = true;
      resize(width + dx, height + dy);
    };
  };
  grip.onlostpointercapture = () => {
    grip.onpointermove = null;
  };
  grip.onkeydown = (event) => {
    const dx =
      Number(event.key === "ArrowLeft") - Number(event.key === "ArrowRight");
    const dy =
      Number(event.key === "ArrowUp") - Number(event.key === "ArrowDown");
    if (!dx && !dy) return;
    event.preventDefault();
    resize(panel.offsetWidth + dx * 32, panel.offsetHeight + dy * 32);
  };
  grip.onclick = (event) => {
    if (dragged && event.detail) return;
    if (panel.style.getPropertyValue("--assistant-width")) {
      panel.style.removeProperty("--assistant-width");
      panel.style.removeProperty("--assistant-height");
    } else {
      panel.style.setProperty("--assistant-width", "44rem");
      panel.style.setProperty("--assistant-height", "100dvh");
    }
  };
}

export function createLearningPane(services: LearningPaneServices) {
  const client = services.client;
  const panel = document.createElement("dialog");
  panel.id = "learning-assistant";
  panel.className = "learning-workspace";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Teaching assistant");
  panel.innerHTML = `<div class="learning-chrome"><div class="learning-heading"><div><p class="learning-eyebrow">Teaching assistant</p><h2></h2><p class="learning-purpose visually-hidden" id="learning-assistant-purpose">Explore a question and choose the support you need.</p></div><button type="button" data-learning-close aria-label="Close teaching assistant">×</button></div>
  <nav class="learning-tabs" aria-label="Teaching assistant sections"></nav></div><div class="learning-content"><p class="learning-status" role="status" aria-live="polite"></p><div class="learning-selection" hidden><p></p><button type="button" data-learning-selection>Discuss selected text</button></div><div class="learning-body"></div></div>`;
  panel.querySelector("h2")!.textContent = currentReading().title;
  panel.setAttribute("aria-describedby", "learning-assistant-purpose");
  enablePanelResize(panel);
  document.body.append(panel);
  const container = panel.querySelector<HTMLDivElement>(".learning-body")!;
  const status = panel.querySelector<HTMLElement>(".learning-status")!;
  const restored = services.session;
  let view = restored.assistantPaneView;
  let assistantView = restored.assistantView;
  let assistant = restored.assistant;
  let inquirySource: LearningSource | null = null;
  let diaryAttempt: DiaryAttempt | null = null;
  let notePreview = restored.notePreview;
  let companionStatus: CompanionStatus | null = null;
  let connected = false;
  const entries: NotebookEntry[] = [];
  let updateAssistantRecords: (() => void) | undefined;
  function persist() {
    services.save({
      assistantPaneView: view,
      assistantView,
      assistant,
      notePreview,
    });
  }
  function readingSource() {
    return inquirySource ?? assistant?.source ?? pageSource();
  }
  function hasDiaryAttempt() {
    return Boolean(
      diaryAttempt &&
      inquirySource &&
      new URL(inquirySource.url).pathname === diaryAttempt.path &&
      inquirySource.anchor === diaryAttempt.anchor,
    );
  }
  function discussHandoff(value: AssistantHandoff) {
    if (
      assistant?.question.trim() &&
      !window.confirm(
        "Replace your unfinished assistant message? Choose Cancel to keep it.",
      )
    )
      return;
    status.textContent = "";
    inquirySource = null;
    assistant = prepareLearningHelp(
      value.source,
      value.question,
      assistant?.browserId,
    );
    navigate("agent");
  }
  let selectedReading: ReadingSelection | null = null;
  let pendingSelection: ReadingSelection | null = null;
  const selectionBar = panel.querySelector<HTMLDivElement>(
    ".learning-selection",
  )!;
  const selectionButton = panel.querySelector<HTMLButtonElement>(
    "[data-learning-selection]",
  )!;
  function updateSelection() {
    selectedReading = readingSelection();
    selectionBar.hidden = !connected || !selectedReading;
    if (selectedReading)
      selectionBar.querySelector("p")!.textContent =
        `Selected in the reading: ${selectedReading.text.slice(0, 100)}${selectedReading.text.length > 100 ? "…" : ""}`;
  }
  selectionButton.addEventListener("pointerdown", () => {
    pendingSelection = selectedReading;
  });
  selectionButton.addEventListener("click", () => {
    const selection = pendingSelection ?? selectedReading;
    pendingSelection = null;
    if (selection) {
      discussHandoff({
        source: pageSource(selection),
        question: "",
      });
      window.getSelection()?.removeAllRanges();
      updateSelection();
    }
  });
  document.addEventListener("selectionchange", updateSelection);
  function node<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    text?: string,
    className?: string,
  ): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function button(
    label: string,
    action: () => void | Promise<void>,
    className = "",
  ): HTMLButtonElement {
    const result = node("button", label, className);
    result.type = "button";
    result.addEventListener(
      "click",
      () =>
        void (async () => {
          result.disabled = true;
          try {
            await run(action);
          } finally {
            result.disabled = false;
          }
        })(),
    );
    return result;
  }
  async function run(action: () => void | Promise<void>) {
    try {
      await action();
    } catch (error) {
      status.textContent =
        error instanceof Error ? error.message : "The learning action failed.";
      if (error instanceof LearningConnectionError) {
        setConnected(false);
        view = "connect";
        render();
      }
    }
  }
  function setConnected(value: boolean) {
    connected = value;
    updateSelection();
    services.connection(value);
  }
  let fieldNumber = 0;
  function field(label: string, input: HTMLElement): HTMLLabelElement {
    const result = node("label");
    const caption = node("span", label);
    caption.id = `learning-assistant-field-${++fieldNumber}`;
    input.setAttribute("aria-labelledby", caption.id);
    result.append(caption, input);
    return result;
  }
  function link(label: string, href: string) {
    const result = node("a", label);
    result.href = href;
    return result;
  }
  function navigate(next: AssistantView) {
    if (next !== "connect") assistantView = next;
    view = next;
    if (next === "peers" && connected && !hasDiaryAttempt())
      void run(async () => {
        await services.refresh(true);
        if (view === "peers") render();
      });
    services.open();
    render();
    panel.querySelector(".learning-content")!.scrollTop = 0;
  }
  function render() {
    if (view === "agent" && !assistant)
      assistant = prepareLearningHelp(pageSource(), "");
    persist();
    mountLearningNavigation(panel, view, navigate);
    container.replaceChildren();
    updateAssistantRecords = undefined;
    if (
      (view === "peers" || (view === "connect" && assistantView === "peers")) &&
      !hasDiaryAttempt() &&
      new URLSearchParams(location.search).get("diaryReturn") === "1"
    ) {
      container.append(
        node(
          "p",
          "Return to the tab you opened from Obsidian, open Account & settings, and choose Check sign-in again. Your selected writing stays in your diary. If you closed the original tab, select it again in Obsidian and run Use as my initial thinking.",
        ),
      );
      return;
    }
    if (
      view === "connect" ||
      (!connected && !(view === "peers" && hasDiaryAttempt()))
    ) {
      renderConnection();
    } else {
      const activeDraft = assistant ?? prepareLearningHelp(pageSource(), "");
      updateAssistantRecords = mountLearningAssistant(container, view, {
        client,
        provider: companionStatus?.provider ?? null,
        connect: () => navigate("connect"),
        ...(companionStatus?.capabilities
          ? { toolMode: companionStatus.capabilities.tools }
          : {}),
        entries,
        diaryAttempt: hasDiaryAttempt() ? diaryAttempt : null,
        loadAttempts: async () => {
          await services.refresh(true);
          status.textContent =
            "Matching attempts appear under the book source. Check an attempt to include it in your message.";
        },
        draft: activeDraft,
        preview: () => notePreview,
        previewChanged: (value) => {
          notePreview = value;
          persist();
        },
        source: readingSource,
        active: () =>
          !panel.hidden && view === "agent" && assistant === activeDraft,
        changed: persist,
        write: services.write,
        help: discussHandoff,
        notes: () => location.assign("/diary/"),
        status: (text) => {
          status.textContent = text;
        },
        save: async (kind, title, body, source, relatedIds = []) => {
          const entry = await client.request<NotebookEntry>(
            "/entries",
            "POST",
            {
              kind,
              title,
              body,
              source,
              relatedIds,
            },
          );
          services.recordAttempt(entry);
          return entry;
        },
      });
    }
  }
  function renderCompanionCommand(
    parent: HTMLElement,
    action: "setup" | "start",
  ) {
    const command = node("pre", "", "learning-setup-command");
    // Pin the verified npm release independently of future source versions.
    const quote = (value: string) => `'${value.replaceAll("'", "'\\''")}'`;
    const port = new URL(client.base).port || "80";
    const retained = connected
      ? `${port === "8788" ? "" : ` --port ${port}`}${companionStatus?.storage ? ` --directory ${quote(companionStatus.storage)}` : ""}`
      : "";
    const text = `npx --yes @scalableweb/companion@0.4.1 ${action} --origin ${quote(location.origin)}${retained}`;
    command.append(node("code", text));
    parent.append(
      command,
      button(
        action === "setup" ? "Copy setup command" : "Copy start command",
        async () => {
          try {
            await navigator.clipboard.writeText(text);
            status.textContent = `Companion ${action} command copied. Paste it in a terminal.`;
          } catch {
            const selection = window.getSelection();
            const range = document.createRange();
            range.selectNodeContents(command);
            selection?.removeAllRanges();
            selection?.addRange(range);
            status.textContent =
              "Copy is unavailable here. The command is selected; copy it using your keyboard.";
          }
        },
      ),
    );
  }
  let standaloneOpen = false;
  function renderConnection() {
    const obsidian = client.base === obsidianCompanionAddress;
    if (!connected) {
      if (assistantView === "peers") {
        container.append(
          node(
            "p",
            "In your Obsidian lecture note, select your saved words and choose Use as my initial thinking. Then return to the book to reveal the discussion.",
          ),
        );
      } else {
        container.append(
          node(
            "p",
            "In your course vault, choose Discuss with the course TA. Keep Obsidian open and connect here in Chrome on the same computer. Allow local network access if Chrome asks.",
          ),
          button(
            "Connect to Obsidian",
            () => connect(obsidianCompanionAddress),
            "learning-primary",
          ),
        );
      }
      container.append(
        link(
          "Course diary guide",
          assistantView === "peers"
            ? "/diary/"
            : "/diary/#discuss-a-question-with-the-ta",
        ),
      );
    } else {
      container.append(
        node(
          "p",
          obsidian
            ? "Connected to your course vault."
            : "Your teaching assistant companion is connected.",
        ),
      );
      if (companionStatus?.teaching) {
        const { policy, provider } = companionStatus.teaching;
        container.append(
          node(
            "p",
            `Teaching policy ${policy.id} v${policy.version}; ${provider.name} ${provider.version ?? "version not reported"}${provider.model ? ` · ${provider.model}` : ""}.`,
            "learning-hint",
          ),
        );
      } else if (companionStatus?.provider) {
        container.append(
          node(
            "p",
            `Assistant provider: ${companionStatus.provider}. This installed companion does not report a teaching policy.`,
            "learning-hint",
          ),
        );
      } else if (obsidian) {
        container.append(
          link(
            "Set up the course TA in Obsidian",
            "/diary/#discuss-a-question-with-the-ta",
          ),
        );
      }
      container.append(
        button("Check connection", async () => {
          await services.refresh();
          status.textContent = "Connection and protocol are available.";
        }),
        button("Disconnect", async () => {
          await client.disconnect();
          setConnected(false);
          entries.length = 0;
          status.textContent = "Disconnected from the local companion.";
          render();
        }),
      );
    }
    if (connected && obsidian) return;
    const standalone = node("details");
    standalone.open = standaloneOpen || connected;
    standalone.append(node("summary", "Use a standalone companion"));
    standalone.addEventListener("toggle", () => {
      standaloneOpen = standalone.open;
    });
    standalone.append(
      link("Companion setup guide", "/notebook/setup/#start-on-your-computer"),
    );
    standalone.append(
      node(
        "p",
        "Run setup in a terminal to choose a provider, then leave the start command running while you use the book.",
      ),
    );
    renderCompanionCommand(standalone, "setup");
    renderCompanionCommand(standalone, "start");
    if (!connected) {
      const address = node("input");
      address.type = "url";
      address.value = obsidian ? standaloneCompanionAddress : client.base;
      standalone.append(
        field("Companion address", address),
        button("Connect companion", () => connect(address.value)),
      );
    }
    if (!connected && standaloneOpen && assistantView !== "peers")
      container.prepend(standalone);
    else container.append(standalone);
  }
  async function connect(address: string) {
    await client.connect(address);
    await services.refresh(assistantView === "peers");
    status.textContent =
      client.base === obsidianCompanionAddress
        ? "Connected to Obsidian. Review your question before sending."
        : "Connected to your local companion.";
  }
  function close() {
    services.close();
  }
  panel
    .querySelector("[data-learning-close]")!
    .addEventListener("click", close);
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  });
  async function open(
    selection: ReadingSelection | null,
    resume: boolean,
    section?: AssistantSection,
  ) {
    await run(async () => {
      if (section === "peers") {
        // The class discussion follows its link even with an unsent assistant
        // question about another reading. Keep that question and source together.
        const offered = location.hash.includes(diaryAttemptMarker);
        diaryAttempt = readDiaryAttempt();
        if (offered)
          status.textContent = diaryAttempt
            ? ""
            : "This diary handoff could not be matched to the reading. Reopen your selected writing in Obsidian and check its book link.";
        inquirySource = linkedInquirySource(diaryAttempt?.anchor);
        assistantView = "peers";
        view = "peers";
      } else if (section === "agent") {
        const diaryTA = new URLSearchParams(location.search).get("diaryTA");
        if (diaryTA === "standalone") {
          standaloneOpen = true;
          if (client.base === obsidianCompanionAddress) {
            client.setBase(standaloneCompanionAddress);
            setConnected(false);
          }
        } else if (
          diaryTA === "1" &&
          client.base !== obsidianCompanionAddress
        ) {
          client.setBase(obsidianCompanionAddress);
          setConnected(false);
        }
        const reading = pageSource(selection);
        if (
          assistant?.source.url !== reading.url ||
          assistant.source.anchor !== reading.anchor
        )
          discussHandoff({ source: reading, question: "" });
        assistantView = "agent";
        view = "agent";
      } else if (selection)
        discussHandoff({
          source: pageSource(selection),
          question: "",
        });
      // The coordinator already checked the shared connection during restore.
      if (assistantView === "peers" && hasDiaryAttempt()) {
        view = "peers";
      } else {
        if (!resume && client.token && !connected)
          await services.refresh(assistantView === "peers");
        else if (connected && assistantView === "peers")
          await services.refresh(true);
        view = connected ? assistantView : "connect";
      }
      render();
      updateSelection();
    });
  }
  function update(snapshot: LearningSnapshot) {
    const connectionChanged = connected !== snapshot.connected;
    connected = snapshot.connected;
    companionStatus = snapshot.companionStatus;
    entries.splice(0, entries.length, ...snapshot.entries);
    if (connectionChanged)
      view =
        connected || (assistantView === "peers" && hasDiaryAttempt())
          ? assistantView
          : "connect";
    updateSelection();
    if (!panel.hidden && (connectionChanged || view === "connect")) render();
    else updateAssistantRecords?.();
  }
  mountLearningNavigation(panel, view, navigate);
  return {
    panel,
    open,
    navigate,
    discuss: discussHandoff,
    update,
    accountChanged: () => {
      if (view === "peers") render();
    },
    recover: (message: string) => {
      status.textContent = message;
    },
    hasDraft: () => Boolean(assistant?.question.trim()),
  };
}
