import { renderHtmlisp } from "./htmlisp.ts";
import { createHash } from "node:crypto";
import { renderThemeBootstrap } from "./theme-bootstrap.ts";
import { escapeAttribute, escapeHtml, slugify } from "./text.ts";
import type { RenderedMarkdown, TableOfContentsItem } from "./markdown.ts";
import {
  getOpenGraphCardTitle,
  getOpenGraphImagePath,
  getOpenGraphLabel,
  type OpenGraphCard,
} from "./open-graph.ts";

type SiteConfig = {
  author: { name: string; url: string };
  course: unknown;
  description: string;
  domain: string;
  themes: { id: string; label: string }[];
  title: string;
};
type CaseStudy = {
  summary: string;
  title: string;
  url: string;
};
export type BookPage = {
  ariaDisabled?: string | null;
  className?: string;
  collection: string;
  createdAt?: string;
  file: string;
  index?: number;
  kind: string;
  label: string;
  number: string;
  part?: PartMetadata | null;
  published?: boolean;
  slug: string;
  source: string;
  status?: string;
  title: string;
  updatedAt?: string;
  url: string | null;
};
export type PartMetadata = {
  number: string;
  title: string;
  description: string;
  file: string;
  chapters: string[];
  partPage?: BookPage | null;
};
type PartMetadataCollection = {
  byChapter: Map<string, PartMetadata>;
  parts: PartMetadata[];
};
type Templates = {
  readerSearch: string;
  baseLayout: string;
  bookContents: string;
  bookNavigation: string;
  pageOutline: string;
  bookPage: string;
  paginationLink: string;
  siteIndex: string;
};
type RenderPart = Omit<PartMetadata, "chapters" | "partPage"> & {
  chapters: BookPage[];
  partPage?: BookPage | null;
};
type CreateSiteRendererOptions = {
  caseStudies: CaseStudy[];
  chapters: BookPage[];
  config: SiteConfig;
  indexChapters: BookPage[];
  indexPartPages: BookPage[];
  partMetadata: PartMetadataCollection;
  templates: Templates;
  assetUrl?: (url: string) => string;
  learningScript?: string;
  bookNavigationScript?: string;
  onOpenGraphCard?: (card: OpenGraphCard) => void;
};
type RenderBookPageOptions = {
  page: BookPage;
  rendered: RenderedMarkdown;
  previous?: BookPage;
  next?: BookPage;
};
type RenderLayoutOptions = {
  title: string;
  description: string;
  currentUrl: string | null;
  stylesheets?: string[];
  scripts?: string[];
  children: string;
};

export function createSiteRenderer({
  caseStudies,
  chapters,
  config,
  indexChapters,
  indexPartPages,
  partMetadata,
  templates,
  assetUrl = (url) => url,
  learningScript,
  bookNavigationScript,
  onOpenGraphCard,
}: CreateSiteRendererOptions) {
  const themeBootstrap = renderThemeBootstrap(config.themes);
  const contentsParts = getContentsParts();

  return {
    renderBookContents,
    renderBookPage,
    renderHome,
    renderLayout,
    renderNavigation,
  };

  function renderHome(): string {
    const firstChapter = chapters[0];
    if (!firstChapter?.url) {
      throw new Error("At least one chapter is required");
    }

    return renderHtmlisp(templates.siteIndex, {
      homeParts: contentsParts
        .filter((part) => part.number && part.partPage?.url)
        .map((part) => ({
          number: part.number,
          title: part.title.split(" — ")[0],
          description: part.description,
          url: part.partPage?.url,
        })),
      featuredCase: caseStudies[0] ?? null,
      coverAlt: `Cover of ${config.title}`,
      coverImageUrl: "/assets/book-cover.svg",
      title: config.title,
      course: config.course,
      firstChapterUrl: firstChapter.url,
    });
  }

  function renderBookContents(): string {
    return renderHtmlisp(templates.bookContents, {
      bookParts: contentsParts.map(renderContentsPart).join("\n"),
    });
  }

  function renderBookPage({
    page,
    rendered,
    previous,
    next,
  }: RenderBookPageOptions): string {
    return renderHtmlisp(templates.bookPage, {
      bookNavigation: renderNavigation({
        chapterOutline: page.url?.startsWith("/chapters/") ?? false,
        label: "Book navigation",
        contentsHeading: "Book contents",
        contentsClass: "book-sidebar",
        contents: contentsParts
          .map((part) => renderSidebarPart(part, page))
          .join("\n"),
        outlineHeading: "On this page",
        tableOfContents: rendered.tableOfContents,
      }),
      chapterFile: page.file,
      chapterLabel: page.label,
      chapterSlug: page.slug,
      content: insertChapterHistory(rendered.content, page),
      nextLink: renderPaginationLink(next, "Next", "next"),
      previousLink: renderPaginationLink(previous, "Previous", "prev"),
    });
  }

  function renderLayout({
    title,
    description,
    currentUrl,
    stylesheets = [],
    scripts = [],
    children,
  }: RenderLayoutOptions): string {
    const canonicalUrl = `https://${config.domain}${currentUrl}`;
    const imagePath = getOpenGraphImagePath(currentUrl);
    const imageUrl = `https://${config.domain}${imagePath}`;
    const cardTitle = getOpenGraphCardTitle(title, config.title);
    const imageAlt =
      cardTitle === config.title
        ? `Social preview for ${config.title}`
        : `Social preview for ${cardTitle}, from ${config.title}`;

    onOpenGraphCard?.({
      imagePath,
      label: getOpenGraphLabel(currentUrl),
      title: cardTitle,
    });

    const hasAssistant = Boolean(
      learningScript &&
      currentUrl &&
      (currentUrl === "/" ||
        /^\/(contents|chapters|appendices|parts|concepts|explore|demos|case-studies|project|notebook|course)\//.test(
          currentUrl,
        )),
    );
    const currentSection = (path: string) =>
      currentUrl === path
        ? "page"
        : currentUrl?.startsWith(path)
          ? "location"
          : undefined;
    return renderHtmlisp(templates.baseLayout, {
      contentsCurrent:
        currentSection("/contents/") ||
        (/^\/(chapters|parts|appendices)\//.test(currentUrl || "")
          ? "location"
          : undefined),
      projectCurrent: currentSection("/project/"),
      casesCurrent: currentSection("/case-studies/"),
      demosCurrent: currentSection("/demos/"),
      conceptsCurrent: currentSection("/concepts/"),
      hasAssistant,
      authorName: config.author.name,
      authorUrl: config.author.url,
      canonicalUrl,
      children,
      description,
      learningRevision: createHash("sha256").update(children).digest("hex"),
      mainStylesheetUrl: assetUrl("/styles.css"),
      readerSearch: templates.readerSearch,
      searchScriptUrl: assetUrl("/search/search.js"),
      themeBootstrap,
      themeScriptUrl: assetUrl("/theme.js"),
      ogImageAlt: imageAlt,
      ogImageUrl: imageUrl,
      scriptTags: [
        ...new Set([
          "/account.js",
          ...scripts,
          ...(hasAssistant && learningScript ? [learningScript] : []),
        ]),
      ]
        .map(
          (src) =>
            `<script src="${escapeAttribute(assetUrl(src))}" defer></script>`,
        )
        .join("\n"),
      siteTitle: config.title,
      stylesheetTags: stylesheets
        .map(
          (href) =>
            `<link rel="stylesheet" href="${escapeAttribute(assetUrl(href))}" />`,
        )
        .join("\n"),
      themes: config.themes,
      title,
    });
  }

  function renderNavigation({
    chapterOutline = false,
    label,
    contentsHeading,
    contentsClass,
    contents,
    outlineHeading,
    tableOfContents,
  }: {
    chapterOutline?: boolean;
    label: string;
    contentsHeading: string;
    contentsClass: string;
    contents: string;
    outlineHeading: string;
    tableOfContents: TableOfContentsItem[];
  }): string {
    const headings = tableOfContents.filter(
      (item) => item.level > 1 && item.level < 4,
    );

    const outline = renderHtmlisp(templates.pageOutline, {
      outlineHeading,
      headings: headings.map((item) => ({
        ...item,
        className: `toc-level-${item.level}`,
        href: `#${item.slug}`,
      })),
    });
    const outlineFirst = chapterOutline && headings.length > 0;
    return renderHtmlisp(templates.bookNavigation, {
      bookNavigationScript,
      label,
      contentsHeading,
      contentsPanelClass: `book-navigation-panel ${contentsClass}`,
      contents,
      toggleLabel: outlineFirst ? "Chapter outline" : "Navigation",
      leadingOutline: outlineFirst ? outline : "",
      trailingOutline: outlineFirst ? "" : outline,
    });
  }

  function getContentsParts(): RenderPart[] {
    const chapterByFile = new Map(
      indexChapters.map((chapter) => [chapter.file, chapter]),
    );
    const partPageByFile = new Map(
      indexPartPages.map((partPage) => [partPage.file, partPage]),
    );
    const assignedFiles = new Set();
    const parts: RenderPart[] = partMetadata.parts.map((part) => {
      const partPage = part.file ? partPageByFile.get(part.file) || null : null;
      const partChapters = part.chapters
        .map((file) => chapterByFile.get(file))
        .filter((chapter): chapter is BookPage => Boolean(chapter));

      for (const chapter of partChapters) {
        assignedFiles.add(chapter.file);
      }

      return {
        ...part,
        partPage,
        chapters: partChapters,
      };
    });
    const unassignedChapters = indexChapters.filter(
      (chapter) => !assignedFiles.has(chapter.file),
    );

    if (unassignedChapters.length > 0) {
      parts.unshift({
        number: "",
        title: "Front matter",
        description: "",
        file: "",
        partPage: null,
        chapters: unassignedChapters,
      });
    }

    return parts.filter((part) => part.chapters.length > 0);
  }

  function renderContentsPart(part: RenderPart): string {
    const heading = part.number
      ? `Part ${part.number}: ${part.title}`
      : part.title;
    const headingContent = part.partPage
      ? `<a href="${escapeAttribute(part.partPage.url)}">${escapeHtml(heading)}</a>`
      : escapeHtml(heading);

    return `<section class="book-part" aria-labelledby="${slugify(heading)}-heading">
  <div class="book-part-header">
    <h2 id="${slugify(heading)}-heading">${headingContent}</h2>
  </div>
  <ol class="chapter-grid">
    ${part.chapters.map(renderContentsChapter).join("\n    ")}
  </ol>
</section>`;
  }

  function renderContentsChapter(chapter: BookPage): string {
    const label =
      chapter.label ||
      (chapter.number === "0" ? "Introduction" : `Chapter ${chapter.number}`);
    const status = chapter.status
      ? `<em>${escapeHtml(chapter.status)}</em>`
      : "";
    const inner = `<span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(chapter.title)}</strong>
      ${status}`;

    if (!chapter.published) {
      return `<li class="${escapeAttribute(chapter.className || "")}"><span class="chapter-card" aria-disabled="true">
      ${inner}
    </span></li>`;
    }

    return `<li class="${escapeAttribute(chapter.className || "")}"><a href="${escapeAttribute(chapter.url || "")}">
      ${inner}
    </a></li>`;
  }

  function renderSidebarPart(
    part: RenderPart,
    currentChapter: BookPage,
  ): string {
    const heading = part.number
      ? `Part ${part.number}: ${part.title}`
      : part.title;
    const headingContent = part.partPage
      ? `<a href="${escapeAttribute(part.partPage.url)}"${
          part.partPage.slug === currentChapter.slug
            ? ' aria-current="page"'
            : ""
        }>${escapeHtml(heading)}</a>`
      : escapeHtml(heading);

    return `<section class="book-sidebar-part">
  <h2>${headingContent}</h2>
  <ol>
    ${part.chapters.map((chapter) => renderSidebarChapter(chapter, currentChapter)).join("\n    ")}
  </ol>
</section>`;
  }

  function renderSidebarChapter(
    chapter: BookPage,
    currentChapter: BookPage,
  ): string {
    const ariaCurrent =
      chapter.slug === currentChapter.slug ? ' aria-current="page"' : "";
    const number =
      chapter.kind === "part"
        ? chapter.label
        : chapter.number === "0"
          ? "Intro"
          : chapter.number;
    const inner =
      chapter.kind === "part"
        ? `<span class="book-sidebar-part-link">${escapeHtml(`${number}: ${chapter.title}`)}</span>`
        : `<span>${escapeHtml(number)}</span><span>${escapeHtml(chapter.title)}</span>`;

    if (!chapter.published) {
      return `<li><span class="book-sidebar-disabled" aria-disabled="true">${inner}</span></li>`;
    }

    return `<li><a href="${escapeAttribute(chapter.url || "")}"${ariaCurrent}>${inner}</a></li>`;
  }

  function renderPaginationLink(
    chapter: BookPage | undefined,
    label: string,
    rel: string,
  ): string {
    if (!chapter) {
      return "<span></span>";
    }

    return renderHtmlisp(templates.paginationLink, {
      label,
      rel,
      title: chapter.title,
      url: chapter.url || "",
    });
  }
}

function insertChapterHistory(content: string, page: BookPage): string {
  if (!page.updatedAt) {
    return content;
  }

  // The reading PDF imports this article without the website stylesheet.
  const created = page.createdAt
    ? `<span class="chapter-created"> · Created <time datetime="${escapeAttribute(page.createdAt)}">${escapeHtml(formatGitDate(page.createdAt))}</time></span>`
    : "";
  const history = `<div class="chapter-history">
  Updated <time datetime="${escapeAttribute(page.updatedAt)}">${escapeHtml(formatGitDate(page.updatedAt))}</time>${created}
</div>`;
  const headingEnd = content.indexOf("</h1>");

  if (headingEnd === -1) {
    return `${history}\n${content}`;
  }

  const insertionPoint = headingEnd + "</h1>".length;

  return `${content.slice(0, insertionPoint)}\n${history}${content.slice(insertionPoint)}`;
}

function formatGitDate(value: string): string {
  const calendarDate = value.slice(0, 10);
  const date = new Date(`${calendarDate}T00:00:00Z`);

  if (Number.isNaN(date.valueOf())) {
    return calendarDate;
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    year: "numeric",
  }).format(date);
}
