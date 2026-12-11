"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useResume } from "@/context/resume-context";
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
      {resume.education.map((edu, index) => {
        const fieldId = (field: string) => `education-${edu.id}-${field}`;
        const heading = edu.school || `Education ${index + 1}`;
        return (
          <div key={edu.id} className="space-y-4">
            {index > 0 && <Separator />}
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-foreground truncate text-sm font-medium">{heading}</h4>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${heading}`}
                className="text-muted-foreground hover:text-destructive h-8 w-8 shrink-0"
                onClick={() => dispatch({ type: "REMOVE_EDUCATION", payload: edu.id })}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor={fieldId("school")}>School / University</Label>
                <Input
                  id={fieldId("school")}
                  value={edu.school}
                  onChange={handleChange(edu.id, "school")}
                  placeholder="University of..."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={fieldId("degree")}>Degree</Label>
                <Input
                  id={fieldId("degree")}
                  value={edu.degree}
                  onChange={handleChange(edu.id, "degree")}
                  placeholder="Bachelor of Science"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={fieldId("field")}>Field of Study</Label>
                <Input
                  id={fieldId("field")}
                  value={edu.field}
                  onChange={handleChange(edu.id, "field")}
                  placeholder="Computer Science"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={fieldId("start")}>Start Date</Label>
                <Input
                  id={fieldId("start")}
                  type="month"
                  value={edu.startDate}
                  onChange={handleChange(edu.id, "startDate")}
                  placeholder="YYYY-MM"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={fieldId("end")}>End Date</Label>
                <Input
                  id={fieldId("end")}
                  type="month"
                  value={edu.endDate}
                  onChange={handleChange(edu.id, "endDate")}
                  placeholder="YYYY-MM"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={fieldId("gpa")}>GPA (optional)</Label>
                <Input
                  id={fieldId("gpa")}
                  value={edu.gpa}
                  onChange={handleChange(edu.id, "gpa")}
                  placeholder="3.8"
                />
              </div>
            </div>
          </div>
        );
      })}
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
