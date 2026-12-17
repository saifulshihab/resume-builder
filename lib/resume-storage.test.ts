import { describe, expect, it } from "vitest";
import { EMPTY_RESUME, SAMPLE_RESUME } from "./resume-reducer";
import {
  ACTIVE_KEY,
  DEFAULT_NAME,
  LEGACY_KEYS,
  cleanName,
  deleteResume,
  loadLibrary,
  memoryStorage,
  mostRecent,
  parseJson,
  readResume,
  resumeIdOfKey,
  resumeKey,
  saveResume,
  type KeyValueStorage,
  type StoredResume,
} from "./resume-storage";

const ids = () => {
  let n = 0;
  return () => `id${++n}`;
};
const load = (storage: KeyValueStorage, now = 1000) => loadLibrary(storage, { newId: ids(), now });
const entry = (id: string, over: Partial<StoredResume> = {}): StoredResume => ({
  id,
  name: id.toUpperCase(),
  createdAt: 1,
  updatedAt: 1,
  resume: EMPTY_RESUME,
  ...over,
});
const keys = (storage: KeyValueStorage) =>
  Array.from({ length: storage.length }, (_, i) => storage.key(i)).sort();

describe("loadLibrary", () => {
  it("starts with the sample resume on a first visit, and saves it", () => {
    const storage = memoryStorage();
    const { resumes, active } = load(storage);
    expect(resumes).toEqual([{ id: "id1", name: DEFAULT_NAME, createdAt: 1000, updatedAt: 1000 }]);
    expect(active.resume).toBe(SAMPLE_RESUME);
    expect(readResume(storage, "id1")?.resume).toEqual(SAMPLE_RESUME);
  });

  it("moves a version 2 resume into the new layout and removes the old key", () => {
    const storage = memoryStorage();
    const mine = { ...SAMPLE_RESUME, personalInfo: { ...SAMPLE_RESUME.personalInfo, name: "Me" } };
    storage.setItem(LEGACY_KEYS[0], JSON.stringify(mine));
    const { resumes, active } = load(storage);
    expect(resumes.map((r) => r.name)).toEqual([DEFAULT_NAME]);
    expect(active.resume).toEqual(mine);
    expect(keys(storage)).toEqual([resumeKey("id1")]);
    // Loading again reads the new layout and keeps the same resume.
    expect(load(storage).active).toEqual(active);
  });

  it("migrates the version 1 layout through parseResume", () => {
    const storage = memoryStorage();
    storage.setItem(
      LEGACY_KEYS[1],
      JSON.stringify({ personalInfo: { name: "Old" }, summary: "Hi" })
    );
    const { active } = load(storage);
    expect(active.resume.personalInfo.name).toBe("Old");
    expect(active.resume.sections[0]).toMatchObject({ type: "summary", content: "Hi" });
    expect(storage.getItem(LEGACY_KEYS[1])).toBeNull();
  });

  it("prefers version 2 when both old keys exist", () => {
    const storage = memoryStorage();
    storage.setItem(
      LEGACY_KEYS[0],
      JSON.stringify({ ...EMPTY_RESUME, personalInfo: { name: "New" } })
    );
    storage.setItem(LEGACY_KEYS[1], JSON.stringify({ personalInfo: { name: "Old" } }));
    expect(load(storage).active.resume.personalInfo.name).toBe("New");
    expect(keys(storage)).toEqual([resumeKey("id1")]);
  });

  it("keeps the old key when the new copy can't be saved", () => {
    const storage = memoryStorage();
    storage.setItem(LEGACY_KEYS[0], JSON.stringify(SAMPLE_RESUME));
    const full: KeyValueStorage = {
      ...storage,
      getItem: (k) => storage.getItem(k),
      removeItem: (k) => storage.removeItem(k),
      key: (i) => storage.key(i),
      get length() {
        return storage.length;
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(load(full).active.resume).toEqual(SAMPLE_RESUME);
    expect(storage.getItem(LEGACY_KEYS[0])).not.toBeNull();
  });

  it("lists saved resumes oldest first and opens the last active one", () => {
    const storage = memoryStorage();
    saveResume(storage, entry("b", { createdAt: 20, updatedAt: 50 }));
    saveResume(storage, entry("a", { createdAt: 10, updatedAt: 90 }));
    saveResume(storage, entry("c", { createdAt: 30, updatedAt: 30 }));
    storage.setItem(ACTIVE_KEY, JSON.stringify("c"));
    const { resumes, active } = load(storage);
    expect(resumes.map((r) => r.id)).toEqual(["a", "b", "c"]);
    expect(active.id).toBe("c");

    // Without a valid active id, the most recently edited one opens.
    storage.setItem(ACTIVE_KEY, JSON.stringify("gone"));
    expect(load(storage).active.id).toBe("a");
  });

  it("skips unreadable entries and ignores other keys", () => {
    const storage = memoryStorage();
    saveResume(storage, entry("ok"));
    storage.setItem(resumeKey("broken"), "{not json");
    storage.setItem(resumeKey("empty"), JSON.stringify({ name: "x" }));
    storage.setItem("someone-else", "1");
    expect(load(storage).resumes.map((r) => r.id)).toEqual(["ok"]);
    // Unreadable data is left alone, not overwritten.
    expect(storage.getItem(resumeKey("broken"))).toBe("{not json");
  });
});

describe("stored resumes", () => {
  it("round-trip, coercing bad metadata", () => {
    const storage = memoryStorage();
    saveResume(storage, entry("x", { name: "Frontend", createdAt: 5, updatedAt: 7 }));
    expect(readResume(storage, "x")).toEqual(
      entry("x", { name: "Frontend", createdAt: 5, updatedAt: 7 })
    );

    storage.setItem(resumeKey("y"), JSON.stringify({ name: 3, createdAt: "no", resume: {} }));
    expect(readResume(storage, "y")).toBeNull();
    storage.setItem(
      resumeKey("y"),
      JSON.stringify({ name: "  ", createdAt: 4, resume: { personalInfo: {}, sections: [] } })
    );
    expect(readResume(storage, "y")).toMatchObject({ name: DEFAULT_NAME, updatedAt: 4 });
  });

  it("are deleted by id", () => {
    const storage = memoryStorage();
    saveResume(storage, entry("x"));
    deleteResume(storage, "x");
    expect(readResume(storage, "x")).toBeNull();
  });
});

describe("storage event helpers", () => {
  it("find the resume a key belongs to", () => {
    expect(resumeIdOfKey(resumeKey("abc"))).toBe("abc");
    expect(resumeIdOfKey(ACTIVE_KEY)).toBeNull();
    expect(resumeIdOfKey(LEGACY_KEYS[0])).toBeNull();
    expect(resumeIdOfKey(null)).toBeNull();
  });

  it("parse a new value, or give null", () => {
    expect(parseJson('{"a":1}')).toEqual({ a: 1 });
    expect(parseJson("{not json")).toBeNull();
    expect(parseJson(null)).toBeNull();
  });

  it("pick the most recently edited resume", () => {
    const list = [entry("a", { updatedAt: 5 }), entry("b", { updatedAt: 9 }), entry("c")];
    expect(mostRecent(list).id).toBe("b");
  });
});

describe("cleanName", () => {
  it("trims, collapses spaces, caps the length and falls back when empty", () => {
    expect(cleanName("  Frontend   roles ")).toBe("Frontend roles");
    expect(cleanName("   ")).toBe("Untitled resume");
    expect(cleanName("x".repeat(200))).toHaveLength(80);
  });
});
