import { describe, expect, it } from "vitest";
import { EMPTY_RESUME, SAMPLE_RESUME, parseResume, resumeReducer } from "./resume-reducer";

describe("resumeReducer", () => {
  it("updates personal info without touching other fields", () => {
    const next = resumeReducer(SAMPLE_RESUME, {
      type: "UPDATE_PERSONAL_INFO",
      payload: { name: "Sam" },
    });
    expect(next.personalInfo.name).toBe("Sam");
    expect(next.personalInfo.email).toBe(SAMPLE_RESUME.personalInfo.email);
    expect(next.experience).toBe(SAMPLE_RESUME.experience);
  });

  it("adds entries with unique ids, even within the same millisecond", () => {
    let state = EMPTY_RESUME;
    state = resumeReducer(state, { type: "ADD_EXPERIENCE" });
    state = resumeReducer(state, { type: "ADD_EXPERIENCE" });
    expect(state.experience).toHaveLength(2);
    expect(state.experience[0].id).not.toBe(state.experience[1].id);
  });

  it("updates and removes only the targeted entry", () => {
    const [first, second] = SAMPLE_RESUME.experience;
    const updated = resumeReducer(SAMPLE_RESUME, {
      type: "UPDATE_EXPERIENCE",
      payload: { id: first.id, data: { company: "NewCo" } },
    });
    expect(updated.experience[0].company).toBe("NewCo");
    expect(updated.experience[1]).toBe(second);

    const removed = resumeReducer(updated, { type: "REMOVE_EXPERIENCE", payload: first.id });
    expect(removed.experience).toEqual([second]);
  });

  it("handles education and skill groups", () => {
    let state = resumeReducer(EMPTY_RESUME, { type: "ADD_EDUCATION" });
    const eduId = state.education[0].id;
    state = resumeReducer(state, {
      type: "UPDATE_EDUCATION",
      payload: { id: eduId, data: { school: "MIT" } },
    });
    expect(state.education[0].school).toBe("MIT");

    state = resumeReducer(state, { type: "ADD_SKILL_GROUP" });
    const skillId = state.skills[0].id;
    state = resumeReducer(state, {
      type: "UPDATE_SKILL_GROUP",
      payload: { id: skillId, data: { items: "Go" } },
    });
    expect(state.skills[0].items).toBe("Go");

    state = resumeReducer(state, { type: "REMOVE_EDUCATION", payload: eduId });
    state = resumeReducer(state, { type: "REMOVE_SKILL_GROUP", payload: skillId });
    expect(state.education).toEqual([]);
    expect(state.skills).toEqual([]);
  });

  it("clears, resets and loads whole resumes", () => {
    expect(resumeReducer(SAMPLE_RESUME, { type: "CLEAR_ALL" })).toBe(EMPTY_RESUME);
    expect(resumeReducer(EMPTY_RESUME, { type: "RESET_TO_SAMPLE" })).toBe(SAMPLE_RESUME);
    const loaded = { ...EMPTY_RESUME, summary: "hi" };
    expect(resumeReducer(SAMPLE_RESUME, { type: "LOAD", payload: loaded })).toBe(loaded);
  });
});

describe("parseResume", () => {
  it("round-trips a saved resume", () => {
    expect(parseResume(JSON.parse(JSON.stringify(SAMPLE_RESUME)))).toEqual(SAMPLE_RESUME);
  });

  it("rejects values that are not a resume", () => {
    expect(parseResume(null)).toBeNull();
    expect(parseResume("text")).toBeNull();
    expect(parseResume([])).toBeNull();
    expect(parseResume({ summary: "no personal info" })).toBeNull();
  });

  it("fills missing or mistyped fields with safe defaults", () => {
    const parsed = parseResume({
      personalInfo: { name: "Sam", email: 42 },
      experience: [{ company: "Co", current: "yes" }, "junk"],
      skills: "not a list",
    });
    expect(parsed).not.toBeNull();
    expect(parsed!.personalInfo).toEqual({ ...EMPTY_RESUME.personalInfo, name: "Sam" });
    expect(parsed!.summary).toBe("");
    expect(parsed!.experience).toHaveLength(1);
    expect(parsed!.experience[0]).toMatchObject({ company: "Co", current: false, description: "" });
    expect(parsed!.experience[0].id).toBeTruthy();
    expect(parsed!.education).toEqual([]);
    expect(parsed!.skills).toEqual([]);
  });
});
