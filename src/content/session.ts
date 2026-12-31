import { clips, pictures } from "@/lib/pictures";

/**
 * The recorded exercise of the Motion Coach demo. It is one session in the
 * app, with the report that the app made of it, so every result on the site
 * comes from the app. The app follows an instructor's video in place of a
 * camera.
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
    start: 3.2,
    alt: "Motion Coach during a seated arm raise. The arms are at shoulder height, the ring around the picture is full, and the check mark at its top is lit. Below are the words “Follow the guide”, a count of 0, and a figure that shows the movement.",
    duration: 31.4,
    /** When each step of the explanation begins. */
    steps: [0, 5.5, 12.1, 18.4],
    /** The app's buttons. */
    play: [102, 1175, 229, 229],
    finish: [788, 1200, 315, 179],
  },
  report: {
    page: pictures["exercise-report"],
    alt: "Exercise report for arm raises: 5 repetitions in 34 seconds. The range of motion stayed consistent, and no adjustments are suggested. Below are a video comparison with the reference, a bar for each repetition, measurements, and a movement match score of 100 out of 100.",
    /** The video comparison in the report, while it plays. */
    video: clips.comparison,
    /** When each repetition starts in the comparison. */
    starts: [0, 6.6, 12.9, 19.9, 26.05],
    /** How far to scroll for each step of the explanation. */
    steps: [0, 1165, 3440, 6991],
    /** The video comparison, and the corners of its card. */
    card: [60, 1671, 1086, 1686],
    cardRadius: 96,
    /** The app's buttons. */
    previous: [272, 2804, 156, 156],
    play: [499, 2779, 206, 206],
    next: [776, 2804, 156, 156],
    again: [60, 8637, 1086, 168],
  },
} as const;

/** The width of a capture. */
export const CAPTURE_WIDTH = 1206;
