import { describe, expect, it } from "vitest";
import { DEFAULT_STYLE, accentOf, paperOf, parseStyle, spacingOf } from "./styles";

describe("parseStyle", () => {
  it("defaults everything for data saved before style options", () => {
    expect(parseStyle(undefined)).toEqual(DEFAULT_STYLE);
    expect(parseStyle("nope")).toEqual(DEFAULT_STYLE);
  });

  it("keeps known values and replaces unknown ones", () => {
    expect(
      parseStyle({ accent: "teal", font: "comic-sans", spacing: "tight", paper: "legal" })
    ).toEqual({ ...DEFAULT_STYLE, accent: "teal", spacing: "tight" });
  });
});

describe("style lookups", () => {
  it("leave the template's look alone by default", () => {
    expect(accentOf(DEFAULT_STYLE).hex).toBeNull();
    expect(spacingOf(DEFAULT_STYLE).scale).toBe(1);
    expect(paperOf(DEFAULT_STYLE)).toMatchObject({ widthMm: 210, heightMm: 297, css: "A4" });
  });

  it("know US Letter's size", () => {
    expect(paperOf({ ...DEFAULT_STYLE, paper: "letter" })).toMatchObject({
      widthMm: 215.9,
      heightMm: 279.4,
      css: "letter",
    });
  });
});
