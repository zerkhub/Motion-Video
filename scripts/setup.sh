#!/usr/bin/env bash
# Re-install every tool in a fresh container. Run from repo root.
set -euo pipefail
command -v ffmpeg >/dev/null || (apt-get update && apt-get install -y ffmpeg)
pip install --break-system-packages -q yt-dlp faster-whisper "av>=11,<17"
npm install
