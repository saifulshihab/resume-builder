"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Non-modal panel anchored to its trigger, for settings that apply as you
 * change them. Base UI handles focus, Escape and outside clicks.
 */
export const PopoverRoot = BasePopover.Root;
export const PopoverTrigger = BasePopover.Trigger;

export function PopoverPopup({
  title,
  children,
  side = "bottom",
  align = "start",
  className,
}: {
  /** Names the panel for screen readers and shows as its heading. */
  title: ReactNode;
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  className?: string;
}) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner side={side} align={align} sideOffset={6} className="z-30">
        <BasePopover.Popup
          className={cn(
            "border-line bg-raised shadow-popover flex max-h-(--available-height) flex-col gap-3 overflow-y-auto rounded-lg border p-3.5 outline-none",
            "origin-(--transform-origin) transition-[opacity,scale] duration-100 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            className
          )}
        >
          <BasePopover.Title className="text-ink m-0 text-sm font-semibold">
            {title}
          </BasePopover.Title>
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
