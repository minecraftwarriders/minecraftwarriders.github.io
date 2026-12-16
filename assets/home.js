/* Home page: switch the Advancements tabs. */
(() => {
  const names = { join: "Getting started", survival: "Survival", bedwars: "BedWars", elf: "Elf Workshop" };
  const tabs = Array.from(document.querySelectorAll(".mc-tabs [data-tab]"));
  function select(id) {
    tabs.forEach((t) => {
      const on = t.dataset.tab === id;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    const title = document.getElementById("paneTitle");
    if (title) title.textContent = `Advancements: ${names[id]}`;
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t.dataset.tab));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      select(next.dataset.tab);
      next.focus();
    });
  });
})();
