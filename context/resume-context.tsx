"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  type Dispatch,
  type ReactNode,
} from "react";
import { newId } from "@/lib/resume-format";
import { activeMeta, initialLibrary, libraryReducer } from "@/lib/resume-library";
import { EMPTY_RESUME, type ResumeAction } from "@/lib/resume-reducer";
import {
  cleanName,
  deleteResume as deleteStoredResume,
  loadLibrary,
  memoryStorage,
  readResume,
  saveActiveId,
  saveResume,
  type KeyValueStorage,
  type ResumeMeta,
} from "@/lib/resume-storage";
import type { ResumeData } from "@/types/resume";

interface ResumeContextValue {
  resume: ResumeData;
  /** Applies an edit; it can be undone. */
  dispatch: Dispatch<ResumeAction>;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

interface LibraryContextValue {
  /** False until saved resumes have been read; a resume created before then would be lost. */
  ready: boolean;
  /** Oldest first. */
  resumes: ResumeMeta[];
  active: ResumeMeta;
  openResume: (id: string) => void;
  /** Adds a resume and opens it: blank, a copy of the open one, or the given content. */
  createResume: (name: string, from: "blank" | "copy" | ResumeData) => void;
  renameResume: (id: string, name: string) => void;
  /** Does nothing for the last remaining resume. */
  deleteResume: (id: string) => void;
}

const ResumeContext = createContext<ResumeContextValue | null>(null);
const LibraryContext = createContext<LibraryContextValue | null>(null);

function browserStorage(): KeyValueStorage {
  try {
    const storage = window.localStorage;
    void storage.length; // Throws when storage is blocked.
    return storage;
  } catch {
    // Private mode or blocked cookies: work in memory for this visit.
    return memoryStorage();
  }
}

/**
 * Holds the user's resumes and the open one's undo history.
 *
 * @param persist Save edits to localStorage and restore them on the next
 *   visit. Disable for read-only demos such as the landing page showcase.
 */
export function ResumeProvider({
  children,
  persist = true,
}: {
  children: ReactNode;
  persist?: boolean;
}) {
  const [state, dispatchLibrary] = useReducer(libraryReducer, undefined, initialLibrary);
  // Set once storage has been read; window doesn't exist while prerendering.
  const storageRef = useRef<KeyValueStorage | null>(null);
  const resume = state.history.present;
  const active = activeMeta(state);

  // Pages are prerendered, so storage can only be read after hydration.
  // A layout effect applies it before the first paint, avoiding a flash of
  // the sample resume.
  useLayoutEffect(() => {
    const storage = persist ? browserStorage() : memoryStorage();
    storageRef.current = storage;
    dispatchLibrary({
      type: "RESTORE",
      payload: loadLibrary(storage, { newId, now: Date.now() }),
    });
  }, [persist]);

  // Only the open resume changes, so only it is written.
  useEffect(() => {
    const storage = storageRef.current;
    if (!state.ready || !storage) return;
    saveResume(storage, { ...active, resume });
  }, [state.ready, active, resume]);

  useEffect(() => {
    const storage = storageRef.current;
    if (state.ready && storage) saveActiveId(storage, state.activeId);
  }, [state.ready, state.activeId]);

  // The time is read here, not in the reducers, which must stay pure.
  const dispatch = useCallback(
    (action: ResumeAction) =>
      dispatchLibrary({
        type: "EDIT",
        payload: { type: "APPLY", action, at: Date.now() },
        at: Date.now(),
      }),
    []
  );
  const undo = useCallback(
    () => dispatchLibrary({ type: "EDIT", payload: { type: "UNDO" }, at: Date.now() }),
    []
  );
  const redo = useCallback(
    () => dispatchLibrary({ type: "EDIT", payload: { type: "REDO" }, at: Date.now() }),
    []
  );

  const canUndo = state.history.past.length > 0;
  const canRedo = state.history.future.length > 0;
  const resumeValue = useMemo(
    () => ({ resume, dispatch, undo, redo, canUndo, canRedo }),
    [resume, dispatch, undo, redo, canUndo, canRedo]
  );

  const libraryValue = useMemo((): LibraryContextValue => {
    const storage = () => storageRef.current ?? memoryStorage();
    const savedContent = (id: string) => readResume(storage(), id)?.resume ?? EMPTY_RESUME;

    return {
      ready: state.ready,
      resumes: state.resumes,
      active,
      openResume(id) {
        if (id === state.activeId) return;
        const saved = readResume(storage(), id);
        if (saved) {
          dispatchLibrary({ type: "OPEN", payload: saved });
          return;
        }
        // Deleted in another tab since this one listed it. Opening it would
        // save it again (blank, or from this tab's history), so drop it.
        dispatchLibrary({
          type: "DELETE",
          payload: { id, next: { id: state.activeId, resume } },
        });
      },
      createResume(name, from) {
        const now = Date.now();
        dispatchLibrary({
          type: "CREATE",
          payload: {
            id: newId(),
            name: cleanName(name),
            createdAt: now,
            updatedAt: now,
            resume: from === "copy" ? resume : from === "blank" ? EMPTY_RESUME : from,
          },
        });
      },
      renameResume(id, name) {
        const clean = cleanName(name);
        dispatchLibrary({ type: "RENAME", payload: { id, name: clean } });
        // The open resume is saved by the effect above; others are saved here.
        if (id !== state.activeId) {
          const stored = readResume(storage(), id);
          if (stored) saveResume(storage(), { ...stored, name: clean });
        }
      },
      deleteResume(id) {
        const others = state.resumes.filter((r) => r.id !== id);
        if (others.length === 0) return;
        // Deleting the open resume opens the most recently edited of the rest.
        const next = others.reduce((a, b) => (b.updatedAt > a.updatedAt ? b : a));
        deleteStoredResume(storage(), id);
        dispatchLibrary({
          type: "DELETE",
          payload: { id, next: { id: next.id, resume: savedContent(next.id) } },
        });
      },
    };
  }, [state.ready, state.resumes, state.activeId, active, resume]);

  return (
    <LibraryContext.Provider value={libraryValue}>
      <ResumeContext.Provider value={resumeValue}>{children}</ResumeContext.Provider>
    </LibraryContext.Provider>
  );
}

export function useResume() {
  const ctx = useContext(ResumeContext);
  if (!ctx) throw new Error("useResume must be used within a ResumeProvider");
  return ctx;
}

export function useResumeLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useResumeLibrary must be used within a ResumeProvider");
  return ctx;
}
