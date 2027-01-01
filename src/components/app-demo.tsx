"use client";

import {
  useEffect,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { Art } from "@/components/art";
import { Restart } from "@/components/icons";
import { Phone, phoneWidth } from "@/components/phone";
import { TurningPhone } from "@/components/turning-phone";
import { CAPTURE, entryRow, screens, type Spot } from "@/content/screens";
import {
  beginAt,
  screenOf,
  step,
  type Act,
  type Demo,
  type Level,
  type ScreenName,
  type Task,
} from "@/lib/demo";

const share = (value: number, whole: number) => `${(100 * value) / whole}%`;

/**
 * Where a button is, and how far it can reach up and down. A button that is
 * small in the picture grows, and it ends halfway to the one above or below it.
 */
function placeOf(spot: Spot, spots: readonly Spot[]) {
  const [x, y, width, height] = spot.at;
  const top = y - height / 2;
  const bottom = y + height / 2;
  let highest = 0;
  let lowest: number = CAPTURE.height;
  for (const { at } of spots) {
    const isBeside = Math.abs(at[0] - x) >= (width + at[2]) / 2;
    if (isBeside) continue;
    if (at[1] < y) highest = Math.max(highest, (at[1] + at[3] / 2 + top) / 2);
    if (at[1] > y) lowest = Math.min(lowest, (at[1] - at[3] / 2 + bottom) / 2);
  }
  return {
    left: share(x, CAPTURE.width),
    "--drawn-wide": share(width, CAPTURE.width),
    "--drawn-tall": share(height, CAPTURE.height),
    "--middle": share(y, CAPTURE.height),
    "--highest": share(highest, CAPTURE.height),
    "--lowest": share(lowest, CAPTURE.height),
  } as CSSProperties;
}

const tasks = {
  dose: "Record a dose",
  symptom: "Log a symptom",
  coach: "Choose an exercise",
} as const satisfies Record<Task, string>;

const LEFT_OUT = "That part of the app isn’t included in this demo.";

/**
 * How long a new screen ignores the pointer, in milliseconds. A second tap by
 * accident would land on whatever the new screen has in the same place.
 */
const REST = 500;

/** The first buttons of a screen are its main ones. */
const LIKELY = 3;
/** The wait after the page has loaded, in milliseconds. */
const SETTLED = 2500;

/** The state, with the screen before it, which stays below a new one. */
type View = { demo: Demo; previous: ScreenName | null };

function advance({ demo, previous }: View, act: Act): View {
  const next = step(demo, act);
  const before = screenOf(demo);
  return {
    demo: next,
    previous: screenOf(next) === before ? previous : before,
  };
}

/**
 * The app on a phone, with a few things to try beside it.
 *
 * Each screen is a capture, with real buttons placed over the ones in the
 * picture. A few of the next screens load once the page is quiet, and the rest
 * when the visitor approaches the phone.
 */
export function AppDemo({
  start = ["home"],
  offers = ["dose", "symptom", "coach"],
  coachHref,
  turns = false,
  className = "",
}: {
  /** The pages that are open at first, from the tab to the one on the screen. */
  start?: Demo["path"];
  /** The tasks to offer beside the phone. */
  offers?: readonly Task[];
  /** Where “Start with the camera” leads. */
  coachHref: string;
  /** Whether the phone turns toward the pointer. Otherwise it stands still. */
  turns?: boolean;
  className?: string;
}) {
  const Device = turns ? TurningPhone : Phone;
  const sizes = phoneWidth;
  const [initial] = useState(() => beginAt(...start));
  const [{ demo, previous }, act] = useReducer(advance, {
    demo: initial,
    previous: null,
  });
  /** How many of the screens that one press can open are loaded early. */
  const [ahead, setAhead] = useState(0);
  const [touched, setTouched] = useState(false);
  const app = useRef<HTMLDivElement>(null);
  const changedAt = useRef(0);
  /** The severity whose row has arrived. */
  const [rowReady, setRowReady] = useState<Level | null>(null);
  const current = screenOf(demo);
  const { title, spots, hint } = screens[current];
  /** The screens whose pictures have arrived. */
  const [arrived, setArrived] = useState<readonly ScreenName[]>([current]);
  /** The one on the phone, which stays until the next one has arrived. */
  const [shown, setShown] = useState(current);
  const isReady = arrived.includes(current);
  if (isReady && shown !== current) setShown(current);

  /** A picture that failed counts as well, because its text is useful. */
  const arrive = (name: ScreenName) =>
    setArrived((before) =>
      before.includes(name) ? before : [...before, name],
    );

  const send = (next: Act, { timeStamp }: { timeStamp: number }) => {
    if (next.type !== "outside") changedAt.current = timeStamp;
    setAhead(Infinity);
    setTouched(next.type !== "reset");
    act(next);
  };

  // A finger gives no warning before it presses. Load the most likely screens
  // once the page itself has finished.
  useEffect(() => {
    let timer = 0;
    const prepare = () => {
      timer = window.setTimeout(
        () => setAhead((before) => Math.max(before, LIKELY)),
        SETTLED,
      );
    };
    if (document.readyState === "complete") prepare();
    else window.addEventListener("load", prepare, { once: true });
    return () => {
      window.removeEventListener("load", prepare);
      window.clearTimeout(timer);
    };
  }, []);

  /** The keyboard sends clicks without a count, and never by accident. */
  const isKeyboard = (event: MouseEvent) => event.detail === 0;
  const isTooSoon = (event: MouseEvent) =>
    !isKeyboard(event) && event.timeStamp - changedAt.current < REST;

  /**
   * Do something that removes the button in use. Focus moves to the phone, so
   * that the keyboard and a screen reader continue from there.
   */
  const leave = (next: Act, event: MouseEvent | KeyboardEvent) => {
    send(next, event);
    app.current?.focus({
      preventScroll: true,
      focusVisible: event.type === "keydown" || isKeyboard(event as MouseEvent),
    } as FocusOptions);
  };

  // Keep the screens that one more press can reach, and drop the rest. The
  // tasks beside the phone come first, because most visitors start with one.
  const next: Act[] = [
    ...offers.map((task): Act => ({ type: "task", task })),
    ...spots.flatMap((spot) => (spot.act ? [spot.act] : [])),
  ];
  const reachable = [
    ...new Set(next.map((press) => screenOf(step(demo, press)))),
  ].slice(0, ahead);
  const kept = [
    ...new Set([...reachable, ...(previous ? [previous] : []), shown, current]),
  ];

  // The capture of the symptom list says "Mild". A row for another severity
  // covers it, and loads while that severity is being chosen.
  const level = demo.draft === "unrated" ? null : (demo.draft ?? demo.symptom);
  const row = level && level !== 2 && entryRow(level, demo.dose === "due");
  const isRowShown =
    isReady &&
    demo.path.at(-1) === "symptoms" &&
    demo.symptom &&
    rowReady === level;

  return (
    <div className={`demo ${className}`}>
      <Device>
        <div
          ref={app}
          className="app"
          tabIndex={-1}
          role="group"
          aria-label="Interactive demo of ParkiWell with sample information"
          onPointerEnter={() => setAhead(Infinity)}
          onFocus={() => setAhead(Infinity)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && demo.path.length > 1)
              leave({ type: "back" }, event);
          }}
          onClick={(event) => {
            // A press on a part of the picture that has no button.
            if ((event.target as Element).closest("button, a")) return;
            if (isTooSoon(event)) return;
            send({ type: "outside", message: hint ?? LEFT_OUT }, event);
          }}
        >
          {kept.map((name) => {
            const isCurrent = name === shown;
            return (
              <div
                key={name}
                className="app-screen"
                data-current={isCurrent || undefined}
                data-below={name === previous || undefined}
                data-enter={(isCurrent && demo.entrance) || undefined}
                aria-hidden={!isCurrent}
                onLoadCapture={() => arrive(name)}
                onErrorCapture={() => arrive(name)}
              >
                <Art
                  picture={screens[name].picture}
                  alt={screens[name].alt}
                  sizes={sizes}
                />
              </div>
            );
          })}
          {row && (
            <div
              key={level}
              className="app-row"
              data-shown={isRowShown || undefined}
              style={{ top: share(row.top, CAPTURE.height) }}
              onLoadCapture={() => setRowReady(level)}
            >
              <Art picture={row.picture} alt="" sizes={sizes} />
            </div>
          )}
          {/* The buttons belong to the picture, so they wait for it too. */}
          <div className="app-spots">
            {(isReady ? spots : []).map((spot) => {
              const place = placeOf(spot, spots);
              const key = `${current}-${spot.label}`;
              return spot.leadsTo ? (
                <a
                  key={key}
                  href={coachHref}
                  className="app-spot"
                  aria-label={spot.label}
                  onClick={(event) => {
                    if (isTooSoon(event)) event.preventDefault();
                  }}
                  style={place}
                />
              ) : (
                <button
                  key={key}
                  type="button"
                  className="app-spot"
                  aria-label={spot.label}
                  onClick={(event) => {
                    if (spot.act && !isTooSoon(event)) leave(spot.act, event);
                  }}
                  style={place}
                />
              );
            })}
          </div>
        </div>
      </Device>

      <div className="demo__panel">
        <div className="demo__tasks" role="group" aria-label="Things to try">
          {offers.map((task) => (
            <button
              key={task}
              type="button"
              onClick={(event) => send({ type: "task", task }, event)}
            >
              {tasks[task]}
            </button>
          ))}
        </div>
        <div className="demo__line">
          <p role="status">
            {isReady ? (
              (demo.message ??
              (touched && <span className="sr-only">{title}</span>))
            ) : (
              <span className="demo__wait">Loading the next screen…</span>
            )}
          </p>
          {isReady && !demo.message && (
            <p>This demo uses sample information and doesn’t save anything.</p>
          )}
          {touched && (
            <button
              type="button"
              className="demo__reset"
              onClick={(event) => leave({ type: "reset", to: initial }, event)}
            >
              <Restart />
              Start over
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
