import type { CSSProperties, ReactNode, Ref } from "react";

/*
 * The phone. Every phone on the site is this one, so they all have the same
 * shape, metal, glass, and shadow. It stands upright, and the visitor sees it
 * from slightly to the right, where the metal side shows its thickness.
 * `turning-phone.tsx` lets one of them follow the pointer.
 *
 * Every length is a multiple of its width, and the proportions are those of an
 * iPhone 17 Pro. phone.css has the drawing and the size.
 */

/** The width of a phone, for the `sizes` attribute of its pictures. */
export const phoneWidth = "(min-width: 64rem) clamp(17rem, 34vh, 21rem), 17rem";

const HEIGHT = 2.086;
const RADIUS = 0.1822;
/** Flat strips in each rounded corner of the frame. */
const FACETS = 7;

type Strip = {
  /** The direction the strip faces, in degrees clockwise from the right. */
  facing: number;
  x: number;
  y: number;
  /** Distance from the point (x, y) to the strip. */
  out: number;
  length: number;
};

/** The metal sides: four long ones, and corners made of narrow strips. */
const frame: Strip[] = [
  { facing: 0, x: 0, y: 0, out: 0.5, length: HEIGHT - 2 * RADIUS },
  { facing: 180, x: 0, y: 0, out: 0.5, length: HEIGHT - 2 * RADIUS },
  { facing: 90, x: 0, y: 0, out: HEIGHT / 2, length: 1 - 2 * RADIUS },
  { facing: 270, x: 0, y: 0, out: HEIGHT / 2, length: 1 - 2 * RADIUS },
  ...(
    [
      [1, 1, 0],
      [-1, 1, 90],
      [-1, -1, 180],
      [1, -1, 270],
    ] as const
  ).flatMap(([right, down, start]) =>
    Array.from({ length: FACETS }, (_, index) => {
      const half = Math.PI / 4 / FACETS;
      return {
        facing: start + (90 * (index + 0.5)) / FACETS,
        x: right * (0.5 - RADIUS),
        y: down * (HEIGHT / 2 - RADIUS),
        out: RADIUS * Math.cos(half),
        // Neighbors overlap slightly, so no light shows between them.
        length: 2 * RADIUS * Math.sin(half) + 0.005,
      };
    }),
  ),
];

/** Where the visitor looks from, to the right of the middle. */
const VIEW = 1.22;

/** Whether a side is in view while the phone stands upright. */
const isInView = ({ facing, x, y, out }: Strip) => {
  const angle = (facing * Math.PI) / 180;
  const across = Math.cos(angle);
  const down = Math.sin(angle);
  return (VIEW - x - out * across) * across - (y + out * down) * down > 0;
};

const sidesInView = frame.filter(isInView);

/** The buttons on the sides, as [side, distance from the middle, length]. */
const keys = [
  [1, -0.292, 0.21],
  [-1, -0.598, 0.08],
  [-1, -0.403, 0.14],
  [-1, -0.229, 0.14],
] as const;

const css = (values: Record<`--${string}`, string | number>) =>
  values as CSSProperties;

/** A phone that stands still, whatever happens on its screen. */
export function Phone({
  children,
  className = "",
  hasAllSides = false,
  ref,
}: {
  children: ReactNode;
  className?: string;
  /** Whether to draw the sides that only a phone that turns can show. */
  hasAllSides?: boolean;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div ref={ref} className={`phone ${className}`}>
      <i className="phone__shadow" />
      <div className="phone__frame">
        {(hasAllSides ? frame : sidesInView).map(
          ({ facing, x, y, out, length }) => (
            <i
              key={facing}
              className="phone__strip"
              style={css({
                "--facing": `${facing}deg`,
                "--x": x.toFixed(4),
                "--y": y.toFixed(4),
                "--out": out.toFixed(4),
                "--length": length.toFixed(4),
              })}
            />
          ),
        )}
        {keys
          .filter(([side]) => hasAllSides || side > 0)
          .map(([side, y, length]) => (
            <i
              key={`${side}${y}`}
              className="phone__key"
              style={css({ "--side": side, "--y": y, "--length": length })}
            />
          ))}
      </div>
      <div className="phone__face">
        <div className="phone__screen">{children}</div>
        <i className="phone__camera" />
        <i className="phone__glass" />
        <i className="phone__edge" />
      </div>
    </div>
  );
}
