"use client";

import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface Choice<T extends string> {
  value: T;
  label: string;
  /** Second line in the "list" layout. */
  description?: string;
  /** Swatch colour in the "swatches" layout. */
  color?: string;
  /** Applied to the label, e.g. to show a font in itself. */
  labelStyle?: CSSProperties;
}

/**
 * Pick one option, built on native radio buttons: arrow keys move between
 * options and screen readers announce the group by its legend.
 *
 * - segmented: options side by side, for two or three short labels;
 * - list: one option per row, with an optional description;
 * - swatches: colour circles, named by their label for screen readers.
 */
export function ChoiceGroup<T extends string>({
  legend,
  value,
  options,
  onChange,
  layout = "segmented",
}: {
  legend: string;
  value: T;
  options: Choice<T>[];
  onChange: (value: T) => void;
  layout?: "segmented" | "list" | "swatches";
}) {
  const name = useId();
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
      <legend className="text-ink-2 mb-1.5 p-0 text-xs font-semibold">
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
          layout === "list" && "flex flex-col gap-1",
          layout === "swatches" && "flex flex-wrap gap-2"
        )}
      >
        {options.map((option) => (
          <label
            key={option.value}
            title={layout === "swatches" ? option.label : undefined}
            className="relative flex cursor-pointer"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            {layout === "swatches" ? (
              <>
                <span
                  aria-hidden
                  className="ring-offset-raised peer-checked:ring-ink peer-focus-visible:outline-accent size-6 rounded-full ring-offset-2 peer-checked:ring-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4"
                  style={{ background: option.color }}
                />
                <span className="sr-only">{option.label}</span>
              </>
            ) : (
              <span
                className={cn(
                  "peer-focus-visible:outline-accent flex w-full flex-col rounded-sm text-sm transition-colors peer-focus-visible:outline-2",
                  layout === "segmented" &&
                    "text-muted hover:text-ink peer-checked:bg-canvas peer-checked:text-ink peer-checked:shadow-card items-center px-2 py-1 text-center font-medium",
                  layout === "list" &&
                    "border-line hover:bg-hover peer-checked:border-accent peer-checked:bg-accent-tint border px-2.5 py-1.5"
                )}
              >
                <span style={option.labelStyle} className="text-ink">
                  {option.label}
                </span>
                {layout === "list" && option.description && (
                  <span className="text-muted text-xs">{option.description}</span>
                )}
              </span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
