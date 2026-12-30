"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Art } from "@/components/art";
import { Check, Pause, Play } from "@/components/icons";
import { clips } from "@/lib/pictures";

const WIDTH = 864;
const HEIGHT = 720;

const exercises = [
  {
    clip: clips["arm-raise"],
    name: "Arm raise",
    how: "Raise both arms out to your sides, then lower them.",
  },
  {
    clip: clips["elbow-bends"],
    name: "Elbow bends",
    how: "Bend both elbows to bring your hands up, then lower them.",
  },
  {
    clip: clips["sit-to-stand"],
    name: "Sit to stand",
    how: "Stand up fully, then lower yourself back into the chair.",
  },
] as const;

/** Joints come in pairs: shoulders, elbows, wrists, hips, knees, ankles. */
const limbs = [
  [0, 2],
  [2, 4],
  [1, 3],
  [3, 5],
  [0, 1],
] as const;
const frame = [
  [0, 6],
  [1, 7],
  [6, 7],
  [6, 8],
  [8, 10],
  [7, 9],
  [9, 11],
] as const;
const bones = [...frame, ...limbs];

/** Body positions through a clip. See scripts/art/instructor.py. */
type Track = {
  step: number;
  poster: number;
  range: number[];
  repetitions: number[];
  points: number[][];
};

/** Each side of the ring starts at the bottom center and ends at the top. */
const ring = {
  left: "M432 702H84A66 66 0 0 1 18 636V84A66 66 0 0 1 84 18H432",
  right: "M432 702H780A66 66 0 0 0 846 636V84A66 66 0 0 0 780 18H432",
};

/** Seconds that "Repetition counted" stays up. */
const NOTICE_S = 1.3;

const x = (pose: readonly number[], joint: number) =>
  (pose[joint * 2] * WIDTH) / 1000;
const y = (pose: readonly number[], joint: number) =>
  (pose[joint * 2 + 1] * HEIGHT) / 1000;

/**
 * An exercise clip with its body tracking, range ring, and repetition count.
 *
 * The pose and the ring are written straight to the SVG on each frame. React
 * renders only when the count or a control changes. Before any script runs,
 * and for visitors who prefer reduced motion, the poster and the pose that
 * belongs to it are a complete picture.
 */
export function CoachDemo() {
  const [chosen, setChosen] = useState(0);
  const [playing, setPlaying] = useState(false);
  /** Whether the clip has replaced the poster. It stays when paused. */
  const [started, setStarted] = useState(false);
  const [count, setCount] = useState(0);
  const [counted, setCounted] = useState(false);
  const { clip, how } = exercises[chosen];

  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const overlay = useRef<SVGSVGElement>(null);
  const track = useRef<Track | null>(null);
  /** Whether the clip should run whenever it is on screen. */
  const wanted = useRef(false);
  /** Whether the visitor paused. This carries over to the next exercise. */
  const held = useRef(false);

  const draw = useCallback((data: Track, seconds: number) => {
    const svg = overlay.current;
    if (!svg) return;
    const last = data.points.length - 1;
    const at = Math.min(last, Math.max(0, seconds / data.step));
    const before = Math.floor(at);
    const after = Math.min(last, before + 1);
    const part = at - before;
    const pose = data.points[before].map(
      (value, index) => value + (data.points[after][index] - value) * part,
    );
    const range =
      (data.range[before] + (data.range[after] - data.range[before]) * part) /
      100;

    svg.querySelectorAll("line").forEach((line, index) => {
      const [from, to] = bones[index];
      line.setAttribute("x1", x(pose, from).toFixed(1));
      line.setAttribute("y1", y(pose, from).toFixed(1));
      line.setAttribute("x2", x(pose, to).toFixed(1));
      line.setAttribute("y2", y(pose, to).toFixed(1));
    });
    svg.querySelectorAll("circle").forEach((dot, joint) => {
      dot.setAttribute("cx", x(pose, joint).toFixed(1));
      dot.setAttribute("cy", y(pose, joint).toFixed(1));
    });
    svg.style.setProperty("--range", range.toFixed(3));
    stage.current?.toggleAttribute("data-full", range > 0.96);

    const done = data.repetitions.filter((frame) => frame <= at);
    setCount(done.length);
    setCounted(
      done.length > 0 && (at - done[done.length - 1]) * data.step < NOTICE_S,
    );
  }, []);

  // Load the chosen clip once the stage is near the screen, and run it only
  // while it is visible.
  useEffect(() => {
    const element = video.current;
    const box = stage.current;
    if (!element || !box) return;
    let ended = false;
    let loading = false;
    let visible = false;
    let request = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!still.matches && !held.current) wanted.current = true;
    track.current = null;
    // The poster shows the end of the range.
    box.toggleAttribute("data-full", true);

    const sync = () => {
      if (!visible || !wanted.current) {
        element.pause();
      } else if (!track.current) {
        void load();
      } else {
        // A browser can refuse to start a clip. The poster stays up then, and
        // the button still works.
        element.play().catch(() => undefined);
      }
    };

    const load = async () => {
      if (loading || track.current) return;
      loading = true;
      try {
        const response = await fetch(clip.track);
        if (!response.ok) return;
        const data = (await response.json()) as Track;
        if (ended) return;
        track.current = data;
        element.src = clip.video;
        // The poster shows this moment, so playback starts from it.
        element.currentTime = data.poster * data.step;
      } catch {
        // The poster stays up. Pressing Play tries again.
        return;
      } finally {
        loading = false;
      }
      sync();
    };

    const tick = () => {
      if (track.current) draw(track.current, element.currentTime);
      request = requestAnimationFrame(tick);
    };
    const onPlay = () => {
      setPlaying(true);
      setStarted(true);
      cancelAnimationFrame(request);
      request = requestAnimationFrame(tick);
    };
    const onPause = () => {
      setPlaying(false);
      cancelAnimationFrame(request);
    };
    // Forget a clip that failed, so that pressing Play loads it again.
    const onError = () => {
      track.current = null;
      onPause();
    };
    element.addEventListener("playing", onPlay);
    element.addEventListener("pause", onPause);
    element.addEventListener("error", onError);

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio > 0.3;
        if (entry.isIntersecting) void load();
        sync();
      },
      { rootMargin: "25% 0px", threshold: [0, 0.3, 0.35] },
    );
    observer.observe(box);
    element.addEventListener("pw-toggle", sync);

    return () => {
      ended = true;
      observer.disconnect();
      cancelAnimationFrame(request);
      element.removeEventListener("playing", onPlay);
      element.removeEventListener("pause", onPause);
      element.removeEventListener("error", onError);
      element.removeEventListener("pw-toggle", sync);
      element.pause();
      element.removeAttribute("src");
      element.load();
    };
  }, [clip, draw]);

  const toggle = () => {
    const element = video.current;
    if (!element) return;
    wanted.current = !playing;
    held.current = playing;
    element.dispatchEvent(new Event("pw-toggle"));
  };

  const choose = (index: number) => {
    if (index === chosen) return;
    setCount(0);
    setCounted(false);
    setPlaying(false);
    setStarted(false);
    setChosen(index);
  };

  return (
    <div className="demo">
      <div ref={stage} className="demo__stage" data-full="">
        <Art
          key={`poster-${chosen}`}
          picture={clip.poster}
          alt={`An instructor doing the exercise. Lines on the body mark the shoulders, arms, hips, and legs. ${how}`}
          sizes="(min-width: 60rem) 46rem, 94vw"
          className="demo__poster"
        />
        <video
          key={`video-${chosen}`}
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          data-started={started || undefined}
        />
        <svg
          key={`pose-${chosen}`}
          ref={overlay}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          aria-hidden="true"
          className="demo__overlay"
        >
          <path className="demo__rail" d={ring.left} />
          <path className="demo__rail" d={ring.right} />
          <path className="demo__ring" d={ring.left} pathLength={1} />
          <path className="demo__ring" d={ring.right} pathLength={1} />
          <clipPath id="demo-inside">
            <rect x={27} y={27} width={810} height={666} rx={57} />
          </clipPath>
          <g clipPath="url(#demo-inside)">
            {bones.map(([from, to], index) => (
              <line
                key={`${from}-${to}`}
                className={index < frame.length ? "demo__frame" : "demo__limb"}
                x1={x(clip.pose, from)}
                y1={y(clip.pose, from)}
                x2={x(clip.pose, to)}
                y2={y(clip.pose, to)}
              />
            ))}
            {Array.from({ length: 12 }, (_, joint) => (
              <circle
                key={joint}
                className={joint < 6 ? "demo__joint" : "demo__point"}
                r={joint < 6 ? 8 : 5}
                cx={x(clip.pose, joint)}
                cy={y(clip.pose, joint)}
              />
            ))}
          </g>
        </svg>
        <span className="demo__goal" aria-hidden="true">
          <Check />
        </span>
        <button
          type="button"
          className="demo__play"
          onClick={toggle}
          aria-label={playing ? "Pause the exercise" : "Play the exercise"}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <p
          className="demo__count"
          data-counted={counted || undefined}
          aria-hidden="true"
        >
          <strong>{count}</strong>
          <span>
            {counted
              ? "Repetition counted"
              : count === 1
                ? "repetition"
                : "repetitions"}
          </span>
        </p>
      </div>
      <div className="demo__choices" role="group" aria-label="Exercise">
        {exercises.map((exercise, index) => (
          <button
            key={exercise.name}
            type="button"
            aria-pressed={index === chosen}
            onClick={() => choose(index)}
          >
            {exercise.name}
          </button>
        ))}
      </div>
      <p className="small demo__source">
        {how} This is a clip the app uses to show the exercise, with the body
        positions tracked in it. Footage: National Institute on Aging, NIH.
      </p>
    </div>
  );
}
