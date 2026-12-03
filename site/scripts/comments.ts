import { isInquiryReadingPath } from "../../shared/concept-pages.ts";
import {
  feedbackResolutionLabels,
  feedbackResolutionReasons,
} from "../../shared/feedback-resolution.ts";
import type { SiteAccount } from "../../shared/site-account.ts";
import { openAccount } from "./account-client.ts";

type FeedbackOption = readonly [string, string];
type FeedbackAuthor = {
  login?: string;
  avatarUrl?: string | null;
  url?: string | null;
};
type FeedbackReply = {
  author?: FeedbackAuthor;
  body: string;
  createdAt: string;
};
type FeedbackComment = {
  id: string;
  sourceId?: string;
  chapter: string;
  paragraphId: string;
  type?: string;
  category?: string;
  body: string;
  author?: FeedbackAuthor;
  anonymous?: boolean;
  createdAt: string;
  hiddenAt?: string;
  hiddenBy?: string;
  resolvedAt?: string;
  resolutionReason?: string | null;
  featuredAt?: string;
  featuredText?: string;
  publicNote?: boolean;
  replies?: FeedbackReply[];
};
type FeedbackAuth = {
  available?: boolean;
  authenticated: boolean;
  admin: boolean;
  local?: boolean;
  loginUrl?: string | null;
  user?: FeedbackAuthor;
};
type ChapterSource = { content: string; file: string };
type CommentForm = HTMLFormElement & {
  elements: HTMLFormControlsCollection & {
    anonymous: HTMLInputElement;
    audience: HTMLSelectElement;
    body: HTMLTextAreaElement;
    category: HTMLSelectElement;
    help: HTMLButtonElement;
    closeComposer: HTMLButtonElement;
    sendFeedback: HTMLButtonElement;
  };
};

const commentsRoot = document.querySelector<HTMLElement>(
  "[data-comments-root]",
);
const chapterReflectionId = "p-chapter-reflection";

if (commentsRoot) {
  const feedbackRoot = commentsRoot;
  const feedbackCategories: FeedbackOption[] = [
    ["unclear-concept", "Unclear concept"],
    ["missing-example", "Missing example"],
    ["too-fast", "Too fast"],
    ["typo-language", "Typo or language"],
    ["disagreement", "Disagreement"],
    ["broken-link-code", "Broken link or code"],
    ["stuck", "Stuck here"],
    ["reflection", "Reflection"],
  ];
  const commentsControls = document.querySelector<HTMLElement>(
    "[data-comments-controls]",
  );
  const chapterSlug = feedbackRoot.dataset.chapterSlug || "";
  const editableSlug =
    feedbackRoot.querySelector<HTMLElement>("[data-editor]")?.dataset
      .chapterSlug;
  const hasPeerDiscussion = isInquiryReadingPath(location.pathname);
  const status = requireElement(
    document.querySelector<HTMLElement>("[data-comments-status]"),
    "comments status",
  );
  const exportButton = document.querySelector<HTMLButtonElement>(
    "[data-comments-export]",
  );
  const adminLink = document.querySelector<HTMLAnchorElement>(
    "[data-feedback-admin-link]",
  );
  const viewControl = document.querySelector<HTMLElement>(
    "[data-comments-view-control]",
  );
  const viewSelect = document.querySelector<HTMLSelectElement>(
    "[data-comments-view]",
  );
  const commentButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-comment-button]"),
  );
  const reflectionPrompts = document.querySelector<HTMLElement>(
    "[data-reflection-prompts]",
  );
  const reflectionButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-reflection-button]"),
  );
  const chapterReflections = document.querySelector<HTMLDetailsElement>(
    "[data-chapter-reflections]",
  );
  let auth: FeedbackAuth = { authenticated: false, admin: false };
  let comments: FeedbackComment[] = [];
  let activeFeedbackParagraphId: string | null = null;
  let paragraphComposer: CommentForm | null = null;
  let viewMode = localStorage.getItem("comments-view-mode") || "admin";
  let authRevision = 0;

  initComments();

  async function initComments() {
    await refreshAuth();
    wireParagraphSelection();
    wireParagraphButtons();
    wireReflectionButtons();
    document.documentElement.setAttribute("data-paragraph-feedback", "");
  }

  async function refreshAuth() {
    const own = ++authRevision;
    try {
      const next = await fetchJson<FeedbackAuth>("/api/auth/status");
      if (own !== authRevision) return;
      auth = next;
      if (reflectionPrompts) {
        reflectionPrompts.hidden = !auth.authenticated;
      }
      document.documentElement.dataset.commentsReady = auth.authenticated
        ? "true"
        : "false";
      document.documentElement.dataset.commentsAdmin = auth.admin
        ? "true"
        : "false";
      updateAuthControls();
      updateViewControl();
      syncPreviewMode();
      await loadComments();
      if (own === authRevision) resumeParagraphComment();
    } catch {
      if (own !== authRevision) return;
      if (commentsControls) {
        commentsControls.hidden = true;
      }
      if (reflectionPrompts) {
        reflectionPrompts.hidden = true;
      }
    }
  }

  document.addEventListener("book-account-changed", (event) => {
    const account = (event as CustomEvent<SiteAccount>).detail;
    if (
      Boolean(account.github.user) === auth.authenticated &&
      account.github.user?.login === auth.user?.login
    )
      return;
    authRevision++;
    auth = {
      authenticated: false,
      admin: false,
      available: account.github.available,
      loginUrl: account.github.loginUrl,
    };
    comments = [];
    document.documentElement.dataset.commentsReady = "false";
    document.documentElement.dataset.commentsAdmin = "false";
    if (reflectionPrompts) reflectionPrompts.hidden = true;
    paragraphComposer?.remove();
    paragraphComposer = null;
    closeParagraphFeedbackPanel();
    updateFeedbackThreads();
    updateAuthControls();
    updateViewControl();
    syncPreviewMode();
    void refreshAuth();
  });

  function updateAuthControls() {
    if (commentsControls) commentsControls.hidden = !auth.admin;
    if (!auth.admin) {
      setStatus("");
      return;
    }
    const name = auth.user?.login || "GitHub";
    setStatus(`Feedback: ${name}`);
    status.title = auth.local
      ? `Signed in as ${name}. Local resolution mode is available.`
      : `Signed in as ${name}. Resolution controls are available.`;
  }

  function updateViewControl() {
    if (!viewControl || !viewSelect) {
      return;
    }

    viewControl.hidden = !auth.admin;
    if (exportButton) {
      exportButton.hidden = !auth.admin;
    }
    if (adminLink) {
      adminLink.hidden = !auth.admin;
    }

    if (!auth.admin) {
      viewMode = "student";
      return;
    }

    if (!["admin", "student", "public"].includes(viewMode)) {
      viewMode = "admin";
    }

    viewSelect.value = viewMode;
  }

  viewSelect?.addEventListener("change", () => {
    viewMode = viewSelect.value;
    localStorage.setItem("comments-view-mode", viewMode);
    syncPreviewMode();
    updateFeedbackThreads();
    if (activeFeedbackParagraphId) {
      renderParagraphFeedbackPanel(activeFeedbackParagraphId);
    }
  });

  exportButton?.addEventListener("click", () => {
    downloadFeedbackSummary();
  });

  async function loadComments() {
    const own = authRevision;
    const next = await fetchJson<FeedbackComment[]>(
      `/api/comments?chapter=${encodeURIComponent(chapterSlug)}`,
    );
    if (own !== authRevision) return;
    comments = next;
    updateFeedbackThreads();
    if (activeFeedbackParagraphId) {
      renderParagraphFeedbackPanel(activeFeedbackParagraphId);
    }
  }

  function syncPreviewMode() {
    document.documentElement.dataset.commentsPreview = auth.admin
      ? viewMode
      : "";
  }

  function wireParagraphButtons() {
    for (const button of commentButtons) {
      button.addEventListener("click", () => {
        const paragraphId = button.dataset.commentButton;

        if (!paragraphId) {
          return;
        }

        if (hasVisibleComments(paragraphId)) {
          showParagraphFeedbackPanel(paragraphId);
        } else {
          openForm(paragraphId);
        }
      });
    }
  }

  function wireParagraphSelection() {
    for (const paragraph of document.querySelectorAll(
      "[data-comment-target]",
    )) {
      paragraph.addEventListener("click", (event) => {
        if (
          event.target instanceof Element &&
          event.target.closest("a, button, input, label, select, textarea")
        ) {
          return;
        }

        if (window.getSelection()?.toString()) {
          return;
        }

        toggleParagraphSelection(paragraph);
      });
    }

    document.addEventListener("click", (event) => {
      if (
        event.target instanceof Element &&
        event.target.closest(
          "[data-comment-target], [data-paragraph-feedback-panel], [data-comment-form]",
        )
      ) {
        return;
      }

      clearSelectedParagraph();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        clearSelectedParagraph();
      }
    });
  }

  function toggleParagraphSelection(paragraph: Element): void {
    if (paragraph.classList.contains("is-feedback-selected")) {
      clearSelectedParagraph();
      return;
    }

    clearSelectedParagraph();
    paragraph.classList.add("is-feedback-selected");
  }

  function clearSelectedParagraph() {
    for (const paragraph of document.querySelectorAll(
      "[data-comment-target].is-feedback-selected:not(.is-feedback-source)",
    )) {
      paragraph.classList.remove("is-feedback-selected");
    }
  }

  function clearFeedbackSource() {
    for (const paragraph of document.querySelectorAll(
      "[data-comment-target].is-feedback-source",
    )) {
      paragraph.classList.remove("is-feedback-source", "is-feedback-selected");
    }
  }

  function markFeedbackSource(paragraph: Element) {
    clearFeedbackSource();
    paragraph.classList.add("is-feedback-source");
    paragraph.classList.add("is-feedback-selected");
  }

  function canSignInToComment() {
    return auth.available !== false && Boolean(auth.loginUrl);
  }

  function commentDestination(paragraphId: string) {
    return (
      location.pathname + "?feedback=comment#" + encodeURIComponent(paragraphId)
    );
  }

  function externalPassageLink(label: string, href: string) {
    const link = document.createElement("a");
    link.textContent = label;
    link.href = href;
    // Obsidian uses this target for its native “Open in default browser” action.
    link.target = "_external";
    link.rel = "noopener noreferrer";
    return link;
  }

  function classDiscussionLink(
    paragraphId: string,
    label = "Discuss with classmates",
  ) {
    return externalPassageLink(
      label,
      location.pathname + "?inquiry=1#" + encodeURIComponent(paragraphId),
    );
  }

  function resumeParagraphComment() {
    const url = new URL(location.href);
    if (url.searchParams.get("feedback") !== "comment") return;
    const paragraph = document.getElementById(url.hash.slice(1));
    url.searchParams.delete("feedback");
    history.replaceState(history.state, "", url);
    if (!paragraph || paragraph.dataset.commentTarget !== paragraph.id) return;

    if (auth.authenticated) openForm(paragraph.id);
    else if (canSignInToComment())
      openAccount(undefined, commentDestination(paragraph.id));
    else showParagraphFeedbackPanel(paragraph.id);
  }

  function openForm(paragraphId: string): void {
    if (!auth.authenticated && !auth.admin) {
      showParagraphFeedbackPanel(paragraphId);
      return;
    }

    const paragraph = document.querySelector<HTMLElement>(
      `[data-comment-target="${cssEscape(paragraphId)}"]`,
    );

    if (!paragraph) {
      return;
    }

    closeParagraphFeedbackPanel();
    if (paragraphComposer?.dataset.commentForm !== paragraphId) {
      paragraphComposer?.remove();
      paragraphComposer = createCommentForm(paragraph, paragraphId);
    }
    markFeedbackSource(paragraph);
    paragraph.insertAdjacentElement("afterend", paragraphComposer);
    paragraphComposer.elements.audience.focus();
  }

  function createCommentForm(
    paragraph: HTMLElement,
    paragraphId: string,
  ): CommentForm {
    const form = document.createElement("form") as CommentForm;
    form.className = "paragraph-comment-form";
    form.dataset.commentForm = paragraphId;
    form.setAttribute(
      "aria-label",
      `Feedback on ${paragraphLabel(paragraphId)}`,
    );
    form.innerHTML = `
      <div class="comment-form-choices">
        <label>Visible to
          <select name="audience" aria-describedby="paragraph-feedback-visibility">
            <option value="team">You and the book team</option>
            ${hasPeerDiscussion ? '<option value="peers">My classmates…</option>' : ""}
            <option value="diary">Only me · learning diary…</option>
          </select>
        </label>
        <label data-team>Feedback type
          <select name="category" required>
            <option value="" selected disabled>Choose a type</option>
            ${feedbackCategories.map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}
          </select>
        </label>
        <button type="button" class="comment-form-help-toggle" name="help" aria-label="Feedback help" aria-controls="paragraph-feedback-help" aria-expanded="false">?</button>
      </div>
      <p id="paragraph-feedback-visibility" class="comment-form-help" data-team>The team may publish an edited Reader note without your name.</p>
      <p id="paragraph-feedback-help" class="comment-form-help" hidden>You can read the team’s replies at this paragraph. If the team publishes a Reader note, your name and private replies are left out. Choose “Only me” for your learning diary.${hasPeerDiscussion ? " Choose “My classmates” for a course discussion." : ""}</p>
      <label data-team>Your feedback
        <textarea name="body" rows="3" required maxlength="4000"></textarea>
      </label>
      <div data-team>
        <label class="inline-option"><input type="checkbox" name="anonymous" aria-describedby="paragraph-feedback-anonymity"> Hide my name in the thread</label>
        <p id="paragraph-feedback-anonymity" class="comment-form-help" hidden>Feedback admins can still see your GitHub identity.</p>
      </div>
      <p id="paragraph-feedback-destination" class="comment-form-help" aria-live="polite" hidden></p>
      <div class="comment-form-actions">
        <button type="submit" class="comment-form-primary" name="sendFeedback" data-team>Send feedback</button>
        <button type="button" name="closeComposer">Close</button>
      </div>
    `;
    const {
      anonymous,
      audience,
      body: textarea,
      category,
      help,
      closeComposer,
      sendFeedback,
    } = form.elements;
    const discussion = hasPeerDiscussion
      ? classDiscussionLink(paragraphId, "Open peer discussion")
      : null;
    const diary = externalPassageLink("Open diary guide", "/diary/");
    for (const link of [discussion, diary]) {
      if (!link) continue;
      link.className = "comment-form-primary";
      link.hidden = true;
      closeComposer.before(link);
    }
    const destination = requireElement(
      form.querySelector<HTMLElement>("#paragraph-feedback-destination"),
      "feedback destination",
    );
    const explanation = requireElement(
      form.querySelector<HTMLElement>("#paragraph-feedback-help"),
      "feedback help",
    );
    const identity = requireElement(
      form.querySelector<HTMLElement>("#paragraph-feedback-anonymity"),
      "feedback identity",
    );
    const formError = document.createElement("span");
    formError.setAttribute("role", "alert");
    form.append(formError);
    audience.addEventListener("change", () => {
      const team = audience.value === "team";
      for (const field of form.querySelectorAll<HTMLElement>("[data-team]"))
        field.hidden = !team;
      for (const input of [textarea, category, anonymous])
        input.disabled = !team;
      if (discussion) discussion.hidden = audience.value !== "peers";
      diary.hidden = audience.value !== "diary";
      destination.hidden = team;
      destination.textContent = team
        ? ""
        : audience.value === "peers"
          ? "Choose your group or course cohort in peer discussion. Your feedback draft stays here."
          : "Write a private reflection in your learning diary. Your feedback draft stays here.";
      audience.setAttribute(
        "aria-describedby",
        team ? "paragraph-feedback-visibility" : destination.id,
      );
      formError.textContent = "";
    });
    help.addEventListener("click", () => {
      explanation.hidden = !explanation.hidden;
      help.setAttribute("aria-expanded", String(!explanation.hidden));
    });
    anonymous.addEventListener("change", () => {
      identity.hidden = !anonymous.checked;
    });
    closeComposer.addEventListener("click", () => {
      form.remove();
      clearFeedbackSource();
      paragraph
        .querySelector<HTMLButtonElement>("[data-comment-button]")
        ?.focus();
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (audience.value !== "team" || sendFeedback.disabled) return;
      const body = textarea.value.trim();
      if (!body) {
        formError.textContent = "Write your feedback before sending.";
        textarea.focus();
        return;
      }
      sendFeedback.disabled = true;
      audience.disabled = true;
      formError.textContent = "";

      try {
        await fetchJson("/api/comments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chapter: chapterSlug,
            paragraphId,
            category: category.value,
            anonymous: anonymous.checked,
            body,
          }),
        });
      } catch (error) {
        formError.textContent = errorMessage(error);
        sendFeedback.disabled = false;
        audience.disabled = false;
        return;
      }
      let confirmation =
        "Feedback sent to the book’s feedback team. You can read their replies here.";
      try {
        await loadComments();
      } catch {
        confirmation =
          "Feedback sent. Reload the page to see the updated discussion.";
      }
      if (paragraphComposer === form) {
        paragraphComposer = null;
        if (form.isConnected)
          showParagraphFeedbackPanel(paragraphId, confirmation);
      }
    });
    return form;
  }

  function showParagraphFeedbackPanel(
    paragraphId: string,
    confirmation?: string,
  ): void {
    activeFeedbackParagraphId = paragraphId;
    document.querySelector("[data-comment-form]")?.remove();
    renderParagraphFeedbackPanel(paragraphId, confirmation);
  }

  function renderParagraphFeedbackPanel(
    paragraphId: string,
    confirmation?: string,
  ): void {
    closeParagraphFeedbackPanel(false);

    const paragraph = document.querySelector<HTMLElement>(
      `[data-comment-target="${cssEscape(paragraphId)}"]`,
    );

    if (!paragraph) {
      activeFeedbackParagraphId = null;
      return;
    }

    const relatedComments = getVisibleComments().filter(
      (comment) => comment.paragraphId === paragraphId,
    );
    const panel = document.createElement("aside");
    panel.className = "paragraph-feedback-panel";
    panel.dataset.paragraphFeedbackPanel = paragraphId;

    const header = document.createElement("div");
    header.className = "paragraph-feedback-panel-header";
    const title = document.createElement("h3");
    title.textContent = "Related feedback";
    header.append(title);
    if (auth.authenticated || auth.admin) {
      const add = document.createElement("button");
      add.type = "button";
      add.textContent = "Add comment";
      add.addEventListener("click", () => openForm(paragraphId));
      header.append(add);
    } else if (canSignInToComment()) {
      header.append(
        externalPassageLink(
          "Sign in to comment",
          commentDestination(paragraphId),
        ),
      );
    }
    const close = document.createElement("button");
    close.type = "button";
    close.setAttribute("aria-label", "Close related feedback");
    close.textContent = "Close";
    close.addEventListener("click", () => {
      closeParagraphFeedbackPanel();
      paragraph
        .querySelector<HTMLButtonElement>("[data-comment-button]")
        ?.focus();
    });
    header.append(close);
    panel.append(header);
    if (confirmation) {
      const message = document.createElement("p");
      message.setAttribute("role", "status");
      message.textContent = confirmation;
      panel.append(message);
    }
    if (hasPeerDiscussion) {
      const discussion = document.createElement("p");
      discussion.append(
        classDiscussionLink(paragraphId),
        " in your group or course cohort.",
      );
      panel.append(discussion);
    }
    if (!auth.authenticated && !auth.admin && !canSignInToComment()) {
      const unavailable = document.createElement("p");
      unavailable.textContent = "Feedback sign-in is unavailable here.";
      panel.append(unavailable);
    }

    if (!relatedComments.length) {
      const empty = document.createElement("p");
      empty.textContent = "No visible feedback for this paragraph yet.";
      panel.append(empty);
    }

    for (const comment of relatedComments) {
      panel.append(renderCompactComment(comment));
    }

    markFeedbackSource(paragraph);
    paragraph.insertAdjacentElement("afterend", panel);
  }

  function closeParagraphFeedbackPanel(resetActive = true) {
    document.querySelector("[data-paragraph-feedback-panel]")?.remove();
    clearFeedbackSource();
    if (resetActive) {
      activeFeedbackParagraphId = null;
    }
  }

  function renderCompactComment(comment: FeedbackComment): HTMLElement {
    const card = document.createElement("article");
    card.className = "comment-card paragraph-feedback-card";
    card.classList.toggle("is-featured", Boolean(comment.publicNote));
    card.innerHTML = `
      <div class="comment-meta">
        <strong></strong>
        <span></span>
      </div>
      <p></p>
    `;
    requireElement(card.querySelector("strong"), "comment author").textContent =
      displayAuthor(comment);
    requireElement(card.querySelector("span"), "comment date").textContent =
      new Date(comment.createdAt).toLocaleString();
    requireElement(card.querySelector("p"), "comment body").textContent =
      comment.body;
    appendCommentLabel(card, labelFor(feedbackCategories, comment.category));
    if (isAcknowledged(comment)) {
      appendCommentLabel(card, feedbackResolutionLabels.acknowledged);
    }
    renderReplies(card, comment);

    if (auth.admin && viewMode === "admin" && !comment.publicNote) {
      const actions = document.createElement("div");
      actions.className = "comment-card-actions";

      if (comment.hiddenAt) {
        const hidden = document.createElement("em");
        hidden.textContent = `Hidden by ${comment.hiddenBy || "admin"}`;
        requireElement(
          card.querySelector<HTMLElement>(".comment-meta"),
          "comment meta",
        ).append(hidden);
      }

      if (!comment.hiddenAt) {
        actions.append(
          renderActionButton("Reply", () => replyToComment(comment.id)),
        );

        const menu = renderActionMenu();
        menu.append(
          renderActionButton(
            comment.featuredAt ? "Unfeature" : "Feature",
            () =>
              comment.featuredAt
                ? unfeatureComment(comment.id)
                : featureComment(comment),
          ),
        );

        if (auth.local && editableSlug && comment.featuredAt) {
          menu.append(
            renderActionButton("Promote", () =>
              promoteClarification(comment, editableSlug),
            ),
          );
        }

        menu.append(renderActionButton("Hide", () => hideComment(comment.id)));
        menu.append(
          renderActionButton("Resolve", () => resolveComment(comment.id)),
        );
        actions.append(menu);
      } else {
        actions.append(
          renderActionButton("Resolve", () => resolveComment(comment.id)),
        );
      }

      card.append(actions);
    }

    return card;
  }

  function renderActionButton(
    label: string,
    action: () => void | Promise<void>,
  ): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => {
      void action();
    });

    return button;
  }

  function renderActionMenu(): HTMLDetailsElement {
    const menu = document.createElement("details");
    menu.className = "comment-action-menu";

    const summary = document.createElement("summary");
    summary.textContent = "More";
    menu.append(summary);

    return menu;
  }

  function wireReflectionButtons() {
    if (!reflectionPrompts) return;
    const result = document.createElement("span");
    result.setAttribute("role", "status");
    reflectionPrompts.append(result);
    for (const button of reflectionButtons) {
      button.addEventListener("click", async () => {
        if (!auth.authenticated && !auth.admin) {
          openAccount();
          return;
        }

        const prompt = button.dataset.reflectionButton || "";
        const body = window.prompt(prompt);

        if (!body?.trim()) {
          return;
        }

        try {
          await fetchJson("/api/comments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chapter: chapterSlug,
              paragraphId: chapterReflectionId,
              category: "reflection",
              body,
            }),
          });
        } catch (error) {
          result.textContent = errorMessage(error);
          return;
        }
        result.textContent = "Reflection posted.";
        try {
          await loadComments();
        } catch {
          result.textContent = "Reflection posted. Reload the page to see it.";
        }
      });
    }
  }

  function renderReplies(card: HTMLElement, comment: FeedbackComment): void {
    const replies = Array.isArray(comment.replies) ? comment.replies : [];

    if (!replies.length) {
      return;
    }

    const replyList = document.createElement("div");
    replyList.className = "comment-replies";

    for (const reply of replies) {
      const item = document.createElement("article");
      item.className = "comment-reply";
      item.innerHTML = `
        <div class="comment-meta">
          <strong></strong>
          <span></span>
        </div>
        <p></p>
      `;
      requireElement(item.querySelector("strong"), "reply author").textContent =
        reply.author?.login || "Book author";
      requireElement(item.querySelector("span"), "reply date").textContent =
        new Date(reply.createdAt).toLocaleString();
      requireElement(item.querySelector("p"), "reply body").textContent =
        reply.body;
      replyList.append(item);
    }

    card.append(replyList);
  }

  function appendCommentLabel(card: HTMLElement, label: string): void {
    if (!label) {
      return;
    }

    const tag = document.createElement("em");
    tag.textContent = label;
    requireElement(
      card.querySelector<HTMLElement>(".comment-meta"),
      "comment meta",
    ).append(tag);
  }

  function getVisibleComments(): FeedbackComment[] {
    if (auth.admin && viewMode === "admin") {
      return comments.filter(
        (comment) =>
          !comment.resolvedAt || comment.featuredAt || isAcknowledged(comment),
      );
    }

    if (auth.admin && viewMode === "public") {
      return publicNotesFromComments(comments);
    }

    const userLogin = auth.user?.login;

    if (!userLogin) {
      return publicNotesFromComments(comments);
    }

    const own = comments.filter(
      (comment) =>
        !comment.hiddenAt &&
        comment.author?.login === userLogin &&
        (!comment.resolvedAt || comment.featuredAt || isAcknowledged(comment)),
    );
    const ownIds = new Set(own.map((comment) => comment.id));

    return [
      ...own,
      ...publicNotesFromComments(comments).filter(
        (comment) => !comment.sourceId || !ownIds.has(comment.sourceId),
      ),
    ];
  }

  function isAcknowledged(comment: FeedbackComment): boolean {
    return (
      Boolean(comment.resolvedAt) && comment.resolutionReason === "acknowledged"
    );
  }

  function publicNotesFromComments(
    items: FeedbackComment[],
  ): FeedbackComment[] {
    return items.filter(hasPublicNote).map(
      (comment): FeedbackComment => ({
        id: `featured-${comment.id}`,
        sourceId: comment.id,
        chapter: comment.chapter,
        paragraphId: comment.paragraphId,
        body: comment.featuredText || comment.body,
        author: { login: "Reader note", avatarUrl: null, url: null },
        createdAt: comment.featuredAt,
        featuredAt: comment.featuredAt,
        publicNote: true,
        replies: [],
      }),
    );
  }

  function hasPublicNote(
    comment: FeedbackComment,
  ): comment is FeedbackComment & { featuredAt: string } {
    return Boolean(comment.featuredAt) && !comment.hiddenAt;
  }

  async function resolveComment(id: string): Promise<void> {
    const reason = window.prompt(
      `Resolution reason: ${feedbackResolutionReasons.join(", ")}`,
      "fixed",
    );

    if (!reason?.trim()) {
      return;
    }

    await fetchJson(`/api/comments/${encodeURIComponent(id)}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: reason.trim().toLowerCase() }),
    });
    await loadComments();
    setStatus("Comment resolved.");
  }

  async function hideComment(id: string): Promise<void> {
    await fetchJson(`/api/comments/${encodeURIComponent(id)}/hide`, {
      method: "POST",
    });
    await loadComments();
    setStatus("Comment hidden.");
  }

  async function replyToComment(id: string): Promise<void> {
    const body = window.prompt("Reply to this comment");

    if (!body?.trim()) {
      return;
    }

    await fetchJson(`/api/comments/${encodeURIComponent(id)}/replies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    await loadComments();
    setStatus("Reply posted.");
  }

  async function featureComment(comment: FeedbackComment): Promise<void> {
    const featuredText = window.prompt(
      "Public note to show to readers",
      comment.featuredText || comment.body,
    );

    if (!featuredText?.trim()) {
      return;
    }

    await fetchJson(`/api/comments/${encodeURIComponent(comment.id)}/feature`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featuredText }),
    });
    await loadComments();
    setStatus("Comment featured.");
  }

  async function unfeatureComment(id: string): Promise<void> {
    await fetchJson(`/api/comments/${encodeURIComponent(id)}/unfeature`, {
      method: "POST",
    });
    await loadComments();
    setStatus("Comment unfeatured.");
  }

  async function promoteClarification(
    comment: FeedbackComment,
    sourceSlug: string,
  ): Promise<void> {
    const text = window.prompt(
      "Clarification text to append to this page’s Markdown",
      comment.featuredText || comment.body,
    );

    if (!text?.trim()) {
      return;
    }

    const sourceUrl = `/api/chapters/${encodeURIComponent(sourceSlug)}`;
    const chapter = await fetchJson<ChapterSource>(sourceUrl);
    await fetchJson(sourceUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: appendClarification(chapter.content, text),
      }),
    });
    setStatus("Clarification appended to Markdown.");
  }

  function updateFeedbackThreads(): void {
    const visibleComments = getVisibleComments();
    if (chapterReflections) {
      const reflections = visibleComments.filter(
        (comment) => comment.paragraphId === chapterReflectionId,
      );
      requireElement(
        chapterReflections.querySelector<HTMLElement>(
          "[data-chapter-reflection-cards]",
        ),
        "chapter reflection cards",
      ).replaceChildren(...reflections.map(renderCompactComment));
      chapterReflections.hidden = reflections.length === 0;
    }

    const counts = visibleComments.reduce<Map<string, number>>(
      (result, comment) => {
        result.set(
          comment.paragraphId,
          (result.get(comment.paragraphId) || 0) + 1,
        );

        return result;
      },
      new Map(),
    );

    for (const button of commentButtons) {
      const count = counts.get(button.dataset.commentButton || "") || 0;
      button.classList.toggle("has-comments", count > 0);
      button.dataset.commentCount = count > 0 ? String(count) : "";
      button.setAttribute(
        "aria-label",
        count > 0
          ? `Comment on this paragraph. ${count} related ${count === 1 ? "comment" : "comments"}.`
          : "Comment on this paragraph",
      );
    }
  }

  function hasVisibleComments(paragraphId: string): boolean {
    return getVisibleComments().some(
      (comment) => comment.paragraphId === paragraphId,
    );
  }

  function labelFor(options: FeedbackOption[], value: string | undefined) {
    return options.find(([option]) => option === value)?.[1] || "";
  }

  function downloadFeedbackSummary() {
    const lines = [
      `# Feedback summary for ${chapterSlug}`,
      "",
      `Generated: ${new Date().toISOString()}`,
      "",
    ];

    for (const comment of comments) {
      lines.push(`## ${paragraphLabel(comment.paragraphId)}`);
      lines.push(`- Type: ${comment.type || "comment"}`);
      lines.push(
        `- Category: ${labelFor(feedbackCategories, comment.category) || comment.category || "Uncategorized"}`,
      );
      lines.push(`- Author: ${comment.author?.login || "Unknown"}`);
      lines.push(`- Created: ${comment.createdAt}`);
      lines.push(
        `- Status: ${
          comment.resolvedAt
            ? `resolved (${comment.resolutionReason || "no reason"})`
            : "unresolved"
        }`,
      );
      lines.push("");
      lines.push(comment.body || "");
      lines.push("");
    }

    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${chapterSlug}-feedback-summary.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function appendClarification(source: string, text: string): string {
    const block = `\n\n> **Clarification:** ${text.trim().replace(/\n+/g, "\n> ")}\n`;
    const marker = "\n---\n";
    const markerIndex = source.lastIndexOf(marker);

    if (markerIndex === -1) {
      return `${source.trimEnd()}${block}\n`;
    }

    return `${source.slice(0, markerIndex).trimEnd()}${block}${source.slice(markerIndex)}`;
  }

  async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(url, options);
    const data = (await response.json().catch(() => ({}))) as {
      message?: string;
    };

    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data as T;
  }

  function requireElement<T extends HTMLElement>(
    element: T | null,
    name: string,
  ): T {
    if (!element) {
      throw new Error(`Missing ${name}`);
    }

    return element;
  }

  function paragraphLabel(paragraphId: string): string {
    if (paragraphId === chapterReflectionId) {
      return "Chapter reflection";
    }

    return `Paragraph ${commentButtons.findIndex((button) => button.dataset.commentButton === paragraphId) + 1}`;
  }

  function displayAuthor(comment: FeedbackComment): string {
    return comment.anonymous
      ? "Anonymous student"
      : comment.author?.login || "GitHub user";
  }

  function cssEscape(value: string): string {
    return "CSS" in window && typeof CSS.escape === "function"
      ? CSS.escape(value)
      : value.replace(/"/g, '\\"');
  }

  function setStatus(message: string): void {
    status.textContent = message;
  }

  function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Request failed";
  }
}
