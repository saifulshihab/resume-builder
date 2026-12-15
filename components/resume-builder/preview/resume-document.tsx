"use client";

import { Globe, GithubIcon, LinkedinIcon, Mail, MapPin, Phone } from "lucide-react";
import type { CSSProperties, ReactNode, Ref } from "react";
import {
  formatDate,
  formatDateRange,
  parseDescription,
  toHref,
  toTelHref,
} from "@/lib/resume-format";
import { pageGeometry } from "@/lib/pagination";
import { accentOf, fontOf, marginsOf, paperOf, spacingOf, textSizeOf } from "@/lib/styles";
import { isItemEmpty } from "@/lib/sections";
import { cn } from "@/lib/utils";
import type {
  ListSection,
  PersonalInfo,
  ResumeData,
  ResumeSection,
  TemplateId,
} from "@/types/resume";

/**
 * The printable resume. The paper is as wide as the chosen sheet (A4 or US
 * Letter); its padding is the page margins (16mm sides and 14mm top/bottom
 * unless changed), which print repeats on every page (box-decoration-clone).
 *
 * The text size option scales the content with CSS `zoom` on an inner
 * wrapper, so Tailwind's text sizes stay as designed and the margins and
 * sheet are unaffected; the text still fills the full width.
 *
 * Style options reach the templates as CSS variables on the paper: `--accent`
 * (unset keeps each template's own colours), `--space` (scales the gaps) and
 * the font stack.
 *
 * On screen the text flows in one column over `pages` separate sheets:
 * the preview works out the page breaks (see usePagination) and pushes blocks
 * down past each gap. `zoom` scales it on screen; print always uses 1, draws
 * no sheets and ignores the pushes.
 */
export function ResumeDocument({
  resume,
  zoom = 1,
  pages = 1,
  ref,
}: {
  resume: ResumeData;
  zoom?: number;
  pages?: number;
  ref?: Ref<HTMLElement>;
}) {
  const { personalInfo, sections } = resume;
  const look = LOOKS[resume.template] ?? LOOKS.classic;
  const visible = sections.filter((s) => !s.hidden && hasContent(s));
  const isEmpty = !personalInfo.name.trim() && visible.length === 0;
  const paper = paperOf(resume.style);
  const accent = accentOf(resume.style).hex;
  const font = fontOf(resume.style).stack;
  const margins = marginsOf(resume.style);
  const textScale = textSizeOf(resume.style).scale;
  const { pageHeight, gap } = pageGeometry(paper.heightMm, margins.yMm);
  const vars: Record<string, string | number> = {
    "--paper-w": `${paper.widthMm}mm`,
    "--margin-x": `${margins.xMm}mm`,
    "--margin-y": `${margins.yMm}mm`,
    // globals.css divides the preview's page-break pushes by it (they are
    // measured in paper pixels but applied inside the zoomed content).
    "--text-scale": textScale,
    "--paper-h": `${pages * pageHeight + (pages - 1) * gap}px`,
    "--space": spacingOf(resume.style).scale,
    "--gap-header": `${look.gaps.header}rem`,
    "--gap-section": `${look.gaps.section}rem`,
    "--gap-block": `${look.gaps.block}rem`,
    "--gap-heading": `${look.gaps.heading}rem`,
    ...(accent && {
      "--accent": accent,
      "--accent-tint": `color-mix(in srgb, ${accent} 20%, white)`,
    }),
  };

  return (
    <article
      ref={ref}
      data-resume-paper
      data-paper={paper.id}
      style={{ zoom, ...(font && { fontFamily: font }), ...(vars as CSSProperties) }}
      className="relative isolate min-h-(--paper-h) w-(--paper-w) shrink-0 px-(--margin-x) py-(--margin-y) text-[#333] print:min-h-0 print:w-full print:bg-white print:box-decoration-clone"
    >
      {/* globals.css sets A4; a later @page rule wins. */}
      {paper.id !== "a4" && <style>{`@page { size: ${paper.css}; margin: 0; }`}</style>}
      <div data-sheets aria-hidden className="absolute inset-0 -z-10 print:hidden">
        {Array.from({ length: pages }, (_, i) => (
          <div
            key={i}
            className="shadow-paper absolute inset-x-0 bg-white"
            style={{ top: i * (pageHeight + gap), height: pageHeight }}
          />
        ))}
      </div>
      <div style={textScale !== 1 ? { zoom: textScale } : undefined}>
        <Header info={personalInfo} look={look} />
        {visible.map((section) => (
          <ResumeSectionBlock key={section.id} section={section} look={look} />
        ))}
        {isEmpty && (
          <p className="py-16 text-center text-sm text-[#aaa] print:hidden">
            Start filling in the editor to see your resume here.
          </p>
        )}
      </div>
    </article>
  );
}

function hasContent(section: ResumeSection): boolean {
  if (section.type === "summary") return section.content.trim() !== "";
  return section.items.some((item) => !isItemEmpty(item));
}

/**
 * How each template styles the shared structure. Templates change only
 * classes and a few layout switches, never the unbreakable blocks
 * (`data-keep` + `break-inside-avoid`) that pagination and print rely on.
 * Colours are fixed hex values so print output is stable.
 */
interface Look {
  header: {
    root: string;
    name: string;
    title: string;
    contacts: string;
    /** An icon before each contact. */
    icons: boolean;
  };
  /**
   * Vertical gaps in rem, multiplied by the spacing option: below the header,
   * below each section, between entries, and below a heading.
   */
  gaps: { header: number; section: number; block: number; heading: number };
  heading: string;
  summary: string;
  entry: {
    /**
     * Denser rows: title and subtitle on one line ("Engineer · Acme"), and
     * the location beside the dates.
     */
    inline: boolean;
    title: string;
    subtitle: string;
    /** Dates and locations. */
    aside: string;
    url: string;
    description: string;
  };
  skills: { root: string; category: string; list: string };
  languages: { root: string; name: string; level: string };
}

const MODERN_ACCENT = "text-[color:var(--accent,#1f4e79)]";

const LOOKS: Record<TemplateId, Look> = {
  classic: {
    header: {
      root: "text-center",
      name: "mb-1 text-3xl font-bold tracking-wide text-[color:var(--accent,#111)]",
      title: "mb-3 text-base font-medium tracking-wide text-[#555]",
      contacts: "justify-center gap-x-4 gap-y-1 text-xs text-[#444]",
      icons: true,
    },
    gaps: { header: 1.5, section: 1.25, block: 1, heading: 0.5 },
    heading:
      "border-b border-[#bbb] pb-1 text-xs font-bold tracking-[0.12em] text-[color:var(--accent,#333)] uppercase",
    summary: "text-sm leading-relaxed",
    entry: {
      inline: false,
      title: "text-sm font-bold text-[#111]",
      subtitle: "text-sm font-medium text-[#444]",
      aside: "text-xs text-[#666]",
      url: "text-xs text-[#555]",
      description: "mt-1.5 text-xs leading-relaxed text-[#444]",
    },
    skills: {
      root: "space-y-1.5",
      category: "w-28 font-semibold text-[#111]",
      list: "leading-relaxed",
    },
    languages: { root: "leading-relaxed", name: "font-semibold text-[#111]", level: "text-[#555]" },
  },
  compact: {
    header: {
      root: "",
      name: "text-2xl font-bold text-[color:var(--accent,#111)]",
      title: "mb-1 text-sm font-medium text-[#555]",
      // No separators: a "·" would start the second line when contacts wrap.
      contacts: "gap-x-3.5 gap-y-0.5 text-xs text-[#444]",
      icons: false,
    },
    gaps: { header: 1, section: 0.875, block: 0.5, heading: 0.375 },
    heading:
      "border-b border-[#ccc] pb-0.5 text-xs font-bold tracking-wider text-[color:var(--accent,#222)] uppercase",
    summary: "text-xs leading-normal",
    entry: {
      inline: true,
      title: "text-xs font-bold text-[#111]",
      subtitle: "font-normal text-[#444]",
      aside: "text-xs text-[#666]",
      url: "text-xs text-[#555]",
      description: "mt-0.5 text-xs leading-snug text-[#444]",
    },
    skills: {
      root: "space-y-0.5",
      category: "w-24 font-semibold text-[#111]",
      list: "leading-snug",
    },
    languages: { root: "leading-snug", name: "font-semibold text-[#111]", level: "text-[#555]" },
  },
  modern: {
    header: {
      root: "border-b-2 border-[color:var(--accent,#1f4e79)] pb-4",
      name: `text-4xl font-bold tracking-tight ${MODERN_ACCENT}`,
      title: "mt-1 mb-3 text-base text-[#444]",
      // Written out in full: Tailwind only generates classes it finds as literal text.
      contacts: "gap-x-4 gap-y-1 text-xs text-[#444] [&_svg]:text-[color:var(--accent,#1f4e79)]",
      icons: true,
    },
    gaps: { header: 1.5, section: 1.25, block: 0.875, heading: 0.5 },
    heading: `border-b border-[color:var(--accent-tint,#d3dde8)] pb-1 text-base font-semibold ${MODERN_ACCENT}`,
    summary: "text-sm leading-relaxed",
    entry: {
      inline: false,
      title: "text-sm font-bold text-[#111]",
      subtitle: `text-sm font-medium ${MODERN_ACCENT}`,
      aside: "text-xs text-[#666]",
      url: "text-xs text-[#555]",
      description: "mt-1.5 text-xs leading-relaxed text-[#444]",
    },
    skills: {
      root: "space-y-1.5",
      category: `w-28 font-semibold ${MODERN_ACCENT}`,
      list: "leading-relaxed",
    },
    languages: {
      root: "leading-relaxed",
      name: `font-semibold ${MODERN_ACCENT}`,
      level: "text-[#555]",
    },
  },
};

function Header({ info, look }: { info: PersonalInfo; look: Look }) {
  const contacts: { key: string; icon: ReactNode; label: string; href?: string }[] = [
    { key: "email", icon: <Mail />, label: info.email, href: `mailto:${info.email}` },
    { key: "phone", icon: <Phone />, label: info.phone, href: toTelHref(info.phone) },
    { key: "location", icon: <MapPin />, label: info.location },
    { key: "website", icon: <Globe />, label: info.website, href: toHref(info.website) },
    { key: "linkedin", icon: <LinkedinIcon />, label: info.linkedin, href: toHref(info.linkedin) },
    { key: "github", icon: <GithubIcon />, label: info.github, href: toHref(info.github) },
  ].filter((c) => c.label.trim());

  if (!info.name.trim() && !info.title.trim() && contacts.length === 0) return null;
  const { header } = look;

  return (
    <header className={cn("mb-[calc(var(--gap-header)*var(--space))]", header.root)}>
      {info.name && <h1 className={header.name}>{info.name}</h1>}
      {info.title && <p className={header.title}>{info.title}</p>}
      {contacts.length > 0 && (
        <ul className={cn("m-0 flex list-none flex-wrap items-center p-0", header.contacts)}>
          {contacts.map((c) => (
            <li key={c.key} className="flex items-center gap-1 [&_svg]:size-3 [&_svg]:shrink-0">
              {header.icons && c.icon}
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
 *
 * Unbreakable blocks carry `data-keep`; the preview pushes them down to the
 * next sheet on screen (see usePagination).
 */
function ResumeSectionBlock({ section, look }: { section: ResumeSection; look: Look }) {
  const [first, ...rest] = sectionBlocks(section, look);
  if (!first) return null;
  return (
    <section className="mb-[calc(var(--gap-section)*var(--space))] last:mb-0">
      <div data-keep className="break-inside-avoid">
        <SectionHeading className={look.heading}>{section.title}</SectionHeading>
        {first}
      </div>
      {rest.map((block, i) => (
        <div
          key={i}
          data-keep
          className="mt-[calc(var(--gap-block)*var(--space))] break-inside-avoid"
        >
          {block}
        </div>
      ))}
    </section>
  );
}

function sectionBlocks(section: ResumeSection, look: Look): ReactNode[] {
  if (section.type === "summary") {
    return [<RichText key="text" text={section.content} className={look.summary} />];
  }
  return listSectionBlocks(section, look);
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

function listSectionBlocks(section: ListSection, look: Look): ReactNode[] {
  switch (section.type) {
    // Skills and languages are short, so each section is a single block.
    case "skills":
      return [
        <div key="skills" className={look.skills.root}>
          {section.items
            .filter((i) => i.skills.trim())
            .map((i) => (
              <div key={i.id} className="flex gap-2 text-xs">
                {i.category && (
                  <span className={cn("shrink-0", look.skills.category)}>{i.category}:</span>
                )}
                <span className={look.skills.list}>{i.skills}</span>
              </div>
            ))}
        </div>,
      ];
    case "languages":
      return [
        <p key="languages" className={cn("m-0 text-xs", look.languages.root)}>
          {section.items
            .filter((i) => i.language.trim())
            .map((i, index) => (
              <span key={i.id}>
                {index > 0 && <span className="text-[#999]"> · </span>}
                <span className={look.languages.name}>{i.language}</span>
                {i.proficiency && <span className={look.languages.level}> ({i.proficiency})</span>}
              </span>
            ))}
        </p>,
      ];
    default:
      return toEntries(section)
        .filter((entry) => [entry.title, entry.subtitle, entry.description].some((v) => v.trim()))
        .map((entry) => <EntryBlock key={entry.id} entry={entry} look={look.entry} />);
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

/**
 * Title, subtitle, dates, location, link and description. Every row is a
 * `p` or a `.flex` row, which pagination uses to split an entry taller than
 * a page.
 */
function EntryBlock({ entry, look }: { entry: Entry; look: Look["entry"] }) {
  const url = entry.url && <ResumeLink href={toHref(entry.url)}>{entry.url}</ResumeLink>;
  const aside = (text: string) => text && <p className={cn("m-0 shrink-0", look.aside)}>{text}</p>;

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <p className={cn("m-0", look.title)}>
          {entry.title}
          {look.inline && entry.subtitle && (
            <span className={look.subtitle}>
              {entry.title && " · "}
              {entry.subtitle}
            </span>
          )}
        </p>
        {aside(look.inline ? [entry.date, entry.location].filter(Boolean).join(" · ") : entry.date)}
      </div>
      {look.inline
        ? url && <p className={cn("m-0", look.url)}>{url}</p>
        : (entry.subtitle || entry.location) && (
            <div className="flex items-start justify-between gap-4">
              <p className={cn("m-0", look.subtitle)}>{entry.subtitle}</p>
              {aside(entry.location)}
            </div>
          )}
      {!look.inline && url && <p className={cn("m-0", look.url)}>{url}</p>}
      {entry.description.trim() && (
        <RichText text={entry.description} className={look.description} />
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
function SectionHeading({ children, className }: { children: ReactNode; className: string }) {
  return (
    <h2 className={cn("m-0 mb-[calc(var(--gap-heading)*var(--space))]", className)}>{children}</h2>
  );
}
