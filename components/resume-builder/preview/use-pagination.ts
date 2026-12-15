"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type RefObject } from "react";
import { mmToPx, pageGeometry, paginate } from "@/lib/pagination";

/**
 * Splits the on-screen resume into pages the way printing would, and returns
 * the page count.
 *
 * Each unbreakable block (`data-keep`) that would cross a page edge is pushed
 * down: it gets `data-push` and a `--push` CSS variable, which globals.css
 * turns into top padding on screen only; print ignores it and paginates by
 * itself. A block taller than a page is split between its rows (`ROWS`).
 *
 * Runs after every render of the caller (resume edits, zoom changes) and when
 * web fonts finish loading, since both change where lines wrap.
 */
export function usePagination(
  paperRef: RefObject<HTMLElement | null>,
  { widthMm, heightMm, marginMm }: { widthMm: number; heightMm: number; marginMm: number }
): number {
  const [pages, setPages] = useState(1);
  const geometry = useMemo(() => pageGeometry(heightMm, marginMm), [heightMm, marginMm]);
  const paperWidth = mmToPx(widthMm);

  const update = useCallback(() => {
    const paper = paperRef.current;
    if (!paper) return;
    for (const pushed of Array.from(paper.querySelectorAll<HTMLElement>("[data-push]"))) {
      delete pushed.dataset.push;
      pushed.style.removeProperty("--push");
    }
    const blocks = Array.from(paper.querySelectorAll<HTMLElement>("[data-keep]"));

    // Measure in unscaled paper pixels: the preview scales the paper with CSS
    // zoom, and the paper's real width is known.
    const paperRect = paper.getBoundingClientRect();
    const scale = paperRect.width / paperWidth;
    if (!scale) return;
    const toPaper = (y: number) => (y - paperRect.top) / scale;

    const measure = (el: Element) => {
      const rect = el.getBoundingClientRect();
      return { top: toPaper(rect.top), bottom: toPaper(rect.bottom) };
    };
    const contentHeight = geometry.pageHeight - 2 * geometry.padding;
    const rows = blocks.map((block) => {
      const box = measure(block);
      return box.bottom - box.top > contentHeight ? rowsOf(block) : [];
    });
    const boxes = blocks.map((block, i) => ({ ...measure(block), parts: rows[i].map(measure) }));
    let contentEnd = 0;
    for (const child of Array.from(paper.children)) {
      if (child.hasAttribute("data-sheets")) continue;
      contentEnd = Math.max(contentEnd, toPaper(child.getBoundingClientRect().bottom));
    }

    const result = paginate(boxes, contentEnd, geometry);
    const push = (el: HTMLElement, amount: number) => {
      if (amount <= 0) return;
      el.dataset.push = "";
      el.style.setProperty("--push", `${amount}px`);
    };
    result.pushes.forEach((amount, i) => push(blocks[i], amount));
    result.partPushes.forEach((amounts, i) =>
      amounts.forEach((amount, j) => push(rows[i][j], amount))
    );
    setPages(result.pages);
  }, [paperRef, geometry, paperWidth]);

  // No dependency list on purpose: every render may have moved content.
  useLayoutEffect(update);

  useEffect(() => {
    const fonts = document.fonts;
    if (!fonts) return;
    let active = true;
    fonts.ready.then(() => active && update());
    fonts.addEventListener("loadingdone", update);
    return () => {
      active = false;
      fonts.removeEventListener("loadingdone", update);
    };
  }, [update]);

  return pages;
}

/** The rows a block can split between: headings, paragraphs, bullets, flex rows. */
const ROWS = "h2, p, li, .flex";

/** Rows of a block, outermost only (a flex row's paragraphs move with it). */
function rowsOf(block: HTMLElement): HTMLElement[] {
  return Array.from(block.querySelectorAll<HTMLElement>(ROWS)).filter((row) => {
    const outer = row.parentElement?.closest(ROWS);
    return !outer || !block.contains(outer);
  });
}
