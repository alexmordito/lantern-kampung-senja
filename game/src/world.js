// The game's rules and state, with no drawing and no browser in it.
// Mira walks where you click, and three hotspots form one puzzle chain:
// brass key opens the cupboard (lamp oil), fireflies fill the jar (a spark),
// oil plus spark relights the brass lantern and wins the game.
import { DIALOGUE, FIELD, HOTSPOTS, STEP, WALK_SPEED } from './config.js';

export const EVENT_PICKUP = 1;
export const EVENT_LOCKED = 2;
export const EVENT_WIN = 4;
export const EVENT_SPARKLE = 8;

function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
function slotAt(x, y) {
  if (y < 648 || y > 712) return -1;
  const i = Math.floor((x - 24) / 92);
  return i >= 0 && i < 3 ? i : -1;
}

export function createWorld(random) {
  const fireflies = [];
  for (let i = 0; i < 14; i += 1) {
    fireflies.push({
      x: 540 + random() * 220, y: 190 + random() * 150,
      phase: random() * Math.PI * 2, speed: 0.6 + random() * 1.2, r: 2 + random() * 2,
    });
  }
  const state = {
    mira: { x: 640, y: FIELD.groundY, targetX: null, facing: -1, walkPhase: 0, walking: false },
    inventory: [
      { id: 'key', name: 'Brass Key' },
      { id: 'jar', name: 'Firefly Jar' },
    ],
    selected: 0,
    cupboardOpen: false,
    hasOil: false,
    jarFilled: false,
    lanternLit: false,
    dialogue: DIALOGUE.intro,
    objective: 'Find lamp oil, then a spark, and relight the lantern.',
    stepsDone: 0,
    elapsed: 0,
    hover: null,
    winTimer: 0,
    won: false,
    particles: [],
    fireflies,
  };

  function has(id) { return state.inventory.some((it) => it.id === id); }
  function replaceItem(oldId, item) {
    const i = state.inventory.findIndex((it) => it.id === oldId);
    if (i >= 0) state.inventory[i] = item;
    else state.inventory.push(item);
  }
  function say(text) { state.dialogue = text; }
  function spawnParticles(x, y, n) {
    for (let i = 0; i < n; i += 1) {
      state.particles.push({
        x, y, vx: (random() - 0.5) * 120, vy: -40 - random() * 90,
        life: 0.8 + random() * 0.6, age: 0, r: 2 + random() * 3,
      });
    }
  }

  // The three interactions, also used by the screenshot staging so a staged
  // frame is a state the real rules can reach.
  function useLantern() {
    if (state.lanternLit) { say(DIALOGUE.lanternLit); return 0; }
    if (!state.hasOil) { say(DIALOGUE.lanternDark); return EVENT_LOCKED; }
    if (!state.jarFilled) { say(DIALOGUE.lanternOil); return EVENT_LOCKED; }
    state.lanternLit = true;
    state.stepsDone = 3;
    state.winTimer = 1.4;
    say(DIALOGUE.lanternLit);
    spawnParticles(225, 380, 26);
    return EVENT_WIN | EVENT_SPARKLE;
  }
  function useCupboard() {
    if (state.cupboardOpen) { say(DIALOGUE.cupboardDone); return 0; }
    if (!has('key')) { say(DIALOGUE.cupboardLocked); return EVENT_LOCKED; }
    state.cupboardOpen = true;
    state.hasOil = true;
    // Never move the progress backwards: the window may already have
    // given the spark (step 2) before the cupboard is opened.
    state.stepsDone = Math.max(state.stepsDone, 1);
    replaceItem('key', { id: 'oil', name: 'Lamp Oil' });
    say(DIALOGUE.cupboardOpen);
    return EVENT_PICKUP;
  }
  function useWindow() {
    if (state.jarFilled) { say(DIALOGUE.windowDone); return 0; }
    state.jarFilled = true;
    state.stepsDone = Math.max(state.stepsDone, 2);
    replaceItem('jar', { id: 'glowjar', name: 'Glowing Jar' });
    say(DIALOGUE.windowEmpty);
    if (state.hasOil) say(DIALOGUE.windowDone);
    return EVENT_SPARKLE | EVENT_PICKUP;
  }
  function useHotspot(id) {
    if (id === 'lantern') return useLantern();
    if (id === 'cupboard') return useCupboard();
    return useWindow();
  }

  function reset() {
    state.mira.x = 640; state.mira.targetX = null; state.mira.facing = -1; state.mira.walkPhase = 0;
    state.inventory = [{ id: 'key', name: 'Brass Key' }, { id: 'jar', name: 'Firefly Jar' }];
    state.selected = 0; state.cupboardOpen = false; state.hasOil = false; state.jarFilled = false;
    state.lanternLit = false; state.dialogue = DIALOGUE.intro;
    state.objective = 'Find lamp oil, then a spark, and relight the lantern.';
    state.stepsDone = 0; state.elapsed = 0; state.hover = null; state.winTimer = 0; state.won = false;
    state.particles = [];
  }

  // One fixed step. pending is {x,y} of a click, or null. Returns event flags.
  function step(dt, pending, hoverPos) {
    state.elapsed += dt;
    let events = 0;
    // Fireflies drift.
    for (const f of state.fireflies) {
      f.phase += dt * f.speed;
      f.x += Math.sin(f.phase) * 12 * dt;
      f.y += Math.cos(f.phase * 0.7) * 8 * dt;
    }
    for (const p of state.particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; }
    state.particles = state.particles.filter((p) => p.age < p.life);
    if (state.winTimer > 0) {
      state.winTimer -= dt;
      if (state.winTimer <= 0) { state.won = true; state.dialogue = DIALOGUE.win; state.objective = 'The warung glows again.'; }
    }
    if (hoverPos) state.hover = hotspotAt(hoverPos.x, hoverPos.y);
    if (pending) {
      const slot = slotAt(pending.x, pending.y);
      if (slot >= 0 && slot < state.inventory.length) { state.selected = slot; return events; }
      const hot = hotspotAt(pending.x, pending.y);
      if (hot) {
        // Walk to the hotspot first; the interaction fires on arrival.
        state.mira.targetX = hot.standX;
        state.pendingHotspot = hot.id;
        return events;
      }
      // Walk to the floor point.
      if (pending.y > FIELD.groundY - 40) {
        state.mira.targetX = Math.max(60, Math.min(FIELD.width - 60, pending.x));
        state.pendingHotspot = null;
      }
    }
    const mira = state.mira;
    if (mira.targetX !== null) {
      const dx = mira.targetX - mira.x;
      const move = WALK_SPEED * dt;
      mira.walking = Math.abs(dx) > 4;
      if (mira.walking) {
        mira.facing = dx > 0 ? 1 : -1;
        mira.walkPhase += dt * 10;
        mira.x += Math.max(-move, Math.min(move, dx));
      } else {
        mira.x = mira.targetX;
        mira.targetX = null;
        mira.walking = false;
        if (state.pendingHotspot) {
          const id = state.pendingHotspot;
          state.pendingHotspot = null;
          events |= useHotspot(id);
        }
      }
    } else mira.walking = false;
    return events;
  }

  function nearestHotspot() {
    let best = null; let bestD = Infinity;
    for (const h of HOTSPOTS) {
      const d = Math.abs(h.standX - state.mira.x);
      if (d < bestD) { bestD = d; best = h; }
    }
    return best;
  }

  reset();
  return { state, reset, step, useHotspot, nearestHotspot, hotspotAt };
}
export { hotspotAt };
