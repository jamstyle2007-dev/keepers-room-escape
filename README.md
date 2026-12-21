# keepers-room-escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/jamstyle2007-dev/keepers-room-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/jamstyle2007-dev/keepers-room-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Keeper's Room** — a one-room escape game. The lighthouse keeper has
locked you in until dawn, "for your own good". One room in a single frame,
three locks on the only door (a heavy padlock, a four-digit keypad, and
three symbol dials), an inventory of everything you find, and every clue
hidden in plain sight from the first second.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

Or hand the entry in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The game itself is plain static files under `game/` — no build step, no
libraries, no network requests, no external assets. It plays offline.

## How to play

- Click anything in the room that catches your eye: the plant, the clock,
  the painting, the cat.
- Found items appear in the inventory bar at the bottom. Click an item to
  select it, then click where to use it — or simply click a lock while
  carrying the right thing.
- Open all three door locks, then click the door handle.
- The Hint button nudges you one step at a time, and after 45 quiet
  seconds the next useful thing gently pulses.
- Keyboard: Tab to move, Enter to click, digits work on the keypad,
  Esc closes panels.

## The solution, in outline

<details>
<summary>Spoiler: the whole chain</summary>

1. A tiny brass key glints in the plant pot on the desk.
2. It opens the desk drawer: a screwdriver, and the keeper's note.
3. The screwdriver opens the wall vent: a brass crank, taped inside.
4. The crank turns the orrery; its base pops open with a heavy iron key.
5. **Lock 1 (padlock):** the iron key.
6. **Lock 2 (keypad):** the note says the code is the time the clock
   stopped — the clock shows 7:25, so `0725`.
7. **Lock 3 (symbol dials):** the painting (and the rug border) shows
   moon, wave, star, left to right — `☾ ≋ ★`.
8. Click the door handle and walk out into the dawn.

</details>

## Layout

- `game/index.html` — the room itself, one inline SVG scene with labelled
  hotspots for every searchable thing and all three locks.
- `game/styles.css` — HUD, inventory bar, modals, overlays, animations.
- `game/src/state.js` — game state, item catalogue, objectives, hints.
- `game/src/puzzles.js` — the puzzle chain and every room interaction.
- `game/src/inventory.js` — the inventory bar and item selection.
- `game/src/modals.js` — the note, keypad and symbol-dial close-ups.
- `game/src/audio.js` — synthesised WebAudio clicks, chimes and clunks.
- `game/src/shots.js` — deterministic screenshot states (`?shot=room` etc.).
- `game/src/main.js` — boot, timer, idle nudge, overlays.
- `main.ts` / `vendor/makefun-game.ts` — the make.fun hand-in and dossier.
- `screenshots/` — real renders of the game; `1-room.jpg` is the cover.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
