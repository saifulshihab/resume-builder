/**
 * How list sections map onto the shared entry layout (title, subtitle, dates,
 * location, link, description). Used by the printable resume and by the
 * in-chat preview the MCP server sends (`lib/mcp/resume-html.ts`), so both
 * show the same thing.
 */
import { formatDate, formatDateRange } from "@/lib/resume-format";
import { isItemEmpty } from "@/lib/sections";
import type { ListSection, ResumeSection } from "@/types/resume";

export interface Entry {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  location: string;
  url: string;
  description: string;
}

/** Maps each entry type onto the shared title / subtitle / date layout. */
export function toEntries(section: ListSection): Entry[] {
  const blank = { subtitle: "", date: "", location: "", url: "", description: "" };
  switch (section.type) {
    case "experience":
      return section.items.map((i) => ({
        ...blank,
        id: i.id,
        title: i.position,
        subtitle: i.company,
        date: formatDateRange(i.startDate, i.endDate, i.current),
        location: i.location,
        description: i.description,
      }));
    case "education":
      return section.items.map((i) => ({
        ...blank,
        id: i.id,
        title: i.school,
        subtitle: [[i.degree, i.field].filter(Boolean).join(" in "), i.gpa && `GPA: ${i.gpa}`]
          .filter(Boolean)
          .join(" · "),
        date: formatDateRange(i.startDate, i.endDate),
        location: i.location,
        description: i.description,
      }));
    case "projects":
      return section.items.map((i) => ({
        ...blank,
        id: i.id,
        title: i.name,
        subtitle: i.role,
        date: formatDateRange(i.startDate, i.endDate),
        url: i.url,
        description: i.description,
      }));
    case "certifications":
      return section.items.map((i) => ({
        ...blank,
        id: i.id,
        title: i.name,
        subtitle: i.issuer,
        date: formatDate(i.date),
        url: i.url,
      }));
    case "custom":
      return section.items.map((i) => ({
        ...blank,
        id: i.id,
        title: i.title,
        subtitle: i.subtitle,
        date: formatDateRange(i.startDate, i.endDate),
        location: i.location,
        description: i.description,
      }));
    default:
      return [];
  }
}

/** Whether a section has anything to show; empty ones are left off the resume. */
export function hasContent(section: ResumeSection): boolean {
  if (section.type === "summary") return section.content.trim() !== "";
  return section.items.some((item) => !isItemEmpty(item));
}
