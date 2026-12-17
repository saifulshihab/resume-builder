import { describe, expect, it } from "vitest";
import { toJsonResume } from "./json-resume";
import { EMPTY_RESUME, SAMPLE_RESUME } from "./resume-reducer";
import { SECTION_DEFS, SECTION_TYPES, getListDef } from "./sections";
import { buildTailorPrompt, readTailoredAnswer, resumeFormatGuide } from "./tailoring";
import type { ListSectionType, ResumeData } from "@/types/resume";

const JOB = "Senior Frontend Engineer at Acme. React, TypeScript, design systems.";

/** The resume JSON inside a prompt. */
function resumeInPrompt(prompt: string): Record<string, unknown> {
  const json = prompt.split("## My resume\n```json\n")[1].split("\n```")[0];
  return JSON.parse(json);
}

/** Strips ids so resumes can be compared after a trip through the AI format. */
const shape = (resume: ResumeData) =>
  JSON.parse(JSON.stringify(resume, (k, v) => (k === "id" ? undefined : v)));

describe("resumeFormatGuide", () => {
  it("describes every section type and every field, from SECTION_DEFS", () => {
    const guide = resumeFormatGuide();
    for (const type of SECTION_TYPES) {
      expect(guide).toContain(`"${type}" (${SECTION_DEFS[type].label})`);
      if (type === "summary") continue;
      for (const field of getListDef(type as ListSectionType).fields) {
        expect(guide).toContain(`"${field.key}" (${field.label}:`);
      }
    }
    for (const key of Object.keys(EMPTY_RESUME.personalInfo)) expect(guide).toContain(`"${key}"`);
  });
});

describe("buildTailorPrompt", () => {
  it("contains the rules, the job posting and the resume without ids", () => {
    const prompt = buildTailorPrompt(SAMPLE_RESUME, `  ${JOB}\n\n`);
    expect(prompt).toContain("Never invent");
    expect(prompt).toContain(`## Job posting\n${JOB}\n`);
    const sent = resumeInPrompt(prompt);
    expect(JSON.stringify(sent)).not.toContain('"id"');
    expect(sent).toEqual(shape({ ...SAMPLE_RESUME, version: undefined } as unknown as ResumeData));
  });
});

describe("readTailoredAnswer", () => {
  const current: ResumeData = {
    ...EMPTY_RESUME,
    template: "modern",
    style: { ...EMPTY_RESUME.style, accent: "teal", paper: "letter" },
  };

  it("reads the asked-for answer: a note, then { name, resume } in a code block", () => {
    const sent = resumeInPrompt(buildTailorPrompt(SAMPLE_RESUME, JOB));
    const answer = [
      "I moved React to the top and rewrote the summary.",
      "",
      "```json",
      JSON.stringify({ name: "Acme – Frontend", resume: sent }, null, 2),
      "```",
      "Good luck!",
    ].join("\n");
    const result = readTailoredAnswer(answer, current);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.name).toBe("Acme – Frontend");
    // The sample's own template and style, not the current ones.
    expect(shape(result.resume)).toEqual(shape(SAMPLE_RESUME));
    // Ids are made again.
    expect(result.resume.sections.every((s) => s.id)).toBe(true);
  });

  it("reads a bare resume without a code block", () => {
    const sent = resumeInPrompt(buildTailorPrompt(SAMPLE_RESUME, JOB));
    const result = readTailoredAnswer(`Here it is: ${JSON.stringify(sent)} Done.`, current);
    expect(result.ok && result.name).toBe("");
    expect(result.ok && result.resume.personalInfo.name).toBe(SAMPLE_RESUME.personalInfo.name);
  });

  it("keeps the current template and style when the answer has none", () => {
    const answer =
      "```json\n" + JSON.stringify({ personalInfo: { name: "Jo" }, sections: [] }) + "\n```";
    const result = readTailoredAnswer(answer, current);
    expect(result.ok && result.resume.template).toBe("modern");
    expect(result.ok && result.resume.style).toEqual(current.style);
  });

  it("reads JSON Resume", () => {
    const answer = "```json\n" + JSON.stringify(toJsonResume(SAMPLE_RESUME)) + "\n```";
    const result = readTailoredAnswer(answer, current);
    expect(result.ok && result.resume.personalInfo.name).toBe(SAMPLE_RESUME.personalInfo.name);
  });

  it("skips code blocks that aren't the resume", () => {
    const answer = [
      "```json",
      '{ "note": "not a resume" }',
      "```",
      "```",
      JSON.stringify({ name: "X", resume: { personalInfo: { name: "Jo" }, sections: [] } }),
      "```",
    ].join("\n");
    const result = readTailoredAnswer(answer, current);
    expect(result.ok && result.name).toBe("X");
  });

  it("says when the answer has no resume", () => {
    const result = readTailoredAnswer("Sorry, I can't help with that.", current);
    expect(result.ok === false && result.error).toMatch(/No resume found/);
  });

  it("says when the resume was cut off", () => {
    const sent = JSON.stringify({
      name: "X",
      resume: resumeInPrompt(buildTailorPrompt(SAMPLE_RESUME, JOB)),
    });
    const result = readTailoredAnswer("```json\n" + sent.slice(0, 500) + "\n```", current);
    expect(result.ok === false && result.error).toMatch(/incomplete/);
  });
});
