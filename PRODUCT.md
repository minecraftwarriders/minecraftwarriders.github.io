# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- New players deciding whether to join: they need the server IP, a quick sense of what the server is, and a reason to play.
- Current players looking things up mid-session: commands, item buy/sell prices, the cosmetic store.
- Friends and community members arriving from the War Riders Discord.

## Product Purpose
The official website for the Minecraft War Riders server (owner: OneRedPanda99). It gets people into the server (IP `panda.cloudns.nz`, Java + Bedrock), teaches them how it works (wiki, commands, item prices), and sells Snowflakes, the in-game currency for cosmetic-only items. Success: a visitor copies the IP and joins, or finds the command or price they came for, without the site feeling like a generic template.

## Positioning
Undecided. The owner says some of the server's games are unique but has not settled what makes War Riders stand out. Known facts that future work may draw on, without claiming more than they say:
- A BungeeCord network with a hub and modes picked with `/play`, including Survival (machines, markets, kingdoms, player shops), BedWars and Elf Workshop (a factory/idle-style holiday game).
- Java and Bedrock players share the same network.
- Seasonal holiday content (Advent calendar, winter cosmetics).

## Operating Context
- Static site on GitHub Pages (`minecraftwarriders.github.io`), plain HTML/CSS/JS, no build step. The owner reviews changes in GitHub Desktop and pushes himself.
- Players often open it on phones while playing or from Discord links.
- In-game commands referenced on the site: `/shop` (Snowflake shop), `/cosmetics` (equip cosmetics), `/play` (pick a mode).

## Capabilities and Constraints
- Store: Snowflake bundles for real money (6 fixed bundles, prices in `assets/shop-data.js`); cosmetics bought in-game with Snowflakes only. Snowflakes can also be earned by playing.
- Checkout is a single config constant `TEBEX_STORE_URL` in `assets/shop-config.js`; empty means "Store opening soon, join the Discord". Provider: Tebex (per-bundle packageId in shop-data.js). Never wire a payment that does not deliver.
- Old Stripe backend (`store-api/`, `paper-store-bridge/`) is unused; its future is undecided.

## Brand Commitments
- Name: "War Riders" / "Minecraft War Riders".
- Cosmetic only, no pay-to-win: must stay visible on store pages.
- Discord invite: https://discord.gg/PpvEjsumfe
- Existing images in `assets/images/` (voxel background art, store/wiki/items backgrounds, logo).
- The owner does not want the site to look AI-generated.

## Evidence on Hand
- Real in-game cosmetic catalogue and bundle prices (`assets/shop-data.js`).
- Real item price lists (`pages/sections/*.yml`) and command lists on the wiki.
- No player counts, reviews, testimonials or uptime stats exist; do not invent them.

## Product Principles
1. Get people into the server first: the IP is never more than one tap away.
2. Be honest: no fake stats, no fake urgency, no pay-to-win.
3. Useful while playing: lookups (commands, prices) must be fast on a phone.
4. Feel made by the people who run the server, not by a template.
