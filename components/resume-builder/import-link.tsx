"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ChoiceGroup } from "@/components/ui/choice-group";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { Field, Select } from "@/components/ui/field";
import { useResumeLibrary } from "@/context/resume-context";
import { decodeResumeLink, importPayloadFromHash, type LinkedResume } from "@/lib/resume-link";
import { cleanName, type ResumeMeta } from "@/lib/resume-storage";

const FALLBACK_NAME = "Tailored resume";

type Mode = "add" | "replace";

/** The resume a "replace" starts on: one with the link's name (a re-tailored copy), else the open one. */
function defaultTarget(resumes: ResumeMeta[], name: string, activeId: string): string {
  const key = name.toLowerCase();
  return resumes.find((r) => r.name.toLowerCase() === key)?.id ?? activeId;
}

/**
 * Opens a resume from a builder link (`/builder#import=…`, see
 * `lib/resume-link.ts`), such as one an AI assistant made. It asks first: the
 * resume is added as a new one, or replaces one the user picks, as an undo
 * step. Nothing changes without that choice.
 */
export function ImportFromLink() {
  const { ready, resumes, active, createResume, replaceResume } = useResumeLibrary();
  // Kept after the dialogs close so their text doesn't vanish mid-animation.
  const [linked, setLinked] = useState<{ open: boolean; data: LinkedResume | null }>({
    open: false,
    data: null,
  });
  const [mode, setMode] = useState<Mode>("add");
  const [target, setTarget] = useState("");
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
      if (result.ok) {
        setMode("add");
        setTarget("");
        setLinked({ open: true, data: result });
      } else setError({ open: true, message: result.error });
    }

    void readHash();
    // A link opened in a tab already showing the builder only changes the hash.
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, [ready]);

  const name = cleanName(linked.data?.name ?? "", FALLBACK_NAME);
  // Resolved at render: the list can change (another tab) while the dialog is open.
  const targetId = resumes.some((r) => r.id === target)
    ? target
    : defaultTarget(resumes, name, active.id);
  const targetName = resumes.find((r) => r.id === targetId)?.name ?? "";

  const close = () => setLinked((l) => ({ ...l, open: false }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const data = linked.data;
    close();
    if (!data) return;
    if (mode === "add") {
      createResume(name, data.resume);
    } else if (!replaceResume(targetId, data.resume)) {
      setError({
        open: true,
        message: `“${targetName}” was deleted in another tab. Open the link again to add the resume as a new one.`,
      });
    }
  };

  return (
    <>
      <Dialog
        open={linked.open}
        onOpenChange={(open) => setLinked((l) => ({ ...l, open }))}
        title="Open the resume from this link?"
      >
        <form onSubmit={submit} className="flex flex-col gap-4">
          <p className="text-ink-2 m-0 text-sm leading-normal">
            Add “{name}” as a new resume, or replace one of yours with it.
          </p>
          <ChoiceGroup<Mode>
            legend="Open it as"
            value={mode}
            onChange={setMode}
            options={[
              { value: "add", label: "A new resume" },
              { value: "replace", label: "A replacement" },
            ]}
          />
          {mode === "add" ? (
            <p className="text-muted m-0 text-xs leading-normal">
              Your other resumes stay as they are.
            </p>
          ) : (
            <Field
              label="Resume to replace"
              hint="Its content is replaced; its name stays. You can undo this until you close or reload the page."
            >
              <Select value={targetId} onChange={(event) => setTarget(event.target.value)}>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <DialogFooter>
            <Button size="lg" onClick={close}>
              Cancel
            </Button>
            <Button
              size="lg"
              variant={mode === "add" ? "primary" : "danger"}
              type="submit"
              autoFocus
            >
              {mode === "add" ? "Add resume" : "Replace"}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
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
