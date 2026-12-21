import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const controlClass =
  "w-full rounded-md border border-line-strong bg-canvas px-3 text-sm text-ink outline-none transition-colors placeholder:text-faint hover:border-faint focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent disabled:cursor-not-allowed disabled:bg-sidebar disabled:text-muted disabled:hover:border-line-strong";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlClass, "h-9", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(controlClass, "h-9 cursor-pointer", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(controlClass, "min-h-24 resize-y py-2 leading-relaxed", className)}
      {...props}
    />
  );
}

/**
 * A labelled form control. The `<label>` wraps the control, so clicking the
 * label focuses it and screen readers announce the label without ids.
 */
export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <span className="text-ink-2 text-xs font-semibold">{label}</span>
      {children}
      {hint ? <span className="text-muted text-xs leading-normal">{hint}</span> : null}
    </label>
  );
}
