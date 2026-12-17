"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { useResumeLibrary } from "@/context/resume-context";
import { decodeResumeLink, importPayloadFromHash, type LinkedResume } from "@/lib/resume-link";
import { cleanName } from "@/lib/resume-storage";

const FALLBACK_NAME = "Tailored resume";

/**
 * Opens a resume from a builder link (`/builder#import=…`, see
 * `lib/resume-link.ts`), such as one an AI assistant made. After asking, it
 * is added as a new resume; the user's other resumes are never overwritten.
 */
export function ImportFromLink() {
  const { ready, createResume } = useResumeLibrary();
  // Kept after the dialogs close so their text doesn't vanish mid-animation.
  const [linked, setLinked] = useState<{ open: boolean; data: LinkedResume | null }>({
    open: false,
    data: null,
  });
  const [error, setError] = useState({ open: false, message: "" });

  useEffect(() => {
    // Until saved resumes are read, a created resume would be replaced by them.
    if (!ready) return;

    async function readHash() {
      const payload = importPayloadFromHash(window.location.hash);
      if (payload === null) return;
      // Removed at once, so reloading the page doesn't ask again.
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      const result = await decodeResumeLink(payload);
      if (result.ok) setLinked({ open: true, data: result });
      else setError({ open: true, message: result.error });
    }

    void readHash();
    // A link opened in a tab already showing the builder only changes the hash.
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, [ready]);

  const name = cleanName(linked.data?.name ?? "", FALLBACK_NAME);

  return (
    <>
      <ConfirmDialog
        open={linked.open}
        onOpenChange={(open) => setLinked((l) => ({ ...l, open }))}
        tone="primary"
        title="Add the resume from this link?"
        body={
          <>
            “{name}” will be added to your resumes and opened. Your other resumes stay as they are.
          </>
        }
        confirmLabel="Add resume"
        onConfirm={() => linked.data && createResume(name, linked.data.resume)}
      />
      <Dialog
        open={error.open}
        onOpenChange={(open) => setError((e) => ({ ...e, open }))}
        title="Couldn't open this link"
        role="alertdialog"
      >
        <p className="text-ink-2 m-0 text-sm leading-normal">{error.message}</p>
        <DialogFooter>
          <Button
            size="lg"
            variant="primary"
            autoFocus
            onClick={() => setError((e) => ({ ...e, open: false }))}
          >
            OK
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}
