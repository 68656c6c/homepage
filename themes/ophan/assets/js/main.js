import { draw } from "./scene.js";

const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s) => document.querySelector(s);

// Each page has its own scene: the seed comes from its address, unless this
// visit re-entered the wired, which picks one at random for the session.
const scene = $(".scene"), seedOut = $(".seed b");
const pageSeed = [...location.pathname].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 16) % 65536 || 16;
let runs = [];
const spark = async (run) => {
  const spans = [...run.children], back = Math.random() < 0.3, per = 90 + Math.random() * 700;
  if (back) spans.reverse();
  const path = back ? [{ strokeDashoffset: -1, opacity: 1 }, { strokeDashoffset: 0.12, opacity: 1 }] : [{ strokeDashoffset: 0.12, opacity: 1 }, { strokeDashoffset: -1, opacity: 1 }];
  for (const s of spans) await s.animate(path, { duration: per, easing: "linear" }).finished;
};
const render = (seed) => {
  if (!scene) return;
  scene.innerHTML = draw(seed);
  if (seedOut) seedOut.textContent = `0x${seed.toString(16).padStart(4, "0")}`;
  runs = still ? [] : [...scene.querySelectorAll(".run")];
  for (const run of runs)
    (async () => {
      await wait(Math.random() * 5000);
      while (run.isConnected) {
        if (!document.hidden) await spark(run);
        await wait(3000 + Math.random() * 12000);
      }
    })();
};
render(Number(sessionStorage.getItem("seed")) || pageSeed);

$(".reenter")?.addEventListener("click", async () => {
  const seed = 1 + Math.floor(Math.random() * 65535);
  sessionStorage.setItem("seed", seed);
  if (still) return render(seed);
  // the frame switches off like a tube, the new world is drawn in the dark
  const off = [{ transform: "scaleY(1)", filter: "brightness(1)" }, { transform: "scaleY(.01)", filter: "brightness(3)" }];
  await scene.animate(off, { duration: 260, easing: "ease-in", fill: "forwards" }).finished;
  render(seed);
  await wait(160);
  scene.getAnimations().forEach((a) => a.cancel());
  scene.animate([...off].reverse(), { duration: 320, easing: "ease-out" });
});

// the eyes follow the pointer, a little and late
if (!still)
  addEventListener("pointermove", (e) => {
    const root = document.documentElement.style;
    root.setProperty("--lx", ((e.clientX / innerWidth) * 2 - 1).toFixed(2));
    root.setProperty("--ly", ((e.clientY / innerHeight) * 2 - 1).toFixed(2));
  }, { passive: true });

// The radio: drifts slowly along the band; the knob tunes it by hand. On a
// station a line comes through, and every wire in the scene sparks at once.
const freq = $(".freq"), knob = $(".knob"), needle = $(".needle"), heard = $(".heard");
if (freq && knob) {
  const lo = 87.5, hi = 108;
  const stations = {
    88.9: ["you came back.", "we kept your place."],
    91.4: ["you shouldn't be on this frequency.", "how did you find this?"],
    93.9: ["the crows count the poles at night.", "sixteen. always sixteen."],
    96.4: ["stay on the line.", "don't hang up yet."],
    98.9: ["present day. present time.", "it's always evening on this wire."],
    101.6: ["i hear you.", "be not afraid."],
    104.1: ["we've been waiting for you.", "the wheels are turning."],
    106.7: ["is anyone there?", "sixteen eyes are open."],
  };
  const bands = Object.keys(stations).map(Number);
  let f = 88, drift = 0.02, manualUntil = 0, on = null, typing;
  const say = (text) => {
    clearInterval(typing);
    let i = 0;
    typing = setInterval(() => { heard.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(typing); }, 45);
  };
  const show = () => {
    freq.textContent = f.toFixed(1);
    const at = (f - lo) / (hi - lo);
    needle.style.setProperty("--at", `${at * 100}%`);
    knob.style.setProperty("--turn", `${at * 300 - 150}deg`);
    knob.setAttribute("aria-valuenow", f.toFixed(1));
    knob.setAttribute("aria-valuetext", `${f.toFixed(1)} megahertz`);
    const s = bands.find((b) => Math.abs(b - f) < 0.05);
    if (s === on) return;
    on = s;
    document.documentElement.classList.toggle("tuned", s !== undefined);
    if (s === undefined) { clearInterval(typing); heard.textContent = ""; return; }
    say(stations[s][Math.floor(Math.random() * stations[s].length)]);
    for (const run of runs) if (Math.random() < 0.6) spark(run);
  };
  const turn = (to) => {
    manualUntil = Date.now() + 30000;
    const from = f, dest = Math.min(hi, Math.max(lo, Math.round(to * 10) / 10));
    const hit = bands.filter((b) => b !== from && (b - from) * (b - dest) <= 0).sort((a, b) => Math.abs(a - from) - Math.abs(b - from))[0];
    f = hit ?? dest;
    show();
  };
  let drag = null;
  knob.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, f }; knob.setPointerCapture(e.pointerId); });
  knob.addEventListener("pointermove", (e) => drag && turn(drag.f + (e.clientX - drag.x - (e.clientY - drag.y)) * 0.05));
  knob.addEventListener("pointerup", () => (drag = null));
  knob.addEventListener("wheel", (e) => { e.preventDefault(); turn(f + (e.deltaY < 0 ? 0.1 : -0.1)); }, { passive: false });
  knob.addEventListener("keydown", (e) => {
    const step = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1, PageUp: 1, PageDown: -1 }[e.key];
    if (step !== undefined) { e.preventDefault(); turn(f + step); }
  });
  show();
  if (!still)
    setInterval(() => {
      if (document.hidden || Date.now() < manualUntil) return;
      drift = Math.max(-0.03, Math.min(0.03, drift + (Math.random() - 0.5) * 0.006));
      if (f + drift < lo || f + drift > hi) drift = -drift;
      f += drift;
      show();
    }, 300);
}

const clock = $(".clock");
if (clock) {
  const pad = (v) => String(v).padStart(2, "0");
  const tick = () => { const d = new Date(); clock.textContent = `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  tick();
  setInterval(tick, 20000);
}

const input = $("[data-filter]");
if (input) {
  const rows = [...document.querySelectorAll(input.dataset.filter)], empty = $(".empty");
  input.addEventListener("input", () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const row of rows) { row.hidden = !words.every((w) => row.dataset.search.includes(w)); if (!row.hidden) shown++; }
    if (empty) empty.hidden = shown > 0;
  });
}
