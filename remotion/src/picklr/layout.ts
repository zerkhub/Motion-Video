// Places on-screen text where it does not cover a face.
import faces from './faces.json';

type Rect = {x: number; y: number; w: number; h: number};
const W = 1080, H = 1920;
const ZOOM = 1.08;              // Base layer is scaled ~1.03–1.15 around the centre
const frames = (faces as {frames: {t: number; faces: number[][]}[]}).frames;

// grow the detected face box to cover the whole head + hijab, and map it through the zoom
const head = ([x, y, w, h]: number[]): Rect => {
  const r = {x: x - w * 0.45, y: y - h * 0.7, w: w * 1.9, h: h * 2.1};
  const z = (v: number, c: number) => c + (v - c) * ZOOM;
  const x0 = z(r.x, W / 2), y0 = z(r.y, H / 2), x1 = z(r.x + r.w, W / 2), y1 = z(r.y + r.h, H / 2);
  return {x: x0 - 20, y: y0 - 20, w: x1 - x0 + 40, h: y1 - y0 + 40};
};

const overlap = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** Pick the first candidate top (px) whose block never touches a face during [s, e]. */
export const placeBlock = (s: number, e: number, height: number, candidates: number[], width = 960): number => {
  const heads = frames.filter((f) => f.t >= s - 0.25 && f.t <= e + 0.25).flatMap((f) => f.faces.map(head));
  let best = candidates[0], bestScore = Infinity;
  for (const top of candidates) {
    const block: Rect = {x: (W - width) / 2, y: top, w: width, h: height};
    const score = heads.reduce((a, h) => a + overlap(block, h), 0);
    if (score === 0) return top;
    if (score < bestScore) {bestScore = score; best = top;}
  }
  return best;
};
