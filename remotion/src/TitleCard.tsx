import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const TitleCard: React.FC<{title: string}> = ({title}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 200}});
  const opacity = interpolate(frame, [0, 15], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#0b0b10', justifyContent: 'center', alignItems: 'center'}}>
      <h1 style={{color: 'white', fontFamily: 'sans-serif', fontSize: 120, opacity, transform: `scale(${s})`}}>{title}</h1>
    </AbsoluteFill>
  );
};
