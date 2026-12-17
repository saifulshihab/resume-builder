/**
 * The resume as a zod schema, for the MCP tool's input. Generated from
 * `SECTION_DEFS`, `TEMPLATES` and the style options, so the AI is shown the
 * same fields the editor has. Everything is optional: `parseResume` fills in
 * what's missing, as it does for stored data.
 */
import { z } from "zod";
import { EMPTY_RESUME } from "@/lib/resume-reducer";
import { SECTION_DEFS, SECTION_TYPES, getListDef, type FieldKind } from "@/lib/sections";
import { ACCENTS, FONTS, MARGINS, PAPERS, SPACINGS, TEXT_SIZES } from "@/lib/styles";
import { TEMPLATES } from "@/lib/templates";
import type { ListSectionType, SectionType } from "@/types/resume";

const MONTH = /^(\d{4}-(0[1-9]|1[0-2]))?$/;
const BULLETS = 'Each line starting with "- " is a bullet point.';

function fieldSchema(kind: FieldKind, label: string, hint?: string) {
  const describe = (extra?: string) => [label, extra].filter(Boolean).join(". ");
  switch (kind) {
    case "toggle":
      return z.boolean().describe(label);
    case "month":
      return z
        .string()
        .regex(MONTH, 'Use "YYYY-MM", or "" if unknown.')
        .describe(describe('"YYYY-MM", or "" if unknown'));
    case "textarea":
      return z.string().describe(describe(BULLETS));
    default:
      return z.string().describe(describe(hint));
  }
}

function itemSchema(type: ListSectionType) {
  const shape: Record<string, z.ZodType> = {};
  for (const field of getListDef(type).fields) {
    shape[field.key] = fieldSchema(field.kind, field.label, field.hint).optional();
  }
  return z.object(shape);
}

function sectionSchema(type: SectionType) {
  const base = {
    type: z.literal(type),
    title: z.string().optional().describe("Heading shown on the resume."),
    hidden: z.boolean().optional().describe("true leaves the section off the resume."),
  };
  const label = SECTION_DEFS[type].label;
  if (type === "summary") {
    return z.object({ ...base, content: z.string().optional() }).describe(label);
  }
  return z.object({ ...base, items: z.array(itemSchema(type)).optional() }).describe(label);
}

type SectionSchemas = [ReturnType<typeof sectionSchema>, ...ReturnType<typeof sectionSchema>[]];

const ids = <T extends { id: string }>(options: readonly T[]) =>
  options.map((o) => o.id) as [T["id"], ...T["id"][]];

const personalInfoShape = Object.fromEntries(
  Object.keys(EMPTY_RESUME.personalInfo).map((key) => [key, z.string().optional()])
);

export const resumeSchema = z.object({
  template: z.enum(ids(TEMPLATES)).optional().describe("Keep the one in the user's file."),
  style: z
    .object({
      accent: z.enum(ids(ACCENTS)).optional(),
      font: z.enum(ids(FONTS)).optional(),
      spacing: z.enum(ids(SPACINGS)).optional(),
      textSize: z.enum(ids(TEXT_SIZES)).optional(),
      margins: z.enum(ids(MARGINS)).optional(),
      paper: z.enum(ids(PAPERS)).optional(),
    })
    .optional()
    .describe("Keep the one in the user's file."),
  personalInfo: z.object(personalInfoShape).describe("Contact details; keep them as they are."),
  sections: z
    .array(z.discriminatedUnion("type", SECTION_TYPES.map(sectionSchema) as SectionSchemas))
    .describe('Shown in this order. Only "custom" sections may appear more than once.'),
});
