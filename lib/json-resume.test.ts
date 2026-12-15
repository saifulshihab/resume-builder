import { describe, expect, it } from "vitest";
import { fromJsonResume, isJsonResume, toJsonResume } from "./json-resume";
import { EMPTY_RESUME, SAMPLE_RESUME, parseResume } from "./resume-reducer";
import type { ListSection, ResumeData } from "@/types/resume";

const load = (raw: Record<string, unknown>) => parseResume(fromJsonResume(raw))!;
const items = (resume: ResumeData, type: string) =>
  (resume.sections.find((s) => s.type === type) as ListSection).items as unknown as Record<
    string,
    unknown
  >[];
/** Resume content without ids, which change on every import. */
const withoutIds = (resume: ResumeData) =>
  JSON.parse(JSON.stringify(resume.sections, (key, value) => (key === "id" ? undefined : value)));

describe("isJsonResume", () => {
  it("recognises JSON Resume documents", () => {
    expect(isJsonResume({ basics: { name: "A" } })).toBe(true);
    expect(isJsonResume({ work: [] })).toBe(true);
    expect(isJsonResume({ foo: 1 })).toBe(false);
    expect(isJsonResume([])).toBe(false);
    expect(isJsonResume(null)).toBe(false);
  });
});

describe("fromJsonResume", () => {
  const doc = {
    basics: {
      name: "Ada Lovelace",
      label: "Engineer",
      email: "ada@example.com",
      phone: "555",
      url: "https://ada.example.com/",
      summary: "Hello.",
      location: { city: "London", countryCode: "GB" },
      profiles: [
        { network: "LinkedIn", url: "https://www.linkedin.com/in/ada" },
        { network: "GitHub", username: "ada" },
        { network: "Mastodon", username: "@ada", url: "https://example.social/@ada" },
      ],
    },
    work: [
      {
        name: "Engines Ltd",
        position: "Analyst",
        startDate: "2020-03-15",
        summary: "Did things.",
        highlights: ["One", "Two"],
      },
      { name: "Old Co", position: "Intern", startDate: "2018-01", endDate: "2018-06" },
    ],
    education: [
      {
        institution: "Uni",
        studyType: "BSc",
        area: "Maths",
        score: 4,
        startDate: "2014",
        courses: ["Algebra"],
      },
    ],
    skills: [{ name: "Languages", level: "Expert", keywords: ["Go", "TS"] }],
    projects: [{ name: "Engine", roles: ["Lead", "Author"], url: "https://x.dev" }],
    certificates: [{ name: "Cert", issuer: "Org", date: "2021-05-01" }],
    languages: [{ language: "English", fluency: "Native" }],
    volunteer: [{ organization: "Club", position: "Mentor", highlights: ["Taught"] }],
    awards: [{ title: "Prize", awarder: "Society", date: "2019-02-01", summary: "For work." }],
    publications: [{ name: "Notes", publisher: "Journal", url: "https://j.org/n" }],
    interests: [{ name: "Music", keywords: ["Piano", "Harp"] }],
    references: [{ name: "Charles", reference: "Great." }],
  };

  it("maps personal details and profiles", () => {
    expect(load(doc).personalInfo).toEqual({
      name: "Ada Lovelace",
      title: "Engineer",
      email: "ada@example.com",
      phone: "555",
      location: "London, GB",
      website: "ada.example.com",
      linkedin: "linkedin.com/in/ada",
      github: "github.com/ada",
    });
  });

  it("maps matching sections in the usual order", () => {
    const resume = load(doc);
    expect(resume.sections.map((s) => s.type)).toEqual([
      "summary",
      "experience",
      "education",
      "skills",
      "projects",
      "certifications",
      "languages",
      "custom",
      "custom",
      "custom",
      "custom",
      "custom",
      "custom",
    ]);
    expect(resume.sections[0]).toMatchObject({ title: "Professional Summary", content: "Hello." });
    expect(items(resume, "experience")).toMatchObject([
      {
        company: "Engines Ltd",
        position: "Analyst",
        startDate: "2020-03",
        endDate: "",
        current: true,
        description: "Did things.\n- One\n- Two",
      },
      { company: "Old Co", startDate: "2018-01", endDate: "2018-06", current: false },
    ]);
    expect(items(resume, "education")[0]).toMatchObject({
      school: "Uni",
      degree: "BSc",
      field: "Maths",
      gpa: "4",
      startDate: "2014",
      description: "- Algebra",
    });
    expect(items(resume, "skills")[0]).toMatchObject({
      category: "Languages (Expert)",
      skills: "Go, TS",
    });
    expect(items(resume, "projects")[0]).toMatchObject({ role: "Lead, Author", url: "x.dev" });
    expect(items(resume, "certifications")[0]).toMatchObject({ date: "2021-05" });
    expect(items(resume, "languages")[0]).toMatchObject({
      language: "English",
      proficiency: "Native",
    });
  });

  it("keeps sections without a match as custom sections", () => {
    const custom = load(doc).sections.filter((s) => s.type === "custom") as ListSection<"custom">[];
    expect(custom.map((s) => s.title)).toEqual([
      "Volunteering",
      "Awards",
      "Publications",
      "Interests",
      "References",
      "Profiles",
    ]);
    expect(custom.map((s) => s.items[0])).toMatchObject([
      { title: "Mentor", subtitle: "Club", description: "- Taught" },
      { title: "Prize", subtitle: "Society", startDate: "2019-02", description: "For work." },
      { title: "Notes", subtitle: "Journal", description: "j.org/n" },
      { title: "Music", description: "Piano, Harp" },
      { title: "Charles", description: "Great." },
      { title: "Mastodon", subtitle: "@ada", description: "example.social/@ada" },
    ]);
  });

  it("keeps fields that have no place of their own in the description", () => {
    const resume = load({
      work: [
        {
          name: "Acme",
          description: "Fintech startup",
          url: "https://acme.com",
          summary: "Built things.",
          highlights: ["Shipped"],
        },
      ],
      projects: [
        { name: "Engine", roles: ["Lead"], entity: "Acme", type: "application", keywords: ["Go"] },
      ],
      awards: [{ title: "Prize", url: "https://prize.org" }],
    });
    expect(items(resume, "experience")[0].description).toBe(
      "Fintech startup\nBuilt things.\n- Shipped\nacme.com"
    );
    expect(items(resume, "projects")[0]).toMatchObject({
      role: "Lead · Acme",
      description: "Keywords: Go\nType: application",
    });
    expect(items(resume, "custom")[0]).toMatchObject({ description: "prize.org" });
  });

  it("tolerates missing and mistyped values", () => {
    const resume = load({ basics: { name: 42, profiles: "nope" }, work: [null, "x", {}] });
    expect(resume.personalInfo.name).toBe("42");
    expect(items(resume, "experience")).toHaveLength(1);
    expect(items(resume, "experience")[0]).toMatchObject({ company: "", current: false });
  });
});

describe("toJsonResume", () => {
  it("writes the schema's fields", () => {
    const doc = toJsonResume(SAMPLE_RESUME) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(doc.basics).toMatchObject({
      name: "Jane Doe",
      label: "Senior Software Engineer",
      url: "https://janedoe.example.com",
      location: { city: "San Francisco, CA" },
      profiles: [
        { network: "LinkedIn", url: "https://linkedin.com/in/janedoe-example" },
        { network: "GitHub", url: "https://github.com/janedoe-example" },
      ],
    });
    expect(doc.basics.summary).toMatch(/^Senior software engineer/);
    expect(doc.work[0]).toMatchObject({ name: "TechCorp Inc.", startDate: "2022-03" });
    expect(doc.work[0].endDate).toBeUndefined();
    expect(doc.work[0].highlights).toHaveLength(4);
    expect(doc.work[3]).toMatchObject({ summary: expect.stringMatching(/^Built an internal/) });
    expect(doc.skills[0]).toEqual({
      name: "Languages",
      keywords: ["TypeScript", "JavaScript", "Go", "Python", "SQL", "HTML & CSS"],
    });
    expect(doc.projects[0]).toMatchObject({ roles: ["Creator & maintainer"] });
    expect(doc.customSections[0].title).toBe("Awards & Volunteering");
  });

  it("leaves out empty fields and entries", () => {
    const resume = parseResume({
      personalInfo: { name: " Ann " },
      sections: [
        { type: "experience", items: [{}, { company: "Co", location: "  " }] },
        { type: "skills", items: [{}] },
      ],
    })!;
    expect(toJsonResume(resume)).toEqual({
      $schema: expect.any(String),
      basics: { name: "Ann" },
      work: [{ name: "Co" }],
    });
    expect(toJsonResume(EMPTY_RESUME)).toEqual({ $schema: expect.any(String), basics: {} });
  });

  it("round-trips the sample resume through JSON Resume", () => {
    const back = load(JSON.parse(JSON.stringify(toJsonResume(SAMPLE_RESUME))));
    expect(back.personalInfo).toEqual(SAMPLE_RESUME.personalInfo);
    // The order of sections is JSON Resume's, not the user's.
    const byType = (r: ResumeData) =>
      withoutIds(r).sort((a: { type: string; title: string }, b: { type: string; title: string }) =>
        (a.type + a.title).localeCompare(b.type + b.title)
      );
    expect(byType(back)).toEqual(byType(SAMPLE_RESUME));
  });
});
