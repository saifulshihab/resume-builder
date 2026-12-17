"use client";

import type { FormEvent, ReactNode } from "react";
import { Button } from "./button";
import { Dialog, DialogFooter } from "./dialog";

/**
 * Confirmation: title, explanation and a button. Red for destructive actions;
 * `tone="primary"` for ones that lose nothing, such as adding a resume.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  body,
  confirmLabel,
  onConfirm,
  tone = "danger",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  body: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  tone?: "danger" | "primary";
}) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onConfirm();
    onOpenChange(false);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      role={tone === "danger" ? "alertdialog" : "dialog"}
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <p className="text-ink-2 m-0 text-sm leading-normal">{body}</p>
        <DialogFooter>
          <Button size="lg" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="lg" variant={tone} type="submit" autoFocus>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
