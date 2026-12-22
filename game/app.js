import { createState, interact, LOCKS } from "./logic.js";
let s = createState(), sound = true, t0 = Date.now(), timer = null;
const $ = q => document.querySelector(q);
const ICONS = { screwdriver:"🪛 screwdriver", note:"📜 note", "crank handle":"🕹️ crank handle", "brass key":"🗝️ brass key" };
// decorative books
const cols=["#7f1d2d","#1e3a5f","#b8860b","#14532d","#581c87","#7c2d12","#155e75","#831843"];
let bh="";for(let r=0;r<3;r++)for(let i=0;i<9;i++){const x=262+i*19,h=52+((i*37+r*13)%38);
 bh+=`<rect x="${x}" y="${[240,340,420][r]-h}" width="15" height="${h}" fill="${cols[(i+r*3)%8]}" stroke="#0006"/>`;}
$("#books").innerHTML=bh;
function beep(f=660,d=.09){if(!sound)return;try{const c=beep.c??=new AudioContext(),o=c.createOscillator(),g=c.createGain();
 o.frequency.value=f;g.gain.setValueAtTime(.12,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);
 o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+d);}catch{}}
function render(msg){
  $("#log").innerHTML=s.log.map(m=>`<p>${m}</p>`).join("");$("#log").scrollTop=1e6;
  $("#moves").textContent=`Moves ${s.moves}`;
  $("#locks").innerHTML=LOCKS.map(l=>{const d=l.done(s);
    return `<li class="${d?"done":""}">${d?"🔓":"🔒"} ${l.label}${d?' <span class="open">✓ open</span>':""}</li>`;}).join("");
  $("#inventory").innerHTML=s.inventory.length?s.inventory.map(i=>`<span class="item">${ICONS[i]||i}</span>`).join(""):"<em>empty pockets…</em>";
  if(msg)beep(s.flags.won?880:msg.includes("Wrong")||msg.includes("buzzes")?180:620);
  if(s.flags.won){clearInterval(timer);$("#win").hidden=false;
    $("#winStats").textContent=`Escaped in ${$("#timer").textContent} · ${s.moves} moves · ${s.hintsUsed} hints`;}
}
const act=(a,arg)=>render(interact(s,a,arg));
function panel(html){$("#panel").innerHTML=html;}
const panels={
 books(){panel(`<h3>📚 Coloured books</h3><p>Three books look freshly handled. Press them in some order… <em>(patterns on the floor often speak to shelves)</em></p>
  <div class="bookrow"><button data-book="red" style="background:#991b1b">Crimson</button>
  <button data-book="blue" style="background:#1e3a5f">Indigo</button>
  <button data-book="gold" style="background:#d9a514;color:#241a00">Gold</button></div>`);
  document.querySelectorAll("[data-book]").forEach(b=>b.onclick=()=>act("press_book",b.dataset.book));},
 desk(){let code="";panel(`<h3>🗄️ Drawer keypad</h3><p>Three digits — <em>read the clock.</em></p><div class="display" id="disp">···</div>
  <div class="pad">${"123456789C0⌫".split("").map(k=>`<button data-k="${k}">${k}</button>`).join("")}</div>
  <p><button id="tryCode" class="primary" style="width:100%">Unlock</button></p>`);
  document.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;
   code=k==="C"?"":k==="⌫"?code.slice(0,-1):(code+k).slice(0,3);$("#disp").textContent=code.padEnd(3,"·");beep(500,.05);});
  $("#tryCode").onclick=()=>act("keypad",code);},
 safe(){panel(`<h3>🔐 Wall safe dial</h3><p>Three numbers, 0–9. The painting knows.</p>
  <div class="dial"><input id="d0" type="number" min="0" max="9" value="0">–
  <input id="d1" type="number" min="0" max="9" value="0">–<input id="d2" type="number" min="0" max="9" value="0"></div>
  <p><button id="trySafe" class="primary" style="width:100%">Turn the dial</button></p>`);
  $("#trySafe").onclick=()=>act("safe_dial",[0,1,2].map(i=>+$("#d"+i).value));},
};
document.querySelectorAll(".hot").forEach(b=>b.onclick=()=>{const a=b.dataset.act;
  if(panels[a])return panels[a]();
  panel("");
  if(a==="clock")return act(s.inventory.includes("crank handle")?"use_crank_clock":"examine_clock");
  if(a==="painting")return act("examine_painting");
  if(a==="rug")return act("examine_rug");
  if(a==="vent")return act("use_screwdriver_vent");
  if(a==="door")return act(s.inventory.includes("brass key")?"unlock_door":"examine_door");
});
$("#hintBtn").onclick=()=>act("hint");
$("#soundBtn").onclick=e=>{sound=!sound;e.target.textContent=sound?"🔊 Sound":"🔇 Muted";};
$("#resetBtn").onclick=()=>location.reload();
addEventListener("keydown",e=>{if(e.key.toLowerCase()==="h")act("hint");
 const i=+e.key-1,hot=document.querySelectorAll(".hot")[i];if(hot)hot.click();});
timer=setInterval(()=>{const sec=((Date.now()-t0)/1000)|0;
 $("#timer").textContent=`${String(sec/60|0).padStart(2,"0")}:${String(sec%60).padStart(2,"0")}`;},500);
render();
