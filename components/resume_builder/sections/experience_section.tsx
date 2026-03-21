"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useResume } from "@/context/resume_context";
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
      payload: { id, data: { current, endDate: current ? "" : "" } },
    });
  };

  return (
    <div className="space-y-6">
      {resume.experience.map((exp, index) => (
        <div key={exp.id} className="space-y-4">
          {index > 0 && <Separator />}
          <div className="flex items-center justify-between">
            <h4 className="text-foreground text-sm font-medium">
              {exp.company || exp.position
                ? `${exp.position || "Position"} at ${exp.company || "Company"}`
                : `Experience ${index + 1}`}
            </h4>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive h-8 w-8"
              onClick={() => dispatch({ type: "REMOVE_EXPERIENCE", payload: exp.id })}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Company</Label>
              <Input
                value={exp.company}
                onChange={handleChange(exp.id, "company")}
                placeholder="Company name"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Position</Label>
              <Input
                value={exp.position}
                onChange={handleChange(exp.id, "position")}
                placeholder="Job title"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Start Date</Label>
              <Input
                type="month"
                value={exp.startDate}
                onChange={handleChange(exp.id, "startDate")}
              />
            </div>
            <div className="space-y-1.5">
              <Label>End Date</Label>
              <Input
                type="month"
                value={exp.endDate}
                onChange={handleChange(exp.id, "endDate")}
                disabled={exp.current}
                placeholder={exp.current ? "Present" : ""}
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
            <div className="col-span-2 space-y-1.5">
              <Label>Description</Label>
              <Textarea
                value={exp.description}
                onChange={handleChange(exp.id, "description")}
                placeholder="Describe your responsibilities and achievements..."
                className="min-h-[100px] resize-none"
              />
            </div>
          </div>
        </div>
      ))}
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
