"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";
import { useResume } from "@/context/resume-context";

const subscribe = () => () => {};

/** True on Apple devices, where shortcuts use ⌘ instead of Ctrl. False while prerendering. */
export function useIsApple(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => /Mac|iPhone|iPad|iPod/.test(navigator.userAgent),
    () => false
  );
}

/** Letter of a shortcut key; falls back to the physical key on non-Latin layouts. */
function keyLetter(event: KeyboardEvent): string {
  if (/^[a-z]$/i.test(event.key)) return event.key.toLowerCase();
  return event.code.startsWith("Key") ? event.code.slice(3).toLowerCase() : "";
}

/**
 * Ctrl/⌘+Z undoes, Ctrl/⌘+Shift+Z and Ctrl+Y redo, while focus is inside
 * `root` (text fields included: the app's history replaces the browser's
 * per-field undo, which can't follow React-controlled values) or nowhere in
 * particular. Dialogs and menus render outside `root`, so they keep their own
 * behaviour.
 */
export function useUndoShortcuts(root: RefObject<HTMLElement | null>) {
  const { undo, redo } = useResume();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.isComposing) return;
      const letter = keyLetter(event);
      const isUndo = letter === "z" && !event.shiftKey;
      const isRedo = (letter === "z" && event.shiftKey) || (letter === "y" && !event.shiftKey);
      if (!isUndo && !isRedo) return;

      const el = root.current;
      const target = event.target as Node | null;
      // The landing page shows the builder as an inert demo.
      if (!el || el.closest("[inert]")) return;
      const unfocused = target === document.body || target === document.documentElement;
      if (!unfocused && !el.contains(target)) return;

      event.preventDefault();
      if (isUndo) undo();
      else redo();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [root, undo, redo]);
}
