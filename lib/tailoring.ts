/**
 * Tailoring a resume to a job posting with an AI the user chooses. The rules
 * and the format guide are shared by the copy/paste prompt ("Tailor to a job
 * with AI…") and the MCP server, so both ask for the same thing.
 */
import { fromJsonResume, isJsonResume } from "@/lib/json-resume";
import { MAX_FILE_BYTES } from "@/lib/resume-file";
import { EMPTY_RESUME, parseResume } from "@/lib/resume-reducer";
import { SECTION_DEFS, SECTION_TYPES, getListDef } from "@/lib/sections";
import { ACCENTS, FONTS, MARGINS, PAPERS, SPACINGS, TEXT_SIZES } from "@/lib/styles";
import { TEMPLATES } from "@/lib/templates";
import type { FieldKind } from "@/lib/sections";
import type { ResumeData } from "@/types/resume";

/** What the AI may and may not do. Truthfulness comes first: a tailored resume must stay accurate. */
export const TAILORING_RULES = [
  "Use only facts from the resume. Never invent or inflate employers, job titles, dates, degrees, certifications, skills, tools or numbers. If the posting asks for something the resume doesn't show, leave it out and mention it in your note instead.",
  "Adjust the professional title (personalInfo.title) and the summary to this job, without overstating the person's level.",
  "Reword, reorder and select bullet points so the most relevant come first. Keep bullets short and concrete; cut ones that don't help for this job.",
  "Use the posting's own words for skills and tools the person really has, so applicant tracking systems find them.",
  "Keep every job and every degree, in the same order; you may shorten the less relevant ones.",
  'Reorder sections and skill groups to fit the job. Hide sections that don\'t help (set "hidden": true) instead of deleting them.',
  "Keep it to one page for under about ten years of experience, two at most.",
  "Write in the language the resume is written in. Don't change contact details.",
  'Keep "template" and "style" exactly as they are, unless a different look is asked for.',
];

const KIND_HINTS: Record<FieldKind, string> = {
  text: "text",
  url: "text",
  textarea: 'text; each line starting with "- " is a bullet point',
  month: '"YYYY-MM", or "" if unknown',
  toggle: "true or false",
};

const quoted = (values: readonly string[]) => values.map((v) => `"${v}"`).join(" | ");

/** The resume's JSON shape, generated from `SECTION_DEFS` so it can't drift from the editor. */
export function resumeFormatGuide(): string {
  const sections = SECTION_TYPES.map((type) => {
    const label = SECTION_DEFS[type].label;
    if (type === "summary") return `- "${type}" (${label}): "content" is plain text.`;
    const fields = getListDef(type)
      .fields.map((f) => `"${f.key}" (${f.label}: ${KIND_HINTS[f.kind]})`)
      .join(", ");
    return `- "${type}" (${label}): each item has ${fields}.`;
  });

  return [
    "The resume is JSON with these properties:",
    `- "template": ${quoted(TEMPLATES.map((t) => t.id))}.`,
    `- "style": { "accent": ${quoted(ACCENTS.map((a) => a.id))}, "font": ${quoted(FONTS.map((f) => f.id))}, "spacing": ${quoted(SPACINGS.map((s) => s.id))}, "textSize": ${quoted(TEXT_SIZES.map((t) => t.id))}, "margins": ${quoted(MARGINS.map((m) => m.id))}, "paper": ${quoted(PAPERS.map((p) => p.id))} }.`,
    `- "personalInfo": { ${Object.keys(EMPTY_RESUME.personalInfo)
      .map((k) => `"${k}"`)
      .join(", ")} }, all text.`,
    '- "sections": a list, shown in this order. Each section has "type", "title" (its heading), "hidden" (true leaves it off the resume) and either "content" or "items", by type:',
    ...sections.map((s) => `  ${s}`),
    `Only "custom" sections may appear more than once. Leave out "id" properties; they are added when the resume is opened.`,
  ].join("\n");
}

function omitId<T extends { id: string }>(value: T): Omit<T, "id"> {
  const copy: Partial<T> = { ...value };
  delete copy.id;
  return copy as Omit<T, "id">;
}

/** The resume without ids, which the AI doesn't need and would only have to copy. */
function withoutIds({ template, style, personalInfo, sections }: ResumeData) {
  return {
    template,
    style,
    personalInfo,
    sections: sections.map((section) =>
      section.type === "summary"
        ? omitId(section)
        : { ...omitId(section), items: section.items.map((item) => omitId(item)) }
    ),
  };
}

/** A prompt to paste into any AI chat; its answer is read by `readTailoredAnswer`. */
export function buildTailorPrompt(resume: ResumeData, jobDescription: string): string {
  return [
    "Tailor my resume to the job posting below.",
    "",
    "## Rules",
    ...TAILORING_RULES.map((rule) => `- ${rule}`),
    "",
    "## Resume format",
    resumeFormatGuide(),
    "",
    "## Your answer",
    "1. A few short lines on what you changed, and any requirements in the posting that my resume doesn't show.",
    '2. Then the whole tailored resume in one ```json code block, as { "name": "<company – role, under 60 characters>", "resume": <the resume> }. Send all sections, including unchanged and hidden ones.',
    "",
    "## Job posting",
    jobDescription.trim(),
    "",
    "## My resume",
    "```json",
    JSON.stringify(withoutIds(resume)),
    "```",
  ].join("\n");
}

export type ReadAnswerResult =
  | { ok: true; name: string; resume: ResumeData }
  | { ok: false; error: string };

const NO_RESUME =
  "No resume found in this text. Paste the AI's whole answer, including the part in a code block.";
const BROKEN =
  "The resume in this answer is incomplete or not valid JSON. Ask the AI to send the whole resume again as JSON in one code block.";

/** JSON candidates in an AI answer: code blocks first (largest first), else the outermost braces. */
function jsonCandidates(text: string): string[] {
  const blocks = [...text.matchAll(/```[\w-]*[ \t]*\r?\n([\s\S]*?)```/g)]
    .map((m) => m[1].trim())
    .filter((b) => b.startsWith("{"))
    .sort((a, b) => b.length - a.length);
  if (blocks.length > 0) return blocks;
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  return start >= 0 && end > start ? [text.slice(start, end + 1)] : [];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Reads the resume from an AI's answer to `buildTailorPrompt`. Accepts the
 * asked-for `{ name, resume }`, a bare resume, or JSON Resume. Where the
 * answer has no template or style, those of `current` (the resume that was
 * sent) are kept.
 */
export function readTailoredAnswer(text: string, current: ResumeData): ReadAnswerResult {
  if (text.length > MAX_FILE_BYTES) return { ok: false, error: NO_RESUME };
  const candidates = jsonCandidates(text);
  if (candidates.length === 0) return { ok: false, error: NO_RESUME };

  for (const candidate of candidates) {
    let raw: unknown;
    try {
      raw = JSON.parse(candidate);
    } catch {
      continue;
    }
    if (!isRecord(raw)) continue;
    const wrapped = isRecord(raw.resume);
    const body = wrapped ? (raw.resume as Record<string, unknown>) : raw;
    const resume =
      "personalInfo" in body
        ? parseResume(body)
        : isJsonResume(body)
          ? parseResume(fromJsonResume(body))
          : null;
    if (!resume) continue;
    return {
      ok: true,
      name: wrapped && typeof raw.name === "string" ? raw.name : "",
      resume: {
        ...resume,
        template: "template" in body ? resume.template : current.template,
        style: "style" in body ? resume.style : current.style,
      },
    };
  }
  return { ok: false, error: BROKEN };
}
