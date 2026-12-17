/**
 * The user's resumes: their names, which one is open, and the open one's undo
 * history. Pure like the other reducers: callers create ids, read the time
 * and load content from storage, then pass them in.
 */
import {
  createHistory,
  historyReducer,
  type HistoryAction,
  sameContent,
  type ResumeHistory,
} from "@/lib/resume-history";
import { SAMPLE_RESUME } from "@/lib/resume-reducer";
import { byCreation, DEFAULT_NAME, type ResumeMeta, type StoredResume } from "@/lib/resume-storage";
import type { ResumeData } from "@/types/resume";

export interface LibraryState {
  /** False until saved resumes have been read; nothing is saved before. */
  ready: boolean;
  /** Oldest first. Never empty. */
  resumes: ResumeMeta[];
  activeId: string;
  /** The open resume. */
  history: ResumeHistory;
  /** Undo histories of other resumes opened during this visit. */
  stashed: Record<string, ResumeHistory>;
}

export type LibraryAction =
  | { type: "RESTORE"; payload: { resumes: ResumeMeta[]; active: StoredResume } }
  /** An edit, undo or redo in the open resume. */
  | { type: "EDIT"; payload: Exclude<HistoryAction, { type: "RESET" }>; at: number }
  /**
   * Switches to a resume, given its saved copy. Its undo history from earlier
   * in this visit is restored, unless another tab has saved it since.
   */
  | { type: "OPEN"; payload: StoredResume }
  /** Adds a resume (blank, a copy, …) and opens it. */
  | { type: "CREATE"; payload: StoredResume }
  | { type: "RENAME"; payload: { id: string; name: string } }
  /**
   * Another tab saved a resume: a new one is listed, a known one takes the
   * saved name and content. When the content changed, its undo history is
   * dropped: undoing would bring back the version the other tab replaced.
   */
  | { type: "SAVED_ELSEWHERE"; payload: StoredResume }
  /** Removes a resume. Deleting the open one opens `next`. */
  | { type: "DELETE"; payload: { id: string; next: { id: string; resume: ResumeData } } };

export function initialLibrary(): LibraryState {
  return {
    ready: false,
    resumes: [{ id: "initial", name: DEFAULT_NAME, createdAt: 0, updatedAt: 0 }],
    activeId: "initial",
    history: createHistory(SAMPLE_RESUME),
    stashed: {},
  };
}

function without<T>(record: Record<string, T>, key: string): Record<string, T> {
  const copy = { ...record };
  delete copy[key];
  return copy;
}

function open(state: LibraryState, id: string, resume: ResumeData): LibraryState {
  if (id === state.activeId) return state;
  return {
    ...state,
    activeId: id,
    history: state.stashed[id] ?? createHistory(resume),
    stashed: { ...without(state.stashed, id), [state.activeId]: state.history },
  };
}

export function libraryReducer(state: LibraryState, action: LibraryAction): LibraryState {
  switch (action.type) {
    case "RESTORE": {
      const { resumes, active } = action.payload;
      return {
        ready: true,
        resumes,
        activeId: active.id,
        history: createHistory(active.resume),
        stashed: {},
      };
    }
    case "EDIT": {
      const history = historyReducer(state.history, action.payload);
      if (history === state.history) return state;
      const changed = history.present !== state.history.present;
      return {
        ...state,
        history,
        resumes: changed
          ? state.resumes.map((r) => (r.id === state.activeId ? { ...r, updatedAt: action.at } : r))
          : state.resumes,
      };
    }
    case "OPEN": {
      const { resume, ...saved } = action.payload;
      const known = state.resumes.find((r) => r.id === saved.id);
      if (!known || saved.id === state.activeId) return state;
      // A newer saved copy means another tab edited it: the kept history is
      // stale, and restoring it would overwrite that tab's work.
      const stashed =
        saved.updatedAt > known.updatedAt ? without(state.stashed, saved.id) : state.stashed;
      return open(
        {
          ...state,
          stashed,
          // The saved name may come from a rename in another tab.
          resumes: state.resumes.map((r) =>
            r.id === saved.id
              ? { ...r, name: saved.name, updatedAt: Math.max(r.updatedAt, saved.updatedAt) }
              : r
          ),
        },
        saved.id,
        resume
      );
    }
    case "CREATE": {
      const { resume, ...meta } = action.payload;
      if (state.resumes.some((r) => r.id === meta.id)) return state;
      return open({ ...state, resumes: [...state.resumes, meta] }, meta.id, resume);
    }
    case "RENAME": {
      const { id, name } = action.payload;
      return {
        ...state,
        resumes: state.resumes.map((r) => (r.id === id ? { ...r, name } : r)),
      };
    }
    case "SAVED_ELSEWHERE": {
      const { resume, ...saved } = action.payload;
      if (!state.ready) return state;
      if (!state.resumes.some((r) => r.id === saved.id)) {
        return { ...state, resumes: [...state.resumes, saved].sort(byCreation) };
      }
      const resumes = state.resumes.map((r) => (r.id === saved.id ? saved : r));
      if (saved.id !== state.activeId) {
        const kept = state.stashed[saved.id];
        const stale = kept && !sameContent(kept.present, resume);
        return {
          ...state,
          resumes,
          stashed: stale ? without(state.stashed, saved.id) : state.stashed,
        };
      }
      // A rename saves the same content: the undo history still applies.
      if (sameContent(resume, state.history.present)) return { ...state, resumes };
      return { ...state, resumes, history: createHistory(resume) };
    }
    case "DELETE": {
      const { id, next } = action.payload;
      const resumes = state.resumes.filter((r) => r.id !== id);
      if (resumes.length === state.resumes.length || resumes.length === 0) return state;
      const stashed = without(state.stashed, id);
      if (id !== state.activeId) return { ...state, resumes, stashed };
      if (!resumes.some((r) => r.id === next.id)) return state;
      return {
        ...state,
        resumes,
        activeId: next.id,
        history: stashed[next.id] ?? createHistory(next.resume),
        stashed: without(stashed, next.id),
      };
    }
    default:
      return state;
  }
}

export const activeMeta = (state: LibraryState) =>
  state.resumes.find((r) => r.id === state.activeId) ?? state.resumes[0];
