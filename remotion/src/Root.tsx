import React from 'react';
import {Composition} from 'remotion';
import {TitleCard} from './TitleCard';
import {ThreeScene} from './ThreeScene';
import {FamilyDay, totalFrames} from './familyday/FamilyDay';
import {Picklr, PICKLR_FRAMES} from './picklr/Picklr';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="TitleCard" component={TitleCard} durationInFrames={90} fps={30} width={1080} height={1920}
      defaultProps={{title: 'Motion Video'}} />
    <Composition id="ThreeScene" component={ThreeScene} durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="FamilyDay" component={FamilyDay} durationInFrames={totalFrames()} fps={30} width={1080} height={1920} />
    <Composition id="Picklr" component={Picklr} durationInFrames={PICKLR_FRAMES} fps={30} width={1080} height={1920} defaultProps={{audioFx: true}} />
  </>
);
