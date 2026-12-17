"use client";

import { Check, Copy } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { Field, Textarea } from "@/components/ui/field";
import { useResume, useResumeLibrary } from "@/context/resume-context";
import { cleanName } from "@/lib/resume-storage";
import { buildTailorPrompt, readTailoredAnswer } from "@/lib/tailoring";

type CopyState = "idle" | "copied" | "failed";

/**
 * "Tailor to a job with AI": copies a prompt (rules, job posting, resume) for
 * any AI chat, then reads the pasted answer into a new resume. No AI runs
 * here and nothing is sent anywhere; the user moves the text themselves.
 */
export function TailorDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { resume } = useResume();
  const { active, createResume } = useResumeLibrary();
  // Kept while the dialog is closed, so going back to the AI chat loses nothing.
  const [job, setJob] = useState("");
  const [copy, setCopy] = useState<{ state: CopyState; prompt: string }>({
    state: "idle",
    prompt: "",
  });
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");

  async function copyPrompt() {
    const prompt = buildTailorPrompt(resume, job);
    try {
      await navigator.clipboard.writeText(prompt);
      setCopy({ state: "copied", prompt });
    } catch {
      // Clipboard blocked (permissions, insecure context): show it to copy by hand.
      setCopy({ state: "failed", prompt });
    }
  }

  function addResume(event: FormEvent) {
    event.preventDefault();
    const result = readTailoredAnswer(answer, resume);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    createResume(cleanName(result.name, `${active.name} (tailored)`), result.resume);
    setJob("");
    setAnswer("");
    setError("");
    setCopy({ state: "idle", prompt: "" });
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Tailor this resume to a job"
      width="max-w-[600px]"
    >
      <form onSubmit={addResume} className="flex flex-col gap-5">
        <p className="text-ink-2 m-0 text-sm leading-normal">
          Use any AI chat, such as ChatGPT, Claude or Gemini. The tailored version is added as a new
          resume; “{active.name}” stays as it is.
        </p>

        <section className="flex flex-col gap-2.5">
          <Field label="1. Paste the job posting">
            <Textarea
              rows={4}
              value={job}
              onChange={(e) => {
                setJob(e.target.value);
                setCopy({ state: "idle", prompt: "" });
              }}
              placeholder="Job title, responsibilities, requirements…"
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={copyPrompt} disabled={!job.trim()}>
              {copy.state === "copied" ? (
                <Check className="text-success size-4" aria-hidden />
              ) : (
                <Copy className="size-4" aria-hidden />
              )}
              Copy prompt
            </Button>
            <span className="text-muted text-xs leading-normal" aria-live="polite">
              {copy.state === "copied" && "Copied. Paste it into your AI chat and send it."}
              {copy.state === "failed" && "Couldn't copy. Select the prompt below and copy it."}
            </span>
          </div>
          {copy.state === "failed" && (
            <Textarea
              readOnly
              rows={4}
              value={copy.prompt}
              aria-label="Prompt"
              onFocus={(e) => e.currentTarget.select()}
              className="font-mono text-xs"
            />
          )}
          <p className="text-muted m-0 text-xs leading-normal">
            The prompt contains your whole resume, contact details included. It goes only to the AI
            chat you paste it into.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <Field
            label="2. Paste the AI's answer"
            hint="The whole answer is fine; the resume is read from its code block."
          >
            <Textarea
              rows={4}
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                setError("");
              }}
              aria-invalid={error ? true : undefined}
              placeholder="Paste here…"
            />
          </Field>
          {error && (
            <p role="alert" className="text-danger m-0 text-sm leading-normal">
              {error}
            </p>
          )}
        </section>

        <ConnectorHint />

        <DialogFooter>
          <Button size="lg" type="button" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="lg" variant="primary" type="submit" disabled={!answer.trim()}>
            Add tailored resume
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}

/**
 * The MCP connector (`app/mcp/route.ts`): Claude, ChatGPT and other assistants
 * can tailor and open resumes directly, without copying text back and forth.
 * The dialog is only rendered in the browser, so `window` is available.
 */
function ConnectorHint() {
  const url = `${window.location.origin}/mcp`;
  const [copied, setCopied] = useState(false);

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // The URL stays visible and selectable.
    }
  }

  return (
    <aside className="border-line bg-sidebar flex flex-col gap-2 rounded-lg border p-3">
      <p className="text-ink-2 m-0 text-sm leading-normal">
        <strong className="text-ink font-semibold">Using Claude or ChatGPT?</strong> Add Resume
        Builder as a custom connector in its settings, then ask it to tailor your resume: it opens
        the result here, without copying text back and forth.
      </p>
      <div className="flex items-center gap-2">
        <code className="border-line bg-canvas text-ink min-w-0 flex-1 truncate rounded-md border px-2 py-1.5 text-xs select-all">
          {url}
        </code>
        <Button type="button" size="sm" onClick={copyUrl}>
          {copied ? (
            <Check className="text-success size-4" aria-hidden />
          ) : (
            <Copy className="size-4" aria-hidden />
          )}
          <span aria-live="polite">{copied ? "Copied" : "Copy URL"}</span>
        </Button>
      </div>
    </aside>
  );
}
