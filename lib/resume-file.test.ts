import { describe, expect, it } from "vitest";
import { EMPTY_RESUME, SAMPLE_RESUME } from "./resume-reducer";
import { readResumeFile, resumeFileName, resumeToOpen, serializeResume } from "./resume-file";

describe("serializeResume / readResumeFile", () => {
  it("round-trips the app's own format without loss", () => {
    const result = readResumeFile(serializeResume(SAMPLE_RESUME, "resume-builder"));
    expect(result).toEqual({
      ok: true,
      format: "resume-builder",
      resume: SAMPLE_RESUME,
      hasTemplate: true,
      hasStyle: true,
    });
  });

  it("keeps hidden sections, renamed headings and section order", () => {
    const resume = {
      ...SAMPLE_RESUME,
      sections: [
        { ...SAMPLE_RESUME.sections[2], hidden: true, title: "Things I built" },
        SAMPLE_RESUME.sections[0],
      ],
    };
    const result = readResumeFile(serializeResume(resume, "resume-builder"));
    expect(result.ok && result.resume).toEqual(resume);
  });

  it("opens JSON Resume files", () => {
    const result = readResumeFile(serializeResume(SAMPLE_RESUME, "json-resume"));
    expect(result.ok && result.format).toBe("json-resume");
    expect(result.ok && result.resume.personalInfo).toEqual(SAMPLE_RESUME.personalInfo);
  });

  it("migrates files in the version 1 format", () => {
    const v1 = { personalInfo: { name: "Old" }, summary: "Hi", experience: [], education: [] };
    const result = readResumeFile(JSON.stringify(v1));
    expect(result.ok && result.format).toBe("resume-builder");
    expect(result.ok && result.resume.personalInfo.name).toBe("Old");
    expect(result.ok && result.resume.sections[0]).toMatchObject({ content: "Hi" });
  });

  it("accepts a byte-order mark", () => {
    const result = readResumeFile(`﻿${serializeResume(EMPTY_RESUME, "resume-builder")}`);
    expect(result.ok).toBe(true);
  });

  it("rejects files that are not resumes", () => {
    for (const text of ["", "not json", "[]", "42", "null", '{"name":"x"}', '{"personalInfo":1}']) {
      const result = readResumeFile(text);
      expect(result.ok, text).toBe(false);
      expect(!result.ok && result.error).toMatch(/Resume Builder/);
    }
  });
});

describe("resumeToOpen", () => {
  const current = {
    ...EMPTY_RESUME,
    template: "modern" as const,
    style: { ...EMPTY_RESUME.style, accent: "teal" as const, paper: "letter" as const },
  };
  const open = (data: unknown) => {
    const result = readResumeFile(JSON.stringify(data));
    if (!result.ok) throw new Error(result.error);
    return resumeToOpen(result, current);
  };

  it("keeps the current design for files without one", () => {
    const fromJsonResume = open({ basics: { name: "Ada" } });
    expect(fromJsonResume.personalInfo.name).toBe("Ada");
    expect(fromJsonResume).toMatchObject({ template: "modern", style: current.style });

    // Saved before templates and style options existed.
    const old = { version: 2, personalInfo: SAMPLE_RESUME.personalInfo, sections: [] };
    expect(open(old)).toMatchObject({ template: "modern", style: current.style });
  });

  it("uses the design saved in the file", () => {
    const saved = { ...SAMPLE_RESUME, template: "compact", style: { font: "carlito" } };
    expect(open(saved)).toMatchObject({
      template: "compact",
      style: { ...SAMPLE_RESUME.style, font: "carlito" },
    });
  });
});

describe("resumeFileName", () => {
  it("names files after the person", () => {
    expect(resumeFileName("Jane Doe", "resume-builder")).toBe("Jane Doe - Resume.json");
    expect(resumeFileName("Jane Doe", "json-resume")).toBe("Jane Doe - Resume (JSON Resume).json");
    expect(resumeFileName("  ", "resume-builder")).toBe("Resume.json");
  });

  it("removes characters file systems reject", () => {
    expect(resumeFileName('A/B: "C"?', "resume-builder")).toBe("AB C - Resume.json");
  });
});
