/**
 * Where resumes are kept between visits: the browser's localStorage.
 *
 * Layout (version 3): one key per resume, holding its name, timestamps and
 * content, plus one key naming the resume that was open last. Separate keys
 * mean two tabs editing different resumes never overwrite each other's work,
 * and there is no index that could fall out of step with the resumes. Tabs
 * follow each other's saves through the `storage` event (see ResumeProvider).
 *
 * Older layouts kept a single resume under one key (v2, and v1 before it).
 * It is moved into the new layout as "My resume" and the old key removed.
 */
import { parseResume, SAMPLE_RESUME } from "@/lib/resume-reducer";
import type { ResumeData } from "@/types/resume";

const PREFIX = "resume-builder:v3:";
const RESUME_PREFIX = `${PREFIX}resume:`;
export const ACTIVE_KEY = `${PREFIX}active`;
/** Single-resume layouts, newest first. */
export const LEGACY_KEYS = ["resume-builder:resume:v2", "resume-builder:resume:v1"];

export const DEFAULT_NAME = "My resume";
export const UNTITLED_NAME = "Untitled resume";
export const MAX_NAME_LENGTH = 80;

export interface ResumeMeta {
  id: string;
  /** The user's label for this version, e.g. "Frontend roles". Not shown on the resume. */
  name: string;
  /** Milliseconds since the epoch. */
  createdAt: number;
  updatedAt: number;
}

export interface StoredResume extends ResumeMeta {
  resume: ResumeData;
}

/** The parts of the Web Storage API used here, so tests can pass a fake. */
export type KeyValueStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem" | "key" | "length"
>;

export const resumeKey = (id: string) => `${RESUME_PREFIX}${id}`;

/** The id of the resume stored under `key`, or null for any other key. */
export function resumeIdOfKey(key: string | null): string | null {
  return key?.startsWith(RESUME_PREFIX) ? key.slice(RESUME_PREFIX.length) : null;
}

/** A Storage kept in memory: for the landing page demo, and when localStorage is unavailable. */
export function memoryStorage(): KeyValueStorage {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, String(value)),
    removeItem: (key) => void map.delete(key),
    key: (index) => [...map.keys()][index] ?? null,
    get length() {
      return map.size;
    },
  };
}

/** Parses stored text, such as a `storage` event's new value; null when unreadable. */
export function parseJson(text: string | null): unknown {
  try {
    return text === null ? null : JSON.parse(text);
  } catch {
    return null;
  }
}

function readJson(storage: KeyValueStorage, key: string): unknown {
  try {
    return parseJson(storage.getItem(key));
  } catch {
    return null;
  }
}

/** Writes a value; false when storage refuses (quota exceeded, disabled). */
function writeJson(storage: KeyValueStorage, key: string, value: unknown): boolean {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const time = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : 0);

export function cleanName(name: string, fallback = UNTITLED_NAME): string {
  return name.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH) || fallback;
}

/** Validates one stored resume. Its content goes through `parseResume`. */
export function parseStoredResume(id: string, raw: unknown): StoredResume | null {
  if (!isRecord(raw)) return null;
  const resume = parseResume(raw.resume);
  if (!resume) return null;
  const createdAt = time(raw.createdAt);
  return {
    id,
    name: cleanName(typeof raw.name === "string" ? raw.name : "", DEFAULT_NAME),
    createdAt,
    updatedAt: time(raw.updatedAt) || createdAt,
    resume,
  };
}

export function readResume(storage: KeyValueStorage, id: string): StoredResume | null {
  return parseStoredResume(id, readJson(storage, resumeKey(id)));
}

export function saveResume(storage: KeyValueStorage, entry: StoredResume): boolean {
  const { id, ...rest } = entry;
  return writeJson(storage, resumeKey(id), rest);
}

export function deleteResume(storage: KeyValueStorage, id: string) {
  try {
    storage.removeItem(resumeKey(id));
  } catch {
    // Storage unavailable: nothing was saved there anyway.
  }
}

export function saveActiveId(storage: KeyValueStorage, id: string) {
  writeJson(storage, ACTIVE_KEY, id);
}

function storedIds(storage: KeyValueStorage): string[] {
  const ids: string[] = [];
  try {
    for (let i = 0; i < storage.length; i++) {
      const id = resumeIdOfKey(storage.key(i));
      if (id !== null) ids.push(id);
    }
  } catch {
    // Storage unavailable.
  }
  return ids;
}

export const toMeta = ({ id, name, createdAt, updatedAt }: ResumeMeta): ResumeMeta => ({
  id,
  name,
  createdAt,
  updatedAt,
});

/** The most recently edited of a non-empty list. */
export const mostRecent = <T extends ResumeMeta>(resumes: T[]): T =>
  resumes.reduce((latest, r) => (r.updatedAt > latest.updatedAt ? r : latest));

/** Oldest first, so the list keeps a stable order. */
export const byCreation = (a: ResumeMeta, b: ResumeMeta) =>
  a.createdAt - b.createdAt || a.id.localeCompare(b.id);

export interface LoadedLibrary {
  resumes: ResumeMeta[];
  active: StoredResume;
}

/**
 * Reads every saved resume and the one to open. On a first visit this is the
 * sample resume; data from the single-resume layouts is migrated.
 * `newId` and `now` are passed in so tests are deterministic.
 */
export function loadLibrary(
  storage: KeyValueStorage,
  { newId, now }: { newId: () => string; now: number }
): LoadedLibrary {
  const entries = storedIds(storage)
    .map((id) => readResume(storage, id))
    .filter((e): e is StoredResume => e !== null)
    .sort(byCreation);

  if (entries.length === 0) {
    const legacy = LEGACY_KEYS.map((key) => parseResume(readJson(storage, key))).find(Boolean);
    const entry: StoredResume = {
      id: newId(),
      name: DEFAULT_NAME,
      createdAt: now,
      updatedAt: now,
      resume: legacy ?? SAMPLE_RESUME,
    };
    // Remove the old key only once its content is safely stored in the new layout.
    if (saveResume(storage, entry) && legacy) {
      for (const key of LEGACY_KEYS) {
        try {
          storage.removeItem(key);
        } catch {
          // Ignore: the migrated copy is saved.
        }
      }
    }
    entries.push(entry);
  }

  const activeId = readJson(storage, ACTIVE_KEY);
  const active = entries.find((e) => e.id === activeId) ?? mostRecent(entries);
  return { resumes: entries.map(toMeta), active };
}
