"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EducationSection } from "./sections/education_section";
import { ExperienceSection } from "./sections/experience_section";
import { PersonalInfoSection } from "./sections/personal_info_section";
import { SkillsSection } from "./sections/skills_section";
import { SummarySection } from "./sections/summary_section";

const TABS = [
  { value: "personal", label: "Personal", component: <PersonalInfoSection /> },
  { value: "summary", label: "Summary", component: <SummarySection /> },
  { value: "experience", label: "Experience", component: <ExperienceSection /> },
  { value: "education", label: "Education", component: <EducationSection /> },
  { value: "skills", label: "Skills", component: <SkillsSection /> },
];

export function ResumeEditor() {
  return (
    <div className="flex h-full flex-col border-r">
      <div className="border-b px-6 py-4">
        <h1 className="text-lg font-semibold tracking-tight">Resume Builder</h1>
        <p className="text-muted-foreground text-sm">
          Edit your resume on the left, preview updates instantly on the right.
        </p>
      </div>
      <Tabs defaultValue="personal" className="flex min-h-0 flex-1 flex-col">
        <div className="border-b px-4 pt-2">
          <TabsList className="h-9 w-full">
            {TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="flex-1 text-xs">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-0 min-h-0 flex-1">
            <ScrollArea className="h-full">
              <div className="p-6">{tab.component}</div>
            </ScrollArea>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
