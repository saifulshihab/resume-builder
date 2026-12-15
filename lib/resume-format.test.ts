import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatEdited,
  formatDateRange,
  newId,
  parseDescription,
  toHref,
  toTelHref,
} from "./resume-format";

describe("formatDate", () => {
  it("formats YYYY-MM values from month inputs", () => {
    expect(formatDate("2021-03")).toBe("Mar 2021");
    expect(formatDate("2018-12")).toBe("Dec 2018");
  });

  it("returns an empty string for empty input", () => {
    expect(formatDate("")).toBe("");
  });

  it("keeps free text typed where month inputs are unsupported", () => {
    expect(formatDate("Jan 2020")).toBe("Jan 2020");
    expect(formatDate("2020")).toBe("2020");
    expect(formatDate("2020-13")).toBe("2020-13");
  });
});

describe("formatDateRange", () => {
  it("joins start and end", () => {
    expect(formatDateRange("2018-06", "2021-02")).toBe("Jun 2018 – Feb 2021");
  });

  it("shows Present for a current role and ignores the end date", () => {
    expect(formatDateRange("2021-03", "2022-01", true)).toBe("Mar 2021 – Present");
  });

  it("omits the separator when one side is missing", () => {
    expect(formatDateRange("2021-03", "")).toBe("Mar 2021");
    expect(formatDateRange("", "2021-03")).toBe("Mar 2021");
    expect(formatDateRange("", "", true)).toBe("Present");
    expect(formatDateRange("", "")).toBe("");
  });
});

describe("parseDescription", () => {
  it("keeps each line as its own paragraph", () => {
    expect(parseDescription("First line.\nSecond line.")).toEqual([
      { type: "paragraph", text: "First line." },
      { type: "paragraph", text: "Second line." },
    ]);
  });

  it("groups consecutive bullet lines into one list", () => {
    expect(parseDescription("Intro\n- one\n* two\n• three\n\nOutro")).toEqual([
      { type: "paragraph", text: "Intro" },
      { type: "list", items: ["one", "two", "three"] },
      { type: "paragraph", text: "Outro" },
    ]);
  });

  it("ignores blank lines and Windows line endings", () => {
    expect(parseDescription("\r\n- a\r\n\r\n- b\r\n")).toEqual([
      { type: "list", items: ["a", "b"] },
    ]);
  });

  it("does not treat hyphenated words as bullets", () => {
    expect(parseDescription("-50% latency")).toEqual([{ type: "paragraph", text: "-50% latency" }]);
  });
});

describe("links", () => {
  it("adds https:// only when no scheme is present", () => {
    expect(toHref("github.com/you")).toBe("https://github.com/you");
    expect(toHref("http://example.com")).toBe("http://example.com");
    expect(toHref("HTTPS://example.com")).toBe("HTTPS://example.com");
  });

  it("strips phone formatting for tel: links", () => {
    expect(toTelHref("+1 (555) 123-4567")).toBe("tel:+15551234567");
  });
});

describe("newId", () => {
  it("returns unique ids", () => {
    const ids = new Set(Array.from({ length: 1000 }, newId));
    expect(ids.size).toBe(1000);
  });
});

describe("formatEdited", () => {
  const now = new Date(2026, 11, 15, 12).getTime();
  const ago = (ms: number) => formatEdited(now - ms, now);
  it("describes how long ago a resume was edited", () => {
    expect(ago(10_000)).toBe("Edited just now");
    expect(ago(5 * 60_000)).toBe("Edited 5 minutes ago");
    expect(ago(3 * 3_600_000)).toBe("Edited 3 hours ago");
    expect(ago(30 * 3_600_000)).toBe("Edited yesterday");
    expect(ago(3 * 86_400_000)).toBe("Edited 3 days ago");
    expect(formatEdited(new Date(2026, 2, 3).getTime(), now)).toBe("Edited Mar 3, 2026");
    expect(formatEdited(0, now)).toBe("");
  });
});
