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
  const tebexToken = () => {
    const t = typeof CONFIG.TEBEX_PUBLIC_TOKEN === "string" ? CONFIG.TEBEX_PUBLIC_TOKEN.trim() : "";
    return /^[a-z0-9]{4}-[a-z0-9]+$/i.test(t) ? t : "";
  };
  const checkoutReady = () => tebexBase() !== "" && tebexToken() !== "";
  const NAME_KEY = "warRidersMcName";
  const NAME_OK = /^\.?[A-Za-z0-9_]{3,16}$/; // Java names; a leading "." is a Bedrock (Geyser) name
  const savedName = () => {
    try {
      return localStorage.getItem(NAME_KEY) || "";
    } catch {
      return "";
    }
  };
  let busy = false;

  function checkoutHtml(hasItems) {
    if (!checkoutReady()) {
      return `<a class="mc-btn is-discord is-block" href="${esc(CONFIG.DISCORD_URL)}" target="_blank" rel="noopener">Store opening soon, join the Discord</a>`;
    }
    if (!hasItems) return "";
    return `
      <form class="checkout-form" data-checkout novalidate>
        <label class="checkout-label">Minecraft username
          <input class="mc-search checkout-name" name="mcname" type="text" value="${esc(savedName())}" placeholder="Steve" maxlength="17"
            autocomplete="username" autocapitalize="off" spellcheck="false" required />
        </label>
        <p class="checkout-error" role="alert" hidden></p>
        <button class="mc-btn is-go is-block" type="submit"${busy ? " disabled" : ""}>${busy ? "Opening checkout…" : "Checkout on Tebex"}</button>
      </form>`;
  }

  // Build a Tebex basket for this cart and send the buyer to Tebex's payment page.
  async function startCheckout(form) {
    const input = form.querySelector(".checkout-name");
    const errorBox = form.querySelector(".checkout-error");
    const button = form.querySelector("button[type=submit]");
    const showError = (msg) => {
      errorBox.innerHTML = msg;
      errorBox.hidden = false;
    };
    errorBox.hidden = true;
    const name = input.value.trim();
    if (!NAME_OK.test(name)) {
      showError("Type the exact Minecraft username that should get the Snowflakes (3-16 letters, numbers or _).");
      input.focus();
      return;
    }
    const rows = grouped();
    const missing = rows.find(({ bundle }) => !/^\d+$/.test(String(bundle.packageId || "")));
    if (!rows.length) return;
    if (missing) {
      showError(`${esc(missing.bundle.name)} isn't on Tebex yet. Remove it to check out.`);
      return;
    }
    try {
      localStorage.setItem(NAME_KEY, name);
    } catch {}
    busy = true;
    button.disabled = true;
    button.textContent = "Opening checkout…";
    const api = "https://headless.tebex.io/api";
    const here = (page) => new URL(page, location.href).href;
    const post = async (url, body) => {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.detail || json.message || json.title || `Tebex said ${res.status}`);
      return json.data || json;
    };
    try {
      const basket = await post(`${api}/accounts/${encodeURIComponent(tebexToken())}/baskets`, {
        username: name,
        complete_url: here("./coins.html?checkout=done"),
        cancel_url: here("./cart.html#cart"),
        complete_auto_redirect: true,
      });
      let latest = basket;
      for (const { bundle, qty } of rows) {
        latest = await post(`${api}/baskets/${encodeURIComponent(basket.ident)}/packages`, { package_id: String(bundle.packageId), quantity: qty });
      }
      const pay = latest?.links?.checkout || basket?.links?.checkout;
      if (!pay || !/^https:\/\/[a-z0-9.-]*tebex\.io\//i.test(pay)) throw new Error("Tebex didn't return a checkout link.");
      location.href = pay;
    } catch (err) {
      busy = false;
      button.disabled = false;
      button.textContent = "Checkout on Tebex";
      showError(
        `Checkout couldn't start (${esc(err.message)}). Try again, or <a href="${esc(tebexBase())}" rel="noopener">buy on our Tebex store</a> directly.`
      );
    }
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
        <div class="mc-window-title"><h2 class="title-icon"><img class="px-icon" src="../assets/icons/money-bag.png" alt="" />Cart</h2><small>${t.count ? `${t.count} item${t.count === 1 ? "" : "s"}` : "Empty"}</small></div>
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
              : `<p class="cart-empty">Empty. Add a Snowflake bundle to buy it with real money.</p>`
          }
        </div>
        ${rows.length ? `<div class="cart-total"><span>${flakes(t.flakes)}</span><strong>${usd(t.usd)}</strong></div>` : ""}
        ${checkoutHtml(rows.length > 0)}
        ${rows.length && checkoutReady() ? `<p class="cart-fine">Arrives in-game within about 2 minutes, even if you're offline.</p>` : ""}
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
            <button class="mc-btn is-go is-block" type="button" data-add="${esc(b.id)}">Add to cart · ${usd(b.price)}</button>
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
      { id: "advent", label: "Earn-only", icon: "lock", n: count("advent") },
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
    if (title) title.textContent = view.tab === "all" ? "All cosmetics" : view.tab === "advent" ? "Earn-only rewards" : catLabel(view.tab);
    const note = $("#wrTabNote");
    if (note) {
      const cat = DATA.categories.find((c) => c.id === view.tab);
      note.textContent = cat
        ? cat.note
        : view.tab === "advent"
          ? "Earn-only: unlocked from the Advent calendar in-game. They can't be bought with money or Snowflakes."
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
                  ? `<span class="cosmetic-price is-earned"><img class="px-icon px-sm" src="../assets/icons/gift.png" alt="" />Earn-only</span>`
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
          <span class="cart-row-info"><b>${esc(bundle.name)}</b><span>${flakes(bundle.snowflakes)} · ${usd(bundle.price)} each</span></span>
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
      ${checkoutHtml(rows.length > 0)}
      ${rows.length ? `<button class="cart-link" type="button" data-clear>Clear cart</button>` : ""}
      <p class="cart-fine">${
        checkoutReady()
          ? "Type your Minecraft username, then pay on Tebex. No account needed. Snowflakes arrive in-game within about 2 minutes, even if you're offline."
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
  document.addEventListener("submit", (e) => {
    const form = e.target.closest("[data-checkout]");
    if (!form) return;
    e.preventDefault();
    if (!busy) startCheckout(form);
  });
  // Keep the username in sync between the side cart and re-renders.
  document.addEventListener("input", (e) => {
    if (!e.target.matches(".checkout-name")) return;
    try {
      localStorage.setItem(NAME_KEY, e.target.value.trim());
    } catch {}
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

  // Back from a finished Tebex payment: empty the cart and say thanks.
  const params = new URLSearchParams(location.search);
  if (params.get("checkout") === "done") {
    writeCart([]);
    history.replaceState(null, "", location.pathname + location.hash);
    setTimeout(() => window.WR?.toast("Thanks for supporting War Riders!", "Your Snowflakes arrive in-game within about 2 minutes.", "snowflake", "#55ffff"), 300);
  }

  renderBundles();
  renderTabs();
  renderCatalogue();
  renderAll();
})();
