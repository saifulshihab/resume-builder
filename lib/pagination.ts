/*
 * Screen pagination for the resume preview.
 *
 * Printing splits the resume into pages (A4 or US Letter), and blocks marked
 * `break-inside-avoid` (entries, and each heading with its first entry) move
 * whole to the next page instead of splitting. Browsers only paginate when
 * printing, so the preview reproduces that: it measures those blocks in one
 * continuous column and pushes each block that would cross a page edge down to
 * the top of the next page. The screen draws a separate sheet per page, with a
 * gap between them.
 */

const PX_PER_MM = 96 / 25.4;

/** Page geometry in CSS pixels, shared by the preview and its tests. */
export interface PageGeometry {
  /** Height of one sheet. */
  pageHeight: number;
  /** Padding at the top and at the bottom of every page. */
  padding: number;
  /** Space between sheets on screen (not printed). */
  gap: number;
}

/**
 * A sheet `heightMm` tall with `marginMm` top/bottom padding on every page
 * (14mm unless the margins option changes it), 6mm between sheets on screen.
 */
export function pageGeometry(heightMm: number, marginMm = 14): PageGeometry {
  return { pageHeight: heightMm * PX_PER_MM, padding: marginMm * PX_PER_MM, gap: 6 * PX_PER_MM };
}

export const A4_GEOMETRY: PageGeometry = pageGeometry(297);

/** Millimetres to CSS pixels (96 per inch). */
export const mmToPx = (mm: number) => mm * PX_PER_MM;

/** A vertical extent, measured from the top of the paper. */
export interface Box {
  top: number;
  bottom: number;
}

/**
 * A block that must not split. `parts` are its rows (heading, paragraphs,
 * bullets), used only if the block is taller than a page and has to split.
 */
export interface BlockBox extends Box {
  parts?: Box[];
}

export interface Pagination {
  /** How far to push each block down, in the order given. */
  pushes: number[];
  /** For a block that splits, how far to push each of its parts. */
  partPushes: number[][];
  /** Number of pages the resume fills, at least 1. */
  pages: number;
}

// Layout positions are fractional; ignore differences smaller than this.
const EPSILON = 0.01;

/**
 * Works out where printing would break pages.
 *
 * `blocks` are the unbreakable blocks in document order, measured with no
 * pushes applied; `contentEnd` is where the resume's content ends. Pushing a
 * block moves everything after it by the same amount, so later blocks are
 * offset by the pushes before them.
 *
 * A block taller than a page can't avoid splitting. Like Chrome, it still
 * starts on a fresh page, then splits between its parts.
 */
export function paginate(
  blocks: readonly BlockBox[],
  contentEnd: number,
  geometry: PageGeometry = A4_GEOMETRY
): Pagination {
  const { pageHeight, padding, gap } = geometry;
  const stride = pageHeight + gap;
  const contentHeight = pageHeight - 2 * padding;

  const regionOf = (top: number) => {
    const contentTop = Math.floor(top / stride) * stride + padding;
    return { contentTop, contentBottom: contentTop + contentHeight };
  };

  /** Where a unit that should not split starts once page breaks apply. */
  const place = (top: number, height: number): number => {
    const { contentTop, contentBottom } = regionOf(top);
    // Starts in a page's top padding (its top margin crossed the page edge):
    // print drops that margin and starts it at the top of the page.
    if (top < contentTop - EPSILON) return contentTop;
    // Starts in the bottom padding or the gap: next page.
    if (top > contentBottom - EPSILON) return contentTop + stride;
    // Crosses the bottom of the page: next page, unless it already starts at
    // the top of one (then it is taller than a page and has to split).
    if (top + height > contentBottom + EPSILON && top > contentTop + EPSILON) {
      return contentTop + stride;
    }
    return top;
  };

  let offset = 0;
  const partPushes: number[][] = [];
  const pushes = blocks.map((block) => {
    const top = block.top + offset;
    const push = place(top, block.bottom - block.top) - top;
    offset += push;

    const splits = block.bottom - block.top > contentHeight + EPSILON;
    partPushes.push(
      splits && block.parts
        ? block.parts.map((part) => {
            const partTop = part.top + offset;
            const partPush = place(partTop, part.bottom - part.top) - partTop;
            offset += partPush;
            return partPush;
          })
        : []
    );
    return push;
  });

  const end = Math.max(0, contentEnd + offset - EPSILON);
  return { pushes, partPushes, pages: Math.max(1, Math.floor(end / stride) + 1) };
}
