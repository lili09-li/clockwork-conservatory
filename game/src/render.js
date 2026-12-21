// Scene rendering for The Clockwork Conservatory.
// One room in a single frame: dusk glasshouse, plant benches and the
// watering chalkboard on the left, the brass clock tower centre-back
// with its dial safe, a vine gate, the fountain, and the locked glass
// door far right. Objective strip on top, inventory bar at the bottom.
// Everything is drawn with canvas paths and gradients — no image files.

import { clockLabel, ITEMS } from './puzzles.js';

export const W = 1280;
export const H = 800;
export const ROOM_TOP = 56;
export const ROOM_BOTTOM = 692;

// Clickable regions, shared with the input layer.
export const HOTSPOTS = [
  { id: 'chalkboard', label: 'Watering chalkboard', x: 66, y: 138, w: 272, h: 196 },
  { id: 'drawer', label: 'Bench drawer', x: 78, y: 548, w: 168, h: 62 },
  { id: 'bench', label: 'Plant bench', x: 40, y: 452, w: 348, h: 96 },
  { id: 'clock', label: 'Clock face', x: 548, y: 128, w: 184, h: 184 },
  { id: 'socket', label: 'Crank socket', x: 606, y: 452, w: 68, h: 68 },
  { id: 'safe', label: 'Dial safe', x: 566, y: 528, w: 148, h: 116 },
  { id: 'weightHour', label: 'Hour weight (+1 hour)', x: 500, y: 500, w: 52, h: 92 },
  { id: 'weightMinute', label: 'Minute weight (+10 minutes)', x: 728, y: 500, w: 52, h: 92 },
  { id: 'vines', label: 'Vine gate', x: 792, y: 286, w: 104, h: 356 },
  { id: 'fountain', label: 'Fountain', x: 906, y: 420, w: 178, h: 222 },
  { id: 'keypad', label: 'Door keypad', x: 1096, y: 372, w: 44, h: 84 },
  { id: 'door', label: 'Glass door', x: 1148, y: 196, w: 104, h: 448 },
];

const INK = '#f3e9d2';
const BRASS = '#c9973f';
const BRASS_LIGHT = '#e8c476';
const TEAL_DARK = '#0d2b2e';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// --- Background: dusk sky, moon, glass arches -------------------------------

function drawSkyAndGlass(ctx, time) {
  const sky = ctx.createLinearGradient(0, ROOM_TOP, 0, ROOM_BOTTOM);
  sky.addColorStop(0, '#1b2a52');
  sky.addColorStop(0.45, '#37507a');
  sky.addColorStop(0.78, '#b06a4a');
  sky.addColorStop(1, '#e09a5c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, ROOM_TOP, W, ROOM_BOTTOM - ROOM_TOP);

  // Stars fading in at the top.
  const rand = seeded(1234);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 130; i += 1) {
    const x = rand() * W;
    const y = ROOM_TOP + rand() * 300;
    ctx.globalAlpha = (0.25 + rand() * 0.7) * (1 - (y - ROOM_TOP) / 340)
      * (0.7 + 0.3 * Math.sin(time * 0.002 + i));
    ctx.fillRect(x, y, 1.8, 1.8);
  }
  ctx.globalAlpha = 1;

  // Moonrise, upper right, with halo.
  const mx = 1052; const my = 148;
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 150);
  halo.addColorStop(0, 'rgba(255,244,200,0.55)');
  halo.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 160, my - 160, 320, 320);
  ctx.fillStyle = '#fdf3cf';
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(214,192,140,0.5)';
  [[-10, -6, 7], [12, 8, 5], [4, -16, 4], [-16, 12, 4]].forEach(([dx, dy, r]) => {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2); ctx.fill();
  });

  // Distant tree line silhouette.
  ctx.fillStyle = 'rgba(16,38,44,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  const treeRand = seeded(77);
  for (let x = 0; x <= W; x += 46) {
    ctx.lineTo(x + 23, 470 + treeRand() * 70);
    ctx.lineTo(x + 46, 545 + treeRand() * 25);
  }
  ctx.lineTo(W, ROOM_BOTTOM); ctx.lineTo(0, ROOM_BOTTOM); ctx.closePath(); ctx.fill();

  // Glasshouse arches: mullions and a vaulted roof line.
  ctx.strokeStyle = 'rgba(13,43,46,0.9)';
  ctx.lineWidth = 7;
  for (let i = 0; i <= 8; i += 1) {
    const x = i * (W / 8);
    ctx.beginPath();
    ctx.moveTo(x, ROOM_BOTTOM);
    ctx.quadraticCurveTo(x, 190, W / 2 + (x - W / 2) * 0.42, ROOM_TOP + 6);
    ctx.stroke();
  }
  ctx.lineWidth = 5;
  [150, 268, 392, 516].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(0, y + 46);
    ctx.quadraticCurveTo(W / 2, y - 66, W, y + 46);
    ctx.stroke();
  });
  // Glass sheen.
  const sheen = ctx.createLinearGradient(0, ROOM_TOP, W, ROOM_BOTTOM);
  sheen.addColorStop(0, 'rgba(190,225,255,0.10)');
  sheen.addColorStop(0.5, 'rgba(190,225,255,0.02)');
  sheen.addColorStop(1, 'rgba(255,210,160,0.08)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, ROOM_TOP, W, ROOM_BOTTOM - ROOM_TOP);
}

function drawFloor(ctx) {
  const floor = ctx.createLinearGradient(0, 636, 0, ROOM_BOTTOM);
  floor.addColorStop(0, '#274b4a');
  floor.addColorStop(1, '#12292c');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 636, W, ROOM_BOTTOM - 636);
  ctx.strokeStyle = 'rgba(232,196,118,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 16; i += 1) {
    const x = i * (W / 16);
    ctx.beginPath(); ctx.moveTo(x, 636); ctx.lineTo(x + (x - W / 2) * 0.24, ROOM_BOTTOM); ctx.stroke();
  }
  [648, 666, 684].forEach((y) => {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  });
  // Warm reflections under the lanterns.
  [[458, 664], [980, 664]].forEach(([x, y]) => {
    const g = ctx.createRadialGradient(x, y, 4, x, y, 130);
    g.addColorStop(0, 'rgba(255,190,100,0.20)');
    g.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 140, y - 30, 280, 60);
  });
}

function drawLantern(ctx, x, y, time, phase) {
  const sway = Math.sin(time * 0.0011 + phase) * 5;
  ctx.strokeStyle = 'rgba(20,30,30,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, ROOM_TOP); ctx.lineTo(x + sway, y - 26); ctx.stroke();
  const glow = ctx.createRadialGradient(x + sway, y, 4, x + sway, y, 120);
  glow.addColorStop(0, 'rgba(255,196,96,0.5)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x + sway - 120, y - 120, 240, 240);
  ctx.fillStyle = '#2a1f14';
  roundRect(ctx, x + sway - 17, y - 26, 34, 52, 7); ctx.fill();
  const flame = ctx.createRadialGradient(x + sway, y, 1, x + sway, y, 17);
  flame.addColorStop(0, '#fff6d8');
  flame.addColorStop(0.55, '#ffc45e');
  flame.addColorStop(1, 'rgba(255,140,40,0.15)');
  ctx.fillStyle = flame;
  roundRect(ctx, x + sway - 12, y - 20, 24, 40, 6); ctx.fill();
  ctx.fillStyle = BRASS;
  ctx.fillRect(x + sway - 19, y - 30, 38, 6);
  ctx.fillRect(x + sway - 19, y + 24, 38, 6);
}

// --- Left: chalkboard (the clue), bench, drawer ------------------------------

export function drawChalkboard(ctx, x, y, w, h, scale = 1) {
  ctx.fillStyle = '#5a3d22';
  roundRect(ctx, x - 8, y - 8, w + 16, h + 16, 8); ctx.fill();
  const board = ctx.createLinearGradient(x, y, x, y + h);
  board.addColorStop(0, '#23443c');
  board.addColorStop(1, '#17322c');
  ctx.fillStyle = board;
  roundRect(ctx, x, y, w, h, 5); ctx.fill();
  ctx.fillStyle = 'rgba(243,233,210,0.92)';
  ctx.textAlign = 'center';
  ctx.font = `bold ${Math.round(21 * scale)}px Georgia, serif`;
  ctx.fillText('— WATERING —', x + w / 2, y + 34 * scale);
  ctx.font = `${Math.round(19 * scale)}px Georgia, serif`;
  ctx.textAlign = 'left';
  const rows = [
    ['Monstera', '3 pots'],
    ['Orchid', '1 pot'],
    ['Fern', '4 pots'],
  ];
  rows.forEach(([name, count], i) => {
    const ry = y + (74 + i * 38) * scale;
    ctx.fillText(name, x + 26 * scale, ry);
    // Chalk dots, one per pot: the code hides in plain sight.
    const n = Number(count[0]);
    for (let d = 0; d < n; d += 1) {
      ctx.beginPath();
      ctx.arc(x + w - (150 - d * 19) * scale, ry - 6 * scale, 5 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillText(count, x + w - 66 * scale, ry);
  });
  ctx.font = `italic ${Math.round(15.5 * scale)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(243,233,210,0.75)';
  ctx.fillText('dials turn as the pots stand, left to right', x + w / 2, y + h - 16 * scale);
  // Chalk smudges.
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.beginPath(); ctx.ellipse(x + w * 0.3, y + h * 0.55, w * 0.24, h * 0.16, 0.4, 0, Math.PI * 2); ctx.fill();
}

function drawPot(ctx, x, y, s, hue, leafCount, rand) {
  // Terracotta pot.
  ctx.fillStyle = '#a85a38';
  ctx.beginPath();
  ctx.moveTo(x - 17 * s, y); ctx.lineTo(x + 17 * s, y);
  ctx.lineTo(x + 12 * s, y + 30 * s); ctx.lineTo(x - 12 * s, y + 30 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c06a42';
  ctx.fillRect(x - 19 * s, y - 6 * s, 38 * s, 8 * s);
  // Leaves.
  for (let i = 0; i < leafCount; i += 1) {
    const ang = -Math.PI / 2 + (rand() - 0.5) * 1.9;
    const len = (34 + rand() * 42) * s;
    const tipX = x + Math.cos(ang) * len;
    const tipY = y - 4 * s + Math.sin(ang) * len;
    ctx.strokeStyle = `hsl(${hue}, 42%, 26%)`;
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(x, y - 2 * s);
    ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.6, tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = `hsl(${hue + rand() * 24 - 12}, 48%, ${30 + rand() * 16}%)`;
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(ang + 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 13 * s, 5.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBench(ctx, state) {
  const rand = seeded(31);
  // Bench top and legs.
  ctx.fillStyle = '#4c3421';
  ctx.fillRect(36, 512, 356, 16);
  ctx.fillStyle = '#3c2817';
  ctx.fillRect(48, 528, 14, 116);
  ctx.fillRect(364, 528, 14, 116);
  ctx.fillRect(36, 612, 356, 10);
  // Pots along the bench: monstera, orchid, ferns.
  drawPot(ctx, 96, 484, 1.15, 128, 9, rand);
  drawPot(ctx, 168, 492, 0.9, 300, 5, rand);
  drawPot(ctx, 238, 486, 1.05, 140, 11, rand);
  drawPot(ctx, 312, 490, 0.95, 118, 8, rand);
  // Orchid blooms.
  ctx.fillStyle = '#e58ac0';
  [[150, 428], [168, 414], [188, 430], [160, 446]].forEach(([x, y]) => {
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 6, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff0b8';
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e58ac0';
  });
  // Drawer front; slides open, shears glint inside until taken.
  const slide = state.drawerOpen ? 26 : 0;
  ctx.fillStyle = '#2e1d10';
  ctx.fillRect(74, 544, 176, 70);
  ctx.fillStyle = '#8a5f36';
  roundRect(ctx, 78 - slide * 0.2, 548 + slide * 0.35, 168, 62, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, 88 - slide * 0.2, 556 + slide * 0.35, 148, 46, 4); ctx.stroke();
  ctx.fillStyle = BRASS_LIGHT;
  ctx.beginPath(); ctx.arc(162 - slide * 0.2, 592 + slide * 0.35, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c476';
  roundRect(ctx, 122 - slide * 0.2, 556 + slide * 0.35, 80, 20, 4); ctx.fill();
  ctx.fillStyle = '#3a2c10';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DRAWER', 162 - slide * 0.2, 571 + slide * 0.35);
  if (state.drawerOpen && !state.inventory.includes('shears') && !state.vinesCut) {
    drawItemIcon(ctx, 'shears', 286, 580, 1.1);
    ctx.fillStyle = INK;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('shears!', 286, 624);
  }
  // Watering can beside the bench.
  ctx.fillStyle = '#7a8b8f';
  roundRect(ctx, 404, 596, 44, 40, 6); ctx.fill();
  ctx.strokeStyle = '#7a8b8f';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(404, 610); ctx.lineTo(378, 592); ctx.stroke();
  ctx.beginPath(); ctx.arc(426, 596, 16, Math.PI, 0); ctx.stroke();
}

// --- Centre: clock tower, gears, safe, weights --------------------------------

function drawGear(ctx, x, y, r, teeth, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  for (let i = 0; i < teeth; i += 1) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.14, -r * 1.18, r * 0.28, r * 0.34);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = TEAL_DARK;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = colour;
  for (let i = 0; i < 4; i += 1) {
    ctx.save();
    ctx.rotate((i / 4) * Math.PI * 2 + 0.4);
    ctx.fillRect(-r * 0.1, -r * 0.62, r * 0.2, r * 1.24);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawClockTower(ctx, state, time) {
  const cx = 640;
  // Tower body.
  const body = ctx.createLinearGradient(520, 0, 760, 0);
  body.addColorStop(0, '#17393c');
  body.addColorStop(0.5, '#21504f');
  body.addColorStop(1, '#123033');
  ctx.fillStyle = body;
  roundRect(ctx, 524, 116, 232, 532, 18); ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  roundRect(ctx, 524, 116, 232, 532, 18); ctx.stroke();
  // Roof finial.
  ctx.fillStyle = BRASS;
  ctx.beginPath();
  ctx.moveTo(cx - 44, 118); ctx.lineTo(cx, 74); ctx.lineTo(cx + 44, 118);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, 68, 8, 0, Math.PI * 2); ctx.fill();

  // Clock face.
  const cy = 220; const r = 86;
  const face = ctx.createRadialGradient(cx - 20, cy - 24, 10, cx, cy, r);
  face.addColorStop(0, '#fdf6dd');
  face.addColorStop(1, '#e6d3a3');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 9;
  ctx.strokeStyle = BRASS;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#33302a';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * (r - 24), cy + Math.sin(a) * (r - 24));
  });
  // Hands from puzzle state (plus a slow second hand for life).
  const hourAngle = ((state.clock.hour % 12) + state.clock.minute / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = state.clock.minute / 60 * Math.PI * 2 - Math.PI / 2;
  const secondAngle = (time / 1000 % 60) / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2a2620';
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourAngle) * 44, cy + Math.sin(hourAngle) * 44); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minuteAngle) * 66, cy + Math.sin(minuteAngle) * 66); ctx.stroke();
  ctx.strokeStyle = '#b0483a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(secondAngle) * 72, cy + Math.sin(secondAngle) * 72); ctx.stroke();
  ctx.fillStyle = BRASS;
  ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
  // Digital readout plaque under the face.
  ctx.fillStyle = '#10262a';
  roundRect(ctx, cx - 52, 322, 104, 34, 6); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2;
  roundRect(ctx, cx - 52, 322, 104, 34, 6); ctx.stroke();
  ctx.fillStyle = state.keypadAwake ? '#8ff0b3' : INK;
  ctx.font = 'bold 23px "Courier New", monospace';
  ctx.fillText(clockLabel(state), cx, 340);
  ctx.textBaseline = 'alphabetic';

  // Exposed gears, turning once the crank is fitted.
  const spin = state.crankFitted ? time * 0.00045 : 0.6;
  drawGear(ctx, 586, 404, 34, 12, spin, '#a87c33');
  drawGear(ctx, 652, 392, 25, 10, -spin * 1.4 + 0.3, '#c9973f');
  drawGear(ctx, 700, 428, 29, 11, spin * 1.15 + 0.8, '#8f6a2e');
  drawGear(ctx, 606, 448, 20, 9, -spin * 1.7, '#b98a3c');

  // Crank socket.
  ctx.fillStyle = '#0d2226';
  ctx.beginPath(); ctx.arc(cx, 486, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BRASS_LIGHT; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, 486, 27, 0, Math.PI * 2); ctx.stroke();
  if (state.crankFitted) {
    const a = time * 0.0016;
    ctx.strokeStyle = BRASS_LIGHT; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, 486);
    ctx.lineTo(cx + Math.cos(a) * 30, 486 + Math.sin(a) * 30); ctx.stroke();
    ctx.fillStyle = '#7a4a22';
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 36, 486 + Math.sin(a) * 36, 9, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#000';
    ctx.fillRect(cx - 9, 477, 18, 18);
  }

  drawSafe(ctx, state, 566, 528, 148, 116, 1);
  drawWeight(ctx, 526, time, 'HOUR');
  drawWeight(ctx, 754, time + 900, 'MIN');
}

export function drawSafe(ctx, state, x, y, w, h, scale) {
  const bodyGrad = ctx.createLinearGradient(x, y, x, y + h);
  bodyGrad.addColorStop(0, '#3d4a4c');
  bodyGrad.addColorStop(1, '#232f31');
  ctx.fillStyle = bodyGrad;
  roundRect(ctx, x, y, w, h, 10 * scale); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3 * scale;
  roundRect(ctx, x, y, w, h, 10 * scale); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `bold ${Math.round(14 * scale)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(state.safeOpen ? 'SAFE — OPEN' : 'DIAL SAFE', x + w / 2, y + 22 * scale);
  if (state.safeOpen) {
    ctx.fillStyle = '#0d1a1c';
    roundRect(ctx, x + 12 * scale, y + 30 * scale, w - 24 * scale, h - 42 * scale, 6 * scale); ctx.fill();
    drawItemIcon(ctx, 'key', x + w / 2 - 26 * scale, y + h / 2 + 12 * scale, scale);
    drawItemIcon(ctx, 'note', x + w / 2 + 30 * scale, y + h / 2 + 12 * scale, scale);
    return;
  }
  // Three brass dials with the current digits.
  state.dials.forEach((digit, i) => {
    const dx = x + w * (0.24 + i * 0.26);
    const dy = y + h * 0.58;
    const dr = 21 * scale;
    const dialGrad = ctx.createRadialGradient(dx - 6 * scale, dy - 7 * scale, 3, dx, dy, dr);
    dialGrad.addColorStop(0, '#f0d48a');
    dialGrad.addColorStop(1, '#9a722c');
    ctx.fillStyle = dialGrad;
    ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5f4718'; ctx.lineWidth = 2 * scale;
    ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.stroke();
    for (let t = 0; t < 10; t += 1) {
      const a = (t / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(dx + Math.cos(a) * dr * 0.82, dy + Math.sin(a) * dr * 0.82);
      ctx.lineTo(dx + Math.cos(a) * dr * 0.95, dy + Math.sin(a) * dr * 0.95);
      ctx.stroke();
    }
    ctx.fillStyle = '#2a2113';
    ctx.font = `bold ${Math.round(24 * scale)}px Georgia, serif`;
    ctx.textBaseline = 'middle';
    ctx.fillText(String(digit), dx, dy + 1);
    ctx.textBaseline = 'alphabetic';
    // Pointer notch at top.
    ctx.fillStyle = '#b0483a';
    ctx.beginPath();
    ctx.moveTo(dx - 5 * scale, dy - dr - 2 * scale);
    ctx.lineTo(dx + 5 * scale, dy - dr - 2 * scale);
    ctx.lineTo(dx, dy - dr + 6 * scale);
    ctx.closePath(); ctx.fill();
  });
}

function drawWeight(ctx, x, time, label) {
  const bob = Math.sin(time * 0.0016) * 7;
  ctx.strokeStyle = 'rgba(232,196,118,0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x, 356); ctx.lineTo(x, 512 + bob); ctx.stroke();
  const grad = ctx.createLinearGradient(x - 20, 0, x + 20, 0);
  grad.addColorStop(0, '#8f6a2e');
  grad.addColorStop(0.5, '#e8c476');
  grad.addColorStop(1, '#8f6a2e');
  ctx.fillStyle = grad;
  roundRect(ctx, x - 20, 512 + bob, 40, 74, 16); ctx.fill();
  ctx.strokeStyle = '#5f4718'; ctx.lineWidth = 2;
  roundRect(ctx, x - 20, 512 + bob, 40, 74, 16); ctx.stroke();
  ctx.fillStyle = '#3a2c10';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x, 556 + bob);
}

// --- Right: vine gate, fountain, door -----------------------------------------

function drawVineGate(ctx, state, time) {
  const x = 792; const w = 104;
  // Arch frame.
  ctx.strokeStyle = '#2c4a3a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + 6, 644);
  ctx.lineTo(x + 6, 360);
  ctx.quadraticCurveTo(x + w / 2, 268, x + w - 6, 360);
  ctx.lineTo(x + w - 6, 644);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,196,118,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 14, 644); ctx.lineTo(x + 14, 364);
  ctx.quadraticCurveTo(x + w / 2, 282, x + w - 14, 364);
  ctx.lineTo(x + w - 14, 644);
  ctx.stroke();
  if (state.vinesCut) {
    // Cut ribbons hanging from the arch.
    const rand = seeded(55);
    for (let i = 0; i < 9; i += 1) {
      const vx = x + 14 + rand() * (w - 28);
      const len = 60 + rand() * 130;
      ctx.strokeStyle = `hsl(${110 + rand() * 30}, 45%, 32%)`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(vx, 330 + rand() * 30);
      ctx.quadraticCurveTo(vx + Math.sin(time * 0.001 + i) * 8, 330 + len / 2, vx + 4, 330 + len);
      ctx.stroke();
      ctx.fillStyle = `hsl(${115 + rand() * 30}, 50%, 38%)`;
      ctx.beginPath(); ctx.ellipse(vx + 4, 336 + len, 10, 5, 0.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = INK;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('gate open', x + w / 2, 668);
    return;
  }
  // Dense woven vines with leaves and thorns.
  const rand = seeded(55);
  for (let i = 0; i < 26; i += 1) {
    const vx = x + 10 + rand() * (w - 20);
    ctx.strokeStyle = `hsl(${105 + rand() * 35}, 48%, ${24 + rand() * 14}%)`;
    ctx.lineWidth = 3.5 + rand() * 3;
    ctx.beginPath();
    ctx.moveTo(vx, 648);
    ctx.bezierCurveTo(vx + (rand() - 0.5) * 70, 520, vx + (rand() - 0.5) * 70, 420, x + 14 + rand() * (w - 28), 322 + rand() * 40);
    ctx.stroke();
  }
  for (let i = 0; i < 70; i += 1) {
    const lx = x + 8 + rand() * (w - 16);
    const ly = 320 + rand() * 320;
    ctx.fillStyle = `hsl(${110 + rand() * 40}, 52%, ${30 + rand() * 18}%)`;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rand() * Math.PI * 2);
    ctx.beginPath(); ctx.ellipse(0, 0, 11 + rand() * 8, 5 + rand() * 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // A few pale night blooms in the vines.
  ctx.fillStyle = '#f2d7e8';
  for (let i = 0; i < 8; i += 1) {
    const bx = x + 16 + rand() * (w - 32);
    const by = 350 + rand() * 260;
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(bx + Math.cos(a) * 5, by + Math.sin(a) * 5, 5.5, 3.6, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawFountain(ctx, state, time) {
  const cx = 995;
  // Basin.
  const stone = ctx.createLinearGradient(906, 0, 1084, 0);
  stone.addColorStop(0, '#54666a');
  stone.addColorStop(0.5, '#7d9296');
  stone.addColorStop(1, '#46575b');
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.moveTo(912, 560); ctx.lineTo(1078, 560);
  ctx.lineTo(1052, 632); ctx.lineTo(938, 632);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(962, 632, 66, 14);
  // Water surface with moon glints.
  const water = ctx.createRadialGradient(cx, 562, 8, cx, 562, 86);
  water.addColorStop(0, '#bfe4ff');
  water.addColorStop(0.6, '#5d97b8');
  water.addColorStop(1, '#35617e');
  ctx.fillStyle = water;
  ctx.beginPath(); ctx.ellipse(cx, 560, 84, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i += 1) {
    const rr = ((time * 0.03 + i * 26) % 78);
    ctx.globalAlpha = 0.6 - rr / 140;
    ctx.beginPath(); ctx.ellipse(cx, 560, rr, rr * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Central column and upper tier.
  ctx.fillStyle = stone;
  ctx.fillRect(cx - 11, 470, 22, 92);
  ctx.beginPath(); ctx.ellipse(cx, 474, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8fb8cc';
  ctx.beginPath(); ctx.ellipse(cx, 470, 46, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 6, 428, 12, 44);
  ctx.fillStyle = BRASS;
  ctx.beginPath(); ctx.arc(cx, 424, 11, 0, Math.PI * 2); ctx.fill();
  // Falling sheets from the tier.
  ctx.strokeStyle = 'rgba(168,216,255,0.5)';
  ctx.lineWidth = 2.4;
  [-46, -30, 30, 46].forEach((dx, i) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx, 478);
    ctx.quadraticCurveTo(cx + dx * 1.25, 520 + Math.sin(time * 0.01 + i) * 3, cx + dx * 1.35, 556);
    ctx.stroke();
  });
  // The brass crank glinting in the basin until taken.
  if (state.vinesCut && !state.crankTaken) {
    const pulse = 0.6 + 0.4 * Math.sin(time * 0.006);
    const glint = ctx.createRadialGradient(cx - 34, 552, 2, cx - 34, 552, 34);
    glint.addColorStop(0, `rgba(255,220,130,${0.75 * pulse})`);
    glint.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = glint;
    ctx.fillRect(cx - 72, 516, 76, 72);
    drawItemIcon(ctx, 'crank', cx - 34, 552, 1.15);
    ctx.fillStyle = INK;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('brass crank!', cx - 34, 596);
  }
  // Lily pads.
  ctx.fillStyle = '#3e7d4a';
  [[cx + 40, 556, 13], [cx + 62, 564, 9]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.36, 0, 0.3, Math.PI * 1.85); ctx.fill();
  });
}

function drawDoor(ctx, state, time) {
  const x = 1148; const y = 196; const w = 104; const h = 448;
  // Moonlit gravel beyond, revealed as the door opens.
  ctx.fillStyle = '#20344e';
  ctx.fillRect(x, y, w, h);
  const rand = seeded(9);
  ctx.fillStyle = 'rgba(200,214,235,0.5)';
  for (let i = 0; i < 40; i += 1) {
    ctx.fillRect(x + rand() * w, y + h - rand() * 90, 3, 2);
  }
  ctx.fillStyle = '#fdf3cf';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 74, 22, 0, Math.PI * 2); ctx.fill();

  const open = state.escaped ? 1 : 0;
  const swing = open * 0.82;
  // Door leaf, hinged on the right, foreshortened as it opens.
  const leafW = w * (1 - swing);
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, 'rgba(150,205,225,0.34)');
  grad.addColorStop(1, 'rgba(90,150,175,0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(x + (w - leafW), y, leafW, h);
  // Diagonal glass sheen and a centre mullion on the leaf.
  ctx.save();
  ctx.beginPath(); ctx.rect(x + (w - leafW), y, leafW, h); ctx.clip();
  ctx.fillStyle = 'rgba(220,240,255,0.13)';
  ctx.beginPath();
  ctx.moveTo(x + (w - leafW) + leafW * 0.15, y + h);
  ctx.lineTo(x + (w - leafW) + leafW * 0.55, y);
  ctx.lineTo(x + (w - leafW) + leafW * 0.8, y);
  ctx.lineTo(x + (w - leafW) + leafW * 0.4, y + h);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#1d3a3e';
  ctx.lineWidth = 7;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + (w - leafW) + leafW / 2, y);
  ctx.lineTo(x + (w - leafW) + leafW / 2, y + h);
  ctx.stroke();
  ctx.strokeRect(x + (w - leafW), y, leafW, h);
  ctx.lineWidth = 4;
  [y + h / 3, y + (2 * h) / 3].forEach((yy) => {
    ctx.beginPath(); ctx.moveTo(x + (w - leafW), yy); ctx.lineTo(x + w, yy); ctx.stroke();
  });
  // Handle and keyhole.
  const hx = x + (w - leafW) + 14;
  ctx.fillStyle = BRASS_LIGHT;
  ctx.beginPath(); ctx.arc(hx, y + 252, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(hx - 3, y + 252, 6, 34);
  ctx.fillStyle = '#20180c';
  ctx.beginPath(); ctx.arc(hx, y + 300, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(hx - 2.5, y + 300, 5, 11);
  // Bolt indicator lamp.
  ctx.fillStyle = state.boltReleased ? '#7df0a0' : '#e05a4a';
  const lampPulse = state.boltReleased ? 1 : 0.65 + 0.35 * Math.sin(time * 0.004);
  ctx.globalAlpha = lampPulse;
  ctx.beginPath(); ctx.arc(x + w / 2, y - 18, 7, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = INK;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.escaped ? 'OPEN' : state.boltReleased ? 'BOLT BACK' : 'LOCKED', x + w / 2, y - 32);

  drawKeypad(ctx, state, 1096, 372, 44, 84, 0.5);
}

export function drawKeypad(ctx, state, x, y, w, h, scale) {
  ctx.fillStyle = '#1c2b2e';
  roundRect(ctx, x, y, w, h, 7 * scale + 3); ctx.fill();
  ctx.strokeStyle = state.keypadAwake ? '#7df0a0' : '#43585c';
  ctx.lineWidth = 2.4;
  roundRect(ctx, x, y, w, h, 7 * scale + 3); ctx.stroke();
  // Display.
  ctx.fillStyle = state.keypadAwake ? '#0e2c1c' : '#10181a';
  roundRect(ctx, x + 6 * scale + 2, y + 7 * scale + 2, w - 12 * scale - 4, 20 * scale + 6, 4); ctx.fill();
  ctx.fillStyle = state.keypadAwake ? '#8ff0b3' : '#3d4f52';
  ctx.font = `bold ${Math.round(17 * scale + 6)}px "Courier New", monospace`;
  ctx.textAlign = 'center';
  const shown = state.boltReleased ? 'OPEN' : state.keypadAwake ? state.keypadEntry.padEnd(4, '·') : '····';
  ctx.fillText(shown, x + w / 2, y + 24 * scale + 8);
  // Keys 1-9, C 0 E.
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
  const kw = (w - 16 * scale - 6) / 3;
  const kh = (h - 40 * scale - 14) / 4;
  keys.forEach((key, i) => {
    const kx = x + 8 * scale + 3 + (i % 3) * (kw + 2);
    const ky = y + 34 * scale + 10 + Math.floor(i / 3) * (kh + 2);
    ctx.fillStyle = state.keypadAwake ? '#2e4a44' : '#24343a';
    roundRect(ctx, kx, ky, kw, kh, 3); ctx.fill();
    ctx.fillStyle = state.keypadAwake ? INK : '#71858a';
    ctx.font = `bold ${Math.round(13 * scale + 5)}px Georgia, serif`;
    ctx.fillText(key, kx + kw / 2, ky + kh / 2 + 5 * scale + 2);
  });
}

// --- Foreground plants --------------------------------------------------------

function drawForeground(ctx, time) {
  const rand = seeded(2024);
  // Hanging vines from the vault.
  for (let i = 0; i < 14; i += 1) {
    let x = 30 + rand() * (W - 60);
    if (x > 40 && x < 370) x += 380; // keep the chalkboard clue readable
    const len = 50 + rand() * 130;
    ctx.strokeStyle = `hsla(${115 + rand() * 30}, 45%, 26%, 0.85)`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, ROOM_TOP);
    ctx.quadraticCurveTo(x + Math.sin(time * 0.0009 + i * 2) * 10, ROOM_TOP + len / 2, x + 6, ROOM_TOP + len);
    ctx.stroke();
    for (let j = 0; j < 4; j += 1) {
      const ly = ROOM_TOP + (len / 4) * (j + 0.6);
      ctx.fillStyle = `hsla(${118 + rand() * 30}, 50%, 34%, 0.9)`;
      ctx.save();
      ctx.translate(x + (j % 2 ? 9 : -9), ly);
      ctx.rotate((j % 2 ? 0.7 : -0.7) + rand() * 0.4);
      ctx.beginPath(); ctx.ellipse(0, 0, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  // Big silhouette leaves bottom corners.
  [[-10, ROOM_BOTTOM, 1], [W + 10, ROOM_BOTTOM, -1]].forEach(([x, y, dir]) => {
    for (let i = 0; i < 7; i += 1) {
      const a = -Math.PI / 2 + dir * (0.25 + i * 0.22);
      const len = 95 + rand() * 95;
      ctx.fillStyle = `hsla(${125 + rand() * 25}, 45%, ${13 + rand() * 7}%, 0.96)`;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(len / 2, 0, len / 2, 17 + rand() * 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });
}

// --- Item icons ----------------------------------------------------------------

export function drawItemIcon(ctx, item, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  if (item === 'shears') {
    ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(-16, -18); ctx.lineTo(14, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, -18); ctx.lineTo(-14, 12); ctx.stroke();
    ctx.strokeStyle = '#b0483a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-17, 17, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(17, 17, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = BRASS;
    ctx.beginPath(); ctx.arc(0, -3, 4, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'crank') {
    ctx.strokeStyle = BRASS_LIGHT; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-18, 16); ctx.lineTo(2, 16); ctx.lineTo(2, -8); ctx.lineTo(18, -8);
    ctx.stroke();
    ctx.fillStyle = '#7a4a22';
    roundRect(ctx, 12, -17, 13, 18, 5); ctx.fill();
    ctx.fillStyle = '#5f4718';
    ctx.fillRect(-23, 11, 10, 10);
  } else if (item === 'key') {
    ctx.strokeStyle = BRASS_LIGHT; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(-13, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(24, 14); ctx.stroke();
  } else if (item === 'note') {
    ctx.fillStyle = '#f6ecd2';
    roundRect(ctx, -15, -20, 30, 40, 3); ctx.fill();
    ctx.strokeStyle = '#b8a67c'; ctx.lineWidth = 2;
    roundRect(ctx, -15, -20, 30, 40, 3); ctx.stroke();
    ctx.strokeStyle = '#6b5b3e'; ctx.lineWidth = 2.2;
    [-10, -2, 6].forEach((yy, i) => {
      ctx.beginPath(); ctx.moveTo(-10, yy); ctx.lineTo(i === 2 ? 2 : 10, yy); ctx.stroke();
    });
    ctx.fillStyle = '#b0483a';
    ctx.beginPath(); ctx.arc(8, 14, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// --- HUD: objective strip, message, inventory ----------------------------------

function drawHud(ctx, state, ui) {
  // Objective strip.
  const strip = ctx.createLinearGradient(0, 0, 0, ROOM_TOP);
  strip.addColorStop(0, '#14282c');
  strip.addColorStop(1, '#0d1e21');
  ctx.fillStyle = strip;
  ctx.fillRect(0, 0, W, ROOM_TOP);
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, ROOM_TOP - 2, W, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = BRASS_LIGHT;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('THE CLOCKWORK CONSERVATORY', 22, 26);
  ctx.fillStyle = INK;
  ctx.font = '16.5px Georgia, serif';
  ctx.fillText(ui.objective, 22, 48);
  ctx.textAlign = 'right';
  ctx.fillStyle = INK;
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.fillText(ui.timer, W - 22, 27);
  ctx.font = '14.5px Georgia, serif';
  ctx.fillStyle = 'rgba(243,233,210,0.8)';
  ctx.fillText(`hints used ${state.hintsUsed} · H for hint · Tab + Enter works too`, W - 22, 48);

  // Examine / message toast above the inventory.
  if (ui.message) {
    ctx.font = '17px Georgia, serif';
    const width = Math.min(920, ctx.measureText(ui.message).width + 44);
    const x = (W - width) / 2;
    const y = ROOM_BOTTOM - 52;
    ctx.fillStyle = 'rgba(10,24,27,0.88)';
    roundRect(ctx, x, y, width, 40, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(232,196,118,0.65)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, x, y, width, 40, 10); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText(ui.message, W / 2, y + 26);
  }

  // Inventory bar.
  const bar = ctx.createLinearGradient(0, ROOM_BOTTOM, 0, H);
  bar.addColorStop(0, '#173034');
  bar.addColorStop(1, '#0c1d20');
  ctx.fillStyle = bar;
  ctx.fillRect(0, ROOM_BOTTOM, W, H - ROOM_BOTTOM);
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, ROOM_BOTTOM, W, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = BRASS_LIGHT;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('INVENTORY', 22, ROOM_BOTTOM + 30);
  ctx.fillStyle = 'rgba(243,233,210,0.75)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(state.selected ? `selected: ${ITEMS[state.selected].name} — click where it belongs`
    : 'click an item to select it, then click where it belongs', 22, ROOM_BOTTOM + 54);

  const slots = 6;
  const slotW = 118;
  const startX = 330;
  for (let i = 0; i < slots; i += 1) {
    const x = startX + i * (slotW + 12);
    const y = ROOM_BOTTOM + 14;
    const item = state.inventory[i];
    ctx.fillStyle = item && state.selected === item ? 'rgba(232,196,118,0.24)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, x, y, slotW, 80, 10); ctx.fill();
    ctx.strokeStyle = item && state.selected === item ? BRASS_LIGHT : 'rgba(243,233,210,0.28)';
    ctx.lineWidth = item && state.selected === item ? 3 : 1.6;
    roundRect(ctx, x, y, slotW, 80, 10); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, x + slotW / 2, y + 32, 0.95);
      ctx.fillStyle = INK;
      ctx.font = 'bold 13.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[item].name, x + slotW / 2, y + 70);
    }
  }
  // Lock progress pips on the right of the bar.
  ctx.textAlign = 'right';
  ctx.fillStyle = BRASS_LIGHT;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('LOCKS', W - 24, ROOM_BOTTOM + 30);
  const locks = [
    ['Vines', state.vinesCut],
    ['Safe', state.safeOpen],
    ['Door', state.escaped],
  ];
  locks.forEach(([name, done], i) => {
    const x = W - 24 - (2 - i) * 86;
    ctx.fillStyle = done ? '#7df0a0' : 'rgba(243,233,210,0.45)';
    ctx.beginPath(); ctx.arc(x - 44, ROOM_BOTTOM + 56, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = '14.5px Georgia, serif';
    ctx.fillText(name, x, ROOM_BOTTOM + 61);
  });
}

// --- Panels (chalkboard / safe / keypad / note close-ups) -----------------------

export function panelRect() {
  return { x: 340, y: 130, w: 600, h: 460 };
}

function drawPanelFrame(ctx, title) {
  const { x, y, w, h } = panelRect();
  ctx.fillStyle = 'rgba(6,16,18,0.62)';
  ctx.fillRect(0, ROOM_TOP, W, ROOM_BOTTOM - ROOM_TOP);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#1e3a3c');
  grad.addColorStop(1, '#12282b');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = BRASS_LIGHT;
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + 44);
  ctx.fillStyle = 'rgba(243,233,210,0.75)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Esc or click outside to close', x + w / 2, y + h - 20);
  return { x, y, w, h };
}

export function drawPanel(ctx, state, panel, time) {
  if (!panel) return;
  if (panel === 'chalkboard') {
    const { x, y, w } = drawPanelFrame(ctx, 'The Watering Chalkboard');
    drawChalkboard(ctx, x + 90, y + 84, w - 180, 300, 1.55);
  } else if (panel === 'safe') {
    const { x, y, w } = drawPanelFrame(ctx, 'The Dial Safe');
    drawSafe(ctx, state, x + 110, y + 96, w - 220, 240, 2.55);
    ctx.fillStyle = INK;
    ctx.font = '16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.crankFitted
      ? 'Click a dial: +1. Right-click: back. Arrow keys work too.'
      : 'The dials will not budge — fit the crank first.',
    x + w / 2, y + 386);
  } else if (panel === 'keypad') {
    const { x, y, w } = drawPanelFrame(ctx, 'The Door Keypad');
    drawKeypad(ctx, state, x + w / 2 - 110, y + 66, 220, 320, 2.6);
    ctx.fillStyle = INK;
    ctx.font = '17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.keypadAwake
      ? 'Key in the bell time, hour first, then E. Digits on your keyboard work too.'
      : 'Dark. It wakes when the clock strikes the bell time from the note.',
    x + w / 2, y + 418);
  } else if (panel === 'note') {
    const { x, y, w, h } = drawPanelFrame(ctx, "The Keeper's Note");
    ctx.fillStyle = '#f6ecd2';
    roundRect(ctx, x + 110, y + 80, w - 220, h - 170, 8); ctx.fill();
    ctx.strokeStyle = '#b8a67c'; ctx.lineWidth = 2;
    roundRect(ctx, x + 110, y + 80, w - 220, h - 170, 8); ctx.stroke();
    ctx.fillStyle = '#4a3b22';
    ctx.textAlign = 'center';
    ctx.font = 'italic 22px Georgia, serif';
    const lines = [
      'If the glass door has locked you in,',
      'do not fret. Wind the clock, mind the pots,',
      'and when the hands stand at the moonrise',
      'bell — twenty-thirty, 20:30 —',
      'the keypad wakes. Key the bell time,',
      'hour first, then turn my brass key.',
      '',
      '— E. Vane, keeper',
    ];
    lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + 140 + i * 34));
  } else if (panel === 'bench') {
    const { x, y, w } = drawPanelFrame(ctx, 'The Plant Bench');
    ctx.fillStyle = INK;
    ctx.font = '19px Georgia, serif';
    ctx.textAlign = 'center';
    const lines = [
      'Monstera, an orchid in bloom, and ferns,',
      'all freshly watered. The pots stand in the',
      'order the chalkboard lists them.',
      '',
      state.drawerOpen ? 'The drawer below stands open.' : 'There is a drawer under the bench top.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + 150 + i * 36));
  }
}

export function drawEnding(ctx, state, ui) {
  ctx.fillStyle = 'rgba(8,18,30,0.55)';
  ctx.fillRect(0, ROOM_TOP, W, ROOM_BOTTOM - ROOM_TOP);
  const x = 330; const y = 170; const w = 620; const h = 380;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(24,48,54,0.96)');
  grad.addColorStop(1, 'rgba(13,30,34,0.96)');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = BRASS_LIGHT; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 18); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = BRASS_LIGHT;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('You Escaped!', x + w / 2, y + 74);
  ctx.fillStyle = INK;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Out through the glass door, into the moonlit garden.', x + w / 2, y + 116);
  ctx.font = 'bold 27px "Courier New", monospace';
  ctx.fillText(`Time ${ui.timer}    Hints ${state.hintsUsed}`, x + w / 2, y + 176);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillStyle = '#8ff0b3';
  ctx.fillText(ui.grade, x + w / 2, y + 232);
  ctx.fillStyle = INK;
  ctx.font = '19px Georgia, serif';
  ctx.fillText(`Score ${ui.score}`, x + w / 2, y + 272);
  ctx.font = '16.5px Georgia, serif';
  ctx.fillStyle = 'rgba(243,233,210,0.85)';
  ctx.fillText('Press R to play again — the keeper will lock up behind you.', x + w / 2, y + 330);
}

// --- Whole frame -----------------------------------------------------------------

export function drawScene(ctx, state, ui, time, fx) {
  drawSkyAndGlass(ctx, time);
  drawFloor(ctx);
  drawChalkboard(ctx, 66, 138, 272, 196, 1);
  drawBench(ctx, state);
  drawClockTower(ctx, state, time);
  drawVineGate(ctx, state, time);
  drawFountain(ctx, state, time);
  if (state.vinesCut && fx.spray) fx.spray.draw(ctx, time);
  drawDoor(ctx, state, time);
  drawLantern(ctx, 458, 150, time, 0);
  drawLantern(ctx, 980, 138, time, 2.2);
  if (fx.dust) fx.dust.draw(ctx, time);
  if (fx.fireflies) fx.fireflies.draw(ctx, time);
  if (fx.leaves) fx.leaves.draw(ctx, time);
  drawForeground(ctx, time);

  // Hover / keyboard-focus highlight.
  const active = ui.focusHotspot || ui.hoverHotspot;
  if (active && !ui.panel && !state.escaped) {
    ctx.strokeStyle = 'rgba(255,220,130,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 6]);
    roundRect(ctx, active.x - 4, active.y - 4, active.w + 8, active.h + 8, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = 'bold 16px Georgia, serif';
    const labelW = ctx.measureText(active.label).width + 28;
    const lx = Math.min(Math.max(active.x + active.w / 2 - labelW / 2, 8), W - labelW - 8);
    const ly = Math.max(ROOM_TOP + 8, active.y - 42);
    ctx.fillStyle = 'rgba(10,24,27,0.92)';
    roundRect(ctx, lx, ly, labelW, 32, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(232,196,118,0.8)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, lx, ly, labelW, 32, 9); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.fillText(active.label, lx + labelW / 2, ly + 22);
  }

  drawHud(ctx, state, ui);
  if (ui.panel) drawPanel(ctx, state, ui.panel, time);
  if (state.escaped) drawEnding(ctx, state, ui);
}
