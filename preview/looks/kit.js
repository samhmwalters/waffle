// Shared bits for the look mock-ups: the pretend round, the clock, and the timing helpers.
// Each look (shifty.html, smackdown.html, daily.html) defines LOOK = { scene: () => html } and calls start().
const Q = new URLSearchParams(location.search);
const TV = Q.has("tv");
document.documentElement.className = TV ? "tv" : "phone";

// ?box pins the phone to 390 wide, for screenshots
if (Q.has("box")) document.documentElement.style.cssText = "width:390px;height:800px;overflow:hidden;transform:translateZ(0)";

const PLAYERS = ["Sam", "Grant", "Uri", "Ben", "Joel"]; // Joel is the Dasher, the phone is Sam's
const CODE = "FIBS";
const WORD = "Snollygoster";
const ASK = "What does this word mean?";
const CATS = ["Words", "Acronyms", "Dates", "Movies", "People", "Random"];
const VOTES = { Words: ["Grant", "Ben", "Sam"], Movies: ["Uri"], People: ["Joel"] };
const ANS = [
  { t: "Someone who claps when the plane lands.", by: "Grant", got: ["Ben", "Uri"] },
  { t: "The noise a man makes getting out of a low sofa.", by: "Ben", got: [] },
  { t: "A clever person who can't be trusted, usually a politician.", real: true, got: ["Sam"] },
  { t: "A trouser accident you blame on the dog.", by: "Uri", got: ["Grant"] },
  { t: "A man who reads the whole menu out loud.", by: "Sam", got: [] },
];
// before → after this round, so the race has two overtakes
const BOARD = [
  { n: "Sam", from: 8, to: 10, a: 0, b: 0 },
  { n: "Grant", from: 6, to: 8, a: 2, b: 1 },
  { n: "Ben", from: 7, to: 7, a: 1, b: 2 },
  { n: "Uri", from: 3, to: 5, a: 4, b: 3 },
  { n: "Joel", from: 4, to: 4, a: 3, b: 4 },
];
const CLOCKS = { cats: [26, 30], tie: [26, 30], write: [168, 180], hurry: [9, 180], vote: [84, 90], bet: [118, 180] }; // seconds left, out of

let timers = [], scene = "", clockEnd = 0, clockAll = 1;
const at = (ms, fn) => timers.push(setTimeout(fn, ms));
const snd = (name, tap) => { try { parent !== window && parent.sfx && parent.sfx(name, TV, tap); } catch (e) {} };
const app = () => document.getElementById("app");
const letters = (w, cls = "") => [...w].map((c, i) => `<b class="${cls}" style="--i:${i}">${c === " " ? "&nbsp;" : c}</b>`).join("");

function draw(name) {
  timers.forEach(clearTimeout); timers = [];
  scene = name;
  document.body.dataset.scene = name;
  const c = CLOCKS[name];
  clockEnd = c ? Date.now() + c[0] * 1000 + 400 : 0; clockAll = c ? c[1] : 1;
  app().innerHTML = LOOK[name]();
  // data-at="900" puts class "in" on that element 900ms in; data-snd plays with it
  app().querySelectorAll("[data-at]").forEach(el => at(+el.dataset.at, () => { el.classList.add("in"); if (el.dataset.snd) snd(el.dataset.snd); }));
  // data-shake="900" shakes the whole screen
  app().querySelectorAll("[data-shake]").forEach(el => at(+el.dataset.shake, () => { const a = app(); a.classList.remove("shake"); void a.offsetWidth; a.classList.add("shake"); }));
  tickClock();
  if (window.LOOK_AFTER) LOOK_AFTER(name);
}

let pending = 0;
function go(name) {
  const w = document.getElementById("wipe");
  if (!scene || !w) return draw(name);
  if (window.WIPE_SET) WIPE_SET(name, w); // a look can put its own headline on the way past
  w.classList.remove("go"); void w.offsetWidth; w.classList.add("go"); snd("whoosh");
  timers.forEach(clearTimeout); timers = [];
  clearTimeout(pending); pending = setTimeout(() => draw(name), window.WIPE_AT || 330); // only the latest press counts
}

let lastSec = -1;
function tickClock() {
  if (!clockEnd) return;
  const left = Math.max(0, (clockEnd - Date.now()) / 1000), s = Math.floor(left);
  document.documentElement.style.setProperty("--t", (left / clockAll).toFixed(4));
  if (s === lastSec) return;
  lastSec = s;
  document.querySelectorAll("[data-clock]").forEach(el => {
    el.textContent = el.dataset.clock === "s" ? s : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
  });
  if (scene === "hurry" && s > 0) snd("tick");
}
setInterval(tickClock, 100);

// Anything with data-tap can be pressed. data-tap="one" means only one in its group at a time.
document.addEventListener("click", e => {
  const el = e.target.closest("[data-tap]");
  if (!el) return;
  if (el.dataset.tap === "one") el.parentElement.querySelectorAll(".on").forEach(x => x.classList.remove("on"));
  el.classList.add("on"); snd("pop", true);
  const next = el.dataset.go; if (next && parent !== window && parent.jump) parent.jump(next);
});

function start() {
  document.fonts.ready.then(() => draw(Q.get("scene") || "home"));
}
