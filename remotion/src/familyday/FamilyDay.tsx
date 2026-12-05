import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {cine, Kind} from './transitions';
import {Title} from './Title';
import {EndCard} from './EndCard';

const FPS = 30;
const SRC = staticFile('familyday/graded.mp4');

// [startSec, endSec, transition INTO the next clip, optional slow push direction]
type Clip = {s: number; e: number; t?: Kind; td?: number; vol?: number};
export const CLIPS: Clip[] = [
  {s: 0.03, e: 1.53, t: 'whipLeft'},
  {s: 1.6, e: 2.97, t: 'whipLeft'},
  {s: 3.03, e: 4.47, t: 'dissolve'},
  {s: 4.53, e: 6.57, t: 'zoomPunch'},
  {s: 6.63, e: 7.83, t: 'whipRight'},
  {s: 7.9, e: 10.4, t: 'zoomPunch'},
  {s: 10.47, e: 12.23, t: 'flash'},
  {s: 12.3, e: 17.73, t: 'whipLeft'},
  {s: 17.8, e: 19.83, t: 'whipRight'},
  {s: 19.9, e: 21.4, t: 'dipBlack', td: 18},
  {s: 21.47, e: 23.5, t: 'lightLeak', td: 16},
  {s: 23.57, e: 25.53, t: 'dissolve'},
  {s: 25.6, e: 27.0, t: 'zoomPunch'},
  {s: 27.07, e: 28.53, t: 'whipLeft'},
  {s: 28.6, e: 30.23, t: 'flash'},
  {s: 30.3, e: 31.63, t: 'lightLeak', td: 16},
  {s: 31.7, e: 33.23, t: 'dissolve'},
  {s: 33.3, e: 36.1, t: 'dipBlack', td: 18},
  {s: 36.17, e: 39.43, t: 'whipRight'},
  {s: 40.0, e: 45.57, t: 'lightLeak', td: 16},
  {s: 45.63, e: 47.67, t: 'zoomPunch'},
  {s: 47.73, e: 49.47, t: 'whipLeft'},
  {s: 49.53, e: 50.77, t: 'dissolve'},
  {s: 50.83, e: 52.83, t: 'whipRight'},
  {s: 52.9, e: 55.67, t: 'dipBlack', td: 18},
  {s: 59.1, e: 63.7, t: 'flash', td: 14},
  {s: 64.17, e: 69.6},
];
const TITLE_LEN = 193; // opener_slow.mp4 = 6.43s
const TITLE_T = 16;
const DEFAULT_TD = 12;

const clipFrames = (c: Clip) => Math.round((c.e - c.s) * FPS);
export const totalFrames = () =>
  TITLE_LEN - TITLE_T + CLIPS.reduce((a, c) => a + clipFrames(c) - (c.t ? c.td ?? DEFAULT_TD : 0), 0);
const endStart = () => totalFrames() - clipFrames(CLIPS[CLIPS.length - 1]);

const Shot: React.FC<{c: Clip; i: number}> = ({c, i}) => {
  const frame = useCurrentFrame();
  const len = clipFrames(c);
  // subtle cinematic camera drift: slow push-in / push-out alternating
  const dir = i % 2 === 0 ? 1 : -1;
  const s = 1.04 + dir * interpolate(frame, [0, len], [-0.03, 0.03]);
  return (
    <AbsoluteFill style={{transform: `scale(${s})`}}>
      <OffthreadVideo src={SRC} trimBefore={Math.round(c.s * FPS)} trimAfter={Math.round(c.e * FPS)}
        volume={(f) => interpolate(f, [0, 8, len - 8, len], [0, c.vol ?? 1, c.vol ?? 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const x = Math.floor(random(`gx${frame}`) * 512), y = Math.floor(random(`gy${frame}`) * 512);
  return <AbsoluteFill style={{backgroundImage: `url(${staticFile('grain.png')})`, backgroundPosition: `${x}px ${y}px`,
    mixBlendMode: 'overlay', opacity: 0.11}} />;
};

const Letterbox: React.FC = () => {
  const frame = useCurrentFrame();
  const h = interpolate(frame, [0, 40], [0, 130], {extrapolateRight: 'clamp'});
  return (
    <>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: h, background: 'black'}} />
      <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: h, background: 'black'}} />
    </>
  );
};

export const FamilyDay: React.FC = () => {
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: 'black'}}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={TITLE_LEN}><Title /></TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={cine('lightLeak')} timing={linearTiming({durationInFrames: TITLE_T})} />
        {CLIPS.flatMap((c, i) => {
          const items = [<TransitionSeries.Sequence key={`s${i}`} durationInFrames={clipFrames(c)}><Shot c={c} i={i} /></TransitionSeries.Sequence>];
          if (c.t) items.push(<TransitionSeries.Transition key={`t${i}`} presentation={cine(c.t)}
            timing={linearTiming({durationInFrames: c.td ?? DEFAULT_TD})} />);
          return items;
        })}
      </TransitionSeries>
      {/* room tone under the (muted, slow-mo) opener */}
      <Sequence durationInFrames={TITLE_LEN}>
        <Audio src={SRC} trimBefore={Math.round(40.2 * FPS)}
          volume={(f) => interpolate(f, [0, 45, TITLE_LEN - 20, TITLE_LEN], [0, 0.45, 0.45, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      </Sequence>
      <EndCard start={endStart() + 40} />
      <Grain />
      <Letterbox />
      <AbsoluteFill style={{background: 'black', opacity: interpolate(useCurrentFrame(), [durationInFrames - 2, durationInFrames], [0, 1], {extrapolateLeft: 'clamp'})}} />
    </AbsoluteFill>
  );
};
