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
