import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';

type Kind = 'dissolve' | 'dipBlack' | 'zoomPunch' | 'whipLeft' | 'whipRight' | 'flash' | 'lightLeak';
type P = {kind: Kind};

const ease = Easing.bezier(0.65, 0, 0.35, 1);

const Comp: React.FC<TransitionPresentationComponentProps<P>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const p = ease(presentationProgress);
  const entering = presentationDirection === 'entering';
  const {kind} = passedProps;
  let style: React.CSSProperties = {};
  let overlay: React.ReactNode = null;

  switch (kind) {
    case 'dissolve':
      style = {opacity: entering ? p : 1};
      break;
    case 'dipBlack':
      // exiting goes to black in first half, entering comes from black in second half
      style = entering ? {opacity: interpolate(p, [0.5, 1], [0, 1], {extrapolateLeft: 'clamp'})}
                       : {opacity: interpolate(p, [0, 0.5], [1, 0], {extrapolateRight: 'clamp'})};
      break;
    case 'zoomPunch': {
      if (entering) {
        const s = interpolate(p, [0, 1], [1.35, 1]);
        style = {transform: `scale(${s})`, filter: `blur(${interpolate(p, [0, 1], [18, 0])}px)`, opacity: interpolate(p, [0, 0.45], [0, 1], {extrapolateRight: 'clamp'})};
      } else {
        style = {transform: `scale(${interpolate(p, [0, 1], [1, 1.6])})`, filter: `blur(${interpolate(p, [0, 1], [0, 22])}px)`};
      }
      break;
    }
    case 'whipLeft':
    case 'whipRight': {
      const dir = kind === 'whipLeft' ? -1 : 1;
      const blur = interpolate(p, [0, 0.5, 1], [0, 26, 0]);
      const x = entering ? (1 - p) * -dir * 100 : p * dir * 100;
      style = {transform: `translateX(${x}%) scaleX(${1 + blur / 120})`, filter: `blur(${blur}px)`};
      break;
    }
    case 'flash':
      style = {opacity: entering ? interpolate(p, [0.35, 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1,
               filter: `brightness(${interpolate(p, [0, 0.5, 1], [1, 2.2, 1])})`};
      if (entering) overlay = <AbsoluteFill style={{background: '#fff', opacity: interpolate(p, [0, 0.45, 0.55, 1], [0, 0.95, 0.95, 0])}} />;
      break;
    case 'lightLeak': {
      style = {opacity: entering ? interpolate(p, [0.2, 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1};
      if (entering) {
        const x = interpolate(p, [0, 1], [-40, 140]);
        const o = interpolate(p, [0, 0.5, 1], [0, 0.95, 0]);
        overlay = (
          <AbsoluteFill style={{mixBlendMode: 'screen', opacity: o,
            background: `radial-gradient(ellipse 70% 55% at ${x}% 40%, rgba(255,170,70,1) 0%, rgba(255,90,40,0.7) 35%, rgba(255,60,20,0) 70%),
                         radial-gradient(ellipse 50% 40% at ${100 - x}% 75%, rgba(255,220,150,0.9) 0%, rgba(255,120,60,0) 70%)`}} />
        );
      }
      break;
    }
  }
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={style}>{children}</AbsoluteFill>
      {overlay}
    </AbsoluteFill>
  );
};

export const cine = (kind: Kind): TransitionPresentation<P> => ({component: Comp, props: {kind}});
export type {Kind};
