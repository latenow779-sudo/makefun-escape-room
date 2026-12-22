// Classic (non-module) scripts on purpose: ES modules are blocked by CORS
// when index.html is opened via file://, which would leave a dead room.
// index.html loads logic.js (createState/interact/LOCKS) before this file.
let s = createState(), sound = true, t0 = Date.now(), timer = null, lastHot = null;
const $ = q => document.querySelector(q);
const ICONS = { screwdriver:"🪛 screwdriver", note:"📜 note", "crank handle":"🕹️ crank handle", "brass key":"🗝️ brass key" };
// decorative books (middle row: the three handled books stand out, rug colours)
const cols=["#7f1d2d","#1e3a5f","#b8860b","#14532d","#581c87","#7c2d12","#155e75","#831843"];
let bh="";for(let r=0;r<3;r++)for(let i=0;i<9;i++){const x=252+i*20,h=58+((i*37+r*13)%42),y=[238,338,420][r]-h;
 bh+=`<rect x="${x}" y="${y}" width="16" height="${h}" rx="2" fill="${cols[(i+r*3)%8]}" stroke="#0008"/><path d="M${x} ${y+9}h16M${x} ${y+h-10}h16" stroke="#e8c96a99" stroke-width="2.5"/>`;}
[["#b91c2e",286],["#1d4e89",322],["#d9a514",358]].forEach(([c,x])=>{
 bh+=`<rect x="${x}" y="252" width="30" height="86" rx="3" fill="${c}" stroke="#ffd98a" stroke-width="2.5"/><path d="M${x} 266h30M${x} 324h30" stroke="#ffe9b8" stroke-width="4"/><circle cx="${x+15}" cy="295" r="6" fill="#ffe9b8"/>`;});
$("#books").innerHTML=bh;
/* --- clockmaker dressing: gears, clock ticks, safe numbers, room keypad, rug dots --- */
const gear=(cx,cy,r,n,c,dur)=>{let t="";for(let i=0;i<n;i++)t+=`<rect x="${cx-5}" y="${cy-r-9}" width="10" height="16" rx="3" fill="${c}" transform="rotate(${i*360/n} ${cx} ${cy})"/>`;
 return `<g class="gear" style="transform-origin:${cx}px ${cy}px;animation-duration:${dur}s">${t}<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="13"/><circle cx="${cx}" cy="${cy}" r="${r*.34}" fill="${c}"/><g stroke="${c}" stroke-width="8"><path d="M${cx-r} ${cy}H${cx+r}M${cx} ${cy-r}V${cy+r}"/></g></g>`;};
$("#gears").innerHTML=gear(468,86,34,10,"#c9a227",46)+gear(612,66,24,9,"#b08d2e",34)+gear(238,52,20,8,"#9a7b34",52);
let tk="";for(let i=0;i<12;i++){const a=i*Math.PI/6,r1=i%3?50:46;
 tk+=`<line x1="${545+r1*Math.sin(a)}" y1="${132-r1*Math.cos(a)}" x2="${545+55*Math.sin(a)}" y2="${132-55*Math.cos(a)}" stroke="#8a6d3b" stroke-width="${i%3?2:3.5}"/>`;}
$("#clockTicks").innerHTML=tk;
let sn="";for(let i=0;i<10;i++){const a=i*Math.PI/5;
 sn+=`<text x="${733+44*Math.sin(a)}" y="${330-44*Math.cos(a)}" text-anchor="middle" fill="#e2e8f0" font-size="12" font-weight="bold" font-family="monospace">${i}</text>`;}
$("#safeNums").innerHTML=sn;
$("#roomKeys").innerHTML="123456789*0#".split("").map((k,i)=>
 `<rect x="${563+(i%3)*22}" y="${405+((i/3)|0)*14.5}" width="20" height="12.5" rx="2.5" fill="#1e293b" stroke="#475569"/><text x="${573+(i%3)*22}" y="${415+((i/3)|0)*14.5}" text-anchor="middle" fill="#e8f2ff" font-size="9.5" font-weight="bold" font-family="monospace">${k}</text>`).join("");
let rd="";for(let i=0;i<24;i++){const a=i*Math.PI/12;
 rd+=`<circle cx="${545+220*Math.cos(a)}" cy="${506+38*Math.sin(a)}" r="4" fill="${["#f3c969","#7dd3fc","#fda4af"][i%3]}"/>`;}
$("#rugDots").innerHTML=rd;

/* --- sound: tiny offline WebAudio synth, one cue per event kind --- */
let ctx = null;
function tone(f, d = .1, { type = "sine", vol = .12, at = 0, slide = 0 } = {}) {
  if (!sound) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .012);            // soft attack, no click
    g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d + .02);
  } catch { /* audio is decoration; never break the game */ }
}
const sfx = {
  click:  () => tone(620, .07),
  key:    () => tone(880, .05, { type: "triangle", vol: .08 }),
  hint:   () => { tone(1046, .12, { type: "triangle" }); tone(1568, .16, { type: "triangle", at: .09 }); },
  error:  () => tone(160, .22, { type: "sawtooth", vol: .07, slide: -60 }),   // low buzz
  unlock: () => { tone(330, .1, { type: "square", vol: .06 });               // thunk…
                  tone(660, .14, { at: .08 }); tone(990, .2, { at: .16 }); },// …then chime
  pickup: () => { tone(784, .1); tone(1175, .16, { at: .07 }); },
  win:    () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .34, { type: "triangle", at: i * .13 })),
};
function cue(msg) {
  if (!msg) return;
  if (s.flags.won) return sfx.win();
  if (/Wrong|buzzes|resets|Locked fast|need a tool|wants a crank/.test(msg)) return sfx.error();
  if (/springs open|unlocks|swings open|crank handle\.$|screwdriver\.$/.test(msg)) return sfx.unlock();
  if (msg.startsWith("Hint:")) return sfx.hint();
  sfx.click();
}

const seenLocks = new Set(), seenItems = new Set();
function render(msg) {
  $("#log").innerHTML = s.log.map((m, i) =>
    `<p${i === s.log.length - 1 && msg ? ' class="fresh"' : ""}>${m}</p>`).join("");
  $("#log").scrollTop = 1e6;
  $("#moves").textContent = `Moves ${s.moves}`;
  $("#moves").setAttribute("aria-label", `${s.moves} moves made`);
  $("#locks").innerHTML = LOCKS.map(l => { const d = l.done(s);
    const just = d && !seenLocks.has(l.id); if (d) seenLocks.add(l.id);
    return `<li class="${d ? "done" : ""}${just ? " just-opened" : ""}"><span aria-hidden="true">${d ? "🔓" : "🔒"}</span> ${l.label}${d ? ' <span class="open">✓ open</span>' : ""}</li>`; }).join("");
  $("#inventory").innerHTML = s.inventory.length
    ? s.inventory.map(i => { const just = !seenItems.has(i); seenItems.add(i);
        return `<span class="item${just ? " pop" : ""}">${ICONS[i] || i}</span>`; }).join("")
    : "<em>empty pockets…</em>";
  /* room mirrors lock state: lights, pills, drawer/safe/vent/door dressing */
  const F=s.flags, set=(id,open,openTxt,shutTxt)=>{const e=document.getElementById(id);
    if(e){e.textContent=open?openTxt:shutTxt;e.setAttribute("fill",open?"#8be9a8":"#fca5a5");}};
  set("drawerState",F.drawerOpen,"⌨ KEYPAD ✓ OPEN","⌨ KEYPAD 🔒");
  set("safeState",F.safeOpen,"✓ OPEN","🔒 LOCKED");
  set("doorState",F.won,"✓ OPEN","🔒 LOCKED");
  [["drawerLight",F.drawerOpen],["safeLight",F.safeOpen],["doorLight",F.won]].forEach(([id,open])=>{
    const e=document.getElementById(id); if(e)e.setAttribute("fill",open?"#22c55e":"#ef4444");});
  if(F.drawerOpen){$("#roomDisp").textContent="OPEN";
    $("#drawerNote").setAttribute("opacity",1);$("#drawerNoteT").setAttribute("opacity",1);
    $("#drawerFront").style.transform="translateX(-16px)";}
  $("#compGlow").setAttribute("opacity",F.compartmentOpen?.55:0);
  $("#ventCover").style.transform=F.ventOpen?"translate(20px,-8px) rotate(11deg)":"";
  $("#doorGlow").setAttribute("opacity",F.won?.5:0);
  $("#lockCount").textContent=`— ${LOCKS.filter(l=>l.done(s)).length} of 3 open`;
  cue(msg);
  if (msg && /Wrong|buzzes|resets/.test(msg)) {           // shake the panel, not the whole page
    const p = $("#panel"); p.classList.remove("shake"); void p.offsetWidth; p.classList.add("shake");
  }
  if (s.flags.won) { clearInterval(timer); $("#win").hidden = false;
    $("#winStats").textContent = `Escaped in ${$("#timer").textContent} · ${s.moves} moves · ${s.hintsUsed} hint${s.hintsUsed === 1 ? "" : "s"}`;
    $("#againBtn").focus(); }
}
const act = (a, arg) => render(interact(s, a, arg));

function panel(html) {
  const p = $("#panel");
  p.innerHTML = html;
  if (html) { p.classList.remove("enter"); void p.offsetWidth; p.classList.add("enter");
    p.querySelector("h3")?.setAttribute("tabindex", "-1");
    p.querySelector("h3")?.focus({ preventScroll: false }); }
}
const panels = {
 books() { panel(`<h3>📚 Coloured books</h3><p>Three books look freshly handled. Press them in some order… <em>(patterns on the floor often speak to shelves)</em></p>
  <div class="bookrow"><button type="button" data-book="red" aria-label="Press the crimson book" style="background:#991b1b">Crimson</button>
  <button type="button" data-book="blue" aria-label="Press the indigo book" style="background:#1e3a5f">Indigo</button>
  <button type="button" data-book="gold" aria-label="Press the gold book" style="background:#d9a514;color:#241a00">Gold</button></div>
  <p class="progress" id="bookProgress" role="status" aria-label="Book sequence progress">${"○ ○ ○"}</p>`);
  document.querySelectorAll("[data-book]").forEach(b => b.onclick = () => { act("press_book", b.dataset.book);
    const el = $("#bookProgress"); if (el) el.textContent =
      [0, 1, 2].map(i => i < s.bookProgress.length || s.flags.compartmentOpen ? "●" : "○").join(" "); }); },
 desk() { let code = ""; panel(`<h3>🗄️ Drawer keypad</h3><p>Three digits — <em>read the clock.</em></p>
  <div class="display" id="disp" role="status" aria-label="Code entered so far">···</div>
  <div class="pad" role="group" aria-label="Keypad">${"123456789C0⌫".split("").map(k =>
    `<button type="button" data-k="${k}" aria-label="${k === "C" ? "Clear code" : k === "⌫" ? "Delete last digit" : "Digit " + k}">${k}</button>`).join("")}</div>
  <p><button type="button" id="tryCode" class="primary" style="width:100%">Unlock</button></p>`);
  document.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { const k = b.dataset.k;
   code = k === "C" ? "" : k === "⌫" ? code.slice(0, -1) : (code + k).slice(0, 3);
   const d = $("#disp"); d.textContent = code.padEnd(3, "·");
   if(!s.flags.drawerOpen) $("#roomDisp").textContent = code.padEnd(3, "·");
   d.setAttribute("aria-label", code ? `Code entered: ${code.split("").join(" ")}` : "Code entered so far: none");
   sfx.key(); });
  $("#tryCode").onclick = () => act("keypad", code); },
 safe() { const ring=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;
    return `<span style="left:${50+42*Math.sin(a)}%;top:${50-42*Math.cos(a)}%">${i}</span>`;}).join("");
  panel(`<h3>🔐 Wall safe dial</h3><p>Three numbers, 0–9. <em>Count the painting's stars.</em></p>
  <div class="bigdial" aria-hidden="true"><div class="ring">${ring}</div><div class="hub" id="dialHub">0 – 0 – 0</div></div>
  <div class="dial">${["First", "Second", "Third"].map((w, i) =>
    `<input id="d${i}" type="number" inputmode="numeric" min="0" max="9" value="0" aria-label="${w} dial number, 0 to 9">`).join("<span aria-hidden=\"true\">–</span>")}</div>
  <p><button type="button" id="trySafe" class="primary" style="width:100%">Turn the dial</button></p>`);
  const sync=()=>{$("#dialHub").textContent=[0,1,2].map(i=>$("#d"+i).value||0).join(" – ");};
  document.querySelectorAll(".dial input").forEach(inp => inp.oninput = () => {
    inp.value = Math.min(9, Math.max(0, +inp.value || 0)); sync(); sfx.key(); });
  $("#trySafe").onclick = () => act("safe_dial", [0, 1, 2].map(i => +$("#d" + i).value)); },
};
document.querySelectorAll(".hot").forEach(b => b.onclick = () => { const a = b.dataset.act; lastHot = b;
  if (panels[a]) return panels[a]();
  panel("");
  if (a === "clock") return act(s.inventory.includes("crank handle") ? "use_crank_clock" : "examine_clock");
  if (a === "painting") return act("examine_painting");
  if (a === "rug") return act("examine_rug");
  if (a === "vent") return act("use_screwdriver_vent");
  if (a === "door") return act(s.inventory.includes("brass key") ? "unlock_door" : "examine_door");
});
$("#hintBtn").onclick = () => act("hint");
$("#soundBtn").onclick = e => { sound = !sound;
  e.currentTarget.setAttribute("aria-pressed", String(sound));
  e.currentTarget.innerHTML = sound ? '<span aria-hidden="true">🔊</span> Sound' : '<span aria-hidden="true">🔇</span> Muted';
  if (sound) sfx.click(); };
$("#resetBtn").onclick = () => location.reload();
addEventListener("keydown", e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "Escape" && $("#panel").innerHTML) { panel(""); lastHot?.focus(); return; }
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")) return; // typing in dial
  if (e.key.toLowerCase() === "h") return act("hint");
  const hot = document.querySelectorAll(".hot")[+e.key - 1]; if (hot) hot.click();
});
timer = setInterval(() => { const sec = ((Date.now() - t0) / 1000) | 0;
 $("#timer").textContent = `${String(sec / 60 | 0).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`; }, 500);
render();
