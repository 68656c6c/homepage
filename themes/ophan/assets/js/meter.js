// Text that rewrites itself like a divergence meter: each character that
// changes spins through glyphs, then they lock in one by one from the left,
// each with a flash as the tube catches. Characters that go away spin, then
// fade; new ones spin in. Used for the seed, the clock and the radio.

const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const DIGITS = "0123456789";
export const HEX = "0123456789abcdef";
export const LETTERS = "abcdefghijklmnopqrstuvwxyz0123456789#%&*/<>?";

const runs = new WeakMap();
const pick = (set) => set[Math.floor(Math.random() * set.length)];

// keep: how many leading characters never spin (the "0x" of the seed).
// changed: spin only the characters that differ, as a clock does.
export const rewrite = (el, text, { keep = 0, changed = false, glyphs = LETTERS, lead = 320, step = 150, span = 900 } = {}) =>
  new Promise((done) => {
    const run = (runs.get(el) ?? 0) + 1;
    runs.set(el, run);
    const old = el.dataset.text ?? el.textContent;
    el.dataset.text = text;
    if (still || old === text || !el.isConnected) {
      el.textContent = text;
      el.removeAttribute("aria-label");
      return done();
    }
    if (text) el.setAttribute("aria-label", text); else el.removeAttribute("aria-label");
    el.textContent = "";
    const n = Math.max(old.length, text.length), gap = Math.min(step, span / Math.max(1, n));
    const cells = [];
    for (let i = 0, k = 0; i < n; i++) {
      const to = text[i] ?? "", from = old[i] ?? "";
      const c = document.createElement("span");
      c.setAttribute("aria-hidden", "true");
      el.append(c);
      if ((i < keep || changed) && to === from) { c.className = "tube"; c.textContent = to; continue; }
      c.className = "tube spin";
      c.textContent = to === " " && from === " " ? " " : pick(glyphs);
      cells.push({ c, to, at: lead + k++ * gap });
    }
    const start = performance.now();
    const tick = () => {
      if (runs.get(el) !== run) return done();
      const t = performance.now() - start;
      let spinning = false;
      for (const cell of cells) {
        if (cell.done) continue;
        if (t < cell.at) { spinning = true; cell.c.textContent = pick(glyphs); continue; }
        cell.done = true;
        if (cell.to) { cell.c.textContent = cell.to; cell.c.className = "tube lock"; }
        else cell.c.className = "tube gone";
      }
      if (spinning) return void setTimeout(tick, 45);
      setTimeout(() => {
        if (runs.get(el) === run) { el.textContent = text; el.removeAttribute("aria-label"); }
        done();
      }, 520);
    };
    tick();
  });

// the shown text, whether or not a rewrite is under way
export const current = (el) => el.dataset.text ?? el.textContent;
