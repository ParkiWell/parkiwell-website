"use client";

import { useState } from "react";
import { Art } from "@/components/art";
import { screens } from "@/content/screens";

/** The five levels, as captures of the same screen with each one selected. */
const levels = [
  { name: "Very mild", screen: screens["log-1"] },
  { name: "Mild", screen: screens["log-2"] },
  { name: "Moderate", screen: screens["log-3"] },
  { name: "Severe", screen: screens["log-4"] },
  { name: "Very severe", screen: screens["log-5"] },
] as const;

/** The app's severity list, cut from its screen, with buttons that work. */
export function Severity() {
  const [level, setLevel] = useState(1);
  const [seen, setSeen] = useState([1]);

  return (
    <div className="severity" role="group" aria-label="Severity of a symptom">
      {seen.map((index) => (
        <div
          key={index}
          className="severity__level"
          data-shown={index === level || undefined}
          aria-hidden={index !== level}
        >
          <Art
            picture={levels[index].screen.picture}
            alt={`The severity list in the app, with ${levels[index].name.toLowerCase()} selected.`}
            sizes="(min-width: 48rem) min(52vw, 46rem), 104vw"
          />
        </div>
      ))}
      <div className="severity__spots">
        {levels.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            className="app-spot"
            aria-label={name}
            aria-pressed={index === level}
            onClick={() => {
              setLevel(index);
              setSeen((before) =>
                before.includes(index) ? before : [...before, index],
              );
            }}
          />
        ))}
      </div>
    </div>
  );
}
