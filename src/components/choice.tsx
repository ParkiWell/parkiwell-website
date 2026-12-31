"use client";

import type { ReactNode } from "react";
import { Check } from "@/components/icons";

/**
 * A few buttons of which one is chosen.
 *
 * `segments` puts them side by side in one shape. `rows` is a list with room
 * for longer names.
 */
export function Choice({
  label,
  look,
  options,
  chosen,
  onChoose,
  className = "",
}: {
  label: string;
  look: "segments" | "rows";
  options: readonly { name: string; face?: ReactNode }[];
  chosen: number;
  onChoose: (index: number) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={`${look} ${className}`}>
      {options.map(({ name, face }, index) => (
        <button
          key={name}
          type="button"
          aria-pressed={index === chosen}
          aria-label={face ? name : undefined}
          onClick={() => onChoose(index)}
        >
          {face ?? <span>{name}</span>}
          {look === "rows" && <Check />}
        </button>
      ))}
    </div>
  );
}
