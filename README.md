# makefun-escape-room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/latenow779-sudo/makefun-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/latenow779-sudo/makefun-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An original, complete escape-room game that plays **offline** in a desktop browser
from static files — no network requests, no build step.

**Play:** open `game/index.html` in Chrome (or any modern desktop browser).

## The room
One lamplit vault in a single frame: bookshelf, stopped wall clock, star painting,
patterned rug, desk with a keypad drawer, wall safe, vent, and one heavy oak door.

## Three locks, three clues in plain sight
1. **Desk drawer keypad** — the clock stopped at a very deliberate time.
2. **Wall safe dial** — count the painting's stars, group by group.
3. **Oak door** — its brass key waits inside the safe.

Between them: coloured books that answer to the rug's pattern, a screwdriver,
a vent, and a crank handle that makes the clock talk. Inventory, lock checklist,
timer, move counter, progressive hints and WebAudio sound effects included.
Keyboard: `1–8` hotspots, `H` hint.

## Layout
- `game/` — `index.html`, `style.css`, `app.js`, `logic.js` (pure logic, shared with tests)
- `main.ts` — Node 22+ entry: verifies files + offline rule, writes `out/dossier.json`
- `test/logic.test.mjs` — `node --test` (full win path + wrong-input cases)

## License
MIT — see `LICENSE`. All art is hand-drawn inline SVG; all names and puzzles original.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# then open game/index.html in a desktop browser
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
