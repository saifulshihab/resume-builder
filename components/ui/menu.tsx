"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Styled menu over Base UI, which supplies keyboard navigation, focus
 * management, typeahead and outside-click dismissal.
 */
export const MenuRoot = BaseMenu.Root;
export const MenuTrigger = BaseMenu.Trigger;

export function MenuPopup({
  children,
  side = "bottom",
  align = "start",
  sideOffset = 6,
  matchTrigger = false,
  className,
}: {
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  /** Make the popup exactly as wide as its trigger. */
  matchTrigger?: boolean;
  className?: string;
}) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-30 outline-none"
      >
        <BaseMenu.Popup
          className={cn(
            "border-line bg-raised shadow-popover flex max-h-(--available-height) min-w-[180px] flex-col gap-0.5 overflow-y-auto rounded-lg border p-1.5 outline-none",
            "origin-(--transform-origin) transition-[opacity,scale] duration-100 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            matchTrigger && "w-(--anchor-width)",
            className
          )}
        >
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

const itemClass = cn(
  "flex min-h-9 w-full items-center gap-2 rounded-sm px-2.5 text-left text-sm outline-none select-none [&_svg]:size-4 [&_svg]:shrink-0",
  "data-[highlighted]:bg-menu-hover data-[disabled]:cursor-not-allowed data-[disabled]:opacity-45"
);

export function MenuItem({
  className,
  tone = "default",
  ...props
}: ComponentProps<typeof BaseMenu.Item> & { tone?: "default" | "danger" }) {
  return (
    <BaseMenu.Item
      className={cn(itemClass, tone === "danger" ? "text-danger" : "text-ink", className)}
      {...props}
    />
  );
}

export const MenuGroup = BaseMenu.Group;

export function MenuGroupLabel({
  className,
  ...props
}: ComponentProps<typeof BaseMenu.GroupLabel>) {
  return (
    <BaseMenu.GroupLabel
      className={cn("text-muted px-2.5 pt-1.5 pb-1 text-xs font-semibold", className)}
      {...props}
    />
  );
}

/** Pick one of several options; `value` and `onValueChange` go on the group. */
export const MenuRadioGroup = BaseMenu.RadioGroup;

/** An option in a `MenuRadioGroup`, with a check mark when selected. Closes the menu when picked. */
export function MenuRadioItem({
  className,
  children,
  ...props
}: ComponentProps<typeof BaseMenu.RadioItem>) {
  return (
    <BaseMenu.RadioItem
      closeOnClick
      className={cn(itemClass, "text-ink relative pl-8", className)}
      {...props}
    >
      <BaseMenu.RadioItemIndicator className="absolute left-2.5 flex">
        <Check aria-hidden />
      </BaseMenu.RadioItemIndicator>
      {children}
    </BaseMenu.RadioItem>
  );
}

export function MenuSeparator() {
  return <BaseMenu.Separator className="bg-line my-1 h-px" />;
}
