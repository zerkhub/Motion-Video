# Motion-Video

Pipeline untuk edit video: raw video → transkrip → motion graphics → render.

| Tool | Guna untuk | Cara guna |
|---|---|---|
| **FFmpeg** 6.1 | potong, gabung, encode, audio | `ffmpeg ...` |
| **yt-dlp** | muat turun video rujukan | `npm run download -- <url>` |
| **Whisper** (faster-whisper, model `small`, CPU int8) | transkrip + timestamp per perkataan (untuk caption) | `npm run transcribe -- raw/video.mp4 --lang ms` |
| **Remotion** 4 | komposisi video React | `npm run render -- <CompositionId> output/x.mp4` |
| **Three.js** (`@remotion/three`, R3F, drei) | scene 3D dalam Remotion | lihat `remotion/src/ThreeScene.tsx` |
| **HyperFrames** 0.10 | komposisi video HTML/GSAP | `npm run hf:render -- -o ../output/x.mp4` |
| **ElevenLabs** (connector MCP) | voice over | dijana oleh Claude melalui connector |

## Struktur
```
raw/          video mentah (tidak di-commit)
transcripts/  output Whisper (.json word timestamps, .srt, .txt)
voiceover/    audio ElevenLabs
remotion/src/ komposisi Remotion (TitleCard, ThreeScene)
hyperframes/  projek HyperFrames (index.html)
scripts/      setup.sh, transcribe.py, download.sh
output/       hasil render (tidak di-commit)
```

## Container baru
Container cloud bersifat sementara. Jalankan `npm run setup` untuk pasang semula semua tool.
Remotion menggunakan Chromium di `/opt/pw-browsers/chromium` (lihat `remotion.config.ts`);
untuk scene Three.js render dengan `--gl=swangle` (tiada GPU).
