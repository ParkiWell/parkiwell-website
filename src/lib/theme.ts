import { isStill } from "@/lib/motion";

export type Theme = "light" | "dark";

/** Longest wait for the other theme's pictures before switching anyway. */
const WARM_LIMIT_MS = 500;

export const readTheme = (): Theme =>
  document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";

export function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

/** Follow the device's appearance until the visitor chooses one here. */
export function followDevice() {
  const dark = window.matchMedia("(prefers-color-scheme: dark)");
  const follow = () => {
    let chosen: string | null = null;
    try {
      chosen = localStorage.getItem("pw-theme");
    } catch {
      // Without storage there is no earlier choice to respect.
    }
    if (chosen) return;
    document.documentElement.setAttribute(
      "data-theme",
      dark.matches ? "dark" : "light",
    );
  };
  dark.addEventListener("change", follow);
  return () => dark.removeEventListener("change", follow);
}

/**
 * Load the other theme's version of every picture that is on screen.
 *
 * A visit downloads only the active version, so switching without this step
 * would leave gaps until the pictures arrived.
 */
async function warmPictures(theme: Theme) {
  const loads = Array.from(
    document.querySelectorAll<HTMLElement>("[data-themed-art]"),
  )
    .filter((art) => {
      const box = art.getBoundingClientRect();
      return box.height > 0 && box.bottom > 0 && box.top < window.innerHeight;
    })
    .map((art) => {
      const image = art.querySelector<HTMLImageElement>(`.art--${theme} img`);
      if (!image) return undefined;
      image.loading = "eager";
      // A picture that fails to load must not block the switch.
      return image.decode().catch(() => undefined);
    });

  await Promise.race([
    Promise.all(loads),
    new Promise((resolve) => setTimeout(resolve, WARM_LIMIT_MS)),
  ]);
}

/**
 * Switch the theme, spreading the new one out from the given point.
 *
 * Browsers without view transitions, and visitors who prefer reduced motion,
 * get an immediate change.
 */
export async function switchTheme(next: Theme, from: { x: number; y: number }) {
  try {
    localStorage.setItem("pw-theme", next);
  } catch {
    // The theme still applies when browser storage is unavailable.
  }

  await warmPictures(next);

  const root = document.documentElement;
  const apply = () => root.setAttribute("data-theme", next);
  if (isStill() || !document.startViewTransition) {
    apply();
    return;
  }

  const reach = Math.hypot(
    Math.max(from.x, window.innerWidth - from.x),
    Math.max(from.y, window.innerHeight - from.y),
  );
  const transition = document.startViewTransition(apply);
  // `ready` rejects if the browser skips the transition, for example in a
  // hidden tab. The theme has still changed, so there is nothing to recover.
  await transition.ready.then(
    () =>
      root.animate(
        {
          clipPath: [
            `circle(0px at ${from.x}px ${from.y}px)`,
            `circle(${reach}px at ${from.x}px ${from.y}px)`,
          ],
        },
        {
          duration: 700,
          easing: "cubic-bezier(0.4, 0, 0.1, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      ),
    () => undefined,
  );
}
