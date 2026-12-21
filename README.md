# The Clockwork Conservatory

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/lili09-li/clockwork-conservatory/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/lili09-li/clockwork-conservatory/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-room escape game for the make.fun bounty
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).
Built fresh for that round; original idea, art, sounds and names.

![The conservatory at dusk](screenshots/1-room.jpg)

## The room

Dusk in a glasshouse, and the glass door has locked behind you. One
room, one frame, three locks chained together:

1. **The vine gate** — pruning shears from the bench drawer cut the
   vines to the fountain, where a brass crank glints in the water.
2. **The dial safe** — fit the crank, wind the clockwork, and turn
   three brass dials. The code is hidden in plain sight: the watering
   chalkboard counts the pots (Monstera, Orchid, Fern). Inside the
   safe: a brass key and the keeper's note.
3. **The glass door** — the note names the moonrise bell time. Set the
   clock hands with the pendulum weights until the keypad wakes, key in
   the bell time hour-first, then turn the brass key.

## How to play

- **Mouse:** hover for labels, click to examine. Click an inventory
  item to select it, then click where it belongs. Click the chalkboard,
  dial safe and keypad for close-ups; right-click a dial to turn it back.
- **Keyboard:** `Tab` cycles hotspots, `Enter` activates, arrow keys
  turn dials, digits feed the keypad, `H` for a tiered hint (score
  cost), `Esc` closes panels, `R` restarts.
- Timer, hint count, score and an S/A/B/C rating at the escape.

## Run it

Static files, no network, no build step:

```sh
cd game && python3 -m http.server 8080   # then open http://localhost:8080
```

Or hand it in the make.fun way (Node 22):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell
- `game/src/puzzles.js` — pure lock logic and state (headless-testable)
- `game/src/render.js` — the whole room drawn in canvas paths/gradients
- `game/src/main.js` — input, panels, game loop, screenshot staging
- `game/src/audio.js` — WebAudio-synthesised sound, no audio files
- `game/src/particles.js` — fireflies, fountain spray, leaf burst, dust
- `main.ts` + `vendor/makefun-game.ts` — make.fun dossier hand-in
- `screenshots/` — real renders of the game (room, dial safe, keypad, escape)

## License

MIT — see `LICENSE`.
