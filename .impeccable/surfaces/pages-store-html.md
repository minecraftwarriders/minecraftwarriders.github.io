---
version: 1
slug: "pages-store-html"
primary_target: "pages/store.html"
related_targets: ["index.html","pages/coins.html","pages/cart.html","pages/wiki.html","pages/items.html"]
---

Scope: the whole War Riders website (index, wiki, items, store, coins/Snowflakes, cart). Mode: Persuade for home and store; wiki and items are Read surfaces inside the same world.
Audience: new players deciding to join, current players looking things up on phones, Discord friends. Action: copy the IP and join; look up a command or price; add a Snowflake bundle.
Constraints: static GitHub Pages, no build step; cosmetic only/no P2W visible on store; TEBEX_STORE_URL stays the only payment hook; no invented stats.

## Direction contract
THESIS: Joining War Riders is an advancement tree. The site is Minecraft's Advancements screen: tabbed panels over a tiled block backdrop, frames joined by connector lines, "Advancement Made!" toasts. It refuses the dark-glass hero + feature-card grid every server site ships.
OWN-WORLD: tiled block backdrop (dirt/stone, snow for the store); light-grey bevelled GUI window (#c6c6c6 face, white top-left / #555 bottom-right bevel, black 2px outline); dark inner pane (#1e1e1e-#2b2b2b); advancement frames as 26px-scaled square (task), rounded (goal) and spiky (challenge) tiles; dark rounded toast with yellow title (#ffff55) and white body; Minecraft chat colours only as state: gold #ffaa00 buy, green #55ff55 done, aqua #55ffff Snowflakes, red #ff5555 Advent/locked. Pixel display face (Pixelify Sans, already in site) for titles and big numbers, Manrope body.
STORY: visitor sees the tree, copies the IP (first frame unlocks with a toast), learns the modes and first commands as next frames, finds the wiki/items/store as tabs. Store: tabs per cosmetic type, items as advancement frames with ❄ cost; bundles add to a cart that is a GUI slot panel.
FIRST VIEWPORT: home: one big Advancements window centred on the block backdrop, tab row on top (Join, Survival, BedWars, Elf Workshop, Store), inside it the tree: root frame "Join War Riders" with panda.cloudns.nz and Copy as the primary action, branches to /play modes and first commands. Store: same window, tabs = cosmetic categories, grid of frames, cart panel docked right.
FORM: Advancements Screen, candidate 5 of 7 on my ordered list; seed:99a6214b30448c75. Raises: live current-event marker (calendar), colour only for state (HyperCard), big pixel digits for prices/amounts (nixie).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
