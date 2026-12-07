// Pointer and keyboard input, read once a frame. Clicks queue up with
// their stage position; keys that fire once become bit flags, so a press
// landing between two frames is neither lost nor counted twice.
export const ACT_CONFIRM = 1;
export const ACT_PAUSE = 2;
export const ACT_MUTE = 4;
export const ACT_RESTART = 8;

// Keys held down to walk, and keys tapped once for an action.
const HELD = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
const TAPPED = {
  Space: ACT_CONFIRM, Enter: ACT_CONFIRM,
  KeyP: ACT_PAUSE, Escape: ACT_PAUSE,
  KeyM: ACT_MUTE, KeyR: ACT_RESTART,
};

/**
 * Build the input queue for a canvas. `toField` translates a client
 * point into stage coordinates. The loop drains each queue once per
 * frame, so nothing is lost and nothing fires twice.
 */
export function createInput(canvas, toField) {
  const held = { left: false, right: false };
  let queued = 0;
  let clicks = [];
  let slot = -1;

  window.addEventListener('keydown', (event) => {
    const side = HELD[event.code];
    if (side) {
      held[side] = true;
      event.preventDefault();
      return;
    }
    const tap = TAPPED[event.code];
    if (tap !== undefined) {
      if (!event.repeat) queued |= tap;
      event.preventDefault();
      return;
    }
    if (event.code === 'Digit1' || event.code === 'Digit2' || event.code === 'Digit3') {
      slot = Number(event.code.slice(-1)) - 1;
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    const side = HELD[event.code];
    if (side) held[side] = false;
  });
  window.addEventListener('blur', () => {
    held.left = false;
    held.right = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    clicks.push(toField(event.clientX - rect.left, event.clientY - rect.top));
  });

  return {
    steer() { return (held.right ? 1 : 0) - (held.left ? 1 : 0); },
    drainTaps() { const taken = queued; queued = 0; return taken; },
    drainClicks() { const taken = clicks; clicks = []; return taken; },
    drainSlot() { const taken = slot; slot = -1; return taken; },
  };
}
