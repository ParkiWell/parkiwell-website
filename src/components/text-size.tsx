"use client";

import { useState, type ReactNode } from "react";
import { Art } from "@/components/art";
import { Choice } from "@/components/choice";
import { Layers } from "@/components/layers";
import { Phone, phoneWidth } from "@/components/phone";
import { pictures } from "@/lib/pictures";

/** The iPhone's text sizes that the captures were taken at. */
const sizes = [
  "Standard",
  "Large",
  "Extra large",
  "Very large",
  "Largest",
] as const;

/** What fits on the screen at each size. */
const visible = [
  "The dose that is due, an exercise, three shortcuts, and the start of today’s list fit on the screen.",
  "The dose that is due and an exercise fit on the screen, with their buttons below each other.",
  "The dose that is due and an exercise fit on the screen in a simpler layout.",
  "The dose that is due fills most of the screen, and the exercise follows below it.",
  "The dose that is due fills most of the screen, and the exercise follows below it.",
] as const;

const pictureOf = (size: number, contrast: boolean) =>
  size === 0 && !contrast
    ? pictures["app-home"]
    : pictures[
        `app-text-${size}${contrast ? "-contrast" : ""}` as "app-text-1"
      ];

const nameOf = (size: number, contrast: boolean) => `${size}-${contrast}`;

/**
 * Home at the text size and contrast that the visitor chooses.
 *
 * The controls come right before the phone, so that the two are on the screen
 * together on a small device too. The phone keeps its size and stands still.
 */
export function TextSize({ children }: { children: ReactNode }) {
  const [size, setSize] = useState(0);
  const [contrast, setContrast] = useState(false);
  /** Whether the visitor has come to the controls. */
  const [near, setNear] = useState(false);

  return (
    <div className="try">
      <div className="try__copy">{children}</div>
      <div
        className="try__controls"
        role="group"
        aria-label="Settings for the phone in the picture"
        onPointerEnter={() => setNear(true)}
        onFocus={() => setNear(true)}
      >
        <p className="try__label" role="status">
          Text size: <span>{sizes[size]}</span>
        </p>
        <Choice
          label="Text size"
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
          aria-describedby="try-note"
          className="switch"
          onClick={() => setContrast(!contrast)}
        >
          <span>Increase Contrast</span>
          <i aria-hidden="true" />
        </button>
      </div>
      <Phone className="try__phone">
        <Layers
          current={nameOf(size, contrast)}
          ahead={
            near
              ? [
                  ...sizes.map((_, index) => nameOf(index, contrast)),
                  nameOf(size, !contrast),
                ]
              : undefined
          }
          picture={(name) => {
            const [step, strong] = name.split("-");
            const index = Number(step);
            const hasContrast = strong === "true";
            return (
              <Art
                picture={pictureOf(index, hasContrast)}
                alt={`Home with ${sizes[index].toLowerCase()} text${hasContrast ? " and increased contrast" : ""}. ${visible[index]}`}
                sizes={phoneWidth}
              />
            );
          }}
        />
      </Phone>
      <p id="try-note" className="small try__note">
        Increase Contrast is an iPhone setting. In ParkiWell, it makes outlines
        and surfaces easier to tell apart.
      </p>
    </div>
  );
}
