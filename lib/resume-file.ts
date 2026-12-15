/**
 * Saving a resume to a file and opening one, so work isn't tied to a single
 * browser's storage. Two formats:
 * - the app's own: the same shape as stored data, read back without loss;
 * - JSON Resume (see `json-resume.ts`), for moving to and from other tools.
 */
import { fromJsonResume, isJsonResume, toJsonResume } from "@/lib/json-resume";
import { parseResume } from "@/lib/resume-reducer";
import type { ResumeData } from "@/types/resume";

export type FileFormat = "resume-builder" | "json-resume";

/** Far above any real resume; stops a wrong pick (a video, a database dump) from freezing the tab. */
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

export function serializeResume(resume: ResumeData, format: FileFormat): string {
  const data = format === "json-resume" ? toJsonResume(resume) : resume;
  return `${JSON.stringify(data, null, 2)}\n`;
}

/** "Jane Doe - Resume.json", following the PDF's default name. */
export function resumeFileName(name: string, format: FileFormat): string {
  const safe = name
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const base = safe ? `${safe} - Resume` : "Resume";
  return format === "json-resume" ? `${base} (JSON Resume).json` : `${base}.json`;
}

export interface OpenedResume {
  resume: ResumeData;
  format: FileFormat;
  /** Whether the file sets these; JSON Resume files and older files don't. */
  hasTemplate: boolean;
  hasStyle: boolean;
}

export type ReadResult = ({ ok: true } & OpenedResume) | { ok: false; error: string };

const WRONG_FILE =
  "Choose a file saved from Resume Builder (“Save as file”) or a JSON Resume file (resume.json).";

/**
 * Reads the text of an opened file. Both formats go through `parseResume`, so
 * they are validated and migrated like stored data.
 */
export function readResumeFile(text: string): ReadResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text.replace(/^﻿/, ""));
  } catch {
    return { ok: false, error: `This file isn't a resume file. ${WRONG_FILE}` };
  }

  // Our own files (and older versions of them) always have personal details;
  // JSON Resume keeps them under "basics".
  const ownFormat = typeof raw === "object" && raw !== null && "personalInfo" in raw;
  const format: FileFormat = ownFormat ? "resume-builder" : "json-resume";
  const resume = ownFormat
    ? parseResume(raw)
    : isJsonResume(raw)
      ? parseResume(fromJsonResume(raw))
      : null;

  if (!resume) return { ok: false, error: `This file doesn't contain a resume. ${WRONG_FILE}` };
  const has = (key: string) => ownFormat && key in (raw as object);
  return { ok: true, resume, format, hasTemplate: has("template"), hasStyle: has("style") };
}

/**
 * The resume to load from an opened file. Where the file has no template or
 * style, the current ones are kept rather than reset to the defaults, as
 * "Load sample" and "Clear all" do.
 */
export function resumeToOpen(opened: OpenedResume, current: ResumeData): ResumeData {
  return {
    ...opened.resume,
    template: opened.hasTemplate ? opened.resume.template : current.template,
    style: opened.hasStyle ? opened.resume.style : current.style,
  };
}
