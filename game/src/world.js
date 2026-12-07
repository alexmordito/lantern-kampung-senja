// The game's rules and state, with no drawing and no browser in it.
// Mira walks where you click, and three spots form one puzzle chain:
// the brass key opens the cupboard (lamp oil), the fireflies fill the
// jar (a spark), and oil plus spark relights the brass lantern — that
// wins the game.
import { LINES, SPOTS, STAGE, TICK, WALK } from './config.js';

export const FX_TAKE = 1;
export const FX_DENIED = 2;
export const FX_WON = 4;
export const FX_GLOW = 8;

function spotAt(x, y) {
  for (const spot of SPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}
function slotIndex(x, y) {
  if (y < 648 || y > 712) return -1;
  const i = Math.floor((x - 24) / 92);
  return i >= 0 && i < 3 ? i : -1;
}

/**
 * Build a fresh world around a seeded random source. The returned
 * object carries the mutable state plus the verbs the loop and the
 * screenshot staging use: restart it, advance it one fixed step, or
 * trigger one of the three spots directly.
 *
 * The fireflies are placed once, here, from the seed; restart() never
 * moves them, so a staged frame always shows the same sky.
 */
export function createWorld(random) {
  const flies = [];
  for (let i = 0; i < 14; i += 1) {
    flies.push({
      x: 540 + random() * 220, y: 190 + random() * 150,
      twinkle: random() * Math.PI * 2, drift: 0.6 + random() * 1.2, size: 2 + random() * 2,
    });
  }
  const state = {
    hero: { x: 640, y: STAGE.groundY, dest: null, dir: -1, stride: 0, moving: false },
    bag: [
      { key: 'key', label: 'Brass Key' },
      { key: 'jar', label: 'Firefly Jar' },
    ],
    chosen: 0,
    chestOpen: false,
    oil: false,
    spark: false,
    lampLit: false,
    line: LINES.opening,
    goal: 'Find lamp oil, then a spark, and relight the lantern.',
    steps: 0,
    time: 0,
    hovered: null,
    winIn: 0,
    done: false,
    sparks: [],
    flies,
  };

  function carries(key) { return state.bag.some((item) => item.key === key); }
  function swapItem(oldKey, item) {
    const i = state.bag.findIndex((entry) => entry.key === oldKey);
    if (i >= 0) state.bag[i] = item;
    else state.bag.push(item);
  }
  function say(text) { state.line = text; }
  function burst(x, y, n) {
    for (let i = 0; i < n; i += 1) {
      state.sparks.push({
        x, y, vx: (random() - 0.5) * 120, vy: -40 - random() * 90,
        span: 0.8 + random() * 0.6, age: 0, size: 2 + random() * 3,
      });
    }
  }

  // The three interactions, also used by the screenshot staging, so a
  // staged frame is a state the real rules can actually reach.
  function lightLamp() {
    if (state.lampLit) { say(LINES.lampLit); return 0; }
    if (!state.oil) { say(LINES.lampDark); return FX_DENIED; }
    if (!state.spark) { say(LINES.lampNeedsSpark); return FX_DENIED; }
    state.lampLit = true;
    state.steps = 3;
    state.winIn = 1.4;
    say(LINES.lampLit);
    burst(225, 380, 26);
    return FX_WON | FX_GLOW;
  }
  function openChest() {
    if (state.chestOpen) { say(LINES.chestDone); return 0; }
    if (!carries('key')) { say(LINES.chestShut); return FX_DENIED; }
    state.chestOpen = true;
    state.oil = true;
    // Never move the progress backwards: the window may already have
    // given the spark (step 2) before the cupboard is opened.
    state.steps = Math.max(state.steps, 1);
    swapItem('key', { key: 'oil', label: 'Lamp Oil' });
    say(LINES.chestOpened);
    return FX_TAKE;
  }
  function catchLight() {
    if (state.spark) { say(LINES.glassDone); return 0; }
    state.spark = true;
    state.steps = Math.max(state.steps, 2);
    swapItem('jar', { key: 'glowjar', label: 'Glowing Jar' });
    say(LINES.glassEmpty);
    if (state.oil) say(LINES.glassDone);
    return FX_GLOW | FX_TAKE;
  }
  /**
   * Use one spot by key ('lamp', 'chest' or 'glass'). Returns the
   * event flags the loop turns into sound and announcements.
   */
  function trigger(key) {
    if (key === 'lamp') return lightLamp();
    if (key === 'chest') return openChest();
    return catchLight();
  }

  /**
   * Put everything back to the opening state: Mira at the middle of
   * the floor, a key and an empty jar in the bag, all three steps
   * undone. The fireflies keep their places (see createWorld).
   */
  function restart() {
    state.hero.x = 640; state.hero.dest = null; state.hero.dir = -1; state.hero.stride = 0;
    state.bag = [{ key: 'key', label: 'Brass Key' }, { key: 'jar', label: 'Firefly Jar' }];
    state.chosen = 0; state.chestOpen = false; state.oil = false; state.spark = false;
    state.lampLit = false; state.line = LINES.opening;
    state.goal = 'Find lamp oil, then a spark, and relight the lantern.';
    state.steps = 0; state.time = 0; state.hovered = null; state.winIn = 0; state.done = false;
    state.sparks = [];
  }

  function driftFlies(dt) {
    for (const fly of state.flies) {
      fly.twinkle += dt * fly.drift;
      fly.x += Math.sin(fly.twinkle) * 12 * dt;
      fly.y += Math.cos(fly.twinkle * 0.7) * 8 * dt;
    }
  }
  function ageSparks(dt) {
    for (const spark of state.sparks) {
      spark.age += dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vy += 60 * dt;
    }
    state.sparks = state.sparks.filter((spark) => spark.age < spark.span);
  }
  function tickWin(dt) {
    if (state.winIn > 0) {
      state.winIn -= dt;
      if (state.winIn <= 0) {
        state.done = true;
        state.line = LINES.won;
        state.goal = 'The warung glows again.';
      }
    }
  }
  // A click's answer. Returns true when the step ends here, so Mira does
  // not also walk this step.
  function handleClick(click) {
    const slot = slotIndex(click.x, click.y);
    if (slot >= 0 && slot < state.bag.length) {
      state.chosen = slot;
      return true;
    }
    const spot = spotAt(click.x, click.y);
    if (spot) {
      // Walk to the spot first; the interaction fires on arrival.
      state.hero.dest = spot.stand;
      state.headingFor = spot.key;
      return true;
    }
    // Walk to the floor point.
    if (click.y > STAGE.groundY - 40) {
      state.hero.dest = Math.max(60, Math.min(STAGE.width - 60, click.x));
      state.headingFor = null;
    }
    return false;
  }
  function walkHero(dt) {
    const hero = state.hero;
    if (hero.dest === null) {
      hero.moving = false;
      return 0;
    }
    const dx = hero.dest - hero.x;
    const move = WALK * dt;
    hero.moving = Math.abs(dx) > 4;
    if (!hero.moving) {
      hero.x = hero.dest;
      hero.dest = null;
      hero.moving = false;
      if (state.headingFor) {
        const key = state.headingFor;
        state.headingFor = null;
        return trigger(key);
      }
      return 0;
    }
    hero.dir = dx > 0 ? 1 : -1;
    hero.stride += dt * 10;
    hero.x += Math.max(-move, Math.min(move, dx));
    return 0;
  }

  /**
   * One fixed step. `click` is the {x, y} of a click, or null; `pointer`
   * is the current hover position, or null. Returns event flags for the
   * loop: what was picked up, what was locked, what sparkled, whether
   * the lantern is lit. A click that picks a slot or a spot ends the
   * step there, so Mira does not also walk this step.
   */
  function advance(dt, click, pointer) {
    state.time += dt;
    let events = 0;
    driftFlies(dt);
    ageSparks(dt);
    tickWin(dt);
    if (pointer) state.hovered = spotAt(pointer.x, pointer.y);
    if (click && handleClick(click)) return events;
    events |= walkHero(dt);
    return events;
  }

  /**
   * The spot whose standing point is nearest to Mira, or null when
   * there is none. Used by nothing in the loop today; kept because a
   * hint arrow or a keyboard shortcut will want it next.
   */
  function nearestSpot() {
    let best = null;
    let bestD = Infinity;
    for (const spot of SPOTS) {
      const d = Math.abs(spot.stand - state.hero.x);
      if (d < bestD) { bestD = d; best = spot; }
    }
    return best;
  }

  restart();
  return { state, restart, step: advance, trigger, nearestSpot, spotAt };
}
export { spotAt };
