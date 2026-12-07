// The screenshot scenes behind ?shot=start|play|end. Each one reaches
// its state through the real rules, so the frame is what a short game
// really looks like, and the same seed always gives the same frame.
import { LINES } from './config.js';
import { VIEW_OVER, VIEW_PLAY, VIEW_TITLE } from './render.js';

/**
 * Pose one screenshot scene ('start', 'play' or 'end') on a world.
 * Returns the view to paint and the best-steps number the panel
 * shows. Unknown names fall back to the title scene.
 */
export function poseScene(name, world) {
  world.restart();
  const state = world.state;
  if (name !== 'play' && name !== 'end') {
    state.hero.x = 640;
    state.line = LINES.opening;
    return { view: VIEW_TITLE, best: 0 };
  }
  if (name === 'play') {
    // Chest opened, oil in the bag, jar filled, Mira at the lantern.
    world.trigger('chest');
    world.trigger('glass');
    state.hero.x = 360;
    state.hero.dest = null;
    state.line = LINES.lampNeedsSpark;
    return { view: VIEW_PLAY, best: 0 };
  }
  // End: lantern lit, win panel up.
  world.trigger('chest');
  world.trigger('glass');
  world.trigger('lamp');
  state.done = true;
  state.winIn = 0;
  state.line = LINES.won;
  state.goal = 'The warung glows again.';
  state.hero.x = 420;
  return { view: VIEW_OVER, best: 3 };
}
