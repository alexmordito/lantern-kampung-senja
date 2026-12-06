// The screenshot scenes behind ?shot=start|play|end. Each one reaches its
// state through the real rules, so the frame is what a short game really
// looks like and the same seed always gives the same frame.
import { DIALOGUE } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name !== 'play' && name !== 'end') {
    state.mira.x = 640;
    state.dialogue = DIALOGUE.intro;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    // Cupboard opened, oil in the bag, jar filled, Mira at the lantern.
    world.useHotspot('cupboard');
    world.useHotspot('window');
    state.mira.x = 360;
    state.mira.targetX = null;
    state.dialogue = DIALOGUE.lanternOil;
    return { screen: SCREEN_PLAY, best: 0 };
  }
  // End: lantern lit, win panel up.
  world.useHotspot('cupboard');
  world.useHotspot('window');
  world.useHotspot('lantern');
  state.won = true;
  state.winTimer = 0;
  state.dialogue = DIALOGUE.win;
  state.objective = 'The warung glows again.';
  state.mira.x = 420;
  return { screen: SCREEN_OVER, best: 3 };
}
