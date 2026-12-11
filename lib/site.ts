function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  // Provided automatically by Vercel at build and run time.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "Resume Builder";
export const REPO_URL = "https://github.com/saifulshihab/resume-builder";
export const AUTHOR_NAME = "Saiful Islam";
export const AUTHOR_URL = "https://github.com/saifulshihab";
export const SITE_TITLE = "Resume Builder — Build your resume in minutes";
export const SITE_DESCRIPTION =
  "A free, professional resume editor with real-time preview and one-click PDF export. No signup required.";

/**
 * Next.js merges metadata shallowly: a page that sets `openGraph` replaces the
 * layout's object entirely. Pages spread this base to keep the shared fields.
 */
export const BASE_OPEN_GRAPH = {
  type: "website",
  siteName: SITE_NAME,
} as const;
