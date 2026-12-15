import { describe, expect, it } from "vitest";
import {
  EMPTY_RESUME,
  SAMPLE_RESUME,
  createSection,
  moveById,
  parseResume,
  resumeReducer,
  type ResumeAction,
} from "./resume-reducer";
import { createItem, isItemEmpty } from "./sections";
import type { ListSection, ResumeData, ResumeSection } from "@/types/resume";

const run = (state: ResumeData, ...actions: ResumeAction[]) => actions.reduce(resumeReducer, state);
const section = (state: ResumeData, id: string) => state.sections.find((s) => s.id === id)!;
const items = (state: ResumeData, id: string) => (section(state, id) as ListSection).items;

describe("moveById", () => {
  const list = [{ id: "a" }, { id: "b" }, { id: "c" }];
  it("moves forwards and backwards", () => {
    expect(moveById(list, "a", 2).map((x) => x.id)).toEqual(["b", "c", "a"]);
    expect(moveById(list, "c", 0).map((x) => x.id)).toEqual(["c", "a", "b"]);
  });
  it("clamps the target and ignores unknown ids", () => {
    expect(moveById(list, "a", 99).map((x) => x.id)).toEqual(["b", "c", "a"]);
    expect(moveById(list, "c", -5).map((x) => x.id)).toEqual(["c", "a", "b"]);
    expect(moveById(list, "zzz", 0)).toBe(list);
    expect(moveById(list, "b", 1)).toBe(list);
  });
});

describe("sections", () => {
  it("adds a section with its default heading", () => {
    const state = run(EMPTY_RESUME, {
      type: "ADD_SECTION",
      payload: { id: "p1", sectionType: "projects" },
    });
    expect(section(state, "p1")).toEqual({
      id: "p1",
      type: "projects",
      title: "Projects",
      hidden: false,
      items: [],
    });
  });

  it("allows built-in types once but custom sections many times", () => {
    const withExperience = run(EMPTY_RESUME, {
      type: "ADD_SECTION",
      payload: { id: "x", sectionType: "experience" },
    });
    expect(withExperience).toBe(EMPTY_RESUME);

    const withCustoms = run(
      EMPTY_RESUME,
      { type: "ADD_SECTION", payload: { id: "c1", sectionType: "custom" } },
      { type: "ADD_SECTION", payload: { id: "c2", sectionType: "custom" } }
    );
    expect(withCustoms.sections.filter((s) => s.type === "custom")).toHaveLength(2);
  });

  it("renames, hides and edits summary content", () => {
    const state = run(
      EMPTY_RESUME,
      { type: "UPDATE_SECTION", payload: { id: "empty-summary", data: { title: "About me" } } },
      { type: "UPDATE_SECTION", payload: { id: "empty-summary", data: { hidden: true } } },
      { type: "UPDATE_SECTION", payload: { id: "empty-summary", data: { content: "Hi" } } }
    );
    expect(section(state, "empty-summary")).toMatchObject({
      title: "About me",
      hidden: true,
      content: "Hi",
    });
  });

  it("never adds summary content to a list section", () => {
    const state = run(EMPTY_RESUME, {
      type: "UPDATE_SECTION",
      payload: { id: "empty-skills", data: { content: "nope" } },
    });
    expect(section(state, "empty-skills")).not.toHaveProperty("content");
  });

  it("reorders and removes sections", () => {
    const moved = run(EMPTY_RESUME, {
      type: "MOVE_SECTION",
      payload: { id: "empty-skills", toIndex: 0 },
    });
    expect(moved.sections.map((s) => s.type)).toEqual([
      "skills",
      "summary",
      "experience",
      "education",
    ]);
    const removed = run(moved, { type: "REMOVE_SECTION", payload: { id: "empty-summary" } });
    expect(removed.sections.map((s) => s.type)).toEqual(["skills", "experience", "education"]);
  });
});

describe("items", () => {
  const sectionId = "empty-experience";

  it("adds blank entries built from the field definitions", () => {
    const state = run(EMPTY_RESUME, { type: "ADD_ITEM", payload: { sectionId, itemId: "i1" } });
    expect(items(state, sectionId)).toEqual([
      {
        id: "i1",
        position: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
      },
    ]);
  });

  it("updates, duplicates, moves and removes entries", () => {
    let state = run(
      EMPTY_RESUME,
      { type: "ADD_ITEM", payload: { sectionId, itemId: "a" } },
      { type: "ADD_ITEM", payload: { sectionId, itemId: "b" } },
      { type: "UPDATE_ITEM", payload: { sectionId, itemId: "a", data: { company: "Acme" } } }
    );
    expect(items(state, sectionId)[0]).toMatchObject({ company: "Acme" });

    state = run(state, {
      type: "DUPLICATE_ITEM",
      payload: { sectionId, itemId: "a", newItemId: "a2" },
    });
    expect(items(state, sectionId).map((i) => i.id)).toEqual(["a", "a2", "b"]);
    expect(items(state, sectionId)[1]).toMatchObject({ company: "Acme" });

    state = run(state, { type: "MOVE_ITEM", payload: { sectionId, itemId: "b", toIndex: 0 } });
    expect(items(state, sectionId).map((i) => i.id)).toEqual(["b", "a", "a2"]);

    state = run(state, { type: "REMOVE_ITEM", payload: { sectionId, itemId: "a" } });
    expect(items(state, sectionId).map((i) => i.id)).toEqual(["b", "a2"]);
  });

  it("leaves other sections untouched", () => {
    const state = run(EMPTY_RESUME, { type: "ADD_ITEM", payload: { sectionId, itemId: "i1" } });
    expect(section(state, "empty-skills")).toBe(section(EMPTY_RESUME, "empty-skills"));
  });

  it("ignores item actions aimed at the summary", () => {
    const state = run(EMPTY_RESUME, {
      type: "ADD_ITEM",
      payload: { sectionId: "empty-summary", itemId: "x" },
    });
    expect(section(state, "empty-summary")).toBe(section(EMPTY_RESUME, "empty-summary"));
  });
});

describe("whole-resume actions", () => {
  it("clears, resets and loads", () => {
    expect(run(SAMPLE_RESUME, { type: "CLEAR_ALL" })).toEqual(EMPTY_RESUME);
    expect(run(EMPTY_RESUME, { type: "RESET_TO_SAMPLE" })).toEqual(SAMPLE_RESUME);
    const loaded = { ...EMPTY_RESUME, sections: [] };
    expect(run(SAMPLE_RESUME, { type: "LOAD", payload: loaded })).toBe(loaded);
  });

  it("sets style options, and keeps them when clearing or loading the sample", () => {
    const styled = run(
      SAMPLE_RESUME,
      { type: "SET_STYLE", payload: { accent: "teal" } },
      { type: "SET_STYLE", payload: { paper: "letter" } }
    );
    expect(styled.style).toEqual({ ...SAMPLE_RESUME.style, accent: "teal", paper: "letter" });
    expect(styled.sections).toBe(SAMPLE_RESUME.sections);
    expect(run(styled, { type: "CLEAR_ALL" }).style).toBe(styled.style);
    expect(run(styled, { type: "RESET_TO_SAMPLE" }).style).toBe(styled.style);
  });

  it("sets the template, and keeps it when clearing or loading the sample", () => {
    const modern = run(SAMPLE_RESUME, { type: "SET_TEMPLATE", payload: "modern" });
    expect(modern.template).toBe("modern");
    expect(modern.sections).toBe(SAMPLE_RESUME.sections);
    expect(run(modern, { type: "SET_TEMPLATE", payload: "modern" })).toBe(modern);
    expect(run(modern, { type: "CLEAR_ALL" })).toEqual({ ...EMPTY_RESUME, template: "modern" });
    expect(run(modern, { type: "RESET_TO_SAMPLE" }).template).toBe("modern");
    // Opening a file uses the file's template.
    expect(run(modern, { type: "LOAD", payload: EMPTY_RESUME }).template).toBe("classic");
  });

  it("updates personal info without touching other fields", () => {
    const next = run(SAMPLE_RESUME, { type: "UPDATE_PERSONAL_INFO", payload: { name: "Sam" } });
    expect(next.personalInfo.name).toBe("Sam");
    expect(next.personalInfo.email).toBe(SAMPLE_RESUME.personalInfo.email);
    expect(next.sections).toBe(SAMPLE_RESUME.sections);
  });
});

describe("parseResume", () => {
  it("round-trips a saved resume", () => {
    expect(parseResume(JSON.parse(JSON.stringify(SAMPLE_RESUME)))).toEqual(SAMPLE_RESUME);
  });

  it("rejects values that are not a resume", () => {
    expect(parseResume(null)).toBeNull();
    expect(parseResume("text")).toBeNull();
    expect(parseResume([])).toBeNull();
    expect(parseResume({ sections: [] })).toBeNull();
  });

  it("drops unknown section types and coerces fields", () => {
    const parsed = parseResume({
      personalInfo: { name: "Sam", email: 42 },
      sections: [
        { type: "unknown", id: "u" },
        { type: "experience", id: "e", items: [{ company: "Co", current: "yes" }, "junk"] },
        { type: "summary", id: "s", content: 5, hidden: true },
      ],
    })!;
    expect(parsed.personalInfo).toMatchObject({ name: "Sam", email: "" });
    expect(parsed.sections.map((s) => s.type)).toEqual(["experience", "summary"]);
    const [experience, summary] = parsed.sections as [ListSection, ResumeSection];
    expect(experience.title).toBe("Experience");
    expect(experience.items).toHaveLength(1);
    expect(experience.items[0]).toMatchObject({ company: "Co", current: false, position: "" });
    expect(experience.items[0].id).toBeTruthy();
    expect(summary).toMatchObject({ content: "", hidden: true });
  });

  it("reads the template, defaulting to classic for data saved before templates", () => {
    const saved = { personalInfo: {}, sections: [] };
    expect(parseResume(saved)!.template).toBe("classic");
    expect(parseResume({ ...saved, template: "compact" })!.template).toBe("compact");
    expect(parseResume({ ...saved, template: "fancy" })!.template).toBe("classic");
  });

  it("reads style options, defaulting them for data saved before they existed", () => {
    const saved = { personalInfo: {}, sections: [] };
    expect(parseResume(saved)!.style).toEqual(SAMPLE_RESUME.style);
    expect(parseResume({ ...saved, style: { font: "source-serif" } })!.style).toEqual({
      ...SAMPLE_RESUME.style,
      font: "source-serif",
    });
  });

  it("replaces missing and repeated ids", () => {
    const parsed = parseResume({
      personalInfo: {},
      sections: [
        { id: "a", type: "skills", items: [{ id: "a" }, { id: "x" }, { id: "x" }, {}] },
        { id: "a", type: "summary" },
      ],
    })!;
    const skills = parsed.sections[0] as ListSection;
    const ids = [parsed.sections[0].id, ...skills.items.map((i) => i.id), parsed.sections[1].id];
    expect(ids[0]).toBe("a");
    expect(ids[2]).toBe("x");
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every(Boolean)).toBe(true);
  });

  it("migrates the version 1 format", () => {
    const v1 = {
      personalInfo: { name: "Old", title: "Dev" },
      summary: "Hello",
      experience: [
        {
          id: "1",
          company: "Co",
          position: "Eng",
          startDate: "2020-01",
          endDate: "",
          current: true,
          description: "Did things",
        },
      ],
      education: [{ id: "2", school: "Uni", degree: "BSc", gpa: "4" }],
      skills: [{ id: "3", category: "Langs", items: "Go, TS" }],
    };
    const parsed = parseResume(v1)!;
    expect(parsed.version).toBe(2);
    expect(parsed.personalInfo.name).toBe("Old");
    expect(parsed.sections.map((s) => s.type)).toEqual([
      "summary",
      "experience",
      "education",
      "skills",
    ]);
    const [summary, experience, education, skills] = parsed.sections;
    expect(summary).toMatchObject({ content: "Hello", title: "Professional Summary" });
    expect((experience as ListSection).items[0]).toMatchObject({
      id: "1",
      company: "Co",
      position: "Eng",
      current: true,
      location: "",
    });
    expect((education as ListSection).items[0]).toMatchObject({ school: "Uni", gpa: "4" });
    expect((skills as ListSection).items[0]).toMatchObject({ category: "Langs", skills: "Go, TS" });
  });
});

describe("section helpers", () => {
  it("creates sections and blank items", () => {
    expect(createSection("summary", "s")).toEqual({
      id: "s",
      type: "summary",
      title: "Professional Summary",
      hidden: false,
      content: "",
    });
    expect(createItem("languages", "l")).toEqual({ id: "l", language: "", proficiency: "" });
  });

  it("treats entries with only whitespace or toggles as empty", () => {
    expect(isItemEmpty(createItem("experience", "e"))).toBe(true);
    expect(isItemEmpty({ ...createItem("experience", "e"), current: true, company: "  " })).toBe(
      true
    );
    expect(isItemEmpty({ ...createItem("experience", "e"), company: "Acme" })).toBe(false);
  });
});
