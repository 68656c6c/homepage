// The scene in the frame at the top of each page: a checkerboard avenue
// between two rows of eight power poles, running to a red horizon where a
// wheel-within-wheels machine hangs with sixteen eyes. Sixteen poles, sixteen
// crows, sixteen eyes. One seed draws one scene.

const DEFS = `<defs>
<symbol id="pole" viewBox="0 0 60 400" width="60" height="400" overflow="visible"><rect x="27" y="0" width="6" height="400"/><rect x="0" y="28" width="60" height="5"/><rect x="8" y="68" width="44" height="4"/><rect x="1" y="20" width="3" height="9"/><rect x="56" y="20" width="3" height="9"/><rect x="9" y="61" width="3" height="8"/><rect x="48" y="61" width="3" height="8"/><rect x="22" y="110" width="16" height="22"/></symbol>
<symbol id="crow" width="1" height="1" overflow="visible"><path d="M-7.6 3.6 L-5.4 -1.2 C-6.2 -5.2 -4.4 -9.2 -1.4 -11.2 C-0.2 -14 3 -15.4 5.4 -14 C6.8 -13.7 8.2 -13 9.6 -12.1 C8.4 -11.5 7.2 -11.2 6.2 -11.1 L6 -10.1 L5.3 -9.5 L5.8 -8.6 C5.7 -5.9 4.9 -3.6 3 -2.2 C1.5 -1.4 -1.5 -1.2 -3.4 -1.4 Z"/></symbol>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030102"/><stop offset=".7" stop-color="#1a0506"/><stop offset="1" stop-color="#6a1719"/></linearGradient>
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0d0f"/><stop offset=".22" stop-color="#0a0304" stop-opacity="0"/></linearGradient>
<filter id="soft" x="-20%" y="-80%" width="140%" height="260%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="9"/></filter>
<clipPath id="lidclip"><path d="M-22 0 Q0 -17 22 0 Q0 17 -22 0Z"/></clipPath>
<clipPath id="tvclip"><rect x="-51" y="-94" width="78" height="70" rx="13"/></clipPath>
<radialGradient id="moonglow"><stop offset="0" stop-color="#e9d9c9" stop-opacity=".28"/><stop offset=".45" stop-color="#e0413f" stop-opacity=".08"/><stop offset="1" stop-color="#e0413f" stop-opacity="0"/></radialGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ff8a80" stop-opacity=".5"/><stop offset="1" stop-color="#e0413f" stop-opacity="0"/></radialGradient>
</defs>`;

const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const draw = (seed, opts = {}) => {
  const rand = seeded(seed);
  const rnd = (lo, hi) => lo + rand() * (hi - lo);
  const int = (k) => Math.floor(rand() * k);
  const n = (v) => v.toFixed(1);
  const HZ = 430, F = 600, CAM = 1.6, CX = 800;
  const gy = (z) => HZ + (F * CAM) / z;
  const gx = (x, z) => CX + (F * x) / z;
  const o = [DEFS];

  // sky, a few fixed stars, the floor
  o.push(`<rect x="0" y="0" width="1600" height="${HZ}" fill="url(#sky)"/>`);
  let stars = "";
  for (let i = 0; i < 260; i++) {
    const big = rand() < 0.12;
    stars += `<circle${rand() < 0.14 ? ` class="tw" style="--d:-${n(rnd(0, 9))}s"` : ""} cx="${n(rnd(0, 1600))}" cy="${n(rnd(0, 410) ** 1.0)}" r="${n(big ? rnd(0.9, 1.5) : rnd(0.25, 0.7))}" opacity="${rnd(0.25, 0.9).toFixed(2)}"/>`;
  }
  o.push(`<g class="stars">${stars}</g>`);
  // a moon low in the sky behind everything, to one side of the machine
  {
    const r = rnd(54, 82), x = rnd(170, 430), y = rnd(90, 190);
    let craters = "";
    for (let i = 0; i < 6; i++) {
      const a = rnd(0, Math.PI * 2), d = rnd(0, r * 0.7), cr = rnd(r * 0.07, r * 0.2);
      craters += `<circle cx="${n(x + d * Math.cos(a))}" cy="${n(y + d * Math.sin(a))}" r="${n(cr)}"/>`;
    }
    o.push(`<g class="moon"><circle class="halo" cx="${n(x)}" cy="${n(y)}" r="${n(r * 2.4)}" fill="url(#moonglow)"/><circle class="disc" cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/><g class="craters">${craters}</g><clipPath id="moonclip"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/></clipPath><circle class="shade" cx="${n(x + r * 0.42)}" cy="${n(y - r * 0.12)}" r="${n(r * 1.05)}" clip-path="url(#moonclip)"/></g>`);
  }
  // long flat clouds, drifting; the nearer ones lower and faster
  for (let i = 0; i < 6; i++) {
    const y = 60 + i * 52 + rnd(-14, 14), w = rnd(260, 520), h = rnd(10, 22);
    let puffs = "";
    for (let k = 0; k < 5; k++) puffs += `<ellipse cx="${n(rnd(-w / 2, w / 2))}" cy="${n(rnd(-h, h))}" rx="${n(rnd(w * 0.22, w * 0.45))}" ry="${n(rnd(h * 0.6, h * 1.2))}"/>`;
    o.push(`<g class="cloud" style="--y:${n(y)}px;--t:${n(260 - i * 26 + rnd(-20, 20))}s;--d:-${n(rnd(0, 260))}s;--o:${(0.25 + i * 0.07).toFixed(2)}">${puffs}</g>`);
  }
  let tiles = "";
  for (let zi = 0; zi < 24; zi++) {
    const z0 = 1.3 + zi * 2, z1 = z0 + 2, half = Math.ceil((900 * z1) / F / 2) + 1;
    for (let xi = -half; xi < half; xi++) {
      if ((xi + zi) & 1) continue;
      tiles += `M${n(gx(xi * 2, z0))} ${n(gy(z0))}L${n(gx(xi * 2 + 2, z0))} ${n(gy(z0))}L${n(gx(xi * 2 + 2, z1))} ${n(gy(z1))}L${n(gx(xi * 2, z1))} ${n(gy(z1))}Z`;
    }
  }
  o.push(`<rect x="0" y="${HZ}" width="1600" height="300" fill="#070203"/><path class="tiles" d="${tiles}"/><rect x="0" y="${HZ}" width="1600" height="300" fill="url(#haze)"/><rect class="horizon" x="0" y="${HZ - 1}" width="1600" height="2"/>`);

  // the machine, hanging over the vanishing point
  const mx = CX, my = 228, R = 178;
  const pol = (r, a) => [mx + r * Math.cos(a), my + r * Math.sin(a)];
  const eye = (x, y, s, rot) => `<g class="eye" style="--d:-${n(rnd(0, 19))}s" transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${s.toFixed(2)})"><path class="lid" d="M-22 0 Q0 -17 22 0 Q0 17 -22 0Z"/><g clip-path="url(#lidclip)"><g class="ball"><circle class="iris" r="7.5"/><circle class="pupil" r="3.2"/></g></g><path class="rim" d="M-22 0 Q0 -17 22 0 Q0 17 -22 0Z"/></g>`;
  const m = [`<circle class="aura" cx="${mx}" cy="${my}" r="${R * 1.9}" fill="url(#glow)"/>`];
  let rays = "";
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2, len = i % 4 === 0 ? 34 : i % 2 === 0 ? 20 : 10;
    const [x1, y1] = pol(R + 14, a), [x2, y2] = pol(R + 14 + len, a);
    rays += `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}`;
  }
  m.push(`<path class="rays" d="${rays}"/>`);
  for (const side of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const a = ((-70 + i * 13 + rnd(-2, 2)) * Math.PI) / 180, len = 250 - Math.abs(i - 3) * 22 + rnd(-8, 8);
      const ox = mx + side * R * 0.86, oy = my + 26, ex = ox + side * len * Math.cos(a), ey = oy + len * Math.sin(a);
      const nx = -Math.sin(a) * 15, ny = Math.cos(a) * 15 * side, hx = (ox + ex) / 2, hy = (oy + ey) / 2;
      m.push(`<path class="feather" d="M${n(ox)} ${n(oy)} Q${n(hx + side * nx)} ${n(hy + ny)} ${n(ex)} ${n(ey)} Q${n(hx - side * nx)} ${n(hy - ny)} ${n(ox)} ${n(oy)}"/>`);
    }
  let teeth = "";
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2, b = a + 0.04;
    const [x1, y1] = pol(R, a), [x2, y2] = pol(R + 8, a), [x3, y3] = pol(R + 8, b), [x4, y4] = pol(R, b);
    teeth += `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}L${n(x3)} ${n(y3)}L${n(x4)} ${n(y4)}`;
  }
  m.push(`<g class="turn t1"><circle cx="${mx}" cy="${my}" r="${R}"/><path d="${teeth}"/></g>`);
  const r2 = R * 0.78, off = rnd(0, Math.PI);
  let ring2 = `<circle class="dash" cx="${mx}" cy="${my}" r="${n(r2)}"/>`;
  for (let i = 0; i < 8; i++) {
    const a = off + (i / 8) * Math.PI * 2, [x, y] = pol(r2, a);
    ring2 += eye(x, y, 0.62, (a * 180) / Math.PI + 90);
  }
  m.push(`<g class="turn t2">${ring2}</g>`);
  const r3 = R * 0.5;
  m.push(`<g class="turn t3"><path id="ins" fill="none" stroke="none" d="M${n(mx - r3)} ${my}a${n(r3)} ${n(r3)} 0 1 1 ${n(2 * r3)} 0a${n(r3)} ${n(r3)} 0 1 1 ${n(-2 * r3)} 0"/><circle cx="${mx}" cy="${my}" r="${n(r3 + 9)}"/><circle class="thin" cx="${mx}" cy="${my}" r="${n(r3 - 12)}"/><text class="script"><textPath href="#ins" textLength="${n(2 * Math.PI * r3 * 0.985)}" lengthAdjust="spacing">BE NOT AFRAID ✦ 0x68 0x65 0x6c 0x6c ✦ THE LINE IS OPEN ✦ WE ARE HERE ✦</textPath></text></g>`);
  // Two tilted rings with four star-eyes on each. The rings are hoops seen at
  // an angle: their upper half passes behind the wheels and their lower half
  // in front, and the eyes travel round them, shrinking and dimming on the
  // far side. main.js moves them; here they get a starting place.
  const back = [], front = [];
  [rnd(16, 30), -rnd(16, 30)].forEach((tilt, ri) => {
    const rx = R * 1.32, ry = R * rnd(0.24, 0.36);
    const rot = `transform="rotate(${n(tilt)} ${mx} ${my})"`;
    back.push(`<path class="hoop far" ${rot} d="M${n(mx - rx)} ${my}A${n(rx)} ${n(ry)} 0 0 1 ${n(mx + rx)} ${my}"/>`);
    front.push(`<path class="hoop" ${rot} d="M${n(mx - rx)} ${my}A${n(rx)} ${n(ry)} 0 0 0 ${n(mx + rx)} ${my}"/>`);
    const period = rnd(46, 70) * (ri ? -1 : 1), phases = [];
    while (phases.length < 4) {
      const c = rnd(0, Math.PI * 2);
      if (phases.every((q) => Math.abs(Math.atan2(Math.sin(c - q), Math.cos(c - q))) > 0.95)) phases.push(c);
    }
    for (let i = 0; i < 4; i++) {
      const p = phases[i];
      const tr = (tilt * Math.PI) / 180, ox = rx * Math.cos(p), oy = ry * Math.sin(p);
      const el = `<g class="orbiter" transform="translate(${n(mx + ox * Math.cos(tr) - oy * Math.sin(tr))} ${n(my + ox * Math.sin(tr) + oy * Math.cos(tr))}) scale(${(1 + Math.sin(p) * 0.32).toFixed(3)})" data-rx="${n(rx)}" data-ry="${n(ry)}" data-tilt="${n(tilt)}" data-p="${p.toFixed(3)}" data-period="${n(period)}"><path class="star" transform="rotate(${n(rnd(-20, 20))})" d="M0 -34 Q4 -4 34 0 Q4 4 0 34 Q-4 4 -34 0 Q-4 -4 0 -34Z"/>${eye(0, 0, 0.5, 0)}</g>`;
      (Math.sin(p) < 0 ? back : front).push(el);
    }
  });
  // far halves go under the wheels, near halves over them
  const wheels = m.findIndex((s) => s.startsWith(`<g class="turn t1">`));
  m.splice(wheels, 0, `<g class="orbit-back">${back.join("")}</g>`);
  m.push(`<g class="core"><circle cx="${mx}" cy="${my}" r="22"/><circle class="heart" cx="${mx}" cy="${my}" r="7"/></g>`);
  m.push(`<g class="orbit-front">${front.join("")}</g>`);
  o.push(`<g class="mach">${m.join("")}</g>`);

  // two rows of eight poles down the avenue
  const AU = [2, 58, 10, 50], AV = [30, 30, 70, 70];
  const rows = [-1, 1].map((side) => {
    const poles = [];
    for (let k = 0; k < 8; k++) {
      // evenly spaced along a tile line, so they recede in step with the floor
      const z = 5.3 + k * 4, hf = rnd(0.97, 1.05), a = rnd(-2, 2);
      const s = (F * 5 * hf) / z / 400, x = gx(side * 6, z), foot = gy(z);
      poles.push({ side, hf, wx: side * 6, z, s, x, foot, a, c: Math.cos((a * Math.PI) / 180), sn: Math.sin((a * Math.PI) / 180), lamp: z > 5 && z < 30 && rand() < 0.45 });
    }
    return poles;
  });
  const pt = (p, i) => {
    const dx = (AU[i] - 30) * p.s, dy = (AV[i] - 400) * p.s;
    return [p.x + dx * p.c - dy * p.sn, p.foot + dx * p.sn + dy * p.c];
  };
  const cls = (z) => (z < 8 ? "near" : z < 20 ? "mid" : "far");
  // A wire is hung in the world, not on the screen: it sags straight down by
  // the same amount between every pair of poles and is then put through the
  // same camera as the floor, so it shrinks and flattens with distance.
  const world = (p, i) => {
    const u = (5 * p.hf) / 400, dx = (AU[i] - 30) * u, dy = (400 - AV[i]) * u;
    return [p.wx + dx * p.c + dy * p.sn, -dx * p.sn + dy * p.c, p.z];
  };
  const wire = (p, q, i, c, sag) => {
    const A = world(p, i), B = world(q, i);
    const zAt = (t) => A[2] + (B[2] - A[2]) * t;
    const at = (t) => {
      const z = zAt(t), y = A[1] + (B[1] - A[1]) * t - sag * 4 * t * (1 - t);
      return [CX + (F * (A[0] + (B[0] - A[0]) * t)) / z, HZ - (F * (y - CAM)) / z];
    };
    let d = "";
    for (let k = 0; k <= 16; k++) { const [x, y] = at(k / 16); d += `${k ? "L" : "M"}${n(x)} ${n(y)}`; }
    return { d, at, zAt, c };
  };
  const perch = [];
  rows.forEach((poles, ri) => {
    // wires first as data, one list per span; they are laid between the poles below
    const spans = [];
    for (let i = 0; i < 4; i++) {
      for (let k = 0; k < 7; k++) {
        const w = wire(poles[k], poles[k + 1], i, cls(poles[k + 1].z), 0.34 + ((k * 3 + i * 5) % 5) * 0.03);
        (spans[k] ??= []).push(`<path class="wire ${w.c}" d="${w.d}"/>`);
        // its spark rides directly on top of it, so sparks are covered by nearer poles too
        spans[k].push(`<path class="zap" data-run="${ri}-${i}" data-k="${k}" pathLength="1" d="${w.d}"/>`);
        if (k <= 5) perch.push(w);
      }
    }
    for (let k = 7; k >= 0; k--) {
      const p = poles[k];
      // its reflection in the polished floor, and the shadow where it stands
      o.push(`<use class="pole refl" href="#pole" transform="translate(${n(p.x - 30 * p.s)} ${n(p.foot + 400 * p.s * 0.55)}) scale(${p.s.toFixed(3)} ${(-p.s * 0.55).toFixed(3)})"/><ellipse class="foot" cx="${n(p.x)}" cy="${n(p.foot)}" rx="${n(34 * p.s)}" ry="${n(7 * p.s)}"/>`);
      o.push(`<use class="pole ${cls(p.z)}" href="#pole" transform="rotate(${n(p.a)} ${n(p.x)} ${n(p.foot)}) translate(${n(p.x - 30 * p.s)} ${n(p.foot - 400 * p.s)}) scale(${p.s.toFixed(3)})"/>`);
      if (p.lamp) {
        // A streetlight on an arm that points in any direction round the pole:
        // toward the road, away from it, toward you or off into the distance.
        // Drawn in the pole's own colour, with a small lit bulb under the shade.
        const th = rnd(0, Math.PI * 2), tz = p.z + 1.15 * Math.sin(th), st = (F * 5) / tz / 400;
        const pr = (X, Y, Z) => [CX + (F * X) / Z, HZ - (F * (Y - CAM)) / Z];
        const [bx, by] = pr(p.wx + 3.0 * p.sn, 3.0, p.z), [tx, ty] = pr(p.wx + 3.3 * p.sn + 1.15 * Math.cos(th), 3.3, tz);
        const [kx, ky] = pr(p.wx + 3.5 * p.sn + 0.5 * Math.cos(th), 3.62, p.z + 0.5 * Math.sin(th));
        o.push(`<g class="lamp ${cls(p.z)}"><circle class="lampglow" cx="${n(tx)}" cy="${n(ty + 6 * st)}" r="${n(60 * st)}" fill="url(#glow)"/><path class="arm" style="stroke-width:${n(Math.max(1, 4 * p.s))}" d="M${n(bx)} ${n(by)} Q${n(kx)} ${n(ky)} ${n(tx)} ${n(ty)}"/><path class="shade" d="M${n(tx - 13 * st)} ${n(ty + 4 * st)} Q${n(tx)} ${n(ty - 12 * st)} ${n(tx + 13 * st)} ${n(ty + 4 * st)}Z"/><circle class="bulb" cx="${n(tx)}" cy="${n(ty + 5 * st)}" r="${n(Math.max(1.1, 3.4 * st))}"/></g>`);
      }
      // the span from the next pole toward the viewer comes after this pole, so
      // a nearer pole always covers the wires behind it
      if (k > 0) o.push(spans[k - 1].join(""));
    }
  });
  // Sixteen crows along the whole length of the lines. A crow's place is
  // picked evenly along the wire as it appears on screen (not along its real
  // length, which would bunch them at the far pole), and never on top of
  // another crow.
  const placed = [];
  for (let tries = 0; placed.length < 16 && tries < 2000; tries++) {
    const w = perch[int(perch.length)], u = rnd(0.08, 0.92);
    const z1 = w.zAt(0), z2 = w.zAt(1), z = 1 / ((1 - u) / z1 + u / z2), t = (z - z1) / (z2 - z1);
    const [x, y] = w.at(t), s = ((F * 5) / z / 400) * 1.5;
    if (x < 10 || x > 1590 || y < 10) continue;
    if (placed.some((c) => Math.hypot(c.x - x, c.y - y) < 14 * (c.s + s))) continue;
    placed.push({ x, y, s });
    o.push(`<use class="crow" href="#crow" transform="translate(${n(x)} ${n(y)}) scale(${rand() < 0.3 ? "-" : ""}${s.toFixed(3)} ${s.toFixed(3)})"/>`);
  }
  // Televisions left out on the floor. Each is a boxy set seen slightly from
  // the side, with its own channel; none overlaps another or the road's centre.
  // Five sets, always: every free floor tile is tried in a shuffled order and
  // a set is placed only where its whole outline (aerial to feet, side panel
  // included) is clear of the others on screen.
  const cells = [];
  for (const x of [-5, -3, -1, 1, 3, 5]) for (const z of opts.inner ? [8.3, 10.3, 12.3, 14.3, 16.3] : [4.3, 6.3, 8.3, 10.3, 12.3]) cells.push([x, z]);
  for (let i = cells.length - 1; i > 0; i--) { const k = int(i + 1); [cells[i], cells[k]] = [cells[k], cells[i]]; }
  const sets = [];
  for (const [x, z] of cells) {
    if (sets.length === 5) break;
    const s = F / z / 105, px = gx(x, z), py = gy(z), side = x < 0 ? 1 : -1;
    const box = { l: px - (side < 0 ? 96 : 70) * s, r: px + (side > 0 ? 96 : 70) * s, t: py - 196 * s, b: py + 4 * s };
    if (box.l < 6 || box.r > 1594) continue;
    if (sets.some((t) => box.l < t.box.r + 6 && box.r > t.box.l - 6 && box.t < t.box.b + 4 && box.b > t.box.t - 4)) continue;
    sets.push({ z, px, py, s, side, box, ch: int(18), a: 0 });
  }
  sets.sort((a, b) => b.z - a.z);
  for (const t of sets) {
    // the side panel faces the road, so the set reads as a box
    const d = t.side * 26;
    o.push(`<g class="tv" data-ch="${t.ch}" transform="translate(${n(t.px)} ${n(t.py)}) rotate(${n(t.a)}) scale(${t.s.toFixed(3)})">
<ellipse class="shadow" cx="${d / 2}" cy="-4" rx="92" ry="11"/>
<g transform="translate(0 -12)"><path class="legs back" d="M${-48 + d} -24 l-8 24 M${48 + d} -24 l8 24"/><path class="legs" d="M-48 -14 l-9 26 M48 -14 l9 26"/>
<path class="side" d="M${t.side * 66} -8 l${d} -12 v-100 l${-d} 12z"/><path class="lidtop" d="M-66 -108 h132 l${d} -12 h-132z"/>
<rect class="body" x="-66" y="-108" width="132" height="100"/>
<rect class="bezel" x="-56" y="-99" width="88" height="80" rx="12"/>
<g class="screen" clip-path="url(#tvclip)" style="--v:${n(rnd(0.6, 1.8))}"><rect x="-51" y="-94" width="78" height="70" rx="13"/>
<g class="ch c0"><path d="M-51 -84h78M-51 -74h78M-51 -64h78M-51 -54h78M-51 -44h78M-51 -34h78"/></g>
<g class="ch c1"><rect x="-51" y="-94" width="16" height="70"/><rect x="-19" y="-94" width="16" height="70"/><rect x="11" y="-94" width="16" height="70"/></g>
<g class="ch c2"><path class="lid" d="M-40 -59 Q-12 -84 16 -59 Q-12 -34 -40 -59Z"/><circle cx="-12" cy="-59" r="9"/></g>
<g class="ch c3"><circle cx="-12" cy="-59" r="24"/><path d="M-51 -59h78M-12 -94v70"/></g>
<g class="ch c4"><rect class="bar" x="-51" y="-94" width="78" height="16"/><rect class="bar b2" x="-51" y="-60" width="78" height="6"/></g>
<g class="ch c5"><path class="wave" pathLength="1" d="M-51 -59 q6 -26 13 0 t13 0 t13 0 t13 0 t13 0 t13 0"/></g>
<g class="ch c6"><rect class="ball" x="-51" y="-94" width="12" height="12"/></g>
<g class="ch c7"><text text-anchor="middle"><tspan x="-12" y="-62">NO</tspan><tspan x="-12" y="-48">SIGNAL</tspan></text></g>
<g class="ch c8"><g transform="translate(-12 -59)"><rect class="tun" x="-30" y="-26" width="60" height="52"/><rect class="tun t2" x="-30" y="-26" width="60" height="52"/><rect class="tun t3" x="-30" y="-26" width="60" height="52"/></g></g>
<g class="ch c9"><path class="ecg" pathLength="1" d="M-51 -59 h20 l5 -20 l6 38 l5 -26 l4 8 h38"/></g>
<g class="ch c10"><path class="rain" d="M-46 -94v70M-35 -94v70M-24 -94v70M-13 -94v70M-2 -94v70M9 -94v70M20 -94v70"/></g>
<g class="ch c11"><g transform="translate(-12 -59)"><circle r="28"/><circle r="14"/><g class="sweep"><path d="M0 0 L0 -28"/></g></g></g>
<g class="ch c12"><text class="tick" y="-54">BE NOT AFRAID ✦ THE LINE IS OPEN ✦ WE ARE HERE ✦</text></g>
<g class="ch c13"><g transform="translate(-12 -59)"><path class="pulse" d="M0 -30 Q4 -4 30 0 Q4 4 0 30 Q-4 4 -30 0 Q-4 -4 0 -30Z"/></g></g>
<g class="ch c14"><path class="chk" d="M-64 -94h13v14h-13zM-38 -94h13v14h-13zM-12 -94h13v14h-13zM14 -94h13v14h-13zM-51 -80h13v14h-13zM-25 -80h13v14h-13zM1 -80h13v14h-13zM27 -80h13v14h-13zM-64 -66h13v14h-13zM-38 -66h13v14h-13zM-12 -66h13v14h-13zM14 -66h13v14h-13zM-51 -52h13v14h-13zM-25 -52h13v14h-13zM1 -52h13v14h-13zM27 -52h13v14h-13zM-64 -38h13v14h-13zM-38 -38h13v14h-13zM-12 -38h13v14h-13zM14 -38h13v14h-13z"/></g>
<g class="ch c15"><text class="big" x="-12" y="-45" text-anchor="middle">16</text></g>
<g class="ch c16"><text class="big" x="-12" y="-45" text-anchor="middle">3</text></g>
<g class="ch c17"><text class="big" x="-12" y="-45" text-anchor="middle">11</text></g>
<rect class="hold" x="-51" y="-94" width="78" height="70"/>
<rect class="glass" x="-51" y="-94" width="78" height="70" rx="13"/></g>
<circle class="led" cx="36" cy="-96" r="2.2"/><g class="btn"><circle class="tvknob" cx="48" cy="-84" r="7"/><path class="mark" d="M48 -89v5"/><circle class="hit power" cx="48" cy="-84" r="13"><title>power</title></circle></g><g class="btn"><circle class="tvknob" cx="48" cy="-62" r="7"/><path class="mark" d="M48 -62h5"/><circle class="hit chan" cx="48" cy="-62" r="13"><title>channel</title></circle></g><path class="grille" d="M40 -44h17M40 -38h17M40 -32h17M40 -26h17"/>
<path class="aerial" d="M${d / 2 - 3} -116 L${d / 2 - 34} -172 M${d / 2 + 3} -116 L${d / 2 + 26} -180"/><circle class="tip" cx="${d / 2 - 34}" cy="-172" r="2.6"/><circle class="tip" cx="${d / 2 + 26}" cy="-180" r="2.6"/><path class="base" d="M${d / 2 - 10} -114 a10 7 0 0 1 20 0z"/>
<circle class="tvglow" cx="-12" cy="-59" r="95" fill="url(#glow)"/></g></g>`);
  }
  return o.join("");
};
