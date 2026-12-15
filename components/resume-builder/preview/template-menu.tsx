"use client";

import { ChevronDown, LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  MenuGroup,
  MenuGroupLabel,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRoot,
  MenuTrigger,
} from "@/components/ui/menu";
import { useResume } from "@/context/resume-context";
import { TEMPLATES, isTemplateId } from "@/lib/templates";

/** Picks the open resume's template. The choice is an edit, so it can be undone. */
export function TemplateMenu() {
  const { resume, dispatch } = useResume();
  const current = TEMPLATES.find((t) => t.id === resume.template) ?? TEMPLATES[0];

  return (
    <MenuRoot>
      <MenuTrigger
        render={
          <Button
            variant="ghost"
            size="xs"
            className="text-ink-2 -ml-2 font-medium"
            aria-label={`Template: ${current.label}. Change template`}
          />
        }
      >
        <LayoutTemplate className="size-3.5" aria-hidden />
        {current.label}
        <ChevronDown className="text-muted size-3.5" aria-hidden />
      </MenuTrigger>
      <MenuPopup className="w-72">
        <MenuGroup>
          <MenuGroupLabel>Template</MenuGroupLabel>
          <MenuRadioGroup
            value={current.id}
            onValueChange={(id: unknown) =>
              isTemplateId(id) && dispatch({ type: "SET_TEMPLATE", payload: id })
            }
          >
            {TEMPLATES.map((t) => (
              <MenuRadioItem key={t.id} value={t.id} className="py-1.5">
                <span className="flex min-w-0 flex-col">
                  <span>{t.label}</span>
                  <span className="text-muted text-xs">{t.description}</span>
                </span>
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
      </MenuPopup>
    </MenuRoot>
  );
}
