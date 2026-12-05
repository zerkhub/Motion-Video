import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

export const ThreeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#0b0b10'}}>
      <ThreeCanvas width={width} height={height}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 4, 5]} intensity={1.5} />
        <mesh rotation={[frame * 0.03, frame * 0.05, 0]}>
          <torusKnotGeometry args={[1, 0.35, 128, 32]} />
          <meshStandardMaterial color="#7c5cff" metalness={0.4} roughness={0.3} />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
