"use client";

import { Eye } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ChoiceGroup } from "@/components/ui/choice-group";
import { useResume } from "@/context/resume-context";
import { ACCENTS, FONTS, MARGINS, PAPERS, SPACINGS, TEXT_SIZES, accentOf } from "@/lib/styles";
import { TEMPLATES } from "@/lib/templates";
import type { ResumeStyle } from "@/types/resume";
import { MarginsIcon, PaperIcon, SpacingIcon, TemplateThumbnail, TextSizeIcon } from "./thumbnails";

/**
 * The Design tab: how the open resume looks. Every choice applies at once
 * (the preview is beside it on wide screens), is saved with the resume and
 * can be undone.
 */
export function DesignPanel({ onShowPreview }: { onShowPreview?: () => void }) {
  const { resume, dispatch } = useResume();
  const { style, template } = resume;
  const setStyle = (patch: Partial<ResumeStyle>) => dispatch({ type: "SET_STYLE", payload: patch });
  const templateAccent = (id: string) => TEMPLATES.find((t) => t.id === id)?.accent ?? "#333";
  // Thumbnails show the chosen accent, or each template's own colour.
  const chosenAccent = accentOf(style).hex;

  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-3 p-3 sm:p-4">
      <DesignCard>
        <ChoiceGroup
          legend="Template"
          layout="cards"
          columns={3}
          value={template}
          onChange={(id) => dispatch({ type: "SET_TEMPLATE", payload: id })}
          options={TEMPLATES.map((t) => ({
            value: t.id,
            label: t.label,
            preview: (
              <span className="block w-full p-2.5">
                <TemplateThumbnail template={t.id} accent={chosenAccent ?? t.accent} />
              </span>
            ),
          }))}
        />
      </DesignCard>

      <DesignCard>
        <ChoiceGroup
          legend="Accent colour"
          layout="swatches"
          value={style.accent}
          onChange={(accent) => setStyle({ accent })}
          options={ACCENTS.map((a) => ({
            value: a.id,
            label: a.label,
            color: a.hex ?? templateAccent(template),
            // The template's own colour can match a preset (Modern is navy).
            hollow: a.hex === null,
          }))}
        />
      </DesignCard>

      <DesignCard>
        <ChoiceGroup
          legend="Font"
          layout="cards"
          value={style.font}
          onChange={(font) => setStyle({ font })}
          options={FONTS.map((f) => {
            const fontStyle = f.stack ? { fontFamily: f.stack } : undefined;
            return {
              value: f.id,
              label: f.label,
              description: f.description,
              labelStyle: fontStyle,
              preview: (
                <span className="text-ink-2 flex h-12 items-center text-2xl" style={fontStyle}>
                  Aa
                </span>
              ),
            };
          })}
        />
      </DesignCard>

      <DesignCard>
        <div className="flex flex-col gap-4">
          <ChoiceGroup
            legend="Text size"
            value={style.textSize}
            onChange={(textSize) => setStyle({ textSize })}
            options={TEXT_SIZES.map((t) => ({
              value: t.id,
              label: t.label,
              icon: <TextSizeIcon size={t.id} />,
            }))}
          />
          <ChoiceGroup
            legend="Spacing"
            value={style.spacing}
            onChange={(spacing) => setStyle({ spacing })}
            options={SPACINGS.map((s) => ({
              value: s.id,
              label: s.label,
              icon: <SpacingIcon spacing={s.id} />,
            }))}
          />
          <ChoiceGroup
            legend="Margins"
            value={style.margins}
            onChange={(margins) => setStyle({ margins })}
            options={MARGINS.map((m) => ({
              value: m.id,
              label: m.label,
              icon: <MarginsIcon margins={m.id} />,
            }))}
          />
          <ChoiceGroup
            legend="Paper size"
            value={style.paper}
            onChange={(paper) => setStyle({ paper })}
            options={PAPERS.map((p) => ({
              value: p.id,
              label: p.label,
              icon: <PaperIcon widthMm={p.widthMm} heightMm={p.heightMm} />,
            }))}
          />
        </div>
      </DesignCard>

      {/* On narrow screens the preview is a separate view. */}
      {onShowPreview && (
        <Button size="lg" className="justify-center lg:hidden" onClick={onShowPreview}>
          <Eye className="size-4" aria-hidden />
          See preview
        </Button>
      )}
    </div>
  );
}

function DesignCard({ children }: { children: ReactNode }) {
  return <div className="border-line bg-canvas shadow-card rounded-lg border p-4">{children}</div>;
}
