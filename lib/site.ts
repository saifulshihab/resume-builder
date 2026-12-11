function resolveSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured) return configured.replace(/\/+$/, "");
  // Provided automatically by Vercel at build and run time.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

/** The site's public origin, without a trailing slash. */
export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "Resume Builder";
export const REPO_URL = "https://github.com/saifulshihab/resume-builder";
export const AUTHOR_NAME = "Saiful Islam";
export const AUTHOR_URL = "https://github.com/saifulshihab";

/*
 * Search snippets: Google shows about 60 characters of a title and 155 of a
 * description, so the most important words come first.
 */
export const SITE_TITLE = "Free Resume Builder – Create a PDF Resume, No Sign-up";
export const SITE_DESCRIPTION =
  "Create a professional, ATS-friendly resume in minutes. Add sections, drag to reorder, preview live and download a clean PDF. Free, private, no sign-up.";

export const SITE_KEYWORDS = [
  "free resume builder",
  "resume builder",
  "cv maker",
  "resume maker no sign up",
  "ATS friendly resume",
  "resume PDF download",
  "online resume editor",
  "professional resume template",
  "open source resume builder",
];

/** Brand accent (--color-accent), used for the browser UI and app icons. */
export const THEME_COLOR = "#0f766e";

/**
 * Next.js merges metadata shallowly: a page that sets `openGraph` replaces the
 * layout's object entirely. Pages spread this base to keep the shared fields.
 */
export const BASE_OPEN_GRAPH = {
  type: "website",
  siteName: SITE_NAME,
  locale: "en_US",
} as const;
