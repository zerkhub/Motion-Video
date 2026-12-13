#!/usr/bin/env bash
# Mix ElevenLabs music + end-card SFX under the rendered Picklr video (keeps the original voice over).
# Usage: scripts/mix_picklr.sh in.mp4 out.mp4
set -euo pipefail
IN=$1; OUT=$2; A=remotion/public/picklr/audio
VO_END=76.2
fc="[0:a]loudnorm=I=-15:TP=-1.5:LRA=11[vo];"
fc+="[1:a]volume='if(lt(t,$VO_END-0.4),0.11,0.6)':eval=frame,afade=t=in:d=0.6,afade=t=out:st=79.2:d=1.2[mus];"
fc+="[2:a]adelay=74300|74300,volume=1.4[rise];[3:a]adelay=76400|76400,volume=1.1[imp];"
fc+="[vo][mus][rise][imp]amix=inputs=4:normalize=0:duration=first,alimiter=limit=0.95[a]"
ffmpeg -y -loglevel error -i "$IN" -i $A/music1.mp3 -i $A/riser2.mp3 -i $A/impact4.mp3 \
  -filter_complex "$fc" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k "$OUT"
