"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useResume } from "@/context/resume_context";
import type { Education } from "@/types/resume";
import { PlusCircle, Trash2 } from "lucide-react";

export function EducationSection() {
  const { resume, dispatch } = useResume();

  const handleChange =
    (id: string, field: keyof Education) => (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch({
        type: "UPDATE_EDUCATION",
        payload: { id, data: { [field]: e.target.value } },
      });
    };

  return (
    <div className="space-y-6">
      {resume.education.map((edu, index) => (
        <div key={edu.id} className="space-y-4">
          {index > 0 && <Separator />}
          <div className="flex items-center justify-between">
            <h4 className="text-foreground text-sm font-medium">
              {edu.school || `Education ${index + 1}`}
            </h4>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive h-8 w-8"
              onClick={() => dispatch({ type: "REMOVE_EDUCATION", payload: edu.id })}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label>School / University</Label>
              <Input
                value={edu.school}
                onChange={handleChange(edu.id, "school")}
                placeholder="University of..."
              />
            </div>
            <div className="space-y-1.5">
              <Label>Degree</Label>
              <Input
                value={edu.degree}
                onChange={handleChange(edu.id, "degree")}
                placeholder="Bachelor of Science"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Field of Study</Label>
              <Input
                value={edu.field}
                onChange={handleChange(edu.id, "field")}
                placeholder="Computer Science"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Start Date</Label>
              <Input
                type="month"
                value={edu.startDate}
                onChange={handleChange(edu.id, "startDate")}
              />
            </div>
            <div className="space-y-1.5">
              <Label>End Date</Label>
              <Input type="month" value={edu.endDate} onChange={handleChange(edu.id, "endDate")} />
            </div>
            <div className="space-y-1.5">
              <Label>GPA (optional)</Label>
              <Input value={edu.gpa} onChange={handleChange(edu.id, "gpa")} placeholder="3.8" />
            </div>
          </div>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="w-full"
        onClick={() => dispatch({ type: "ADD_EDUCATION" })}
      >
        <PlusCircle className="mr-2 h-4 w-4" />
        Add Education
      </Button>
    </div>
  );
}
