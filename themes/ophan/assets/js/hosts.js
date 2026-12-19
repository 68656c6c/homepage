// The celestial hosts: one glimmering star in the sky for each machine in
// github.com/68656c6c/celestial (a folder under system/per_host). Hovering or
// focusing a star opens a probe readout with the host's state in the last
// build-hosts run on main. Each star's place comes from its name, so io is
// always in the same spot whatever seed drew the rest of the sky.

const REPO = "68656c6c/celestial";
const API = `https://api.github.com/repos/${REPO}`;
const KEY = "celestial:hosts";
const TTL = 5 * 60 * 1000; // three API calls a visit, 60 an hour unauthenticated
const NS = "http://www.w3.org/2000/svg";

const STATES = {
  ok: "dyson sphere up to date",
  building: "dyson sphere under construction",
  failed: "dyson sphere breached // build failed",
  stalled: "dyson sphere stalled // build cancelled",
  unknown: "no telemetry from the last build",
  offline: "telemetry offline // github unreachable",
};

const cached = () => {
  try {
    const c = JSON.parse(localStorage.getItem(KEY));
    return c && Date.now() - c.at < TTL ? c : null;
  } catch { return null; }
};
const keep = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* private mode */ } };

const get = async (path) => {
  const r = await fetch(`${API}/${path}`, { headers: { Accept: "application/vnd.github+json" } });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
};

const state = (job, run) => {
  if (!job) return run && run.status !== "completed" ? "building" : "unknown";
  if (job.status !== "completed") return "building";
  if (job.conclusion === "success") return "ok";
  if (job.conclusion === "cancelled" || job.conclusion === "skipped") return "stalled";
  return "failed";
};

const fetchHosts = async () => {
  const hit = cached();
  if (hit) return hit;
  const [dirs, runs] = await Promise.all([
    get("contents/system/per_host"),
    get("actions/workflows/build-hosts.yml/runs?branch=main&per_page=10"),
  ]);
  // a Set: a host shows once however the listing comes back
  const names = [...new Set(dirs.filter((d) => d.type === "dir").map((d) => d.name))].sort();
  const run = runs.workflow_runs.find((r) => r.event !== "pull_request") ?? null;
  const jobs = run ? (await get(`actions/runs/${run.id}/jobs?per_page=100`)).jobs : [];
  const byHost = new Map();
  for (const j of jobs) {
    const m = /^build \((.+)\)$/.exec(j.name);
    if (m) byHost.set(m[1], j);
  }
  const out = {
    at: Date.now(),
    run: run && { sha: run.head_sha.slice(0, 7), url: run.html_url, when: run.updated_at },
    hosts: names.map((name) => {
      const j = byHost.get(name);
      return { name, state: state(j, run), url: j?.html_url ?? run?.html_url ?? `https://github.com/${REPO}`, when: j?.completed_at ?? j?.started_at ?? null };
    }),
  };
  keep(out);
  return out;
};

let pending = null, info = null;
const load = () => (pending ??= fetchHosts().catch(() => ({ run: null, hosts: null })));

// a place in the sky from the name alone: either side of the machine, clear of
// the moon and the hoops, low enough to stay in frame on a wide screen
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 2166136261);
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// The scene is drawn 1600x700 and cropped to fill the frame, so on a phone
// only the middle of the sky shows. Stars keep to the part that is in view.
const view = (scene) => {
  const w = scene.clientWidth || 1600, h = scene.clientHeight || 700, k = Math.max(w / 1600, h / 700);
  const vw = w / k, vh = h / k;
  return { x0: 800 - vw / 2, x1: 800 + vw / 2, y0: 350 - vh / 2, y1: 350 + vh / 2 };
};
// Open sky only: not behind the wheels and their rays, the moon, a pole, a
// streetlight, a crow or a television, all of which would hide a star. The
// test runs on screen, so it holds for whatever the scene drew. Each scene
// seed scatters the hosts afresh; the same page and seed put them back.
const spots = (names, v, scene, seed) => {
  const ctm = scene.getScreenCTM();
  const blocks = [...scene.querySelectorAll(".moon .disc, .pole:not(.refl), .lamp, .crow, .tv")].map((e) => e.getBoundingClientRect());
  const x0 = v.x0 + 24, x1 = v.x1 - 24, y0 = Math.max(30, v.y0 + 44), y1 = Math.max(y0 + 40, Math.min(400, v.y1 - 40));
  const open = (x, y) => {
    if (Math.hypot(x - 800, y - 228) < 236) return false;
    if (!ctm) return true;
    const p = new DOMPoint(x, y).matrixTransform(ctm);
    return !blocks.some((r) => p.x > r.left - 12 && p.x < r.right + 12 && p.y > r.top - 12 && p.y < r.bottom + 12);
  };
  const taken = [];
  return names.map((name) => {
    const r = rng(hash(name) ^ Math.imul(seed, 0x9e3779b1));
    let best = null;
    for (let i = 0; i < 160; i++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
      const gap = Math.min(400, ...taken.map(([tx, ty]) => Math.hypot(tx - x, ty - y)));
      const score = (open(x, y) ? 1000 : 0) + Math.min(gap, 60);
      if (!best || score > best.score) best = { x, y, score };
      if (score >= 1048) break;
    }
    taken.push([best.x, best.y]);
    return best;
  });
};

const ago = (iso) => {
  if (!iso) return "";
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  if (m < 48 * 60) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
};

// a long thin cross for the flare, a short one turned 45 degrees under it
const FLARE = "M0 -11 L.65 -.65 L11 0 L.65 .65 L0 11 L-.65 .65 L-11 0 L-.65 -.65Z";
const FLARE2 = "M0 -4.6 L.5 -.5 L4.6 0 L.5 .5 L0 4.6 L-.5 .5 L-4.6 0 L-.5 -.5Z";
const STAR_SVG = `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="${FLARE}" /><path d="${FLARE2}" transform="rotate(45)"/><circle r="1.6"/></svg>`;
const PLANET_SVG = `<svg viewBox="-14 -10 28 20" aria-hidden="true"><circle class="globe" r="6"/><ellipse class="ring" rx="12" ry="3.4" transform="rotate(-18)"/></svg>`;

const el = (tag, attrs = {}, ns) => {
  const e = ns ? document.createElementNS(NS, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
};

// the readout lives in the frame as HTML, so its text stays crisp at any size
let probe, summary;
const ensureChrome = (frame) => {
  if (!probe || !probe.isConnected) {
    probe = el("div", { class: "probe", hidden: "" });
    probe.innerHTML = `<div class="probe-eye">${STAR_SVG}</div><div class="probe-card" role="status"><span class="probe-tag"></span><div class="probe-host">${PLANET_SVG}<b></b></div><p class="probe-state"></p><span class="probe-meta"></span></div>`;
    frame.append(probe);
  }
  if (!summary || !summary.isConnected) {
    summary = el("a", { class: "frame-tag tr", href: `https://github.com/${REPO}/actions/workflows/build-hosts.yml` });
    summary.textContent = "CELESTIAL // SCANNING";
    frame.append(summary);
  }
};

const show = (star) => {
  const h = star.__host, frame = probe.parentNode;
  // the star's own centre, not its box: the halo and flare are animating
  const fr = frame.getBoundingClientRect(), ctm = star.getScreenCTM();
  const c = ctm ? new DOMPoint(0, 0).matrixTransform(ctm) : { x: 0, y: 0 };
  const x = c.x - fr.left - frame.clientLeft, y = c.y - fr.top - frame.clientTop;
  probe.className = `probe ${h.state}${x > fr.width - 260 ? " flip" : ""}${y > fr.height - 150 ? " up" : ""}`;
  // the hovered halo is r 11 scaled 1.6 in scene units: make the box wide enough to hold it on screen
  const glow = 11 * 1.6 * (ctm ? Math.hypot(ctm.a, ctm.b) : 1);
  probe.style.setProperty("--eye", `${Math.max(48, Math.ceil(glow * 2 + 12))}px`);
  probe.style.left = `${x.toFixed(0)}px`;
  probe.style.top = `${y.toFixed(0)}px`;
  probe.querySelector(".probe-tag").textContent = `host // 0x${(hash(h.name) & 0xffff).toString(16).padStart(4, "0")}`;
  probe.querySelector(".probe-host b").textContent = h.name;
  probe.querySelector(".probe-state").textContent = STATES[h.state];
  const meta = [info.run?.sha && `cycle ${info.run.sha}`, ago(h.when || info.run?.when)].filter(Boolean).join(" :: ");
  probe.querySelector(".probe-meta").textContent = meta;
  probe.hidden = false;
};
const hide = () => { if (probe) probe.hidden = true; };

const mount = async (scene, seed = scene.__seed ?? 16) => {
  scene.__seed = seed;
  const frame = scene.closest(".frame");
  if (!frame) return;
  ensureChrome(frame);
  const d = (info = await load());
  if (!scene.isConnected) return;
  scene.querySelector(".hosts")?.remove();

  if (!d.hosts) {
    summary.textContent = "CELESTIAL // NO SIGNAL";
    summary.className = "frame-tag tr offline";
    return;
  }
  const bad = d.hosts.filter((h) => h.state === "failed").length;
  const busy = d.hosts.filter((h) => h.state === "building").length;
  const ok = d.hosts.filter((h) => h.state === "ok").length;
  summary.textContent = bad ? `CELESTIAL // ${bad} BREACHED` : busy ? `CELESTIAL // ${busy} UNDER CONSTRUCTION` : `CELESTIAL // ${ok}/${d.hosts.length} SPHERES UP`;
  summary.className = `frame-tag tr ${bad ? "failed" : busy ? "building" : ok === d.hosts.length ? "ok" : "unknown"}`;

    const g = el("g", { class: "hosts" }, true);
  spots(d.hosts.map((h) => h.name), view(scene), scene, seed).forEach((p, i) => {
    const h = d.hosts[i];
    const a = el("a", { class: `host ${h.state}`, href: h.url, target: "_blank", rel: "noopener", "aria-label": `${h.name}: ${STATES[h.state]}`, transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`, style: `--d:-${((hash(h.name) % 70) / 10).toFixed(1)}s` }, true);
    a.innerHTML = `<circle class="halo" r="11"/><path class="flare" d="${FLARE}"/><path class="flare short" d="${FLARE2}" transform="rotate(45)"/><circle class="core" r="1.7"/><circle class="hit" r="16"/>`;
    a.__host = h;
    g.append(a);
  });
  // in the sky, in front of the clouds and behind the machine and the poles,
  // which let the pointer through to it (see .scene * in main.css)
  g.prepend(el("defs", {}, true));
  g.firstChild.innerHTML = `<radialGradient id="hostglow"><stop offset="0" stop-color="currentColor" stop-opacity=".9"/><stop offset=".35" stop-color="currentColor" stop-opacity=".25"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>`;
  const mach = scene.querySelector(".mach");
  if (mach) mach.before(g); else scene.append(g);
};

// one set of listeners for every scene drawn: the stars come and go with seeds
export const hosts = (scene) => {
  if (!scene || scene.__hosts) return;
  scene.__hosts = true;
  const on = (e) => { const s = e.target.closest?.(".host"); if (s?.__host) show(s); };
  const off = (e) => { if (e.target.closest?.(".host") && !e.relatedTarget?.closest?.(".host")) hide(); };
  scene.addEventListener("pointerover", on);
  scene.addEventListener("pointerout", off);
  scene.addEventListener("focusin", on);
  scene.addEventListener("focusout", off);
  addEventListener("scroll", hide, { passive: true });
  let t;
  addEventListener("resize", () => { hide(); clearTimeout(t); t = setTimeout(() => mount(scene), 250); });
};
export const mountHosts = (scene, seed) => { if (scene) mount(scene, seed); };
