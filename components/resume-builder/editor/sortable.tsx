"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useId, useMemo, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const MODIFIERS = [restrictToVerticalAxis, restrictToParentElement];

/**
 * A vertical list whose children (using `useSortableItem`) can be reordered
 * by dragging their handle with a mouse, by touch (press and hold), or with
 * the keyboard (focus the handle, Space, arrow keys, Space).
 *
 * Lists can be nested: each list has its own context, so dragging an entry
 * never moves its section.
 */
export function SortableList({
  ids,
  onMove,
  getLabel,
  children,
  className,
}: {
  ids: string[];
  /** Called once per drop with the dragged id and its new index. */
  onMove: (id: string, toIndex: number) => void;
  /** Spoken by screen readers while dragging, e.g. "Experience". */
  getLabel: (id: string) => string;
  children: ReactNode;
  className?: string;
}) {
  // A stable id keeps dnd-kit's generated aria ids identical on the server
  // and client, avoiding a hydration mismatch.
  const id = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const announcements = useMemo<Announcements>(() => {
    const name = (value: UniqueIdentifier) => getLabel(String(value));
    const position = (value: UniqueIdentifier | undefined) =>
      value === undefined ? "" : `position ${ids.indexOf(String(value)) + 1} of ${ids.length}`;
    return {
      onDragStart: ({ active }) => `Picked up ${name(active.id)}, ${position(active.id)}.`,
      onDragOver: ({ active, over }) =>
        over ? `${name(active.id)} moved to ${position(over.id)}.` : undefined,
      onDragEnd: ({ active, over }) =>
        over
          ? `${name(active.id)} dropped at ${position(over.id)}.`
          : `${name(active.id)} dropped.`,
      onDragCancel: ({ active }) => `Moving ${name(active.id)} cancelled.`,
    };
  }, [getLabel, ids]);

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onMove(String(active.id), ids.indexOf(String(over.id)));
  };

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={MODIFIERS}
      accessibility={{ announcements }}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div className={className}>{children}</div>
      </SortableContext>
    </DndContext>
  );
}

/** Wires an element into the surrounding `SortableList`. */
export function useSortableItem(id: string) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });
  return {
    setNodeRef,
    isDragging,
    style: {
      transform: CSS.Translate.toString(transform),
      transition,
      // Keep the dragged element above its neighbours.
      position: "relative" as const,
      zIndex: isDragging ? 10 : undefined,
    },
    /** Spread on the drag handle; only the handle starts a drag. */
    handleProps: { ref: setActivatorNodeRef, ...attributes, ...listeners },
  };
}

export function DragHandle({
  label,
  className,
  ...props
}: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "text-faint hover:bg-hover hover:text-ink-2 flex size-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm transition-colors active:cursor-grabbing",
        className
      )}
      {...props}
    >
      <GripVertical className="size-4" aria-hidden />
    </button>
  );
}
