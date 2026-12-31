/**
 * Whether decoration may move by itself.
 *
 * The visitor can pause it with the button in the footer, and the system's
 * reduced motion setting always turns it off.
 */
const KEY = "pw-motion";
const CHANGE = "pw-motion-change";
const STILL = "(prefers-reduced-motion: reduce)";

export function isPaused() {
  try {
    return localStorage.getItem(KEY) === "paused";
  } catch {
    return false;
  }
}

let stillQuery: MediaQueryList | undefined;

/** The system setting, for reading. Some callers do that on every frame. */
const still = () => (stillQuery ??= window.matchMedia(STILL));

export const isStill = () => still().matches;

export const mayMove = () => !isStill() && !isPaused();

export function setPaused(paused: boolean) {
  try {
    if (paused) localStorage.setItem(KEY, "paused");
    else localStorage.removeItem(KEY);
  } catch {
    // Without storage there is nothing to remember, and nothing to undo.
  }
  window.dispatchEvent(new Event(CHANGE));
}

export function subscribeToMotion(onChange: () => void) {
  // Chromium sends no event from a query whose new value was already read, so
  // the one that listens is never the one that the callers above read.
  const query = window.matchMedia(STILL);
  query.addEventListener("change", onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    query.removeEventListener("change", onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}

/** Call `start` once, when the element is on screen or close to it. */
export function whenNear(element: Element, start: () => void) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      start();
    },
    { rootMargin: "50% 0px" },
  );
  observer.observe(element);
  return () => observer.disconnect();
}

/**
 * Call `draw` on every frame while the element is on screen, until it returns
 * false. `wake` starts it again.
 */
export function animateInView(
  element: Element,
  draw: (seconds: number, elapsed: number) => boolean,
) {
  let request = 0;
  let last = 0;
  let visible = false;

  const frame = (now: number) => {
    // A long gap, such as a hidden tab, must not become one large step.
    const elapsed = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60;
    last = now;
    request = draw(now / 1000, elapsed) ? requestAnimationFrame(frame) : 0;
    if (!request) last = 0;
  };
  const wake = () => {
    if (visible && !request) request = requestAnimationFrame(frame);
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) return wake();
      cancelAnimationFrame(request);
      request = 0;
      last = 0;
    },
    { rootMargin: "10% 0px" },
  );
  observer.observe(element);

  return {
    wake,
    stop() {
      observer.disconnect();
      cancelAnimationFrame(request);
    },
  };
}
