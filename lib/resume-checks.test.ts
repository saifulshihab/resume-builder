import { describe, expect, it } from "vitest";
import { checkResume } from "@/lib/resume-checks";
import { SAMPLE_RESUME } from "@/lib/resume-reducer";
import type { ListSection, ResumeData } from "@/types/resume";

const copy = (): ResumeData => structuredClone(SAMPLE_RESUME);
const section = (resume: ResumeData, type: string) =>
  resume.sections.find((s) => s.type === type) as ListSection;
const messages = (resume: ResumeData) => checkResume(resume).map((i) => i.message);

describe("checkResume", () => {
  it("finds nothing wrong with the sample resume", () => {
    expect(checkResume(SAMPLE_RESUME)).toEqual([]);
  });

  it("flags a missing name and email", () => {
    const resume = copy();
    resume.personalInfo.name = " ";
    resume.personalInfo.email = "";
    expect(messages(resume)).toEqual([
      "The resume has no name.",
      "The resume has no email address.",
    ]);
  });

  it("flags dates in the wrong order, naming the section and entry", () => {
    const resume = copy();
    const experience = section(resume, "experience");
    const item = experience.items[1] as unknown as Record<string, unknown>;
    item.startDate = "2021-03";
    item.endDate = "2020-01";
    item.current = false;
    const issues = checkResume(resume);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ sectionId: experience.id, itemId: experience.items[1].id });
    expect(issues[0].message).toMatch(
      /^Experience, entry 2 \(.+\) ends \(2020-01\) before it starts \(2021-03\)\.$/
    );
  });

  it("flags a current job with an end date", () => {
    const resume = copy();
    const item = section(resume, "experience").items[0] as unknown as Record<string, unknown>;
    item.current = true;
    item.endDate = "2024-05";
    expect(messages(resume)).toEqual([
      expect.stringMatching(/entry 1 .*marked as current but also has an end date \(2024-05\)/),
    ]);
  });

  it("flags a built-in section that appears twice, but not repeated custom sections", () => {
    const resume = copy();
    resume.sections.push({ ...section(resume, "skills"), id: "skills-2", title: "More skills" });
    resume.sections.push({ ...section(resume, "custom"), id: "custom-2", title: "Awards" });
    expect(messages(resume)).toEqual([
      'There is more than one Skills section ("More skills"); only custom sections may repeat, so merge them into one.',
    ]);
  });

  it("flags empty sections unless they are hidden", () => {
    const resume = copy();
    const languages = section(resume, "languages");
    languages.items = [];
    expect(messages(resume)).toEqual([
      `The ${languages.title} section is empty, so it's left off the resume.`,
    ]);
    languages.hidden = true;
    expect(messages(resume)).toEqual([]);
  });
});
