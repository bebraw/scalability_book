export interface GitHubAccount {
  id: number;
  login: string;
  avatarUrl?: string | null;
  url?: string | null;
}
export interface CourseAccount {
  id: string;
  login: string;
  provider?: "github" | "email";
  courseId?: string;
}
export interface SiteAccount {
  local: boolean;
  github: {
    available: boolean;
    user: GitHubAccount | null;
    loginUrl: string | null;
  };
  course: {
    available: boolean;
    emailAvailable: boolean;
    user: CourseAccount | null;
  };
}

/** Inputs must come from verified sessions, never request bodies or profile matches. */
export function siteAccount(options: {
  github: GitHubAccount | null;
  course: CourseAccount | null;
  githubAvailable: boolean;
  courseAvailable: boolean;
  emailAvailable: boolean;
  local?: boolean;
}): SiteAccount {
  const github =
    options.github &&
    Number.isSafeInteger(options.github.id) &&
    options.github.id > 0
      ? options.github
      : null;
  return {
    local: Boolean(options.local),
    github: {
      available: options.githubAvailable,
      user: github,
      loginUrl:
        options.githubAvailable && !options.local
          ? "/api/auth/github/start"
          : null,
    },
    course: {
      available: options.courseAvailable,
      emailAvailable: options.emailAvailable,
      user: options.course,
    },
  };
}

export function safeReturnTo(value: string | null): string {
  if (
    !value?.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\r\n]/.test(value)
  )
    return "/";
  const url = new URL(value, "https://book.invalid");
  return url.origin === "https://book.invalid"
    ? url.pathname + url.search + url.hash
    : "/";
}

export function courseSignInDestination(course: string, returnTo: string) {
  const query = new URLSearchParams({ returnTo: safeReturnTo(returnTo) });
  if (course) query.set("course", course);
  return `/course/?${query}`;
}
