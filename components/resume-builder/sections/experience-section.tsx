"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useResume } from "@/context/resume-context";
import type { Experience } from "@/types/resume";
import { PlusCircle, Trash2 } from "lucide-react";

export function ExperienceSection() {
  const { resume, dispatch } = useResume();

  const handleChange =
    (id: string, field: keyof Experience) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      dispatch({
        type: "UPDATE_EXPERIENCE",
        payload: { id, data: { [field]: e.target.value } },
      });
    };

  const handleCurrentToggle = (id: string, current: boolean) => {
    dispatch({
      type: "UPDATE_EXPERIENCE",
      // A current role has no end date.
      payload: { id, data: current ? { current, endDate: "" } : { current } },
    });
  };

  return (
    <div className="space-y-6">
      {resume.experience.map((exp, index) => {
        const fieldId = (field: string) => `experience-${exp.id}-${field}`;
        const heading =
          exp.company || exp.position
            ? `${exp.position || "Position"} at ${exp.company || "Company"}`
            : `Experience ${index + 1}`;
        return (
          <div key={exp.id} className="space-y-4">
            {index > 0 && <Separator />}
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-foreground truncate text-sm font-medium">{heading}</h4>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${heading}`}
                className="text-muted-foreground hover:text-destructive h-8 w-8 shrink-0"
                onClick={() => dispatch({ type: "REMOVE_EXPERIENCE", payload: exp.id })}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={fieldId("company")}>Company</Label>
                <Input
                  id={fieldId("company")}
                  value={exp.company}
                  onChange={handleChange(exp.id, "company")}
                  placeholder="Company name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={fieldId("position")}>Position</Label>
                <Input
                  id={fieldId("position")}
                  value={exp.position}
                  onChange={handleChange(exp.id, "position")}
                  placeholder="Job title"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={fieldId("start")}>Start Date</Label>
                <Input
                  id={fieldId("start")}
                  type="month"
                  value={exp.startDate}
                  onChange={handleChange(exp.id, "startDate")}
                  placeholder="YYYY-MM"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={fieldId("end")}>End Date</Label>
                <Input
                  id={fieldId("end")}
                  type="month"
                  value={exp.endDate}
                  onChange={handleChange(exp.id, "endDate")}
                  disabled={exp.current}
                  placeholder={exp.current ? "Present" : "YYYY-MM"}
                />
                <label className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={exp.current}
                    onChange={(e) => handleCurrentToggle(exp.id, e.target.checked)}
                    className="accent-primary h-3.5 w-3.5"
                  />
                  <span className="text-muted-foreground text-xs">Currently working here</span>
                </label>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor={fieldId("description")}>Description</Label>
                <Textarea
                  id={fieldId("description")}
                  value={exp.description}
                  onChange={handleChange(exp.id, "description")}
                  placeholder={"- Led a team of 5 engineers\n- Cut API latency by 40%"}
                  className="min-h-[120px] resize-y"
                />
                <p className="text-muted-foreground text-xs">
                  Start a line with &ldquo;-&rdquo; to make it a bullet point.
                </p>
              </div>
            </div>
          </div>
        );
      })}
      <Button
        variant="outline"
        size="sm"
        className="w-full"
        onClick={() => dispatch({ type: "ADD_EXPERIENCE" })}
      >
        <PlusCircle className="mr-2 h-4 w-4" />
        Add Experience
      </Button>
    </div>
  );
}
