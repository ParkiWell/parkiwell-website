"use client";

import { useRef, useState } from "react";
import { Art } from "@/components/art";
import { Phone, type Pose } from "@/components/phone";
import { CAPTURE, screenOf, screens, type Spot } from "@/content/screens";

const share = (value: number, whole: number) => `${(100 * value) / whole}%`;

type View = {
  current: string;
  previous?: string;
  entrance?: "push" | "fade";
  /** Whether the visitor has recorded the dose. */
  taken: boolean;
};

/**
 * The app on a 3D phone. The buttons work, and the phone turns when it is
 * dragged.
 *
 * Each screen is a capture, with real buttons placed over the ones in the
 * picture. Screens load when the visitor first approaches the phone, so a
 * visit that only scrolls past downloads one of them.
 */
export function AppPhone({
  start = "home",
  pose,
  sizes,
  hint = false,
  className,
}: {
  start?: keyof typeof screens;
  pose: Pose;
  sizes: string;
  /** Point out the first button for a moment. */
  hint?: boolean;
  className?: string;
}) {
  const [view, setView] = useState<View>({ current: start, taken: false });
  /** Screens in the page, in the order in which they were first needed. */
  const [loaded, setLoaded] = useState<string[]>([start]);
  const [near, setNear] = useState(false);
  const [touched, setTouched] = useState(false);
  const app = useRef<HTMLDivElement>(null);
  const { title, spots } = screenOf(view.current);

  /** The version of a screen that matches what the visitor did. */
  const versionOf = (name: string, taken: boolean) => {
    if (!taken) return name;
    // The message about the symptom exists only for a dose that is still due.
    if (name === "home-saved") return "home-taken";
    return `${name}-taken` in screens ? `${name}-taken` : name;
  };

  const load = (names: string[]) =>
    setLoaded((before) => [
      ...before,
      ...names.filter((name) => !before.includes(name)),
    ]);

  const approach = () => {
    if (near) return;
    setNear(true);
    load(spots.map((spot) => versionOf(spot.to, view.taken)));
  };

  const press = (spot: Spot, byKeyboard: boolean) => {
    const taken =
      spot.dose === undefined ? view.taken : spot.dose === "taken";
    const next = versionOf(spot.to, taken);
    setTouched(true);
    setView({
      current: next,
      previous: view.current,
      entrance: spot.push ? "push" : "fade",
      taken,
    });
    load([next, ...screenOf(next).spots.map((s) => versionOf(s.to, taken))]);
    // The button is gone with its screen, so keep the keyboard on the phone.
    if (byKeyboard) app.current?.focus({ preventScroll: true });
  };

  return (
    <Phone pose={pose} className={className}>
      <div
        ref={app}
        className="app"
        tabIndex={-1}
        role="group"
        aria-label="ParkiWell on a phone. The buttons work."
        onPointerEnter={approach}
        onPointerDown={approach}
        onFocus={approach}
      >
        {loaded.map((name) => {
          const isCurrent = name === view.current;
          return (
            <div
              key={name}
              className="app-screen"
              data-current={isCurrent || undefined}
              data-below={name === view.previous || undefined}
              data-enter={(isCurrent && view.entrance) || undefined}
              aria-hidden={!isCurrent}
            >
              <Art
                picture={screenOf(name).picture}
                alt={screenOf(name).alt}
                sizes={sizes}
              />
            </div>
          );
        })}
        <div className="app-spots">
          {spots.map((spot, index) => {
            const [x, y, width, height] = spot.at;
            return (
              <button
                key={`${view.current}-${spot.label}`}
                type="button"
                className="app-spot"
                aria-label={spot.label}
                data-first={
                  (hint && !touched && index === 0) || undefined
                }
                onClick={(event) => press(spot, event.detail === 0)}
                style={{
                  left: share(x, CAPTURE.width),
                  top: share(y, CAPTURE.height),
                  width: share(width, CAPTURE.width),
                  height: share(height, CAPTURE.height),
                }}
              />
            );
          })}
        </div>
        <p className="sr-only" role="status">
          {touched ? title : ""}
        </p>
      </div>
    </Phone>
  );
}
