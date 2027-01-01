"use client";

import { useEffect, useState } from "react";

/** A heading that a jump placed on the line counts as past it. */
const SLACK = 8;

/**
 * The id of the section being read: the last one whose heading has passed the
 * line where a jump places a heading, below the header.
 */
function findCurrent(headings: readonly HTMLElement[]) {
  const root = document.documentElement;
  const line = parseFloat(getComputedStyle(root).scrollPaddingTop) + SLACK;
  const top = (heading: HTMLElement) => heading.getBoundingClientRect().top;

  // The last sections are too short to reach the line. At the end of the page,
  // use the section that the address names, or else the last one.
  const isAtEnd =
    window.scrollY > 0 &&
    root.scrollHeight - window.innerHeight - window.scrollY < 2;
  if (isAtEnd) {
    const named = headings.find(({ id }) => `#${id}` === location.hash);
    const isVisible = named && top(named) >= 0;
    return (isVisible ? named : headings.at(-1))?.id;
  }
  return headings.filter((heading) => top(heading) < line).at(-1)?.id;
}

/** The sections of a document, with the one being read marked. */
export function LegalContents({
  sections,
}: {
  sections: readonly { id: string; title: string }[];
}) {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    const headings = sections.flatMap(
      ({ id }) => document.getElementById(id) ?? [],
    );
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setCurrent(findCurrent(headings)));
    };
    const events = ["scroll", "resize", "hashchange"] as const;
    update();
    events.forEach((name) =>
      window.addEventListener(name, update, { passive: true }),
    );
    return () => {
      cancelAnimationFrame(frame);
      events.forEach((name) => window.removeEventListener(name, update));
    };
  }, [sections]);

  const list = (
    <ol>
      {sections.map(({ id, title }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={id === current || undefined}>
            {title}
          </a>
        </li>
      ))}
    </ol>
  );
  const name = sections.find(({ id }) => id === current)?.title;

  return (
    <>
      <nav aria-label="On this page" className="legal__contents">
        <h2>On this page</h2>
        {list}
      </nav>
      <details
        className="legal__menu"
        onClick={(event) => {
          // Following a link closes the list, which would cover the section.
          if ((event.target as Element).closest("a"))
            event.currentTarget.open = false;
        }}
      >
        <summary>
          On this page
          {name && <span>{name}</span>}
        </summary>
        <nav aria-label="On this page">{list}</nav>
      </details>
    </>
  );
}
