import type { ListSectionType, SectionItemMap, SectionType } from "@/types/resume";

export type FieldKind = "text" | "url" | "month" | "textarea" | "toggle";

export interface FieldDef<T> {
  key: Exclude<keyof T, "id"> & string;
  label: string;
  kind: FieldKind;
  placeholder?: string;
  hint?: string;
  /** Spans both columns of the form grid. */
  full?: boolean;
  /** Disables this field while the named toggle is on (end date vs. "current"). */
  disabledBy?: Exclude<keyof T, "id"> & string;
  /** Text shown in place of the value while disabled. */
  disabledPlaceholder?: string;
  /** For toggles: fields cleared when switched on. */
  clears?: (Exclude<keyof T, "id"> & string)[];
}

interface SectionDefBase {
  /** Name in the "Add section" menu. */
  label: string;
  description: string;
  /** Heading a new section starts with. */
  defaultTitle: string;
  /** Built-in types appear at most once; custom sections can repeat. */
  unique: boolean;
}

export interface ListSectionDef<K extends ListSectionType> extends SectionDefBase {
  kind: "list";
  /** Singular noun for buttons, e.g. "Add position". */
  itemNoun: string;
  fields: FieldDef<SectionItemMap[K]>[];
  /** Short label for an entry's collapsed header. Empty when nothing is filled in. */
  itemLabel: (item: SectionItemMap[K]) => string;
}

export interface TextSectionDef extends SectionDefBase {
  kind: "text";
}

type SectionDefs = { summary: TextSectionDef } & { [K in ListSectionType]: ListSectionDef<K> };

const join = (...parts: string[]) => parts.filter((p) => p.trim()).join(" · ");

const DESCRIPTION_HINT = "Start a line with “-” to make it a bullet point.";

export const SECTION_DEFS: SectionDefs = {
  summary: {
    kind: "text",
    label: "Summary",
    description: "A short pitch at the top of your resume",
    defaultTitle: "Professional Summary",
    unique: true,
  },
  experience: {
    kind: "list",
    label: "Experience",
    description: "Jobs, internships and freelance work",
    defaultTitle: "Experience",
    unique: true,
    itemNoun: "position",
    itemLabel: (i) => join(i.position, i.company),
    fields: [
      { key: "position", label: "Position", kind: "text", placeholder: "Software Engineer" },
      { key: "company", label: "Company", kind: "text", placeholder: "Acme Inc." },
      { key: "startDate", label: "Start date", kind: "month" },
      {
        key: "endDate",
        label: "End date",
        kind: "month",
        disabledBy: "current",
        disabledPlaceholder: "Present",
      },
      { key: "current", label: "I currently work here", kind: "toggle", clears: ["endDate"] },
      { key: "location", label: "Location", kind: "text", placeholder: "Remote", full: true },
      {
        key: "description",
        label: "Description",
        kind: "textarea",
        placeholder: "- Led a team of 5 engineers\n- Cut API latency by 40%",
        hint: DESCRIPTION_HINT,
        full: true,
      },
    ],
  },
  education: {
    kind: "list",
    label: "Education",
    description: "Degrees, diplomas and courses",
    defaultTitle: "Education",
    unique: true,
    itemNoun: "education",
    itemLabel: (i) => join(i.school, i.degree),
    fields: [
      {
        key: "school",
        label: "School / University",
        kind: "text",
        placeholder: "University of…",
        full: true,
      },
      { key: "degree", label: "Degree", kind: "text", placeholder: "Bachelor of Science" },
      { key: "field", label: "Field of study", kind: "text", placeholder: "Computer Science" },
      { key: "startDate", label: "Start date", kind: "month" },
      { key: "endDate", label: "End date", kind: "month" },
      { key: "location", label: "Location", kind: "text", placeholder: "City, Country" },
      { key: "gpa", label: "GPA", kind: "text", placeholder: "3.8 / 4.0" },
      {
        key: "description",
        label: "Details",
        kind: "textarea",
        placeholder: "- Thesis on distributed systems\n- Dean's list",
        hint: DESCRIPTION_HINT,
        full: true,
      },
    ],
  },
  skills: {
    kind: "list",
    label: "Skills",
    description: "Grouped lists of tools and abilities",
    defaultTitle: "Skills",
    unique: true,
    itemNoun: "skill group",
    itemLabel: (i) => i.category || i.skills,
    fields: [
      {
        key: "category",
        label: "Category",
        kind: "text",
        placeholder: "Languages",
        full: true,
      },
      {
        key: "skills",
        label: "Skills",
        kind: "text",
        placeholder: "TypeScript, React, Node.js",
        hint: "Separate skills with commas.",
        full: true,
      },
    ],
  },
  projects: {
    kind: "list",
    label: "Projects",
    description: "Side projects, open source and portfolio work",
    defaultTitle: "Projects",
    unique: true,
    itemNoun: "project",
    itemLabel: (i) => join(i.name, i.role),
    fields: [
      { key: "name", label: "Project name", kind: "text", placeholder: "Resume Builder" },
      { key: "role", label: "Role", kind: "text", placeholder: "Creator" },
      { key: "url", label: "Link", kind: "url", placeholder: "github.com/you/project", full: true },
      { key: "startDate", label: "Start date", kind: "month" },
      { key: "endDate", label: "End date", kind: "month" },
      {
        key: "description",
        label: "Description",
        kind: "textarea",
        placeholder: "- Built with Next.js and Tailwind CSS\n- 2k+ monthly users",
        hint: DESCRIPTION_HINT,
        full: true,
      },
    ],
  },
  certifications: {
    kind: "list",
    label: "Certifications",
    description: "Licences, certificates and badges",
    defaultTitle: "Certifications",
    unique: true,
    itemNoun: "certification",
    itemLabel: (i) => join(i.name, i.issuer),
    fields: [
      {
        key: "name",
        label: "Name",
        kind: "text",
        placeholder: "AWS Certified Developer",
        full: true,
      },
      { key: "issuer", label: "Issuer", kind: "text", placeholder: "Amazon Web Services" },
      { key: "date", label: "Date", kind: "month" },
      {
        key: "url",
        label: "Credential link",
        kind: "url",
        placeholder: "credly.com/…",
        full: true,
      },
    ],
  },
  languages: {
    kind: "list",
    label: "Languages",
    description: "Spoken languages and your level",
    defaultTitle: "Languages",
    unique: true,
    itemNoun: "language",
    itemLabel: (i) => join(i.language, i.proficiency),
    fields: [
      { key: "language", label: "Language", kind: "text", placeholder: "English" },
      { key: "proficiency", label: "Proficiency", kind: "text", placeholder: "Fluent" },
    ],
  },
  custom: {
    kind: "list",
    label: "Custom section",
    description: "Awards, volunteering, publications — anything else",
    defaultTitle: "Custom Section",
    unique: false,
    itemNoun: "entry",
    itemLabel: (i) => join(i.title, i.subtitle),
    fields: [
      { key: "title", label: "Title", kind: "text", placeholder: "Volunteer Mentor" },
      { key: "subtitle", label: "Subtitle", kind: "text", placeholder: "Code Club" },
      { key: "startDate", label: "Start date", kind: "month" },
      { key: "endDate", label: "End date", kind: "month" },
      {
        key: "location",
        label: "Location",
        kind: "text",
        placeholder: "City, Country",
        full: true,
      },
      {
        key: "description",
        label: "Description",
        kind: "textarea",
        hint: DESCRIPTION_HINT,
        full: true,
      },
    ],
  },
};

/** Order of the "Add section" menu. */
export const SECTION_TYPES: SectionType[] = [
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "languages",
  "custom",
];

export function isSectionType(value: unknown): value is SectionType {
  return typeof value === "string" && (SECTION_TYPES as string[]).includes(value);
}

export function getListDef<K extends ListSectionType>(type: K): ListSectionDef<K> {
  return SECTION_DEFS[type] as ListSectionDef<K>;
}

/** A blank entry for a list section, built from its field definitions. */
export function createItem<K extends ListSectionType>(type: K, id: string): SectionItemMap[K] {
  const item: Record<string, string | boolean> = { id };
  for (const field of getListDef(type).fields) {
    item[field.key] = field.kind === "toggle" ? false : "";
  }
  return item as unknown as SectionItemMap[K];
}

/** True when none of the entry's text fields has content. */
export function isItemEmpty(item: object): boolean {
  return Object.entries(item).every(
    ([key, value]) => key === "id" || typeof value !== "string" || !value.trim()
  );
}
