/**
 * The resume as a plain HTML fragment, for the in-chat preview card
 * (`preview-view.ts`). It follows the printable resume's structure and
 * wording (`lib/resume-entries.ts`) without its React components, fonts or
 * Tailwind classes; the card styles it with a small stylesheet of its own.
 * Every value is escaped: resume text comes from the AI.
 */
import { parseDescription } from "@/lib/resume-format";
import { hasContent, toEntries } from "@/lib/resume-entries";
import { accentOf } from "@/lib/styles";
import type { ListSection, ResumeData, ResumeSection } from "@/types/resume";

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ESCAPES[c]);

const el = (tag: string, className: string, content: string) =>
  content ? `<${tag} class="${className}">${content}</${tag}>` : "";

function richText(text: string): string {
  return parseDescription(text)
    .map((block) =>
      block.type === "list"
        ? `<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
        : `<p>${escapeHtml(block.text)}</p>`
    )
    .join("");
}

function listSection(section: ListSection): string {
  switch (section.type) {
    case "skills":
      return section.items
        .filter((i) => i.skills.trim())
        .map(
          (i) =>
            `<p class="skills">${i.category ? `<b>${escapeHtml(i.category)}:</b> ` : ""}${escapeHtml(i.skills)}</p>`
        )
        .join("");
    case "languages":
      return el(
        "p",
        "languages",
        section.items
          .filter((i) => i.language.trim())
          .map(
            (i) =>
              `<b>${escapeHtml(i.language)}</b>${i.proficiency ? ` (${escapeHtml(i.proficiency)})` : ""}`
          )
          .join(" · ")
      );
    default:
      return toEntries(section)
        .filter((e) => [e.title, e.subtitle, e.description].some((v) => v.trim()))
        .map((e) => {
          const top =
            el("p", "entry-title", escapeHtml(e.title)) + el("p", "aside", escapeHtml(e.date));
          const second =
            el("p", "entry-subtitle", escapeHtml(e.subtitle)) +
            el("p", "aside", escapeHtml(e.location));
          return `<div class="entry">${el("div", "row", top)}${el("div", "row", second)}${el("p", "url", escapeHtml(e.url))}${el("div", "description", richText(e.description))}</div>`;
        })
        .join("");
  }
}

function section(section: ResumeSection): string {
  const body = section.type === "summary" ? richText(section.content) : listSection(section);
  return `<section><h2>${escapeHtml(section.title)}</h2>${body}</section>`;
}

/** Template colours when the resume keeps the template's own accent (see `resume-document.tsx`). */
const TEMPLATE_ACCENTS: Record<ResumeData["template"], string> = {
  classic: "#1c1917",
  compact: "#1c1917",
  modern: "#1f4e79",
};

export function resumeToHtml(resume: ResumeData): string {
  const info = resume.personalInfo;
  const accent = accentOf(resume.style).hex ?? TEMPLATE_ACCENTS[resume.template];
  const contacts = [info.email, info.phone, info.location, info.website, info.linkedin, info.github]
    .map((v) => v.trim())
    .filter(Boolean)
    .map(escapeHtml)
    .join(" · ");
  const header =
    el("h1", "name", escapeHtml(info.name)) +
    el("p", "title", escapeHtml(info.title)) +
    el("p", "contacts", contacts);
  const sections = resume.sections
    .filter((s) => !s.hidden && hasContent(s))
    .map(section)
    .join("");

  return `<article class="paper" style="--accent:${accent}"><header>${header}</header>${sections}</article>`;
}

/** Only for the card's caption: hidden sections are still in the resume, just not shown. */
export function hiddenSectionTitles(resume: ResumeData): string[] {
  return resume.sections.filter((s) => s.hidden).map((s) => s.title);
}
