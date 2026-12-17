"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/** A value shown in full with a button that copies it, e.g. the MCP connector address. */
export function CopyField({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The value stays visible and selectable.
    }
  }

  return (
    <div className="flex items-center gap-2">
      <code
        aria-label={label}
        className="bg-canvas text-ink-2 min-w-0 flex-1 truncate rounded-lg border px-3 py-2 text-sm select-all"
      >
        {value}
      </code>
      <Button type="button" onClick={copy}>
        {copied ? (
          <Check className="text-success size-4" aria-hidden />
        ) : (
          <Copy className="size-4" aria-hidden />
        )}
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </Button>
    </div>
  );
}
