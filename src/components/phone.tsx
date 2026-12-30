"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { pieces, useTurn } from "@/components/use-turn";

/*
 * A phone built from flat pieces in 3D space, so that it can turn while its
 * screen stays part of the page. Every length is a multiple of its width, and
 * the proportions are those of an iPhone 17 Pro.
 */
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

/** The metal frame: four sides, and corners made of narrow strips. */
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

/** The buttons on the sides, as [side, distance from the middle, length]. */
const keys = [
  [1, -0.292, 0.21],
  [-1, -0.598, 0.08],
  [-1, -0.403, 0.14],
  [-1, -0.229, 0.14],
] as const;

const css = (values: Record<`--${string}`, string | number>) =>
  values as CSSProperties;

export type Pose = {
  /** Degrees around the vertical axis. Positive turns the left side forward. */
  turn: number;
  /** Degrees around the horizontal axis. */
  tilt?: number;
  /** Degrees that scrolling through the page adds, half on each side. */
  sweep?: number;
  /** How strongly the phone looks toward the pointer. The usual amount is 1. */
  lean?: number;
};

export function Phone({
  pose,
  children,
  className = "",
}: {
  pose: Pose;
  children: ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  useTurn(root, pose);
  // Only the first pose is rendered. After that, `useTurn` moves the phone.
  const [first] = useState(() => pieces(pose.turn, pose.tilt ?? 0));

  return (
    <div ref={root} className={`phone ${className}`}>
      <div className="phone__shadow" style={{ transform: first.shadow }} />
      <div className="phone__body" style={{ transform: first.body }}>
        {frame.map(({ facing, x, y, out, length }) => (
          <i
            key={`${facing}`}
            className="phone__strip"
            style={css({
              "--facing": `${facing}deg`,
              "--x": x.toFixed(4),
              "--y": y.toFixed(4),
              "--out": out.toFixed(4),
              "--length": length.toFixed(4),
            })}
          />
        ))}
        {keys.map(([side, y, length]) => (
          <i
            key={`${side}${y}`}
            className="phone__key"
            style={css({ "--side": side, "--y": y, "--length": length })}
          />
        ))}
        <div className="phone__face">
          <div className="phone__screen">{children}</div>
          <i className="phone__camera" />
          <i
            className="phone__glare phone__glare--left"
            style={{ opacity: first.left }}
          />
          <i
            className="phone__glare phone__glare--right"
            style={{ opacity: first.right }}
          />
        </div>
      </div>
    </div>
  );
}
