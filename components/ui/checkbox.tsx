import { Check } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * A real `<input type="checkbox">` (so labels, keyboard and forms work as
 * usual) drawn in the app's style instead of the browser's.
 */
export function Checkbox({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return (
    <span className={cn("relative inline-flex size-4 shrink-0", className)}>
      <input
        type="checkbox"
        className={cn(
          "peer border-line-strong bg-canvas m-0 size-full cursor-pointer appearance-none rounded-[4px] border-[1.5px] transition-colors",
          "checked:border-accent checked:bg-accent hover:border-faint checked:hover:border-accent-strong checked:hover:bg-accent-strong",
          "focus-visible:outline-accent focus-visible:outline-2 focus-visible:outline-offset-2"
        )}
        {...props}
      />
      <Check
        aria-hidden
        strokeWidth={3}
        className="pointer-events-none absolute inset-0 m-auto size-[75%] scale-50 text-white opacity-0 transition-[opacity,scale] duration-100 peer-checked:scale-100 peer-checked:opacity-100"
      />
    </span>
  );
}
