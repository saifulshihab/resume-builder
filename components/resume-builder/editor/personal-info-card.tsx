"use client";

import { UserRound } from "lucide-react";
import { Field, Input } from "@/components/ui/field";
import { useResume } from "@/context/resume-context";
import { cn } from "@/lib/utils";
import type { PersonalInfo } from "@/types/resume";
import { EditorCard } from "./editor-card";

const FIELDS: {
  key: keyof PersonalInfo;
  label: string;
  placeholder: string;
  full?: boolean;
  type?: string;
}[] = [
  { key: "name", label: "Full name", placeholder: "Alex Johnson", full: true },
  {
    key: "title",
    label: "Professional title",
    placeholder: "Senior Software Engineer",
    full: true,
  },
  { key: "email", label: "Email", placeholder: "you@email.com", type: "email" },
  { key: "phone", label: "Phone", placeholder: "+1 (555) 000-0000", type: "tel" },
  { key: "location", label: "Location", placeholder: "City, Country" },
  { key: "website", label: "Website", placeholder: "yoursite.com" },
  { key: "linkedin", label: "LinkedIn", placeholder: "linkedin.com/in/you" },
  { key: "github", label: "GitHub", placeholder: "github.com/you" },
];

/** Name and contact details: always first on the resume, so not sortable. */
export function PersonalInfoCard({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { resume, dispatch } = useResume();
  const { personalInfo } = resume;

  return (
    <EditorCard
      open={open}
      onOpenChange={onOpenChange}
      icon={<UserRound />}
      title="Personal details"
      meta={personalInfo.name || "Name, title and contact details"}
    >
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <Field key={f.key} label={f.label} className={cn(f.full && "sm:col-span-2")}>
            <Input
              type={f.type ?? "text"}
              value={personalInfo[f.key]}
              onChange={(e) =>
                dispatch({ type: "UPDATE_PERSONAL_INFO", payload: { [f.key]: e.target.value } })
              }
              placeholder={f.placeholder}
            />
          </Field>
        ))}
      </div>
    </EditorCard>
  );
}
