// Every tuning number and colour in one place. The playfield is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule depends on screen size.
export const FIELD = { width: 1280, height: 720, groundY: 620, floorY: 640 };
export const STEP = 1 / 60;
export const WALK_SPEED = 250;
export const PALETTE = {
  backdrop: '#1a1230',
  skyTop: '#2b1e4a', skyMid: '#7a3b6e', skyLow: '#ff9a5c',
  sun: '#ffd9a0', sunCore: '#fff3d6',
  roof: '#5b2d2a', roofEdge: '#7a4038',
  wall: '#8a5a33', wallDark: '#6e4525', plank: '#a06b3d',
  floor: '#c89a5e', floorDark: '#a87c46',
  mat: '#b8452f', matEdge: '#e8b64c',
  lanternMetal: '#3d2f1e', lanternGlass: '#ffd27a', lanternGlow: '#ffca5c',
  cupboard: '#7a4a26', cupboardDoor: '#96602f', cupboardTrim: '#e8b64c',
  windowNight: '#1d2b52', windowFrame: '#5b3a22',
  leaf: '#2f6b3a', leafDark: '#1e4a28',
  miraScarf: '#2a9d8f', miraScarfDark: '#1f7a70', miraDress: '#e76f51',
  miraSkin: '#f2c9a0', miraHair: '#3a2417',
  text: '#fff6e6', muted: '#ffd9a0', panel: '#241a33', panelEdge: '#e8b64c',
  slot: '#2e2140', slotEdge: '#8a6bb8', slotSelected: '#ffd27a',
  hotspot: '#ffd27a', firefly: '#d8ff7a',
};
export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'lantern-kampung-senja.best';
export const HOTSPOTS = [
  { id: 'lantern', name: 'Brass Lantern', x: 150, y: 330, w: 150, h: 210, standX: 300 },
  { id: 'cupboard', name: 'Carved Cupboard', x: 1010, y: 250, w: 190, h: 330, standX: 990 },
  { id: 'window', name: 'Firefly Window', x: 560, y: 170, w: 180, h: 190, standX: 650 },
];
export const DIALOGUE = {
  intro: 'Mira: "Dusk falls on Kampung Senja, and our warung lantern has gone dark."',
  lanternDark: 'Mira: "The lantern is dark. It needs lamp oil first."',
  lanternOil: 'Mira: "Oil is in. Now I need a spark — the fireflies by the window."',
  lanternLit: 'Mira: "It burns! The warung glows again!"',
  cupboardLocked: 'Mira: "Locked. The brass key should fit this old lock."',
  cupboardOpen: 'Mira: "The key turns! Inside: a flask of lamp oil."',
  cupboardDone: 'Mira: "The cupboard is open. The oil flask is already in my bag."',
  windowEmpty: 'Mira: "Fireflies! If I catch their light in my jar, it will spark the lantern."',
  windowDone: 'Mira: "The jar glows with firefly light. Now, to the lantern!"',
  walk: 'Mira: "Click a glowing spot to look closer. Click the floor to walk there."',
  win: 'Mira: "The warung glows again. Kampung Senja is safe tonight."',
};
