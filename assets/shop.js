/*
 * War Riders store (store.html, coins.html, cart.html).
 * Needs shop-config.js, shop-data.js and world.js.
 * The cart holds things sold for real money: Shard bundles, ranks and
 * Snowflake bundles. Cosmetics are bought in-game, never here.
 */
(() => {
  const CONFIG = window.WR_SHOP_CONFIG || {};
  const DATA = window.WR_SHOP_DATA || {};
  const SHARDS = (DATA.shards || []).map((p) => ({ ...p, kind: "shard" }));
  const RANKS = (DATA.ranks || []).map((p) => ({ ...p, kind: "rank" }));
  const UPGRADES = (DATA.upgrades || []).map((p) => ({ ...p, kind: "rank", upgrade: true }));
  const FLAKES = (DATA.snowflakes || []).map((p) => ({ ...p, kind: "flake" }));
  const PRODUCTS = [...SHARDS, ...RANKS, ...UPGRADES, ...FLAKES];
  const COSMETICS = DATA.cosmetics || [];
  const CATEGORIES = DATA.categories || [];
  const RARITIES = DATA.rarities || [];
  const CART_KEY = "warRidersOrderItems"; // shared with site.js cart counter

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[c]);
  const usd = (n) => `$${Number(n || 0).toFixed(2)}`;
  const num = (n) => Number(n || 0).toLocaleString("en-US");

  /* ---------- currencies ---------- */
  const CUR = {
    shards: { sprite: "gem", color: "#e05cff", label: "Shards" },
    crowns: { sprite: "crown", color: "#ffd84a", label: "Crowns" },
    flakes: { sprite: "snowflake", color: "#55ffff", label: "Snowflakes" },
  };
  const amount = (cur, n) =>
    `<i class="sf" data-sprite="${CUR[cur].sprite}" data-color="${CUR[cur].color}" aria-hidden="true"></i><span class="sf-num">${num(n)}</span><span class="sr-only"> ${CUR[cur].label}</span>`;

  const productById = (id) => PRODUCTS.find((p) => p.id === id);
  const catLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label || id;
  const rankName = (id) => RANKS.find((r) => r.id === id)?.name || "a rank";
  const rarity = (id) => RARITIES.find((r) => r.id === id);
  const bonusOf = (list, key, p) => {
    const base = list[0][key] / list[0].price;
    return Math.round(((p[key] / p.price) / base) * 100 - 100);
  };
  const productLook = (p) =>
    p.kind === "shard"
      ? { sprite: "gem", color: CUR.shards.color }
      : p.kind === "rank"
        ? { sprite: p.monthly ? "star" : "shield", color: p.color }
        : { sprite: "snowflake", color: CUR.flakes.color };
  const productLine = (p) =>
    p.kind === "shard"
      ? amount("shards", p.shards)
      : p.kind === "flake"
        ? amount("flakes", p.snowflakes)
        : p.monthly
          ? `Monthly rank · ${amount("shards", p.shardsEach)} a month`
          : p.upgrade
            ? `Rank upgrade · needs ${esc(rankName(p.from))}`
            : "Lifetime rank";

  /* ---------- cart ---------- */
  function readCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(raw) ? raw.map(String).filter((id) => productById(id)) : [];
    } catch {
      return [];
    }
  }
  function writeCart(ids) {
    localStorage.setItem(CART_KEY, JSON.stringify(ids));
    window.dispatchEvent(new CustomEvent("war-riders-cart-change"));
  }
  // Ranks are one each. Only the highest lifetime rank counts in-game, so a
  // new lifetime rank replaces any other lifetime rank in the cart.
  function addProduct(id) {
    const p = productById(id);
    if (!p) return false;
    let ids = readCart();
    if (p.kind === "rank") {
      if (ids.includes(id)) return false;
      if (p.lifetime) ids = ids.filter((x) => !productById(x)?.lifetime);
    }
    writeCart([...ids, id]);
    return true;
  }
  function removeOne(id) {
    const ids = readCart();
    const i = ids.lastIndexOf(id);
    if (i >= 0) ids.splice(i, 1);
    writeCart(ids);
  }
  function grouped() {
    const map = new Map();
    for (const id of readCart()) map.set(id, (map.get(id) || 0) + 1);
    return PRODUCTS.filter((p) => map.has(p.id)).map((p) => ({ product: p, qty: map.get(p.id) }));
  }
  const totals = () =>
    grouped().reduce(
      (t, { product: p, qty }) => ({
        usd: t.usd + p.price * qty,
        shards: t.shards + (p.shards || p.shardsEach || 0) * qty,
        flakes: t.flakes + (p.snowflakes || 0) * qty,
        ranks: t.ranks + (p.kind === "rank" ? qty : 0),
        count: t.count + qty,
      }),
      { usd: 0, shards: 0, flakes: 0, ranks: 0, count: 0 }
    );
  const hasMonthly = () => grouped().some(({ product }) => product.monthly);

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
  const onTebex = (p) => /^\d+$/.test(String(p.packageId || ""));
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
      showError("Type the exact Minecraft username that should get it (3-16 letters, numbers or _).");
      input.focus();
      return;
    }
    const rows = grouped();
    if (!rows.length) return;
    const missing = rows.find(({ product }) => !onTebex(product));
    if (missing) {
      showError(`${esc(missing.product.name)} isn't on sale yet. Remove it to check out.`);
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
      for (const { product, qty } of rows) {
        const body = { package_id: String(product.packageId), quantity: qty };
        if (product.monthly) body.type = "subscription";
        try {
          latest = await post(`${api}/baskets/${encodeURIComponent(basket.ident)}/packages`, body);
        } catch (err) {
          // Tebex refuses an upgrade when this username never bought the earlier rank.
          if (product.upgrade && /purchasable/i.test(err.message)) err.needsRank = product;
          throw err;
        }
      }
      const pay = latest?.links?.checkout || basket?.links?.checkout;
      if (!pay || !/^https:\/\/[a-z0-9.-]*tebex\.io\//i.test(pay)) throw new Error("Tebex didn't return a checkout link.");
      location.href = pay;
    } catch (err) {
      busy = false;
      button.disabled = false;
      button.textContent = "Checkout on Tebex";
      if (err.needsRank) {
        const u = err.needsRank;
        showError(`${esc(name)} hasn't bought ${esc(rankName(u.from))} here, so the ${esc(u.name)} upgrade isn't available. Remove it and <a href="./store.html#${esc(u.to)}">get ${esc(rankName(u.to))}</a> instead.`);
        return;
      }
      showError(
        `Checkout couldn't start (${esc(err.message)}). Try again, or <a href="${esc(tebexBase())}" rel="noopener">buy on our Tebex store</a> directly.`
      );
    }
  }
  const qtyHtml = (p, qty) =>
    p.kind === "rank"
      ? `<span class="mc-qty is-single"><button type="button" data-minus="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">Remove</button></span>`
      : `
    <span class="mc-qty">
      <button type="button" data-minus="${esc(p.id)}" aria-label="Remove one ${esc(p.name)}">-</button>
      <b>${qty}</b>
      <button type="button" data-plus="${esc(p.id)}" aria-label="Add one ${esc(p.name)}">+</button>
    </span>`;
  const slotHtml = (p, qty, big) => {
    const look = productLook(p);
    return `<span class="slot${big ? " slot-lg" : ""}"><i data-sprite="${look.sprite}" data-color="${esc(look.color)}"></i><b class="slot-count">${qty > 1 ? qty : ""}</b></span>`;
  };
  const totalsHtml = (t) =>
    [t.shards ? amount("shards", t.shards) : "", t.flakes ? amount("flakes", t.flakes) : "", t.ranks ? `${t.ranks} rank${t.ranks === 1 ? "" : "s"}` : ""]
      .filter(Boolean)
      .join(" · ");
  const deliverLine = () =>
    `Arrives in-game within about 2 minutes, even if you're offline.${hasMonthly() ? " Rider+ renews monthly on Tebex until you cancel." : ""}`;

  /* ---------- side cart ---------- */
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
                    ({ product: p, qty }) => `
              <div class="cart-slot">
                ${slotHtml(p, qty)}
                <span class="cart-slot-name">${esc(p.name)}<small>${productLine(p)}</small></span>
                ${qtyHtml(p, qty)}
              </div>`
                  )
                  .join("")
              : `<p class="cart-empty">Empty. Add Shards, a rank or Snowflakes to buy them with real money.</p>`
          }
        </div>
        ${rows.length ? `<div class="cart-total"><span>${totalsHtml(t)}</span><strong>${usd(t.usd)}</strong></div>` : ""}
        ${checkoutHtml(rows.length > 0)}
        ${rows.length && checkoutReady() ? `<p class="cart-fine">${deliverLine()}</p>` : ""}
        ${rows.length ? `<a class="cart-link" href="./cart.html#cart">View full cart</a>` : ""}
        ${checkoutReady() ? "" : `<p class="cart-fine">Payments aren't open yet. Nothing is charged on this site.</p>`}`;
    }
    const bar = $("#wrCartBar");
    if (bar) {
      bar.hidden = t.count === 0;
      bar.innerHTML = `<a class="mc-btn is-go is-block" href="./cart.html#cart"><span>Cart: ${t.count} item${t.count === 1 ? "" : "s"}</span><strong>${usd(t.usd)}</strong></a>`;
    }
  }

  /* ---------- products for sale ---------- */
  const tier = (i) => (i >= 4 ? "is-challenge" : i >= 2 ? "is-goal" : "");
  const addBtn = (p) =>
    onTebex(p) || !checkoutReady()
      ? `<button class="mc-btn is-go is-block" type="button" data-add="${esc(p.id)}">Add to cart · ${usd(p.price)}${p.monthly ? "/mo" : ""}</button>`
      : `<button class="mc-btn is-block" type="button" disabled>Coming soon · ${usd(p.price)}${p.monthly ? "/mo" : ""}</button>`;

  function shardNode(p, i) {
    const bonus = bonusOf(SHARDS, "shards", p);
    return `
      <div class="adv bundle ${tier(i)}" id="${esc(p.id)}">
        <div class="adv-frame"><i data-sprite="gem" data-color="${["#d29bff", "#e05cff", "#e05cff", "#ff7cf0", "#ffb3f6"][i] || CUR.shards.color}"></i></div>
        <div class="adv-label">
          <div class="adv-title"><span>${esc(p.name)}</span>${p.tag ? `<em class="mc-tagline">${esc(p.tag)}</em>` : ""}</div>
          <div class="adv-body">
            <div class="bundle-amount is-shards">${amount("shards", p.shards)}</div>
            <p class="bundle-bonus ${bonus > 0 ? "" : "is-none"}">${bonus > 0 ? `+${bonus}% more Shards per dollar` : "The starter bundle"}</p>
            ${addBtn(p)}
          </div>
        </div>
      </div>`;
  }
  function flakeNode(p, i) {
    const bonus = bonusOf(FLAKES, "snowflakes", p);
    return `
      <div class="adv bundle ${tier(i)}" id="${esc(p.id)}">
        <div class="adv-frame"><i data-sprite="snowflake" data-color="${["#9fdcff", "#7fd0ff", "#55ffff", "#55ffff", "#bff7ff", "#ffffff"][i] || "#55ffff"}"></i></div>
        <div class="adv-label">
          <div class="adv-title"><span>${esc(p.name)}</span>${p.tag ? `<em class="mc-tagline">${esc(p.tag)}</em>` : ""}</div>
          <div class="adv-body">
            <div class="bundle-amount">${amount("flakes", p.snowflakes)}</div>
            <p class="bundle-bonus ${bonus > 0 ? "" : "is-none"}">${bonus > 0 ? `+${bonus}% more Snowflakes per dollar` : "The starter bundle"}</p>
            ${addBtn(p)}
          </div>
        </div>
      </div>`;
  }
  function rankNode(p) {
    const extras = COSMETICS.filter((c) => c.rank === p.id).length;
    return `
      <article class="rank-card${p.monthly ? " is-monthly" : ""}" id="${esc(p.id)}" style="--rank:${esc(p.color)}">
        <header class="rank-head">
          <span class="rank-badge"><i data-sprite="${p.monthly ? "star" : "shield"}" data-color="${esc(p.color)}"></i></span>
          <span class="rank-title"><b>${esc(p.name)}</b><small>${p.monthly ? "Monthly · cancel any time" : "Lifetime · pay once"}</small></span>
          ${p.tag ? `<em class="mc-tagline">${esc(p.tag)}</em>` : ""}
        </header>
        <p class="rank-price"><strong>${usd(p.price)}</strong>${p.monthly ? "<span>/month</span>" : ""}</p>
        <ul class="rank-perks">${p.perks.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        ${extras ? `<button class="rank-see" type="button" data-see-rank="${esc(p.id)}">See the ${extras} ${esc(p.name)} cosmetics</button>` : ""}
        ${addBtn(p)}
      </article>`;
  }
  function upgradeNode(p) {
    return `
      <div class="upgrade-row" id="${esc(p.id)}" style="--rank:${esc(p.color)}">
        <span class="rank-badge"><i data-sprite="shield" data-color="${esc(p.color)}"></i></span>
        <span class="upgrade-name"><b>${esc(p.name)}</b><small>For ${esc(rankName(p.from))} owners</small></span>
        ${addBtn(p)}
      </div>`;
  }
  function renderProducts() {
    const fill = (sel, html) => {
      const el = $(sel);
      if (el) el.innerHTML = html;
    };
    fill("#wrShardGrid", SHARDS.map(shardNode).join(""));
    fill("#wrRankGrid", RANKS.map(rankNode).join(""));
    fill("#wrUpgradeList", UPGRADES.map(upgradeNode).join(""));
    fill("#wrFlakeGrid", FLAKES.map(flakeNode).join(""));
  }

  /* ---------- cosmetics catalogue ---------- */
  const GROUPS = [
    { id: "year", label: "Year-round", note: "Common and rare: Crowns or Shards. Epic and legendary: Shards only." },
    { id: "rank", label: "Rank rewards", note: "Free with the rank. Can't be bought on their own." },
    { id: "winter", label: "Winter", note: "Snowflakes, on sale in-game Dec 1 to Jan 6. Advent items are earn-only." },
  ];
  const view = { group: "year", tab: "all", q: "", rank: "" };
  const inView = (c, tab = view.tab) =>
    c.group === view.group && (!view.rank || c.rank === view.rank) && (tab === "all" || c.cat === tab);

  function renderFilters() {
    const groups = $("#wrGroups");
    if (groups) {
      groups.innerHTML = GROUPS.map(
        (g) =>
          `<button type="button" class="group-chip${view.group === g.id ? " is-active" : ""}" aria-pressed="${view.group === g.id}" data-group="${g.id}">${esc(g.label)}<small>${COSMETICS.filter((c) => c.group === g.id).length}</small></button>`
      ).join("");
    }
    const tabs = $("#wrTabs");
    if (!tabs) return;
    const list = [{ id: "all", label: "All", icon: "chest" }, ...CATEGORIES]
      .map((t) => ({ ...t, n: COSMETICS.filter((c) => inView(c, t.id)).length }))
      .filter((t) => t.id === "all" || t.n > 0);
    if (!list.some((t) => t.id === view.tab)) view.tab = "all";
    tabs.innerHTML = list
      .map(
        (t) => `<button type="button" role="tab" class="mc-tab ${view.tab === t.id ? "is-active" : ""}" aria-selected="${view.tab === t.id}" data-tab="${t.id}">
            <i data-sprite="${t.icon}" data-color="#55ffff"></i>${esc(t.label)}<small>${t.n}</small></button>`
      )
      .join("");
  }

  function priceHtml(c) {
    if (c.group === "rank") {
      return `<span class="cosmetic-price is-rank"><i class="sf" data-sprite="shield" data-color="${esc(c.color)}" aria-hidden="true"></i>With ${esc(rankName(c.rank))}</span>`;
    }
    if (c.group === "winter") {
      return c.advent
        ? `<span class="cosmetic-price is-earned"><img class="px-icon px-sm" src="../assets/icons/gift.png" alt="" />Earn-only</span>`
        : `<span class="cosmetic-price">${amount("flakes", c.snowflakes)}</span>`;
    }
    return `<span class="cosmetic-price is-dual">${c.crowns ? `${amount("crowns", c.crowns)}<span class="or">or</span>` : ""}${amount("shards", c.shards)}</span>`;
  }

  function renderCatalogue() {
    const grid = $("#wrGrid");
    if (!grid) return;
    const q = view.q.trim().toLowerCase();
    const items = COSMETICS.filter(
      (c) => inView(c) && (!q || `${c.name} ${catLabel(c.cat)} ${c.rarity || ""} ${c.desc || ""}`.toLowerCase().includes(q))
    );
    const group = GROUPS.find((g) => g.id === view.group);
    const title = $("#wrPaneTitle");
    if (title) title.textContent = `${view.rank ? `${rankName(view.rank)} rewards` : group.label}${view.tab === "all" ? "" : ` · ${catLabel(view.tab)}`}`;
    const note = $("#wrTabNote");
    if (note) note.innerHTML = view.rank ? `Free with ${esc(rankName(view.rank))}. <button class="link-btn" type="button" data-clear-rank>Show all rank rewards</button>` : esc(group.note);
    const legend = $("#wrLegend");
    if (legend) {
      legend.innerHTML =
        view.group === "year"
          ? RARITIES.map((r) => `<span><b class="rarity-dot" style="--rar:${r.color}"></b>${esc(r.label)}${r.id === "epic" || r.id === "legendary" ? ": Shards only" : ""}</span>`).join("")
          : view.group === "winter"
            ? `<span>${amount("flakes", 0).replace('<span class="sf-num">0</span>', "")}Snowflake price</span><span><img class="px-icon px-sm" src="../assets/icons/gift.png" alt="" />Earn-only reward</span>`
            : RANKS.map((r) => `<span><b class="rarity-dot" style="--rar:${r.color}"></b>${esc(r.name)}</span>`).join("");
    }
    grid.innerHTML = items.length
      ? items
          .map((c) => {
            const rar = rarity(c.rarity);
            return `
        <div class="adv cosmetic ${c.advent ? "is-locked" : ""}" style="--rar:${esc(c.color)}" title="${esc(c.desc)}">
          <div class="adv-frame"><i data-sprite="${esc(c.icon)}" data-color="${esc(c.color)}"></i></div>
          <div class="adv-label">
            <div class="adv-title"><span>${esc(c.name)}</span></div>
            <div class="adv-body">
              <span class="cosmetic-cat">${esc(catLabel(c.cat))}${rar ? ` · <b class="rarity-name" style="color:${rar.color}">${esc(rar.label)}</b>` : ""}</span>
              ${priceHtml(c)}
            </div>
          </div>
        </div>`;
          })
          .join("")
      : `<p class="cart-empty">Nothing matches "${esc(view.q)}".</p>`;
  }
  const refreshCatalogue = () => {
    renderFilters();
    renderCatalogue();
  };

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
            ({ product: p, qty }) => `
        <div class="cart-row">
          ${slotHtml(p, qty, true)}
          <span class="cart-row-info"><b>${esc(p.name)}</b><span>${productLine(p)} · ${usd(p.price)}${p.monthly ? "/month" : p.kind === "rank" ? "" : " each"}</span></span>
          ${qtyHtml(p, qty)}
          <strong class="cart-row-line">${usd(p.price * qty)}</strong>
        </div>`
          )
          .join("")
      : `<div class="cart-empty-big"><span class="slot slot-lg"></span><b>Your cart is empty</b>
           <p>Pick a Shard bundle or a rank, then spend your Shards on cosmetics in-game.</p>
           <a class="mc-btn is-go" href="./coins.html">Get Shards</a></div>`;
    sum.innerHTML = `
      <div class="mc-window-title"><h2>Order</h2></div>
      ${t.shards ? `<div class="cart-sum-row"><span>Shards</span><b>${amount("shards", t.shards)}</b></div>` : ""}
      ${t.flakes ? `<div class="cart-sum-row"><span>Snowflakes</span><b>${amount("flakes", t.flakes)}</b></div>` : ""}
      ${t.ranks ? `<div class="cart-sum-row"><span>Ranks</span><b>${grouped().filter(({ product }) => product.kind === "rank").map(({ product }) => esc(product.name)).join(", ")}</b></div>` : ""}
      <div class="cart-sum-row is-total"><span>Total${hasMonthly() ? " today" : ""}</span><b>${usd(t.usd)}</b></div>
      ${checkoutHtml(rows.length > 0)}
      ${rows.length ? `<button class="cart-link" type="button" data-clear>Clear cart</button>` : ""}
      <p class="cart-fine">${
        checkoutReady()
          ? `Type your Minecraft username, then pay on Tebex. No account needed. ${deliverLine()}`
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
      const p = productById(add.dataset.add);
      if (!p) return;
      const already = p.kind === "rank" && readCart().includes(p.id);
      addProduct(p.id);
      const look = productLook(p);
      window.WR?.toast(
        already ? "Already in your cart" : "Added to cart",
        p.upgrade ? `${p.name} upgrade` : p.kind === "rank" ? `${p.name} rank${p.monthly ? ", monthly" : ""}` : p.kind === "shard" ? `${p.name}: ${num(p.shards)} Shards` : `${p.name}: ${num(p.snowflakes)} Snowflakes`,
        look.sprite,
        look.color
      );
      return;
    }
    const plus = e.target.closest("[data-plus]");
    if (plus) return addProduct(plus.dataset.plus);
    const minus = e.target.closest("[data-minus]");
    if (minus) return removeOne(minus.dataset.minus);
    if (e.target.closest("[data-clear]")) return writeCart([]);
    const group = e.target.closest("[data-group]");
    if (group) {
      view.group = group.dataset.group;
      view.rank = "";
      view.tab = "all";
      return refreshCatalogue();
    }
    const see = e.target.closest("[data-see-rank]");
    if (see) {
      view.group = "rank";
      view.rank = see.dataset.seeRank;
      view.tab = "all";
      refreshCatalogue();
      $("#catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (e.target.closest("[data-clear-rank]")) {
      view.rank = "";
      return refreshCatalogue();
    }
    const tab = e.target.closest("#wrTabs [data-tab]");
    if (tab) {
      view.tab = tab.dataset.tab;
      refreshCatalogue();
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

  // Drop anything left over from older versions of the store.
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
    setTimeout(() => window.WR?.toast("Thanks for supporting War Riders!", "Your purchase arrives in-game within about 2 minutes.", "gem", CUR.shards.color), 300);
  }

  renderProducts();
  refreshCatalogue();
  renderAll();
})();
