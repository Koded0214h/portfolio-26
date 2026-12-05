#!/bin/sh
# Makes WebP copies of every photo in public/ (macOS: needs cwebp, e.g.
# `brew install webp`). Run it after adding or replacing a photo.
#   photo.webp     full size, longest side at most 1600px (photo popup, hero)
#   photo-md.webp  960px wide (project art, about page, talk photo)
#   photo-sm.webp  480px wide (award prints, experience photos)
# data.json keeps pointing at the .jpg; the site swaps in these copies.
set -e
cd "$(dirname "$0")/../public"
find . -type f \( -name '*.jpg' -o -name '*.jpeg' -o -name '*.png' \) ! -name 'og-preview.*' | while read -r f; do
  base="${f%.*}"
  w=$(sips -g pixelWidth "$f" | awk '/pixelWidth/{print $2}')
  h=$(sips -g pixelHeight "$f" | awk '/pixelHeight/{print $2}')
  if [ "$w" -ge "$h" ]; then full="-resize $(( w > 1600 ? 1600 : w )) 0"; else full="-resize 0 $(( h > 1600 ? 1600 : h ))"; fi
  cwebp -quiet -q 80 -m 6 -metadata none $full "$f" -o "$base.webp"
  cwebp -quiet -q 78 -m 6 -metadata none -resize $(( w > 960 ? 960 : w )) 0 "$f" -o "$base-md.webp"
  cwebp -quiet -q 78 -m 6 -metadata none -resize $(( w > 480 ? 480 : w )) 0 "$f" -o "$base-sm.webp"
  echo "$f"
done
