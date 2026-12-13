import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadMont} from '@remotion/google-fonts/Montserrat';
import captions from './captions.json';
import {placeBlock} from './layout';

const mont = loadMont('normal', {weights: ['500', '600', '800', '900'], subsets: ['latin']}).fontFamily;
const FPS = 30;
const VIDEO_LEN = 76.2;           // graded.mp4 length (VO ends ~75.9s)
const END_LEN = 4.2;              // logo end card
export const PICKLR_FRAMES = Math.round((VIDEO_LEN + END_LEN) * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const f = (s: number) => Math.round(s * FPS);

// shot changes in the raw edit (scdet) — each gets a zoom-blur punch
const CUTS = [1.567, 8.6, 13.033, 14.2, 15.833, 17.433, 18.7, 21.333, 25.467, 31.9, 36.167, 37, 38, 39.667, 41.667,
  43.667, 46.6, 49.767, 53.9, 55.1, 58.8, 59.9, 60.567, 62.067, 63.3, 64.733, 67.933];
// cuts that also get a whoosh
const WHOOSH = [1.567, 8.6, 13.033, 17.433, 21.333, 25.467, 36.167, 46.6, 53.9, 60.567, 67.933];
const COLOR_AT = 4.3;   // black & white hook -> colour
const FLASH = [COLOR_AT, 25.467, 36.167, 53.9];

type Title = {s: number; e: number; big: string; small?: string};
const TITLES: Title[] = [
  {s: 17.6, e: 22.4, big: 'SPORTY DESIGN', small: 'ULTRA-LIGHTWEIGHT'},
  {s: 27.9, e: 32.3, big: 'TR90 FRAME', small: 'RINGAN & SELESA DIPAKAI'},
  {s: 37.0, e: 40.4, big: 'WIDE FIELD OF VISION', small: 'PANDANGAN LEBIH LUAS'},
  {s: 40.6, e: 46.0, big: 'UV400 EYE PROTECTION', small: 'LINDUNGI MATA DARI SINARAN UV'},
  {s: 55.3, e: 60.6, big: 'FOG-FREE DESIGN', small: 'KURANG LENS BERKABUS'},
  {s: 65.8, e: 68.2, big: 'INDOOR & OUTDOOR'},
];

const TITLE_TOPS = TITLES.map((t) => placeBlock(t.s, t.e, t.big.length > 16 ? 250 : 190, [250, 1130, 680]));
const CAPS = (captions as {s: number; e: number; t: string}[]).map((c) => ({...c, top: placeBlock(c.s, c.e, 80, [1520, 1640, 1360, 220], 760)}));
const PROMO_TOP = placeBlock(71.6, VIDEO_LEN, 250, [250, 1130, 680]);

const lastCutBefore = (t: number) => {let c = -99; for (const x of CUTS) if (x <= t) c = x; return c;};

const Base: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const since = t - lastCutBefore(t);
  const punch = interpolate(since, [0, 0.3], [1, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  const drift = interpolate(frame % 900, [0, 900], [0, 0.02]);
  const scale = 1.03 + drift + punch * 0.1;
  const blur = punch * 7;
  const gray = interpolate(t, [COLOR_AT - 0.05, COLOR_AT + 0.25], [1, 0], clamp);
  const hookContrast = interpolate(t, [COLOR_AT - 0.05, COLOR_AT + 0.25], [1.25, 1], clamp);
  return (
    <AbsoluteFill style={{transform: `scale(${scale})`, filter: `grayscale(${gray}) contrast(${hookContrast}) blur(${blur}px)`}}>
      <OffthreadVideo src={staticFile('picklr/graded.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  );
};

const Flashes: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let o = 0;
  for (const x of FLASH) o = Math.max(o, interpolate(t, [x - 0.08, x, x + 0.35], [0, 0.85, 0], clamp));
  return <AbsoluteFill style={{background: 'white', opacity: o}} />;
};

const TitleCard: React.FC<{title: Title; top: number}> = ({title, top}) => {
  const frame = useCurrentFrame();
  const len = f(title.e - title.s);
  const inP = interpolate(frame, [0, 12], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const outP = interpolate(frame, [len - 8, len], [0, 1], clamp);
  const track = interpolate(frame, [0, len], [10, 4]);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: top, opacity: inP * (1 - outP)}}>
      <div style={{fontFamily: mont, fontWeight: 900, fontSize: 66, color: 'white', letterSpacing: track, textAlign: 'center',
        transform: `translateY(${(1 - inP) * 24}px)`, filter: `blur(${(1 - inP) * 10 + outP * 8}px)`,
        textShadow: '0 4px 30px rgba(0,0,0,0.55)', padding: '0 60px', lineHeight: 1.05}}>{title.big}</div>
      {title.small && <div style={{fontFamily: mont, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,0.9)', letterSpacing: 6,
        marginTop: 16, opacity: interpolate(frame, [6, 18], [0, 1], clamp), textShadow: '0 2px 16px rgba(0,0,0,0.6)'}}>{title.small}</div>}
    </AbsoluteFill>
  );
};

const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const c = CAPS.find((x) => t >= x.s && t < x.e);
  if (!c || t > VIDEO_LEN - 0.1) return null;
  const k = interpolate(t - c.s, [0, 0.12], [0, 1], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: c.top}}>
      <div style={{fontFamily: mont, fontWeight: 600, fontSize: 40, color: 'white', textAlign: 'center', padding: '8px 22px',
        background: 'rgba(0,0,0,0.38)', borderRadius: 10, opacity: k, transform: `translateY(${(1 - k) * 8}px)`,
        textShadow: '0 2px 8px rgba(0,0,0,0.5)'}}>{c.t}</div>
    </AbsoluteFill>
  );
};

const PromoCode: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 14], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: PROMO_TOP}}>
      <div style={{transform: `scale(${0.6 + p * 0.4})`, opacity: Math.min(1, p * 1.5), display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{fontFamily: mont, fontWeight: 600, fontSize: 28, letterSpacing: 8, color: 'white', textShadow: '0 2px 16px rgba(0,0,0,0.6)'}}>GUNA KOD</div>
        <div style={{fontFamily: mont, fontWeight: 900, fontSize: 74, letterSpacing: 4, color: '#111', background: 'white', padding: '6px 30px', marginTop: 12, borderRadius: 8}}>TIYAVENISA</div>
        <div style={{fontFamily: mont, fontWeight: 900, fontSize: 52, color: '#FF2E4D', marginTop: 14, letterSpacing: 2, textShadow: '0 2px 16px rgba(0,0,0,0.5)'}}>10% DISKAUN</div>
      </div>
    </AbsoluteFill>
  );
};

const LightLeak: React.FC<{at: number}> = ({at}) => {
  const t = useCurrentFrame() / FPS - at;
  const o = interpolate(t, [-0.5, 0.15, 0.9], [0, 1, 0], clamp);
  const x = interpolate(t, [-0.5, 0.9], [-20, 120], clamp);
  return <AbsoluteFill style={{mixBlendMode: 'screen', opacity: o, background:
    `radial-gradient(ellipse 80% 60% at ${x}% 60%, rgba(255,150,60,1) 0%, rgba(255,80,30,0.75) 35%, rgba(255,40,10,0) 72%)`}} />;
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const a = interpolate(frame, [6, 26], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const b = interpolate(frame, [22, 40], [0, 1], clamp);
  const out = interpolate(frame, [f(END_LEN) - 12, f(END_LEN)], [1, 0], clamp);
  return (
    <AbsoluteFill style={{background: 'black', justifyContent: 'center', alignItems: 'center', opacity: out}}>
      <Img src={staticFile('picklr/logo_white.png')} style={{width: 360, opacity: a, transform: `scale(${0.92 + a * 0.08})`, filter: `blur(${(1 - a) * 12}px)`}} />
      <div style={{fontFamily: mont, fontWeight: 500, fontSize: 24, letterSpacing: 12, color: 'rgba(255,255,255,0.75)', marginTop: 40, opacity: b}}>PICKLEBALL EYEWEAR</div>
      <div style={{fontFamily: mont, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: 'white', marginTop: 70, opacity: b}}>
        KOD <span style={{fontWeight: 900}}>TIYAVENISA</span> · <span style={{color: '#FF2E4D', fontWeight: 900}}>10% OFF</span></div>
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, mixBlendMode: 'overlay', opacity: 0.08,
    backgroundPosition: `${Math.floor(random(`x${frame}`) * 512)}px ${Math.floor(random(`y${frame}`) * 512)}px`}} />;
};

export const Picklr: React.FC<{audioFx: boolean}> = ({audioFx}) => {
  const frame = useCurrentFrame();
  const endAt = f(VIDEO_LEN);
  return (
    <AbsoluteFill style={{background: 'black'}}>
      <Sequence durationInFrames={endAt}><Base /></Sequence>
      {TITLES.map((t, i) => <Sequence key={i} from={f(t.s)} durationInFrames={f(t.e - t.s)}><TitleCard title={t} top={TITLE_TOPS[i]} /></Sequence>)}
      <Sequence from={f(71.6)} durationInFrames={f(VIDEO_LEN - 71.6)}><PromoCode /></Sequence>
      <Captions />
      <Flashes />
      <Sequence from={endAt}><EndCard /></Sequence>
      <LightLeak at={VIDEO_LEN} />
      <Grain />
      {audioFx && (
        <>
          <Audio src={staticFile('picklr/audio/music.mp3')} volume={(fr) => {
            const t = fr / FPS;
            const bed = t < VIDEO_LEN - 0.3 ? 0.16 : 0.55;   // ducked under voice over, opens up on end card
            return interpolate(fr, [0, 20], [0, 1], clamp) * bed * interpolate(fr, [PICKLR_FRAMES - 30, PICKLR_FRAMES], [1, 0], clamp);
          }} />
          {WHOOSH.map((w, i) => <Sequence key={`w${i}`} from={Math.max(0, f(w) - 8)} durationInFrames={60}>
            <Audio src={staticFile('picklr/audio/whoosh.mp3')} volume={0.5} /></Sequence>)}
          <Sequence from={f(COLOR_AT) - 1} durationInFrames={60}><Audio src={staticFile('picklr/audio/impact.mp3')} volume={0.8} /></Sequence>
          <Sequence from={f(VIDEO_LEN) - 60} durationInFrames={70}><Audio src={staticFile('picklr/audio/riser.mp3')} volume={0.6} /></Sequence>
          <Sequence from={f(VIDEO_LEN) + 6} durationInFrames={60}><Audio src={staticFile('picklr/audio/impact.mp3')} volume={0.8} /></Sequence>
        </>
      )}
      <AbsoluteFill style={{background: 'black', opacity: interpolate(frame, [0, 6], [1, 0], clamp)}} />
    </AbsoluteFill>
  );
};
