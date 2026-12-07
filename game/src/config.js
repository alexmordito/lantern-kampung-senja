// Lantern of Kampung Senja — every number the game tunes lives here.
//
// The scene is a fixed 1280 by 720 stage. The painter scales that stage
// onto whatever window the game runs in, so no rule below ever depends
// on the size of the screen it happens to be drawn on.
export const STAGE = { width: 1280, height: 720, groundY: 620, floorY: 640 };

// One fixed step of the simulation, and how fast Mira walks across the
// floor in stage units per second.
export const TICK = 1 / 60;
export const WALK = 250;

// Colours, grouped by what they paint: the dusk sky, the warung, the
// three things Mira can touch, Mira herself, and the interface.
export const COLORS = {
  backdrop: '#1a1230',
  sky: { top: '#2b1e4a', mid: '#7a3b6e', low: '#ff9a5c' },
  sun: { halo: '#ffd9a0', core: '#fff3d6' },
  roof: { fill: '#5b2d2a', edge: '#7a4038' },
  wall: { fill: '#8a5a33', dark: '#6e4525', plank: '#a06b3d' },
  floor: { top: '#c89a5e', dark: '#a87c46' },
  mat: { fill: '#b8452f', edge: '#e8b64c' },
  lamp: { metal: '#3d2f1e', glass: '#ffd27a', glow: '#ffca5c' },
  chest: { wood: '#7a4a26', door: '#96602f', trim: '#e8b64c' },
  glass: { night: '#1d2b52', frame: '#5b3a22' },
  leaf: { fill: '#2f6b3a', dark: '#1e4a28' },
  mira: {
    scarf: '#2a9d8f', scarfDark: '#1f7a70', dress: '#e76f51',
    skin: '#f2c9a0', hair: '#3a2417',
  },
  ui: {
    text: '#fff6e6', dim: '#ffd9a0', panel: '#241a33', edge: '#e8b64c',
    slot: '#2e2140', slotEdge: '#8a6bb8', slotHot: '#ffd27a',
    hot: '#ffd27a', fly: '#d8ff7a',
  },
};

export const TYPE_SERIF = 'Georgia, "Times New Roman", serif';
export const TYPE_SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// Where the best run is remembered between visits.
export const BEST_KEY = ['lantern-kampung-senja', 'best'].join('.');

// The three glowing spots. `stand` is where Mira stops to use one.
export const SPOTS = [
  { key: 'lamp', label: 'Brass Lantern', x: 150, y: 330, w: 150, h: 210, stand: 300 },
  { key: 'chest', label: 'Carved Cupboard', x: 1010, y: 250, w: 190, h: 330, stand: 990 },
  { key: 'glass', label: 'Firefly Window', x: 560, y: 170, w: 180, h: 190, stand: 650 },
];

// Everything Mira says, keyed by the moment she says it.
export const LINES = {
  opening: 'Mira: "Dusk falls on Kampung Senja, and our warung lantern has gone dark."',
  lampDark: 'Mira: "The lantern is dark. It needs lamp oil first."',
  lampNeedsSpark: 'Mira: "Oil is in. Now I need a spark — the fireflies by the window."',
  lampLit: 'Mira: "It burns! The warung glows again!"',
  chestShut: 'Mira: "Locked. The brass key should fit this old lock."',
  chestOpened: 'Mira: "The key turns! Inside: a flask of lamp oil."',
  chestDone: 'Mira: "The cupboard is open. The oil flask is already in my bag."',
  glassEmpty: 'Mira: "Fireflies! If I catch their light in my jar, it will spark the lantern."',
  glassDone: 'Mira: "The jar glows with firefly light. Now, to the lantern!"',
  hint: 'Mira: "Click a glowing spot to look closer. Click the floor to walk there."',
  won: 'Mira: "The warung glows again. Kampung Senja is safe tonight."',
};
