/**
 * Undo and redo: a history of resume states around `resumeReducer`.
 *
 * Typing into one field produces an action per keystroke; those are grouped
 * into a single step until the user pauses or moves to another field.
 * Like the resume reducer this one is pure: the caller passes the time.
 */
import { resumeReducer, type ResumeAction } from "@/lib/resume-reducer";
import type { ResumeData } from "@/types/resume";

/** Steps kept; older ones are dropped. */
export const HISTORY_LIMIT = 100;
/** A pause longer than this starts a new step, even in the same field. */
export const GROUP_PAUSE_MS = 1000;

export interface ResumeHistory {
  past: ResumeData[];
  present: ResumeData;
  future: ResumeData[];
  /** Group of the last edit (see `editGroup`) and when it happened. */
  lastGroup: string | null;
  lastAt: number;
}

export type HistoryAction =
  | { type: "APPLY"; action: ResumeAction; at: number }
  | { type: "UNDO" }
  | { type: "REDO" }
  /** Replaces the resume and forgets the history (restoring saved data). */
  | { type: "RESET"; payload: ResumeData };

export function createHistory(present: ResumeData): ResumeHistory {
  return { past: [], present, future: [], lastGroup: null, lastAt: 0 };
}

/** Resumes are plain JSON built by the same code, so their key order matches. */
export const sameContent = (a: ResumeData, b: ResumeData) =>
  JSON.stringify(a) === JSON.stringify(b);

const fields = (data: object) => Object.keys(data).sort().join(",");
const isText = (data: object) => Object.values(data).every((v) => typeof v === "string");

/**
 * Edits that belong to the same undo step while typing: text changes to the
 * same field(s). Toggles and structural changes are always their own step.
 */
export function editGroup(action: ResumeAction): string | null {
  switch (action.type) {
    case "UPDATE_PERSONAL_INFO":
      return `info:${fields(action.payload)}`;
    case "UPDATE_SECTION": {
      const { id, data } = action.payload;
      return isText(data) ? `section:${id}:${fields(data)}` : null;
    }
    case "UPDATE_ITEM": {
      const { sectionId, itemId, data } = action.payload;
      return isText(data) ? `item:${sectionId}:${itemId}:${fields(data)}` : null;
    }
    default:
      return null;
  }
}

export function historyReducer(history: ResumeHistory, action: HistoryAction): ResumeHistory {
  switch (action.type) {
    case "APPLY": {
      const next = resumeReducer(history.present, action.action);
      // The reducer returns a new object even for edits that change nothing
      // (moving an entry onto its own place); those must not become empty steps.
      if (next === history.present || sameContent(next, history.present)) return history;
      const group = editGroup(action.action);
      const continues =
        group !== null &&
        group === history.lastGroup &&
        action.at - history.lastAt <= GROUP_PAUSE_MS;
      return {
        // Continuing a group keeps the step's starting point in `past`.
        past: continues ? history.past : [...history.past, history.present].slice(-HISTORY_LIMIT),
        present: next,
        future: [],
        lastGroup: group,
        lastAt: action.at,
      };
    }
    case "UNDO": {
      const previous = history.past.at(-1);
      if (!previous) return history;
      return {
        past: history.past.slice(0, -1),
        present: previous,
        future: [history.present, ...history.future],
        lastGroup: null,
        lastAt: 0,
      };
    }
    case "REDO": {
      const [next, ...future] = history.future;
      if (!next) return history;
      return {
        past: [...history.past, history.present],
        present: next,
        future,
        lastGroup: null,
        lastAt: 0,
      };
    }
    case "RESET":
      return createHistory(action.payload);
    default:
      return history;
  }
}
