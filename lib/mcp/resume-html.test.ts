import { describe, expect, it } from "vitest";
import { escapeHtml, hiddenSectionTitles, resumeToHtml } from "./resume-html";
import { EMPTY_RESUME, SAMPLE_RESUME } from "@/lib/resume-reducer";
import type { ResumeData } from "@/types/resume";

describe("resumeToHtml", () => {
  it("shows the person, visible sections and entries like the resume does", () => {
    const html = resumeToHtml(SAMPLE_RESUME);
    expect(html).toContain(`<h1 class="name">${SAMPLE_RESUME.personalInfo.name}</h1>`);
    for (const section of SAMPLE_RESUME.sections) {
      expect(html).toContain(`<h2>${escapeHtml(section.title)}</h2>`);
    }
    // Dates use the resume's own format.
    expect(html).toMatch(/[A-Z][a-z]{2} \d{4} – Present/);
    expect(html).toContain("<ul><li>");
  });

  it("escapes text from the AI", () => {
    const resume: ResumeData = {
      ...EMPTY_RESUME,
      personalInfo: { ...EMPTY_RESUME.personalInfo, name: '<img src=x onerror="alert(1)">' },
      sections: [
        {
          id: "s",
          type: "summary",
          title: "<script>alert(1)</script>",
          hidden: false,
          content: "- </ul><script>x</script>\nA & B",
        },
      ],
    };
    const html = resumeToHtml(resume);
    expect(html).not.toMatch(/<script|<img/);
    expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(html).toContain("A &amp; B");
  });

  it("leaves out hidden and empty sections, and names the hidden ones", () => {
    const resume: ResumeData = {
      ...SAMPLE_RESUME,
      sections: SAMPLE_RESUME.sections.map((s) =>
        s.type === "languages" ? { ...s, hidden: true } : s
      ),
    };
    const html = resumeToHtml(resume);
    const languages = SAMPLE_RESUME.sections.find((s) => s.type === "languages")!;
    expect(html).not.toContain(`<h2>${escapeHtml(languages.title)}</h2>`);
    expect(hiddenSectionTitles(resume)).toEqual([languages.title]);
    expect(resumeToHtml(EMPTY_RESUME)).not.toContain("<h2>");
  });

  it("uses the chosen accent, else the template's", () => {
    expect(resumeToHtml({ ...EMPTY_RESUME, template: "modern" })).toContain("--accent:#1f4e79");
    expect(
      resumeToHtml({ ...EMPTY_RESUME, style: { ...EMPTY_RESUME.style, accent: "teal" } })
    ).toContain("--accent:#0e5e5e");
  });
});
