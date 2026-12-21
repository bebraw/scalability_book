const movedPages = new Map([
  ["/project/introduction", "/project/"],
  ["/case-studies/temper", "/chapters/scalable-development/#temper-scheduler"],
  [
    "/case-studies/modern-web-guidance",
    "/chapters/scalable-development/#checking-a-logout-dialog",
  ],
  [
    "/appendices/evaluating-agentic-workflows",
    "/chapters/benchmarking/#observe-the-agentic-workflow-too",
  ],
]);

export function movedReadingLocation(url: URL): string | undefined {
  const path = url.pathname.replace(/\/(?:index\.html)?$/, "");
  const destination = movedPages.get(path);
  if (!destination) return;

  const target = new URL(destination, url);
  return target.pathname + url.search + target.hash;
}
