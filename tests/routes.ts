import type { Page } from "@playwright/test";

/** Every page a search engine may index. */
export const routes = [
  "/",
  "/features",
  "/features/motion-coach",
  "/features/medication-reminders",
  "/features/symptom-tracking",
  "/features/speech-movement-practice",
  "/support",
  "/privacy",
  "/privacy/washington",
  "/privacy/nevada",
  "/terms",
];

/** Console errors and uncaught exceptions from now on. */
export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

/** Contrast ratio of two sRGB colors, as WCAG defines it. */
export function contrast(first: number[], second: number[]) {
  const [light, dark] = [first, second]
    .map((color) => {
      const [red, green, blue] = color.map((channel) => {
        const value = channel / 255;
        return value <= 0.04045
          ? value / 12.92
          : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    })
    .sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}
