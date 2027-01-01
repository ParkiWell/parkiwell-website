import { clips, pictures } from "@/lib/pictures";

/**
 * The recorded exercise of the Motion Coach demo. It is one session in the
 * app, with the report that the app made of it, so every result on the site
 * comes from the app. The app follows footage of a person in place of a camera.
 *
 * Times are in seconds of a clip. A box is the place of something on a page of
 * the app as [x, y, width, height] in capture pixels, like those in
 * `screens.ts`. `scripts/art/session.sh` cuts the clips, so change the times
 * together with it.
 */
export const session = {
  exercise: {
    video: clips.exercise,
    poster: pictures["exercise-poster"],
    /** The second that the poster shows. */
    start: 3.4,
    alt: "Motion Coach during a seated arm raise. The person’s arms are at shoulder height, and the ring around the camera view is full. Below are the instruction “Lower your arms”, a count of 0 of 5 repetitions, and a figure that demonstrates the movement.",
    duration: 33.7,
    /** When each step of the explanation begins. */
    steps: [0, 6.7, 13.5, 26.8],
    /** The app's buttons. */
    play: [102, 1146, 228, 228],
    finish: [788, 1170, 316, 180],
  },
  report: {
    page: pictures["exercise-report"],
    alt: "Exercise report for arm raises: 5 repetitions in 35 seconds, with a range of motion of 88° compared with 89° in the demonstration. Below are the results for each arm and each repetition, a video comparison with the demonstration, earlier sessions, and a match score of 99 out of 100.",
    /** The video comparison in the report, while it plays. */
    video: clips.comparison,
    /** When each repetition starts in the comparison. */
    starts: [0, 5.9, 11.2, 16.1, 20.3],
    /** How far to scroll for each step of the explanation. */
    steps: [0, 1904, 3696, 8058],
    /** The video comparison, and the corners of its card. */
    card: [60, 4210, 1086, 1734],
    cardRadius: 96,
    /** The app's buttons. */
    previous: [243, 5373, 180, 180],
    play: [495, 5355, 216, 216],
    next: [783, 5373, 180, 180],
    again: [60, 9766, 1086, 167],
  },
} as const;

/** The width of a capture. */
export const CAPTURE_WIDTH = 1206;
