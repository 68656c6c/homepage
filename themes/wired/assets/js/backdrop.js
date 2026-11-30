// The backdrop: rows of power poles in perspective, each running off to its
// own vanishing point somewhere across the screen, so poles stand in the
// margins and behind the text alike. They lean and differ in height, the
// wires hang slack, some have snapped, a few run wherever someone once needed
// them, and 16 crows sit on them. One seed draws one scene; 16 is the
// default, "re-enter the wired" picks another.

const SYMBOLS = `<defs>
<symbol id="pole" viewBox="0 0 60 400" width="60" height="400" overflow="visible"><rect x="27" y="0" width="6" height="400"/><rect x="0" y="28" width="60" height="5"/><rect x="8" y="68" width="44" height="4"/><rect x="1" y="20" width="3" height="9"/><rect x="15" y="20" width="3" height="9"/><rect x="42" y="20" width="3" height="9"/><rect x="56" y="20" width="3" height="9"/><rect x="9" y="61" width="3" height="8"/><rect x="48" y="61" width="3" height="8"/><rect x="22" y="110" width="16" height="22"/><path d="M6 33 L27 58 M54 33 L33 58" stroke-width="2" fill="none"/></symbol>
<symbol id="tx" viewBox="0 0 60 400" width="60" height="400" overflow="visible"><rect x="33" y="82" width="30" height="46" rx="6"/><rect x="35" y="76" width="26" height="7"/><rect x="38" y="68" width="4" height="9"/><rect x="47" y="68" width="4" height="9"/><rect x="56" y="68" width="4" height="9"/><path d="M33 92 h30 M33 118 h30" stroke-width="1.5" fill="none" stroke="#000"/><rect x="31" y="96" width="4" height="20"/></symbol>
<symbol id="lamp" viewBox="0 0 60 400" width="60" height="400" overflow="visible"><path d="M33 150 Q 62 136 84 160" stroke-width="3" fill="none"/><path d="M74 159 h20 l-4 7 h-12 z"/></symbol>
<symbol id="lampL" viewBox="0 0 60 400" width="60" height="400" overflow="visible"><path d="M27 150 Q -2 136 -24 160" stroke-width="3" fill="none"/><path d="M-34 159 h20 l-4 7 h-12 z"/></symbol>
<symbol id="crow" width="1" height="1" overflow="visible"><path d="M-7.6 3.6 L-5.4 -1.2 C-6.2 -5.2 -4.4 -9.2 -1.4 -11.2 C-0.2 -14 3 -15.4 5.4 -14 C6.8 -13.7 8.2 -13 9.6 -12.1 C8.4 -11.5 7.2 -11.2 6.2 -11.1 L6 -10.1 L5.3 -9.5 L5.8 -8.6 C5.7 -5.9 4.9 -3.6 3 -2.2 C1.5 -1.4 -1.5 -1.2 -3.4 -1.4 Z"/><path d="M0 -1.4 V0.5 M2.1 -1.8 V0.5 M-.8 .5 H1 M1.4 .5 H3.1" stroke-width=".9" fill="none"/></symbol>
<radialGradient id="lampglow"><stop offset="0" stop-color="#f3c4cf" stop-opacity=".55"/><stop offset=".25" stop-color="#d2738a" stop-opacity=".2"/><stop offset="1" stop-color="#d2738a" stop-opacity="0"/></radialGradient>
</defs>`;

// small seeded generator (mulberry32): the same seed, the same scene
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const draw = (seed) => {
  let rand;
  const rnd = (lo, hi) => lo + rand() * (hi - lo);
  const int = (n) => Math.floor(rand() * n);
  const f = (n) => n.toFixed(1);
  const depth = (z) => (z < 5 ? "near" : z < 20 ? "mid" : "far");
  const VY = 420, F = 600, H = 5, CAM = 1.6;

  const layout = () => {
    // rows: pole count, world x offset, nearest and farthest pole; 7 + 6 + 3 =
    // 16 poles. Each row gets its own third of the screen for its vanishing
    // point, shuffled per seed, so poles land left, right and behind the text.
    const thirds = [[0, 480], [560, 1040], [1120, 1600]];
    for (let i = thirds.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [thirds[i], thirds[j]] = [thirds[j], thirds[i]];
    }
    const side = () => (rand() < 0.5 ? -1 : 1) * rnd(0.6, 2);
    const rows = [
      { n: 7, vx: rnd(...thirds[0]), near: [1.2, 1.8], far: [45, 70], pts: 6 },
      { n: 6, vx: rnd(...thirds[1]), near: [1.6, 2.6], far: [35, 55], pts: 6 },
      { n: 3, vx: rnd(...thirds[2]), near: [5, 8], far: [30, 50], pts: 4 },
    ];
    for (const row of rows) {
      row.x = side();
      // Distances climb a ladder from near to far, each rung jittered, so a
      // row always spans foreground to horizon instead of bunching up or
      // running off; poles are never closer than 1.15 times the last.
      const zn = rnd(...row.near), zf = rnd(...row.far);
      row.poles = [];
      let last = 0;
      for (let k = 0; k < row.n; k++) {
        const d = Math.max(zn * (zf / zn) ** (k / (row.n - 1)) * rnd(0.85, 1.18), last * 1.15);
        last = d;
        const hf = rnd(0.7, 1.4);
        const a = rand() < 0.25 ? rnd(-20, 20) : rnd(-9, 9);
        row.poles.push({
          z: d,
          s: (F * H * hf) / d / 400,
          x: row.vx + (F * (row.x + rnd(-1.3, 1.3))) / d,
          t: VY - (F * (H * hf - CAM)) / d,
          a, c: Math.cos((a * Math.PI) / 180), sn: Math.sin((a * Math.PI) / 180),
        });
      }
    }
    return rows;
  };
  // on screen: inside the frame, crossbar not above the top
  const seen = (p) => p.x > -20 && p.x < 1620 && p.t + 30 * p.s > -40;

  // Random within limits: a scene that leaves the left margin, the right
  // margin or the middle with fewer than two poles you can see is drawn
  // again from a seed derived from this one. Same seed, same scene.
  let rows;
  for (let attempt = 0; attempt < 16; attempt++) {
    rand = seeded(seed + attempt * 7919);
    rows = layout();
    const vis = rows.flatMap((row) => row.poles).filter((p) => seen(p) && 400 * p.s > 25);
    const within = (a, b) => vis.filter((p) => p.x > a && p.x < b).length;
    if (within(-20, 330) >= 2 && within(1270, 1620) >= 2 && within(330, 1270) >= 2) break;
  }

  // fixtures only on poles near enough to make out: transformer cans with a pilot light
  // on about 40% (at least three), streetlights on about 60% of the ones not
  // right in your face (at least four)
  const visible = rows.flatMap((row) => row.poles).filter((p) => seen(p) && p.s > 0.28);
  const atLeast = (pool, n, has, give) => {
    while (pool.length >= n && pool.filter(has).length < n) give(pool[int(pool.length)]);
  };
  const can = (p) => { p.tx = rnd(0.1, 16); };
  for (const p of visible) if (rand() < 0.4) can(p);
  atLeast(visible, 3, (p) => p.tx, can);
  const lit = visible.filter((p) => p.z > 2.2);
  const light = (p) => {
    p.lamp = rnd(0.1, 16);
    [p.lu, p.lsym] = rand() < 0.5 ? [84, "lamp"] : [-24, "lampL"];
  };
  for (const p of lit) if (rand() < 0.6) light(p);
  atLeast(lit, 4, (p) => p.lamp, light);

  const P = (r, k) => rows[r].poles[k];
  const ux = (p, u, v) => p.x + (u - 30) * p.s * p.c - (v - 400) * p.s * p.sn;
  const uy = (p, u, v) => p.t + 400 * p.s + (u - 30) * p.s * p.sn + (v - 400) * p.s * p.c;
  const AU = [2, 16, 44, 58, 10, 50], AV = [30, 30, 30, 30, 70, 70];
  const pt = (p, i) => [ux(p, AU[i], AV[i]), uy(p, AU[i], AV[i])];
  const place = (p) => `rotate(${f(p.a)} ${f(p.x)} ${f(p.t + 400 * p.s)}) translate(${f(p.x - 30 * p.s)} ${f(p.t)}) scale(${p.s.toFixed(3)})`;

  const out = [];
  const path = ([ax, ay], [bx, by], sag, cls) =>
    out.push(`<path class="${cls}" pathLength="1" d="M${f(ax)} ${f(ay)} Q ${f((ax + bx) / 2)} ${f(Math.max(ay, by) + sag)} ${f(bx)} ${f(by)}"/>`);
  // slack from the indices, so a spark drawn later lies exactly on its wire
  const slack = (r, k, i) => 0.6 + (((r + 1) * 7 + (k + 1) * 3 + (i + 1) * 5) % 16) / 10;
  const sagOf = (p, q, m) => (40 * (p.s + q.s) + 6) * m;
  const span = (r1, k1, i, r2, k2, j, cls) =>
    path(pt(P(r1, k1), i), pt(P(r2, k2), j), sagOf(P(r1, k1), P(r2, k2), slack(r1, k1, i)), cls);

  const pole = (p) => {
    const d = depth(p.z);
    out.push(`<use class="${d}" href="#pole" transform="${place(p)}"/>`);
    if (p.tx) {
      out.push(`<use class="can" href="#tx" transform="${place(p)}"/>`);
      out.push(`<circle class="pilot" style="animation-delay:-${f(p.tx)}s" cx="${f(ux(p, 48, 100))}" cy="${f(uy(p, 48, 100))}" r="${f(Math.max(1.2, 3 * p.s))}"/>`);
    }
    if (p.lamp) {
      out.push(`<use class="${d} lamp" href="#${p.lsym}" transform="${place(p)}"/>`);
      out.push(`<circle class="glow" style="animation-delay:-${f(p.lamp)}s" cx="${f(ux(p, p.lu, 166))}" cy="${f(uy(p, p.lu, 166))}" r="${f(90 * p.s)}"/>`);
      out.push(`<circle class="bulb" cx="${f(ux(p, p.lu, 164))}" cy="${f(uy(p, p.lu, 164))}" r="${f(Math.max(1.5, 5 * p.s))}"/>`);
    }
  };
  const crows = (r, k, i, count) => {
    const p = P(r, k), q = P(r, k + 1);
    const [ax, ay] = pt(p, i), [bx, by] = pt(q, i);
    const cx = (ax + bx) / 2, cy = Math.max(ay, by) + sagOf(p, q, slack(r, k, i));
    const s = ((p.s + q.s) / 2) * 1.5;
    for (let w = 0; w < count; w++) {
      const t = 0.1 + (0.8 * (w + 0.5)) / count + rnd(-0.05, 0.05);
      const x = (1 - t) ** 2 * ax + 2 * (1 - t) * t * cx + t ** 2 * bx;
      const y = (1 - t) ** 2 * ay + 2 * (1 - t) * t * cy + t ** 2 * by;
      out.push(`<use class="crow" href="#crow" transform="translate(${f(x)} ${f(y)}) scale(${rand() < 0.3 ? "-" : ""}${s.toFixed(3)} ${s.toFixed(3)})"/>`);
    }
  };

  // farthest first, so nearer poles and wires paint over them
  for (let r = rows.length - 1; r >= 0; r--) {
    for (let k = rows[r].n - 1; k >= 0; k--) pole(P(r, k));
    for (let k = rows[r].n - 2; k >= 0; k--)
      for (let i = 0; i < rows[r].pts; i++) span(r, k, i, r, k + 1, i, depth(P(r, k + 1).z));
  }

  // across the road and over to the far row
  span(0, 3, 3, 1, 2, 0, "mid"); span(0, 3, 2, 1, 2, 1, "mid");
  span(0, 4, 3, 1, 3, 0, "mid"); span(0, 5, 3, 1, 4, 0, "far");
  span(1, 2, 3, 2, 0, 0, "mid"); span(1, 2, 2, 2, 0, 1, "mid");
  span(1, 4, 3, 2, 1, 0, "far");

  // 16 crows, the darkest things in the scene
  // on four wires you can see, both ends in view and not right in your face
  const perches = [];
  rows.forEach((row, r) => {
    for (let k = 0; k < row.n - 1; k++)
      if (seen(P(r, k)) && seen(P(r, k + 1)) && P(r, k).z > 2.5)
        for (let i = 0; i < row.pts; i++) perches.push([r, k, i]);
  });
  [5, 4, 3, 4].forEach((count) => {
    if (perches.length) crows(...perches.splice(int(perches.length), 1)[0], count);
  });

  // 16 more wires, strung wherever: skipping poles, crossing, doubling back
  for (let w = 0; w < 16; w++) {
    const r1 = int(2), k1 = 1 + int(rows[r1].n - 2);
    const r2 = int(3);
    let k2 = int(rows[r2].n);
    if (r1 === r2 && k1 === k2) k2 = (k2 + 1) % rows[r2].n;
    const p = P(r1, k1), q = P(r2, k2);
    path([ux(p, AU[int(6)], 30), uy(p, AU[0], 30)], [ux(q, AU[int(4)], 30), uy(q, AU[0], 30)], sagOf(p, q, rnd(0.4, 2.6)), depth(Math.min(p.z, q.z)));
  }

  // snapped lines, hanging from one end
  for (let w = 0; w < 6; w++) {
    const p = P(int(2), 1 + int(3));
    const [ax, ay] = pt(p, int(6));
    const len = 400 * p.s * rnd(0.35, 0.8);
    out.push(`<path class="${depth(p.z)}" d="M${f(ax)} ${f(ay)} C ${f(ax + rnd(-1, 1) * len * 0.6)} ${f(ay + len * 0.2)} ${f(ax + rnd(-1, 1) * len * 0.3)} ${f(ay + len)} ${f(ax + rnd(-1, 1) * len * 0.2)} ${f(ay + len * rnd(0.8, 1.1))}"/>`);
  }

  // off the edges, to wherever the town is
  path(pt(P(0, 2), 0), [-40, 300], 120, "mid");
  path(pt(P(0, 3), 1), [-60, 380], 90, "mid");
  path(pt(P(1, 1), 3), [1660, 260], 140, "near");

  // sparks: one run per wire line, nearest span first; 6 + 6 + 4 = 16 runs
  out.push(`<g class="zaps">`);
  rows.forEach((row, r) => {
    for (let i = 0; i < row.pts; i++) {
      out.push(`<g class="run">`);
      for (let k = 0; k < row.n - 1; k++) span(r, k, i, r, k + 1, i, "zap");
      out.push(`</g>`);
    }
  });
  out.push(`</g>`);
  return SYMBOLS + out.join("");
};
