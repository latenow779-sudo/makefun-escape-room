# 🕰️ The Clockmaker's Vault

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
