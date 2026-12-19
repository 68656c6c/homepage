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
// main.js calls this again after every page swap
window.renderDiagrams = render;
render();
