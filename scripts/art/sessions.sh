#!/bin/sh
# Cuts the recorded Motion Coach sessions into loops, with a poster for each.
#
#   scripts/art/sessions.sh RECORDINGS_DIR OUT_DIR
#
# The recordings are screen recordings of the app in the iOS Simulator, where
# it follows an exercise video in place of a camera. Each row below has the
# name, the first and last second to keep, and the second of the poster.
# ffmpeg has to be on the PATH.
set -eu
mkdir -p "$2"
while read -r name from to poster; do
  ffmpeg -nostdin -v error -y -ss "$from" -to "$to" -i "$1/$name.mov" \
    -vf "scale=640:-2:flags=lanczos,fps=30" -c:v libx264 -preset veryslow \
    -crf 29 -pix_fmt yuv420p -movflags +faststart -an "$2/$name.mp4"
  ffmpeg -nostdin -v error -y -ss "$poster" -i "$1/$name.mov" -frames:v 1 "$2/$name.png"
done <<'ROWS'
arm-raises 15.2 47.0 27.88
elbow-bends 15.0 46.2 24.6
forward-reach 26.6 48.2 37.6
ROWS
