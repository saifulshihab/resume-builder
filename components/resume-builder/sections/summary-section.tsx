"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useResume } from "@/context/resume-context";

export function SummarySection() {
  const { resume, dispatch } = useResume();

  return (
    <div className="space-y-1.5">
      <Label htmlFor="summary">Professional Summary</Label>
      <Textarea
        id="summary"
        value={resume.summary}
        onChange={(e) => dispatch({ type: "UPDATE_SUMMARY", payload: e.target.value })}
        placeholder="Write a brief summary of your professional background and key achievements..."
        className="min-h-[140px] resize-y"
        aria-describedby="summary-hint"
      />
      <p id="summary-hint" className="text-muted-foreground text-xs">
        Aim for 2–4 sentences highlighting your experience and value. Line breaks are kept.
      </p>
    </div>
  );
}
