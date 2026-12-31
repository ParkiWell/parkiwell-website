"use client";

import { useState, type ReactNode } from "react";
import { Art } from "@/components/art";
import { Choice } from "@/components/choice";
import { Layers } from "@/components/layers";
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
export function TextSize({ children }: { children: ReactNode }) {
  const [size, setSize] = useState(0);
  const [contrast, setContrast] = useState(false);

  return (
    <div className="try">
      <div className="try__copy">
        {children}
        <p className="try__label" role="status">
          Text size: <span>{sizes[size]}</span>
        </p>
        <Choice
          label="Text size on the phone"
          look="segments"
          options={sizes.map((name, index) => ({
            name,
            face: (
              <span
                aria-hidden="true"
                style={{ fontSize: `min(${1.0625 + index * 0.22}rem, 15vw)` }}
              >
                A
              </span>
            ),
          }))}
          chosen={size}
          onChoose={setSize}
        />
        <button
          type="button"
          role="switch"
          aria-checked={contrast}
          className="switch"
          onClick={() => setContrast(!contrast)}
        >
          <span>Increase Contrast</span>
          <i aria-hidden="true" />
        </button>
        <p className="small">
          On iPhone, ParkiWell also follows this setting. It adds stronger
          outlines and solid surfaces.
        </p>
      </div>
      <Phone pose={{ turn: -10, tilt: 2, sweep: 12, lean: 0.5 }} className="try__phone">
        <Layers
          current={`${size}-${contrast}`}
          picture={(name) => {
            const [step, strong] = name.split("-");
            const index = Number(step);
            const hasContrast = strong === "true";
            return (
              <Art
                picture={pictureOf(index, hasContrast)}
                alt={`Home with ${sizes[index].toLowerCase()} text${hasContrast ? " and increased contrast" : ""}. ${index > 1 ? "The name of the medication and the Mark as taken button fill most of the screen." : "A dose, Motion Coach, and three shortcuts fit on the screen."}`}
                sizes="18rem"
              />
            );
          }}
        />
      </Phone>
    </div>
  );
}
