"use client";

import { useId, type ReactNode } from "react";
import { Check } from "@/components/icons";

/**
 * One choice of a few, as a group of radio buttons.
 *
 * `segments` puts them side by side in one shape. `rows` is a list with room
 * for longer names.
 */
export function Choice({
  label,
  isLabelShown = false,
  look,
  options,
  chosen,
  onChoose,
}: {
  label: string;
  /** Whether the label is on the page, or only there for screen readers. */
  isLabelShown?: boolean;
  look: "segments" | "rows";
  options: readonly { name: string; face?: ReactNode }[];
  chosen: number;
  onChoose: (index: number) => void;
}) {
  const group = useId();
  return (
    <fieldset className="choice">
      <legend className={isLabelShown ? "choice__label" : "sr-only"}>
        {label}
      </legend>
      <div className={look}>
        {options.map(({ name, face }, index) => (
          <label key={name}>
            <input
              type="radio"
              name={group}
              checked={index === chosen}
              aria-label={face ? name : undefined}
              onChange={() => onChoose(index)}
            />
            {face ?? <span>{name}</span>}
            {look === "rows" && <Check />}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
