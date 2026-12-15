"use client";

import { useEffect, useRef, useState } from "react";
import { useResume } from "@/context/resume-context";
import { ResumeDocument } from "./resume-document";
import { StyleMenu } from "./style-menu";
import { TemplateMenu } from "./template-menu";
import { mmToPx } from "@/lib/pagination";
import { paperOf } from "@/lib/styles";
import { usePagination } from "./use-pagination";

/**
 * The live preview: the real page (A4 or US Letter), scaled down to fit the pane so line
 * wrapping matches the PDF on every screen size, and split into the same
 * pages as the PDF.
 */
export function PreviewPane() {
  const { resume } = useResume();
  const deskRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLElement>(null);
  // Room for the paper, measured from the desk.
  const [room, setRoom] = useState<number | null>(null);
  const paper = paperOf(resume.style);
  const pages = usePagination(paperRef, paper);
  const zoom = room === null ? 1 : Math.min(1, room / mmToPx(paper.widthMm));

  useEffect(() => {
    const desk = deskRef.current;
    if (!desk) return;
    const observer = new ResizeObserver(([entry]) => {
      // contentRect excludes the desk's padding: the room left for the paper.
      setRoom(entry.contentRect.width);
    });
    observer.observe(desk);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-desk flex h-full flex-col print:block print:h-auto print:bg-white">
      <div className="text-muted flex shrink-0 items-center justify-between gap-3 px-4 pt-3 text-xs print:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <TemplateMenu />
          <StyleMenu />
          <span className="text-line-strong" aria-hidden>
            |
          </span>
          <span>
            {paper.label} · <span className="tabular-nums">{Math.round(zoom * 100)}%</span>
          </span>
        </div>
        <span className="tabular-nums">
          {pages} {pages === 1 ? "page" : "pages"}
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto print:overflow-visible">
        <div ref={deskRef} className="flex justify-center p-3 sm:p-6 print:block print:p-0">
          <ResumeDocument ref={paperRef} resume={resume} zoom={zoom} pages={pages} />
        </div>
      </div>
    </div>
  );
}
