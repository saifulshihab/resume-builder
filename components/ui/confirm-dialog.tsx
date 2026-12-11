"use client";

import type { FormEvent, ReactNode } from "react";
import { Button } from "./button";
import { Dialog, DialogFooter } from "./dialog";

/** Confirmation for destructive actions: title, explanation and a red button. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  body,
  confirmLabel,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  body: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
}) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onConfirm();
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} role="alertdialog">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <p className="text-ink-2 m-0 text-sm leading-normal">{body}</p>
        <DialogFooter>
          <Button size="lg" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="lg" variant="danger" type="submit" autoFocus>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
