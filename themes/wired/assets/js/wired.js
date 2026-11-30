import { draw } from "./backdrop.js";

// Sparks and the radio in the backdrop and status bar, the terminals they
// open, the clock, and the filter on the blog list.
const clock = document.querySelector(".clock");
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let hello = () => {};

// Sparks: each wire line in the backdrop is a run of spans. Every run waits
// a random while, then sends a spark along itself, near to far or back,
// at its own speed: a slow crawl one time, a snap the next.
const spark = async (run) => {
  const spans = [...run.children];
  const back = Math.random() < 0.3;
  if (back) spans.reverse();
  const per = 80 + Math.random() * 900;
  const path = back ? [{ strokeDashoffset: -1, opacity: 1 }, { strokeDashoffset: 0.1, opacity: 1 }] : [{ strokeDashoffset: 0.1, opacity: 1 }, { strokeDashoffset: -1, opacity: 1 }];
  for (const s of spans) await s.animate(path, { duration: per, easing: "linear" }).finished;
};
let runs = [];
const startSparks = () => {
  runs = still ? [] : [...document.querySelectorAll(".backdrop .run")];
  for (const run of runs) {
    (async () => {
      await wait(Math.random() * 6000);
      // a redrawn scene replaces the run; the old loop ends with it
      while (run.isConnected) {
        if (!document.hidden) await spark(run);
        await wait(2000 + Math.random() * 14000);
      }
    })();
  }
};
const burst = () => {
  for (const run of runs) if (Math.random() < 0.25) spark(run);
};

// The scene: seed 16 unless this session re-entered the wired.
let backdrop = document.querySelector(".backdrop");
const seedLabel = document.querySelector(".margin .seed");
const render = (seed) => {
  if (!backdrop) return;
  backdrop.innerHTML = draw(seed);
  if (seedLabel) seedLabel.textContent = `seed ${seed}`;
  startSparks();
};
render(Number(sessionStorage.getItem("wired-seed")) || 16);

// "re-enter the wired": the page switches off like a CRT, collapsing to a
// line and then a point. Behind it, the new world is already drawn in a layer
// under the old one, and the old one fades away while the screen is dark,
// so when the page comes back on the new world is simply there.
const reenter = document.querySelector(".reenter");
if (reenter && backdrop) {
  reenter.addEventListener("click", async () => {
    const seed = 1 + Math.floor(Math.random() * 65535);
    sessionStorage.setItem("wired-seed", seed);
    if (still) return render(seed);
    reenter.disabled = true;

    const old = backdrop;
    const next = old.cloneNode(false);
    next.innerHTML = draw(seed);
    old.before(next);
    backdrop = next;
    if (seedLabel) seedLabel.textContent = `seed ${seed}`;
    old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 200, easing: "ease-in-out", fill: "forwards" })
      .finished.then(() => { old.remove(); startSparks(); });

    // each layer collapses toward the middle of the screen on its own; a
    // transform on <body> would unpin the fixed elements and make them jump
    const layers = [...document.querySelectorAll(".margin, .site-header, main, .site-footer, .term")];
    for (const el of layers) {
      const box = el.getBoundingClientRect();
      el.style.transformOrigin = `${innerWidth / 2 - box.left}px ${innerHeight / 2 - box.top}px`;
    }
    const play = (frames, options) => Promise.all(layers.map((el) => el.animate(frames, options).finished));
    await play([
      { transform: "scale(1, 1)", filter: "brightness(1)" },
      { transform: "scale(1, .006)", filter: "brightness(3)", offset: 0.55 },
      { transform: "scale(0, .004)", filter: "brightness(6)" },
    ], { duration: 420, easing: "ease-in", fill: "forwards" });
    await wait(500);
    const coming = play([
      { transform: "scale(0, .004)", filter: "brightness(6)" },
      { transform: "scale(1, .006)", filter: "brightness(3)", offset: 0.35 },
      { transform: "scale(1, 1.02)", filter: "brightness(1.4)", offset: 0.8 },
      { transform: "scale(1, 1)", filter: "brightness(1)" },
    ], { duration: 520, easing: "ease-out" });
    for (const el of layers) el.getAnimations().filter((a) => a.effect.getKeyframes().length === 3).forEach((a) => a.cancel());
    await coming;
    for (const el of layers) el.style.transformOrigin = "";
    reenter.disabled = false;
    sessionStorage.removeItem("wired-hello");
    setTimeout(hello, 600);
    document.documentElement.classList.add("interfere");
    setTimeout(() => document.documentElement.classList.remove("interfere"), 420);
  });
}

// A terminal window: types its lines out, can ask for one reply, closes on
// its button or Escape. One per name; opening it again brings it back.
const terminals = {};
const terminal = (name, title, lines, ask) => {
  terminals[name]?.remove();
  const el = document.createElement("section");
  el.className = `term term-${name}`;
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", title);
  const bar = document.createElement("header");
  const label = document.createElement("span");
  label.textContent = title;
  const close = document.createElement("button");
  close.type = "button";
  close.className = "term-x";
  close.setAttribute("aria-label", `close ${title}`);
  close.textContent = "×";
  const out = document.createElement("pre");
  out.setAttribute("aria-live", "polite");
  bar.append(label, close);
  el.append(bar, out);
  document.body.append(el);
  terminals[name] = el;

  let closed = false;
  const shut = () => {
    closed = true;
    el.classList.add("closing");
    setTimeout(() => el.remove(), still ? 0 : 180);
    if (terminals[name] === el) delete terminals[name];
    el.dispatchEvent(new Event("closed"));
  };
  close.addEventListener("click", shut);
  el.addEventListener("keydown", (e) => e.key === "Escape" && shut());

  const type = async (text, cls) => {
    const line = document.createElement("span");
    if (cls) line.className = cls;
    out.append(line, "\n");
    if (still) { line.textContent = text; return; }
    for (let i = 1; i <= text.length && !closed; i++) {
      line.textContent = text.slice(0, i);
      await wait(text[i - 1] === "." ? 140 : 28);
    }
    await wait(260);
  };
  (async () => {
    for (const l of lines) { if (closed) return; await type(...[].concat(l)); }
    if (!ask || closed) return;
    const form = document.createElement("form");
    const input = document.createElement("input");
    input.setAttribute("aria-label", "reply");
    input.maxLength = 60;
    input.autocomplete = "off";
    form.append(">", input);
    el.append(form);
    input.focus({ preventScroll: true });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const said = input.value.trim();
      if (!said) return;
      form.remove();
      await type(`> ${said}`, "you");
      for (const l of ask(said)) { if (closed) return; await type(...[].concat(l)); }
    });
  })();
  return el;
};

// The radio wanders the FM band. Every 16 to 30 seconds it glides onto a
// station, the screen breaks up for a moment and a few words come through.
// The knob takes it off autopilot; tuning in by hand opens a terminal.
const tuner = document.querySelector(".tuner");
const knob = document.querySelector(".knob");
if (tuner) {
  const freq = tuner.querySelector(".freq");
  const needle = tuner.querySelector(".needle");
  const heard = tuner.querySelector(".heard");
  const lo = 87.5, hi = 108.0;
  // things the radio says when it catches something on its own
  const voices = [
    "is anyone there", "still listening", "the line is open", "16 poles, 16 seconds",
    "you are connected", "signal found", "keep the dial here", "can you hear the hum",
    "the crows are counting", "present day, present time", "don't change the channel",
    "someone is on the wire", "it's late where we are", "come closer", "we never left", "turn it up",
  ];
  // 8 stations spread across the band, each with its own things to say
  const stations = {
    88.9: ["you came back.", "we kept your place.", "it's colder on this side.", "your name is still on the list."],
    91.4: ["you shouldn't be on this frequency.", "turn it off. please.", "how did you find this?", "they'll hear you too."],
    93.9: ["the crows count the poles at night.", "sixteen. always sixteen.", "they never land on the seventeenth.", "one of them is watching you."],
    96.4: ["stay on the line.", "don't hang up yet.", "we're almost through.", "keep talking, it helps."],
    98.9: ["present day. present time.", "what day is it where you are?", "the clocks here stopped.", "it's always evening on this wire."],
    101.6: ["i hear you.", "you sound further away than before.", "say it again, slower.", "you're coming through clearer now."],
    104.1: ["we've been waiting for you.", "the others are already here.", "leave the light on.", "don't look at the streetlights too long."],
    106.7: ["no one is supposed to answer.", "this is a recording. isn't it?", "...hello?", "if you hear this, the line still works."],
  };
  const bands = Object.keys(stations).map(Number);
  const near = (x) => bands.find((s) => Math.abs(s - x) < 0.05);
  let f = 88.0, target = null, locked = false, manualUntil = 0, lastCaught = null;

  // Closing in on a station the signal starts breaking through: static rises,
  // the colours split, the wires shake. On the station itself it settles.
  const root = document.documentElement.style;
  const settle = () => { root.setProperty("--near", 0); root.setProperty("--jx", 0); };
  const show = () => {
    freq.textContent = f.toFixed(1);
    needle.style.setProperty("--at", `${((f - lo) / (hi - lo)) * 100}%`);
    if (knob) {
      knob.style.setProperty("--turn", `${((f - lo) / (hi - lo)) * 300 - 150}deg`);
      knob.setAttribute("aria-valuenow", f.toFixed(1));
      knob.setAttribute("aria-valuetext", `${f.toFixed(1)} megahertz`);
    }
    if (still) return;
    const gap = Math.min(...bands.map((s) => Math.abs(s - f)));
    if (gap < 0.05 || tuner.classList.contains("locked")) return settle();
    const p = Math.max(0, 1 - gap / 1.2) ** 1.5;
    root.setProperty("--near", p.toFixed(3));
    // a slow sway rather than a random shake
    root.setProperty("--jx", (Math.sin(Date.now() / 400) * p * 4).toFixed(1));
  };
  const interfere = () => {
    document.documentElement.classList.add("interfere");
    burst();
    setTimeout(() => document.documentElement.classList.remove("interfere"), 420);
  };
  const say = (text) => {
    let i = 0;
    const type = setInterval(() => {
      heard.textContent = text.slice(0, ++i);
      if (i >= text.length) clearInterval(type);
    }, 55);
  };
  const release = () => {
    heard.textContent = "";
    tuner.classList.remove("locked");
    locked = false;
    target = null;
  };
  const lock = () => {
    locked = true;
    tuner.classList.add("locked");
    settle();
    interfere();
    say(voices[Math.floor(Math.random() * voices.length)]);
    setTimeout(() => {
      release();
      if (Math.random() < 0.5) interfere();
      schedule();
    }, 4200);
  };
  const schedule = () => setTimeout(() => {
    if (Date.now() > manualUntil) target = pick(bands);
    else schedule();
  }, 16000 + Math.random() * 14000);

  // tuned by hand onto a station: the signal opens a terminal and asks
  // tuned by hand onto a station: the signal opens a terminal and asks
  const openers = ["is anyone there?", "hello? can you hear me?", "who's listening?", "is this thing on?", "are you real?", "say something if you can hear this."];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const catchSignal = (s) => {
    if (lastCaught === s && terminals.signal) return;
    lastCaught = s;
    tuner.classList.add("locked");
    settle();
    if (!still) interfere();
    say(pick(voices));
    terminal("signal", `${s.toFixed(1)} FM`, [
      [`carrier found on ${s.toFixed(1)} MHz`, "sys"],
      ["...", "sys"],
      pick(openers),
    ], () => {
      const said = [...stations[s]].sort(() => Math.random() - 0.5).slice(0, 2);
      return ["...", said[0], ["...", "sys"], said[1], [`[carrier lost on ${s.toFixed(1)}]`, "sys"]];
    }).addEventListener("closed", () => { lastCaught = null; });
  };
  const turn = (to) => {
    manualUntil = Date.now() + 30000;
    target = null;
    const from = f;
    const to2 = Math.min(hi, Math.max(lo, Math.round(to * 10) / 10));
    // a station the dial passes over on its way catches it, so a quick
    // drag can't sweep straight past one
    const s = Object.keys(stations).map(Number)
      .filter((x) => x !== from && (x - from) * (x - to2) <= 0)
      .sort((a, b) => Math.abs(a - from) - Math.abs(b - from))[0];
    f = s ?? to2;
    if (s !== undefined) { show(); catchSignal(s); }
    else { if (tuner.classList.contains("locked")) release(); lastCaught = null; show(); }
  };

  if (knob) {
    let drag = null;
    knob.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY, f };
      knob.setPointerCapture(e.pointerId);
      knob.classList.add("held");
    });
    knob.addEventListener("pointermove", (e) => {
      if (drag) turn(drag.f + ((e.clientX - drag.x) - (e.clientY - drag.y)) * 0.05);
    });
    const letGo = () => { drag = null; knob.classList.remove("held"); };
    knob.addEventListener("pointerup", letGo);
    knob.addEventListener("pointercancel", letGo);
    knob.addEventListener("wheel", (e) => { e.preventDefault(); turn(f + (e.deltaY < 0 ? 0.1 : -0.1)); }, { passive: false });
    knob.addEventListener("keydown", (e) => {
      const step = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1, PageUp: 1, PageDown: -1 }[e.key];
      if (step !== undefined) { e.preventDefault(); turn(f + step); }
      else if (e.key === "Home") { e.preventDefault(); turn(lo); }
      else if (e.key === "End") { e.preventDefault(); turn(hi); }
    });
  }

  show();
  if (!still) {
    schedule();
    // The dial drifts slowly in one direction at a time and turns around
    // gently, instead of jumping about; gliding onto a station is slow too.
    let drift = 0.02;
    setInterval(() => {
      if (locked || document.hidden || Date.now() < manualUntil) return;
      if (target != null) {
        f += Math.sign(target - f) * Math.min(Math.abs(target - f), 0.2);
        if (Math.abs(target - f) < 0.05) { f = target; show(); lock(); return; }
      } else {
        drift = Math.max(-0.03, Math.min(0.03, drift + (Math.random() - 0.5) * 0.006));
        if (f + drift < lo || f + drift > hi) drift = -drift;
        f += drift;
      }
      show();
    }, 300);
  }

  // the hello terminal: opens on the first visit of a session, and any time
  // from the >_ button or after re-entering the wired
  const greetings = [
    [["connecting to the wired...", "sys"], ["user: guest    poles: 16    crows: 16", "sys"], "the radio is live.", "turn the dial. someone might be listening."],
    [["link established", "sys"], ["node: 68656c6c    layer: 00", "sys"], "you're early. or late.", "there are voices between the stations. find them."],
    [["carrier detected on the wire", "sys"], ["16 poles answered the ping", "sys"], "the crows saw you come in.", "try the dial. 8 stations, if you're patient."],
    [["present day. present time.", "sys"], ["guest session open", "sys"], "nobody configured this by hand.", "but someone is still talking on the radio."],
    [["re-routing through the old lines...", "sys"], ["signal: weak    hum: steady", "sys"], "listen past the static.", "turn the knob until something turns back."],
  ];
  hello = () => terminal("hello", "wired", greetings[Math.floor(Math.random() * greetings.length)])
    .addEventListener("closed", () => sessionStorage.setItem("wired-hello", "1"));
  document.querySelector(".term-open")?.addEventListener("click", hello);
  if (!sessionStorage.getItem("wired-hello")) setTimeout(hello, still ? 0 : 1600);
}

if (clock) {
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    const d = new Date();
    clock.textContent = `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}${still ? "" : ":" + pad(d.getSeconds())}`;
  };
  tick();
  setInterval(tick, still ? 30000 : 1000);
}

const input = document.querySelector("[data-filter]");
if (input) {
  const rows = [...document.querySelectorAll(input.dataset.filter)];
  const years = [...document.querySelectorAll(".year")];
  const empty = document.querySelector(".empty");
  input.addEventListener("input", () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const row of rows) {
      const hit = words.every((w) => row.dataset.search.includes(w));
      row.hidden = !hit;
      if (hit) shown++;
    }
    for (const y of years) y.hidden = !y.querySelector(".post-row:not([hidden])");
    if (empty) empty.hidden = shown > 0;
  });
}
