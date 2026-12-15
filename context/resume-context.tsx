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
import { SAMPLE_RESUME, parseResume, type ResumeAction } from "@/lib/resume-reducer";
import { createHistory, historyReducer } from "@/lib/resume-history";
import type { ResumeData } from "@/types/resume";

const STORAGE_KEY = "resume-builder:resume:v2";
/** Fixed-section format; read once, migrated, then removed. */
const LEGACY_STORAGE_KEY = "resume-builder:resume:v1";

interface ResumeContextValue {
  resume: ResumeData;
  /** Applies an edit; it can be undone. */
  dispatch: Dispatch<ResumeAction>;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const ResumeContext = createContext<ResumeContextValue | null>(null);

function readStoredResume(): ResumeData | null {
  try {
    const stored =
      window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_STORAGE_KEY);
    return stored ? parseResume(JSON.parse(stored)) : null;
  } catch {
    // Storage disabled (private mode, blocked cookies) or corrupt JSON.
    return null;
  }
}

/**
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
  const [history, dispatchHistory] = useReducer(historyReducer, SAMPLE_RESUME, createHistory);
  const resume = history.present;
  // The time is read here, not in the reducer, which must stay pure.
  const dispatch = useCallback(
    (action: ResumeAction) => dispatchHistory({ type: "APPLY", action, at: Date.now() }),
    []
  );
  const undo = useCallback(() => dispatchHistory({ type: "UNDO" }), []);
  const redo = useCallback(() => dispatchHistory({ type: "REDO" }), []);
  // undefined: storage not read yet. ResumeData: restored, waiting for it to
  // reach state. null: in sync, save every change.
  const pendingRestore = useRef<ResumeData | null | undefined>(undefined);

  // Pages are prerendered, so storage can only be read after hydration.
  // A layout effect applies it before the first paint, avoiding a flash of
  // the sample resume.
  useLayoutEffect(() => {
    if (!persist) return;
    const stored = readStoredResume();
    pendingRestore.current = stored;
    // Not an undo step: undo shouldn't bring back the sample.
    if (stored) dispatchHistory({ type: "RESET", payload: stored });
  }, [persist]);

  useEffect(() => {
    if (!persist || pendingRestore.current === undefined) return;
    if (pendingRestore.current) {
      // Don't overwrite storage with the pre-restore render's state.
      if (resume !== pendingRestore.current) return;
      // Restored: fall through and save once, which writes migrated data in
      // the current format.
      pendingRestore.current = null;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(resume));
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Quota exceeded or storage unavailable: keep working in memory.
    }
  }, [persist, resume]);

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;
  const value = useMemo(
    () => ({ resume, dispatch, undo, redo, canUndo, canRedo }),
    [resume, dispatch, undo, redo, canUndo, canRedo]
  );
  return <ResumeContext.Provider value={value}>{children}</ResumeContext.Provider>;
}

export function useResume() {
  const ctx = useContext(ResumeContext);
  if (!ctx) throw new Error("useResume must be used within a ResumeProvider");
  return ctx;
}
