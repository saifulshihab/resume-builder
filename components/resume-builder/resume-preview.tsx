"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useResume } from "@/context/resume-context";
import { formatDateRange, parseDescription, toHref, toTelHref } from "@/lib/resume-format";
import { Download, Globe, GithubIcon, LinkedinIcon, Mail, MapPin, Phone } from "lucide-react";

export function ResumePreview() {
  const { resume } = useResume();
  const { personalInfo, summary, experience, education, skills } = resume;

  const visibleExperience = experience.filter((exp) => exp.company || exp.position);
  const visibleEducation = education.filter((edu) => edu.school);
  const visibleSkills = skills.filter((sg) => sg.items);

  const contacts: { key: string; icon: ReactNode; label: string; href?: string }[] = [
    {
      key: "email",
      icon: <Mail />,
      label: personalInfo.email,
      href: `mailto:${personalInfo.email}`,
    },
    {
      key: "phone",
      icon: <Phone />,
      label: personalInfo.phone,
      href: toTelHref(personalInfo.phone),
    },
    { key: "location", icon: <MapPin />, label: personalInfo.location },
    {
      key: "website",
      icon: <Globe />,
      label: personalInfo.website,
      href: toHref(personalInfo.website),
    },
    {
      key: "linkedin",
      icon: <LinkedinIcon />,
      label: personalInfo.linkedin,
      href: toHref(personalInfo.linkedin),
    },
    {
      key: "github",
      icon: <GithubIcon />,
      label: personalInfo.github,
      href: toHref(personalInfo.github),
    },
  ].filter((c) => c.label.trim());

  const isEmpty =
    !personalInfo.name &&
    !summary &&
    visibleExperience.length === 0 &&
    visibleEducation.length === 0 &&
    visibleSkills.length === 0;

  function handleDownload() {
    // Browsers use the document title as the default PDF file name.
    const previousTitle = document.title;
    const name = personalInfo.name.trim();
    document.title = name ? `${name} - Resume` : "Resume";
    window.addEventListener("afterprint", () => (document.title = previousTitle), { once: true });
    window.print();
  }

  return (
    <div className="bg-muted/30 flex h-full flex-col print:block print:h-auto print:bg-white">
      <div className="flex items-center justify-between gap-4 border-b px-4 py-3 sm:px-6 sm:py-4 print:hidden">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Preview</h2>
          <p className="text-muted-foreground hidden text-sm sm:block">
            Updates in real-time as you type
          </p>
        </div>
        <Button
          onClick={handleDownload}
          size="sm"
          variant="outline"
          title='Opens the print dialog. Choose "Save as PDF" as the destination.'
        >
          <Download />
          Download PDF
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto print:overflow-visible">
        <div className="flex justify-center px-3 py-6 sm:px-6 sm:py-8 print:block print:p-0">
          {/*
            Resume paper: A4 width on screen. In print, @page has no margin (so
            browsers can't add date/URL headers and footers); the margins are
            this padding instead, and box-decoration-clone repeats it on every
            page.
          */}
          <article className="w-full max-w-[210mm] rounded-sm bg-white p-6 text-[#333] shadow-lg sm:px-[16mm] sm:py-[14mm] print:max-w-none print:rounded-none print:box-decoration-clone print:px-[16mm] print:py-[14mm] print:shadow-none">
            <header className="mb-6 text-center">
              {personalInfo.name && (
                <h1 className="mb-1 text-3xl font-bold tracking-wide text-[#111]">
                  {personalInfo.name}
                </h1>
              )}
              {personalInfo.title && (
                <p className="mb-3 text-base font-medium tracking-wide text-[#555]">
                  {personalInfo.title}
                </p>
              )}
              {contacts.length > 0 && (
                <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#444]">
                  {contacts.map((c) => (
                    <li
                      key={c.key}
                      className="flex items-center gap-1 [&_svg]:size-3 [&_svg]:shrink-0"
                    >
                      {c.icon}
                      {c.href ? (
                        <a
                          href={c.href}
                          className="hover:underline"
                          {...(c.href.startsWith("https://") && {
                            target: "_blank",
                            rel: "noreferrer",
                          })}
                        >
                          {c.label}
                        </a>
                      ) : (
                        c.label
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </header>

            {personalInfo.name && <div className="mb-5 border-t-2 border-[#1a1a1a]" />}

            {summary.trim() && (
              <section className="mb-5">
                <SectionHeading>Professional Summary</SectionHeading>
                <RichText text={summary} className="text-sm leading-relaxed" />
              </section>
            )}

            {visibleExperience.length > 0 && (
              <section className="mb-5">
                <SectionHeading>Experience</SectionHeading>
                <div className="space-y-4">
                  {visibleExperience.map((exp) => (
                    <div key={exp.id} className="break-inside-avoid">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-bold text-[#111]">{exp.position}</p>
                          <p className="text-sm font-medium text-[#444]">{exp.company}</p>
                        </div>
                        <p className="shrink-0 text-xs text-[#666]">
                          {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                        </p>
                      </div>
                      {exp.description.trim() && (
                        <RichText
                          text={exp.description}
                          className="mt-1.5 text-xs leading-relaxed text-[#444]"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {visibleEducation.length > 0 && (
              <section className="mb-5">
                <SectionHeading>Education</SectionHeading>
                <div className="space-y-3">
                  {visibleEducation.map((edu) => (
                    <div
                      key={edu.id}
                      className="flex break-inside-avoid items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#111]">{edu.school}</p>
                        <p className="text-xs text-[#444]">
                          {[edu.degree, edu.field].filter(Boolean).join(" in ")}
                          {edu.gpa && <span className="text-[#666]"> &middot; GPA: {edu.gpa}</span>}
                        </p>
                      </div>
                      <p className="shrink-0 text-xs text-[#666]">
                        {formatDateRange(edu.startDate, edu.endDate)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {visibleSkills.length > 0 && (
              <section className="break-inside-avoid">
                <SectionHeading>Skills</SectionHeading>
                <div className="space-y-1.5">
                  {visibleSkills.map((sg) => (
                    <div key={sg.id} className="flex gap-2 text-xs">
                      {sg.category && (
                        <span className="w-28 shrink-0 font-semibold text-[#111]">
                          {sg.category}:
                        </span>
                      )}
                      <span className="leading-relaxed">{sg.items}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {isEmpty && (
              <div className="py-16 text-center text-[#aaa] print:hidden">
                <p className="text-sm">Start filling in the editor to see your resume here.</p>
              </div>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}

/** Renders line breaks as paragraphs and "-"/"*"/"•" lines as bullet lists. */
function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className}>
      {parseDescription(text).map((block, i) =>
        block.type === "list" ? (
          <ul key={i} className="list-disc space-y-0.5 pl-4 [&:not(:first-child)]:mt-1">
            {block.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        ) : (
          <p key={i} className="[&:not(:first-child)]:mt-1">
            {block.text}
          </p>
        )
      )}
    </div>
  );
}

function SectionHeading({ children }: { children: ReactNode }) {
  // break-after keeps a heading from being stranded at the bottom of a page.
  return (
    <div className="mb-2 break-after-avoid">
      <h2 className="mb-1 text-xs font-bold tracking-[0.12em] text-[#333] uppercase">{children}</h2>
      <div className="border-t border-[#bbb]" />
    </div>
  );
}
