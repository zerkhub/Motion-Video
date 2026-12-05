import {loadFont as loadCinzel} from '@remotion/google-fonts/Cinzel';
import {loadFont as loadVibes} from '@remotion/google-fonts/GreatVibes';
import {loadFont as loadMont} from '@remotion/google-fonts/Montserrat';
export const cinzel = loadCinzel('normal', {weights: ['600', '700'], subsets: ['latin']}).fontFamily;
export const vibes = loadVibes('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const mont = loadMont('normal', {weights: ['300', '500'], subsets: ['latin']}).fontFamily;
