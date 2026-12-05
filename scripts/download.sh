#!/usr/bin/env bash
# Download a video into raw/ with yt-dlp (best mp4).  Usage: scripts/download.sh <url>
set -euo pipefail
yt-dlp -f "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b" --merge-output-format mp4 \
  -o "raw/%(title).80s [%(id)s].%(ext)s" "$1"
