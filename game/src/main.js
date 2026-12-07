// Boot and the one loop: input is read every frame, the world advances
// in fixed 1/60 s steps (several in a slow frame, none in a fast one),
// and the painter draws what is there. Views: title, play, paused, won.
//
// ?seed=N fixes the fireflies. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { BEST_KEY, TICK } from './config.js';
import { createRandom } from './random.js';
import { createWorld, FX_DENIED, FX_GLOW, FX_TAKE, FX_WON } from './world.js';
import { ACT_CONFIRM, ACT_MUTE, ACT_PAUSE, ACT_RESTART, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createPainter, VIEW_OVER, VIEW_PAUSED, VIEW_PLAY, VIEW_TITLE } from './render.js';
import { poseScene } from './shots.js';

const MAX_STEP = 0.25;
const query = new URLSearchParams(window.location.search);
const shotName = query.get('shot');
const seedText = Number.parseInt(query.get('seed') ?? '', 10);
const seed = Number.isInteger(seedText) ? seedText : Math.floor(Math.random() * 4294967296);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const painter = createPainter(canvas);
const audio = createAudio();

function loadBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}
function storeBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off; the game plays on without a saved best.
  }
}

/**
 * Stage one screenshot scene and paint it twice, then raise
 * window.__shotReady so a screenshot tool knows the frame is done.
 * The scene comes from poseScene, which reaches its state through the
 * real rules rather than by faking it.
 */
function stageScene(name) {
  const scene = poseScene(name, world);
  let frames = 0;
  function paintOnce() {
    painter.draw(world.state, scene.view, scene.best);
    frames += 1;
    if (frames < 2) requestAnimationFrame(paintOnce);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paintOnce);
}

/**
 * The game itself: one requestAnimationFrame loop. Input is drained
 * once per frame, the world advances in fixed steps against a capped
 * debt, and the painter draws whatever the state holds. The view
 * (title, play, paused, over) decides which clicks start the game,
 * which pause it, and which walk Mira.
 */
function playGame() {
  const input = createInput(canvas, (x, y) => painter.toField(x, y));
  let view = VIEW_TITLE;
  let best = loadBest();
  let debt = 0;
  let prev = performance.now();
  let pointer = null;
  let lastLine = null;
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer = painter.toField(event.clientX - rect.left, event.clientY - rect.top);
  });

  function say(message) { status.textContent = message; }
  function begin() {
    world.restart();
    debt = 0;
    lastLine = null;
    view = VIEW_PLAY;
    say('Playing. Find lamp oil, then a spark.');
  }
  function playSounds(events) {
    if (events & FX_WON) {
      audio.win();
      say('The lantern is lit!');
    } else if (events & FX_GLOW) audio.sparkle();
    else if (events & FX_TAKE) audio.pickup();
    else if (events & FX_DENIED) audio.locked();
    // The live region only needs a line once: re-setting the same text
    // every frame would drown out the short announcements above.
    if (world.state.line && world.state.line !== lastLine) {
      lastLine = world.state.line;
      say(world.state.line);
    }
  }

  function tick(now) {
    requestAnimationFrame(tick);
    debt += Math.min((now - prev) / 1000, MAX_STEP);
    prev = now;
    const taps = input.drainTaps();
    const slot = input.drainSlot();
    if (slot >= 0 && slot < world.state.bag.length) world.state.chosen = slot;
    if (taps & ACT_MUTE) {
      const muted = audio.toggleMute();
      say(muted ? 'Sound off.' : 'Sound on.');
    }
    // R restarts the run from the beginning, wherever Mira stands.
    if (taps & ACT_RESTART && view === VIEW_PLAY) begin();
    // Clicks are taken once per frame. On the title and win views a
    // click (or Space / Enter) starts the game, as the panels promise;
    // that same click must not also walk Mira, so the play branch below
    // only runs when the game was already playing at the start of the
    // frame.
    const clicks = input.drainClicks();
    const wasPlaying = view === VIEW_PLAY;
    if ((taps & ACT_CONFIRM || clicks.length > 0) && (view === VIEW_TITLE || view === VIEW_OVER)) {
      audio.unlock();
      audio.click();
      begin();
    } else if (taps & ACT_PAUSE && view === VIEW_PLAY) {
      view = VIEW_PAUSED;
      say('Paused.');
    } else if (taps & (ACT_PAUSE | ACT_CONFIRM) && view === VIEW_PAUSED) {
      view = VIEW_PLAY;
      say('Playing.');
    }
    let pending = null;
    if (wasPlaying && view === VIEW_PLAY) {
      if (clicks.length > 0) {
        audio.unlock();
        pending = clicks[clicks.length - 1];
        audio.click();
      }
      const dir = input.steer();
      if (dir !== 0) {
        world.state.hero.dest = Math.max(60, Math.min(1280 - 60, world.state.hero.x + dir * 60));
        world.state.headingFor = null;
      }
      while (debt >= TICK) {
        const events = world.step(TICK, pending, pointer);
        pending = null;
        playSounds(events);
        debt -= TICK;
        if (world.state.done && view === VIEW_PLAY) {
          view = VIEW_OVER;
          if (world.state.steps > best) {
            best = world.state.steps;
            storeBest(best);
          }
          say('You won. The warung glows again.');
        }
      }
    } else {
      debt = 0;
    }
    painter.draw(world.state, view, best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && view === VIEW_PLAY) {
      view = VIEW_PAUSED;
      say('Paused.');
    }
  });
  say('Lantern of Kampung Senja. Press Space or click to start.');
  requestAnimationFrame(tick);
}

if (shotName) stageScene(shotName);
else playGame();
