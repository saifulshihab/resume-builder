"use client";

import { Check } from "lucide-react";
import { useId, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Choice<T extends string> {
  value: T;
  label: string;
  /** Second line under the label in the "cards" layout. */
  description?: string;
  /** Picture above the label in the "cards" layout. Decorative. */
  preview?: ReactNode;
  /** Small icon before the label in the "segmented" layout. Decorative. */
  icon?: ReactNode;
  /** Swatch colour in the "swatches" layout. */
  color?: string;
  /** Draws the swatch as a ring, e.g. for an "automatic" choice that shares a colour with another. */
  hollow?: boolean;
  /** Applied to the label, e.g. to show a font in itself. */
  labelStyle?: CSSProperties;
}

/**
 * Pick one option, built on native radio buttons: arrow keys move between
 * options and screen readers announce the group by its legend.
 *
 * - segmented: options side by side, for two or three short labels;
 * - cards: a grid of cards, each with a preview above its label;
 * - swatches: colour circles, named by their label for screen readers.
 */
export function ChoiceGroup<T extends string>({
  legend,
  value,
  options,
  onChange,
  layout = "segmented",
  columns = 2,
}: {
  legend: string;
  value: T;
  options: Choice<T>[];
  onChange: (value: T) => void;
  layout?: "segmented" | "cards" | "swatches";
  /** Cards per row in the "cards" layout. */
  columns?: 2 | 3;
}) {
  const name = useId();
  return (
    <fieldset className="m-0 flex min-w-0 flex-col border-0 p-0">
      <legend className="text-ink-2 mb-2.5 p-0 text-xs font-semibold">
        {legend}
        {/* Swatches can look alike, so name the chosen one. Screen readers get it from the radio. */}
        {layout === "swatches" && (
          <span aria-hidden className="text-muted font-normal">
            {" · "}
            {options.find((o) => o.value === value)?.label}
          </span>
        )}
      </legend>
      <div
        className={cn(
          layout === "segmented" &&
            "bg-sidebar grid auto-cols-fr grid-flow-col gap-0.5 rounded-md p-0.5",
          layout === "cards" && "grid gap-2",
          layout === "cards" && (columns === 3 ? "grid-cols-3" : "grid-cols-2"),
          layout === "swatches" && "flex flex-wrap gap-2.5"
        )}
      >
        {options.map((option) => (
          <label
            key={option.value}
            title={layout === "swatches" ? option.label : undefined}
            className="relative flex min-w-0 cursor-pointer"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            {layout === "swatches" && (
              <>
                <span
                  aria-hidden
                  className="ring-offset-canvas peer-checked:ring-ink peer-focus-visible:outline-accent size-7 rounded-full ring-offset-2 peer-checked:ring-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4"
                  style={
                    option.hollow
                      ? { boxShadow: `inset 0 0 0 4px ${option.color}` }
                      : { background: option.color }
                  }
                />
                <span className="sr-only">{option.label}</span>
              </>
            )}
            {layout === "segmented" && (
              <span className="text-muted hover:text-ink peer-checked:bg-canvas peer-checked:text-ink peer-checked:shadow-card peer-focus-visible:outline-accent flex w-full items-center justify-center gap-1.5 rounded-sm px-2 py-1.5 text-sm font-medium transition-colors peer-focus-visible:outline-2 [&_svg]:shrink-0">
                {option.icon}
                <span style={option.labelStyle}>{option.label}</span>
              </span>
            )}
            {layout === "cards" && (
              <>
                <span className="border-line bg-canvas hover:border-line-strong peer-checked:border-accent peer-checked:ring-accent peer-focus-visible:outline-accent flex w-full min-w-0 flex-col gap-1.5 rounded-lg border p-1.5 transition-colors peer-checked:ring-1 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                  {option.preview && (
                    <span
                      aria-hidden
                      className="bg-sidebar flex items-center justify-center overflow-hidden rounded-md"
                    >
                      {option.preview}
                    </span>
                  )}
                  <span className="min-w-0 px-1 pb-0.5">
                    <span
                      style={option.labelStyle}
                      className="text-ink block truncate text-sm font-medium"
                    >
                      {option.label}
                    </span>
                    {option.description && (
                      <span className="text-muted block text-xs">{option.description}</span>
                    )}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="bg-accent absolute top-2.5 right-2.5 hidden size-4 items-center justify-center rounded-full text-white peer-checked:flex"
                >
                  <Check className="size-3" strokeWidth={3} />
                </span>
              </>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
