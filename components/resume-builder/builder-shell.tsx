"use client";

import { Eye, PencilLine } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { BuilderHeader } from "./builder-header";
import { EditorPanel } from "./editor/editor-panel";
import { PreviewPane } from "./preview/preview-pane";
import { useUndoShortcuts } from "./undo-shortcuts";

type View = "edit" | "preview";

/**
 * Top bar, then editor and preview side by side from `lg` up. On smaller
 * screens one pane shows at a time, switched from a bottom bar. Printing
 * shows only the resume.
 */
export function BuilderShell() {
  const [view, setView] = useState<View>("edit");
  const root = useRef<HTMLDivElement>(null);
  useUndoShortcuts(root);

  return (
    <TooltipProvider>
      <div
        ref={root}
        className="bg-canvas flex h-dvh flex-col overflow-hidden print:block print:h-auto print:overflow-visible"
      >
        <BuilderHeader />
        <div className="flex min-h-0 flex-1 print:block">
          <div
            className={cn(
              "border-line min-h-0 min-w-0 flex-1 lg:w-[460px] lg:flex-none lg:border-r xl:w-[520px] print:hidden",
              view === "edit" ? "block" : "hidden lg:block"
            )}
          >
            <EditorPanel onShowPreview={() => setView("preview")} />
          </div>
          <main
            className={cn(
              "min-h-0 min-w-0 flex-1 print:block",
              view === "preview" ? "block" : "hidden lg:block"
            )}
          >
            <PreviewPane />
          </main>
        </div>

        <nav
          aria-label="Builder view"
          className="border-line bg-canvas grid shrink-0 grid-cols-2 gap-1 border-t p-2 lg:hidden print:hidden"
        >
          <ViewButton active={view === "edit"} onClick={() => setView("edit")}>
            <PencilLine className="size-4" aria-hidden />
            Edit
          </ViewButton>
          <ViewButton active={view === "preview"} onClick={() => setView("preview")}>
            <Eye className="size-4" aria-hidden />
            Preview
          </ViewButton>
        </nav>
      </div>
    </TooltipProvider>
  );
}

function ViewButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex h-10 items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors",
        active ? "bg-accent text-white" : "text-muted hover:bg-hover hover:text-ink"
      )}
    >
      {children}
    </button>
  );
}
