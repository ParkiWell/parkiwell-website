"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Art } from "@/components/art";
import { Pause, Play } from "@/components/icons";
import { Phone } from "@/components/phone";
import { clips, pictures } from "@/lib/pictures";

const phoneSizes = "(min-width: 60rem) 21rem, 18rem";

const exercises = [
  {
    clip: clips["arm-raises"],
    name: "Arm raises",
    alt: "Motion Coach during arm raises. Lines follow the instructor's shoulders, elbows, and wrists, a ring fills as her arms go up, and a large number counts repetitions.",
  },
  {
    clip: clips["elbow-bends"],
    name: "Elbow bends",
    alt: "Motion Coach during elbow bends. Lines follow the instructor's arms, a ring fills as her hands come up, and a large number counts repetitions.",
  },
  {
    clip: clips["forward-reach"],
    name: "Forward reach",
    alt: "Motion Coach during a forward reach. Lines follow the instructor's arms, a ring fills as she reaches forward, and a large number counts repetitions.",
  },
] as const;

const report = [
  {
    name: "Overview",
    picture: pictures["app-report-1"],
    alt: "The exercise report for arm raises. It lists the repetitions and the time, and describes the range of motion from the first repetition to the last.",
  },
  {
    name: "Video comparison",
    picture: pictures["app-report-2"],
    alt: "The video comparison in the report. The recording plays beside the reference video, above a timeline of the repetitions.",
  },
  {
    name: "Details",
    picture: pictures["app-report-3"],
    alt: "The end of the report, with repetitions, measurements, the movement match score, and an explanation of the results.",
  },
] as const;

type Side = "during" | "after";

/**
 * The phone turns to its other side when the report comes up. Otherwise it
 * hardly moves, so that the exercise is easy to watch.
 */
const poses = {
  during: { turn: 16, tilt: 2, sweep: 5, lean: 0.12 },
  after: { turn: -14, tilt: 2, sweep: 5, lean: 0.12 },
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
  children,
}: {
  /** The level below the heading that `children` starts with. */
  heading: "h2" | "h3";
  children: ReactNode;
}) {
  const [side, setSide] = useState<Side>("during");
  const [chosen, setChosen] = useState(0);
  const [part, setPart] = useState(0);
  const [opened, setOpened] = useState(false);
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
  const { clip, alt } = exercises[chosen];
  const isLive = side === "during";

  useEffect(() => {
    const element = video.current;
    const box = stage.current;
    if (!element || !box) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!still.matches && !held.current) wanted.current = true;

    const sync = () => {
      if (!visible.current || !wanted.current || !isLive) {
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
    const onPlay = () => {
      setPlaying(true);
      setStarted(true);
    };
    const onStop = () => setPlaying(false);
    element.addEventListener("playing", onPlay);
    element.addEventListener("pause", onStop);
    element.addEventListener("error", onStop);
    element.addEventListener("pw-toggle", sync);

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.intersectionRatio > 0.25;
        sync();
      },
      { threshold: [0, 0.25, 0.3] },
    );
    observer.observe(box);
    return () => {
      observer.disconnect();
      element.removeEventListener("playing", onPlay);
      element.removeEventListener("pause", onStop);
      element.removeEventListener("error", onStop);
      element.removeEventListener("pw-toggle", sync);
      element.pause();
    };
  }, [clip, isLive]);

  const toggle = () => {
    wanted.current = !playing;
    held.current = playing;
    video.current?.dispatchEvent(new Event("pw-toggle"));
  };

  const choose = (index: number) => {
    if (index === chosen) return;
    setPlaying(false);
    setStarted(false);
    setChosen(index);
  };

  const turnTo = (name: Side) => {
    setSide(name);
    if (name === "after") setOpened(true);
  };

  const note = (name: Side, title: string, text: string) => (
    <div className="stage__note" data-chosen={side === name || undefined}>
      <Heading className="heading">
        <button
          type="button"
          aria-pressed={side === name}
          onClick={() => turnTo(name)}
        >
          {title}
        </button>
      </Heading>
      <p>{text}</p>
    </div>
  );

  return (
    <div className="stage">
      <div className="stage__copy">
        {children}
        <div className="stage__notes">
          {note(
            "during",
            "While you move",
            "A ring fills as you reach the guide’s range, and each repetition is counted. If you could go farther, a short message says so, and only if it’s comfortable.",
          )}
          {note(
            "after",
            "When you finish",
            "The report compares your range, pace, and smoothness with a reference movement and can suggest one thing to focus on. The match score describes how close the movement was. It isn’t a measure of your health.",
          )}
        </div>
      </div>

      <div ref={stage} className="stage__show">
        {/* On a small screen the notes are too far from the phone to switch it. */}
        <div
          className="choices stage__switch"
          role="group"
          aria-label="What the phone shows"
        >
          <button
            type="button"
            aria-pressed={isLive}
            onClick={() => turnTo("during")}
          >
            While you move
          </button>
          <button
            type="button"
            aria-pressed={!isLive}
            onClick={() => turnTo("after")}
          >
            When you finish
          </button>
        </div>
        <Phone pose={poses[side]} className="stage__phone">
          <Art
            key={`poster-${chosen}`}
            picture={clip.poster}
            alt={isLive ? alt : ""}
            sizes={phoneSizes}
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
          {/* The report loads the first time that it is shown. */}
          {opened &&
            report.map(({ name, picture, alt: words }, index) => {
              const isShown = !isLive && index === part;
              return (
                <div
                  key={name}
                  className="stage__part"
                  data-shown={isShown || undefined}
                  aria-hidden={!isShown}
                >
                  <Art picture={picture} alt={words} sizes={phoneSizes} />
                </div>
              );
            })}
        </Phone>

        {isLive ? (
          <div className="stage__controls">
            <button
              type="button"
              className="stage__play"
              onClick={toggle}
              aria-label={playing ? "Pause the exercise" : "Play the exercise"}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <div className="choices" role="group" aria-label="Exercise">
              {exercises.map(({ name }, index) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={index === chosen}
                  onClick={() => choose(index)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="stage__controls">
            <div className="choices" role="group" aria-label="Part of the report">
              {report.map(({ name }, index) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={index === part}
                  onClick={() => setPart(index)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        )}
        <p className="small stage__source">
          The app is following a video of an instructor here in place of a
          camera. Footage: National Institute on Aging, NIH.
        </p>
      </div>
    </div>
  );
}
