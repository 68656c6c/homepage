// Clock and radio in the status bar, and the filter on the blog list.
const clock = document.querySelector(".clock");
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Sparks: each wire line in the backdrop is a run of spans. Every run waits
// a random while, then sends a spark along itself, near to far or back,
// at its own speed: a slow crawl one time, a snap the next.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const spark = async (run) => {
  const spans = [...run.children];
  const back = Math.random() < 0.3;
  if (back) spans.reverse();
  const per = 80 + Math.random() * 900;
  const path = back ? [{ strokeDashoffset: -1, opacity: 1 }, { strokeDashoffset: 0.1, opacity: 1 }] : [{ strokeDashoffset: 0.1, opacity: 1 }, { strokeDashoffset: -1, opacity: 1 }];
  for (const s of spans) await s.animate(path, { duration: per, easing: "linear" }).finished;
};
const runs = still ? [] : [...document.querySelectorAll(".backdrop .run")];
for (const run of runs) {
  (async () => {
    await wait(Math.random() * 6000);
    for (;;) {
      if (!document.hidden) await spark(run);
      await wait(2000 + Math.random() * 14000);
    }
  })();
}
const burst = () => {
  for (const run of runs) if (Math.random() < 0.25) spark(run);
};

// The radio wanders the FM band. Every 16 to 30 seconds it glides onto a
// station, the screen breaks up for a moment and a few words come through.
const tuner = document.querySelector(".tuner");
if (tuner) {
  const freq = tuner.querySelector(".freq");
  const needle = tuner.querySelector(".needle");
  const heard = tuner.querySelector(".heard");
  const lo = 87.5, hi = 108.0;
  const voices = ["is anyone there", "still listening", "the line is open", "16 poles, 16 seconds", "you are connected", "signal found", "keep the dial here"];
  const stations = [101.6, 91.6, 96.1, 104.8];
  let f = 88.0, target = null, locked = false;
  const show = () => {
    freq.textContent = f.toFixed(1);
    needle.style.setProperty("--at", `${((f - lo) / (hi - lo)) * 100}%`);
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
  const lock = () => {
    locked = true;
    tuner.classList.add("locked");
    interfere();
    say(voices[Math.floor(Math.random() * voices.length)]);
    setTimeout(() => {
      heard.textContent = "";
      tuner.classList.remove("locked");
      locked = false;
      target = null;
      if (Math.random() < 0.5) interfere();
      schedule();
    }, 4200);
  };
  const schedule = () => setTimeout(() => {
    target = stations[Math.floor(Math.random() * stations.length)];
  }, 16000 + Math.random() * 14000);

  if (still) {
    f = 101.6;
    show();
  } else {
    show();
    schedule();
    setInterval(() => {
      if (locked || document.hidden) return;
      if (target !== null) {
        f += Math.sign(target - f) * Math.min(Math.abs(target - f), 0.6);
        if (Math.abs(target - f) < 0.05) { f = target; show(); lock(); return; }
      } else {
        f = Math.min(hi, Math.max(lo, f + (Math.random() - 0.5) * 0.8));
      }
      show();
    }, 90);
  }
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
