#!/usr/bin/env bash
# HDR (iPhone HLG) -> SDR Rec.709 + cinematic teal/orange grade.  Usage: scripts/grade.sh in.mov out.mp4 [extra ffmpeg input args]
set -euo pipefail
IN=$1; OUT=$2; shift 2
TM="zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
# neutral skin tones; teal shadows only
GRADE="${GRADE:-eq=contrast=1.12:saturation=0.95:gamma=0.97,colorbalance=rs=-0.05:gs=-0.01:bs=0.07:rm=0.02:gm=-0.04:bm=0.05:rh=0.01:gh=-0.03:bh=0.04,curves=master='0/0.03 0.25/0.2 0.75/0.8 1/0.97',vignette=PI/5}"
ffmpeg -y -loglevel error "$@" -i "$IN" -vf "$TM,$GRADE${VF_EXTRA:-}" \
  -c:v libx264 -preset slow -crf 14 -g 15 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 256k -ar 48000 "$OUT"
