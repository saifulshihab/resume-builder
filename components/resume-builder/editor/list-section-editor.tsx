"use client";

import { ArrowDown, ArrowUp, Copy, EllipsisVertical, Plus, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { MenuItem, MenuPopup, MenuRoot, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { useResume } from "@/context/resume-context";
import { formatDateRange } from "@/lib/resume-format";
import { getListDef, type FieldDef } from "@/lib/sections";
import { newId } from "@/lib/resume-format";
import type { ListSection, SectionItem } from "@/types/resume";
import { EditorCard } from "./editor-card";
import { ItemFields } from "./item-fields";
import { DragHandle, SortableList, useSortableItem } from "./sortable";

type ItemValues = Record<string, string | boolean>;

/** The sortable list of entries inside a section, plus "Add …". */
export function ListSectionEditor({ section }: { section: ListSection }) {
  const { dispatch } = useResume();
  const def = getListDef(section.type);
  const [openItemId, setOpenItemId] = useState<string | null>(null);

  const labelOf = useCallback(
    (item: SectionItem) =>
      (def.itemLabel as (i: SectionItem) => string)(item) || `Untitled ${def.itemNoun}`,
    [def]
  );
  const getLabel = useCallback(
    (id: string) => {
      const item = (section.items as SectionItem[]).find((i) => i.id === id);
      return item ? labelOf(item) : def.itemNoun;
    },
    [section.items, labelOf, def.itemNoun]
  );

  const addItem = () => {
    const itemId = newId();
    dispatch({ type: "ADD_ITEM", payload: { sectionId: section.id, itemId } });
    setOpenItemId(itemId);
  };

  const items = section.items as SectionItem[];

  return (
    <div className="flex flex-col gap-2">
      {items.length === 0 ? (
        <p className="border-line text-muted m-0 rounded-md border border-dashed px-3 py-4 text-center text-xs">
          No {def.itemNoun} entries yet.
        </p>
      ) : (
        <SortableList
          ids={items.map((i) => i.id)}
          getLabel={getLabel}
          onMove={(itemId, toIndex) =>
            dispatch({ type: "MOVE_ITEM", payload: { sectionId: section.id, itemId, toIndex } })
          }
          className="flex flex-col gap-2"
        >
          {items.map((item, index) => (
            <ItemCard
              key={item.id}
              sectionId={section.id}
              item={item}
              index={index}
              count={items.length}
              label={labelOf(item)}
              fields={def.fields as unknown as FieldDef<ItemValues>[]}
              open={openItemId === item.id}
              onOpenChange={(open) => setOpenItemId(open ? item.id : null)}
              onDuplicated={setOpenItemId}
            />
          ))}
        </SortableList>
      )}
      <Button variant="dashed" size="sm" className="justify-center" onClick={addItem}>
        <Plus className="size-4" aria-hidden />
        Add {def.itemNoun}
      </Button>
    </div>
  );
}

function ItemCard({
  sectionId,
  item,
  index,
  count,
  label,
  fields,
  open,
  onOpenChange,
  onDuplicated,
}: {
  sectionId: string;
  item: SectionItem;
  index: number;
  count: number;
  label: string;
  fields: FieldDef<ItemValues>[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDuplicated: (id: string) => void;
}) {
  const { dispatch } = useResume();
  const { setNodeRef, style, handleProps, isDragging } = useSortableItem(item.id);
  const values = item as unknown as ItemValues;
  const dates =
    "startDate" in item
      ? formatDateRange(item.startDate, item.endDate, "current" in item && item.current)
      : "";

  const move = (toIndex: number) =>
    dispatch({ type: "MOVE_ITEM", payload: { sectionId, itemId: item.id, toIndex } });

  return (
    <EditorCard
      variant="item"
      nodeRef={setNodeRef}
      style={style}
      dragging={isDragging}
      open={open}
      onOpenChange={onOpenChange}
      handle={<DragHandle label={`Reorder ${label}`} {...handleProps} />}
      title={label}
      meta={dates || undefined}
      actions={
        <MenuRoot>
          <MenuTrigger
            render={<Button variant="ghost" size="icon-xs" aria-label={`Actions for ${label}`} />}
          >
            <EllipsisVertical className="size-4" aria-hidden />
          </MenuTrigger>
          <MenuPopup align="end">
            <MenuItem
              onClick={() => {
                const newItemId = newId();
                dispatch({
                  type: "DUPLICATE_ITEM",
                  payload: { sectionId, itemId: item.id, newItemId },
                });
                onDuplicated(newItemId);
              }}
            >
              <Copy aria-hidden />
              Duplicate
            </MenuItem>
            <MenuItem disabled={index === 0} onClick={() => move(index - 1)}>
              <ArrowUp aria-hidden />
              Move up
            </MenuItem>
            <MenuItem disabled={index === count - 1} onClick={() => move(index + 1)}>
              <ArrowDown aria-hidden />
              Move down
            </MenuItem>
            <MenuSeparator />
            <MenuItem
              tone="danger"
              onClick={() =>
                dispatch({ type: "REMOVE_ITEM", payload: { sectionId, itemId: item.id } })
              }
            >
              <Trash2 aria-hidden />
              Delete
            </MenuItem>
          </MenuPopup>
        </MenuRoot>
      }
    >
      <ItemFields
        fields={fields}
        item={values}
        onChange={(data) =>
          dispatch({ type: "UPDATE_ITEM", payload: { sectionId, itemId: item.id, data } })
        }
      />
    </EditorCard>
  );
}
