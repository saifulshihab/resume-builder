"use client";

import { ChevronDown, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChoiceGroup } from "@/components/ui/choice-group";
import { PopoverPopup, PopoverRoot, PopoverTrigger } from "@/components/ui/popover";
import { useResume } from "@/context/resume-context";
import { ACCENTS, FONTS, PAPERS, SPACINGS } from "@/lib/styles";
import { TEMPLATES } from "@/lib/templates";
import type { ResumeStyle } from "@/types/resume";

/**
 * Accent colour, font, spacing and paper size of the open resume. Changes
 * apply at once (the preview stays visible) and each one can be undone.
 */
export function StyleMenu() {
  const { resume, dispatch } = useResume();
  const { style } = resume;
  const set = (patch: Partial<ResumeStyle>) => dispatch({ type: "SET_STYLE", payload: patch });
  const templateAccent = TEMPLATES.find((t) => t.id === resume.template)?.accent;

  return (
    <PopoverRoot>
      <PopoverTrigger
        render={<Button variant="ghost" size="xs" className="text-ink-2 font-medium" />}
      >
        <Palette className="size-3.5" aria-hidden />
        Style
        <ChevronDown className="text-muted size-3.5" aria-hidden />
      </PopoverTrigger>
      <PopoverPopup title="Style" className="w-72">
        <ChoiceGroup
          legend="Accent colour"
          layout="swatches"
          value={style.accent}
          onChange={(accent) => set({ accent })}
          options={ACCENTS.map((a) => ({
            value: a.id,
            label: a.label,
            color: a.hex ?? templateAccent,
          }))}
        />
        <ChoiceGroup
          legend="Font"
          layout="list"
          value={style.font}
          onChange={(font) => set({ font })}
          options={FONTS.map((f) => ({
            value: f.id,
            label: f.label,
            description: f.description,
            labelStyle: f.stack ? { fontFamily: f.stack } : undefined,
          }))}
        />
        <ChoiceGroup
          legend="Spacing"
          value={style.spacing}
          onChange={(spacing) => set({ spacing })}
          options={SPACINGS.map((s) => ({ value: s.id, label: s.label }))}
        />
        <ChoiceGroup
          legend="Paper size"
          value={style.paper}
          onChange={(paper) => set({ paper })}
          options={PAPERS.map((p) => ({ value: p.id, label: p.label }))}
        />
      </PopoverPopup>
    </PopoverRoot>
  );
}
