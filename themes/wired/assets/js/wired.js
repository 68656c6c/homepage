// Clock in the status bar, and the filter on the blog list. Nothing else.
const clock = document.querySelector(".clock");
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
