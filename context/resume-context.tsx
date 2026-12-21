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
  mostRecent,
  parseJson,
  parseStoredResume,
  readResume,
  resumeIdOfKey,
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
  /**
   * Opens a resume and replaces its content, as one undo step (like opening a
   * file). False if it was deleted in another tab since this one listed it.
   */
  replaceResume: (id: string, content: ResumeData) => boolean;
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
  // For the storage listener, which is added once.
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });
  // Content just taken from another tab's save: it is already stored.
  const syncedRef = useRef<ResumeData | null>(null);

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
    // Writing it back could differ in key order only, and would still make
    // the other tab reset its undo history.
    if (resume === syncedRef.current) return;
    saveResume(storage, { ...active, resume });
  }, [state.ready, active, resume]);

  // Follow saves from other tabs (the browser fires `storage` only in the
  // tabs that didn't write). Without this, a tab left open on an older copy
  // would overwrite the newer one with its next edit. Which resume is open
  // stays per tab, so changes to the active-resume key are ignored.
  useEffect(() => {
    const storage = storageRef.current;
    if (!state.ready || !storage) return;

    const onStorage = (event: StorageEvent) => {
      // A memory fallback (storage blocked, or the landing page demo) never matches.
      if (event.storageArea !== storage) return;
      const id = resumeIdOfKey(event.key);
      if (id === null) return;
      const { resumes, activeId, history } = stateRef.current;

      if (event.newValue !== null) {
        const saved = parseStoredResume(id, parseJson(event.newValue));
        if (!saved) return;
        if (id === activeId) syncedRef.current = saved.resume;
        dispatchLibrary({ type: "SAVED_ELSEWHERE", payload: saved });
        return;
      }

      // Deleted in another tab.
      const deleted = resumes.find((r) => r.id === id);
      if (!deleted) return;
      const others = resumes.filter((r) => r.id !== id);
      if (id !== activeId) {
        dispatchLibrary({
          type: "DELETE",
          payload: { id, next: { id: activeId, resume: history.present } },
        });
      } else if (others.length > 0) {
        // Like deleting it here: open the most recently edited of the rest.
        const next = mostRecent(others);
        dispatchLibrary({
          type: "DELETE",
          payload: {
            id,
            next: { id: next.id, resume: readResume(storage, next.id)?.resume ?? EMPTY_RESUME },
          },
        });
      } else {
        // It is this tab's only resume: keep it, and save it again.
        saveResume(storage, { ...deleted, resume: history.present });
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [state.ready]);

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
      replaceResume(id, content) {
        if (id !== state.activeId) {
          const saved = readResume(storage(), id);
          if (!saved) return false;
          dispatchLibrary({ type: "OPEN", payload: saved });
        }
        // Applied after OPEN, so it lands in the opened resume's history.
        dispatch({ type: "LOAD", payload: content });
        return true;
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
        const next = mostRecent(others);
        deleteStoredResume(storage(), id);
        dispatchLibrary({
          type: "DELETE",
          payload: { id, next: { id: next.id, resume: savedContent(next.id) } },
        });
      },
    };
  }, [state.ready, state.resumes, state.activeId, active, resume, dispatch]);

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
