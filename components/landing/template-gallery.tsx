"use client";

import dynamic from "next/dynamic";
import { TEMPLATES } from "@/lib/templates";
import type { TemplateId } from "@/types/resume";

/** A 210 mm sheet (about 794 px) becomes about 300 px wide. */
const ZOOM = 0.38;

/*
 * The sample resume in each template, rendered by the real resume component.
 * Browser-only (ssr: false), like the builder demo, so the sample resume's text
 * never appears in the landing page's server HTML.
 */
const Preview = dynamic(
  async () => {
    const [{ ResumeDocument }, { SAMPLE_RESUME }] = await Promise.all([
      import("@/components/resume-builder/preview/resume-document"),
      import("@/lib/resume-reducer"),
    ]);
    return function TemplatePreview({ template }: { template: TemplateId }) {
      return <ResumeDocument resume={{ ...SAMPLE_RESUME, template }} zoom={ZOOM} />;
    };
  },
  { ssr: false, loading: () => null }
);

export function TemplateGallery() {
  return (
    <ul className="mx-auto grid max-w-sm list-none gap-8 p-0 lg:max-w-none lg:grid-cols-3 lg:gap-6">
      {TEMPLATES.map((t) => (
        <li key={t.id} className="min-w-0">
          {/* Decorative: the label and description below say what it shows. */}
          <div
            aria-hidden
            inert
            className="bg-sidebar relative flex h-80 justify-center overflow-hidden rounded-xl border pt-6"
          >
            <Preview template={t.id} />
            <div className="from-sidebar pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t to-transparent" />
          </div>
          <h3 className="text-ink mt-4 mb-1 font-semibold">{t.label}</h3>
          <p className="text-muted m-0 text-sm">{t.description}</p>
        </li>
      ))}
    </ul>
  );
}
