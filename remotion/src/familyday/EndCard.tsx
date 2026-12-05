import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {cinzel, mont, vibes} from './fonts';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const EndCard: React.FC<{start: number}> = ({start}) => {
  const frame = useCurrentFrame() - start;
  const {durationInFrames} = useVideoConfig();
  const total = durationInFrames - start;
  const a = interpolate(frame, [0, 30], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const b = interpolate(frame, [14, 44], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const fadeOut = interpolate(frame, [total - 30, total - 4], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.78) 82%)', opacity: a}} />
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 250}}>
        <div style={{fontFamily: vibes, fontSize: 150, color: '#ECCB82', opacity: a, lineHeight: 1.1,
          transform: `translateY(${(1 - a) * 30}px)`, textShadow: '0 0 30px rgba(236,203,130,0.45), 0 4px 16px rgba(0,0,0,0.7)'}}>Terima Kasih</div>
        <div style={{fontFamily: cinzel, fontWeight: 600, fontSize: 44, letterSpacing: 8, color: '#F4F1EA', opacity: b, marginTop: 18,
          transform: `translateY(${(1 - b) * 20}px)`}}>SARGROUP KUALA LUMPUR</div>
        <div style={{fontFamily: mont, fontWeight: 300, fontSize: 28, letterSpacing: 12, color: 'rgba(244,241,234,0.85)', opacity: b, marginTop: 14}}>FAMILY DAY · 2026</div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'black', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
