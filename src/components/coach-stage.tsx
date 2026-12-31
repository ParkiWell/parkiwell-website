"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Art } from "@/components/art";
import { Choice } from "@/components/choice";
import { Pause, Play } from "@/components/icons";
import { Layers } from "@/components/layers";
import { Phone } from "@/components/phone";
import { mayMove, subscribeToMotion } from "@/lib/motion";
import { clips, pictures } from "@/lib/pictures";

const exercises = [
  {
    clip: clips["arm-raises"],
    name: "Arm raises",
    alt: "Motion Coach during arm raises. Lines follow the instructor’s shoulders, elbows, and wrists, a ring fills as her arms go up, and a large number counts repetitions.",
  },
  {
    clip: clips["elbow-bends"],
    name: "Elbow bends",
    alt: "Motion Coach during elbow bends. Lines follow the instructor’s arms, a ring fills as her hands come up, and a large number counts repetitions.",
  },
  {
    clip: clips["forward-reach"],
    name: "Forward reaches",
    alt: "Motion Coach during forward reaches. Lines follow the instructor’s arms, a ring fills as she reaches forward, and a large number counts repetitions.",
  },
] as const;

const report = [
  {
    name: "Overview",
    picture: pictures["app-report-1"],
    alt: "The top of the exercise report for arm raises: 5 repetitions in 22 seconds, a consistent range of motion, and no adjustments suggested.",
  },
  {
    name: "Video comparison",
    picture: pictures["app-report-2"],
    alt: "The video comparison in the report. The recording plays beside the reference video, above a timeline of the repetitions.",
  },
  {
    name: "Details",
    picture: pictures["app-report-3"],
    alt: "The end of the report, with rows for repetitions, measurements, the movement match score, and an explanation of the results.",
  },
] as const;

const sides = [{ name: "Live feedback" }, { name: "Exercise report" }] as const;

/**
 * The phone turns to its other side when the report comes up. Otherwise it
 * hardly moves, so that the exercise is easy to watch.
 */
const poses = {
  live: { turn: 9, tilt: 1.5, sweep: 4, lean: 0.12 },
  report: { turn: -9, tilt: 1.5, sweep: 4, lean: 0.12 },
} as const;

/**
 * Motion Coach on a phone: the exercise as it happens, and then its report.
 *
 * The exercise is a recording of the app itself, following a video of an
 * instructor in place of a camera. It loads when the section comes near, runs
 * only on screen, and waits for a press when motion is reduced.
 */
export function CoachStage({
  heading: Heading,
  sizes,
  children,
}: {
  /** The level below the heading that `children` starts with. */
  heading: "h2" | "h3";
  /** The width of the phone, for choosing picture files. */
  sizes: string;
  children: ReactNode;
}) {
  const [side, setSide] = useState(0);
  const [chosen, setChosen] = useState(0);
  const [part, setPart] = useState(0);
  const [playing, setPlaying] = useState(false);
  /** Whether the recording has replaced the poster. It stays when paused. */
  const [started, setStarted] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  /** Whether the recording should run whenever it is on screen. */
  const wanted = useRef(false);
  /** Whether the visitor paused. This carries over to the next exercise. */
  const held = useRef(false);
  const visible = useRef(false);
  /** Start or stop the recording to match the refs above. */
  const sync = useRef(() => {});
  const { clip, alt } = exercises[chosen];
  const isLive = side === 0;

  useEffect(() => {
    const element = video.current;
    const box = stage.current;
    if (!element || !box) return;
    if (mayMove() && !held.current) wanted.current = true;

    sync.current = () => {
      if (!visible.current || !wanted.current || !isLive || document.hidden) {
        element.pause();
        return;
      }
      // A failed download leaves an error behind, and a new address clears it.
      if (!element.currentSrc || element.error) {
        element.src = clip.video;
        // The poster shows this moment, so playback starts from it.
        element.currentTime = clip.start;
      }
      // A browser can refuse to start a clip. The poster stays up then, and
      // the button still works.
      element.play().catch(() => undefined);
    };
    // Pausing motion on the page, or in the system settings, pauses this too.
    const motion = subscribeToMotion(() => {
      wanted.current = mayMove() && !held.current;
      sync.current();
    });
    const onTab = () => sync.current();
    const onPlay = () => {
      setPlaying(true);
      setStarted(true);
    };
    const onStop = () => setPlaying(false);
    document.addEventListener("visibilitychange", onTab);
    element.addEventListener("playing", onPlay);
    element.addEventListener("pause", onStop);
    element.addEventListener("error", onStop);

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.intersectionRatio > 0.25;
        sync.current();
      },
      { threshold: [0, 0.25, 0.3] },
    );
    observer.observe(box);
    return () => {
      observer.disconnect();
      motion();
      document.removeEventListener("visibilitychange", onTab);
      element.removeEventListener("playing", onPlay);
      element.removeEventListener("pause", onStop);
      element.removeEventListener("error", onStop);
      element.pause();
    };
  }, [clip, isLive]);

  const toggle = () => {
    wanted.current = !playing;
    held.current = playing;
    sync.current();
  };

  const chooseExercise = (index: number) => {
    if (index === chosen) return;
    setPlaying(false);
    setStarted(false);
    setChosen(index);
  };

  return (
    <div className="stage">
      <div className="stage__copy">{children}</div>

      <Choice
        label="What the phone shows"
        look="segments"
        options={sides}
        chosen={side}
        onChoose={setSide}
        className="stage__switch"
      />

      {isLive ? (
        <Choice
          label="Exercise"
          look="rows"
          options={exercises.map(({ name }, index) => ({
            name,
            note: index === chosen && (
              <em aria-hidden="true">{playing ? "Playing" : "Paused"}</em>
            ),
          }))}
          chosen={chosen}
          onChoose={chooseExercise}
          className="stage__options"
        />
      ) : (
        <Choice
          label="Part of the report"
          look="rows"
          options={report}
          chosen={part}
          onChoose={setPart}
          className="stage__options"
        />
      )}

      <div ref={stage} className="stage__show">
        <Phone
          pose={isLive ? poses.live : poses.report}
          className="stage__phone"
        >
          {/* A press anywhere on the exercise does what the button below does. */}
          <div className="stage__screen" onClick={isLive ? toggle : undefined}>
            <Art
              key={`poster-${chosen}`}
              picture={clip.poster}
              alt={isLive ? alt : ""}
              sizes={sizes}
            />
            <video
              key={`video-${chosen}`}
              ref={video}
              className="stage__video"
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              tabIndex={-1}
              data-started={started || undefined}
            />
            <Layers
              current={isLive ? null : String(part)}
              picture={(index) => {
                const { picture, alt: words } = report[Number(index)];
                return <Art picture={picture} alt={words} sizes={sizes} />;
              }}
            />
          </div>
        </Phone>
        <button
          type="button"
          className="stage__play"
          onClick={toggle}
          data-idle={!isLive || undefined}
          aria-label={playing ? "Pause the demo" : "Play the demo"}
        >
          {playing ? <Pause /> : <Play />}
        </button>
      </div>

      <div className="stage__about">
        <Heading className="heading">
          {isLive
            ? "Follow the guide at your own pace."
            : "See how the exercise went."}
        </Heading>
        <p>
          {isLive
            ? "Motion Coach counts each repetition and gives short prompts, on screen and aloud. Every suggestion is optional."
            : "The report compares your range, pace, and smoothness with a reference movement. Some exercises also have a movement match score, which shows how closely you matched it. It isn’t a measure of your health."}
        </p>
      </div>

      <p className="small stage__source">
        This is a recorded demo with instructor footage from the National
        Institute on Aging (NIH). It doesn’t use your camera.
      </p>
    </div>
  );
}
