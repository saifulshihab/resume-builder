"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useResume } from "@/context/resume_context";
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
      {resume.skills.map((sg, index) => (
        <div key={sg.id} className="space-y-4">
          {index > 0 && <Separator />}
          <div className="flex items-center justify-between">
            <h4 className="text-foreground text-sm font-medium">
              {sg.category || `Skill Group ${index + 1}`}
            </h4>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive h-8 w-8"
              onClick={() => dispatch({ type: "REMOVE_SKILL_GROUP", payload: sg.id })}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Input
                value={sg.category}
                onChange={handleChange(sg.id, "category")}
                placeholder="e.g. Languages, Frameworks, Tools"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Skills</Label>
              <Input
                value={sg.items}
                onChange={handleChange(sg.id, "items")}
                placeholder="e.g. TypeScript, React, Node.js"
              />
              <p className="text-muted-foreground text-xs">Separate skills with commas</p>
            </div>
          </div>
        </div>
      ))}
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
