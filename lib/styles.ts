/**
 * Style options a resume can set on top of its template. Every default
 * reproduces the template as designed, so resumes saved before these options
 * existed look and print exactly as before.
 */
import type { ResumeStyle } from "@/types/resume";

type Option<K extends keyof ResumeStyle> = { id: ResumeStyle[K]; label: string };

/** Dark enough for small text on white (contrast above 7:1) and stable in print. */
export const ACCENTS: (Option<"accent"> & { hex: string | null })[] = [
  { id: "default", label: "Template default", hex: null },
  { id: "navy", label: "Navy", hex: "#1f4e79" },
  { id: "teal", label: "Teal", hex: "#0e5e5e" },
  { id: "forest", label: "Forest", hex: "#2d5e34" },
  { id: "burgundy", label: "Burgundy", hex: "#7f1d3a" },
  { id: "plum", label: "Plum", hex: "#583679" },
  { id: "graphite", label: "Graphite", hex: "#2f3437" },
];

/**
 * Static font files only (see `app/fonts.ts`): Chrome embeds variable fonts
 * in PDFs as Type 3 glyphs. Each stack lists the extended-Latin face first.
 */
export const FONTS: (Option<"font"> & { description: string; stack: string | null })[] = [
  { id: "inter", label: "Inter", description: "Clean sans-serif", stack: null },
  {
    id: "roboto",
    label: "Roboto",
    description: "Familiar, neutral sans-serif",
    stack: "var(--font-roboto-ext), var(--font-roboto), Arial, sans-serif",
  },
  {
    id: "open-sans",
    label: "Open Sans",
    description: "Friendly, highly legible",
    stack: "var(--font-open-sans-ext), var(--font-open-sans), Arial, sans-serif",
  },
  {
    id: "plex-sans",
    label: "IBM Plex Sans",
    description: "Technical sans-serif",
    stack: "var(--font-plex-sans-ext), var(--font-plex-sans), Arial, sans-serif",
  },
  {
    id: "carlito",
    label: "Carlito",
    description: "Free look-alike of Calibri",
    stack: "var(--font-carlito-ext), var(--font-carlito), Arial, sans-serif",
  },
  {
    id: "source-serif",
    label: "Source Serif",
    description: "Readable serif",
    stack: "var(--font-source-serif-ext), var(--font-source-serif), Georgia, serif",
  },
];

export const SPACINGS: (Option<"spacing"> & { scale: number })[] = [
  { id: "tight", label: "Tight", scale: 0.7 },
  { id: "normal", label: "Normal", scale: 1 },
  { id: "relaxed", label: "Relaxed", scale: 1.3 },
];

/** Scale of the resume's content. Applied with CSS zoom, so Tailwind's text sizes stay as they are. */
export const TEXT_SIZES: (Option<"textSize"> & { scale: number })[] = [
  { id: "small", label: "Small", scale: 0.9 },
  { id: "normal", label: "Normal", scale: 1 },
  { id: "large", label: "Large", scale: 1.1 },
];

/** Page margins in millimetres: left/right (x) and top/bottom (y). */
export const MARGINS: (Option<"margins"> & { xMm: number; yMm: number })[] = [
  { id: "narrow", label: "Narrow", xMm: 11, yMm: 10 },
  { id: "normal", label: "Normal", xMm: 16, yMm: 14 },
  { id: "wide", label: "Wide", xMm: 22, yMm: 20 },
];

/** Sheet sizes in millimetres. */
export const PAPERS: (Option<"paper"> & { widthMm: number; heightMm: number; css: string })[] = [
  { id: "a4", label: "A4", widthMm: 210, heightMm: 297, css: "A4" },
  { id: "letter", label: "US Letter", widthMm: 215.9, heightMm: 279.4, css: "letter" },
];

export const DEFAULT_STYLE: ResumeStyle = {
  accent: "default",
  font: "inter",
  spacing: "normal",
  textSize: "normal",
  margins: "normal",
  paper: "a4",
};

const pick = <T extends { id: string }>(options: T[], value: unknown): T | undefined =>
  options.find((o) => o.id === value);

export const accentOf = (style: ResumeStyle) => pick(ACCENTS, style.accent) ?? ACCENTS[0];
export const fontOf = (style: ResumeStyle) => pick(FONTS, style.font) ?? FONTS[0];
export const spacingOf = (style: ResumeStyle) => pick(SPACINGS, style.spacing) ?? SPACINGS[1];
export const paperOf = (style: ResumeStyle) => pick(PAPERS, style.paper) ?? PAPERS[0];
export const textSizeOf = (style: ResumeStyle) => pick(TEXT_SIZES, style.textSize) ?? TEXT_SIZES[1];
export const marginsOf = (style: ResumeStyle) => pick(MARGINS, style.margins) ?? MARGINS[1];

/** Validates stored style options; unknown or missing values fall back to the defaults. */
export function parseStyle(raw: unknown): ResumeStyle {
  const style = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  return {
    accent: pick(ACCENTS, style.accent)?.id ?? DEFAULT_STYLE.accent,
    font: pick(FONTS, style.font)?.id ?? DEFAULT_STYLE.font,
    spacing: pick(SPACINGS, style.spacing)?.id ?? DEFAULT_STYLE.spacing,
    textSize: pick(TEXT_SIZES, style.textSize)?.id ?? DEFAULT_STYLE.textSize,
    margins: pick(MARGINS, style.margins)?.id ?? DEFAULT_STYLE.margins,
    paper: pick(PAPERS, style.paper)?.id ?? DEFAULT_STYLE.paper,
  };
}
