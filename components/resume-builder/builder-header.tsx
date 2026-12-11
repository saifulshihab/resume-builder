"use client";

import Link from "next/link";
import { CloudCheck, Download, Ellipsis, Eraser, FileText, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { MenuItem, MenuPopup, MenuRoot, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { useResume } from "@/context/resume-context";
import { printResume } from "@/lib/print";

type Confirm = "sample" | "clear" | null;

export function BuilderHeader() {
  const { resume, dispatch } = useResume();
  const [confirm, setConfirm] = useState<Confirm>(null);

  return (
    <header className="border-line bg-canvas flex h-14 shrink-0 items-center gap-3 border-b px-3 sm:px-4 print:hidden">
      <Link
        href="/"
        className="text-ink hover:text-accent flex items-center gap-2 rounded-md px-1 no-underline"
      >
        <span className="bg-accent flex size-7 items-center justify-center rounded-md text-white">
          <FileText className="size-4" aria-hidden />
        </span>
        <span className="text-sm font-semibold tracking-tight">Resume Builder</span>
      </Link>
      <span className="text-muted hidden items-center gap-1.5 text-xs md:flex">
        <CloudCheck className="text-success size-3.5" aria-hidden />
        Saved in this browser
      </span>

      <div className="ml-auto flex items-center gap-1.5">
        <MenuRoot>
          <MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More actions" />}>
            <Ellipsis className="size-4" aria-hidden />
          </MenuTrigger>
          <MenuPopup align="end">
            <MenuItem onClick={() => setConfirm("sample")}>
              <RotateCcw aria-hidden />
              Load sample resume
            </MenuItem>
            <MenuSeparator />
            <MenuItem tone="danger" onClick={() => setConfirm("clear")}>
              <Eraser aria-hidden />
              Clear all
            </MenuItem>
          </MenuPopup>
        </MenuRoot>
        <Button
          variant="primary"
          size="sm"
          onClick={() => printResume(resume.personalInfo.name)}
          aria-label="Download PDF"
        >
          <Download className="size-4" aria-hidden />
          <span className="hidden sm:inline">Download PDF</span>
        </Button>
      </div>

      <ConfirmDialog
        open={confirm === "sample"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Replace with the sample resume?"
        body="Everything you have entered will be replaced by the sample. This can't be undone."
        confirmLabel="Replace"
        onConfirm={() => dispatch({ type: "RESET_TO_SAMPLE" })}
      />
      <ConfirmDialog
        open={confirm === "clear"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Clear your resume?"
        body="All details and entries will be removed, leaving empty Summary, Experience, Education and Skills sections. This can't be undone."
        confirmLabel="Clear all"
        onConfirm={() => dispatch({ type: "CLEAR_ALL" })}
      />
    </header>
  );
}
