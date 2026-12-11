"use client";

import { Globe, GithubIcon, LinkedinIcon, Mail, MapPin, Phone } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import {
  formatDate,
  formatDateRange,
  parseDescription,
  toHref,
  toTelHref,
} from "@/lib/resume-format";
import { isItemEmpty } from "@/lib/sections";
import type { ListSection, PersonalInfo, ResumeData, ResumeSection } from "@/types/resume";

/*
 * Page geometry, shared by screen and print. The paper is A4 wide with 16mm
 * side and 14mm top/bottom padding; in print the padding repeats on every
 * page (box-decoration-clone), so each page holds 297 − 2×14 = 269mm.
 */
const PAGE_CONTENT_MM = 269;
const PAGE_PADDING_Y_MM = 14;

/**
 * Screen-only guides: a thin line where each printed page ends. The top layer
 * is a white band that hides the pattern's first repeat at the top padding.
 * Entries never split across pages, so a break can land a little earlier.
 * The line is 1.5px divided by the zoom, so it stays visible when the paper
 * is scaled down (e.g. 46% on a phone).
 */
const PAGE_GUIDES: CSSProperties = {
  backgroundImage: `linear-gradient(#fff, #fff), linear-gradient(to bottom, var(--color-accent-line) 0 var(--guide), transparent var(--guide))`,
  backgroundSize: `100% ${PAGE_PADDING_Y_MM + 6}mm, 100% ${PAGE_CONTENT_MM}mm`,
  backgroundRepeat: "no-repeat, repeat-y",
  backgroundPosition: `0 0, 0 ${PAGE_PADDING_Y_MM}mm`,
};

/** The printable resume. `zoom` scales it on screen; print always uses 1. */
export function ResumeDocument({ resume, zoom = 1 }: { resume: ResumeData; zoom?: number }) {
  const { personalInfo, sections } = resume;
  const visible = sections.filter((s) => !s.hidden && hasContent(s));
  const isEmpty = !personalInfo.name.trim() && visible.length === 0;

  return (
    <article
      data-resume-paper
      style={{
        zoom,
        ...PAGE_GUIDES,
        ["--guide" as string]: `${1.5 / zoom}px`,
      }}
      className="shadow-paper min-h-[297mm] w-[210mm] shrink-0 bg-white px-[16mm] py-[14mm] text-[#333] print:min-h-0 print:w-full print:box-decoration-clone print:shadow-none"
    >
      <Header info={personalInfo} />
      {visible.map((section) => (
        <ResumeSectionBlock key={section.id} section={section} />
      ))}
      {isEmpty && (
        <p className="py-16 text-center text-sm text-[#aaa] print:hidden">
          Start filling in the editor to see your resume here.
        </p>
      )}
    </article>
  );
}

function hasContent(section: ResumeSection): boolean {
  if (section.type === "summary") return section.content.trim() !== "";
  return section.items.some((item) => !isItemEmpty(item));
}

function Header({ info }: { info: PersonalInfo }) {
  const contacts: { key: string; icon: ReactNode; label: string; href?: string }[] = [
    { key: "email", icon: <Mail />, label: info.email, href: `mailto:${info.email}` },
    { key: "phone", icon: <Phone />, label: info.phone, href: toTelHref(info.phone) },
    { key: "location", icon: <MapPin />, label: info.location },
    { key: "website", icon: <Globe />, label: info.website, href: toHref(info.website) },
    { key: "linkedin", icon: <LinkedinIcon />, label: info.linkedin, href: toHref(info.linkedin) },
    { key: "github", icon: <GithubIcon />, label: info.github, href: toHref(info.github) },
  ].filter((c) => c.label.trim());

  if (!info.name.trim() && !info.title.trim() && contacts.length === 0) return null;

  return (
    <header className="mb-6 text-center">
      {info.name && (
        <h1 className="mb-1 text-3xl font-bold tracking-wide text-[#111]">{info.name}</h1>
      )}
      {info.title && (
        <p className="mb-3 text-base font-medium tracking-wide text-[#555]">{info.title}</p>
      )}
      {contacts.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap items-center justify-center gap-x-4 gap-y-1 p-0 text-xs text-[#444]">
          {contacts.map((c) => (
            <li key={c.key} className="flex items-center gap-1 [&_svg]:size-3 [&_svg]:shrink-0">
              {c.icon}
              {c.href ? <ResumeLink href={c.href}>{c.label}</ResumeLink> : c.label}
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}

function ResumeLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="text-inherit no-underline hover:underline"
      {...(href.startsWith("https://") && { target: "_blank", rel: "noreferrer" })}
    >
      {children}
    </a>
  );
}

/**
 * A section is a heading followed by blocks (entries, or one block of text).
 * The heading and the first block are wrapped in one unbreakable unit, so a
 * heading is never left alone at the bottom of a page. Later blocks can
 * start a new page, but never split.
 */
function ResumeSectionBlock({ section }: { section: ResumeSection }) {
  const [first, ...rest] = sectionBlocks(section);
  if (!first) return null;
  return (
    <section className="mb-5 last:mb-0">
      <div className="break-inside-avoid">
        <SectionHeading>{section.title}</SectionHeading>
        {first}
      </div>
      {rest.map((block, i) => (
        <div key={i} className="mt-4 break-inside-avoid">
          {block}
        </div>
      ))}
    </section>
  );
}

function sectionBlocks(section: ResumeSection): ReactNode[] {
  if (section.type === "summary") {
    return [<RichText key="text" text={section.content} className="text-sm leading-relaxed" />];
  }
  return listSectionBlocks(section);
}

interface Entry {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  location: string;
  url: string;
  description: string;
}

function listSectionBlocks(section: ListSection): ReactNode[] {
  switch (section.type) {
    // Skills and languages are short, so each section is a single block.
    case "skills":
      return [
        <div key="skills" className="space-y-1.5">
          {section.items
            .filter((i) => i.skills.trim())
            .map((i) => (
              <div key={i.id} className="flex gap-2 text-xs">
                {i.category && (
                  <span className="w-28 shrink-0 font-semibold text-[#111]">{i.category}:</span>
                )}
                <span className="leading-relaxed">{i.skills}</span>
              </div>
            ))}
        </div>,
      ];
    case "languages":
      return [
        <p key="languages" className="m-0 text-xs leading-relaxed">
          {section.items
            .filter((i) => i.language.trim())
            .map((i, index) => (
              <span key={i.id}>
                {index > 0 && <span className="text-[#999]"> · </span>}
                <span className="font-semibold text-[#111]">{i.language}</span>
                {i.proficiency && <span className="text-[#555]"> ({i.proficiency})</span>}
              </span>
            ))}
        </p>,
      ];
    default:
      return toEntries(section)
        .filter((entry) => [entry.title, entry.subtitle, entry.description].some((v) => v.trim()))
        .map((entry) => <EntryBlock key={entry.id} entry={entry} />);
  }
}

/** Maps each entry type onto the shared title / subtitle / date layout. */
function toEntries(section: ListSection): Entry[] {
  const blank = { subtitle: "", date: "", location: "", url: "", description: "" };
  switch (section.type) {
    case "experience":
      return section.items.map((i) => ({
        ...blank,
        id: i.id,
        title: i.position,
        subtitle: i.company,
        date: formatDateRange(i.startDate, i.endDate, i.current),
        location: i.location,
        description: i.description,
      }));
    case "education":
      return section.items.map((i) => ({
        ...blank,
        id: i.id,
        title: i.school,
        subtitle: [[i.degree, i.field].filter(Boolean).join(" in "), i.gpa && `GPA: ${i.gpa}`]
          .filter(Boolean)
          .join(" · "),
        date: formatDateRange(i.startDate, i.endDate),
        location: i.location,
        description: i.description,
      }));
    case "projects":
      return section.items.map((i) => ({
        ...blank,
        id: i.id,
        title: i.name,
        subtitle: i.role,
        date: formatDateRange(i.startDate, i.endDate),
        url: i.url,
        description: i.description,
      }));
    case "certifications":
      return section.items.map((i) => ({
        ...blank,
        id: i.id,
        title: i.name,
        subtitle: i.issuer,
        date: formatDate(i.date),
        url: i.url,
      }));
    case "custom":
      return section.items.map((i) => ({
        ...blank,
        id: i.id,
        title: i.title,
        subtitle: i.subtitle,
        date: formatDateRange(i.startDate, i.endDate),
        location: i.location,
        description: i.description,
      }));
    default:
      return [];
  }
}

function EntryBlock({ entry }: { entry: Entry }) {
  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <p className="m-0 text-sm font-bold text-[#111]">{entry.title}</p>
        {entry.date && <p className="m-0 shrink-0 text-xs text-[#666]">{entry.date}</p>}
      </div>
      {(entry.subtitle || entry.location) && (
        <div className="flex items-start justify-between gap-4">
          <p className="m-0 text-sm font-medium text-[#444]">{entry.subtitle}</p>
          {entry.location && <p className="m-0 shrink-0 text-xs text-[#666]">{entry.location}</p>}
        </div>
      )}
      {entry.url && (
        <p className="m-0 text-xs text-[#555]">
          <ResumeLink href={toHref(entry.url)}>{entry.url}</ResumeLink>
        </p>
      )}
      {entry.description.trim() && (
        <RichText text={entry.description} className="mt-1.5 text-xs leading-relaxed text-[#444]" />
      )}
    </div>
  );
}

/** Renders line breaks as paragraphs and "-"/"*"/"•" lines as bullet lists. */
function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className}>
      {parseDescription(text).map((block, i) =>
        block.type === "list" ? (
          <ul key={i} className="m-0 list-disc space-y-0.5 pl-4 [&:not(:first-child)]:mt-1">
            {block.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        ) : (
          <p key={i} className="m-0 [&:not(:first-child)]:mt-1">
            {block.text}
          </p>
        )
      )}
    </div>
  );
}

/** One element (text + bottom border), so the line can't split from the text. */
function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="m-0 mb-2 border-b border-[#bbb] pb-1 text-xs font-bold tracking-[0.12em] text-[#333] uppercase">
      {children}
    </h2>
  );
}
