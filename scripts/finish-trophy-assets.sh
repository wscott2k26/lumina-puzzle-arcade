#!/usr/bin/env bash
# Trophy asset pipeline: Blender renders PNG masters into
# public/trophies/ (scripts/render-trophies.py); this step moves the
# masters to art-src/trophies/ (kept in the repo, not shipped) and
# writes the compact 384px webp files the app actually serves into
# public/trophies/.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p art-src/trophies public/trophies
for png in public/trophies/*.png; do
  [ -e "$png" ] || continue
  name="$(basename "${png%.png}")"
  mv "$png" "art-src/trophies/${name}.png"
  ffmpeg -y -loglevel error -i "art-src/trophies/${name}.png" \
    -vf "scale=384:384:flags=lanczos" \
    -c:v libwebp -lossless 0 -q:v 88 -pix_fmt yuva420p \
    "public/trophies/${name}.webp"
done
ls -la public/trophies/
