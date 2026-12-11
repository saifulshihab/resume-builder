"use client";

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  type Dispatch,
  type ReactNode,
} from "react";
import { SAMPLE_RESUME, parseResume, resumeReducer, type ResumeAction } from "@/lib/resume-reducer";
import type { ResumeData } from "@/types/resume";

const STORAGE_KEY = "resume-builder:resume:v2";
/** Fixed-section format; read once, migrated, then removed. */
const LEGACY_STORAGE_KEY = "resume-builder:resume:v1";

interface ResumeContextValue {
  resume: ResumeData;
  dispatch: Dispatch<ResumeAction>;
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
  const [resume, dispatch] = useReducer(resumeReducer, SAMPLE_RESUME);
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
    if (stored) dispatch({ type: "LOAD", payload: stored });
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

  const value = useMemo(() => ({ resume, dispatch }), [resume]);
  return <ResumeContext.Provider value={value}>{children}</ResumeContext.Provider>;
}

export function useResume() {
  const ctx = useContext(ResumeContext);
  if (!ctx) throw new Error("useResume must be used within a ResumeProvider");
  return ctx;
}
