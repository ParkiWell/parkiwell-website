"use client";

import { useState } from "react";
import { Art } from "@/components/art";
import { Layers } from "@/components/layers";
import { meanings, screens, severities } from "@/content/screens";
import type { Level } from "@/lib/demo";

const all = severities.map((_, index) => String(index));

/**
 * The app's severity list, cut from its screen, for visitors to try. The app
 * shows the meaning of a level below the list, and here it comes first.
 */
export function Severity() {
  const [level, setLevel] = useState(1);
  /** Whether the visitor has come to the list. */
  const [near, setNear] = useState(false);

  return (
    <div
      className="rate"
      onPointerEnter={() => setNear(true)}
      onFocus={() => setNear(true)}
    >
      <p className="invite">Choose a level to see what it means.</p>
      <p className="rate__meaning" role="status">
        {meanings[level]}
      </p>
      <div className="severity" role="group" aria-label="Severity">
        <Layers
          current={String(level)}
          ahead={near ? all : undefined}
          className="severity__level"
          picture={(index) => {
            const name = severities[Number(index)].toLowerCase();
            const chosen = (Number(index) + 1) as Level;
            return (
              <Art
                picture={screens[`log-${chosen}`].picture}
                alt={`The severity list in the app, with ${name} selected.`}
                sizes="25.25rem"
              />
            );
          }}
        />
        <div className="severity__spots">
          {severities.map((name, index) => (
            <button
              key={name}
              type="button"
              className="app-spot"
              aria-label={name}
              aria-pressed={index === level}
              onClick={() => setLevel(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
