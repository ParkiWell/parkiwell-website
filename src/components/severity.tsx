"use client";

import { useId, useState } from "react";
import { Art } from "@/components/art";
import { Layers } from "@/components/layers";
import { meanings, screens, severities } from "@/content/screens";
import type { Level } from "@/lib/demo";

const all = severities.map((_, index) => String(index));

/**
 * The app's list of severities, cut from its screen, for visitors to try. A
 * radio button covers each row of the picture.
 */
export function Severity() {
  const group = useId();
  const [level, setLevel] = useState(1);
  /** Whether the visitor has come to the list. */
  const [near, setNear] = useState(false);

  return (
    <fieldset
      className="rate"
      onPointerEnter={() => setNear(true)}
      onFocus={() => setNear(true)}
    >
      <legend className="sr-only">Severity of a symptom</legend>
      <p className="rate__invite">Select a rating to see its description.</p>
      <div className="severity">
        <Layers
          current={String(level)}
          ahead={near ? all : undefined}
          className="severity__level"
          picture={(index) => (
            <Art
              picture={screens[`rate-${(Number(index) + 1) as Level}`].picture}
              alt=""
              sizes="25.25rem"
            />
          )}
        />
        <div className="severity__spots">
          {severities.map((name, index) => (
            <input
              key={name}
              type="radio"
              name={group}
              className="app-spot"
              aria-label={name}
              checked={index === level}
              onChange={() => setLevel(index)}
            />
          ))}
        </div>
      </div>
      <p className="rate__meaning" role="status">
        <strong>{severities[level]}:</strong> {meanings[level]}
      </p>
    </fieldset>
  );
}
