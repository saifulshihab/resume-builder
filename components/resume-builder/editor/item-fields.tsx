"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input, Textarea } from "@/components/ui/field";
import type { ItemPatch } from "@/lib/resume-reducer";
import type { FieldDef } from "@/lib/sections";
import { cn } from "@/lib/utils";

type ItemValues = Record<string, string | boolean>;

/** The form for one entry, generated from its section type's field definitions. */
export function ItemFields({
  fields,
  item,
  onChange,
}: {
  fields: FieldDef<ItemValues>[];
  item: ItemValues;
  onChange: (patch: ItemPatch) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
      {fields.map((field) => {
        const span = cn(field.full && "sm:col-span-2");
        const value = item[field.key];

        if (field.kind === "toggle") {
          return (
            <label
              key={field.key}
              className={cn("text-ink-2 flex items-center gap-2 text-sm", span)}
            >
              <Checkbox
                checked={value === true}
                onChange={(e) => {
                  const patch: ItemPatch = { [field.key]: e.target.checked };
                  if (e.target.checked) for (const key of field.clears ?? []) patch[key] = "";
                  onChange(patch);
                }}
              />
              {field.label}
            </label>
          );
        }

        const text = typeof value === "string" ? value : "";
        const set = (next: string) => onChange({ [field.key]: next });

        if (field.kind === "textarea") {
          return (
            <Field key={field.key} label={field.label} hint={field.hint} className={span}>
              <Textarea
                value={text}
                onChange={(e) => set(e.target.value)}
                placeholder={field.placeholder}
                rows={5}
              />
            </Field>
          );
        }

        const disabled = field.disabledBy ? item[field.disabledBy] === true : false;
        return (
          <Field key={field.key} label={field.label} hint={field.hint} className={span}>
            <Input
              value={disabled ? "" : text}
              onChange={(e) => set(e.target.value)}
              disabled={disabled}
              placeholder={
                disabled
                  ? field.disabledPlaceholder
                  : // Browsers without a month picker (Firefox) show a text box.
                    (field.placeholder ?? (field.kind === "month" ? "YYYY-MM" : undefined))
              }
              {...(field.kind === "month" && { type: "month" })}
              {...(field.kind === "url" && { inputMode: "url" as const, autoCapitalize: "off" })}
            />
          </Field>
        );
      })}
    </div>
  );
}
