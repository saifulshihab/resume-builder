"use client";

import { useEffect, useRef, useState } from "react";
import { useResume } from "@/context/resume-context";
import { ResumeDocument } from "./resume-document";

/** 210mm in CSS pixels (96 per inch). */
const PAPER_WIDTH_PX = (210 / 25.4) * 96;

/**
 * The live preview: the real A4 page, scaled down to fit the pane so line
 * wrapping matches the PDF on every screen size.
 */
export function PreviewPane() {
  const { resume } = useResume();
  const deskRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const desk = deskRef.current;
    if (!desk) return;
    const observer = new ResizeObserver(([entry]) => {
      // contentRect excludes the desk's padding: the room left for the paper.
      setZoom(Math.min(1, entry.contentRect.width / PAPER_WIDTH_PX));
    });
    observer.observe(desk);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-desk flex h-full flex-col print:block print:h-auto print:bg-white">
      <div className="text-muted flex shrink-0 items-center justify-between gap-3 px-4 pt-3 text-xs print:hidden">
        <span>
          A4 · <span className="tabular-nums">{Math.round(zoom * 100)}%</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="bg-accent-line h-[1.5px] w-4" aria-hidden />
          Page break
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto print:overflow-visible">
        <div ref={deskRef} className="flex justify-center p-3 sm:p-6 print:block print:p-0">
          <ResumeDocument resume={resume} zoom={zoom} />
        </div>
      </div>
    </div>
  );
}
