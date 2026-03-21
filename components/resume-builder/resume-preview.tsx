"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { useResume } from "@/context/resume-context";
import { Button } from "@/components/ui/button";
import { Download, Globe, GithubIcon, LinkedinIcon, Mail, MapPin, Phone } from "lucide-react";

function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month] = dateStr.split("-");
  const date = new Date(Number(year), Number(month) - 1);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function ResumePreview() {
  const { resume } = useResume();
  const { personalInfo, summary, experience, education, skills } = resume;

  const hasContact =
    personalInfo.email ||
    personalInfo.phone ||
    personalInfo.location ||
    personalInfo.website ||
    personalInfo.linkedin ||
    personalInfo.github;

  function handleDownload() {
    window.print();
  }

  return (
    <div className="bg-muted/30 flex h-full flex-col">
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Preview</h2>
          <p className="text-muted-foreground text-sm">Updates in real-time as you type</p>
        </div>
        <Button onClick={handleDownload} size="sm" variant="outline">
          <Download />
          Download PDF
        </Button>
      </div>
      <ScrollArea className="flex-1">
        <div className="flex justify-center px-6 py-8">
          {/* Resume Paper */}
          <div
            id="resume-paper"
            className="w-full max-w-[680px] rounded-sm bg-white p-10 shadow-lg"
          >
            {/* Header */}
            <div className="mb-6 text-center">
              {personalInfo.name && (
                <h1 className="mb-1 text-3xl font-bold tracking-wide" style={{ color: "#111" }}>
                  {personalInfo.name}
                </h1>
              )}
              {personalInfo.title && (
                <p className="mb-3 text-base font-medium tracking-wide" style={{ color: "#555" }}>
                  {personalInfo.title}
                </p>
              )}
              {hasContact && (
                <div
                  className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs"
                  style={{ color: "#444" }}
                >
                  {personalInfo.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {personalInfo.email}
                    </span>
                  )}
                  {personalInfo.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {personalInfo.phone}
                    </span>
                  )}
                  {personalInfo.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {personalInfo.location}
                    </span>
                  )}
                  {personalInfo.website && (
                    <span className="flex items-center gap-1">
                      <Globe className="h-3 w-3" />
                      {personalInfo.website}
                    </span>
                  )}
                  {personalInfo.linkedin && (
                    <span className="flex items-center gap-1">
                      <LinkedinIcon className="h-3 w-3" />
                      {personalInfo.linkedin}
                    </span>
                  )}
                  {personalInfo.github && (
                    <span className="flex items-center gap-1">
                      <GithubIcon className="h-3 w-3" />
                      {personalInfo.github}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Divider */}
            {personalInfo.name && (
              <div className="mb-5 border-t-2" style={{ borderColor: "#1a1a1a" }} />
            )}

            {/* Summary */}
            {summary && (
              <section className="mb-5">
                <SectionHeading>Professional Summary</SectionHeading>
                <p className="text-sm leading-relaxed" style={{ color: "#333" }}>
                  {summary}
                </p>
              </section>
            )}

            {/* Experience */}
            {experience.length > 0 && experience.some((e) => e.company || e.position) && (
              <section className="mb-5">
                <SectionHeading>Experience</SectionHeading>
                <div className="space-y-4">
                  {experience
                    .filter((exp) => exp.company || exp.position)
                    .map((exp) => (
                      <div key={exp.id}>
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-sm font-bold" style={{ color: "#111" }}>
                              {exp.position}
                            </p>
                            <p className="text-sm font-medium" style={{ color: "#444" }}>
                              {exp.company}
                            </p>
                          </div>
                          <p className="shrink-0 text-xs" style={{ color: "#666" }}>
                            {formatDate(exp.startDate)}
                            {exp.startDate && (exp.endDate || exp.current) && " – "}
                            {exp.current ? "Present" : formatDate(exp.endDate)}
                          </p>
                        </div>
                        {exp.description && (
                          <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "#444" }}>
                            {exp.description}
                          </p>
                        )}
                      </div>
                    ))}
                </div>
              </section>
            )}

            {/* Education */}
            {education.length > 0 && education.some((e) => e.school) && (
              <section className="mb-5">
                <SectionHeading>Education</SectionHeading>
                <div className="space-y-3">
                  {education
                    .filter((edu) => edu.school)
                    .map((edu) => (
                      <div key={edu.id} className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-bold" style={{ color: "#111" }}>
                            {edu.school}
                          </p>
                          <p className="text-xs" style={{ color: "#444" }}>
                            {[edu.degree, edu.field].filter(Boolean).join(" in ")}
                            {edu.gpa && (
                              <span style={{ color: "#666" }}> &middot; GPA: {edu.gpa}</span>
                            )}
                          </p>
                        </div>
                        <p className="shrink-0 text-xs" style={{ color: "#666" }}>
                          {formatDate(edu.startDate)}
                          {edu.startDate && edu.endDate && " – "}
                          {formatDate(edu.endDate)}
                        </p>
                      </div>
                    ))}
                </div>
              </section>
            )}

            {/* Skills */}
            {skills.length > 0 && skills.some((s) => s.items) && (
              <section>
                <SectionHeading>Skills</SectionHeading>
                <div className="space-y-1.5">
                  {skills
                    .filter((sg) => sg.items)
                    .map((sg) => (
                      <div key={sg.id} className="flex gap-2 text-xs" style={{ color: "#333" }}>
                        {sg.category && (
                          <span className="w-24 shrink-0 font-semibold" style={{ color: "#111" }}>
                            {sg.category}:
                          </span>
                        )}
                        <span className="leading-relaxed">{sg.items}</span>
                      </div>
                    ))}
                </div>
              </section>
            )}

            {/* Empty State */}
            {!personalInfo.name &&
              !summary &&
              experience.every((e) => !e.company && !e.position) &&
              education.every((e) => !e.school) &&
              skills.every((s) => !s.items) && (
                <div className="py-16 text-center" style={{ color: "#aaa" }}>
                  <p className="text-sm">Start filling in the editor to see your resume here.</p>
                </div>
              )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2">
      <h2
        className="mb-1 text-xs font-bold tracking-widest uppercase"
        style={{ color: "#333", letterSpacing: "0.12em" }}
      >
        {children}
      </h2>
      <div className="border-t" style={{ borderColor: "#bbb" }} />
    </div>
  );
}
