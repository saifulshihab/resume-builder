"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useResume } from "@/context/resume-context";
import { ArrowLeft, Eraser, RotateCcw } from "lucide-react";
import { EducationSection } from "./sections/education-section";
import { ExperienceSection } from "./sections/experience-section";
import { PersonalInfoSection } from "./sections/personal-info-section";
import { SkillsSection } from "./sections/skills-section";
import { SummarySection } from "./sections/summary-section";

const TABS = [
  { value: "personal", label: "Personal", component: <PersonalInfoSection /> },
  { value: "summary", label: "Summary", component: <SummarySection /> },
  { value: "experience", label: "Experience", component: <ExperienceSection /> },
  { value: "education", label: "Education", component: <EducationSection /> },
  { value: "skills", label: "Skills", component: <SkillsSection /> },
];

export function ResumeEditor() {
  const { dispatch } = useResume();

  function handleLoadSample() {
    if (window.confirm("Replace your resume with the sample? Your current content will be lost.")) {
      dispatch({ type: "RESET_TO_SAMPLE" });
    }
  }

  function handleClearAll() {
    if (window.confirm("Clear every field and start from a blank resume?")) {
      dispatch({ type: "CLEAR_ALL" });
    }
  }

  return (
    <div className="flex h-full flex-col md:border-r">
      <div className="border-b px-4 py-3 sm:px-6 sm:py-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs transition-colors"
          >
            <ArrowLeft className="h-3 w-3" />
            Home
          </Link>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="xs" onClick={handleLoadSample}>
              <RotateCcw />
              Load sample
            </Button>
            <Button
              variant="ghost"
              size="xs"
              className="hover:text-destructive"
              onClick={handleClearAll}
            >
              <Eraser />
              Clear all
            </Button>
          </div>
        </div>
        <h1 className="text-lg font-semibold tracking-tight">Resume Builder</h1>
        <p className="text-muted-foreground text-sm">
          Changes preview instantly and are saved in this browser.
        </p>
      </div>
      <Tabs defaultValue="personal" className="flex min-h-0 flex-1 flex-col">
        <div className="border-b px-4 py-2">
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
              <div className="p-4 sm:p-6">{tab.component}</div>
            </ScrollArea>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
