import { Paperclip, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { WorksWith } from "./ai-assistants";
import { CopyField } from "./copy-field";

/** Anchor for the hero badge. */
export const AI_TAILORING_ID = "ai-tailoring";

/**
 * Landing section for tailoring with the user's own AI assistant (the MCP
 * connector at /mcp, and the copy/paste prompt in the builder). The chat on
 * the right is a decorative mock with made-up text: the landing page's
 * server HTML must not contain the sample resume (see AGENTS.md).
 */
export function AiTailoringSection() {
  const connectorUrl = `${SITE_URL}/mcp`;

  return (
    <section
      id={AI_TAILORING_ID}
      aria-labelledby="ai-tailoring-heading"
      className="scroll-mt-16 border-t px-6 py-20"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
        {/* min-w-0: the connector address doesn't wrap, and would otherwise widen the column. */}
        <div className="min-w-0">
          <p className="text-accent mb-3 flex items-center gap-1.5 text-sm font-medium tracking-widest uppercase">
            <Sparkles className="size-4" aria-hidden />
            New · AI tailoring
          </p>
          <h2
            id="ai-tailoring-heading"
            className="text-ink mb-3 text-3xl font-bold tracking-tight text-balance"
          >
            Tailor your resume to every job, with the AI you already use
          </h2>
          <p className="text-muted mb-4 text-lg leading-relaxed">
            Connect {SITE_NAME} to Claude, ChatGPT or another AI assistant that supports connectors.
            Give it a job posting, and it rewrites your resume for that role and opens it here. No
            API key, no extra cost.
          </p>
          <WorksWith className="mb-8" />

          <ol className="m-0 flex list-none flex-col gap-6 p-0">
            <Step number={1} title="Connect once">
              Add this address as a custom connector in your assistant&apos;s settings:
              <div className="mt-2">
                <CopyField value={connectorUrl} label="Connector address" />
              </div>
            </Step>
            <Step number={2} title="Paste a job posting">
              Attach your resume (“Save as file” in the builder, or a PDF) and ask the assistant to
              tailor it to the job.
            </Step>
            <Step number={3} title="Open the tailored copy">
              A preview appears in the chat. One click adds it next to your original, which stays as
              it is.
            </Step>
          </ol>

          <p className="text-muted mt-8 mb-0 text-sm leading-relaxed">
            The AI is told to use only facts from your resume and to say what the job asks for that
            your resume doesn&apos;t show. No connector? In the builder, “Tailor to a job with AI…”
            gives you a prompt to paste into any AI chat.
          </p>
        </div>

        <ChatMock />
      </div>
    </section>
  );
}

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span
        className="bg-accent-tint text-accent flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
        aria-hidden
      >
        {number}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-ink m-0 font-semibold">{title}</h3>
        <div className="text-muted mt-1 text-sm leading-relaxed">{children}</div>
      </div>
    </li>
  );
}

/** A chat with the in-chat preview card, drawn with made-up text. Decorative. */
function ChatMock() {
  return (
    <div
      aria-hidden
      className="border-line bg-sidebar shadow-line/80 min-w-0 rounded-2xl border p-5 shadow-2xl select-none"
    >
      <div className="bg-canvas text-ink-2 ml-auto max-w-[85%] rounded-2xl rounded-br-md p-3.5 text-sm shadow-sm">
        <span className="bg-sidebar text-muted mb-2 inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs">
          <Paperclip className="size-3" />
          Alex Morgan - Resume.json
        </span>
        <p className="m-0">
          Tailor my resume to this Product Designer role at Northwind and open it in {SITE_NAME}.
        </p>
      </div>

      <p className="text-ink-2 mt-4 mb-3 text-sm leading-relaxed">
        I led with your design-system work, moved Figma and user research up, and rewrote your
        summary for the role. The posting asks for motion design, which your resume doesn&apos;t
        show.
      </p>

      <div className="bg-canvas rounded-xl border p-3.5 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-muted m-0 text-xs">Tailored resume</p>
            <p className="text-ink m-0 truncate text-sm font-semibold">
              Northwind – Product Designer
            </p>
          </div>
          <span className="bg-accent shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-white">
            Open in {SITE_NAME}
          </span>
        </div>
        <div className="bg-sidebar rounded-lg border p-3">
          <div className="bg-canvas mx-auto max-w-xs rounded px-5 py-4 text-center shadow-sm">
            <p className="m-0 text-sm font-semibold text-[#1f4e79]">Alex Morgan</p>
            <p className="text-muted m-0 text-[10px]">Product Designer</p>
            <div className="mt-3 space-y-1.5 text-left">
              <div className="h-1.5 w-16 rounded bg-[#1f4e79]/60" />
              <div className="bg-line h-1 w-full rounded" />
              <div className="bg-line h-1 w-11/12 rounded" />
              <div className="[margin-top:10px] h-1.5 w-20 rounded bg-[#1f4e79]/60" />
              <div className="bg-line h-1 w-full rounded" />
              <div className="bg-line h-1 w-4/5 rounded" />
              <div className="bg-line h-1 w-5/6 rounded" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
