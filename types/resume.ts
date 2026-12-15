export interface PersonalInfo {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
}

export interface ExperienceItem {
  id: string;
  position: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa: string;
  description: string;
}

export interface SkillItem {
  id: string;
  category: string;
  skills: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  url: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: string;
}

/** A free-form entry for sections the app has no type for (awards, volunteering…). */
export interface CustomItem {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

/** Item shape for each section type that holds a list of entries. */
export interface SectionItemMap {
  experience: ExperienceItem;
  education: EducationItem;
  skills: SkillItem;
  projects: ProjectItem;
  certifications: CertificationItem;
  languages: LanguageItem;
  custom: CustomItem;
}

export type ListSectionType = keyof SectionItemMap;
export type SectionItem = SectionItemMap[ListSectionType];

interface SectionBase {
  id: string;
  /** Heading shown on the resume; users can rename it. */
  title: string;
  /** Hidden sections keep their content but are left off the resume. */
  hidden: boolean;
}

export interface SummarySection extends SectionBase {
  type: "summary";
  content: string;
}

export type ListSection<K extends ListSectionType = ListSectionType> = {
  [T in K]: SectionBase & { type: T; items: SectionItemMap[T][] };
}[K];

export type ResumeSection = SummarySection | ListSection;
export type SectionType = ResumeSection["type"];

/** The resume's look; see `lib/templates.ts`. */
export type TemplateId = "classic" | "compact" | "modern";

/** Style options on top of the template; see `lib/styles.ts`. */
export interface ResumeStyle {
  /** "default" keeps the template's own colours. */
  accent: "default" | "navy" | "teal" | "forest" | "burgundy" | "plum" | "graphite";
  font: "inter" | "roboto" | "open-sans" | "plex-sans" | "carlito" | "source-serif";
  /** Scales the space between sections and entries. */
  spacing: "tight" | "normal" | "relaxed";
  /** Scales the whole resume content: text, gaps and icons. */
  textSize: "small" | "normal" | "large";
  /** Page margins, repeated on every printed page. */
  margins: "narrow" | "normal" | "wide";
  paper: "a4" | "letter";
}

export interface ResumeData {
  version: 2;
  template: TemplateId;
  style: ResumeStyle;
  personalInfo: PersonalInfo;
  /** Rendered in this order. */
  sections: ResumeSection[];
}
