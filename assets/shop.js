/*
 * War Riders store (store.html, coins.html, cart.html).
 * Needs shop-config.js, shop-data.js and world.js.
 * The cart only ever holds Snowflake bundles. Cosmetics are bought in-game.
 */
(() => {
  const CONFIG = window.WR_SHOP_CONFIG || {};
  const DATA = window.WR_SHOP_DATA || { bundles: [], categories: [], cosmetics: [] };
  const CART_KEY = "warRidersOrderItems"; // shared with site.js cart counter
  const BASE_RATE = 100 / 0.99; // Snowflakes per dollar in the smallest bundle

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[c]);
  const usd = (n) => `$${Number(n || 0).toFixed(2)}`;
  const num = (n) => Number(n || 0).toLocaleString("en-US");
  const SF = `<i class="sf" data-sprite="snowflake" data-color="#55ffff" aria-hidden="true"></i>`;
  const flakes = (n) => `${SF}<span class="sf-num">${num(n)}</span><span class="sr-only"> Snowflakes</span>`;
  const bundleById = (id) => DATA.bundles.find((b) => b.id === id);
  const bonusOf = (b) => Math.round(((b.snowflakes / b.price) / BASE_RATE) * 100 - 100);
  const catLabel = (id) => DATA.categories.find((c) => c.id === id)?.label || id;

  /* ---------- cart (bundles only) ---------- */
  function readCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(raw) ? raw.map(String).filter((id) => bundleById(id)) : [];
    } catch {
      return [];
    }
  }
  function writeCart(ids) {
    localStorage.setItem(CART_KEY, JSON.stringify(ids));
    window.dispatchEvent(new CustomEvent("war-riders-cart-change"));
  }
  const addBundle = (id) => bundleById(id) && writeCart([...readCart(), id]);
  function removeOne(id) {
    const ids = readCart();
    const i = ids.lastIndexOf(id);
    if (i >= 0) ids.splice(i, 1);
    writeCart(ids);
  }
  function grouped() {
    const map = new Map();
    for (const id of readCart()) map.set(id, (map.get(id) || 0) + 1);
    return DATA.bundles.filter((b) => map.has(b.id)).map((b) => ({ bundle: b, qty: map.get(b.id) }));
  }
  const totals = () =>
    grouped().reduce(
      (t, { bundle, qty }) => ({ usd: t.usd + bundle.price * qty, flakes: t.flakes + bundle.snowflakes * qty, count: t.count + qty }),
      { usd: 0, flakes: 0, count: 0 }
    );

  /* ---------- checkout (Tebex is the only payment hook) ---------- */
  const tebexBase = () => {
    const u = typeof CONFIG.TEBEX_STORE_URL === "string" ? CONFIG.TEBEX_STORE_URL.trim().replace(/\/+$/, "") : "";
    return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : "";
  };
  const checkoutReady = () => tebexBase() !== "";
  const buyUrl = (b) => {
    const base = tebexBase();
    if (!base) return "";
    const id = String(b.packageId || "").trim();
    return /^\d+$/.test(id) ? `${base}/package/${id}` : base;
  };
  function checkoutButtonHtml() {
    if (!checkoutReady()) {
      return `<a class="mc-btn is-discord is-block" href="${esc(CONFIG.DISCORD_URL)}" target="_blank" rel="noopener">Store opening soon, join the Discord</a>`;
    }
    return `<a class="mc-btn is-go is-block" href="${esc(tebexBase())}" rel="noopener">Checkout on Tebex</a>`;
  }
  const qtyHtml = (b, qty) => `
    <span class="mc-qty">
      <button type="button" data-minus="${esc(b.id)}" aria-label="Remove one ${esc(b.name)}">-</button>
      <b>${qty}</b>
      <button type="button" data-plus="${esc(b.id)}" aria-label="Add one ${esc(b.name)}">+</button>
    </span>`;

  /* ---------- side cart (store + Snowflakes pages) ---------- */
  function renderMiniCart() {
    const box = $("#wrMiniCart");
    const rows = grouped();
    const t = totals();
    if (box) {
      box.innerHTML = `
        <div class="mc-window-title"><h2>Cart</h2><small>${t.count ? `${t.count} item${t.count === 1 ? "" : "s"}` : "Empty"}</small></div>
        <div class="cart-slots">
          ${
            rows.length
              ? rows
                  .map(
                    ({ bundle, qty }) => `
              <div class="cart-slot">
                <span class="slot"><i data-sprite="snowflake" data-color="#55ffff"></i><b class="slot-count">${qty > 1 ? qty : ""}</b></span>
                <span class="cart-slot-name">${esc(bundle.name)}<small>${flakes(bundle.snowflakes)}</small></span>
                ${qtyHtml(bundle, qty)}
              </div>`
                  )
                  .join("")
              : `<p class="cart-empty">Empty. Add a Snowflake bundle, then spend the Snowflakes on cosmetics in-game.</p>`
          }
        </div>
        ${rows.length ? `<div class="cart-total"><span>${flakes(t.flakes)}</span><strong>${usd(t.usd)}</strong></div>` : ""}
        ${checkoutButtonHtml()}
        ${rows.length ? `<a class="cart-link" href="./cart.html#cart">View full cart</a>` : ""}
        ${checkoutReady() ? "" : `<p class="cart-fine">Payments aren't open yet. Nothing is charged on this site.</p>`}`;
    }
    const bar = $("#wrCartBar");
    if (bar) {
      bar.hidden = t.count === 0;
      bar.innerHTML = `<a class="mc-btn is-go is-block" href="./cart.html#cart"><span>Cart: ${t.count} · ${num(t.flakes)} Snowflakes</span><strong>${usd(t.usd)}</strong></a>`;
    }
  }

  /* ---------- Snowflake bundles ---------- */
  function bundleNode(b, i) {
    const bonus = bonusOf(b);
    return `
      <div class="adv bundle ${i >= 4 ? "is-challenge" : i >= 2 ? "is-goal" : ""}" id="${esc(b.id)}">
        <div class="adv-frame"><i data-sprite="snowflake" data-color="${["#9fdcff", "#7fd0ff", "#55ffff", "#55ffff", "#bff7ff", "#ffffff"][i] || "#55ffff"}"></i></div>
        <div class="adv-label">
          <div class="adv-title"><span>${esc(b.name)}</span>${b.tag ? `<em class="mc-tagline">${esc(b.tag)}</em>` : ""}</div>
          <div class="adv-body">
            <div class="bundle-amount">${flakes(b.snowflakes)}</div>
            <p class="bundle-bonus ${bonus > 0 ? "" : "is-none"}">${bonus > 0 ? `+${bonus}% more Snowflakes per dollar` : "The starter bundle"}</p>
            ${
              checkoutReady()
                ? `<a class="mc-btn is-go is-block" href="${esc(buyUrl(b))}" rel="noopener">Buy · ${usd(b.price)}</a>`
                : `<button class="mc-btn is-go is-block" type="button" data-add="${esc(b.id)}">Add to cart · ${usd(b.price)}</button>`
            }
          </div>
        </div>
      </div>`;
  }
  function renderBundles() {
    ["#wrBundleGrid", "#wrBundleStrip"].forEach((sel) => {
      const el = $(sel);
      if (el) el.innerHTML = DATA.bundles.map(bundleNode).join("");
    });
  }

  /* ---------- cosmetics catalogue ---------- */
  const view = { tab: "all", q: "" };
  function renderTabs() {
    const tabs = $("#wrTabs");
    if (!tabs) return;
    const count = (id) => DATA.cosmetics.filter((c) => (id === "advent" ? c.advent : c.cat === id)).length;
    const list = [
      { id: "all", label: "All", icon: "chest", n: DATA.cosmetics.length },
      ...DATA.categories.map((c) => ({ ...c, n: count(c.id) })),
      { id: "advent", label: "Advent", icon: "lock", n: count("advent") },
    ];
    tabs.innerHTML = list
      .map(
        (t) => `<button type="button" role="tab" class="mc-tab ${view.tab === t.id ? "is-active" : ""}" aria-selected="${view.tab === t.id}" data-tab="${t.id}">
            <i data-sprite="${t.icon}" data-color="#55ffff"></i>${esc(t.label)}<small>${t.n}</small></button>`
      )
      .join("");
  }
  function renderCatalogue() {
    const grid = $("#wrGrid");
    if (!grid) return;
    const q = view.q.trim().toLowerCase();
    const items = DATA.cosmetics.filter((c) => {
      if (view.tab === "advent" && !c.advent) return false;
      if (view.tab !== "all" && view.tab !== "advent" && c.cat !== view.tab) return false;
      return !q || `${c.name} ${catLabel(c.cat)}`.toLowerCase().includes(q);
    });
    const title = $("#wrPaneTitle");
    if (title) title.textContent = view.tab === "all" ? "All cosmetics" : view.tab === "advent" ? "Advent exclusives" : catLabel(view.tab);
    const note = $("#wrTabNote");
    if (note) {
      const cat = DATA.categories.find((c) => c.id === view.tab);
      note.textContent = cat
        ? cat.note
        : view.tab === "advent"
          ? "Unlocked from the Advent calendar in-game. They can't be bought."
          : "Buy with /shop in-game, equip with /cosmetics.";
    }
    const frameKind = { trails: "", titles: "is-goal", pets: "is-goal", kills: "is-challenge" };
    grid.innerHTML = items.length
      ? items
          .map(
            (c) => `
        <div class="adv cosmetic ${c.advent ? "is-locked" : frameKind[c.cat] || ""}">
          <div class="adv-frame"><i data-sprite="${esc(c.icon)}" data-color="${esc(c.color)}"></i></div>
          <div class="adv-label">
            <div class="adv-title"><span>${esc(c.name)}</span></div>
            <div class="adv-body">
              <span class="cosmetic-cat">${esc(catLabel(c.cat))}</span>
              ${
                c.advent
                  ? `<span class="cosmetic-price is-locked"><i data-sprite="lock"></i>Advent exclusive</span>`
                  : `<span class="cosmetic-price">${flakes(c.price)}</span>`
              }
            </div>
          </div>
        </div>`
          )
          .join("")
      : `<p class="cart-empty">Nothing matches "${esc(view.q)}".</p>`;
  }

  /* ---------- full cart page ---------- */
  function renderCartPage() {
    const list = $("#wrCartList");
    const sum = $("#wrCartSummary");
    if (!list || !sum) return;
    const rows = grouped();
    const t = totals();
    list.innerHTML = rows.length
      ? rows
          .map(
            ({ bundle, qty }) => `
        <div class="cart-row">
          <span class="slot slot-lg"><i data-sprite="snowflake" data-color="#55ffff"></i><b class="slot-count">${qty > 1 ? qty : ""}</b></span>
          <span class="cart-row-info"><b>${checkoutReady() ? `<a href="${esc(buyUrl(bundle))}" rel="noopener">${esc(bundle.name)}</a>` : esc(bundle.name)}</b><span>${flakes(bundle.snowflakes)} · ${usd(bundle.price)} each</span></span>
          ${qtyHtml(bundle, qty)}
          <strong class="cart-row-line">${usd(bundle.price * qty)}</strong>
        </div>`
          )
          .join("")
      : `<div class="cart-empty-big"><span class="slot slot-lg"></span><b>Your cart is empty</b>
           <p>Pick a Snowflake bundle, then spend the Snowflakes on cosmetics in-game.</p>
           <a class="mc-btn is-go" href="./coins.html">Get Snowflakes</a></div>`;
    sum.innerHTML = `
      <div class="mc-window-title"><h2>Order</h2></div>
      <div class="cart-sum-row"><span>Snowflakes</span><b>${flakes(t.flakes)}</b></div>
      <div class="cart-sum-row is-total"><span>Total</span><b>${usd(t.usd)}</b></div>
      ${checkoutButtonHtml()}
      ${rows.length ? `<button class="cart-link" type="button" data-clear>Clear cart</button>` : ""}
      <p class="cart-fine">${
        checkoutReady()
          ? "Checkout opens our Tebex store. Add these bundles to the Tebex basket, pay, and enter your Minecraft username. Snowflakes arrive in-game, even if you're offline."
          : "Payments aren't open yet, so nothing can be charged here. Join the Discord to hear when the store opens."
      }</p>`;
  }

  const renderAll = () => {
    renderMiniCart();
    renderCartPage();
  };

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      const b = bundleById(add.dataset.add);
      addBundle(add.dataset.add);
      window.WR?.toast("Added to cart", `${b.name}: ${num(b.snowflakes)} Snowflakes`, "snowflake", "#55ffff");
      return;
    }
    const plus = e.target.closest("[data-plus]");
    if (plus) return addBundle(plus.dataset.plus);
    const minus = e.target.closest("[data-minus]");
    if (minus) return removeOne(minus.dataset.minus);
    if (e.target.closest("[data-clear]")) return writeCart([]);
    const tab = e.target.closest("#wrTabs [data-tab]");
    if (tab) {
      view.tab = tab.dataset.tab;
      renderTabs();
      renderCatalogue();
    }
  });
  $("#wrSearch")?.addEventListener("input", (e) => {
    view.q = e.target.value;
    renderCatalogue();
  });
  window.addEventListener("war-riders-cart-change", renderAll);
  window.addEventListener("storage", renderAll);

  // Drop anything left over from the old store (old cosmetic product ids).
  try {
    const stored = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    if (!Array.isArray(stored) || stored.length !== readCart().length) writeCart(readCart());
  } catch {
    writeCart([]);
  }

  renderBundles();
  renderTabs();
  renderCatalogue();
  renderAll();
})();
