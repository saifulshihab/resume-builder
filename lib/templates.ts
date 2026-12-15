import type { TemplateId } from "@/types/resume";

/**
 * The resume's looks. All are single-column with real text, so applicant
 * tracking systems can read them; they differ only in typography and spacing.
 * Their styles are in `preview/resume-document.tsx`.
 */
export const TEMPLATES: {
  id: TemplateId;
  label: string;
  description: string;
  /** Colour of its name and headings when no accent is chosen (shown in the style options). */
  accent: string;
}[] = [
  {
    id: "classic",
    label: "Classic",
    description: "Centered header, ruled section headings",
    accent: "#333333",
  },
  {
    id: "compact",
    label: "Compact",
    description: "Tighter spacing to fit more on a page",
    accent: "#222222",
  },
  {
    id: "modern",
    label: "Modern",
    description: "Left-aligned, with a navy accent",
    accent: "#1f4e79",
  },
];

export const DEFAULT_TEMPLATE: TemplateId = "classic";

export function isTemplateId(value: unknown): value is TemplateId {
  return TEMPLATES.some((t) => t.id === value);
}
