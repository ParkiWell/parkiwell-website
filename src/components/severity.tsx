"use client";

import { useState } from "react";
import { Art } from "@/components/art";
import { Layers } from "@/components/layers";
import { screens } from "@/content/screens";

/** The five levels, as captures of the same screen with each one selected. */
const levels = [
  { name: "Very mild", screen: screens["log-1"] },
  { name: "Mild", screen: screens["log-2"] },
  { name: "Moderate", screen: screens["log-3"] },
  { name: "Severe", screen: screens["log-4"] },
  { name: "Very severe", screen: screens["log-5"] },
] as const;

/** The app's severity list, cut from its screen, for visitors to try. */
export function Severity() {
  const [level, setLevel] = useState(1);

  return (
    <div className="rate">
      <p className="invite">
        Select a level to see how the app describes it.
      </p>
      <div className="severity" role="group" aria-label="Severity">
        <Layers
          current={String(level)}
          className="severity__level"
          picture={(index) => {
            const { name, screen } = levels[Number(index)];
            return (
              <Art
                picture={screen.picture}
                alt={`The severity list in the app, with ${name.toLowerCase()} selected.`}
                sizes="25.25rem"
              />
            );
          }}
        />
        <div className="severity__spots">
          {levels.map(({ name }, index) => (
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
