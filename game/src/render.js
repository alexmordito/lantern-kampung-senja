// Drawing only: the world's state and the current view in, pixels out.
// A painted dusk scene, drawn with canvas gradients and paths: sky, sun,
// rooftops, the warung, the lantern, cupboard, window, Mira, speech and
// the bag strip. The 1280x720 stage is scaled to fit the window.
import { COLORS, SPOTS, STAGE, TYPE_SERIF, TYPE_SANS } from './config.js';

export const VIEW_TITLE = 'title';
export const VIEW_PLAY = 'play';
export const VIEW_PAUSED = 'paused';
export const VIEW_OVER = 'over';

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function disc(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }

/**
 * Build a painter for a canvas. It owns the 2d context and the fit of
 * the 1280x720 stage onto the window, and exposes two verbs: draw the
 * state in a given view, and translate a client point back to stage
 * coordinates. Nothing here keeps game state; the world owns that.
 */
export function createPainter(canvas) {
  const ctx = canvas.getContext('2d');
  const fit = { scale: 1, x: 0, y: 0 };

  function fitCanvas() {
    const ratio = window.devicePixelRatio || 1;
    const w = Math.round(window.innerWidth * ratio);
    const h = Math.round(window.innerHeight * ratio);
    canvas.width = w;
    canvas.height = h;
    fit.scale = Math.min(w / STAGE.width, h / STAGE.height);
    fit.x = (w - STAGE.width * fit.scale) / 2;
    fit.y = (h - STAGE.height * fit.scale) / 2;
  }

  function label(value, x, y, size, color, align, font) {
    ctx.font = `${size}px ${font || TYPE_SANS}`;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  function paintSky() {
    const g = ctx.createLinearGradient(0, 0, 0, 420);
    g.addColorStop(0, COLORS.sky.top);
    g.addColorStop(0.55, COLORS.sky.mid);
    g.addColorStop(1, COLORS.sky.low);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, STAGE.width, 430);
    // Low sun and clouds.
    ctx.fillStyle = COLORS.sun.core;
    disc(ctx, 1010, 330, 46, 46);
    ctx.fillStyle = COLORS.sun.halo;
    disc(ctx, 1010, 330, 62, 62);
    ctx.fillStyle = 'rgba(255,214,160,0.25)';
    disc(ctx, 300, 120, 130, 22);
    disc(ctx, 380, 140, 100, 18);
    disc(ctx, 760, 90, 150, 20);
    // Distant rooftops and palms.
    ctx.fillStyle = '#3a2340';
    for (let i = 0; i < 6; i += 1) {
      const x = i * 230 + 20;
      ctx.beginPath();
      ctx.moveTo(x, 420);
      ctx.lineTo(x + 90, 350);
      ctx.lineTo(x + 180, 420);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(x + 30, 420, 120, 30);
    }
    ctx.strokeStyle = '#2c1a30';
    ctx.lineWidth = 6;
    for (const [px, py] of [[90, 430], [1210, 430]]) {
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px - 10, py - 70, px + 30, py - 95);
      ctx.stroke();
      ctx.fillStyle = '#2c1a30';
      for (let a = 0; a < 5; a += 1) {
        ctx.beginPath();
        ctx.moveTo(px + 30, py - 95);
        ctx.quadraticCurveTo(px + 30 + Math.cos(a * 1.3) * 55, py - 95 + Math.sin(a * 1.3) * 18 - 12, px + 30 + Math.cos(a * 1.3) * 70, py - 95 + Math.sin(a * 1.3) * 26);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function paintWarung() {
    // Wooden wall and floor.
    ctx.fillStyle = COLORS.wall.fill;
    ctx.fillRect(0, 400, STAGE.width, 220);
    ctx.fillStyle = COLORS.wall.dark;
    for (let x = 0; x < STAGE.width; x += 64) ctx.fillRect(x, 400, 3, 220);
    ctx.fillStyle = COLORS.floor.top;
    ctx.fillRect(0, STAGE.groundY, STAGE.width, 20);
    ctx.fillStyle = COLORS.floor.dark;
    ctx.fillRect(0, STAGE.groundY + 16, STAGE.width, 4);
    // Woven mat.
    ctx.fillStyle = COLORS.mat.fill;
    rrect(ctx, 420, 600, 440, 34, 8);
    ctx.fill();
    ctx.strokeStyle = COLORS.mat.edge;
    ctx.lineWidth = 2;
    ctx.strokeRect(430, 606, 420, 22);
    // Thatched roof edge.
    ctx.fillStyle = COLORS.roof.fill;
    ctx.beginPath();
    ctx.moveTo(0, 400);
    ctx.lineTo(0, 340);
    ctx.lineTo(640, 300);
    ctx.lineTo(1280, 340);
    ctx.lineTo(1280, 400);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.roof.edge;
    ctx.fillRect(0, 392, STAGE.width, 10);
    // String lights.
    for (let i = 0; i < 9; i += 1) {
      const x = 90 + i * 140;
      const y = 372 + Math.sin(i * 0.9) * 10;
      ctx.fillStyle = i % 2 ? '#ffd27a' : '#ff8fa3';
      disc(ctx, x, y, 7, 7);
      ctx.fillStyle = 'rgba(255,210,122,0.25)';
      disc(ctx, x, y, 14, 14);
    }
  }

  function paintGlass(state) {
    const spot = SPOTS[2];
    ctx.fillStyle = COLORS.glass.frame;
    rrect(ctx, spot.x - 12, spot.y - 12, spot.w + 24, spot.h + 24, 10);
    ctx.fill();
    ctx.fillStyle = COLORS.glass.night;
    rrect(ctx, spot.x, spot.y, spot.w, spot.h, 6);
    ctx.fill();
    // Moon and fireflies outside.
    ctx.fillStyle = '#f4ead0';
    disc(ctx, spot.x + 140, spot.y + 40, 20, 20);
    ctx.fillStyle = '#c9b98a';
    disc(ctx, spot.x + 132, spot.y + 34, 5, 5);
    disc(ctx, spot.x + 148, spot.y + 48, 4, 4);
    for (const fly of state.flies) {
      const glow = 0.45 + 0.55 * Math.abs(Math.sin(fly.twinkle * 2));
      ctx.fillStyle = `rgba(216,255,122,${0.25 * glow})`;
      disc(ctx, fly.x, fly.y, fly.size + 5, fly.size + 5);
      ctx.fillStyle = `rgba(216,255,122,${glow})`;
      disc(ctx, fly.x, fly.y, fly.size, fly.size);
    }
    ctx.strokeStyle = COLORS.glass.frame;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(spot.x + spot.w / 2, spot.y);
    ctx.lineTo(spot.x + spot.w / 2, spot.y + spot.h);
    ctx.moveTo(spot.x, spot.y + spot.h / 2);
    ctx.lineTo(spot.x + spot.w, spot.y + spot.h / 2);
    ctx.stroke();
  }

  function paintChest(state) {
    const spot = SPOTS[1];
    ctx.fillStyle = COLORS.chest.wood;
    rrect(ctx, spot.x, spot.y, spot.w, spot.h, 8);
    ctx.fill();
    ctx.fillStyle = COLORS.chest.door;
    rrect(ctx, spot.x + 14, spot.y + 14, spot.w - 28, spot.h - 28, 6);
    ctx.fill();
    ctx.strokeStyle = COLORS.chest.trim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(spot.x + spot.w / 2, spot.y + 14);
    ctx.lineTo(spot.x + spot.w / 2, spot.y + spot.h - 14);
    ctx.stroke();
    // Carved circles.
    ctx.fillStyle = COLORS.chest.trim;
    disc(ctx, spot.x + 48, spot.y + 70, 10, 10);
    disc(ctx, spot.x + spot.w - 48, spot.y + 70, 10, 10);
    if (state.chestOpen) {
      ctx.fillStyle = '#2a1a10';
      rrect(ctx, spot.x + 24, spot.y + 120, spot.w - 48, 130, 6);
      ctx.fill();
      ctx.fillStyle = COLORS.lamp.glass;
      disc(ctx, spot.x + spot.w / 2, spot.y + 185, 26, 34);
      label('oil', spot.x + spot.w / 2, spot.y + 240, 16, COLORS.ui.dim, 'center');
    } else {
      ctx.fillStyle = '#e8b64c';
      disc(ctx, spot.x + spot.w / 2 - 8, spot.y + spot.h / 2, 6, 6);
      disc(ctx, spot.x + spot.w / 2 + 8, spot.y + spot.h / 2, 6, 6);
    }
    // Small potted plant on top.
    ctx.fillStyle = '#b8452f';
    rrect(ctx, spot.x + 70, spot.y - 34, 50, 34, 6);
    ctx.fill();
    ctx.fillStyle = COLORS.leaf.fill;
    disc(ctx, spot.x + 80, spot.y - 52, 16, 26);
    disc(ctx, spot.x + 110, spot.y - 56, 14, 30);
    disc(ctx, spot.x + 95, spot.y - 62, 12, 24);
  }

  function paintLamp(state) {
    const spot = SPOTS[0];
    // Wooden table.
    ctx.fillStyle = '#6e4525';
    ctx.fillRect(spot.x - 30, 520, 210, 16);
    ctx.fillRect(spot.x - 14, 536, 14, 84);
    ctx.fillRect(spot.x + 160, 536, 14, 84);
    ctx.fillStyle = '#96602f';
    ctx.fillRect(spot.x - 30, 520, 210, 5);
    const cx = spot.x + 75;
    const cy = spot.y + 110;
    const lit = state.lampLit;
    if (lit) {
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 190);
      g.addColorStop(0, 'rgba(255,202,92,0.55)');
      g.addColorStop(1, 'rgba(255,202,92,0)');
      ctx.fillStyle = g;
      disc(ctx, cx, cy, 190, 190);
    }
    // Brass lantern body.
    ctx.fillStyle = COLORS.lamp.metal;
    rrect(ctx, cx - 34, cy - 52, 68, 110, 10);
    ctx.fill();
    ctx.fillStyle = lit ? '#ffe9a8' : '#5a4a33';
    rrect(ctx, cx - 24, cy - 38, 48, 82, 8);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = '#fff3c4';
      disc(ctx, cx, cy + 4, 12, 22);
    }
    ctx.fillStyle = COLORS.lamp.metal;
    ctx.fillRect(cx - 6, cy - 66, 12, 16);
    disc(ctx, cx, cy - 68, 14, 6);
    ctx.fillRect(cx - 40, cy + 56, 80, 8);
    ctx.strokeStyle = COLORS.lamp.metal;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy - 66, 18, Math.PI, 0);
    ctx.stroke();
  }

  function paintHero(state) {
    const hero = state.hero;
    const bob = hero.moving ? Math.sin(hero.stride) * 3 : Math.sin(state.time * 2) * 1.2;
    const x = hero.x;
    const y = hero.y + bob * 0.4;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    disc(ctx, x, STAGE.groundY + 6, 42, 8);
    // Dress.
    ctx.fillStyle = COLORS.mira.dress;
    ctx.beginPath();
    ctx.moveTo(x - 26, y);
    ctx.lineTo(x - 18, y - 62);
    ctx.lineTo(x + 18, y - 62);
    ctx.lineTo(x + 26, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c85a3f';
    ctx.fillRect(x - 20, y - 34, 40, 5);
    // Arms.
    ctx.strokeStyle = COLORS.mira.dress;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    const swing = hero.moving ? Math.sin(hero.stride) * 10 : 0;
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 56);
    ctx.lineTo(x - 26, y - 30 + swing);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 14, y - 56);
    ctx.lineTo(x + 26, y - 30 - swing);
    ctx.stroke();
    // Head and teal headscarf.
    ctx.fillStyle = COLORS.mira.skin;
    disc(ctx, x, y - 78, 15, 17);
    ctx.fillStyle = COLORS.mira.scarf;
    ctx.beginPath();
    ctx.arc(x, y - 82, 21, Math.PI * 0.95, Math.PI * 2.05);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 82);
    ctx.quadraticCurveTo(x - 26, y - 58, x - 12, y - 52);
    ctx.lineTo(x - 6, y - 66);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 20, y - 82);
    ctx.quadraticCurveTo(x + 26, y - 58, x + 12, y - 52);
    ctx.lineTo(x + 6, y - 66);
    ctx.closePath();
    ctx.fill();
    // Face.
    ctx.fillStyle = '#2a1a12';
    disc(ctx, x - 6 + hero.dir * 2, y - 78, 1.8, 2.6);
    disc(ctx, x + 6 + hero.dir * 2, y - 78, 1.8, 2.6);
    ctx.strokeStyle = '#b85a4a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + hero.dir * 2, y - 70, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Feet.
    ctx.fillStyle = '#5b3a22';
    const step = hero.moving ? Math.sin(hero.stride) * 8 : 0;
    disc(ctx, x - 10 + step, y - 2, 9, 4);
    disc(ctx, x + 10 - step, y - 2, 9, 4);
  }

  function paintSpots(state) {
    const t = state.time;
    for (const spot of SPOTS) {
      const hovered = state.hovered && state.hovered.key === spot.key;
      const pulse = 0.55 + 0.45 * Math.sin(t * 3 + spot.x);
      ctx.strokeStyle = hovered ? '#ffffff' : COLORS.ui.hot;
      ctx.globalAlpha = hovered ? 1 : 0.45 + 0.4 * pulse;
      ctx.lineWidth = hovered ? 4 : 3;
      ctx.setLineDash([10, 8]);
      rrect(ctx, spot.x - 8, spot.y - 8, spot.w + 16, spot.h + 16, 14);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      // Label tag.
      const tag = spot.label;
      ctx.font = `600 15px ${TYPE_SANS}`;
      const w = ctx.measureText(tag).width + 22;
      ctx.fillStyle = 'rgba(36,26,51,0.92)';
      rrect(ctx, spot.x + spot.w / 2 - w / 2, spot.y - 34, w, 26, 13);
      ctx.fill();
      ctx.strokeStyle = COLORS.ui.hot;
      ctx.lineWidth = 1.5;
      rrect(ctx, spot.x + spot.w / 2 - w / 2, spot.y - 34, w, 26, 13);
      ctx.stroke();
      label(tag, spot.x + spot.w / 2, spot.y - 16, 15, COLORS.ui.text, 'center');
    }
  }

  function paintSpeech(state) {
    // Sits low, just above the bag strip, so Mira (head near 542, feet
    // at 620) stays visible above it: the screenshots must show her, and
    // a box any higher would cover her head and torso.
    ctx.fillStyle = 'rgba(36,26,51,0.94)';
    rrect(ctx, 24, 560, 1232, 76, 12);
    ctx.fill();
    ctx.strokeStyle = COLORS.ui.edge;
    ctx.lineWidth = 2;
    rrect(ctx, 24, 560, 1232, 76, 12);
    ctx.stroke();
    ctx.fillStyle = COLORS.mira.scarf;
    disc(ctx, 62, 598, 20, 20);
    label('M', 62, 605, 20, '#ffffff', 'center');
    label(state.line, 96, 598, 20, COLORS.ui.text, 'left', TYPE_SERIF);
    label(state.goal, 96, 624, 15, COLORS.ui.dim, 'left');
  }

  function paintBag(state) {
    ctx.fillStyle = '#241a33';
    ctx.fillRect(0, 640, STAGE.width, 80);
    ctx.fillStyle = '#3a2a52';
    ctx.fillRect(0, 640, STAGE.width, 3);
    label('Inventory', 24, 668, 15, COLORS.ui.dim, 'left');
    // Kept short on purpose: the hint must end before the "Lantern n/3"
    // label at x=1090, or the two texts print over each other.
    label('Click a glowing spot  ·  Click the floor to walk  ·  P pause  ·  M sound', 560, 668, 14, COLORS.ui.dim, 'left');
    state.bag.forEach((item, i) => {
      const x = 24 + i * 92;
      const y = 648;
      const chosen = state.chosen === i;
      ctx.fillStyle = COLORS.ui.slot;
      rrect(ctx, x, y, 80, 64, 10);
      ctx.fill();
      ctx.strokeStyle = chosen ? COLORS.ui.slotHot : COLORS.ui.slotEdge;
      ctx.lineWidth = chosen ? 3 : 2;
      rrect(ctx, x, y, 80, 64, 10);
      ctx.stroke();
      paintItem(item.key, x + 40, y + 26);
      label(item.label, x + 40, y + 56, 12, chosen ? COLORS.ui.slotHot : COLORS.ui.text, 'center');
    });
    // Progress stars.
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < state.steps ? COLORS.lamp.glow : '#4a3a63';
      disc(ctx, 1180 + i * 30, 680, 11, 11);
      label('★', 1180 + i * 30, 685, 16, i < state.steps ? '#7a4a00' : '#241a33', 'center');
    }
    label(`Lantern ${state.steps}/3`, 1090, 668, 14, COLORS.ui.dim, 'left');
  }

  function paintItem(key, cx, cy) {
    if (key === 'key') {
      ctx.strokeStyle = '#e8b64c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx - 10, cy, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 1, cy);
      ctx.lineTo(cx + 18, cy);
      ctx.moveTo(cx + 12, cy);
      ctx.lineTo(cx + 12, cy + 7);
      ctx.moveTo(cx + 18, cy);
      ctx.lineTo(cx + 18, cy + 7);
      ctx.stroke();
    } else if (key === 'oil') {
      ctx.fillStyle = '#8a5a33';
      rrect(ctx, cx - 12, cy - 14, 24, 28, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd27a';
      disc(ctx, cx, cy + 2, 7, 9);
      ctx.fillStyle = '#3d2f1e';
      ctx.fillRect(cx - 4, cy - 20, 8, 8);
    } else if (key === 'jar') {
      ctx.strokeStyle = '#cfe8ff';
      ctx.lineWidth = 3;
      rrect(ctx, cx - 13, cy - 15, 26, 30, 8);
      ctx.stroke();
      ctx.fillStyle = 'rgba(207,232,255,0.25)';
      rrect(ctx, cx - 13, cy - 15, 26, 30, 8);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#cfe8ff';
      ctx.lineWidth = 3;
      rrect(ctx, cx - 13, cy - 15, 26, 30, 8);
      ctx.stroke();
      ctx.fillStyle = '#d8ff7a';
      disc(ctx, cx - 4, cy - 4, 4, 4);
      disc(ctx, cx + 5, cy + 5, 3, 3);
      disc(ctx, cx + 3, cy - 8, 3, 3);
      ctx.fillStyle = 'rgba(216,255,122,0.3)';
      disc(ctx, cx, cy, 18, 18);
    }
  }

  function paintPanel(heading, body, hint, best) {
    ctx.fillStyle = 'rgba(20,12,34,0.72)';
    ctx.fillRect(0, 0, STAGE.width, STAGE.height);
    ctx.fillStyle = COLORS.ui.panel;
    rrect(ctx, 340, 170, 600, 300, 16);
    ctx.fill();
    ctx.strokeStyle = COLORS.ui.edge;
    ctx.lineWidth = 3;
    rrect(ctx, 340, 170, 600, 300, 16);
    ctx.stroke();
    label(heading, 640, 250, 46, COLORS.ui.text, 'center', TYPE_SERIF);
    for (let i = 0; i < body.length; i += 1) {
      label(body[i], 640, 310 + i * 34, 21, COLORS.ui.dim, 'center', TYPE_SERIF);
    }
    if (best !== undefined) label(`Best: ${best}`, 640, 310 + body.length * 34, 18, COLORS.ui.dim, 'center');
    label(hint, 640, 430, 22, COLORS.lamp.glow, 'center');
  }

  function paint(state, view, best) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = COLORS.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(fit.scale, 0, 0, fit.scale, fit.x, fit.y);
    paintSky();
    paintWarung();
    paintGlass(state);
    paintChest(state);
    paintLamp(state);
    // Sparks behind Mira.
    for (const spark of state.sparks) {
      ctx.globalAlpha = Math.max(0, 1 - spark.age / spark.span);
      ctx.fillStyle = COLORS.lamp.glow;
      disc(ctx, spark.x, spark.y, spark.size, spark.size);
    }
    ctx.globalAlpha = 1;
    paintHero(state);
    if (view === VIEW_PLAY || view === VIEW_TITLE) paintSpots(state);
    paintSpeech(state);
    paintBag(state);
    label('Lantern of Kampung Senja', 24, 36, 26, COLORS.ui.text, 'left', TYPE_SERIF);
    label('a point and click tale', 24, 60, 15, COLORS.ui.dim, 'left');
    if (view === VIEW_TITLE) {
      paintPanel('Lantern of Kampung Senja', ['Dusk falls, and the warung lantern has gone dark.', 'Help Mira find oil and a spark to relight it.'], 'Click anywhere, or press Space, to begin', best);
    } else if (view === VIEW_PAUSED) {
      paintPanel('Paused', ['The fireflies will wait for you.'], 'Press P to resume');
    } else if (view === VIEW_OVER) {
      paintPanel('The Warung Glows Again', ['Mira relit the lantern. Kampung Senja is safe tonight.', 'Thank you for playing.'], 'Press Space or click to play again', best);
    }
  }

  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  return {
    draw: paint,
    toField(clientX, clientY) {
      return { x: (clientX - fit.x) / fit.scale, y: (clientY - fit.y) / fit.scale };
    },
  };
}
