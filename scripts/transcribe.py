#!/usr/bin/env python3
"""Transcribe a video/audio file with faster-whisper.
Outputs <name>.json (segments + word timestamps), <name>.srt and <name>.txt into transcripts/.
Usage: python3 scripts/transcribe.py raw/video.mp4 [--model small] [--lang ms]
"""
import argparse, json, os, sys
from faster_whisper import WhisperModel

def ts(t):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f"{int(h):02}:{int(m):02}:{int(s):02},{int((s % 1) * 1000):03}"

p = argparse.ArgumentParser()
p.add_argument("input")
p.add_argument("--model", default="small")   # tiny/base/small/medium/large-v3
p.add_argument("--lang", default=None)        # ms, en ... (None = auto-detect)
p.add_argument("--out", default="transcripts")
p.add_argument("--prompt", default=None)      # vocabulary hint, e.g. brand names
a = p.parse_args()

model = WhisperModel(a.model, device="cpu", compute_type="int8")
segs, info = model.transcribe(a.input, language=a.lang, word_timestamps=True, vad_filter=True,
                              initial_prompt=a.prompt, beam_size=5)
print(f"language={info.language} p={info.language_probability:.2f} duration={info.duration:.1f}s", file=sys.stderr)

data = []
for s in segs:
    data.append({"start": s.start, "end": s.end, "text": s.text.strip(),
                 "words": [{"start": w.start, "end": w.end, "word": w.word.strip()} for w in (s.words or [])]})
    print(f"[{s.start:7.2f} -> {s.end:7.2f}] {s.text.strip()}", file=sys.stderr)

os.makedirs(a.out, exist_ok=True)
base = os.path.join(a.out, os.path.splitext(os.path.basename(a.input))[0])
json.dump({"language": info.language, "duration": info.duration, "segments": data},
          open(base + ".json", "w"), ensure_ascii=False, indent=1)
with open(base + ".srt", "w") as f:
    for i, s in enumerate(data, 1):
        f.write(f"{i}\n{ts(s['start'])} --> {ts(s['end'])}\n{s['text']}\n\n")
open(base + ".txt", "w").write("\n".join(s["text"] for s in data) + "\n")
print(base + ".json")
