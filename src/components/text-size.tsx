"use client";

import { useId, useState } from "react";
import { Art } from "@/components/art";
import { Phone } from "@/components/phone";
import { pictures } from "@/lib/pictures";

/** The iPhone's text sizes that the captures were taken at. */
const sizes = [
  "Standard",
  "Large",
  "Extra large",
  "Very large",
  "Largest",
] as const;

const pictureOf = (size: number, contrast: boolean) =>
  size === 0 && !contrast
    ? pictures["app-home"]
    : pictures[
        `app-text-${size}${contrast ? "-contrast" : ""}` as "app-text-1"
      ];

/** Home at the text size and contrast that the visitor chooses. */
export function TextSize() {
  const [size, setSize] = useState(0);
  const [contrast, setContrast] = useState(false);
  const [seen, setSeen] = useState(["0-false"]);
  const id = useId();
  const current = `${size}-${contrast}`;

  const show = (nextSize: number, nextContrast: boolean) => {
    const next = `${nextSize}-${nextContrast}`;
    setSize(nextSize);
    setContrast(nextContrast);
    setSeen((before) => (before.includes(next) ? before : [...before, next]));
  };

  return (
    <div className="try">
      <div className="try__size">
        <label htmlFor={id} className="heading">
          Text size
        </label>
        <p aria-hidden="true">{sizes[size]}</p>
        <div className="try__range">
          <span aria-hidden="true">A</span>
          <input
            id={id}
            type="range"
            min={0}
            max={sizes.length - 1}
            step={1}
            value={size}
            aria-valuetext={sizes[size]}
            style={{ "--at": size / (sizes.length - 1) } as React.CSSProperties}
            onChange={(event) => show(Number(event.target.value), contrast)}
          />
          <span aria-hidden="true">A</span>
        </div>
      </div>
      <Phone pose={{ turn: -13, tilt: 5, sweep: 34 }} className="try__phone">
        {seen.map((key) => {
          const [step, strong] = key.split("-");
          const isCurrent = key === current;
          return (
            <div
              key={key}
              className="stage__part"
              data-shown={isCurrent || undefined}
              aria-hidden={!isCurrent}
            >
              <Art
                picture={pictureOf(Number(step), strong === "true")}
                alt={`Home with ${sizes[Number(step)].toLowerCase()} text${strong === "true" ? " and increased contrast" : ""}. ${Number(step) > 1 ? "The name of the medication and the Mark as taken button fill most of the screen." : "A dose, Motion Coach, and three shortcuts fit on the screen."}`}
                sizes="22rem"
              />
            </div>
          );
        })}
      </Phone>
      <div className="try__contrast">
        <button
          type="button"
          role="switch"
          aria-checked={contrast}
          onClick={() => show(size, !contrast)}
        >
          <span className="heading">Increased contrast</span>
          <i aria-hidden="true" />
        </button>
        <p>Stronger outlines and solid colors around every control.</p>
      </div>
    </div>
  );
}
