import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { mayMove, subscribeToMotion } from "@/lib/motion";

export type ClipState = "waiting" | "playing" | "paused" | "ended" | "failed";

/** How long a start may take before the page says so, in milliseconds. */
const PATIENCE = 1200;

/** Whether the visitor asked the browser to use less data. */
const savesData = () =>
  (navigator as { connection?: { saveData?: boolean } }).connection
    ?.saveData === true;

/**
 * Run a silent recording of the app.
 *
 * The file is requested when it first has to play. It plays only while it is on
 * screen, the tab is visible, and `isActive` is true, and it stops at its end.
 *
 * With `startsAlone` it begins without a press once most of it is on the
 * screen. It waits for a press if motion is reduced, if the visitor has paused
 * it before, or if the browser saves data.
 */
export function useClip({
  videoRef,
  src,
  start = 0,
  isActive,
  startsAlone = false,
  onTime,
}: {
  videoRef: RefObject<HTMLVideoElement | null>;
  src: string;
  /** The second that the poster shows. */
  start?: number;
  isActive: boolean;
  startsAlone?: boolean;
  /** Hears about every frame, so that the text follows the picture. */
  onTime?: (seconds: number) => void;
}) {
  const [state, setState] = useState<ClipState>("waiting");
  /** Whether a start takes noticeably long. */
  const [isSlow, setIsSlow] = useState(false);
  const patience = useRef(0);
  /** Whether it should run whenever nothing stands in the way. */
  const wanted = useRef(false);
  /** Whether the visitor paused. */
  const held = useRef(false);
  const visible = useRef(false);
  /** Whether most of it has been on the screen, or the visitor pressed play. */
  const reached = useRef(false);
  const active = useRef(isActive);

  /** Prepare the file. A new address also clears an earlier failure. */
  const load = useCallback(
    (from: number) => {
      const element = videoRef.current;
      if (!element || (element.src && !element.error)) return;
      element.src = src;
      element.currentTime = from;
    },
    [videoRef, src],
  );

  const sync = useCallback(() => {
    const element = videoRef.current;
    if (!element) return;
    if (
      !wanted.current ||
      !active.current ||
      !visible.current ||
      !reached.current ||
      document.hidden
    ) {
      element.pause();
      return;
    }
    load(start);
    if (element.paused || element.readyState < 3) {
      window.clearTimeout(patience.current);
      patience.current = window.setTimeout(() => setIsSlow(true), PATIENCE);
    }
    // A browser can refuse to start a recording. The poster stays up then, and
    // the button still works.
    element.play().catch(() => {
      window.clearTimeout(patience.current);
      setIsSlow(false);
    });
  }, [videoRef, load, start]);

  useEffect(() => {
    active.current = isActive;
    sync();
  }, [isActive, sync]);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    const mayStart = () =>
      startsAlone && mayMove() && !held.current && !savesData();
    wanted.current = mayStart();

    const settle = () => {
      window.clearTimeout(patience.current);
      setIsSlow(false);
    };
    const onPlay = () => {
      settle();
      setState("playing");
    };
    /** The poster or the last frame stays, and play tries the file again. */
    const onError = () => {
      settle();
      wanted.current = false;
      setState("failed");
    };
    /** The connection is too slow to go on. */
    const onWait = () => {
      window.clearTimeout(patience.current);
      patience.current = window.setTimeout(() => setIsSlow(true), PATIENCE);
    };
    const onPause = () => {
      settle();
      setState((before) => (before === "playing" ? "paused" : before));
    };
    const onEnd = () => {
      wanted.current = false;
      setState("ended");
    };
    // Pausing motion on the page, or in the system settings, pauses this too.
    const motion = subscribeToMotion(() => {
      if (!mayMove()) wanted.current = false;
      else if (mayStart() && !element.ended) wanted.current = true;
      sync();
    });
    element.addEventListener("playing", onPlay);
    element.addEventListener("pause", onPause);
    element.addEventListener("waiting", onWait);
    element.addEventListener("error", onError);
    element.addEventListener("ended", onEnd);
    document.addEventListener("visibilitychange", sync);
    const observer = new IntersectionObserver(
      ([entry]) => {
        const whole = Math.min(
          entry.boundingClientRect.height,
          entry.rootBounds?.height ?? Infinity,
        );
        const part = entry.intersectionRect.height / whole;
        visible.current = part > 0.25;
        reached.current ||= part > 0.65;
        sync();
      },
      { threshold: Array.from({ length: 21 }, (_, step) => step / 20) },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      motion();
      element.removeEventListener("playing", onPlay);
      element.removeEventListener("pause", onPause);
      element.removeEventListener("waiting", onWait);
      element.removeEventListener("error", onError);
      element.removeEventListener("ended", onEnd);
      document.removeEventListener("visibilitychange", sync);
      window.clearTimeout(patience.current);
      element.pause();
    };
  }, [videoRef, startsAlone, sync]);

  useEffect(() => {
    const element = videoRef.current;
    if (!element || !onTime || state === "waiting" || state === "failed")
      return;
    let request = 0;
    const say = () => onTime(element.currentTime);
    const follow = () => {
      say();
      request = requestAnimationFrame(follow);
    };
    if (state === "playing") follow();
    else say();
    return () => cancelAnimationFrame(request);
  }, [videoRef, state, onTime]);

  /** Play from the current moment, or from another one. */
  const play = useCallback(
    (moment?: number) => {
      const element = videoRef.current;
      if (!element) return;
      wanted.current = true;
      held.current = false;
      reached.current = true;
      load(moment ?? start);
      if (moment !== undefined) element.currentTime = moment;
      sync();
    },
    [videoRef, load, start, sync],
  );

  const pause = useCallback(() => {
    wanted.current = false;
    held.current = true;
    sync();
  }, [sync]);

  return { state, isSlow, play, pause };
}
