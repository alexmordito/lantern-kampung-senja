// Pointer and keyboard input. Clicks are queued with their playfield
// coordinates, one-shot keys as bit flags, so a press between frames is
// never lost and never counted twice.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);
const SLOT_KEYS = new Set(['Digit1', 'Digit2', 'Digit3']);
export function createInput(canvas, toField) {
  let left = false;
  let right = false;
  let actions = 0;
  let clicks = [];
  let slot = -1;
  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (CONFIRM.has(event.code)) { if (!event.repeat) actions |= ACTION_CONFIRM; }
    else if (PAUSE.has(event.code)) { if (!event.repeat) actions |= ACTION_PAUSE; }
    else if (MUTE.has(event.code)) { if (!event.repeat) actions |= ACTION_MUTE; }
    else if (SLOT_KEYS.has(event.code)) { slot = Number(event.code.slice(-1)) - 1; }
    else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  window.addEventListener('blur', () => { left = false; right = false; });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    clicks.push(toField(event.clientX - rect.left, event.clientY - rect.top));
  });
  return {
    direction() { return (right ? 1 : 0) - (left ? 1 : 0); },
    takeActions() { const t = actions; actions = 0; return t; },
    takeClicks() { const t = clicks; clicks = []; return t; },
    takeSlot() { const t = slot; slot = -1; return t; },
  };
}
