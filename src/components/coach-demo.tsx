"use client";

import {
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { Art } from "@/components/art";
import {
  Bars,
  Compare,
  Flag,
  Page,
  Person,
  Play,
  Repeat,
  Ring,
  Similar,
} from "@/components/icons";
import { Phone, phoneWidth } from "@/components/phone";
import { useClip, type ClipState } from "@/components/use-clip";
import { CAPTURE_WIDTH, session } from "@/content/session";
import { isStill } from "@/lib/motion";

type Mode = "live" | "report";

const modes = [
  { id: "live", name: "Live exercise" },
  { id: "report", name: "Exercise report" },
] as const;

type Step = {
  icon: typeof Play;
  title: string;
  text: string;
  /** Whether a press on the step also plays the video comparison. */
  playsComparison?: boolean;
};

/** An exercise from its start to its end. Each step is a part of the recording. */
const liveSteps: readonly Step[] = [
  {
    icon: Person,
    title: "Follow the movement",
    text: "A moving figure demonstrates the exercise, and short instructions tell you when to raise or lower your arms.",
  },
  {
    icon: Ring,
    title: "See how far you’re moving",
    text: "The ring around the camera view fills as your arms go up. It’s full when you reach your usual range.",
  },
  {
    icon: Repeat,
    title: "Keep count of repetitions",
    text: "Motion Coach counts a repetition each time you return to the starting position.",
  },
  {
    icon: Flag,
    title: "Finish your exercise",
    text: "Stop at any point, or complete the planned repetitions. Motion Coach then prepares your report.",
  },
];

/** The report from its top to its end. */
const reportSteps: readonly Step[] = [
  {
    icon: Page,
    title: "Session overview",
    text: "See how many repetitions you completed, and how your range of motion compares with the demonstration and your earlier sessions.",
  },
  {
    icon: Bars,
    title: "Individual repetitions",
    text: "Compare your range of motion from one repetition to the next.",
  },
  {
    icon: Compare,
    title: "Video comparison",
    text: "Watch yourself next to the demonstration, one repetition at a time, and slow the video down if you’d like.",
    playsComparison: true,
  },
  {
    icon: Similar,
    title: "Match score",
    text: "The score shows how closely your movement followed the demonstration. It isn’t a measure of your health.",
  },
];

/** The width from which the steps are beside the phone, as in coach.css. */
const BESIDE = "(min-width: 52rem)";

function subscribeToWidth(onChange: () => void) {
  const query = window.matchMedia(BESIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const { exercise, report } = session;

/** Whether a recording has a picture of its own to show. */
const hasStarted = (state: ClipState) =>
  state !== "waiting" && state !== "failed";

const stepAt = (seconds: number) =>
  Math.max(
    0,
    exercise.steps.findLastIndex((from) => from <= seconds),
  );

/**
 * Motion Coach on one phone, in the two stages of an exercise.
 *
 * Both stages are recordings and captures of one session in the app. The
 * buttons on the phone are the app's own, and the steps beside it lead through
 * what it shows. The phone stays where it is, and only its screen and the
 * steps change.
 */
export function CoachDemo({
  children,
  foot,
}: {
  /** The heading and the introduction. */
  children: ReactNode;
  /** What follows the steps. */
  foot: ReactNode;
}) {
  const [mode, setMode] = useState<Mode>("live");
  /** Whether the report is needed soon, so that its pictures load early. */
  const [near, setNear] = useState(false);
  const [liveStep, setLiveStep] = useState(() => stepAt(exercise.start));
  const [reportStep, setReportStep] = useState(0);
  const switches = useRef<HTMLFieldSetElement>(null);
  const steps = useRef<HTMLOListElement>(null);
  const page = useRef<HTMLDivElement>(null);
  /** Whether the report is moving to a step that was chosen. */
  const isJumping = useRef(false);

  const isLive = mode === "live";
  const exerciseVideo = useRef<HTMLVideoElement>(null);
  const comparisonVideo = useRef<HTMLVideoElement>(null);

  /** Keep the steps with the recording, and fill the line of the current one. */
  const followExercise = useCallback((seconds: number) => {
    const step = stepAt(seconds);
    const from = exercise.steps[step];
    const to = exercise.steps[step + 1] ?? exercise.duration;
    steps.current?.style.setProperty(
      "--done",
      Math.min(1, (seconds - from) / (to - from)).toFixed(3),
    );
    setLiveStep(step);
  }, []);

  const workout = useClip({
    videoRef: exerciseVideo,
    src: exercise.video,
    start: exercise.start,
    isActive: isLive,
    startsAlone: true,
    onTime: followExercise,
  });
  const comparison = useClip({
    videoRef: comparisonVideo,
    src: report.video,
    isActive: !isLive,
  });

  /** Bring a part of the report into view on the phone. */
  const scrollTo = (index: number) => {
    const element = page.current;
    if (!element) return;
    const top = (report.steps[index] * element.clientWidth) / CAPTURE_WIDTH;
    isJumping.current = Math.abs(element.scrollTop - top) > 1;
    element.scrollTo({ top, behavior: isStill() ? "auto" : "smooth" });
    setReportStep(index);
  };

  /** Find the part of the report that is in view. */
  const followPage = () => {
    const element = page.current;
    if (!element || isJumping.current) return;
    const top = (element.scrollTop * CAPTURE_WIDTH) / element.clientWidth;
    const isAtEnd =
      element.scrollTop + element.clientHeight >= element.scrollHeight - 2;
    setReportStep(
      isAtEnd
        ? report.steps.length - 1
        : Math.max(
            0,
            report.steps.findLastIndex((at) => at <= top + 160),
          ),
    );
  };

  const clip = isLive ? workout : comparison;
  const problem =
    clip.state === "failed"
      ? "The video couldn’t be loaded. Check your internet connection, then select play to try again."
      : clip.isSlow
        ? "Loading the video…"
        : null;

  const change = (to: Mode) => {
    setNear(true);
    setMode(to);
  };

  /**
   * Go to the other stage from a button that disappears with this one. The
   * focus moves to the switch, so that the keyboard continues from there.
   */
  const go = (to: Mode) => {
    change(to);
    switches.current
      ?.querySelector<HTMLInputElement>(`[value="${to}"]`)
      ?.focus({ preventScroll: true });
  };

  const practiceAgain = () => {
    go("live");
    workout.play(0);
  };

  const toggle = (clip: typeof workout) => {
    if (clip.state === "playing") clip.pause();
    else clip.play(clip.state === "ended" ? 0 : undefined);
  };

  const showReportStep = (index: number) => {
    scrollTo(index);
    if (reportSteps[index].playsComparison && comparison.state !== "playing")
      toggle(comparison);
  };

  /** Play the repetition before or after the current one. */
  const skip = (by: 1 | -1) => {
    const now = comparisonVideo.current?.currentTime ?? 0;
    const current = Math.max(
      0,
      report.starts.findLastIndex((at) => at <= now + 0.05),
    );
    const last = report.starts.length - 1;
    comparison.play(report.starts[Math.min(last, Math.max(0, current + by))]);
  };

  return (
    <div className="coach__grid">
      <div className="coach__copy">{children}</div>

      <div
        className="coach__stage"
        onPointerEnter={() => setNear(true)}
        onFocus={() => setNear(true)}
      >
        <fieldset ref={switches} className="mode">
          <legend className="sr-only">Stage of the exercise</legend>
          {modes.map(({ id, name }) => (
            <label key={id}>
              <input
                type="radio"
                name="coach-mode"
                value={id}
                checked={mode === id}
                onChange={() => change(id)}
              />
              {name}
            </label>
          ))}
        </fieldset>

        <Phone className="coach__phone">
          <div className="stage stage--live" data-shown={isLive || undefined}>
            {/* A press anywhere on the exercise plays or pauses it. */}
            <div
              className="stage__exercise"
              style={{ backgroundImage: `url(${exercise.poster.blur})` }}
              onClick={() => toggle(workout)}
            >
              <Art
                picture={exercise.poster}
                alt={exercise.alt}
                sizes={phoneWidth}
              />
              <Recording
                ref={exerciseVideo}
                isShown={hasStarted(workout.state)}
              />
            </div>
            <AppButton
              box={exercise.play}
              label={
                workout.state === "playing"
                  ? "Pause the exercise"
                  : "Play the exercise"
              }
              isPlay={workout.state !== "playing"}
              onPress={() => toggle(workout)}
            />
            <AppButton
              box={exercise.finish}
              label="Finish the exercise"
              onPress={() => go("report")}
            />
          </div>

          <div
            className="stage stage--report"
            data-shown={!isLive || undefined}
          >
            <div
              ref={page}
              className="report"
              role="region"
              aria-label="Exercise report"
              tabIndex={0}
              onScroll={followPage}
              onScrollEnd={() => {
                isJumping.current = false;
              }}
              onWheel={() => {
                isJumping.current = false;
              }}
              onTouchStart={() => {
                isJumping.current = false;
              }}
            >
              <div
                className="report__page"
                style={{
                  aspectRatio: `${report.page.width} / ${report.page.height}`,
                }}
              >
                {near && (
                  <Art
                    picture={report.page}
                    alt={report.alt}
                    sizes={phoneWidth}
                  />
                )}
                <div
                  className="report__card"
                  style={{
                    ...place(report.card, report.page.height),
                    borderRadius: `${(100 * report.cardRadius) / report.card[2]}% / ${(100 * report.cardRadius) / report.card[3]}%`,
                  }}
                  onClick={() => toggle(comparison)}
                >
                  <Recording
                    ref={comparisonVideo}
                    isShown={hasStarted(comparison.state)}
                  />
                </div>
                <AppButton
                  box={report.previous}
                  height={report.page.height}
                  label="Play the previous repetition"
                  onPress={() => skip(-1)}
                />
                <AppButton
                  box={report.play}
                  height={report.page.height}
                  label={
                    comparison.state === "playing"
                      ? "Pause the comparison"
                      : "Play the comparison"
                  }
                  isPlay={
                    comparison.state !== "playing" &&
                    comparison.state !== "waiting"
                  }
                  onPress={() => toggle(comparison)}
                />
                <AppButton
                  box={report.next}
                  height={report.page.height}
                  label="Play the next repetition"
                  onPress={() => skip(1)}
                />
                <AppButton
                  box={report.again}
                  height={report.page.height}
                  label="Practice again"
                  onPress={practiceAgain}
                />
              </div>
            </div>
            <div className="report__bar" aria-hidden="true">
              {near && <Art picture={report.page} alt="" sizes={phoneWidth} />}
            </div>
          </div>
        </Phone>

        <p className="coach__note" role="status">
          {problem ??
            "This demo is a recording and doesn’t use your camera. Exercise footage: National Institute on Aging."}
        </p>
      </div>

      <div className="coach__steps stack">
        <Steps
          ref={steps}
          label="Steps of an exercise"
          steps={liveSteps}
          active={liveStep}
          isShown={isLive}
          onChoose={(index) => workout.play(exercise.steps[index])}
        />
        <Steps
          label="Parts of the report"
          steps={reportSteps}
          active={reportStep}
          isShown={!isLive}
          onChoose={showReportStep}
        />
      </div>

      <div className="coach__foot">{foot}</div>
    </div>
  );
}

/** A box on a page of the app, given in capture pixels. */
type Box = readonly [x: number, y: number, width: number, height: number];

const SCREEN_HEIGHT = 2622;

/** The place of a box, from its middle, so that a small button can grow. */
const place = (
  [x, y, width, height]: Box,
  pageHeight = SCREEN_HEIGHT,
): CSSProperties => ({
  left: `${(100 * (x + width / 2)) / CAPTURE_WIDTH}%`,
  top: `${(100 * (y + height / 2)) / pageHeight}%`,
  width: `${(100 * width) / CAPTURE_WIDTH}%`,
  height: `${(100 * height) / pageHeight}%`,
});

/** A recording over the picture that it continues. */
function Recording({
  ref,
  isShown,
}: {
  ref: Ref<HTMLVideoElement>;
  isShown: boolean;
}) {
  return (
    <video
      ref={ref}
      className="stage__video"
      data-started={isShown || undefined}
      muted
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}

/**
 * One of the app's own buttons, over its picture.
 *
 * `isPlay` draws the app's play button over the pause button that the
 * recording shows, for when the recording stands still.
 */
function AppButton({
  box,
  height,
  label,
  isPlay = false,
  onPress,
}: {
  box: Box;
  /** The height of the page that the box is on. The default is a screen. */
  height?: number;
  label: string;
  isPlay?: boolean;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      className="app-button"
      style={place(box, height)}
      data-play={isPlay || undefined}
      aria-label={label}
      onClick={onPress}
    >
      {isPlay && <Play />}
    </button>
  );
}

/**
 * The steps of one stage. They follow what the phone shows, and a press on one
 * goes to its part. On a small screen the phone is out of view by then, so the
 * steps are text.
 */
function Steps({
  ref,
  label,
  steps,
  active,
  isShown,
  onChoose,
}: {
  ref?: Ref<HTMLOListElement>;
  label: string;
  steps: readonly Step[];
  active: number;
  isShown: boolean;
  onChoose: (index: number) => void;
}) {
  const isBeside = useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(BESIDE).matches,
    () => false,
  );
  return (
    <ol
      ref={ref}
      className="steps"
      aria-label={label}
      data-shown={isShown || undefined}
    >
      {steps.map(({ icon: Icon, title, text }, index) => {
        const content = (
          <>
            <i>
              <Icon />
            </i>
            <strong>{title}</strong>
            <span>{text}</span>
          </>
        );
        return (
          <li key={title} aria-current={index === active ? "step" : undefined}>
            {isBeside ? (
              <button type="button" onClick={() => onChoose(index)}>
                {content}
              </button>
            ) : (
              <div>{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
