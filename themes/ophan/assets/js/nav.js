// Moving between pages without leaving this one. A link inside the site is
// fetched and only what lies under the header is swapped, with a crossfade,
// so the scene, the radio and the clock keep running instead of starting
// over, and every browser gets the same transition. Anything unusual (a new
// tab, another site, a file, a failed fetch) falls back to a normal load.

const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pages = new Map();
let current = 0, shown = location.pathname + location.search;

const local = (a) => {
  if (!a || a.target || a.hasAttribute("download") || a.dataset.reload !== undefined) return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return null;
  if (/\.[a-z0-9]+$/i.test(url.pathname) && !url.pathname.endsWith(".html")) return null; // rss, images
  if (url.pathname === location.pathname && url.search === location.search && url.hash) return null; // in-page anchor
  return url;
};

const load = (url) => {
  const key = url.pathname + url.search;
  if (!pages.has(key))
    pages.set(key, fetch(key, { headers: { Accept: "text/html" } })
      .then((r) => (r.headers.get("content-type") ?? "").includes("text/html") ? r.text() : Promise.reject(new Error("not html")))
      .then((html) => new DOMParser().parseFromString(html, "text/html"))
      .catch((e) => { pages.delete(key); throw e; }));
  return pages.get(key);
};

const fade = (el, frames, ms) => (still ? Promise.resolve() : el.animate(frames, { duration: ms, easing: "ease-in-out", fill: "both" }).finished.catch(() => {}));

export const navigation = ({ main, before, after }) => {
  if (!main || !window.fetch || !window.DOMParser) return;
  main.tabIndex = -1;

  const go = async (url, { push = true, scroll = null } = {}) => {
    const me = ++current;
    let doc;
    const out = fade(main, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(6px)" }], 180);
    try { [doc] = await Promise.all([load(url), out]); }
    catch { location.href = url.href; return; }
    if (me !== current) return;
    const next = doc.querySelector("main");
    if (!next) { location.href = url.href; return; }

    if (push) {
      history.replaceState({ ...history.state, scroll: scrollY }, "");
      history.pushState({ scroll: 0 }, "", url.href);
    }
    shown = url.pathname + url.search;
    document.title = doc.title;
    for (const sel of ['meta[name="description"]', 'link[rel="canonical"]', 'meta[property="og:title"]', 'meta[property="og:url"]', 'meta[property="og:description"]']) {
      const mine = document.head.querySelector(sel), theirs = doc.head.querySelector(sel);
      if (mine && theirs) mine.replaceWith(theirs.cloneNode());
    }
    const wasInner = document.body.classList.contains("is-inner");
    document.body.className = doc.body.className;
    const nav = document.querySelector(".ident nav"), navNext = doc.querySelector(".ident nav");
    if (nav && navNext) nav.innerHTML = navNext.innerHTML;
    document.querySelector(".progress")?.remove();
    const bar = doc.querySelector(".progress");
    if (bar) document.body.prepend(bar);

    before?.({ inner: document.body.classList.contains("is-inner"), changed: wasInner !== document.body.classList.contains("is-inner") });
    main.replaceChildren(...[...next.childNodes].map((n) => document.importNode(n, true)));
    // scripts only some pages carry (the diagram renderer) are not in this
    // document yet: load them in order, once
    for (const s of doc.querySelectorAll("body script[src]")) {
      const src = s.getAttribute("src");
      if ([...document.scripts].some((m) => m.getAttribute("src") === src)) continue;
      const el = document.createElement("script");
      el.src = src;
      if (s.integrity) el.integrity = s.integrity;
      el.async = false;
      document.body.append(el);
    }

    const target = url.hash && document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (scroll !== null) window.scrollTo({ top: scroll, behavior: "instant" });
    else if (target) target.scrollIntoView({ behavior: "instant" });
    else {
      // back to where the content starts, not to the very top, when the
      // header would otherwise be scrolled past
      const top = main.getBoundingClientRect().top + scrollY - 12;
      if (scrollY > top) window.scrollTo({ top, behavior: "instant" });
    }
    main.focus({ preventScroll: true });
    after?.();
    await fade(main, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], 320);
    if (me === current) main.getAnimations().forEach((a) => a.cancel());
  };

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.("a[href]");
    if (!a || a.closest(".scene")) return;
    const url = local(a);
    if (!url) return;
    e.preventDefault();
    if (url.href === location.href) return;
    go(url);
  });
  // start fetching as soon as the pointer settles on a link
  const warm = (e) => { const url = local(e.target.closest?.("a[href]")); if (url && url.pathname !== location.pathname) load(url).catch(() => {}); };
  document.addEventListener("pointerover", warm, { passive: true });
  document.addEventListener("focusin", warm);

  history.scrollRestoration = "manual";
  history.replaceState({ ...history.state, scroll: scrollY }, "");
  // back and forward: a different page is swapped in; a hash on the same
  // page is left to the browser
  addEventListener("popstate", (e) => {
    if (location.pathname + location.search === shown) return;
    go(new URL(location.href), { push: false, scroll: e.state?.scroll ?? 0 });
  });
};
