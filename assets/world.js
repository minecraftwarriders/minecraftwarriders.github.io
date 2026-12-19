/*
 * War Riders site world: pixel sprites + "Advancement Made!" toasts.
 * Sprites are 9x9 grids drawn as crisp SVG. Letters:
 *   c = the element's own colour (--c / data-color), d = a darker shade of it,
 *   w white, k outline, plus fixed block colours below. "." is empty.
 */
(() => {
  const FIXED = {
    w: "#ffffff", k: "#1b1b1b", g: "#5aa83a", G: "#3c7a26", b: "#8a5a2b", B: "#5e3b1a",
    s: "#a0a0a0", S: "#6b6b6b", y: "#ffd84a", Y: "#c99a1a", r: "#d9312b", R: "#ff7b7b",
    l: "#9fdcff", p: "#c9a27a", n: "#e0c39a",
  };

  const SPRITES = {
    snowflake: ["....c....", ".c..c..c.", "..c.c.c..", "...cwc...", "ccccwcccc", "...cwc...", "..c.c.c..", ".c..c..c.", "....c...."],
    heart: [".kk...kk.", "kcck.kcck", "kwcckccck", "kccccccck", ".kcccccdk", "..kcccdk.", "...kcdk..", "....kk...", "........."],
    note: ["...kkkkkk", "...kcccck", "...k....k", "...k....k", "...k....k", ".kkk..kkk", "kcck.kcck", "kkk..kkk.", "........."],
    star: ["....k....", "...kck...", "kkkkckkkk", "kcccwccck", ".kccccck.", "..kcccck.", "..kckkck.", ".kck..kck", ".kk....kk"],
    flame: ["....k....", "...kck...", "..kcck...", "..kccck..", ".kccwcck.", ".kcwwwck.", ".kcwwwck.", "..kcwck..", "...kkk..."],
    aurora: ["c........", ".c.....d.", ".cc...dd.", "..cc.dd..", "...ccd...", "..ddcc...", ".dd..cc..", "dd....cc.", "........c"],
    cane: ["...kkk...", "..krwrk..", ".kw...wk.", ".kr...rk.", "......wk.", "......rk.", "......wk.", "......rk.", "......kk."],
    tag: [".....kkk.", "....kcck.", "...kccwk.", "..kccck..", ".kccck...", "kcccck...", "kccck....", ".kck.....", "..k......"],
    paw: ["..k...k..", ".kck.kck.", ".kck.kck.", "k.k...k.k", "kck...kck", ".k.kkk.k.", "..kccck..", ".kccccck.", "..kkkkk.."],
    cookie: ["..kkkkk..", ".knnnnnk.", "knBnnnBnk", "knnnnnnnk", "knnBnnnnk", "knnnnnBnk", "knBnnnnnk", ".knnnnnk.", "..kkkkk.."],
    firework: ["c...y...c", ".c..y..c.", "..c.y.c..", "...cyc...", "yyyywyyyy", "...cyc...", "..c.y.c..", ".c..y..c.", "c...y...c"],
    bolt: ["....kkkk.", "...kcck..", "..kcck...", ".kccckkk.", ".kkkccck.", "...kcck..", "..kcck...", ".kck.....", ".kk......"],
    bed: [".........", ".........", "kkkkkkkkk", "kwwkrrrrk", "kwwkrrrrk", "kkkkkkkkk", "kbbbbbbbk", "kB.....Bk", "kk.....kk"],
    sword: [".......kk", "......kwk", ".....kwk.", "....kwk..", ".k.kwk...", "..kwk....", "..bk.....", ".bkk.....", "kb......."],
    grass: ["ggggggggg", "gGgggGggg", "GbGbGGbGb", "bbbBbbbbb", "bBbbbbBbb", "bbbbBbbbb", "bbBbbbbBb", "bbbbbbbbb", "bBbbbBbbb"],
    gear: ["...kkk...", ".k.ksk.k.", "kskssskSk", ".kssSssk.", "kssS.Sssk", ".kssSssk.", "kSksssksk", ".k.ksk.k.", "...kkk..."],
    book: [".kkkkkkk.", "kbbbbbbbk", "kbwwwwwbk", "kbwkkkwbk", "kbwwwwwbk", "kbwkkwwbk", "kbwwwwwbk", "kbbbbbbbk", ".kkkkkkk."],
    chest: [".kkkkkkk.", "kbbbbbbbk", "kbBBBBBbk", "kkkkykkkk", "kbbbybbbk", "kbbbbbbbk", "kbBBBBBbk", "kbbbbbbbk", "kkkkkkkkk"],
    cart: [".........", "kk.......", ".kkkkkkkk", ".kcccccck", ".kcccccck", "..kccccck", "..kkkkkk.", "..k...k..", ".kkk.kkk."],
    copy: ["kkkkkk...", "kwwwwk...", "kwkkkkkk.", "kwkwwwwwk", "kwkwwwwwk", "kkkwwwwwk", "..kwwwwwk", "..kwwwwwk", "..kkkkkkk"],
    lock: ["...kkk...", "..k...k..", "..k...k..", ".kkkkkkk.", ".kyyyyyk.", ".kyykyyk.", ".kyykyyk.", ".kyyyyyk.", ".kkkkkkk."],
    gem: ["..kkkkk..", ".kwcccck.", "kcwcccdck", "kkkkkkkkk", "kcccccddk", ".kcccddk.", "..kccdk..", "...kdk...", "....k...."],
    crown: [".........", "k...k...k", "kk.kck.kk", "kckkcckck", "kccccccck", "kccrcrcck", "kccccccck", "kkkkkkkkk", "........."],
    hat: [".........", "...kkk...", "..kcwck..", "..kccck..", "..kccck..", "..kdddk..", ".kkkkkkk.", "kccccccck", "kkkkkkkkk"],
    chat: [".kkkkkkk.", "kccccccck", "kcwcwcwck", "kccccccck", ".kkkkkkk.", "..kck....", "..kk.....", ".........", "........."],
    arrow: ["......kkk", ".....kwck", "......kck", ".....k.kk", "....k....", "...k.....", "kkk......", "kck......", "kkk......"],
    armor: ["kkk...kkk", "kcck.kcck", "kccckccck", "kcwccccck", "kkkccckkk", "..kccck..", "..kccck..", "..kdddk..", "..kkkkk.."],
    wings: ["k.......k", "kk.....kk", "kck...kck", "kcck.kcck", "kcwckcwck", "kccckccck", ".kck.kck.", ".kk...kk.", "........."],
    balloon: ["..kkkk...", ".kcwcck..", ".kwccck..", ".kcccck..", ".kcccck..", "..kcck...", "...kk....", "....k....", "...k....."],
    shield: ["kkkkkkkkk", "kcccwccck", "kcccwccck", "kwwwwwwwk", "kcccwccck", ".kccwcck.", ".kccwcck.", "..kcwck..", "...kkk..."],
  };

  function shade(hex, f) {
    const n = parseInt(String(hex).replace("#", ""), 16);
    if (Number.isNaN(n)) return "#444";
    const ch = (i) => Math.max(0, Math.min(255, Math.round(((n >> i) & 255) * f)));
    return `#${[16, 8, 0].map((i) => ch(i).toString(16).padStart(2, "0")).join("")}`;
  }

  function sprite(name, color = "#55ffff") {
    const grid = SPRITES[name];
    if (!grid) return "";
    const pal = { ...FIXED, c: color, d: shade(color, 0.62) };
    let rects = "";
    grid.forEach((row, y) =>
      [...row.padEnd(9, ".").slice(0, 9)].forEach((ch, x) => {
        if (ch !== "." && pal[ch]) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[ch]}"/>`;
      })
    );
    return `<svg viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${rects}</svg>`;
  }

  function paint(root = document) {
    root.querySelectorAll("[data-sprite]").forEach((el) => {
      if (el.dataset.painted === el.dataset.sprite + (el.dataset.color || "")) return;
      el.innerHTML = sprite(el.dataset.sprite, el.dataset.color || undefined);
      el.dataset.painted = el.dataset.sprite + (el.dataset.color || "");
    });
  }

  /* "Advancement Made!" toast, queued, one at a time */
  const queue = [];
  let showing = false;
  function toast(title, body, icon = "grass", color) {
    queue.push({ title, body, icon, color });
    if (!showing) next();
  }
  function next() {
    const item = queue.shift();
    if (!item) {
      showing = false;
      return;
    }
    showing = true;
    let host = document.querySelector(".mc-toasts");
    if (!host) {
      host = document.createElement("div");
      host.className = "mc-toasts";
      host.setAttribute("role", "status");
      host.setAttribute("aria-live", "polite");
      document.body.appendChild(host);
    }
    const el = document.createElement("div");
    el.className = "mc-toast";
    el.innerHTML = `<span class="mc-toast-icon">${sprite(item.icon, item.color)}</span><span><b>${item.title}</b><span>${item.body}</span></span>`;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add("is-in"));
    setTimeout(() => {
      el.classList.remove("is-in");
      setTimeout(() => {
        el.remove();
        next();
      }, 380);
    }, 2600);
  }

  // Copy buttons: mark the matching advancement done and pop a toast.
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    const first = !localStorage.getItem("wrAdvJoined");
    localStorage.setItem("wrAdvJoined", "1");
    document.querySelectorAll('[data-adv="join"]').forEach((n) => n.classList.add("is-done"));
    toast(first ? "Advancement Made!" : "Copied!", first ? "Copied the server IP" : btn.dataset.copy, "copy");
  });
  if (localStorage.getItem("wrAdvJoined")) {
    document.addEventListener("DOMContentLoaded", () =>
      document.querySelectorAll('[data-adv="join"]').forEach((n) => n.classList.add("is-done"))
    );
  }

  window.WR = { sprite, paint, toast };
  new MutationObserver(() => paint()).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", () => paint());
  paint();
})();
