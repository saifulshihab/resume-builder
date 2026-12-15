import { describe, expect, it } from "vitest";
import {
  GROUP_PAUSE_MS,
  HISTORY_LIMIT,
  createHistory,
  editGroup,
  historyReducer,
  type HistoryAction,
  type ResumeHistory,
} from "./resume-history";
import { EMPTY_RESUME, SAMPLE_RESUME, type ResumeAction } from "./resume-reducer";

const run = (history: ResumeHistory, ...actions: HistoryAction[]) =>
  actions.reduce(historyReducer, history);
const apply = (action: ResumeAction, at: number): HistoryAction => ({ type: "APPLY", action, at });
const typeName = (name: string, at: number) =>
  apply({ type: "UPDATE_PERSONAL_INFO", payload: { name } }, at);
const typeTitle = (title: string, at: number) =>
  apply({ type: "UPDATE_PERSONAL_INFO", payload: { title } }, at);
const undo: HistoryAction = { type: "UNDO" };
const redo: HistoryAction = { type: "REDO" };
const start = createHistory(EMPTY_RESUME);
const name = (h: ResumeHistory) => h.present.personalInfo.name;

describe("historyReducer", () => {
  it("undoes and redoes steps", () => {
    const h = run(start, typeName("A", 0), typeTitle("T", 10));
    expect(h.past).toHaveLength(2);
    const undone = run(h, undo);
    expect(undone.present.personalInfo).toMatchObject({ name: "A", title: "" });
    expect(run(undone, undo).present).toBe(EMPTY_RESUME);
    expect(run(undone, redo).present).toBe(h.present);
  });

  it("groups typing in one field into one step", () => {
    const h = run(start, typeName("A", 0), typeName("An", 300), typeName("Ann", 600));
    expect(name(h)).toBe("Ann");
    expect(h.past).toHaveLength(1);
    expect(run(h, undo).present).toBe(EMPTY_RESUME);
  });

  it("starts a new step after a pause or in another field", () => {
    const paused = run(start, typeName("A", 0), typeName("An", GROUP_PAUSE_MS + 1));
    expect(name(run(paused, undo))).toBe("A");

    const switched = run(start, typeName("A", 0), typeTitle("T", 10), typeName("An", 20));
    expect(switched.past).toHaveLength(3);
  });

  it("keeps toggles and structural changes as separate steps", () => {
    const toggle = apply(
      { type: "UPDATE_SECTION", payload: { id: "empty-summary", data: { hidden: true } } },
      0
    );
    const untoggle = apply(
      { type: "UPDATE_SECTION", payload: { id: "empty-summary", data: { hidden: false } } },
      10
    );
    expect(run(start, toggle, untoggle).past).toHaveLength(2);
    expect(editGroup({ type: "CLEAR_ALL" })).toBeNull();
    expect(
      editGroup({
        type: "UPDATE_ITEM",
        payload: { sectionId: "s", itemId: "i", data: { current: true, endDate: "" } },
      })
    ).toBeNull();
  });

  it("starts a new step after undo, even while typing quickly", () => {
    const h = run(start, typeName("A", 0), typeName("An", 100), undo, typeName("B", 200));
    expect(run(h, undo).present).toBe(EMPTY_RESUME);
    expect(h.past).toHaveLength(1);
  });

  it("drops the redo steps after a new edit", () => {
    const h = run(start, typeName("A", 0), undo, typeTitle("T", 10));
    expect(h.future).toHaveLength(0);
    expect(run(h, redo)).toBe(h);
  });

  it("ignores edits that change nothing, and undo or redo with no steps", () => {
    const noop = apply({ type: "REMOVE_SECTION", payload: { id: "missing" } }, 0);
    expect(run(start, noop)).toBe(start);
    const sameName = run(start, typeName("A", 0));
    expect(run(sameName, typeName("A", 50_000))).toBe(sameName);
    const moveInPlace = apply(
      { type: "MOVE_SECTION", payload: { id: "empty-summary", toIndex: 0 } },
      0
    );
    expect(run(start, moveInPlace)).toBe(start);
    expect(run(start, undo)).toBe(start);
    expect(run(start, redo)).toBe(start);
  });

  it("makes replacing the whole resume undoable", () => {
    const h = run(start, apply({ type: "LOAD", payload: SAMPLE_RESUME }, 0));
    expect(run(h, undo).present).toBe(EMPTY_RESUME);
    expect(run(h, apply({ type: "CLEAR_ALL" }, 10), undo).present).toBe(SAMPLE_RESUME);
  });

  it("keeps at most HISTORY_LIMIT steps", () => {
    let h = start;
    for (let i = 0; i < HISTORY_LIMIT + 20; i++) {
      h = historyReducer(h, typeName(`n${i}`, i * 10_000));
    }
    expect(h.past).toHaveLength(HISTORY_LIMIT);
    for (let i = 0; i < HISTORY_LIMIT; i++) h = historyReducer(h, undo);
    expect(name(h)).toBe("n19");
  });

  it("resets without history when saved data is restored", () => {
    const h = run(start, typeName("A", 0), { type: "RESET", payload: SAMPLE_RESUME });
    expect(h).toEqual(createHistory(SAMPLE_RESUME));
  });
});
