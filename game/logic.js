// The Clockmaker's Vault — pure game logic (browser + Node tests share this file)
// Classic script, not an ES module: modules are CORS-blocked under file://.
const DRAWER_CODE = "724";      // clock hands: 7 : 24
const SAFE_COMBO = [3, 1, 4];   // stars in the painting: 3 + 1 + 4
const BOOK_ORDER = ["red", "blue", "gold"]; // rug pattern, left to right

function createState() {
  return {
    inventory: [], selected: null, bookProgress: [], moves: 0, hintsUsed: 0,
    flags: { clockSeen: false, paintingSeen: false, rugSeen: false,
             compartmentOpen: false, drawerOpen: false, ventOpen: false,
             safeOpen: false, won: false },
    log: ["You wake in the clockmaker's vault. The door has one heavy lock — and the room, surely, has its secrets."],
  };
}
const say = (s, m) => { s.log.push(m); return m; };
const give = (s, item) => { if (!s.inventory.includes(item)) s.inventory.push(item); };

function interact(s, action, arg) {
  if (s.flags.won && action !== "reset") return say(s, "You are already free.");
  s.moves++;
  switch (action) {
    case "examine_clock":
      s.flags.clockSeen = true;
      return say(s, "The wall clock is stopped at 7:24. Its hands are polished bright — someone touched them often.");
    case "examine_painting":
      s.flags.paintingSeen = true;
      return say(s, "A night-sky painting. Three bright stars, then one, then four — grouped too neatly to be astronomy.");
    case "examine_rug":
      s.flags.rugSeen = true;
      return say(s, "The rug's border repeats three colours: crimson, indigo, gold. Crimson, indigo, gold…");
    case "examine_door":
      return say(s, s.inventory.includes("brass key")
        ? "A heavy oak door. The brass key in your pocket feels made for this lock."
        : "A heavy oak door with a single brass lock. No key in sight — yet.");
    case "press_book": {
      if (s.flags.compartmentOpen) return say(s, "The hidden compartment behind the books is empty now.");
      const expect = BOOK_ORDER[s.bookProgress.length];
      if (arg === expect) {
        s.bookProgress.push(arg);
        if (s.bookProgress.length === BOOK_ORDER.length) {
          s.flags.compartmentOpen = true; give(s, "screwdriver");
          return say(s, "Click. A compartment springs open behind the books — inside lies a screwdriver.");
        }
        return say(s, `The ${arg} book slides in with a soft click. (${s.bookProgress.length}/3)`);
      }
      s.bookProgress = [];
      return say(s, "The books thud back into place. Wrong order — the mechanism resets.");
    }
    case "keypad": {
      if (s.flags.drawerOpen) return say(s, "The desk drawer is already open.");
      if (arg === DRAWER_CODE) {
        s.flags.drawerOpen = true; give(s, "note");
        return say(s, "Beep. The drawer unlocks. Inside: a note — “The sky keeps my numbers.”");
      }
      return say(s, "The keypad buzzes red. Wrong code.");
    }
    case "use_screwdriver_vent": {
      if (!s.inventory.includes("screwdriver")) return say(s, "The vent cover is screwed shut. You need a tool.");
      if (s.flags.ventOpen) return say(s, "The vent is open; nothing more inside.");
      s.flags.ventOpen = true; give(s, "crank handle");
      return say(s, "Four screws out. Behind the vent grille hides a crank handle.");
    }
    case "use_crank_clock": {
      if (!s.inventory.includes("crank handle")) return say(s, "The clock's winding socket is empty — it wants a crank.");
      if (s.flags.clockSeen && !s.flags.paintingSeen) { /* fallthrough hint below */ }
      return say(s, "You wind the clock. It chimes seven slow bells, then whispers: “Paintings remember what clocks forget.”");
    }
    case "safe_dial": {
      if (s.flags.safeOpen) return say(s, "The safe stands open and empty.");
      const ok = Array.isArray(arg) && arg.length === 3 && arg.every((n, i) => Number(n) === SAFE_COMBO[i]);
      if (ok) {
        s.flags.safeOpen = true; give(s, "brass key");
        return say(s, "Thunk. The safe swings open — a brass key on green velvet.");
      }
      return say(s, "The dial spins freely and settles, unimpressed. Wrong combination.");
    }
    case "unlock_door": {
      if (!s.inventory.includes("brass key")) return say(s, "Locked fast. You need the brass key.");
      s.flags.won = true;
      return say(s, "The brass key turns like it was oiled yesterday. Dawn light floods in — you are free!");
    }
    case "hint": {
      s.hintsUsed++;
      if (!s.flags.rugSeen) return say(s, "Hint: patterns on the floor often speak to shelves. Start with the rug at your feet, then look at the bookshelf.");
      if (!s.flags.compartmentOpen) return say(s, "Hint: press the coloured books in the rug's order — crimson first. One wrong press resets the sequence, so take it slowly.");
      if (!s.flags.drawerOpen) return say(s, "Hint: a stopped clock still tells one true time. Read its hands, then give the desk keypad those three digits.");
      if (!s.flags.ventOpen) return say(s, "Hint: your screwdriver fits the vent screws, low on the left wall. Something is hidden behind the grille.");
      if (!s.flags.safeOpen) return say(s, "Hint: count the painting's stars, group by group, top to bottom — three numbers for the safe dial.");
      return say(s, "Hint: the brass key was made for the oak door. Freedom is one click away.");
    }
    default: return say(s, "Nothing happens.");
  }
}
const LOCKS = [
  { id: "drawer", label: "Desk drawer keypad", done: s => s.flags.drawerOpen },
  { id: "safe", label: "Wall safe dial", done: s => s.flags.safeOpen },
  { id: "door", label: "Oak door lock", done: s => s.flags.won },
];

if (typeof module !== "undefined") module.exports = { createState, interact, LOCKS, DRAWER_CODE, SAFE_COMBO, BOOK_ORDER };
