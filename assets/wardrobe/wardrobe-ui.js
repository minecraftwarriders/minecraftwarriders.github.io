/*
 * War Riders wardrobe, part 2: outfits, "wearing" slots, tabs, filters and the item list.
 * Settings are in config.js. The 3D player (wardrobe.js) is driven through window.wardrobe.
 */
(() => {
  const root = document.getElementById("wardrobe");
  if (!root) return;
  const { slots: SLOTS, filters: FILTERS, outfits: OUTFITS } = window.WARDROBE_CONFIG;
  const TABS = [...SLOTS, { id: "outfits", label: "Outfits", sprite: "star" }];
  const $ = (s) => root.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const sprite = (name, color) => (window.WR ? window.WR.sprite(name, color) : "");

  const view = { slot: SLOTS[0].id, filter: "all", query: "" };
  let W; // the 3D player, once loaded
  let picked = null; // item shown in the details box

  /* ---------- item helpers ---------- */
  const slotOf = (id) => SLOTS.find((s) => s.id === id);
  const filterOf = (d) => (d.rank ? "rank" : d.rarity);
  const order = (d) => FILTERS.findIndex((f) => f.id === filterOf(d));
  const isWorn = (d) => W.worn[d.slot] === d.id;
  const kind = (d) => {
    const f = FILTERS.find((x) => x.id === filterOf(d));
    return `<span class="wd-kind"><b class="rarity-dot" style="--rar:${f ? f.color : "#c6c6c6"}"></b>${esc(d.rank ? `${d.rank} rank` : d.rarity)}</span>`;
  };
  const PRICES = [
    ["crowns", "crown", "#ffd84a", "Crowns"],
    ["shards", "gem", "#e05cff", "Shards"],
    ["snow", "snowflake", "#55ffff", "Snowflakes"],
  ];
  const price = (d) =>
    PRICES.filter(([k]) => d[k])
      .map(([k, s, c, label]) => `<span class="wd-cost">${sprite(s, c)}${d[k]}<span class="sr-only"> ${label}</span></span>`)
      .join('<span class="wd-or">or</span>');

  // An item's picture. It fills in once the model has been drawn.
  const iconBox = (d, cls = "") => `<span class="slot ${cls}" aria-hidden="true"><img data-icon="${esc(d.id)}" alt="" width="48" height="48" /></span>`;
  const fillIcons = (el) =>
    el.querySelectorAll("img[data-icon]").forEach(async (img) => {
      const id = img.dataset.icon;
      img.removeAttribute("data-icon");
      const src = await W.icon(id);
      if (src) img.src = src;
    });

  /* ---------- changing the outfit ---------- */
  const wear = (d) => {
    W.put(d.slot, d.id);
    W.look(slotOf(d.slot).view);
    show(d);
  };
  const takeOff = (slot) => {
    W.put(slot, null);
    if (picked && picked.slot === slot) show(null);
  };

  /* ---------- details box ---------- */
  function show(d) {
    picked = d;
    $(".wd-card").innerHTML = d
      ? `${iconBox(d, "wd-slot-lg")}<div><h3>${esc(d.name)}</h3><p>${esc(d.lore)}</p><p class="wd-meta">${kind(d)}${price(d)}</p></div>`
      : `<p class="wd-hint">Pick an item from the list, or tap something the player is wearing.</p>`;
    fillIcons($(".wd-card"));
  }

  /* ---------- wearing slots ---------- */
  function drawWorn() {
    $(".wd-worn").innerHTML = SLOTS.map((s) => {
      const d = W.byId[W.worn[s.id]];
      return `<li>
        <button type="button" class="wd-worn-slot" data-edit="${s.id}" title="${esc(d ? d.name : `No ${s.one}`)}" aria-label="${esc(`${s.label}: ${d ? d.name : "empty"}. Change`)}">
          ${d ? iconBox(d, "wd-slot-lg") : `<span class="slot wd-slot-lg is-empty" aria-hidden="true">${sprite(s.sprite, "#5c5c5c")}</span>`}
          <span>${esc(s.label)}</span>
        </button>
        <button type="button" class="wd-off" data-off="${s.id}" ${d ? "" : "disabled"} aria-label="${esc(d ? `Take off ${d.name}` : `No ${s.one} to take off`)}">Take off</button>
      </li>`;
    }).join("");
    fillIcons($(".wd-worn"));
  }

  /* ---------- list, tabs and filters ---------- */
  const pool = () => {
    const q = view.query.trim().toLowerCase();
    const items = q
      ? W.items.filter((d) => `${d.name} ${d.slotName} ${d.rarity || ""} ${d.rank ? `${d.rank} rank` : ""} ${d.lore}`.toLowerCase().includes(q))
      : W.items.filter((d) => d.slot === view.slot);
    return items.map((d, i) => [d, i]).sort((a, b) => order(a[0]) - order(b[0]) || a[1] - b[1]).map(([d]) => d);
  };

  const itemRow = (d, searching) => `<li><button type="button" class="wd-item" data-item="${esc(d.id)}">
      ${iconBox(d, "wd-slot-lg")}
      <span class="wd-item-text"><b>${esc(d.name)}</b><span class="wd-meta">${searching ? `<span>${esc(slotOf(d.slot).label)}</span>` : ""}${kind(d)}${price(d)}</span></span>
      <span class="wd-state" aria-hidden="true">Wearing</span>
    </button></li>`;
  const outfitRow = (o, i) => `<li><button type="button" class="wd-item" data-outfit="${i}">
      ${iconBox(W.byId[o.icon], "wd-slot-lg")}
      <span class="wd-item-text"><b>${esc(o.name)}</b><span class="wd-meta">${SLOTS.filter((s) => o[s.id]).length} items</span></span>
      <span class="wd-state" aria-hidden="true">Wearing</span>
    </button></li>`;
  const actionRow = (attr, icon, name, note) => `<li><button type="button" class="wd-item" ${attr}>
      <span class="slot wd-slot-lg" aria-hidden="true">${icon}</span>
      <span class="wd-item-text"><b>${name}</b><span class="wd-meta">${note}</span></span>
    </button></li>`;

  function drawList() {
    const searching = !!view.query.trim();
    const outfits = view.slot === "outfits" && !searching;
    const all = outfits ? [] : pool();
    const count = (id) => (id === "all" ? all.length : all.filter((d) => filterOf(d) === id).length);
    if (!count(view.filter)) view.filter = "all";
    const items = view.filter === "all" ? all : all.filter((d) => filterOf(d) === view.filter);

    root.querySelectorAll("[data-slot]").forEach((b) => {
      const on = !searching && b.dataset.slot === view.slot;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on);
      b.tabIndex = b.dataset.slot === view.slot ? 0 : -1;
    });
    root.querySelectorAll("[data-filter]").forEach((b) => {
      const on = b.dataset.filter === view.filter;
      const n = count(b.dataset.filter);
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on);
      b.disabled = !n;
      b.querySelector("small").textContent = n;
    });
    $(".wd-select").innerHTML = [{ id: "all", label: "All" }, ...FILTERS]
      .map((f) => `<option value="${esc(f.id)}" ${count(f.id) ? "" : "disabled"} ${f.id === view.filter ? "selected" : ""}>${esc(f.label)} (${count(f.id)})</option>`)
      .join("");
    $(".wd-filters").hidden = outfits;
    $(".wd-select").hidden = outfits;

    const n = outfits ? OUTFITS.length : items.length;
    $("#wdTitle").textContent = searching ? "Search results" : TABS.find((t) => t.id === view.slot).label;
    $("#wdCount").textContent = `${n} ${outfits ? "outfit" : "item"}${n === 1 ? "" : "s"}`;
    $("#wdPanel").setAttribute("aria-labelledby", searching ? "wdTitle" : `wdTab-${view.slot}`);
    $(".wd-list").innerHTML = outfits
      ? OUTFITS.map(outfitRow).join("") +
        actionRow("data-random", sprite("star", "#ffd84a"), "Random outfit", "One of everything") +
        actionRow("data-clear", sprite("hat", "#5c5c5c"), "Nothing", "Take everything off")
      : items.length
        ? items.map((d) => itemRow(d, searching)).join("")
        : `<li class="wd-none">Nothing matches "${esc(view.query.trim())}". <button type="button" class="mc-btn" data-reset>Clear search</button></li>`;
    $(".wd-scroll").scrollTop = 0;
    fillIcons($(".wd-list"));
    markWorn();
  }

  // Bring the worn item into view by moving only the list, never the page.
  function revealWorn() {
    const box = $(".wd-scroll");
    const row = box.querySelector(".is-on");
    if (!row) return;
    const b = box.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    if (r.top < b.top || r.bottom > b.bottom) box.scrollTop += r.top - b.top - (b.height - r.height) / 2;
  }

  function markWorn() {
    root.querySelectorAll("[data-item]").forEach((b) => {
      const on = isWorn(W.byId[b.dataset.item]);
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on);
    });
    root.querySelectorAll("[data-outfit]").forEach((b) => {
      const o = OUTFITS[b.dataset.outfit];
      const on = SLOTS.every((s) => (W.worn[s.id] || null) === (o[s.id] || null));
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on);
    });
    root.querySelectorAll("[data-clear]").forEach((b) => (b.disabled = !SLOTS.some((s) => W.worn[s.id])));
  }

  function openSlot(id) {
    view.slot = id;
    view.query = "";
    $("#wdSearch").value = "";
    drawList();
  }

  /* ---------- build once ---------- */
  function build() {
    $(".wd-tabs").innerHTML = TABS.map(
      (t) => `<button type="button" role="tab" class="mc-tab" id="wdTab-${t.id}" data-slot="${t.id}" aria-controls="wdPanel">${sprite(t.sprite, "#55ffff")}<span>${esc(t.label)}</span></button>`
    ).join("");
    $(".wd-filters").innerHTML = [{ id: "all", label: "All" }, ...FILTERS]
      .map((f) => `<button type="button" class="chip wd-chip" data-filter="${esc(f.id)}">${f.color ? `<b class="rarity-dot" style="--rar:${f.color}"></b>` : ""}${esc(f.label)} <small></small></button>`)
      .join("");
  }

  /* ---------- clicks and keys ---------- */
  root.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !W) return;
    const d = b.dataset;
    if (d.item) {
      const item = W.byId[d.item];
      isWorn(item) ? takeOff(item.slot) : wear(item);
    } else if (d.slot) openSlot(d.slot);
    else if (d.filter) {
      view.filter = d.filter;
      drawList();
    } else if (d.edit) {
      const item = W.byId[W.worn[d.edit]];
      openSlot(d.edit);
      show(item || null);
      W.look(slotOf(d.edit).view);
      revealWorn();
    } else if (d.off) {
      takeOff(d.off);
      root.querySelector(`[data-edit="${d.off}"]`).focus({ preventScroll: true });
    } else if (d.outfit) {
      W.outfit(OUTFITS[d.outfit]);
      W.look("front");
      show(null);
    } else if ("clear" in d) {
      W.outfit(null);
      show(null);
    } else if ("random" in d) {
      SLOTS.forEach((s) => {
        const items = W.items.filter((x) => x.slot === s.id);
        W.put(s.id, items[Math.floor(Math.random() * items.length)].id);
      });
      W.look("front");
      show(null);
    } else if ("reset" in d) {
      openSlot(view.slot);
      $("#wdSearch").focus();
    }
  });
  $(".wd-tabs").addEventListener("keydown", (e) => {
    const i = TABS.findIndex((t) => t.id === view.slot);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    openSlot(TABS[(to + TABS.length) % TABS.length].id);
    $(`#wdTab-${view.slot}`).focus();
  });
  $(".wd-select").addEventListener("change", (e) => {
    view.filter = e.target.value;
    drawList();
  });
  $("#wdSearch").addEventListener("input", (e) => {
    view.query = e.target.value;
    if (W) drawList();
  });

  /* ---------- news from the 3D player ---------- */
  let queued = false;
  root.addEventListener("wd:change", () => {
    if (!W || queued) return; // an outfit changes every slot at once: redraw once
    queued = true;
    queueMicrotask(() => {
      queued = false;
      const focus = document.activeElement && document.activeElement.dataset.edit;
      drawWorn();
      markWorn();
      if (focus) $(`[data-edit="${focus}"]`).focus({ preventScroll: true });
    });
  });
  root.addEventListener("wd:pick", (e) => {
    if (e.detail) {
      openSlot(e.detail.slot);
      revealWorn();
    }
    show(e.detail);
  });
  root.addEventListener("wd:ready", () => {
    W = window.wardrobe;
    build();
    drawWorn();
    drawList();
    show(null);
  });
  root.addEventListener("wd:fail", (e) => {
    $(".wd-stage").innerHTML = `<p class="wd-msg" role="alert">${esc(e.detail)}</p>`;
    root.classList.add("is-failed");
  });
})();
