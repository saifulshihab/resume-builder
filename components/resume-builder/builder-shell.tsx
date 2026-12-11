"use client";

import { useState } from "react";
import { Eye, PencilLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { ResumeEditor } from "./resume-editor";
import { ResumePreview } from "./resume-preview";

type View = "edit" | "preview";

/**
 * Side-by-side editor and preview from `md` up. On smaller screens one pane
 * shows at a time, switched from a bottom bar. Printing shows only the preview.
 */
export function BuilderShell() {
  const [view, setView] = useState<View>("edit");

  return (
    <div className="flex h-dvh flex-col overflow-hidden md:flex-row print:block print:h-auto print:overflow-visible">
      <div
        className={cn(
          "min-h-0 flex-1 overflow-hidden md:w-[420px] md:flex-none md:shrink-0 print:hidden",
          view === "edit" ? "block" : "hidden md:block"
        )}
      >
        <ResumeEditor />
      </div>
      <div
        className={cn(
          "min-h-0 min-w-0 flex-1 overflow-hidden print:block print:overflow-visible",
          view === "preview" ? "block" : "hidden md:block"
        )}
      >
        <ResumePreview />
      </div>

      <nav
        aria-label="Builder view"
        className="bg-background grid shrink-0 grid-cols-2 gap-1 border-t p-2 md:hidden print:hidden"
      >
        <ViewButton active={view === "edit"} onClick={() => setView("edit")}>
          <PencilLine className="size-4" />
          Edit
        </ViewButton>
        <ViewButton active={view === "preview"} onClick={() => setView("preview")}>
          <Eye className="size-4" />
          Preview
        </ViewButton>
      </nav>
    </div>
  );
}

function ViewButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex items-center justify-center gap-2 rounded-md py-2 text-sm font-medium transition-colors",
        active ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted"
      )}
    >
      {children}
    </button>
  );
}
