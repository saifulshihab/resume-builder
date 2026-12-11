"use client";

import { Plus } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { MenuItem, MenuPopup, MenuRoot, MenuTrigger } from "@/components/ui/menu";
import { useResume } from "@/context/resume-context";
import { newId } from "@/lib/resume-format";
import { SECTION_DEFS, SECTION_TYPES } from "@/lib/sections";
import { SECTION_ICONS } from "./section-icons";

/** Lists every section type; built-in types already on the resume are disabled. */
export function AddSectionMenu({ onAdded }: { onAdded: (id: string) => void }) {
  const { resume, dispatch } = useResume();
  const present = new Set(resume.sections.map((s) => s.type));

  return (
    <MenuRoot>
      <MenuTrigger
        className={buttonClass({
          variant: "dashed",
          size: "lg",
          className: "w-full justify-center",
        })}
      >
        <Plus className="size-4" aria-hidden />
        Add section
      </MenuTrigger>
      <MenuPopup matchTrigger side="top" className="max-h-[min(var(--available-height),460px)]">
        {SECTION_TYPES.map((type) => {
          const def = SECTION_DEFS[type];
          const Icon = SECTION_ICONS[type];
          const added = def.unique && present.has(type);
          return (
            <MenuItem
              key={type}
              disabled={added}
              className="items-start py-2"
              onClick={() => {
                const id = newId();
                dispatch({ type: "ADD_SECTION", payload: { id, sectionType: type } });
                onAdded(id);
              }}
            >
              <Icon className="text-accent mt-0.5" aria-hidden />
              <span className="flex min-w-0 flex-col">
                <span className="font-medium">
                  {def.label}
                  {added ? <span className="text-muted font-normal"> · added</span> : null}
                </span>
                <span className="text-muted text-xs">{def.description}</span>
              </span>
            </MenuItem>
          );
        })}
      </MenuPopup>
    </MenuRoot>
  );
}
