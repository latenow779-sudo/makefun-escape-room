// Entry point (Node 22+): verifies the static game and writes a dossier to out/.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
const required = ["game/index.html", "game/style.css", "game/app.js", "game/logic.js", "README.md", "LICENSE"];
for (const f of required) if (!existsSync(f)) throw new Error(`missing ${f}`);
const html = readFileSync("game/index.html", "utf8");
if (/https?:\/\//.test(html)) throw new Error("game must make no network requests");
mkdirSync("out", { recursive: true });
writeFileSync("out/dossier.json", JSON.stringify({
  title: "The Clockmaker's Vault", genre: "escape room", offline: true,
  locks: ["desk drawer keypad", "wall safe dial", "oak door"],
  clueInPlainSight: "clock stopped at 7:24; painting stars grouped 3-1-4; rug colours crimson-indigo-gold",
  files: required,
}, null, 2));
console.log("OK: game verified, out/dossier.json written");
