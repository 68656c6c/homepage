import { draw, nearness } from "./scene.js";
import { hosts, mountHosts } from "./hosts.js";
import { rewrite, current, HEX, DIGITS } from "./meter.js";
import { navigation } from "./nav.js";

const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s) => document.querySelector(s);
let awake = true;

// The first page of a visit draws the scene from its address; the rest of
// the visit keeps that seed, until re-entering the wired picks another.
const scene = $(".scene"), seedOut = $(".seed b");
const pageSeed = [...location.pathname].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 16) % 65536 || 16;
let runs = [];
const spark = async (run) => {
  const spans = [...run], back = Math.random() < 0.3, per = 90 + Math.random() * 700;
  if (back) spans.reverse();
  const path = back ? [{ strokeDashoffset: -1, opacity: 1 }, { strokeDashoffset: 0.12, opacity: 1 }] : [{ strokeDashoffset: 0.12, opacity: 1 }, { strokeDashoffset: -1, opacity: 1 }];
  for (const s of spans) await s.animate(path, { duration: per, easing: "linear" }).finished;
};

// The heart of the machine mostly breathes. Now and then it signals in morse,
// or tears sideways like a radio caught between two stations.
const MORSE = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--.." };
const signals = ["YOU ARE HELPLESS", "THERE IS NOTHING FOR YOU HERE", "SURRENDER", "GIVE UP"];
const heartbeat = async (heart) => {
  const core = heart.parentNode, cx = Number(heart.getAttribute("cx")), cy = Number(heart.getAttribute("cy"));
  const between = (a, b) => a + Math.random() * (b - a);
  const live = () => heart.isConnected;
  const watched = async () => { while (live() && (!awake || document.hidden)) await wait(700); };
  const lit = (on) => { heart.style.opacity = on ? 1 : 0.1; heart.setAttribute("r", on ? 9 : 6); };
  const morse = async () => {
    const unit = 130;
    for (const word of signals[Math.floor(Math.random() * signals.length)].split(" ")) {
      for (const letter of word) {
        for (const mark of MORSE[letter]) { lit(true); await wait(mark === "." ? unit : 3 * unit); lit(false); await wait(unit); }
        await wait(2 * unit);
      }
      await wait(4 * unit);
      if (!live()) return;
    }
  };
  const tear = async () => {
    const ghost = (fill) => { const g = heart.cloneNode(); g.removeAttribute("class"); g.style.cssText = `fill:${fill};stroke:none;opacity:.75;mix-blend-mode:screen`; core.insertBefore(g, heart); return g; };
    const a = ghost("#6fd6d0"), b = ghost("#ff8a80");
    const tri = document.createElementNS("http://www.w3.org/2000/svg", "path");
    tri.setAttribute("d", `M${cx} ${cy - 36}L${cx + 31} ${cy + 18}L${cx - 31} ${cy + 18}Z`);
    tri.style.cssText = "fill:none;stroke:#e9d9c9;stroke-width:1.2;opacity:0";
    core.append(tri);
    for (let i = 0, n = 14 + Math.floor(Math.random() * 16); i < n && live(); i++) {
      const dx = between(-11, 11);
      a.style.transform = `translate(${dx}px, ${between(-1.5, 1.5)}px)`;
      b.style.transform = `translate(${-dx}px, 0)`;
      heart.style.transform = `translate(${between(-3, 3)}px, 0)`;
      heart.style.opacity = Math.random() < 0.2 ? 0 : 1;
      tri.style.opacity = Math.random() < 0.4 ? 0.85 : 0;
      tri.style.transform = `translate(${between(-5, 5)}px, 0)`;
      await wait(between(40, 120));
    }
    a.remove(); b.remove(); tri.remove();
    heart.style.transform = "";
  };
  while (live()) {
    await wait(between(8000, 20000));
    await watched();
    if (!live()) return;
    heart.style.animation = "none";
    await (Math.random() < 0.55 ? morse() : tear());
    heart.style.opacity = ""; heart.style.animation = ""; heart.setAttribute("r", 7);
  }
};
const render = (seed) => {
  if (!scene) return;
  scene.innerHTML = draw(seed, { inner: document.body.classList.contains("is-inner") });
  // a page's first scene just shows its seed; every new one rewrites it
  if (seedOut) {
    const text = `0x${seed.toString(16).padStart(4, "0")}`;
    if (seedOut.dataset.text === undefined) { seedOut.dataset.text = text; seedOut.textContent = text; }
    else rewrite(seedOut, text, { keep: 2, glyphs: HEX, lead: 420, step: 190 });
  }
  const lines = {};
  if (!still) for (const z of scene.querySelectorAll(".zap")) (lines[z.dataset.run] ??= []).push(z);
  runs = Object.values(lines).map((l) => l.sort((a, b) => a.dataset.k - b.dataset.k));
  queueMicrotask(() => hauntAll());
  mountHosts(scene, seed);
  const heart = scene.querySelector(".mach .core .heart");
  if (heart && !still) heartbeat(heart);
  for (const run of runs)
    (async () => {
      await wait(Math.random() * 5000);
      while (run[0].isConnected) {
        if (!document.hidden && awake) await spark(run);
        await wait(3000 + Math.random() * 12000);
      }
    })();
};
const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } } };
hosts(scene);
// One world per visit: the first page's seed carries across the tabs, so
// moving between them does not redraw the sky; re-entering picks a new one.
const visitSeed = Number(store.get("seed")) || pageSeed;
store.set("seed", visitSeed);
render(visitSeed);

$(".reenter")?.addEventListener("click", async () => {
  const seed = 1 + Math.floor(Math.random() * 65535);
  store.set("seed", seed);
  if (still) return render(seed);
  // the frame switches off like a tube, the new world is drawn in the dark
  const off = [{ transform: "scaleY(1)", filter: "brightness(1)" }, { transform: "scaleY(.01)", filter: "brightness(3)" }];
  await scene.animate(off, { duration: 260, easing: "ease-in", fill: "forwards" }).finished;
  render(seed);
  await wait(160);
  scene.getAnimations().forEach((a) => a.cancel());
  scene.animate([...off].reverse(), { duration: 320, easing: "ease-out" });
});

// Every eye looks at the pointer from where it is on screen. Each pupil's
// offset is worked out in that eye's own turned and scaled space, so eyes on
// a spinning wheel or a tilted hoop still converge on the same spot instead
// of all sliding the same way. Refreshed a few times a second, since the
// wheels keep turning under a pointer that isn't moving.
if (!still) {
  let px = null, py = null;
  addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; }, { passive: true });
  document.addEventListener("pointerleave", () => { px = py = null; });
  setInterval(() => {
    if (document.hidden) return;
    const pupils = [...(awake && scene ? scene.querySelectorAll(".mach .pupil") : []), ...document.querySelectorAll(".watch .pupil")];
    for (const pupil of pupils) {
      if (px === null) { pupil.style.transform = ""; continue; }
      const m = pupil.parentNode.getScreenCTM();
      if (!m) continue;
      const p = new DOMPoint(px, py).matrixTransform(m.inverse());
      const cx = +pupil.getAttribute("cx") || 0, cy = +pupil.getAttribute("cy") || 0;
      const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1, reach = +pupil.dataset.reach || 2.6;
      const k = Math.min(1, d / 30) * reach;
      pupil.style.transform = `translate(${((dx / d) * k).toFixed(2)}px, ${((dy / d) * k * 0.7).toFixed(2)}px)`;
    }
  }, 120);
}

// The radio: drifts slowly along the band; the knob tunes it by hand. On a
// station a line comes through, and every wire in the scene sparks at once.
const freq = $(".freq"), knob = $(".knob"), needle = $(".needle"), heard = $(".heard");
if (freq && knob) {
  const lo = 87.5, hi = 108;
  const openers = ["is anyone there?", "hello? can you hear me?", "who's listening?", "are you real?", "say something if you can hear this."];
  const stations = {
    88.9: ["you came back.", "we kept your place.", "it's colder on this side."],
    91.4: ["you shouldn't be on this frequency.", "how did you find this?", "they'll hear you too."],
    93.9: ["the crows count the poles at night.", "sixteen. always sixteen.", "one of them is watching you."],
    96.4: ["stay on the line.", "don't hang up yet.", "keep talking, it helps."],
    98.9: ["present day. present time.", "the clocks here stopped.", "it's always evening on this wire."],
    101.6: ["i hear you.", "be not afraid.", "you're coming through clearer now."],
    104.1: ["we've been waiting for you.", "the wheels are turning.", "leave the light on."],
    106.7: ["no one is supposed to answer.", "sixteen eyes are open.", "if you hear this, the line still works."],
  };
  const voice = $(".voice"), chan = $(".voice .chan"), said = $(".voice .said"), form = $(".voice form"), reply = $(".voice input");
  // a screen reader hears each line once, whole; the typed-out copy is hidden from it
  const live = $(".voice .sr");
  const type = async (el, text) => {
    if (live) live.textContent = text;
    el.setAttribute("aria-hidden", "true");
    // stops if the line is being rewritten (the voice closing over it)
    for (let i = 1; i <= text.length && el.dataset.text === undefined; i++) { el.textContent = text.slice(0, i); await wait(still ? 0 : 32); }
  };
  // Closing: every line spins out, then the box folds shut. Tuning back in
  // while it closes cancels the fold.
  let hushing = 0;
  // the reply line keeps its room while the box is open and fades in and out,
  // so the box never jumps by a line
  const ask = (on) => { form.classList.toggle("asleep", !on); form.inert = !on; if (on) form.hidden = false; };
  // the box's height eases between nothing and its own, so what is under it
  // slides instead of jumping
  const fold = (open) => {
    const h = voice.scrollHeight, shut = { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0 };
    const full = { height: `${h}px`, opacity: 1 };
    voice.style.overflow = "hidden";
    const a = voice.animate(open ? [shut, full] : [full, shut], { duration: open ? 380 : 320, easing: "cubic-bezier(.3,.7,.3,1)" });
    return a.finished.catch(() => {}).finally(() => { voice.style.overflow = ""; });
  };
  const hush = async () => {
    if (!voice || voice.hidden) return;
    const me = ++hushing;
    if (live) live.textContent = "";
    ask(false);
    const lines = [chan, ...said.children].filter((e) => current(e));
    await Promise.all(lines.map((e) => rewrite(e, "", { lead: 60, span: 420 })));
    if (me !== hushing) return;
    if (!still) await fold(false);
    if (me !== hushing) return;
    voice.hidden = true;
    form.hidden = true;
    said.replaceChildren();
  };
  const speak = async (s) => {
    hushing++;
    voice.getAnimations().forEach((a) => a.cancel());
    const opening = voice.hidden;
    voice.hidden = false;
    if (opening && !still) fold(true);
    rewrite(chan, `${s.toFixed(1)} fm`, { glyphs: DIGITS, step: 70 });
    said.replaceChildren();
    ask(false);
    const line = document.createElement("span");
    said.append(line);
    await type(line, openers[Math.floor(Math.random() * openers.length)]);
    if (on === s) ask(true);
  };
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = reply.value.trim(), s = on;
    if (!text || s === undefined) return;
    reply.value = "";
    ask(false);
    const you = document.createElement("span"), them = document.createElement("span");
    you.className = "you";
    you.textContent = `> ${text}`;
    said.append(you, them);
    await wait(still ? 0 : 700);
    const lines = [...stations[s]].sort(() => Math.random() - 0.5);
    await type(them, `${lines[0]} ${lines[1]}`);
    const lost = document.createElement("span");
    lost.className = "lost";
    said.append(lost);
    rewrite(lost, `[carrier lost on ${s.toFixed(1)}]`, { step: 40 });
  });
  const bands = Object.keys(stations).map(Number);
  let f = 88, drift = 0.02, manualUntil = 0, on = null;
  const say = (text) => rewrite(heard, text, { lead: 160, step: 70 });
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
    if (s === undefined) { say(""); hush(); return; }
    const byHand = Date.now() < manualUntil;
    say(byHand ? "carrier found" : "…");
    if (voice && byHand) speak(s);
    for (const run of runs) if (Math.random() < (byHand ? 0.3 : 0.12)) wait(Math.random() * 1600).then(() => spark(run));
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
  knob.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const raw = drag.f + (e.clientX - drag.x - (e.clientY - drag.y)) * 0.03;
    const near = bands.find((b) => Math.abs(b - raw) < 0.25);
    turn(near ?? raw);
  });
  knob.addEventListener("pointerup", () => (drag = null));
  knob.addEventListener("pointercancel", () => (drag = null));
  knob.addEventListener("wheel", (e) => { e.preventDefault(); turn(f + (e.deltaY < 0 ? 0.1 : -0.1)); }, { passive: false });
  knob.addEventListener("keydown", (e) => {
    const step = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1, PageUp: 1, PageDown: -1 }[e.key];
    if (step !== undefined) { e.preventDefault(); turn(f + step); }
    else if (e.key === "Home") { e.preventDefault(); turn(lo); }
    else if (e.key === "End") { e.preventDefault(); turn(hi); }
  });
  show();
  if (!still)
    setInterval(() => {
      if (document.hidden || Date.now() < manualUntil || (voice && !voice.hidden)) return;
      drift = Math.max(-0.03, Math.min(0.03, drift + (Math.random() - 0.5) * 0.006));
      if (f + drift < lo || f + drift > hi) drift = -drift;
      f += drift;
      show();
    }, 300);
}

const clock = $(".clock");
if (clock) {
  const pad = (v) => String(v).padStart(2, "0");
  // a new minute rewrites only the digits that moved
  const tick = () => { const d = new Date(); const text = `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; if (clock.dataset.text === undefined) { clock.dataset.text = text; clock.textContent = text; } else rewrite(clock, text, { changed: true, glyphs: DIGITS, step: 70 }); };
  tick();
  setInterval(tick, 20000);
}


// Every television keeps its own time. After a random wait it does one thing
// at random: changes channel, loses vertical hold, jitters, dims, or switches
// off for a while and comes back somewhere else on the dial.
// What the message channel says. Some of these are plain pleas; the rest nod
// at places and things from Alan Wake 2, Control, Darkwood, Silent Hill 4,
// Death Stranding, Eclipsium, ENA and Ultrakill (names only, no dialogue).
const messages = [
  "HELP ME", "COME FIND ME", "ARE YOU THERE", "DON'T TURN IT OFF", "I CAN SEE YOU", "IT'S STILL ON", "WAKE UP",
  "RETURN", "INITIATION", "THE DARK PLACE", "BRIGHT FALLS", "CAULDRON LAKE", "NIGHT SPRINGS", "WRITE YOUR WAY OUT", "FOLLOW THE LIGHT", "NOT A LAKE",
  "THE OLDEST HOUSE", "FBC CONTAINMENT", "ALTERED ITEM", "THRESHOLD OPEN", "HISS DETECTED", "HOTLINE RINGING", "PANOPTICON", "ASHTRAY MAZE", "AWE IN PROGRESS", "ASTRAL PLANE",
  "DARKWOOD", "THE HIDEOUT", "SILENT FOREST", "OLD WOODS", "DRY MEADOW", "THE TRADER", "NIGHT IS COMING",
  "ROOM 302", "THE HOLE", "SOUTH ASHFIELD", "21 SACRAMENTS", "THE DOOR IS CHAINED",
  "CHIRAL NETWORK", "TIMEFALL", "THE BEACH", "BRIDGES", "KNOT CITY", "STRAND", "PORTER 16",
  "ECLIPSIUM", "FOLLOW THE ECLIPSE",
  "ENA", "AUCTION DAY", "EXTINCTION PARTY", "TEMPTATION STAIRWAY", "DREAM BBQ", "LONELY DOOR",
  "ULTRAKILL", "V1", "CYBER GRIND", "LAYER 7", "P-RANK", "PRELUDE", "GABRIEL",
];
const transmit = (tv) => {
  const spans = tv.querySelectorAll(".msg tspan");
  if (!spans.length) return;
  const words = messages[Math.floor(Math.random() * messages.length)].split(" "), lines = [];
  for (const word of words) {
    if (lines.length && (lines.at(-1) + " " + word).length <= 9 && lines.length <= 3) lines[lines.length - 1] += " " + word;
    else lines.push(word);
  }
  const top = -54 - (Math.min(lines.length, 3) - 1) * 6;
  spans.forEach((s, i) => { s.textContent = lines[i] ?? ""; s.setAttribute("y", top + i * 12); });
};
const haunt = (tv) => {
  const pick = () => { tv.dataset.ch = (Number(tv.dataset.ch) + 1 + Math.floor(Math.random() * 23)) % 24; transmit(tv); };
  const briefly = async (cls, ms) => { tv.classList.add(cls); await wait(ms); if (!(cls === "off" && tv.dataset.held)) tv.classList.remove(cls); };
  (async () => {
    await wait(Math.random() * 6000);
    while (tv.isConnected) {
      if (!document.hidden && awake && !tv.dataset.held) {
        const r = Math.random();
        if (tv.dataset.ch === "18" && r < 0.6) { await briefly("jitter", 480); transmit(tv); }
        else if (r < 0.34) { await briefly("switching", 110); pick(); }
        else if (r < 0.5) await briefly("rolling", 1500);
        else if (r < 0.66) await briefly("jitter", 960);
        else if (r < 0.78) await briefly("dim", 1200 + Math.random() * 2500);
        else if (r < 0.9) { await briefly("off", 1200 + Math.random() * 4000); pick(); await briefly("switching", 140); }
        else { for (let i = 0; i < 4; i++) { pick(); await briefly("switching", 90); await wait(160); } }
      }
      await wait(1800 + Math.random() * 9000);
    }
  })();
};
// the square on channel six wanders: a new random spot, at a new speed, each time
const wander = async (ball) => {
  let x = Math.random() * 66, y = Math.random() * 58;
  while (ball.isConnected) {
    // only when its channel is the one showing, and the frame is in view
    if (ball.closest(".tv").dataset.ch !== "6" || !awake || document.hidden) { await wait(900); continue; }
    const nx = Math.random() * 66, ny = Math.random() * 58, ms = 250 + Math.random() * 1100;
    await ball.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${nx}px, ${ny}px)` }], { duration: ms, easing: Math.random() < 0.5 ? "linear" : "ease-in-out" }).finished;
    ball.style.transform = `translate(${nx}px, ${ny}px)`;
    x = nx; y = ny;
    if (Math.random() < 0.25) await wait(200 + Math.random() * 900);
  }
};
const hauntAll = () => { if (!still && scene) { scene.querySelectorAll(".tv").forEach((tv) => { transmit(tv); haunt(tv); }); scene.querySelectorAll(".tv .ball").forEach(wander); } };

// Panels arrive as they scroll into view; a thin line shows how far you've read.
document.documentElement.classList.add("js");
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("seen"); seen.unobserve(e.target); }
}, { rootMargin: "0px 0px -8% 0px" });
const read = () => { if ($(".progress")) document.documentElement.style.setProperty("--read", Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(3)); };
addEventListener("scroll", read, { passive: true });

// What each page brings under the header: run on load and after every swap.
const page = () => {
  document.querySelectorAll(".panel:not(.seen)").forEach((p) => seen.observe(p));
  read();
  window.renderDiagrams?.();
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
};
page();

// Links inside the site swap the page under the header instead of loading
// it afresh. Between the home page and the rest the frame changes height
// and the scene is redrawn for it, under a quick dip to dark.
navigation({
  main: $("#main"),
  before: async ({ changed }) => {
    if (!changed || !scene) return;
    if (!still) await scene.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
    render(Number(store.get("seed")) || pageSeed);
    if (!still) { scene.getAnimations().forEach((a) => a.cancel()); scene.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: "ease-out" }); }
  },
  after: page,
});

// The star-eyes travel round their tilted hoops. On the far half of a hoop an
// eye is smaller and dimmer and sits behind the wheels; coming round
// the near half it grows and its near twin fades in over them.
const place = (el, t) => {
  const rx = +el.dataset.rx, ry = +el.dataset.ry, tilt = (+el.dataset.tilt * Math.PI) / 180;
  const p = +el.dataset.p + (t / (+el.dataset.period * 1000)) * Math.PI * 2;
  const ex = rx * Math.cos(p), ey = ry * Math.sin(p), depth = Math.sin(p);
  const x = 800 + ex * Math.cos(tilt) - ey * Math.sin(tilt), y = 228 + ex * Math.sin(tilt) + ey * Math.cos(tilt);
  el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(1 + depth * 0.32).toFixed(3)})`);
  if (el.classList.contains("near")) el.style.opacity = nearness(depth).toFixed(2);
};
// Everything in the frame rests while the frame is scrolled out of view or
// the tab is hidden: the orbit loop stops and the CSS animations are paused.
if (scene && !still) {
  let orbiters = [], looping = false;
  const frame = (t) => {
    if (!awake || document.hidden) { looping = false; return; }
    if (!orbiters[0]?.isConnected) orbiters = [...scene.querySelectorAll(".orbiter")];
    for (const el of orbiters) place(el, t);
    requestAnimationFrame(frame);
  };
  const wake = () => { if (!looping && awake && !document.hidden) { looping = true; requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => {
    awake = e.isIntersecting;
    scene.classList.toggle("asleep", !awake);
    wake();
  }).observe(scene);
  document.addEventListener("visibilitychange", wake);
  wake();
}

// The knobs on each television work. Top: power. Bottom: next channel. A set
// you have switched off stays off until you turn it on again.
scene?.addEventListener("click", (e) => {
  const hit = e.target.closest?.(".hit"), tv = hit?.closest(".tv");
  if (!tv) return;
  if (hit.classList.contains("power")) {
    const off = tv.classList.toggle("off");
    if (off) tv.dataset.held = "1"; else delete tv.dataset.held;
  } else {
    tv.classList.remove("off");
    delete tv.dataset.held;
    tv.dataset.ch = (Number(tv.dataset.ch) + 1) % 24;
    transmit(tv);
    tv.classList.add("switching");
    setTimeout(() => tv.classList.remove("switching"), 120);
  }
});
