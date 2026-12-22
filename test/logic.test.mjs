import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { createState, interact } = createRequire(import.meta.url)("../game/logic.js");

test("full escape path wins", () => {
  const s = createState();
  interact(s, "examine_rug"); interact(s, "examine_clock"); interact(s, "examine_painting");
  for (const b of ["red", "blue", "gold"]) interact(s, "press_book", b);
  assert.ok(s.inventory.includes("screwdriver"));
  interact(s, "keypad", "724"); assert.ok(s.flags.drawerOpen);
  interact(s, "use_screwdriver_vent"); assert.ok(s.inventory.includes("crank handle"));
  interact(s, "safe_dial", [3, 1, 4]); assert.ok(s.inventory.includes("brass key"));
  interact(s, "unlock_door"); assert.ok(s.flags.won);
});
test("wrong inputs do not unlock anything", () => {
  const s = createState();
  interact(s, "press_book", "gold"); assert.equal(s.flags.compartmentOpen, false);
  interact(s, "keypad", "123"); assert.equal(s.flags.drawerOpen, false);
  interact(s, "safe_dial", [1, 2, 3]); assert.equal(s.flags.safeOpen, false);
  interact(s, "unlock_door"); assert.equal(s.flags.won, false);
  interact(s, "use_screwdriver_vent"); assert.equal(s.flags.ventOpen, false);
});
test("book order resets on mistake, hints progress", () => {
  const s = createState();
  interact(s, "press_book", "red"); interact(s, "press_book", "gold");
  assert.deepEqual(s.bookProgress, []);
  assert.match(interact(s, "hint"), /floor|shelves/);
});
