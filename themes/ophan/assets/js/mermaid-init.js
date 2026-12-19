// Mermaid themed from the ophan tokens. Read the live CSS variables so a token change carries over.
const css = getComputedStyle(document.documentElement);
const t = (name) => css.getPropertyValue(name).trim();

window.mermaid.initialize({
  startOnLoad: false,
  theme: "base",
  securityLevel: "strict",
  fontFamily: t("--mono"),
  flowchart: { curve: "linear", padding: 14, nodeSpacing: 28, rankSpacing: 46 },
  themeVariables: {
    darkMode: true,
    fontSize: "13px",
    fontFamily: t("--mono"),
    background: "#000",
    mainBkg: "#120405",
    primaryColor: "#120405",
    primaryBorderColor: t("--red-dim"),
    primaryTextColor: t("--fg"),
    secondaryColor: "#120405",
    tertiaryColor: "#000",
    textColor: t("--fg"),
    lineColor: t("--fg-2"),
    clusterBkg: "transparent",
    clusterBorder: t("--dim"),
    titleColor: t("--dim"),
    edgeLabelBackground: "#000",
    actorBkg: "#120405",
    actorBorder: t("--red-dim"),
    actorTextColor: t("--fg"),
    signalColor: t("--fg-2"),
    signalTextColor: t("--fg"),
    noteBkgColor: "#000",
    noteBorderColor: t("--dim"),
    noteTextColor: t("--dim"),
  },
});

async function render() {
  await document.fonts.ready;
  const blocks = [...document.querySelectorAll("pre.mermaid:not([data-processed])")];
  if (!blocks.length) return;
  for (const b of blocks) b.textContent = reserveTitleRows(b.textContent);
  await window.mermaid.run({ nodes: blocks });
  titleBlocks();
  roomyArrows();
}

// A titled group (block:id["Title"]) gets an empty first row, so the title has room above its children.
function reserveTitleRows(src) {
  if (!/^\s*block-beta/.test(src)) return src;
  return src.replace(/^(\s*)block:[^\s\[]+\[[^\]]*\](?::\d+)?\s*\n(\s*)columns\s+(\d+)\s*$/gm,
    (m, _i, ind, n) => `${m}\n${ind}space:${n}`);
}

// block-beta draws a composite block's label in its centre, under the child blocks.
// Move it to the top-left corner so it reads as the group's title.
function titleBlocks() {
  for (const rect of document.querySelectorAll('svg[aria-roledescription="block"] rect.composite')) {
    const label = rect.parentNode.querySelector(":scope > g.label");
    if (!label) continue;
    const x = Number(rect.getAttribute("x")) + 10;
    const y = Number(rect.getAttribute("y")) + 6;
    label.setAttribute("transform", `translate(${x}, ${y})`);
    label.classList.add("block-title");
    rect.parentNode.parentNode.appendChild(rect.parentNode.cloneNode(false)).appendChild(label);
  }
}

// A block arrow (id<["label"]>(x)) is sized so its label runs into the heads.
// Stretch the shaft along the arrow's axis until the label has 12px either side.
function roomyArrows() {
  for (const poly of document.querySelectorAll('svg[aria-roledescription="block"] g.node > polygon.label-container')) {
    const pts = poly.getAttribute("points").trim().split(/\s+/).map((p) => p.split(",").map(Number));
    if (pts.length !== 7 && pts.length !== 10) continue;
    const label = poly.parentNode.querySelector(":scope > g.label foreignObject");
    if (!label) continue;
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    const flat = w >= h, a = flat ? 0 : 1, b = 1 - a;
    const along = pts.map((p) => p[a]), across = pts.map((p) => p[b]);
    const lo = Math.min(...across), hi = Math.max(...across), mid = (lo + hi) / 2;
    const shaft = along.filter((_, i) => across[i] > lo && across[i] < hi && Math.abs(across[i] - mid) > 0.5);
    const len = shaft.length ? Math.max(...shaft) - Math.min(...shaft) : 0;
    const need = Number(label.getAttribute(flat ? "width" : "height")) + 24;
    const grow = Math.max(0, need - len) / 2;
    if (!grow) continue;
    const c = (Math.min(...along) + Math.max(...along)) / 2;
    for (const p of pts) p[a] += p[a] < c ? -grow : p[a] > c ? grow : 0;
    poly.setAttribute("points", pts.map((p) => p.join(",")).join(" "));
  }
}

// main.js calls this again after every page swap
window.renderDiagrams = render;
render();
