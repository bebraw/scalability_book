/** Book comments keep their original slugs. Project and case pages include
 * their full route so a brief, its archived editions and the book stay distinct.
 * A doubled hyphen cannot occur within a normalized route component. */
export function feedbackPageKey(pathname: string): string | null {
  // Keep existing discussions with their brief after the project landing page moved.
  if (pathname === "/project/") return "page--project--introduction";
  if (pathname === "/project/contract/") return "page--project";
  const book = /^\/(?:chapters|appendices|parts)\/([a-z0-9-]+)\/$/.exec(
    pathname,
  );
  if (book?.[1]) return book[1];

  if (
    !/^\/(?:project|case-studies)(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*\/$/.test(
      pathname,
    )
  )
    return null;
  return `page--${pathname.slice(1, -1).replaceAll("/", "--")}`;
}
