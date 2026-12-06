// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. Screens: title, play, paused, won.
//
// ?seed=N fixes the fireflies. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_LOCKED, EVENT_PICKUP, EVENT_SPARKLE, EVENT_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage can be off */ }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (x, y) => renderer.toField(x, y));
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let hover = null;
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    hover = renderer.toField(event.clientX - rect.left, event.clientY - rect.top);
  });
  function announce(message) { status.textContent = message; }
  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Find lamp oil, then a spark.');
  }
  function handleEvents(events) {
    if (events & EVENT_WIN) { audio.win(); announce('The lantern is lit!'); }
    else if (events & EVENT_SPARKLE) audio.sparkle();
    else if (events & EVENT_PICKUP) audio.pickup();
    else if (events & EVENT_LOCKED) audio.locked();
    if (world.state.dialogue) announce(world.state.dialogue);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions();
    const slot = input.takeSlot();
    if (slot >= 0 && slot < world.state.inventory.length) world.state.selected = slot;
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    // Clicks are taken once per frame. On the title and win screens a click
    // (or Space / Enter) starts the game, as the panels promise; that same
    // click must not also walk Mira, so the play branch below only runs
    // when the game was already playing at the start of this frame.
    const clicks = input.takeClicks();
    const wasPlaying = screen === SCREEN_PLAY;
    if ((actions & ACTION_CONFIRM || clicks.length > 0) && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      audio.unlock(); audio.click(); startGame();
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED; announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY; announce('Playing.');
    }
    let pending = null;
    if (wasPlaying && screen === SCREEN_PLAY) {
      if (clicks.length > 0) { audio.unlock(); pending = clicks[clicks.length - 1]; audio.click(); }
      const dir = input.direction();
      if (dir !== 0) {
        world.state.mira.targetX = Math.max(60, Math.min(1280 - 60, world.state.mira.x + dir * 60));
        world.state.pendingHotspot = null;
      }
      while (accumulator >= STEP) {
        const events = world.step(STEP, pending, hover);
        pending = null;
        handleEvents(events);
        accumulator -= STEP;
        if (world.state.won && screen === SCREEN_PLAY) {
          screen = SCREEN_OVER;
          if (world.state.stepsDone > best) { best = world.state.stepsDone; saveBest(best); }
          announce('You won. The warung glows again.');
        }
      }
    } else accumulator = 0;
    renderer.draw(world.state, screen, best);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
  });
  announce('Lantern of Kampung Senja. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
