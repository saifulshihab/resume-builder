"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDown } from "lucide-react";
import type { CSSProperties, ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";

/**
 * A collapsible card with a header row: [handle] [trigger: icon, title, meta,
 * chevron] [actions]. Base UI's Collapsible wires up aria-expanded and
 * aria-controls; the panel animates its height.
 */
export function EditorCard({
  open,
  onOpenChange,
  handle,
  icon,
  title,
  meta,
  actions,
  children,
  variant = "section",
  dimmed = false,
  dragging = false,
  id,
  nodeRef,
  style,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  handle?: ReactNode;
  icon?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  /** Sections are white cards; entries are quieter cards nested inside them. */
  variant?: "section" | "item";
  /** Hidden sections are dimmed. */
  dimmed?: boolean;
  dragging?: boolean;
  id?: string;
  nodeRef?: Ref<HTMLDivElement>;
  style?: CSSProperties;
}) {
  const isSection = variant === "section";
  return (
    <Collapsible.Root
      open={open}
      onOpenChange={onOpenChange}
      render={
        <div
          id={id}
          ref={nodeRef}
          style={style}
          className={cn(
            "scroll-mt-4 rounded-lg border transition-shadow",
            isSection ? "border-line bg-canvas shadow-card" : "border-line bg-sidebar/60",
            dragging && "border-accent-line shadow-card-hover"
          )}
        />
      }
    >
      <div
        className={cn("flex items-center gap-1", isSection ? "min-h-13 px-2" : "min-h-11 px-1.5")}
      >
        {handle}
        <Collapsible.Trigger
          className={cn(
            "group focus-visible:outline-accent flex min-w-0 flex-1 items-center gap-2.5 self-stretch rounded-md px-1.5 text-left outline-none focus-visible:outline-2",
            !handle && "pl-2.5",
            dimmed && "opacity-55"
          )}
        >
          {icon ? (
            <span
              className={cn(
                "flex shrink-0 items-center justify-center rounded-md [&_svg]:size-4",
                isSection ? "bg-accent-tint text-accent size-8" : "text-muted"
              )}
              aria-hidden
            >
              {icon}
            </span>
          ) : null}
          <span className="flex min-w-0 flex-1 flex-col">
            <span
              className={cn(
                "text-ink truncate",
                isSection ? "text-sm font-semibold" : "text-sm font-medium"
              )}
            >
              {title}
            </span>
            {meta ? <span className="text-muted truncate text-xs">{meta}</span> : null}
          </span>
          <ChevronDown
            aria-hidden
            className="text-faint size-4 shrink-0 transition-transform duration-200 group-data-[panel-open]:rotate-180"
          />
        </Collapsible.Trigger>
        {actions ? <div className="flex shrink-0 items-center">{actions}</div> : null}
      </div>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0 motion-reduce:transition-none">
        <div
          className={cn("border-line-soft flex flex-col gap-4 border-t", isSection ? "p-4" : "p-3")}
        >
          {children}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
