"use client";

import { useEffect } from "react";

/** Open the question that the address leads to, such as `/support#move`. */
export function OpenAnswer() {
  useEffect(() => {
    let frame = 0;
    const open = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (!(target instanceof HTMLDetailsElement)) return;
      target.open = true;
      // Going back restores the old scroll position, and answers that are
      // closed now make the page shorter. Wait for that, then check that the
      // question is still on the screen.
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          const { top } = target.getBoundingClientRect();
          if (top < 0 || top > window.innerHeight * 0.8)
            target.scrollIntoView();
        });
      });
    };
    // A second press on a link does not change the address, so no event says
    // that the visitor wants the answer again.
    const press = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>("a");
      if (link && link.hash && link.href === location.href) open();
    };
    open();
    window.addEventListener("hashchange", open);
    document.addEventListener("click", press);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", open);
      document.removeEventListener("click", press);
    };
  }, []);
  return null;
}
