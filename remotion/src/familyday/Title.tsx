import React from 'react';
import {AbsoluteFill, Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {cinzel, mont, vibes} from './fonts';

const GOLD = '#ECCB82';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out = Easing.out(Easing.cubic);

const Letters: React.FC<{text: string; start: number; frame: number; style: React.CSSProperties}> = ({text, start, frame, style}) => (
  <div style={{display: 'flex', justifyContent: 'center', ...style}}>
    {text.split('').map((ch, i) => {
      const f = frame - start - i * 2.5;
      const o = interpolate(f, [0, 14], [0, 1], clamp);
      return (
        <span key={i} style={{display: 'inline-block', opacity: o,
          transform: `translateY(${interpolate(f, [0, 18], [40, 0], {...clamp, easing: out})}px)`,
          filter: `blur(${interpolate(f, [0, 14], [14, 0], clamp)}px)`}}>{ch === ' ' ? ' ' : ch}</span>
      );
    })}
  </div>
);

export const TITLE_OUT = 150; // frame where title starts leaving

export const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const leave = interpolate(frame, [TITLE_OUT, TITLE_OUT + 24], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  // background: from black -> dim blurred -> clear
  const bright = interpolate(frame, [0, 30, TITLE_OUT, TITLE_OUT + 30], [0, 0.42, 0.42, 1], clamp);
  const bgBlur = interpolate(frame, [0, TITLE_OUT, TITLE_OUT + 30], [10, 5, 0], clamp);
  const push = interpolate(frame, [0, 193], [1.18, 1.0]);
  const sweep = interpolate(frame, [70, 115], [-30, 130], clamp);
  const line = interpolate(frame, [38, 70], [0, 1], {...clamp, easing: out});
  const script = interpolate(frame, [58, 100], [0, 100], {...clamp, easing: Easing.inOut(Easing.quad)});
  const tracking = interpolate(frame, [35, 120], [34, 20], clamp);

  const sarStyle: React.CSSProperties = {fontFamily: cinzel, fontWeight: 700, fontSize: 168, letterSpacing: 6, lineHeight: 1};

  return (
    <AbsoluteFill style={{background: 'black'}}>
      <AbsoluteFill style={{transform: `scale(${push})`, filter: `brightness(${bright}) blur(${bgBlur}px)`}}>
        <OffthreadVideo src={staticFile('familyday/opener_slow.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.65) 100%)'}} />

      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: 1 - leave,
        transform: `scale(${1 + leave * 0.25})`, filter: `blur(${leave * 16}px)`, marginTop: -40}}>
        {/* SarGroup */}
        <div style={{position: 'relative'}}>
          <Letters text="SarGroup" start={14} frame={frame}
            style={{...sarStyle, color: GOLD, textShadow: '0 0 40px rgba(236,203,130,0.45), 0 4px 18px rgba(0,0,0,0.6)'}} />
          <div style={{position: 'absolute', inset: 0,
            WebkitMaskImage: `linear-gradient(105deg, transparent ${sweep - 14}%, #000 ${sweep}%, transparent ${sweep + 14}%)`}}>
            <Letters text="SarGroup" start={14} frame={frame} style={{...sarStyle, color: '#FFF9EA'}} />
          </div>
        </div>
        {/* gold rule + Kuala Lumpur */}
        <div style={{display: 'flex', alignItems: 'center', gap: 26, marginTop: 34}}>
          <div style={{width: 120 * line, height: 2, background: `linear-gradient(90deg, transparent, ${GOLD})`}} />
          <div style={{fontFamily: mont, fontWeight: 500, fontSize: 40, color: '#F4F1EA', letterSpacing: tracking,
            opacity: interpolate(frame, [40, 66], [0, 1], clamp), marginRight: -tracking}}>KUALA LUMPUR</div>
          <div style={{width: 120 * line, height: 2, background: `linear-gradient(270deg, transparent, ${GOLD})`}} />
        </div>
        {/* Family Day script, written in left->right */}
        <div style={{fontFamily: vibes, fontSize: 190, color: GOLD, marginTop: 6, lineHeight: 1.25, padding: '0 40px',
          WebkitMaskImage: `linear-gradient(90deg, #000 ${script - 8}%, transparent ${script + 4}%)`,
          textShadow: '0 0 36px rgba(236,203,130,0.5), 0 4px 18px rgba(0,0,0,0.6)'}}>Family Day</div>
        <div style={{fontFamily: mont, fontWeight: 300, fontSize: 30, letterSpacing: 16, color: 'rgba(244,241,234,0.85)', marginTop: 10,
          opacity: interpolate(frame, [95, 120], [0, 1], clamp)}}>2026</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
