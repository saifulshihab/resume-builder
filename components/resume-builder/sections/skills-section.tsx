"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useResume } from "@/context/resume-context";
import type { SkillGroup } from "@/types/resume";
import { PlusCircle, Trash2 } from "lucide-react";

export function SkillsSection() {
  const { resume, dispatch } = useResume();

  const handleChange =
    (id: string, field: keyof SkillGroup) => (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch({
        type: "UPDATE_SKILL_GROUP",
        payload: { id, data: { [field]: e.target.value } },
      });
    };

  return (
    <div className="space-y-6">
      {resume.skills.map((sg, index) => {
        const fieldId = (field: string) => `skills-${sg.id}-${field}`;
        const heading = sg.category || `Skill Group ${index + 1}`;
        return (
          <div key={sg.id} className="space-y-4">
            {index > 0 && <Separator />}
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-foreground truncate text-sm font-medium">{heading}</h4>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${heading}`}
                className="text-muted-foreground hover:text-destructive h-8 w-8 shrink-0"
                onClick={() => dispatch({ type: "REMOVE_SKILL_GROUP", payload: sg.id })}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor={fieldId("category")}>Category</Label>
                <Input
                  id={fieldId("category")}
                  value={sg.category}
                  onChange={handleChange(sg.id, "category")}
                  placeholder="e.g. Languages, Frameworks, Tools"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={fieldId("items")}>Skills</Label>
                <Input
                  id={fieldId("items")}
                  value={sg.items}
                  onChange={handleChange(sg.id, "items")}
                  placeholder="e.g. TypeScript, React, Node.js"
                  aria-describedby={fieldId("hint")}
                />
                <p id={fieldId("hint")} className="text-muted-foreground text-xs">
                  Separate skills with commas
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
        onClick={() => dispatch({ type: "ADD_SKILL_GROUP" })}
      >
        <PlusCircle className="mr-2 h-4 w-4" />
        Add Skill Group
      </Button>
    </div>
  );
}
