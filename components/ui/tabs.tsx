"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Tabs over Base UI, which handles the ARIA tab pattern and arrow-key
 * navigation. The list is a segmented control; panels fill the rest.
 */
export const TabsRoot = BaseTabs.Root;

export function TabsList({ className, ...props }: ComponentProps<typeof BaseTabs.List>) {
  return (
    <BaseTabs.List
      className={cn("bg-hover grid auto-cols-fr grid-flow-col gap-0.5 rounded-lg p-0.5", className)}
      {...props}
    />
  );
}

export function Tab({ className, ...props }: ComponentProps<typeof BaseTabs.Tab>) {
  return (
    <BaseTabs.Tab
      className={cn(
        "text-muted hover:text-ink flex h-8 items-center justify-center gap-1.5 rounded-md text-sm font-medium transition-colors outline-none [&_svg]:size-4 [&_svg]:shrink-0",
        "focus-visible:outline-accent focus-visible:outline-2",
        "data-[active]:bg-canvas data-[active]:text-ink data-[active]:shadow-card",
        className
      )}
      {...props}
    />
  );
}

export function TabsPanel({ className, ...props }: ComponentProps<typeof BaseTabs.Panel>) {
  return <BaseTabs.Panel className={cn("outline-none", className)} {...props} />;
}
