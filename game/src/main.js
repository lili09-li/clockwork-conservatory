// The Clockwork Conservatory — input, game loop and wiring.
// Mouse: hover shows a label, click examines / uses the selected item.
// Keyboard: Tab cycles hotspots, Enter activates, Esc closes panels,
// H asks for a hint, arrows turn dials, digits feed the keypad, R restarts.

import {
  freshState, objective, openDrawer, takeShears, cutVines, takeCrank,
  fitCrank, turnDial, nudgeClock, pressKeypad, turnKey, nextHint, rating, has,
} from './puzzles.js';
import { drawScene, HOTSPOTS, panelRect, W, H, ROOM_BOTTOM } from './render.js';
import { Fireflies, FountainSpray, LeafBurst, DustMotes } from './particles.js';
import { sfx, ensureAudio, startFountain } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = freshState();
state.startedAt = performance.now();
const ui = {
  message: 'The glass door clicks shut behind you. Dusk, and three locks between you and the garden.',
  panel: null,
  hoverHotspot: null,
  focusHotspot: null,
  objective: '',
  timer: '00:00',
  score: 0,
  grade: '',
};
const fx = {
  fireflies: new Fireflies(W, H, 7),
  dust: new DustMotes(W, H, 4),
  spray: new FountainSpray(995, 428, 21),
  leaves: new LeafBurst(),
};
let focusIndex = -1;
let messageUntil = performance.now() + 9000;

function say(text, holdMs = 5200) {
  ui.message = text;
  messageUntil = performance.now() + holdMs;
}

function elapsedSeconds() {
  const end = state.escaped && state.finishedAt ? state.finishedAt : Date.now();
  const start = state.startedAtWall || Date.now();
  return Math.max(0, Math.floor((end - start) / 1000));
}
state.startedAtWall = Date.now();

function formatTimer(seconds) {
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

// --- Actions -------------------------------------------------------------------

function activate(id) {
  ensureAudio();
  if (state.escaped) return;
  switch (id) {
    case 'chalkboard':
      ui.panel = 'chalkboard';
      sfx.click();
      say('The watering board. Pots, counted in chalk — someone is methodical.');
      break;
    case 'bench':
      ui.panel = 'bench';
      sfx.click();
      break;
    case 'drawer': {
      if (!state.drawerOpen) {
        say(openDrawer(state));
        sfx.drawer();
      } else if (!has(state, 'shears') && !state.vinesCut) {
        say(takeShears(state));
        sfx.pickup();
      } else {
        say('The drawer holds only a folded cloth and seed packets.');
        sfx.click();
      }
      break;
    }
    case 'vines': {
      const before = state.vinesCut;
      say(cutVines(state));
      if (!before && state.vinesCut) {
        sfx.snip();
        fx.leaves.burst(844, 460, performance.now());
        startFountain();
      } else sfx.click();
      break;
    }
    case 'fountain': {
      const before = state.crankTaken;
      say(takeCrank(state));
      if (!before && state.crankTaken) { sfx.splash(); sfx.pickup(); } else sfx.splash();
      break;
    }
    case 'socket': {
      const before = state.crankFitted;
      say(fitCrank(state));
      if (!before && state.crankFitted) sfx.clunk(); else sfx.click();
      break;
    }
    case 'safe':
      ui.panel = 'safe';
      sfx.click();
      break;
    case 'clock':
      sfx.click();
      say(state.keypadAwake
        ? 'The hands stand at the bell time. The keypad by the door glows green.'
        : 'A brass clock, ticking. Its weights hang either side of the safe.');
      break;
    case 'weightHour': {
      const before = state.keypadAwake;
      say(nudgeClock(state, 1, 0));
      if (!before && state.keypadAwake) sfx.bell(); else sfx.weight();
      break;
    }
    case 'weightMinute': {
      const before = state.keypadAwake;
      say(nudgeClock(state, 0, 10));
      if (!before && state.keypadAwake) sfx.bell(); else sfx.weight();
      break;
    }
    case 'keypad':
      ui.panel = 'keypad';
      sfx.click();
      break;
    case 'door': {
      const before = state.escaped;
      say(turnKey(state), 9000);
      if (!before && state.escaped) {
        sfx.doorOpen();
        const { score, grade } = rating(state, elapsedSeconds());
        ui.score = score;
        ui.grade = grade;
      } else sfx.click();
      break;
    }
    default:
      break;
  }
}

function clickInventory(x, y) {
  const slotW = 118;
  const startX = 330;
  const top = ROOM_BOTTOM + 14;
  if (y < top || y > top + 80) return false;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = startX + i * (slotW + 12);
    if (x >= sx && x <= sx + slotW) {
      const item = state.inventory[i];
      ensureAudio();
      if (item === 'note') {
        ui.panel = 'note';
        sfx.click();
        return true;
      }
      state.selected = state.selected === item ? null : item;
      sfx.click();
      say(state.selected
        ? `${item === 'shears' ? 'Shears' : item === 'crank' ? 'Crank' : 'Brass key'} selected. Click where it belongs.`
        : 'Put away.');
      return true;
    }
  }
  return false;
}

// Panel interactions: dial clicks and keypad keys, in panel coordinates.
function clickPanel(x, y, backwards) {
  const r = panelRect();
  if (x < r.x || x > r.x + r.w || y < r.y || y > r.y + r.h) {
    ui.panel = null;
    return;
  }
  if (ui.panel === 'safe' && !state.safeOpen) {
    // Dials sit inside drawSafe at scale 2.55, box x+110..x+490, y+96..y+336.
    const boxX = r.x + 110; const boxY = r.y + 96; const boxW = r.w - 220; const boxH = 240;
    state.dials.forEach((_, i) => {
      const dx = boxX + boxW * (0.24 + i * 0.26);
      const dy = boxY + boxH * 0.58;
      if (Math.hypot(x - dx, y - dy) < 58) {
        const before = state.safeOpen;
        say(turnDial(state, i, backwards ? -1 : 1));
        if (!before && state.safeOpen) { sfx.safeOpen(); ui.panel = null; }
        else sfx.dialTick();
      }
    });
  } else if (ui.panel === 'keypad') {
    // Keypad box: centred, 220x320 at scale 2.6 (see drawKeypad geometry).
    const kx0 = r.x + r.w / 2 - 110; const ky0 = r.y + 66;
    const scale = 2.6;
    const kw = (220 - 16 * scale - 6) / 3;
    const kh = (320 - 40 * scale - 14) / 4;
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
    keys.forEach((key, i) => {
      const kx = kx0 + 8 * scale + 3 + (i % 3) * (kw + 2);
      const ky = ky0 + 34 * scale + 10 + Math.floor(i / 3) * (kh + 2);
      if (x >= kx && x <= kx + kw && y >= ky && y <= ky + kh) {
        const before = state.boltReleased;
        say(pressKeypad(state, key));
        if (!before && state.boltReleased) { sfx.bolt(); ui.panel = null; }
        else if (key === 'E') sfx.denied();
        else sfx.keyBeep();
      }
    });
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = canvasPos(event);
  ui.hoverHotspot = HOTSPOTS.find((hs) => x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) || null;
  canvas.style.cursor = ui.hoverHotspot || ui.panel ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  const { x, y } = canvasPos(event);
  ensureAudio();
  if (ui.panel) { clickPanel(x, y, event.shiftKey); return; }
  if (clickInventory(x, y)) return;
  const hit = HOTSPOTS.find((hs) => x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h);
  if (hit) activate(hit.id);
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  if (ui.panel === 'safe') {
    const { x, y } = canvasPos(event);
    clickPanel(x, y, true);
  }
});

window.addEventListener('keydown', (event) => {
  ensureAudio();
  if (event.key === 'Tab') {
    event.preventDefault();
    focusIndex = (focusIndex + (event.shiftKey ? -1 : 1) + HOTSPOTS.length) % HOTSPOTS.length;
    ui.focusHotspot = HOTSPOTS[focusIndex];
    say(`${ui.focusHotspot.label} — Enter to use.`, 2600);
  } else if (event.key === 'Enter' && ui.focusHotspot && !ui.panel) {
    activate(ui.focusHotspot.id);
  } else if (event.key === 'Escape') {
    ui.panel = null;
    ui.focusHotspot = null;
    focusIndex = -1;
  } else if (event.key === 'h' || event.key === 'H') {
    say(`Hint: ${nextHint(state)}`, 8000);
    sfx.hint();
  } else if (event.key === 'r' || event.key === 'R') {
    restart();
  } else if (ui.panel === 'safe' && event.key.startsWith('Arrow')) {
    event.preventDefault();
    const index = event.key === 'ArrowLeft' ? 0 : event.key === 'ArrowRight' ? 2 : 1;
    const delta = event.key === 'ArrowDown' ? -1 : 1;
    const before = state.safeOpen;
    say(turnDial(state, index, delta));
    if (!before && state.safeOpen) { sfx.safeOpen(); ui.panel = null; } else sfx.dialTick();
  } else if (ui.panel === 'keypad' && /^[0-9]$/.test(event.key)) {
    say(pressKeypad(state, event.key));
    sfx.keyBeep();
  } else if (ui.panel === 'keypad' && event.key === 'Enter') {
    const before = state.boltReleased;
    say(pressKeypad(state, 'E'));
    if (!before && state.boltReleased) { sfx.bolt(); ui.panel = null; } else sfx.denied();
  } else if (ui.panel === 'keypad' && event.key === 'Backspace') {
    say(pressKeypad(state, 'C'));
    sfx.keyBeep();
  }
});

function restart() {
  state = freshState();
  state.startedAtWall = Date.now();
  ui.panel = null;
  ui.focusHotspot = null;
  focusIndex = -1;
  say('Locked in again at dusk. The keeper is thorough.');
  sfx.click();
}

// --- Screenshot staging (?shot=room|safe|keypad|ending) -------------------------
// Stages a real game state so screenshots are renders of the game's own
// code at meaningful moments. Normal play never uses these.

function stageShot(name) {
  const play = (fn) => fn();
  if (name === 'room') {
    // Mid-lock-1: drawer open, shears in hand, every lock visible.
    play(() => { openDrawer(state); takeShears(state); state.selected = 'shears'; });
    say('Shears selected. The vine gate is waiting.');
    state.startedAtWall = Date.now() - 75400;
  } else if (name === 'safe') {
    openDrawer(state); takeShears(state); state.selected = 'shears';
    cutVines(state); takeCrank(state); state.selected = 'crank'; fitCrank(state);
    state.dials = [3, 1, 0];
    ui.panel = 'safe';
    say('Two dials set. The chalkboard counted the pots: Monstera, Orchid, Fern…');
    state.startedAtWall = Date.now() - 183000;
  } else if (name === 'keypad') {
    openDrawer(state); takeShears(state); state.selected = 'shears';
    cutVines(state); takeCrank(state); state.selected = 'crank'; fitCrank(state);
    state.dials = [3, 1, 3]; turnDial(state, 2, 1);
    nudgeClock(state, 2, 0); nudgeClock(state, 0, 10);
    pressKeypad(state, '2'); pressKeypad(state, '0'); pressKeypad(state, '3');
    state.selected = 'key';
    ui.panel = 'keypad';
    say('The clock struck 20:30 and the keypad woke. One digit to go.');
    state.startedAtWall = Date.now() - 296000;
  } else if (name === 'ending') {
    openDrawer(state); takeShears(state); state.selected = 'shears';
    cutVines(state); takeCrank(state); state.selected = 'crank'; fitCrank(state);
    state.dials = [3, 1, 3]; turnDial(state, 2, 1);
    nudgeClock(state, 2, 0); nudgeClock(state, 0, 10);
    '2030'.split('').forEach((d) => pressKeypad(state, d));
    pressKeypad(state, 'E');
    state.selected = 'key';
    state.startedAtWall = Date.now() - 342000;
    turnKey(state);
    const { score, grade } = rating(state, 342);
    ui.score = score;
    ui.grade = grade;
    say('The glass door opens onto moonlit gravel. You are out.', 60000);
  }
  messageUntil = performance.now() + 60000;
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

// --- Loop ------------------------------------------------------------------------

function frame(now) {
  ui.objective = objective(state);
  ui.timer = formatTimer(elapsedSeconds());
  if (now > messageUntil) ui.message = '';
  drawScene(ctx, state, ui, now, fx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for the headless play-through simulation.
window.__conservatory = { get state() { return state; }, activate, ui };
