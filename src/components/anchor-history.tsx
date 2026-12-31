"use client";

import { useEffect } from "react";

/**
 * Keep Back working after a link to a section.
 *
 * The browser creates a history entry without state for such a link. Next.js
 * ignores an entry without state when the visitor returns to it, so the
 * address would change and the old page would stay on screen. Replacing the
 * state lets the router record its page in the entry.
 */
export function AnchorHistory() {
  useEffect(() => {
    const adopt = () => {
      if (!history.state) history.replaceState(null, "", location.href);
    };
    window.addEventListener("hashchange", adopt);
    return () => window.removeEventListener("hashchange", adopt);
  }, []);
  return null;
}
