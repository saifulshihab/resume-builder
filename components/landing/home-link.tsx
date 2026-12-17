"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";

/**
 * A link to the landing page, used on the landing page itself: a plain click
 * scrolls back to the top (smoothly, per globals.css) and clears any #section
 * from the address. Without JavaScript, or opened in a new tab, it is a normal
 * link to "/".
 */
export function HomeLink({ className, children }: { className?: string; children: ReactNode }) {
  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    // "auto" follows the page's CSS: smooth, unless the user prefers reduced motion.
    window.scrollTo({ top: 0, behavior: "auto" });
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
  }

  return (
    <Link href="/" className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
