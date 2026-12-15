/**
 * Conversion to and from JSON Resume (https://jsonresume.org/schema), so
 * resumes can move between this app and other tools.
 *
 * The mapping is best effort; the app's own file format is the lossless one.
 * - Import: JSON Resume sections the app has no type for (volunteer, awards,
 *   publications, interests, references, other profiles) become custom
 *   sections, and fields an entry has no place for (company description and
 *   link, project keywords…) are added to its description, rather than being
 *   dropped. Only the photo (`basics.image`) is left out: there is no photo
 *   field yet.
 * - Export: the schema allows extra properties, so fields it has no place for
 *   (education details and location, custom sections) are written as extra
 *   properties that this importer reads back.
 *
 * `fromJsonResume` returns raw data without ids; run it through `parseResume`,
 * which validates it and assigns ids.
 */
import { parseDescription, toHref } from "@/lib/resume-format";
import type {
  CustomItem,
  EducationItem,
  ExperienceItem,
  PersonalInfo,
  ProjectItem,
  ResumeData,
  ResumeSection,
} from "@/types/resume";

type Raw = Record<string, unknown>;

function isRecord(value: unknown): value is Raw {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  return "";
}

function records(value: unknown): Raw[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.map(str).filter(Boolean) : [];
}

/** Sections JSON Resume defines at the top level; used to recognise a file. */
const JSON_RESUME_KEYS = [
  "basics",
  "work",
  "volunteer",
  "education",
  "awards",
  "certificates",
  "publications",
  "skills",
  "languages",
  "interests",
  "references",
  "projects",
];

export function isJsonResume(raw: unknown): raw is Raw {
  return isRecord(raw) && JSON_RESUME_KEYS.some((key) => key in raw);
}

// ---------------------------------------------------------------------------
// Import
// ---------------------------------------------------------------------------

/** ISO dates ("2021-03-15", "2021-03") become the editor's "YYYY-MM"; anything else is kept as typed. */
function importDate(value: unknown): string {
  const text = str(value);
  const match = /^(\d{4}-\d{2})-\d{2}(?:T.*)?$/.exec(text);
  return match ? match[1] : text;
}

/** Links display as typed on the resume, so drop the scheme: "github.com/you". */
function importLink(value: unknown): string {
  return str(value)
    .replace(/^https?:\/\/(www\.)?/i, "")
    .replace(/\/$/, "");
}

/** A summary paragraph plus highlights, as the editor's "-" bullet lines. */
function importDescription(...parts: unknown[]): string {
  return parts
    .flatMap((part) => (Array.isArray(part) ? strings(part).map((h) => `- ${h}`) : [str(part)]))
    .filter(Boolean)
    .join("\n");
}

const join = (separator: string, ...parts: string[]) => parts.filter(Boolean).join(separator);

/** "Keywords: Go, Redis", or nothing when the value is empty. */
const labelled = (label: string, value: string) => (value ? `${label}: ${value}` : "");

function importProfiles(basics: Raw) {
  let linkedin = "";
  let github = "";
  const others: Partial<CustomItem>[] = [];
  for (const profile of records(basics.profiles)) {
    const network = str(profile.network);
    const username = str(profile.username);
    const url = importLink(profile.url);
    const key = network.toLowerCase();
    if (key === "linkedin" && !linkedin) {
      linkedin = url || (username && `linkedin.com/in/${username}`);
    } else if (key === "github" && !github) {
      github = url || (username && `github.com/${username}`);
    } else if (network || username || url) {
      others.push({ title: network, subtitle: username, description: url });
    }
  }
  return { linkedin, github, others };
}

function importLocation(value: unknown): string {
  if (!isRecord(value)) return str(value);
  return join(", ", str(value.address), str(value.city), str(value.region), str(value.countryCode));
}

type RawSection = {
  type: ResumeSection["type"];
  title?: string;
  content?: string;
  items?: object[];
};

function custom(title: string, items: Partial<CustomItem>[]): RawSection | null {
  return items.length ? { type: "custom", title, items } : null;
}

/** Converts a JSON Resume document to the app's (unvalidated) resume shape. */
export function fromJsonResume(raw: Raw): unknown {
  const basics = isRecord(raw.basics) ? raw.basics : {};
  const profiles = importProfiles(basics);

  const personalInfo: PersonalInfo = {
    name: str(basics.name),
    title: str(basics.label),
    email: str(basics.email),
    phone: str(basics.phone),
    location: importLocation(basics.location),
    website: importLink(basics.url ?? basics.website),
    linkedin: profiles.linkedin,
    github: profiles.github,
  };

  const work = records(raw.work).map(
    (w): Partial<ExperienceItem> => ({
      position: str(w.position),
      company: str(w.name ?? w.company),
      location: str(w.location),
      startDate: importDate(w.startDate),
      endDate: importDate(w.endDate),
      // JSON Resume marks a current role by leaving out the end date.
      current: !str(w.endDate) && !!str(w.startDate),
      // `description` describes the company; the role's text is `summary`.
      description: importDescription(w.description, w.summary, w.highlights, importLink(w.url)),
    })
  );

  const education = records(raw.education).map(
    (e): Partial<EducationItem> => ({
      school: str(e.institution),
      degree: str(e.studyType),
      field: str(e.area),
      location: str(e.location),
      startDate: importDate(e.startDate),
      endDate: importDate(e.endDate),
      gpa: str(e.score ?? e.gpa),
      description: importDescription(e.summary, e.highlights, e.courses, importLink(e.url)),
    })
  );

  const skills = records(raw.skills).map((s) => {
    const level = str(s.level);
    return {
      category: level ? `${str(s.name)} (${level})` : str(s.name),
      skills: strings(s.keywords).join(", "),
    };
  });

  const projects = records(raw.projects).map(
    (p): Partial<ProjectItem> => ({
      name: str(p.name),
      role: join(
        " · ",
        Array.isArray(p.roles) ? strings(p.roles).join(", ") : str(p.roles),
        str(p.entity)
      ),
      url: importLink(p.url),
      startDate: importDate(p.startDate),
      endDate: importDate(p.endDate),
      description: importDescription(
        p.description ?? p.summary,
        p.highlights,
        labelled("Keywords", strings(p.keywords).join(", ")),
        labelled("Type", str(p.type))
      ),
    })
  );

  const certificates = records(raw.certificates).map((c) => ({
    name: str(c.name),
    issuer: str(c.issuer),
    date: importDate(c.date),
    url: importLink(c.url),
  }));

  const languages = records(raw.languages).map((l) => ({
    language: str(l.language),
    proficiency: str(l.fluency),
  }));

  const summary = str(basics.summary);

  const sections: (RawSection | null)[] = [
    summary ? { type: "summary", content: summary } : null,
    work.length ? { type: "experience", items: work } : null,
    education.length ? { type: "education", items: education } : null,
    skills.length ? { type: "skills", items: skills } : null,
    projects.length ? { type: "projects", items: projects } : null,
    certificates.length ? { type: "certifications", items: certificates } : null,
    languages.length ? { type: "languages", items: languages } : null,
    custom(
      "Volunteering",
      records(raw.volunteer).map((v) => ({
        title: str(v.position),
        subtitle: str(v.organization),
        startDate: importDate(v.startDate),
        endDate: importDate(v.endDate),
        description: importDescription(v.summary, v.highlights, importLink(v.url)),
      }))
    ),
    custom(
      "Awards",
      records(raw.awards).map((a) => ({
        title: str(a.title),
        subtitle: str(a.awarder),
        startDate: importDate(a.date),
        description: importDescription(a.summary, importLink(a.url)),
      }))
    ),
    custom(
      "Publications",
      records(raw.publications).map((p) => ({
        title: str(p.name),
        subtitle: str(p.publisher),
        startDate: importDate(p.releaseDate),
        description: join("\n", str(p.summary), importLink(p.url)),
      }))
    ),
    custom(
      "Interests",
      records(raw.interests).map((i) => ({
        title: str(i.name),
        description: strings(i.keywords).join(", "),
      }))
    ),
    custom(
      "References",
      records(raw.references).map((r) => ({
        title: str(r.name),
        description: str(r.reference),
      }))
    ),
    custom("Profiles", profiles.others),
    ...records(raw.customSections).map((s) =>
      custom(
        str(s.title) || "Custom Section",
        records(s.items).map((i) => ({
          title: str(i.title),
          subtitle: str(i.subtitle),
          location: str(i.location),
          startDate: importDate(i.startDate),
          endDate: importDate(i.endDate),
          description: importDescription(i.summary, i.highlights),
        }))
      )
    ),
  ];

  return { version: 2, personalInfo, sections: sections.filter(Boolean) };
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

/** Trims strings and drops empty ones and empty arrays, so the output only holds filled-in fields. */
function compact<T extends Raw>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj)
      .map(([k, v]) => [k, typeof v === "string" ? v.trim() : v])
      .filter(([, v]) => (Array.isArray(v) ? v.length > 0 : v !== "" && v != null))
  ) as Partial<T>;
}

/** Leaves out entries the user added but never filled in. */
const filled = (entries: Raw[]) => entries.filter((e) => Object.keys(e).length > 0);

/** Splits the editor's text into JSON Resume's summary paragraph and highlights. */
function exportDescription(text: string): { summary: string; highlights: string[] } {
  const paragraphs: string[] = [];
  const highlights: string[] = [];
  for (const block of parseDescription(text)) {
    if (block.type === "list") highlights.push(...block.items);
    else paragraphs.push(block.text);
  }
  return { summary: paragraphs.join("\n"), highlights };
}

const exportLink = (value: string) => (value.trim() ? toHref(value) : "");

/** Converts a resume to a JSON Resume document. Hidden sections are included. */
export function toJsonResume(resume: ResumeData): Raw {
  const info = resume.personalInfo;
  const of = <T extends ResumeSection["type"]>(type: T) =>
    resume.sections.filter((s): s is Extract<ResumeSection, { type: T }> => s.type === type);

  const profiles = [
    info.linkedin.trim() && { network: "LinkedIn", url: exportLink(info.linkedin) },
    info.github.trim() && { network: "GitHub", url: exportLink(info.github) },
  ].filter(Boolean);

  const basics = compact({
    name: info.name.trim(),
    label: info.title.trim(),
    email: info.email.trim(),
    phone: info.phone.trim(),
    url: exportLink(info.website),
    summary: of("summary")
      .map((s) => s.content.trim())
      .filter(Boolean)
      .join("\n\n"),
    location: info.location.trim() ? { city: info.location.trim() } : "",
    profiles,
  });

  const work = of("experience")
    .flatMap((s) => s.items)
    .map((i) =>
      compact({
        name: i.company,
        position: i.position,
        location: i.location,
        startDate: i.startDate,
        endDate: i.current ? "" : i.endDate,
        ...exportDescription(i.description),
      })
    );

  const education = of("education")
    .flatMap((s) => s.items)
    .map((i) =>
      compact({
        institution: i.school,
        studyType: i.degree,
        area: i.field,
        startDate: i.startDate,
        endDate: i.endDate,
        score: i.gpa,
        // Not in the schema, which allows extra properties.
        location: i.location,
        ...exportDescription(i.description),
      })
    );

  const skills = of("skills")
    .flatMap((s) => s.items)
    .map((i) =>
      compact({
        name: i.category,
        keywords: i.skills
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
      })
    );

  const projects = of("projects")
    .flatMap((s) => s.items)
    .map((i) => {
      const { summary, highlights } = exportDescription(i.description);
      return compact({
        name: i.name,
        roles: i.role.trim() ? [i.role.trim()] : [],
        url: exportLink(i.url),
        startDate: i.startDate,
        endDate: i.endDate,
        description: summary,
        highlights,
      });
    });

  const certificates = of("certifications")
    .flatMap((s) => s.items)
    .map((i) => compact({ name: i.name, issuer: i.issuer, date: i.date, url: exportLink(i.url) }));

  const languages = of("languages")
    .flatMap((s) => s.items)
    .map((i) => compact({ language: i.language, fluency: i.proficiency }));

  // JSON Resume has no free-form section; kept as an extra property.
  const customSections = of("custom").map((s) => ({
    title: s.title,
    items: filled(
      s.items.map((i) =>
        compact({
          title: i.title,
          subtitle: i.subtitle,
          location: i.location,
          startDate: i.startDate,
          endDate: i.endDate,
          ...exportDescription(i.description),
        })
      )
    ),
  }));

  return compact({
    $schema:
      "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json" as string,
    basics,
    work: filled(work),
    education: filled(education),
    skills: filled(skills),
    projects: filled(projects),
    certificates: filled(certificates),
    languages: filled(languages),
    customSections,
  });
}
