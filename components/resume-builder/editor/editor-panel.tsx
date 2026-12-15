"use client";

import { ChevronsDownUp, Palette, PencilLine } from "lucide-react";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tab, TabsList, TabsPanel, TabsRoot } from "@/components/ui/tabs";
import { useResume } from "@/context/resume-context";
import { SECTION_DEFS } from "@/lib/sections";
import { AddSectionMenu } from "./add-section-menu";
import { PersonalInfoCard } from "./personal-info-card";
import { SectionCard, sectionDomId } from "./section-card";
import { SortableList } from "./sortable";
import { DesignPanel } from "../design/design-panel";

/**
 * The left panel: what the resume says (Content) and how it looks (Design).
 * Both tabs stay mounted, so open cards and scroll positions survive
 * switching; each scrolls on its own below the tab bar.
 *
 * @param onShowPreview Switches to the preview on narrow screens, where it
 *   isn't shown beside the editor.
 */
export function EditorPanel({ onShowPreview }: { onShowPreview?: () => void }) {
  return (
    <TabsRoot defaultValue="content" className="bg-sidebar flex h-full flex-col">
      <div className="border-line shrink-0 border-b px-3 py-2 sm:px-4">
        <TabsList className="mx-auto max-w-[640px]" aria-label="Editor">
          <Tab value="content">
            <PencilLine aria-hidden />
            Content
          </Tab>
          <Tab value="design">
            <Palette aria-hidden />
            Design
          </Tab>
        </TabsList>
      </div>
      <TabsPanel value="content" keepMounted className="min-h-0 flex-1 overflow-y-auto">
        <ContentEditor />
      </TabsPanel>
      <TabsPanel value="design" keepMounted className="min-h-0 flex-1 overflow-y-auto">
        <DesignPanel onShowPreview={onShowPreview} />
      </TabsPanel>
    </TabsRoot>
  );
}

/** Personal details, then the resume's sections in order, then "Add section". */
function ContentEditor() {
  const { resume, dispatch } = useResume();
  const { sections } = resume;
  const [personalOpen, setPersonalOpen] = useState(true);
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(() => new Set());

  const setOpen = (id: string, open: boolean) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (open) next.add(id);
      else next.delete(id);
      return next;
    });

  const getLabel = useCallback(
    (id: string) => {
      const section = sections.find((s) => s.id === id);
      return section ? section.title || SECTION_DEFS[section.type].label : "section";
    },
    [sections]
  );

  const anyOpen = personalOpen || sections.some((s) => openIds.has(s.id));

  return (
    <div>
      <div className="mx-auto flex max-w-[640px] flex-col gap-3 p-3 sm:p-4">
        <PersonalInfoCard open={personalOpen} onOpenChange={setPersonalOpen} />

        <div className="mt-2 flex items-center justify-between gap-2 px-1">
          <div>
            <h2 className="text-muted m-0 text-xs font-semibold tracking-wide uppercase">
              Sections
            </h2>
            <p className="text-faint m-0 text-xs">Drag the handle to reorder.</p>
          </div>
          {anyOpen ? (
            <Button
              variant="ghost"
              size="xs"
              onClick={() => {
                setPersonalOpen(false);
                setOpenIds(new Set());
              }}
            >
              <ChevronsDownUp className="size-3.5" aria-hidden />
              Collapse all
            </Button>
          ) : null}
        </div>

        {sections.length === 0 ? (
          <p className="border-line-strong text-muted m-0 rounded-lg border border-dashed px-4 py-6 text-center text-sm">
            Your resume has no sections yet. Add one below.
          </p>
        ) : (
          <SortableList
            ids={sections.map((s) => s.id)}
            getLabel={getLabel}
            onMove={(id, toIndex) => dispatch({ type: "MOVE_SECTION", payload: { id, toIndex } })}
            className="flex flex-col gap-3"
          >
            {sections.map((section, index) => (
              <SectionCard
                key={section.id}
                section={section}
                index={index}
                count={sections.length}
                open={openIds.has(section.id)}
                onOpenChange={(open) => setOpen(section.id, open)}
              />
            ))}
          </SortableList>
        )}

        <AddSectionMenu
          onAdded={(id) => {
            setOpen(id, true);
            // The new card is in the DOM by the next frame.
            requestAnimationFrame(() =>
              document
                .getElementById(sectionDomId(id))
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            );
          }}
        />
      </div>
    </div>
  );
}
