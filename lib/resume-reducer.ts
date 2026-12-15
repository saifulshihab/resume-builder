import { newId } from "@/lib/resume-format";
import { SECTION_DEFS, createItem, getListDef, isSectionType } from "@/lib/sections";
import { DEFAULT_STYLE, parseStyle } from "@/lib/styles";
import { DEFAULT_TEMPLATE, isTemplateId } from "@/lib/templates";
import type {
  ListSection,
  ListSectionType,
  PersonalInfo,
  ResumeData,
  ResumeSection,
  ResumeStyle,
  SectionItem,
  SectionType,
  TemplateId,
} from "@/types/resume";

const EMPTY_PERSONAL_INFO: PersonalInfo = {
  name: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  website: "",
  linkedin: "",
  github: "",
};

export function createSection(type: SectionType, id: string): ResumeSection {
  const base = { id, title: SECTION_DEFS[type].defaultTitle, hidden: false };
  if (type === "summary") return { ...base, type, content: "" };
  return { ...base, type, items: [] } as ListSection;
}

export const SAMPLE_RESUME: ResumeData = {
  version: 2,
  template: DEFAULT_TEMPLATE,
  style: DEFAULT_STYLE,
  personalInfo: {
    name: "Jane Doe",
    title: "Senior Software Engineer",
    email: "jane.doe@example.com",
    phone: "+1 (415) 555-0142",
    location: "San Francisco, CA",
    website: "janedoe.example.com",
    linkedin: "linkedin.com/in/janedoe-example",
    github: "github.com/janedoe-example",
  },
  sections: [
    {
      id: "sample-summary",
      type: "summary",
      title: "Professional Summary",
      hidden: false,
      content:
        "Senior software engineer with 8+ years of experience designing, building and scaling web platforms used by millions. Comfortable across the stack — from React front ends to distributed Node.js and Go services on AWS. Known for raising engineering quality through mentoring, pragmatic architecture and a strong focus on performance and accessibility.",
    },
    {
      id: "sample-experience",
      type: "experience",
      title: "Experience",
      hidden: false,
      items: [
        {
          id: "sample-exp-1",
          position: "Senior Software Engineer",
          company: "TechCorp Inc.",
          location: "San Francisco, CA",
          startDate: "2022-03",
          endDate: "",
          current: true,
          description:
            "- Lead a team of 6 engineers building the core payments platform, processing $40M+ per month.\n- Designed an event-driven microservices architecture that now serves 2M+ monthly users.\n- Reduced p95 API latency by 40% through query optimisation, caching and connection pooling.\n- Introduced design reviews and an on-call playbook, cutting production incidents by 35%.",
        },
        {
          id: "sample-exp-2",
          position: "Software Engineer II",
          company: "StartupXYZ",
          location: "Remote",
          startDate: "2019-06",
          endDate: "2022-02",
          current: false,
          description:
            "- Built the customer dashboard in React and TypeScript, growing weekly active users 3×.\n- Implemented CI/CD pipelines with GitHub Actions and Docker, reducing deployment time by 60%.\n- Migrated a monolithic Express API to modular services with zero downtime.\n- Mentored 3 junior engineers through structured code reviews and pairing.",
        },
        {
          id: "sample-exp-3",
          position: "Software Engineer",
          company: "Brightline Labs",
          location: "Austin, TX",
          startDate: "2017-07",
          endDate: "2019-05",
          current: false,
          description:
            "- Delivered features for a B2B analytics product used by 200+ enterprise customers.\n- Rebuilt the reporting engine in Python, making large exports 5× faster.\n- Raised unit-test coverage from 35% to 80% and introduced end-to-end tests.",
        },
        {
          id: "sample-exp-4",
          position: "Software Engineering Intern",
          company: "CloudNine Systems",
          location: "Seattle, WA",
          startDate: "2016-06",
          endDate: "2016-09",
          current: false,
          description:
            "Built an internal tool for visualising service dependencies, adopted by 4 engineering teams.",
        },
      ],
    },
    {
      id: "sample-projects",
      type: "projects",
      title: "Projects",
      hidden: false,
      items: [
        {
          id: "sample-project-1",
          name: "Pulseboard",
          role: "Creator & maintainer",
          url: "github.com/janedoe-example/pulseboard",
          startDate: "2022-01",
          endDate: "2024-12",
          description:
            "- Open-source monitoring dashboard for Prometheus with 1.2k GitHub stars and 40+ contributors.\n- Built with React, D3 and a Go backend; renders 100k data points smoothly.",
        },
        {
          id: "sample-project-2",
          name: "Jobline",
          role: "Author",
          url: "github.com/janedoe-example/jobline",
          startDate: "2020-04",
          endDate: "2021-01",
          description:
            "Lightweight Redis-backed job queue for Node.js with retries, scheduling and a web UI. 15k+ weekly npm downloads.",
        },
        {
          id: "sample-project-3",
          name: "Accessible UI Kit",
          role: "Co-author",
          url: "janedoe.example.com/ui-kit",
          startDate: "2019-02",
          endDate: "2019-08",
          description:
            "WCAG 2.1 AA compliant component library adopted by two non-profits for their public websites.",
        },
      ],
    },
    {
      id: "sample-education",
      type: "education",
      title: "Education",
      hidden: false,
      items: [
        {
          id: "sample-edu-1",
          school: "University of California, Berkeley",
          degree: "Bachelor of Science",
          field: "Computer Science",
          location: "Berkeley, CA",
          startDate: "2013-09",
          endDate: "2017-05",
          gpa: "3.8 / 4.0",
          description:
            "- Graduated with honours; Dean's List for 6 semesters.\n- Teaching assistant for Data Structures (CS 61B).",
        },
        {
          id: "sample-edu-2",
          school: "Stanford Center for Professional Development",
          degree: "Graduate Certificate",
          field: "Distributed Systems",
          location: "Online",
          startDate: "2020-09",
          endDate: "2021-06",
          gpa: "",
          description: "",
        },
      ],
    },
    {
      id: "sample-skills",
      type: "skills",
      title: "Skills",
      hidden: false,
      items: [
        {
          id: "sample-skill-1",
          category: "Languages",
          skills: "TypeScript, JavaScript, Go, Python, SQL, HTML & CSS",
        },
        {
          id: "sample-skill-2",
          category: "Frameworks",
          skills: "React, Next.js, Node.js, Express, GraphQL, Tailwind CSS",
        },
        {
          id: "sample-skill-3",
          category: "Cloud & Data",
          skills: "AWS (Lambda, ECS, RDS, S3), Docker, Kubernetes, PostgreSQL, Redis, Kafka",
        },
        {
          id: "sample-skill-4",
          category: "Practices",
          skills: "System design, CI/CD, TDD, observability, accessibility (WCAG), mentoring",
        },
      ],
    },
    {
      id: "sample-certifications",
      type: "certifications",
      title: "Certifications",
      hidden: false,
      items: [
        {
          id: "sample-cert-1",
          name: "AWS Certified Solutions Architect – Associate",
          issuer: "Amazon Web Services",
          date: "2023-04",
          url: "",
        },
        {
          id: "sample-cert-2",
          name: "Certified Kubernetes Application Developer (CKAD)",
          issuer: "The Linux Foundation",
          date: "2021-11",
          url: "",
        },
      ],
    },
    {
      id: "sample-languages",
      type: "languages",
      title: "Languages",
      hidden: false,
      items: [
        { id: "sample-lang-1", language: "English", proficiency: "Native" },
        { id: "sample-lang-2", language: "Spanish", proficiency: "Professional" },
        { id: "sample-lang-3", language: "German", proficiency: "Conversational" },
      ],
    },
    {
      id: "sample-custom-1",
      type: "custom",
      title: "Awards & Volunteering",
      hidden: false,
      items: [
        {
          id: "sample-custom-1-1",
          title: "Engineering Excellence Award",
          subtitle: "TechCorp Inc.",
          location: "",
          startDate: "2024-01",
          endDate: "",
          description: "Recognised for leading the payments platform re-architecture.",
        },
        {
          id: "sample-custom-1-2",
          title: "Volunteer Mentor",
          subtitle: "Bay Area Youth Coding Program",
          location: "San Francisco, CA",
          startDate: "2020-01",
          endDate: "2023-12",
          description: "Taught weekly programming sessions to high-school students.",
        },
      ],
    },
  ],
};

/** "Clear all": blank details and the four core sections, with no entries. */
export const EMPTY_RESUME: ResumeData = {
  version: 2,
  template: DEFAULT_TEMPLATE,
  style: DEFAULT_STYLE,
  personalInfo: EMPTY_PERSONAL_INFO,
  sections: [
    createSection("summary", "empty-summary"),
    createSection("experience", "empty-experience"),
    createSection("education", "empty-education"),
    createSection("skills", "empty-skills"),
  ],
};

export type ItemPatch = Record<string, string | boolean>;

/**
 * Ids are created by the caller and passed in, so the reducer stays pure
 * (React may call it twice in development).
 */
export type ResumeAction =
  | { type: "LOAD"; payload: ResumeData }
  | { type: "RESET_TO_SAMPLE" }
  | { type: "CLEAR_ALL" }
  | { type: "SET_TEMPLATE"; payload: TemplateId }
  | { type: "SET_STYLE"; payload: Partial<ResumeStyle> }
  | { type: "UPDATE_PERSONAL_INFO"; payload: Partial<PersonalInfo> }
  | { type: "ADD_SECTION"; payload: { id: string; sectionType: SectionType } }
  | {
      type: "UPDATE_SECTION";
      payload: { id: string; data: { title?: string; hidden?: boolean; content?: string } };
    }
  | { type: "REMOVE_SECTION"; payload: { id: string } }
  | { type: "MOVE_SECTION"; payload: { id: string; toIndex: number } }
  | { type: "ADD_ITEM"; payload: { sectionId: string; itemId: string } }
  | { type: "UPDATE_ITEM"; payload: { sectionId: string; itemId: string; data: ItemPatch } }
  | { type: "REMOVE_ITEM"; payload: { sectionId: string; itemId: string } }
  | { type: "DUPLICATE_ITEM"; payload: { sectionId: string; itemId: string; newItemId: string } }
  | { type: "MOVE_ITEM"; payload: { sectionId: string; itemId: string; toIndex: number } };

/** Moves the element with `id` to `toIndex`, clamped to the list bounds. */
export function moveById<T extends { id: string }>(list: T[], id: string, toIndex: number): T[] {
  const from = list.findIndex((x) => x.id === id);
  const to = Math.max(0, Math.min(list.length - 1, toIndex));
  if (from === -1 || from === to) return list;
  const next = list.slice();
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

function mapListSection(
  state: ResumeData,
  sectionId: string,
  update: (items: SectionItem[], section: ListSection) => SectionItem[]
): ResumeData {
  return {
    ...state,
    sections: state.sections.map((s) =>
      s.id === sectionId && s.type !== "summary"
        ? ({ ...s, items: update(s.items, s) } as ListSection)
        : s
    ),
  };
}

export function resumeReducer(state: ResumeData, action: ResumeAction): ResumeData {
  switch (action.type) {
    case "LOAD":
      return action.payload;
    // Replacing the content keeps the chosen look.
    case "RESET_TO_SAMPLE":
      return { ...SAMPLE_RESUME, template: state.template, style: state.style };
    case "CLEAR_ALL":
      return { ...EMPTY_RESUME, template: state.template, style: state.style };
    case "SET_TEMPLATE":
      return state.template === action.payload ? state : { ...state, template: action.payload };
    case "SET_STYLE":
      return { ...state, style: { ...state.style, ...action.payload } };
    case "UPDATE_PERSONAL_INFO":
      return { ...state, personalInfo: { ...state.personalInfo, ...action.payload } };

    case "ADD_SECTION": {
      const { id, sectionType } = action.payload;
      const exists = state.sections.some((s) => s.type === sectionType);
      if (exists && SECTION_DEFS[sectionType].unique) return state;
      return { ...state, sections: [...state.sections, createSection(sectionType, id)] };
    }
    case "UPDATE_SECTION": {
      const { id, data } = action.payload;
      return {
        ...state,
        sections: state.sections.map((s) => {
          if (s.id !== id) return s;
          const { content, ...rest } = data;
          const next = { ...s, ...rest };
          return next.type === "summary" && content !== undefined ? { ...next, content } : next;
        }),
      };
    }
    case "REMOVE_SECTION":
      return { ...state, sections: state.sections.filter((s) => s.id !== action.payload.id) };
    case "MOVE_SECTION":
      return {
        ...state,
        sections: moveById(state.sections, action.payload.id, action.payload.toIndex),
      };

    case "ADD_ITEM":
      return mapListSection(state, action.payload.sectionId, (items, section) => [
        ...items,
        createItem(section.type, action.payload.itemId),
      ]);
    case "UPDATE_ITEM": {
      const { sectionId, itemId, data } = action.payload;
      return mapListSection(state, sectionId, (items) =>
        items.map((item) => (item.id === itemId ? ({ ...item, ...data } as SectionItem) : item))
      );
    }
    case "REMOVE_ITEM":
      return mapListSection(state, action.payload.sectionId, (items) =>
        items.filter((item) => item.id !== action.payload.itemId)
      );
    case "DUPLICATE_ITEM": {
      const { sectionId, itemId, newItemId } = action.payload;
      return mapListSection(state, sectionId, (items) => {
        const index = items.findIndex((item) => item.id === itemId);
        if (index === -1) return items;
        const copy = { ...items[index], id: newItemId };
        return [...items.slice(0, index + 1), copy, ...items.slice(index + 1)];
      });
    }
    case "MOVE_ITEM": {
      const { sectionId, itemId, toIndex } = action.payload;
      return mapListSection(state, sectionId, (items) => moveById(items, itemId, toIndex));
    }
    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Reading stored data
// ---------------------------------------------------------------------------

type Raw = Record<string, unknown>;

function isRecord(value: unknown): value is Raw {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function records(value: unknown): Raw[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function parsePersonalInfo(raw: Raw): PersonalInfo {
  const info = isRecord(raw.personalInfo) ? raw.personalInfo : {};
  const result = { ...EMPTY_PERSONAL_INFO };
  for (const key of Object.keys(result) as (keyof PersonalInfo)[]) result[key] = str(info[key]);
  return result;
}

/**
 * Keeps an id unless it is missing or already used. Ids key React lists and
 * drag and drop, and opened files may have been edited by hand.
 */
function uniqueId(value: unknown, seen: Set<string>): string {
  let id = str(value);
  if (!id || seen.has(id)) id = newId();
  seen.add(id);
  return id;
}

/** Coerces a stored entry to its type's fields; unknown keys are dropped. */
function parseItem(type: ListSectionType, raw: Raw, seen: Set<string>): SectionItem {
  const item: ItemPatch = { id: uniqueId(raw.id, seen) };
  for (const field of getListDef(type).fields) {
    item[field.key] = field.kind === "toggle" ? raw[field.key] === true : str(raw[field.key]);
  }
  return item as unknown as SectionItem;
}

function parseSection(raw: Raw, seen: Set<string>): ResumeSection | null {
  if (!isSectionType(raw.type)) return null;
  const base = {
    id: uniqueId(raw.id, seen),
    title: typeof raw.title === "string" ? raw.title : SECTION_DEFS[raw.type].defaultTitle,
    hidden: raw.hidden === true,
  };
  if (raw.type === "summary") return { ...base, type: "summary", content: str(raw.content) };
  const type = raw.type;
  const items = records(raw.items).map((i) => parseItem(type, i, seen));
  return { ...base, type, items } as ListSection;
}

/** Version 1 stored fixed fields (summary, experience, education, skills). */
function migrateV1(raw: Raw): ResumeData {
  const seen = new Set<string>();
  return {
    version: 2,
    template: DEFAULT_TEMPLATE,
    style: DEFAULT_STYLE,
    personalInfo: parsePersonalInfo(raw),
    sections: [
      { ...createSection("summary", newId()), content: str(raw.summary) } as ResumeSection,
      {
        ...createSection("experience", newId()),
        items: records(raw.experience).map((e) => parseItem("experience", e, seen)),
      } as ResumeSection,
      {
        ...createSection("education", newId()),
        items: records(raw.education).map((e) => parseItem("education", e, seen)),
      } as ResumeSection,
      {
        ...createSection("skills", newId()),
        // v1 called the comma-separated list "items".
        items: records(raw.skills).map((s) => parseItem("skills", { ...s, skills: s.items }, seen)),
      } as ResumeSection,
    ],
  };
}

/**
 * Validates stored data. Accepts the current format and version 1, filling
 * missing or mistyped fields with empty values. Returns null for anything
 * that is not a resume.
 */
export function parseResume(raw: unknown): ResumeData | null {
  if (!isRecord(raw) || !isRecord(raw.personalInfo)) return null;
  if (!Array.isArray(raw.sections)) return migrateV1(raw);
  const seen = new Set<string>();
  return {
    version: 2,
    // Added after version 2 shipped; older data has none.
    template: isTemplateId(raw.template) ? raw.template : DEFAULT_TEMPLATE,
    style: parseStyle(raw.style),
    personalInfo: parsePersonalInfo(raw),
    sections: records(raw.sections)
      .map((s) => parseSection(s, seen))
      .filter((s): s is ResumeSection => s !== null),
  };
}
