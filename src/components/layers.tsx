"use client";

import { useState, type ReactNode, type SyntheticEvent } from "react";

/**
 * Pictures that take turns in one place.
 *
 * A picture is added the first time that it is chosen and then stays. It
 * appears once its file has arrived, so a slow connection never leaves a gap.
 */
export function Layers({
  current,
  picture,
  className = "",
}: {
  /** The picture to show. With null, what is behind the layers appears. */
  current: string | null;
  picture: (name: string) => ReactNode;
  className?: string;
}) {
  const first = current === null ? [] : [current];
  const [kept, setKept] = useState(first);
  const [loaded, setLoaded] = useState(first);
  const [last, setLast] = useState(current);

  const isReady = current === null || loaded.includes(current);
  const shown = isReady ? current : last;
  if (current !== null && !kept.includes(current)) setKept([...kept, current]);
  if (last !== shown) setLast(shown);

  /** A picture that failed appears as well, because its text is useful. */
  const arrive = (name: string) => (event: SyntheticEvent) => {
    if (event.target instanceof HTMLImageElement)
      setLoaded((before) =>
        before.includes(name) ? before : [...before, name],
      );
  };

  return kept.map((name) => (
    <div
      key={name}
      className={`layer ${className}`}
      data-shown={name === shown || undefined}
      aria-hidden={name !== shown}
      onLoadCapture={arrive(name)}
      onErrorCapture={arrive(name)}
    >
      {picture(name)}
    </div>
  ));
}
