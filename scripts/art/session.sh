#!/bin/sh
# Cuts the recorded Motion Coach session into the clips of the demo.
#
#   scripts/art/session.sh RECORDINGS_DIR OUT_DIR
#
# The recordings are screen recordings of the app in the iOS Simulator, where
# it follows footage of a person in place of a camera. exercise.mov is the
# exercise, and comparison.mov is the report of the same session while its
# video comparison plays.
#
# The simulator records at a changing frame rate, so seeking in its files is not
# exact. Every cut first converts them to 60 frames per second, and all times
# here are in the converted recording.
#
# The exercise begins with the first instruction and ends on the screen that says
# "Exercise completed". Both pictures come from the exercise at moments when the
# ring is full. src/content/session.ts has the times in these clips, so change
# both together.
# ffmpeg has to be on the PATH.
set -eu
mkdir -p "$2"

# cut INPUT START LENGTH FILTER OUTPUT CRF
cut() {
  ffmpeg -nostdin -v error -y -i "$1" \
    -vf "fps=60,trim=start=$2:duration=$3,setpts=PTS-STARTPTS,$4" \
    -c:v libx264 -preset slower -crf "$6" -g 120 -bf 2 \
    -pix_fmt yuv420p -movflags +faststart -an "$5"
}
still() {
  ffmpeg -nostdin -v error -y -i "$1" -vf "fps=60,trim=start=$2" -frames:v 1 "$3"
}

cut "$1/exercise.mov" 16.85 33.7 \
  "scale=640:-2:flags=lanczos" "$2/exercise.mp4" 30 &
# The box is the video comparison on the screen. The clip starts when the app
# begins to play it and ends with the last repetition.
cut "$1/comparison.mov" 1.45 24.45 \
  "crop=1086:1734:60:582,fps=30,scale=640:-2:flags=lanczos" "$2/comparison.mp4" 28 &
still "$1/exercise.mov" 20.25 "$2/exercise-poster.png" &
still "$1/exercise.mov" 35.25 "$2/exercise-peak.png" &
wait
