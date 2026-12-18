/**
 * Mistakes a resume's format allows but that are almost always unintended:
 * dates in the wrong order, a current job with an end date, a built-in section
 * twice, a section left empty, no name or email. The MCP server lists them
 * next to the link `show_resume` returns, so the AI can fix them; the builder
 * could show the same issues later (idea 7 in docs/ideas.md).
 */
import { hasContent } from "@/lib/resume-entries";
import { SECTION_DEFS, getListDef, isItemEmpty } from "@/lib/sections";
import type { ListSection, ResumeData, ResumeSection, SectionItem } from "@/types/resume";

export interface ResumeIssue {
  /** One sentence naming the section and entry, readable without the resume at hand. */
  message: string;
  sectionId?: string;
  itemId?: string;
}

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

function sectionName(section: ResumeSection): string {
  return section.title.trim() || SECTION_DEFS[section.type].defaultTitle;
}

function entryName(section: ListSection, item: SectionItem, index: number): string {
  // itemLabel is typed per section; the item always belongs to this section.
  const label = (getListDef(section.type).itemLabel as (i: SectionItem) => string)(item);
  return `${sectionName(section)}, entry ${index + 1}${label ? ` (${label})` : ""}`;
}

function dateIssues(section: ListSection, item: SectionItem, index: number): string[] {
  const fields = item as unknown as Record<string, unknown>;
  const start = typeof fields.startDate === "string" ? fields.startDate : "";
  const end = typeof fields.endDate === "string" ? fields.endDate : "";
  const issues: string[] = [];
  if (fields.current === true && end) {
    issues.push(
      `${entryName(section, item, index)} is marked as current but also has an end date (${end}); it shows as "Present".`
    );
  } else if (MONTH.test(start) && MONTH.test(end) && end < start) {
    issues.push(`${entryName(section, item, index)} ends (${end}) before it starts (${start}).`);
  }
  return issues;
}

export function checkResume(resume: ResumeData): ResumeIssue[] {
  const issues: ResumeIssue[] = [];
  const { name, email } = resume.personalInfo;
  if (!name.trim()) issues.push({ message: "The resume has no name." });
  if (!email.trim()) issues.push({ message: "The resume has no email address." });

  const seen = new Set<string>();
  for (const section of resume.sections) {
    const def = SECTION_DEFS[section.type];
    if (def.unique && seen.has(section.type)) {
      issues.push({
        message: `There is more than one ${def.label} section ("${sectionName(section)}"); only custom sections may repeat, so merge them into one.`,
        sectionId: section.id,
      });
    }
    seen.add(section.type);

    if (section.hidden) continue;
    if (!hasContent(section)) {
      issues.push({
        message: `The ${sectionName(section)} section is empty, so it's left off the resume.`,
        sectionId: section.id,
      });
      continue;
    }
    if (section.type === "summary") continue;
    section.items.forEach((item, index) => {
      if (isItemEmpty(item)) return;
      for (const message of dateIssues(section, item, index)) {
        issues.push({ message, sectionId: section.id, itemId: item.id });
      }
    });
  }
  return issues;
}
