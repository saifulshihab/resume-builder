import { describe, expect, it } from "vitest";
import { A4_GEOMETRY, pageGeometry, paginate, type PageGeometry } from "./pagination";

// Content area: 10–90 on page 1, 130–210 on page 2, 250–330 on page 3.
const G: PageGeometry = { pageHeight: 100, padding: 10, gap: 20 };

describe("paginate", () => {
  it("keeps a resume that fits on one page as is", () => {
    const blocks = [
      { top: 10, bottom: 40 },
      { top: 45, bottom: 90 },
    ];
    expect(paginate(blocks, 90, G)).toEqual({ pushes: [0, 0], partPushes: [[], []], pages: 1 });
  });

  it("counts one page for an empty resume", () => {
    expect(paginate([], 10, G)).toEqual({ pushes: [], partPushes: [], pages: 1 });
  });

  it("moves a block that crosses the bottom of a page to the next page", () => {
    const blocks = [
      { top: 10, bottom: 60 },
      { top: 65, bottom: 100 },
    ];
    // The second block starts at 130 instead of 65.
    expect(paginate(blocks, 100, G)).toMatchObject({ pushes: [0, 65], pages: 2 });
  });

  it("offsets later blocks by earlier pushes", () => {
    const blocks = [
      { top: 10, bottom: 60 },
      { top: 65, bottom: 100 }, // → 130–165
      { top: 105, bottom: 150 }, // → 170–215: crosses 210, → 250
      { top: 155, bottom: 160 }, // → 255–260 after both pushes
    ];
    const { pushes, pages } = paginate(blocks, 160, G);
    expect(pushes).toEqual([0, 65, 80, 0]);
    expect(pages).toBe(3);
  });

  it("starts a block at the top of the page when its margin crossed the page edge", () => {
    // The previous block ended at 88; this one's top margin puts it at 95,
    // in the bottom padding, so it goes to the next page.
    expect(paginate([{ top: 95, bottom: 105 }], 105, G).pushes).toEqual([35]);
    // Starting in the gap or the next page's top padding also lands at 130.
    expect(paginate([{ top: 115, bottom: 125 }], 125, G).pushes).toEqual([15]);
    expect(paginate([{ top: 125, bottom: 135 }], 135, G).pushes).toEqual([5]);
  });

  it("starts a block taller than a page on a fresh page, then splits it between its parts", () => {
    const blocks = [
      { top: 10, bottom: 20 },
      {
        top: 25,
        bottom: 125, // 100 tall, a page holds 80
        parts: [
          { top: 25, bottom: 65 },
          { top: 65, bottom: 100 },
          { top: 100, bottom: 125 },
        ],
      },
    ];
    // The block moves to 130 (+105). Its parts: 130–170 and 170–205 fit;
    // 205–230 crosses 210, so it moves to page 3 (250, +45).
    expect(paginate(blocks, 125, G)).toEqual({
      pushes: [0, 105],
      partPushes: [[], [0, 0, 45]],
      pages: 3,
    });
  });

  it("splits a block taller than a page where it is if it already starts a page", () => {
    const parts = [
      { top: 10, bottom: 60 },
      { top: 60, bottom: 110 }, // crosses 90 → 130
    ];
    expect(paginate([{ top: 10, bottom: 110, parts }], 110, G)).toEqual({
      pushes: [0],
      partPushes: [[0, 70]],
      pages: 2,
    });
  });

  it("ignores parts of a block that fits on a page", () => {
    const parts = [{ top: 65, bottom: 100 }];
    expect(paginate([{ top: 65, bottom: 100, parts }], 100, G).partPushes).toEqual([[]]);
  });

  it("keeps a block that ends exactly at the bottom of the content area", () => {
    expect(paginate([{ top: 50, bottom: 90 }], 90, G)).toMatchObject({ pushes: [0], pages: 1 });
  });

  it("counts the pages content reaches, including content outside unbreakable blocks", () => {
    expect(paginate([], 200, G).pages).toBe(2);
    expect(paginate([], 250, G).pages).toBe(3);
  });
});

describe("pageGeometry", () => {
  it("sizes sheets in CSS pixels at 96 per inch", () => {
    expect(A4_GEOMETRY.pageHeight).toBeCloseTo(1122.52, 1);
    // US Letter is 11 inches tall.
    expect(pageGeometry(279.4).pageHeight).toBeCloseTo(1056, 6);
    expect(pageGeometry(279.4).padding).toBe(A4_GEOMETRY.padding);
    // Margins change the padding repeated on every page.
    expect(pageGeometry(297, 10).padding).toBeCloseTo(37.8, 1);
  });
});
