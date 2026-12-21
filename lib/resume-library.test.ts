import { describe, expect, it } from "vitest";
import {
  activeMeta,
  initialLibrary,
  libraryReducer,
  type LibraryAction,
  type LibraryState,
} from "./resume-library";
import { EMPTY_RESUME, SAMPLE_RESUME } from "./resume-reducer";
import type { ResumeMeta } from "./resume-storage";
import type { ResumeData } from "@/types/resume";

const meta = (id: string, updatedAt = 1): ResumeMeta => ({
  id,
  name: id.toUpperCase(),
  createdAt: 1,
  updatedAt,
});
const run = (state: LibraryState, ...actions: LibraryAction[]) =>
  actions.reduce(libraryReducer, state);
const named = (name: string): ResumeData => ({
  ...EMPTY_RESUME,
  personalInfo: { ...EMPTY_RESUME.personalInfo, name },
});
const typeName = (name: string, at: number): LibraryAction => ({
  type: "EDIT",
  payload: { type: "APPLY", action: { type: "UPDATE_PERSONAL_INFO", payload: { name } }, at },
  at,
});
const undo: LibraryAction = { type: "EDIT", payload: { type: "UNDO" }, at: 0 };

/** Two saved resumes, "a" open. */
const restored = run(initialLibrary(), {
  type: "RESTORE",
  payload: { resumes: [meta("a"), meta("b")], active: { ...meta("a"), resume: named("A") } },
});
const name = (s: LibraryState) => s.history.present.personalInfo.name;

describe("libraryReducer", () => {
  it("is not ready until saved resumes are restored", () => {
    expect(initialLibrary().ready).toBe(false);
    expect(initialLibrary().history.present).toBe(SAMPLE_RESUME);
    expect(restored).toMatchObject({ ready: true, activeId: "a" });
    expect(restored.history.past).toEqual([]);
  });

  it("records the edit time of the open resume", () => {
    const s = run(restored, typeName("Ann", 500));
    expect(name(s)).toBe("Ann");
    expect(activeMeta(s).updatedAt).toBe(500);
    expect(s.resumes[1].updatedAt).toBe(1);
    // Undo with nothing to undo changes nothing.
    expect(run(restored, undo)).toBe(restored);
  });

  it("replaces another resume's content from a link as one undo step", () => {
    // What `replaceResume` sends: open the chosen resume, then load the linked content.
    const load = (resume: ResumeData): LibraryAction => ({
      type: "EDIT",
      payload: { type: "APPLY", action: { type: "LOAD", payload: resume }, at: 900 },
      at: 900,
    });
    const replaced = run(
      restored,
      { type: "OPEN", payload: { ...meta("b"), resume: named("B") } },
      load(named("Tailored"))
    );
    expect(replaced.activeId).toBe("b");
    expect(name(replaced)).toBe("Tailored");
    expect(activeMeta(replaced).name).toBe("B");
    expect(activeMeta(replaced).updatedAt).toBe(900);
    // Resume "a" is untouched, and undo brings back b's own content.
    expect(replaced.stashed.a.present.personalInfo.name).toBe("A");
    expect(name(run(replaced, undo))).toBe("B");
  });

  it("switches resumes and keeps each one's undo history for the visit", () => {
    const edited = run(restored, typeName("Ann", 500));
    const onB = run(edited, { type: "OPEN", payload: { ...meta("b"), resume: named("B") } });
    expect(onB.activeId).toBe("b");
    expect(name(onB)).toBe("B");
    expect(onB.history.past).toEqual([]);

    const backOnA = run(onB, { type: "OPEN", payload: { ...meta("a"), resume: named("stale") } });
    expect(name(backOnA)).toBe("Ann");
    expect(name(run(backOnA, undo))).toBe("A");
  });

  it("drops the kept history when another tab saved the resume since", () => {
    const edited = run(restored, typeName("Ann", 500));
    const onB = run(edited, { type: "OPEN", payload: { ...meta("b"), resume: named("B") } });

    // Saved at 500 by this tab: the kept history is current and comes back.
    const same = run(onB, { type: "OPEN", payload: { ...meta("a", 500), resume: named("Ann") } });
    expect(same.history).toBe(edited.history);

    // Saved later, by another tab: that copy opens, with no undo history.
    const newer = run(onB, {
      type: "OPEN",
      payload: { ...meta("a", 900), name: "Renamed", resume: named("From tab 2") },
    });
    expect(name(newer)).toBe("From tab 2");
    expect(newer.history.past).toEqual([]);
    expect(activeMeta(newer)).toMatchObject({ name: "Renamed", updatedAt: 900 });
  });

  it("ignores opening an unknown or the open resume", () => {
    expect(run(restored, { type: "OPEN", payload: { ...meta("zzz"), resume: EMPTY_RESUME } })).toBe(
      restored
    );
    expect(run(restored, { type: "OPEN", payload: { ...meta("a"), resume: EMPTY_RESUME } })).toBe(
      restored
    );
  });

  it("creates a resume and opens it", () => {
    const s = run(restored, { type: "CREATE", payload: { ...meta("c", 9), resume: named("C") } });
    expect(s.resumes.map((r) => r.id)).toEqual(["a", "b", "c"]);
    expect(s.activeId).toBe("c");
    expect(name(s)).toBe("C");
    expect(s.stashed.a).toBe(restored.history);
    // Ids are unique.
    expect(run(s, { type: "CREATE", payload: { ...meta("c"), resume: EMPTY_RESUME } })).toBe(s);
  });

  it("renames", () => {
    const s = run(restored, { type: "RENAME", payload: { id: "b", name: "Backend" } });
    expect(s.resumes[1].name).toBe("Backend");
  });

  it("deletes the open resume and opens the next one", () => {
    const s = run(restored, typeName("Ann", 500), {
      type: "DELETE",
      payload: { id: "a", next: { id: "b", resume: named("B") } },
    });
    expect(s.resumes.map((r) => r.id)).toEqual(["b"]);
    expect(s.activeId).toBe("b");
    expect(name(s)).toBe("B");
    expect(s.stashed).toEqual({});
  });

  it("deletes another resume without switching", () => {
    const visitedB = run(
      restored,
      { type: "OPEN", payload: { ...meta("b"), resume: named("B") } },
      { type: "OPEN", payload: { ...meta("a"), resume: named("A") } }
    );
    const s = run(visitedB, {
      type: "DELETE",
      payload: { id: "b", next: { id: "a", resume: EMPTY_RESUME } },
    });
    expect(s.resumes.map((r) => r.id)).toEqual(["a"]);
    expect(s.history).toBe(visitedB.history);
    expect(s.stashed).toEqual({});
  });

  describe("saves from another tab", () => {
    const savedElsewhere = (
      id: string,
      resume: ResumeData,
      over: Partial<ResumeMeta> = {}
    ): LibraryAction => ({
      type: "SAVED_ELSEWHERE",
      payload: { ...meta(id), ...over, resume },
    });

    it("list a resume created there, in creation order", () => {
      const s = run(restored, savedElsewhere("c", named("C"), { createdAt: 0 }));
      expect(s.resumes.map((r) => r.id)).toEqual(["c", "a", "b"]);
      expect(s.activeId).toBe("a");
      expect(s.history).toBe(restored.history);
    });

    it("replace the open resume and its undo history", () => {
      const edited = run(restored, typeName("Ann", 500));
      const s = run(edited, savedElsewhere("a", named("From tab 2"), { updatedAt: 900 }));
      expect(name(s)).toBe("From tab 2");
      expect(s.history.past).toEqual([]);
      expect(activeMeta(s).updatedAt).toBe(900);
      // Undo can't bring back the version the other tab replaced.
      expect(run(s, undo)).toBe(s);
    });

    it("keep the undo history when only the name changed", () => {
      const edited = run(restored, typeName("Ann", 500));
      const s = run(
        edited,
        savedElsewhere("a", named("Ann"), { name: "Frontend", updatedAt: 500 })
      );
      expect(activeMeta(s).name).toBe("Frontend");
      expect(s.history).toBe(edited.history);
    });

    it("drop another resume's kept history only when its content changed", () => {
      const visitedB = run(
        restored,
        { type: "OPEN", payload: { ...meta("b"), resume: named("B") } },
        typeName("Bob", 500),
        { type: "OPEN", payload: { ...meta("a"), resume: named("A") } }
      );
      expect(visitedB.stashed.b).toBeDefined();

      const renamed = run(visitedB, savedElsewhere("b", named("Bob"), { name: "Backend" }));
      expect(renamed.resumes[1].name).toBe("Backend");
      expect(renamed.stashed.b).toBe(visitedB.stashed.b);

      const changed = run(visitedB, savedElsewhere("b", named("Bea"), { updatedAt: 900 }));
      expect(changed.stashed.b).toBeUndefined();
      expect(changed.history).toBe(visitedB.history);
    });

    it("are ignored before saved resumes are restored", () => {
      const initial = initialLibrary();
      expect(run(initial, savedElsewhere("c", named("C")))).toBe(initial);
    });
  });

  it("never deletes the last resume", () => {
    const one = run(restored, {
      type: "DELETE",
      payload: { id: "b", next: { id: "a", resume: EMPTY_RESUME } },
    });
    expect(
      run(one, { type: "DELETE", payload: { id: "a", next: { id: "a", resume: EMPTY_RESUME } } })
    ).toBe(one);
  });
});
