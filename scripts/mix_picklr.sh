#!/usr/bin/env bash
# Mix ElevenLabs music + SFX under the rendered Picklr video (keeps the original voice over).
# Usage: scripts/mix_picklr.sh in.mp4 out.mp4
set -euo pipefail
IN=$1; OUT=$2; A=remotion/public/picklr/audio
VO_END=76.2
WHOOSH=(1.567 8.6 13.033 17.433 21.333 25.467 36.167 46.6 53.9 60.567 67.933)
inputs=(-i "$IN" -i $A/music1.mp3 -i $A/impact4.mp3 -i $A/impact4.mp3 -i $A/riser2.mp3)
fc="[0:a]loudnorm=I=-15:TP=-1.5:LRA=11[vo];[1:a]volume='if(lt(t,$VO_END-0.4),0.11,0.6)':eval=frame,afade=t=in:d=0.6,afade=t=out:st=79.2:d=1.2[mus];"
fc+="[2:a]adelay=4250|4250,volume=1.1[imp1];[3:a]adelay=76400|76400,volume=1.1[imp2];[4:a]adelay=74300|74300,volume=1.4[rise];"
labels="[vo][mus][imp1][imp2][rise]"
n=5
for i in "${!WHOOSH[@]}"; do
  inputs+=(-i $A/whoosh3.mp3)
  ms=$(python3 -c "print(max(0,int((${WHOOSH[$i]}-0.3)*1000)))")
  fc+="[$((n)):a]adelay=$ms|$ms,volume=1.6[w$i];"; labels+="[w$i]"; n=$((n+1))
done
fc+="${labels}amix=inputs=$n:normalize=0:duration=first,alimiter=limit=0.95[a]"
ffmpeg -y -loglevel error "${inputs[@]}" -filter_complex "$fc" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k "$OUT"
