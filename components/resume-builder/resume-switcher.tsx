"use client";

import { ChevronsUpDown, Copy, PencilLine, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import {
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRoot,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { useResumeLibrary } from "@/context/resume-context";
import { formatEdited } from "@/lib/resume-format";
import { MAX_NAME_LENGTH, UNTITLED_NAME } from "@/lib/resume-storage";

type NameMode = "create" | "duplicate" | "rename";

const NAME_DIALOG: Record<NameMode, { title: string; submit: string }> = {
  create: { title: "New resume", submit: "Create" },
  duplicate: { title: "Duplicate resume", submit: "Duplicate" },
  rename: { title: "Rename resume", submit: "Rename" },
};

/**
 * Header menu listing the user's resumes (for example one per kind of job),
 * with actions on the open one.
 */
export function ResumeSwitcher() {
  const { resumes, active, openResume, createResume, renameResume, deleteResume } =
    useResumeLibrary();
  const [nameDialog, setNameDialog] = useState<{ open: boolean; mode: NameMode; name: string }>({
    open: false,
    mode: "create",
    name: "",
  });
  // Keeps the name for the dialog's closing animation, after the resume is gone.
  const [deleting, setDeleting] = useState({ open: false, id: "", name: "" });
  // Read when the menu opens, for "Edited 5 minutes ago".
  const [now, setNow] = useState(0);

  const askName = (mode: NameMode, name: string) => setNameDialog({ open: true, mode, name });
  const closeNameDialog = () => setNameDialog((d) => ({ ...d, open: false }));

  function submitName(event: FormEvent) {
    event.preventDefault();
    const { mode, name } = nameDialog;
    if (mode === "rename") renameResume(active.id, name);
    else createResume(name, mode === "duplicate" ? "copy" : "blank");
    closeNameDialog();
  }

  // Most recently edited first.
  const listed = [...resumes].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <>
      <MenuRoot onOpenChange={(open) => open && setNow(Date.now())}>
        <MenuTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              className="text-ink max-w-[min(40vw,260px)] font-medium"
              aria-label={`Resume: ${active.name}. Switch or manage resumes`}
            />
          }
        >
          <span className="truncate">{active.name}</span>
          <ChevronsUpDown className="text-muted size-3.5" aria-hidden />
        </MenuTrigger>
        <MenuPopup className="w-72">
          <MenuGroup>
            <MenuGroupLabel>Your resumes</MenuGroupLabel>
            <MenuRadioGroup value={active.id} onValueChange={(id: string) => openResume(id)}>
              {listed.map((r) => (
                <MenuRadioItem key={r.id} value={r.id} className="py-1.5">
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate">{r.name}</span>
                    <span className="text-muted text-xs">{formatEdited(r.updatedAt, now)}</span>
                  </span>
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuGroup>
          <MenuSeparator />
          <MenuItem onClick={() => askName("create", UNTITLED_NAME)}>
            <Plus aria-hidden />
            New resume
          </MenuItem>
          <MenuItem onClick={() => askName("duplicate", `${active.name} (copy)`)}>
            <Copy aria-hidden />
            Duplicate “{active.name}”
          </MenuItem>
          <MenuItem onClick={() => askName("rename", active.name)}>
            <PencilLine aria-hidden />
            Rename
          </MenuItem>
          <MenuItem
            tone="danger"
            disabled={resumes.length === 1}
            onClick={() => setDeleting({ open: true, id: active.id, name: active.name })}
          >
            <Trash2 aria-hidden />
            Delete
          </MenuItem>
        </MenuPopup>
      </MenuRoot>

      <Dialog
        open={nameDialog.open}
        onOpenChange={(open) => !open && closeNameDialog()}
        title={NAME_DIALOG[nameDialog.mode].title}
      >
        <form onSubmit={submitName} className="flex flex-col gap-4">
          {nameDialog.mode === "create" && (
            <p className="text-ink-2 m-0 text-sm leading-normal">
              Starts empty. To start from the open resume, use Duplicate instead.
            </p>
          )}
          <Field label="Name" hint="Only you see this name; it isn't printed on the resume.">
            <Input
              value={nameDialog.name}
              maxLength={MAX_NAME_LENGTH}
              placeholder="e.g. Frontend roles"
              autoFocus
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) => setNameDialog((d) => ({ ...d, name: event.target.value }))}
            />
          </Field>
          <DialogFooter>
            <Button size="lg" onClick={closeNameDialog}>
              Cancel
            </Button>
            <Button size="lg" variant="primary" type="submit">
              {NAME_DIALOG[nameDialog.mode].submit}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleting.open}
        onOpenChange={(open) => setDeleting((d) => ({ ...d, open }))}
        title={`Delete “${deleting.name}”?`}
        body="This resume will be removed from this browser, and this can't be undone. To keep a copy, cancel and choose “Save as file” first."
        confirmLabel="Delete resume"
        onConfirm={() => deleteResume(deleting.id)}
      />
    </>
  );
}
