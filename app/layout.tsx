import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import {
  AUTHOR_NAME,
  AUTHOR_URL,
  BASE_OPEN_GRAPH,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  THEME_COLOR,
} from "@/lib/site";

/*
 * Static (non-variable) Inter, one file per weight. Chrome cannot embed
 * variable fonts in PDFs: it converts them to Type 3 glyph outlines, which
 * many PDF viewers render with missing strokes and some ATS parsers can't
 * read. Static files are embedded as normal TrueType fonts.
 *
 * Files are read at build time and served from /_next/static/media; the
 * running app never touches node_modules. Font loader options must be
 * literal values, so the paths are written out in full.
 */
/** Basic Latin: English and Western European text. Preloaded. */
const inter = localFont({
  variable: "--font-inter",
  display: "swap",
  src: [
    { path: "../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2", weight: "400" },
    { path: "../node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2", weight: "500" },
    { path: "../node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2", weight: "600" },
    { path: "../node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2", weight: "700" },
  ],
});

/**
 * Extended Latin (ł, ş, ğ, č, ő…), for Central European, Turkish and similar
 * names. The unicode-range (copied from @fontsource/inter) means browsers
 * download it only when a page contains these letters, so it isn't preloaded.
 * It has no fallback of its own: it is listed before `inter` in --font-sans,
 * and inter's Arial-based fallback would otherwise catch these letters first.
 */
const interExt = localFont({
  variable: "--font-inter-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
  src: [
    {
      path: "../node_modules/@fontsource/inter/files/inter-latin-ext-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/inter/files/inter-latin-ext-500-normal.woff2",
      weight: "500",
    },
    {
      path: "../node_modules/@fontsource/inter/files/inter-latin-ext-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../node_modules/@fontsource/inter/files/inter-latin-ext-700-normal.woff2",
      weight: "700",
    },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [{ name: AUTHOR_NAME, url: AUTHOR_URL }],
  creator: AUTHOR_NAME,
  category: "productivity",
  openGraph: {
    ...BASE_OPEN_GRAPH,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  // Stops iOS from turning the sample resume's phone number into a link.
  formatDetection: { telephone: false },
  // Ownership check for Google Search Console; set it in the environment.
  ...(process.env.GOOGLE_SITE_VERIFICATION && {
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  }),
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${interExt.variable} antialiased`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
