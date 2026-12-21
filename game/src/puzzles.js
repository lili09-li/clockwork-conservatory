// The Clockwork Conservatory — puzzle state and lock logic.
//
// Three locks chain together in one glasshouse room:
//   Lock 1, the vine gate: pruning shears from the bench drawer cut the
//     vines, opening the way to the fountain, where a brass crank lies.
//   Lock 2, the dial safe under the clock: the crank winds the clockwork
//     so the three dials turn; the watering chalkboard (the clue hidden
//     in plain sight) lists pot counts that are the dial code. Inside:
//     a brass key and the keeper's note.
//   Lock 3, the glass door: the note names the moonrise bell time; set
//     the clock hands to that time with the pendulum weights and the
//     door keypad wakes. Key in the bell time, then turn the brass key.
//
// This module is pure state + transitions (no DOM), so a headless
// simulation can play the whole room through and prove it solvable.

export const DIAL_CODE = [3, 1, 4]; // Monstera 3 pots, Orchid 1, Fern 4.
export const BELL_HOUR = 20; // Moonrise bell: 20:30, written hour first.
export const BELL_MINUTE = 30;
export const KEYPAD_CODE = '2030';
export const CLOCK_START = { hour: 18, minute: 20 };

export const ITEMS = {
  shears: { name: 'Pruning shears', blurb: 'Sharp enough for the vine gate.' },
  crank: { name: 'Brass crank', blurb: 'Fits the clockwork socket.' },
  key: { name: 'Brass key', blurb: 'The door key, heavy and warm.' },
  note: { name: "Keeper's note", blurb: 'Click to read it again.' },
};

export function freshState() {
  return {
    drawerOpen: false,
    vinesCut: false,
    crankTaken: false,
    crankFitted: false,
    dials: [0, 0, 0],
    safeOpen: false,
    clock: { ...CLOCK_START },
    keypadAwake: false,
    keypadEntry: '',
    boltReleased: false,
    escaped: false,
    inventory: [],
    selected: null,
    hintsUsed: 0,
    startedAt: null,
    finishedAt: null,
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

/** Which lock the player is working on now (0..3, 3 = escaped). */
export function currentStage(state) {
  if (state.escaped) return 3;
  if (state.safeOpen) return 2;
  if (state.vinesCut) return 1;
  return 0;
}

export function objective(state) {
  if (state.escaped) return 'You are out under the moon.';
  if (!state.drawerOpen) return 'Locked in at dusk. Search the room for a way out.';
  if (!has(state, 'shears') && !state.vinesCut) return 'Take what the drawer holds.';
  if (!state.vinesCut) return 'The vine gate blocks the fountain. Something sharp would help.';
  if (!state.crankTaken) return 'The fountain glints with something brass.';
  if (!state.crankFitted) return 'Wind the clockwork: fit the crank to the socket under the clock.';
  if (!state.safeOpen) return 'The dial safe turns now. Its code is written somewhere in plain sight.';
  if (!state.keypadAwake) return "Read the keeper's note, then set the clock hands with the pendulum weights.";
  if (!state.boltReleased) return 'The keypad glows. Key in the bell time, hour first.';
  return 'The bolt is back. Turn the brass key in the door.';
}

// --- Lock 1: drawer, shears, vines, fountain crank -------------------------

export function openDrawer(state) {
  if (state.drawerOpen) return 'The drawer is already open.';
  state.drawerOpen = true;
  return 'The bench drawer slides open: pruning shears rest on a folded cloth.';
}

export function takeShears(state) {
  if (!state.drawerOpen) return 'The drawer is shut.';
  if (has(state, 'shears') || state.vinesCut) return 'You already took the shears.';
  give(state, 'shears');
  return 'Taken: pruning shears.';
}

export function cutVines(state) {
  if (state.vinesCut) return 'The cut vines hang like green ribbons.';
  if (state.selected !== 'shears') return 'Thick vines lace the gate shut. You need something sharp, selected and ready.';
  state.vinesCut = true;
  state.inventory = state.inventory.filter((i) => i !== 'shears');
  state.selected = null;
  return 'Snip, snip — the vine gate swings open to the fountain.';
}

export function takeCrank(state) {
  if (!state.vinesCut) return 'The vine gate keeps you from the fountain.';
  if (state.crankTaken) return 'Only coins and moonlight in the water now.';
  state.crankTaken = true;
  give(state, 'crank');
  return 'Taken: a brass crank, cold from the fountain water.';
}

// --- Lock 2: crank, dial safe ----------------------------------------------

export function fitCrank(state) {
  if (state.crankFitted) return 'The clockwork ticks, wound and ready.';
  if (state.selected !== 'crank') return 'A square socket waits under the clock. Select what fits it.';
  state.crankFitted = true;
  state.inventory = state.inventory.filter((i) => i !== 'crank');
  state.selected = null;
  return 'The crank seats with a clunk. Gears stir; the dial safe under the clock can turn.';
}

export function turnDial(state, index, delta) {
  if (!state.crankFitted) return 'The dials will not budge. The clockwork is unwound.';
  if (state.safeOpen) return 'The safe stands open.';
  state.dials[index] = (state.dials[index] + delta + 10) % 10;
  if (state.dials.every((d, i) => d === DIAL_CODE[i])) {
    state.safeOpen = true;
    give(state, 'key');
    give(state, 'note');
    return 'Three soft clicks — the safe opens. Inside: a brass key and the keeper\'s note.';
  }
  return `Dial ${index + 1} clicks to ${state.dials[index]}.`;
}

// --- Lock 3: clock hands, keypad, brass key --------------------------------

export function nudgeClock(state, hours, minutes) {
  const total = ((state.clock.hour * 60 + state.clock.minute + hours * 60 + minutes) % 1440 + 1440) % 1440;
  state.clock = { hour: Math.floor(total / 60), minute: total % 60 };
  const label = clockLabel(state);
  if (!state.keypadAwake && state.clock.hour === BELL_HOUR && state.clock.minute === BELL_MINUTE) {
    if (state.safeOpen) {
      state.keypadAwake = true;
      return `The clock strikes the moonrise bell — ${label}. Across the room, the door keypad wakes with a green glow.`;
    }
    return `The hands read ${label}, but nothing answers. Something is still missing.`;
  }
  return `The hands move to ${label}.`;
}

export function clockLabel(state) {
  const hh = String(state.clock.hour).padStart(2, '0');
  const mm = String(state.clock.minute).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function pressKeypad(state, digit) {
  if (!state.keypadAwake) return 'The keypad is dark. It wakes when the clock strikes the bell time.';
  if (state.boltReleased) return 'The bolt is already back.';
  if (digit === 'C') {
    state.keypadEntry = '';
    return 'Entry cleared.';
  }
  if (digit === 'E') {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.boltReleased = true;
      state.keypadEntry = '';
      return 'A deep thunk: the electric bolt slides back. Now the brass key.';
    }
    const wrong = state.keypadEntry;
    state.keypadEntry = '';
    return wrong ? 'Red flash. That is not the bell time.' : 'Key in four digits first.';
  }
  if (state.keypadEntry.length >= 4) return 'Four digits is all it takes. Press E to try them.';
  state.keypadEntry += digit;
  return `Keypad: ${state.keypadEntry.padEnd(4, '·')}`;
}

export function turnKey(state) {
  if (state.escaped) return 'You are already out.';
  if (!state.boltReleased) return 'The key turns a fraction, then the electric bolt stops it. Release the bolt first.';
  if (state.selected !== 'key') return 'The bolt is back. Select the brass key and turn it.';
  state.escaped = true;
  state.finishedAt = Date.now();
  return 'The glass door opens onto moonlit gravel. You are out.';
}

// --- Hints: three tiers per stage, each tier costs score -------------------

const HINTS = [
  [
    'Start with furniture that opens. The bench on the left has a drawer.',
    'Take the shears from the drawer, select them in your inventory, then click the vine gate.',
    'Drawer → shears → select shears → click vines → search the fountain.',
  ],
  [
    'Something in the fountain fits the clockwork. And a board in this room counts pots.',
    'Fit the brass crank under the clock, then read the watering chalkboard: Monstera, Orchid, Fern.',
    'The dials take the pot counts left to right: 3, 1, 4.',
  ],
  [
    "The keeper's note names a time. The pendulum weights move the clock hands.",
    'Left weight adds an hour, right weight adds ten minutes. Reach the bell time and the keypad wakes.',
    'Set 20:30, key 2030 on the keypad, select the brass key, click the door.',
  ],
];

export function nextHint(state) {
  const stage = Math.min(currentStage(state), 2);
  const tier = Math.min(state.hintsUsed, 2);
  state.hintsUsed += 1;
  return HINTS[stage][tier];
}

export function rating(state, seconds) {
  const score = Math.max(0, 1000 - seconds - state.hintsUsed * 60);
  const grade = score >= 800 ? 'S — Keeper of the Conservatory'
    : score >= 600 ? 'A — Moonlight Gardener'
    : score >= 400 ? 'B — Careful Botanist'
    : 'C — Out, and that is what matters';
  return { score, grade };
}
