import {Config} from '@remotion/cli/config';
Config.setEntryPoint('./remotion/src/index.ts');
Config.setVideoImageFormat('jpeg');
Config.setChromiumOpenGlRenderer('angle');
Config.setBrowserExecutable('/opt/pw-browsers/chromium');
Config.setPublicDir('./remotion/public');
