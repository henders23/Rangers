#!/bin/sh
# Level each track, then fade both ends so the player can loop it quietly.
# Usage: scripts/assets/music.sh <folder holding m_title.mp3, m_bridge.mp3, ...>
set -e
out="$(dirname "$0")/../../public/audio"
for name in title bridge squad ship; do
  length=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1/m_$name.mp3")
  tail=$(echo "$length - 4" | bc)
  ffmpeg -v error -y -i "$1/m_$name.mp3" -map 0:a -map_metadata -1 \
    -af "loudnorm=I=-18:TP=-2,afade=t=in:d=0.8,afade=t=out:st=$tail:d=4" -ar 44100 -b:a 96k "$out/music-$name.mp3" &
done
wait
