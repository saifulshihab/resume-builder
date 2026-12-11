"use client";

import { ArrowDown, ArrowUp, EllipsisVertical, Eye, EyeOff, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, Input, Textarea } from "@/components/ui/field";
import { MenuItem, MenuPopup, MenuRoot, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { Tooltip } from "@/components/ui/tooltip";
import { useResume } from "@/context/resume-context";
import { SECTION_DEFS } from "@/lib/sections";
import type { ResumeSection } from "@/types/resume";
import { EditorCard } from "./editor-card";
import { ListSectionEditor } from "./list-section-editor";
import { SECTION_ICONS } from "./section-icons";
import { DragHandle, useSortableItem } from "./sortable";

export function sectionDomId(id: string) {
  return `section-${id}`;
}

function sectionMeta(section: ResumeSection): string {
  const def = SECTION_DEFS[section.type];
  if (section.type === "summary") {
    const words = section.content.trim().split(/\s+/).filter(Boolean).length;
    return words ? `${words} words` : "Empty";
  }
  const n = section.items.length;
  return n === 0
    ? "No entries"
    : `${n} ${n === 1 ? "entry" : "entries"}${def.label !== section.title ? ` · ${def.label}` : ""}`;
}

export function SectionCard({
  section,
  index,
  count,
  open,
  onOpenChange,
}: {
  section: ResumeSection;
  index: number;
  count: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { dispatch } = useResume();
  const { setNodeRef, style, handleProps, isDragging } = useSortableItem(section.id);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const Icon = SECTION_ICONS[section.type];
  const title = section.title.trim() || SECTION_DEFS[section.type].label;

  const update = (data: { title?: string; hidden?: boolean; content?: string }) =>
    dispatch({ type: "UPDATE_SECTION", payload: { id: section.id, data } });
  const move = (toIndex: number) =>
    dispatch({ type: "MOVE_SECTION", payload: { id: section.id, toIndex } });

  return (
    <>
      <EditorCard
        id={sectionDomId(section.id)}
        nodeRef={setNodeRef}
        style={style}
        dragging={isDragging}
        open={open}
        onOpenChange={onOpenChange}
        dimmed={section.hidden}
        handle={<DragHandle label={`Reorder ${title} section`} {...handleProps} />}
        icon={<Icon />}
        title={title}
        meta={section.hidden ? "Hidden from resume" : sectionMeta(section)}
        actions={
          <>
            <Tooltip content={section.hidden ? "Show on resume" : "Hide from resume"}>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`${section.hidden ? "Show" : "Hide"} ${title} on resume`}
                aria-pressed={section.hidden}
                onClick={() => update({ hidden: !section.hidden })}
                className={section.hidden ? "text-accent" : "text-faint"}
              >
                {section.hidden ? (
                  <EyeOff className="size-4" aria-hidden />
                ) : (
                  <Eye className="size-4" aria-hidden />
                )}
              </Button>
            </Tooltip>
            <MenuRoot>
              <MenuTrigger
                render={
                  <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${title}`} />
                }
              >
                <EllipsisVertical className="size-4" aria-hidden />
              </MenuTrigger>
              <MenuPopup align="end">
                <MenuItem disabled={index === 0} onClick={() => move(index - 1)}>
                  <ArrowUp aria-hidden />
                  Move up
                </MenuItem>
                <MenuItem disabled={index === count - 1} onClick={() => move(index + 1)}>
                  <ArrowDown aria-hidden />
                  Move down
                </MenuItem>
                <MenuSeparator />
                <MenuItem tone="danger" onClick={() => setConfirmDelete(true)}>
                  <Trash2 aria-hidden />
                  Delete section
                </MenuItem>
              </MenuPopup>
            </MenuRoot>
          </>
        }
      >
        <Field label="Section heading">
          <Input
            value={section.title}
            onChange={(e) => update({ title: e.target.value })}
            placeholder={SECTION_DEFS[section.type].defaultTitle}
          />
        </Field>
        {section.type === "summary" ? (
          <Field
            label="Summary"
            hint="Aim for 2–4 sentences highlighting your experience and value. Line breaks are kept."
          >
            <Textarea
              value={section.content}
              onChange={(e) => update({ content: e.target.value })}
              placeholder="Write a brief summary of your professional background and key achievements…"
              rows={6}
            />
          </Field>
        ) : (
          <ListSectionEditor section={section} />
        )}
      </EditorCard>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete “${title}”?`}
        body="The section and everything in it will be removed from your resume. To keep the content but leave it off the resume, hide the section instead."
        confirmLabel="Delete section"
        onConfirm={() => dispatch({ type: "REMOVE_SECTION", payload: { id: section.id } })}
      />
    </>
  );
}
