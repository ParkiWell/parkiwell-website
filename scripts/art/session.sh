#!/bin/sh
# Cuts the recorded Motion Coach session into the clips of the demo.
#
#   scripts/art/session.sh RECORDINGS_DIR OUT_DIR
#
# The recordings are screen recordings of the app in the iOS Simulator, where
# it follows an exercise video in place of a camera. exercise.mov is the
# exercise, and comparison.mov is the report of the same session while its
# video comparison plays.
#
# The exercise begins with the first instruction and ends before the screen
# that says "Done", so the Finish button is still there. Both pictures come
# from the exercise at moments when the ring is full. src/content/session.ts
# has the times in these clips, so change both together.
# ffmpeg has to be on the PATH.
set -eu
mkdir -p "$2"
start=16.33
cut() {
  ffmpeg -nostdin -v error -y -ss "$2" -t "$3" -i "$1" -vf "$4" \
    -c:v libx264 -preset slower -tune animation -crf "$6" -g 120 \
    -pix_fmt yuv420p -movflags +faststart -an "$5"
}
still() {
  ffmpeg -nostdin -v error -y -ss "$(echo "$start + $1" | bc)" \
    -i "$2" -frames:v 1 "$3"
}
# 60 frames per second keep the ring and the dot smooth.
cut "$1/exercise.mov" "$start" 31.4 \
  "scale=640:-2:flags=lanczos,fps=60" "$2/exercise.mp4" 33 &
# The box is the video comparison on the screen, as width:height:x:y.
cut "$1/comparison.mov" 1.54 33.6 \
  "crop=1086:1686:60:624,scale=640:-2:flags=lanczos,fps=30" "$2/comparison.mp4" 30 &
still 3.2 "$1/exercise.mov" "$2/exercise-poster.png" &
still 16.1 "$1/exercise.mov" "$2/exercise-peak.png" &
wait
