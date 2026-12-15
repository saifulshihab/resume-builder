import localFont from "next/font/local";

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

/*
 * Optional resume fonts (style options, see lib/styles.ts). Same rules as
 * Inter: static files, an extended-Latin face listed first in the stack, and
 * no preloading, so a font is only downloaded when a resume uses it. The
 * unicode-range is copied from each @fontsource package's latin-ext CSS.
 */
const sourceSerif = localFont({
  variable: "--font-source-serif",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
  src: [
    {
      path: "../node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-500-normal.woff2",
      weight: "500",
    },
    {
      path: "../node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-700-normal.woff2",
      weight: "700",
    },
  ],
});

const sourceSerifExt = localFont({
  variable: "--font-source-serif-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
  src: [
    {
      path: "../node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-ext-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-ext-500-normal.woff2",
      weight: "500",
    },
    {
      path: "../node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-ext-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-ext-700-normal.woff2",
      weight: "700",
    },
  ],
});

const plexSans = localFont({
  variable: "--font-plex-sans",
  display: "swap",
  preload: false,
  src: [
    {
      path: "../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2",
      weight: "500",
    },
    {
      path: "../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-700-normal.woff2",
      weight: "700",
    },
  ],
});

const plexSansExt = localFont({
  variable: "--font-plex-sans-ext",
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
      path: "../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-ext-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-ext-500-normal.woff2",
      weight: "500",
    },
    {
      path: "../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-ext-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-ext-700-normal.woff2",
      weight: "700",
    },
  ],
});

const roboto = localFont({
  variable: "--font-roboto",
  display: "swap",
  preload: false,
  src: [
    {
      path: "../node_modules/@fontsource/roboto/files/roboto-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/roboto/files/roboto-latin-500-normal.woff2",
      weight: "500",
    },
    {
      path: "../node_modules/@fontsource/roboto/files/roboto-latin-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../node_modules/@fontsource/roboto/files/roboto-latin-700-normal.woff2",
      weight: "700",
    },
  ],
});

const robotoExt = localFont({
  variable: "--font-roboto-ext",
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
      path: "../node_modules/@fontsource/roboto/files/roboto-latin-ext-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/roboto/files/roboto-latin-ext-500-normal.woff2",
      weight: "500",
    },
    {
      path: "../node_modules/@fontsource/roboto/files/roboto-latin-ext-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../node_modules/@fontsource/roboto/files/roboto-latin-ext-700-normal.woff2",
      weight: "700",
    },
  ],
});

const openSans = localFont({
  variable: "--font-open-sans",
  display: "swap",
  preload: false,
  src: [
    {
      path: "../node_modules/@fontsource/open-sans/files/open-sans-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/open-sans/files/open-sans-latin-500-normal.woff2",
      weight: "500",
    },
    {
      path: "../node_modules/@fontsource/open-sans/files/open-sans-latin-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../node_modules/@fontsource/open-sans/files/open-sans-latin-700-normal.woff2",
      weight: "700",
    },
  ],
});

const openSansExt = localFont({
  variable: "--font-open-sans-ext",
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
      path: "../node_modules/@fontsource/open-sans/files/open-sans-latin-ext-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/open-sans/files/open-sans-latin-ext-500-normal.woff2",
      weight: "500",
    },
    {
      path: "../node_modules/@fontsource/open-sans/files/open-sans-latin-ext-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../node_modules/@fontsource/open-sans/files/open-sans-latin-ext-700-normal.woff2",
      weight: "700",
    },
  ],
});

/**
 * A free font with Calibri's letter widths (Calibri itself can't be
 * redistributed). Like Calibri it has only regular and bold: medium text
 * renders as regular and semibold as bold.
 */
const carlito = localFont({
  variable: "--font-carlito",
  display: "swap",
  preload: false,
  src: [
    {
      path: "../node_modules/@fontsource/carlito/files/carlito-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/carlito/files/carlito-latin-700-normal.woff2",
      weight: "700",
    },
  ],
});

const carlitoExt = localFont({
  variable: "--font-carlito-ext",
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
      path: "../node_modules/@fontsource/carlito/files/carlito-latin-ext-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/carlito/files/carlito-latin-ext-700-normal.woff2",
      weight: "700",
    },
  ],
});

/** Classes that define every font's CSS variable; set on <html>. */
export const FONT_VARIABLES = [
  inter,
  interExt,
  sourceSerif,
  sourceSerifExt,
  plexSans,
  plexSansExt,
  roboto,
  robotoExt,
  openSans,
  openSansExt,
  carlito,
  carlitoExt,
]
  .map((font) => font.variable)
  .join(" ");
