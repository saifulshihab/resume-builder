"use client";

import Link from "next/link";
import {
  CloudCheck,
  Download,
  Ellipsis,
  Eraser,
  FileBraces,
  FileDown,
  FileText,
  FolderOpen,
  Redo2,
  RotateCcw,
  Sparkles,
  Undo2,
} from "lucide-react";
import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { MenuItem, MenuPopup, MenuRoot, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { Tooltip } from "@/components/ui/tooltip";
import { useResume } from "@/context/resume-context";
import { downloadTextFile } from "@/lib/download";
import { printResume } from "@/lib/print";
import {
  MAX_FILE_BYTES,
  readResumeFile,
  resumeFileName,
  resumeToOpen,
  serializeResume,
  type FileFormat,
  type OpenedResume,
} from "@/lib/resume-file";
import { ResumeSwitcher } from "./resume-switcher";
import { TailorDialog } from "./tailor-dialog";
import { useIsApple } from "./undo-shortcuts";

type Confirm = "sample" | "clear" | "open-file" | null;

interface OpenedFile extends OpenedResume {
  name: string;
}

export function BuilderHeader() {
  const { resume, dispatch, undo, redo, canUndo, canRedo } = useResume();
  const apple = useIsApple();
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [tailoring, setTailoring] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  // Kept after the dialogs close so their text doesn't vanish mid-animation.
  const [openedFile, setOpenedFile] = useState<OpenedFile | null>(null);
  const [fileError, setFileError] = useState<{ open: boolean; message: string }>({
    open: false,
    message: "",
  });

  const saveFile = (format: FileFormat) =>
    downloadTextFile(
      serializeResume(resume, format),
      resumeFileName(resume.personalInfo.name, format)
    );

  const showError = (message: string) => setFileError({ open: true, message });

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Reset so choosing the same file again still fires a change event.
    input.value = "";
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      showError("This file is too large to be a resume. Choose a file saved from Resume Builder.");
      return;
    }
    let text: string;
    try {
      text = await file.text();
    } catch {
      showError("The file couldn't be read. Try again, or choose another file.");
      return;
    }
    const result = readResumeFile(text);
    if (!result.ok) {
      showError(result.error);
      return;
    }
    setOpenedFile({ ...result, name: file.name });
    setConfirm("open-file");
  }

  return (
    <header className="border-line bg-canvas flex h-14 shrink-0 items-center gap-3 border-b px-3 sm:px-4 print:hidden">
      <Link
        href="/"
        className="text-ink hover:text-accent flex items-center gap-2 rounded-md px-1 no-underline"
      >
        <span className="bg-accent flex size-7 items-center justify-center rounded-md text-white">
          <FileText className="size-4" aria-hidden />
        </span>
        <span className="sr-only text-sm font-semibold tracking-tight md:not-sr-only">
          Resume Builder
        </span>
      </Link>
      <span className="text-line-strong -mx-1.5 hidden text-lg font-light md:block" aria-hidden>
        /
      </span>
      <div className="-ml-1.5 min-w-0">
        <ResumeSwitcher />
      </div>
      <span className="text-muted hidden shrink-0 items-center gap-1.5 text-xs xl:flex">
        <CloudCheck className="text-success size-3.5" aria-hidden />
        Saved in this browser
      </span>

      <div className="ml-auto flex items-center gap-1.5">
        <div className="flex items-center">
          <HistoryButton
            label="Undo"
            shortcut={apple ? "⌘Z" : "Ctrl+Z"}
            keys="Control+Z Meta+Z"
            enabled={canUndo}
            onClick={undo}
          >
            <Undo2 className="size-4" aria-hidden />
          </HistoryButton>
          <HistoryButton
            label="Redo"
            shortcut={apple ? "⇧⌘Z" : "Ctrl+Shift+Z"}
            keys="Control+Shift+Z Meta+Shift+Z Control+Y"
            enabled={canRedo}
            onClick={redo}
          >
            <Redo2 className="size-4" aria-hidden />
          </HistoryButton>
        </div>
        <MenuRoot>
          <MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More actions" />}>
            <Ellipsis className="size-4" aria-hidden />
          </MenuTrigger>
          <MenuPopup align="end">
            <MenuItem onClick={() => setTailoring(true)}>
              <Sparkles aria-hidden />
              Tailor to a job with AI…
            </MenuItem>
            <MenuSeparator />
            <MenuItem onClick={() => saveFile("resume-builder")}>
              <FileDown aria-hidden />
              Save as file
            </MenuItem>
            <MenuItem onClick={() => fileInput.current?.click()}>
              <FolderOpen aria-hidden />
              Open file…
            </MenuItem>
            <MenuItem onClick={() => saveFile("json-resume")}>
              <FileBraces aria-hidden />
              Export as JSON Resume
            </MenuItem>
            <MenuSeparator />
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
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={handleFile}
        />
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

      <TailorDialog open={tailoring} onOpenChange={setTailoring} />
      <ConfirmDialog
        open={confirm === "sample"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Replace with the sample resume?"
        body="Everything you have entered will be replaced by the sample. You can undo this until you close or reload the page."
        confirmLabel="Replace"
        onConfirm={() => dispatch({ type: "RESET_TO_SAMPLE" })}
      />
      <ConfirmDialog
        open={confirm === "clear"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Clear your resume?"
        body="All details and entries will be removed, leaving empty Summary, Experience, Education and Skills sections. You can undo this until you close or reload the page."
        confirmLabel="Clear all"
        onConfirm={() => dispatch({ type: "CLEAR_ALL" })}
      />
      <ConfirmDialog
        open={confirm === "open-file"}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Replace your resume with this file?"
        body={
          <>
            Everything you have entered will be replaced by the resume in “{openedFile?.name}”. You
            can undo this until you close or reload the page.
            {openedFile?.format === "json-resume" &&
              " JSON Resume sections with no match here, such as awards, become custom sections."}
          </>
        }
        confirmLabel="Replace"
        onConfirm={() =>
          openedFile && dispatch({ type: "LOAD", payload: resumeToOpen(openedFile, resume) })
        }
      />
      <Dialog
        open={fileError.open}
        onOpenChange={(open) => setFileError((e) => ({ ...e, open }))}
        title="Couldn't open this file"
        role="alertdialog"
      >
        <p className="text-ink-2 m-0 text-sm leading-normal">{fileError.message}</p>
        <DialogFooter>
          <Button
            size="lg"
            variant="primary"
            autoFocus
            onClick={() => setFileError((e) => ({ ...e, open: false }))}
          >
            OK
          </Button>
        </DialogFooter>
      </Dialog>
    </header>
  );
}

/**
 * aria-disabled rather than disabled: a disabled button drops keyboard focus
 * when the last step is undone, and can't show its tooltip.
 */
function HistoryButton({
  label,
  shortcut,
  keys,
  enabled,
  onClick,
  children,
}: {
  label: string;
  shortcut: string;
  keys: string;
  enabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip content={`${label} (${shortcut})`} side="bottom">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        aria-keyshortcuts={keys}
        aria-disabled={!enabled}
        onClick={enabled ? onClick : undefined}
        className="aria-disabled:text-faint aria-disabled:hover:text-faint aria-disabled:cursor-default aria-disabled:hover:bg-transparent"
      >
        {children}
      </Button>
    </Tooltip>
  );
}
