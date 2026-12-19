---
name: Minecraft War Riders
description: The server's website as Minecraft's Advancements screen; bevelled GUI windows over tiled blocks, joining is a tree of frames.
colors:
  ground-dirt: "#2b1e14"
  gui-face: "#c6c6c6"
  bevel-light: "#ffffff"
  bevel-shadow: "#555555"
  gui-ink: "#3f3f3f"
  outline-black: "#000000"
  pane-dark: "#1f1f1f"
  pane-dark-2: "#2a2a2a"
  label-black: "#101010"
  slot-grey: "#8b8b8b"
  stone-button: "#6b6b6b"
  hover-blue: "#3d4486"
  title-blue: "#2a5aa8"
  go-green: "#2f6e1f"
  discord-indigo: "#3f48b0"
  done-amber: "#e3b53a"
  done-title: "#b07c10"
  locked-grey: "#4a4a4a"
  locked-title: "#5a1f1f"
  challenge-purple: "#6e4ea8"
  toast-charcoal: "#212121"
  text-light: "#f2f2f2"
  text-muted: "#c9c9c9"
  chat-yellow: "#ffff55"
  chat-gold: "#ffaa00"
  chat-green: "#55ff55"
  chat-aqua: "#55ffff"
  chat-red: "#ff5555"
  aqua-on-face: "#0b6f7a"
typography:
  display:
    fontFamily: "WR Digits, Pixelify Sans, JetBrains Mono, monospace"
    fontSize: "clamp(40px, 6vw, 72px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0em"
  headline:
    fontFamily: "WR Digits, Pixelify Sans, JetBrains Mono, monospace"
    fontSize: "clamp(36px, 5vw, 60px)"
    fontWeight: 700
    lineHeight: 1
  title:
    fontFamily: "WR Digits, Pixelify Sans, JetBrains Mono, monospace"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.15
  label:
    fontFamily: "WR Digits, Pixelify Sans, JetBrains Mono, monospace"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.15
  numeral:
    fontFamily: "WR Digits, Pixelify Sans, JetBrains Mono, monospace"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.1
  lead:
    fontFamily: "WR Digits, Pixelify Sans, JetBrains Mono, monospace"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.5
  body:
    fontFamily: "WR Digits, Pixelify Sans, JetBrains Mono, monospace"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, Consolas, monospace"
    fontSize: "clamp(20px, 2.4vw, 28px)"
    fontWeight: 700
rounded:
  none: "0px"
  toast: "6px"
  goal: "18px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "22px"
  xl: "26px"
components:
  button:
    backgroundColor: "{colors.stone-button}"
    textColor: "{colors.bevel-light}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "8px 16px"
    height: "44px"
  button-hover:
    backgroundColor: "{colors.hover-blue}"
    textColor: "{colors.chat-yellow}"
  button-go:
    backgroundColor: "{colors.go-green}"
    textColor: "{colors.bevel-light}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "8px 16px"
    height: "44px"
  button-discord:
    backgroundColor: "{colors.discord-indigo}"
    textColor: "{colors.bevel-light}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "8px 16px"
    height: "44px"
  tab:
    backgroundColor: "{colors.stone-button}"
    textColor: "{colors.bevel-light}"
    rounded: "{rounded.none}"
    padding: "6px 14px 8px"
    height: "46px"
  tab-active:
    backgroundColor: "{colors.gui-face}"
    textColor: "{colors.gui-ink}"
  window:
    backgroundColor: "{colors.gui-face}"
    textColor: "{colors.gui-ink}"
    rounded: "{rounded.none}"
    padding: "10px 12px 12px"
  adv-frame-task:
    backgroundColor: "{colors.slot-grey}"
    rounded: "{rounded.none}"
    size: "64px"
  adv-frame-goal:
    backgroundColor: "{colors.slot-grey}"
    rounded: "{rounded.goal}"
    size: "64px"
  adv-frame-done:
    backgroundColor: "{colors.done-amber}"
  adv-frame-locked:
    backgroundColor: "{colors.locked-grey}"
  adv-title:
    backgroundColor: "{colors.title-blue}"
    textColor: "{colors.bevel-light}"
    typography: "{typography.label}"
    padding: "6px 10px 6px 16px"
  adv-title-done:
    backgroundColor: "{colors.done-title}"
  adv-title-locked:
    backgroundColor: "{colors.locked-title}"
  adv-body:
    backgroundColor: "{colors.label-black}"
    textColor: "{colors.text-muted}"
    typography: "{typography.body}"
    padding: "8px 10px 10px 16px"
  toast:
    backgroundColor: "{colors.toast-charcoal}"
    textColor: "{colors.chat-yellow}"
    rounded: "{rounded.toast}"
    padding: "10px 14px"
    width: "300px"
  slot:
    backgroundColor: "{colors.slot-grey}"
    rounded: "{rounded.none}"
    size: "40px"
  input-search:
    backgroundColor: "{colors.outline-black}"
    textColor: "{colors.bevel-light}"
    rounded: "{rounded.none}"
    padding: "6px 10px"
    height: "40px"
---

# Design System: Minecraft War Riders

## Overview

**Creative North Star: "The Advancements Screen"**

Every page is a Minecraft GUI window sitting on a tiled block backdrop. The site does not borrow Minecraft as decoration; it is built from the game's own interface parts: the light-grey bevelled window, the tabs that sit on top of it, the dark tiled pane inside, the advancement frames joined by white connector lines, the item slot, the stone button, and the "Advancement Made!" toast that slides in from the right. Joining the server is literally the root of an advancement tree; copying the IP marks that frame done and pops a toast.

The density is game-UI density: hard 2px black outlines, inset bevels, pixel-drawn 9x9 sprites, and no soft surfaces. Pixelify Sans carries everything, names, labels, numbers, buttons and sentences alike, so every page reads like in-game text (owner's call, 2026-12-16: "change font to be more minecrafty"). Colour is mostly greys, dirt, stone and snow. The bright Minecraft chat colours appear only to say something about state.

The look was the owner's pick ("Advancements Screen", seed 99a6214b30448c75). It explicitly replaced the dark-glass hero and feature-card grid that most server sites ship.

**Key Characteristics:**
- Block-tile ground (dirt on most pages) darkened to about 72% black, tiles at 64px, pixelated.
- One window per job: bevelled #c6c6c6 face, 2px black outline, Pixelify title strip, dark tiled pane inside.
- Advancement frames (task square, goal rounded, challenge spiky) with a blue title bar and black body as the universal content unit.
- Pixel sprites drawn in code, never icon fonts or emoji.
- Chat colours as state only.
- Square corners everywhere except the goal frame and the toast.

## Colors

A game-GUI palette: grey stone faces, near-black panes, and Minecraft's saturated chat colours held back for state.

### Primary
- **Advancement Title Blue** (title-blue): the title bar of every advancement frame, lit with a 2px #5b8ad8 top edge and #173a73 bottom edge. It is the most common non-grey colour on the site and the colour of "something you can do".
- **Go Green** (go-green): the one primary action per context (Copy server IP, Add to cart, Get Snowflakes), bevelled #7fd25f / #1f4f14.

### Secondary
- **Discord Indigo** (discord-indigo): Join the Discord, and the "Store opening soon, join the Discord" stand-in for checkout. Bevel #8d96ff / #262c7a.
- **Hover Blue** (hover-blue): the vanilla Minecraft button hover. Stone buttons, quantity buttons and chips turn this blue with yellow text on hover.

### Tertiary (state)
- **Done Amber** (done-amber, frame) and **Done Title** (done-title, title bar): a completed advancement, as in the game. Used today for the Join frame after the IP is copied.
- **Locked Grey** (locked-grey, frame) and **Locked Title** (locked-title, oxblood title bar): unavailable items, today the Advent-exclusive cosmetics.
- **Challenge Purple** (challenge-purple): fill of the spiky challenge frame, with #a585e0 and #3c2766 corner bevels.
- **Chat Yellow** (chat-yellow): toast titles, command text in black chips, item names, buy prices, focus rings, hover text, the "Popular" / "Best value" tag.
- **Chat Aqua** (chat-aqua): Snowflakes and nothing else: the snowflake sprite, Snowflake amounts, links inside frame bodies. On the light window face it darkens to **Aqua On Face** (aqua-on-face) for contrast.
- **Chat Green** (chat-green): sell prices, the "+N% more Snowflakes" bonus line, the good pill, and the title of the green note bar.
- **Chat Red** (chat-red): "Advent exclusive" lock text.
- **Chat Gold** (chat-gold): defined as the accent token and used as a sprite tint; it carries no state on its own in the shipped pages.

### Neutral
- **GUI Face** (gui-face): windows, the top bar, active tabs, the mobile menu.
- **Bevel Light** (bevel-light) and **Bevel Shadow** (bevel-shadow): the 2px inset highlight top-left and shade bottom-right on every raised GUI surface. A sunken surface (pane, slot) swaps them.
- **GUI Ink** (gui-ink): text on the grey face.
- **Outline Black** (outline-black): every outline, connector outline, search field and command chip.
- **Pane Dark / Pane Dark 2 / Label Black**: dark fills under frames, toasts and tables.
- **Slot Grey** (slot-grey): item slots and the unfilled task frame.
- **Stone Button** (stone-button): default buttons, inactive tabs, selects.
- **Ground Dirt** (ground-dirt): the html background under the tiled dirt.
- **Text Light / Text Muted**: copy on dark ground and in frame bodies.

### Named Rules
**The Chat Colour Rule.** Yellow, aqua, green and red are state, never decoration: yellow for buy and for what you type, aqua for Snowflakes, green for sell and gains, red for locked. If a chat colour is on screen, it must answer "what is this" or "can I have it".

**The Aqua Is Money Rule.** Aqua means Snowflakes. Any Snowflake amount is aqua Pixelify digits behind the snowflake sprite; nothing else on a page is aqua except links inside frame bodies.

## Typography

**Display Font:** Pixelify Sans (with JetBrains Mono, monospace)
**Body Font:** Pixelify Sans, weight 500 (with JetBrains Mono, monospace)
**Digits Font:** WR Digits (VT323, 0-9 only, size-adjust 125%), first in the pixel stack
**Label/Mono Font:** JetBrains Mono, for the server IP, commands and code

**Character:** A pixel face for everything the game itself would print (names, tabs, buttons, numbers) against a plain, sturdy sans for sentences. The pixel face never sets a paragraph.

### Hierarchy
- **Display** (700, clamp(40px, 6vw, 72px), 1): the page name above the window ("War Riders", "Winter Store"), white with a hard 4px #3f3f3f drop shadow. 30 to 36px on phones.
- **Headline** (700, clamp(36px, 5vw, 60px), 1): the same treatment on the Read pages (wiki, items).
- **Title** (600, 22px): window title strips ("Advancements: Getting started") and the home root frame's title. 19px on phones.
- **Label** (600, 15 to 18px, 1.15): advancement titles, buttons (18px), tabs (17px), chips and selects (15px). White pixel text gets a hard 2px #3f3f3f shadow on stone.
- **Numeral** (700, 20 to 34px): Snowflake amounts, cart totals (24 to 26px), quantities and item prices. Big pixel digits are where the price lives.
- **Lead** (700, 17px, 1.5): the one-line intro under a display title, max 620 to 640px, with a 2px soft-black text shadow over the dirt.
- **Body** (400, 15px, 1.5): frame bodies, table cells, notes.
- **Mono** (700, clamp(20px, 2.4vw, 28px)): the server IP; inline commands at 0.92em in yellow on a black chip.

### Named Rules
**The All Pixel Rule.** Every piece of text is Pixelify Sans, as the game renders it, except the digits 0-9, which come from WR Digits because Pixelify draws 2 like 8 and players misread prices. Only the server IP and commands use JetBrains Mono, so they can be copied exactly.

**The Hard Drop Rule.** Text shadows are Minecraft's: an offset copy with zero blur (2px on labels, 4px on display). No blurred glows.

## Layout

A single centred column, min(1180px, 100% - 32px), padded 26px top and 48px bottom (100% - 20px and 14px on phones). Pages stack: display title, then a tab row that overlaps the window by 2px, then the window. Windows stack 26px apart (22px on the wiki).

Inside the home window, an advancement tree: a root frame (84px) with a branch indented 74px, children 22px apart, joined by a 4px white connector with a 2px black outline. Branch width caps at 760px.

The store is a two-column grid: content and a 330px aside (cart, server IP) that sticks 84px from the top, collapsing to one column at 980px. Cosmetic frames fill an auto-fill grid with 232px minimums (bundles 250px), 20px by 16px gaps.

Spacing steps observed: 4px (tab gap), 8px (action gaps), 14px (card and aside gaps), 22px (grid and branch gaps), 26px (tree and stack rhythm).

At 780px and below: frames shrink to 52px (root 60px), connectors tighten, tables become stacked blocks with "Buy"/"Sell" prefixes, the item category chips give way to a select, toasts move to the bottom, and the store gains a fixed bottom cart bar.

## Elevation & Depth

Depth is the game's: flat colour plus 2px inset bevels, never ambient shadow. A raised surface (window, button, tab, chip) is lit white top-left and shaded #555 bottom-right; a sunken surface (pane, item slot) swaps the two. Depth between layers comes from the black outline and the tile change (dirt ground, stone or snow pane, black label). The single soft shadow in the system belongs to the toast, which floats over the page.

### Shadow Vocabulary
- **Raised bevel** (`box-shadow: inset 2px 2px 0 #fff, inset -2px -2px 0 #555`): windows, top bar, buttons, menus.
- **Sunken bevel** (`box-shadow: inset 2px 2px 0 #373737, inset -2px -2px 0 #fff`): panes and item slots.
- **Pressed** (`box-shadow: inset 2px 2px 0 #555, inset -2px -2px 0 #fff`): button :active.
- **Frame bevel** (`box-shadow: inset 3px 3px 0 #c6c6c6, inset -3px -3px 0 #3f3f3f`): advancement frames, 3px because they are bigger.
- **Toast lift** (`box-shadow: inset 2px 2px 0 #555, inset -2px -2px 0 #0a0a0a, 0 6px 14px rgba(0,0,0,.4)`): the toast only.

### Named Rules
**The Bevel Not Blur Rule.** Raised and sunken are shown with 2px (3px on frames) inset bevels. A blurred drop shadow appears only on the toast.

## Shapes

Square. Every window, pane, button, tab, chip, slot, input and table has 0 radius and a 2px black outline (3px on frames). The only curves are the goal frame (18px radius, as in the game) and the toast (6px). The challenge frame is a 16-point spiky clip-path polygon with a black underlay 6px larger. Connector lines are 4px white bars with a 2px black ring. Sprites are 9x9 pixel grids rendered with crisp edges; tiles are 64px and rendered pixelated.

## Components

### Buttons
Stone GUI buttons: chunky, bevelled, pixel-lettered.
- **Shape:** square (0), 2px black outline, raised bevel, min height 44px, padding 8px 16px.
- **Default:** stone (#6b6b6b) with white Pixelify 18px and a 2px hard text shadow.
- **Go:** green, for the one primary action. **Discord:** indigo.
- **Hover:** hover blue with yellow text and a white outline; go and discord deepen their own hue with yellow text. No transition: states snap, as in the game.
- **Active:** the bevel inverts (pressed).
- **Focus:** 2px yellow outline, 2px offset.

### Tabs
- **Style:** stone tabs sitting on the window's top edge (margin-bottom -2px), no bottom border, 46px tall, sprite plus Pixelify 17px plus an optional Pixelify count.
- **Active:** grey face, ink text, 2px extra height so it merges with the window. Arrow keys move between tabs on home.

### Chips and selects
- **Style:** stone (#6f6f6f) with raised bevel, Pixelify 15px white; active chips take the grey face with dark text. Selects match.

### Windows and panes
- **Window:** grey face, 2px black outline, raised bevel, padding 10px 12px 12px; a Pixelify title strip with an optional Pixelify note on the right (server IP, "Cosmetic only, no pay-to-win").
- **Pane:** inside the window, sunken bevel over a 64px block tile: stone by default, dirt, planks, or snow for the store. Pane padding clamp(16px, 3vw, 28px). The tile names the place: snow for winter cosmetics, planks for the cart.

### Advancement frame (signature)
The site's content unit: a 64px frame tile overlapping a label card.
- **Kinds:** task (square), goal (18px rounded), challenge (spiky purple). Kind follows importance: on the store, trails are tasks, titles and pets goals, kill effects challenges; the biggest bundles are challenges.
- **States:** default grey frame with blue title; done turns the frame amber and the title gold-brown; locked greys the frame and turns the title oxblood.
- **Label:** black (#101010) card, 2px outline, tucked 6px under the frame; blue Pixelify title bar, Pixelify body in muted text. Linked frames turn the title yellow and the frame outline white on hover.
- **Tree:** frames joined by white connectors as described in Layout.

### Item slot
- **Style:** 40px (56px large) sunken slot-grey square holding a sprite, with a Pixelify count bottom-right. Used in the cart, the cart page and the item price table.

### Wardrobe
The try-on page is built from the shared parts: tabs pick the item type, chips filter by rarity, and the window's stone pane holds the list.
- **Item icons:** each one is drawn from the item's own 3D model into a 56px slot. They are the one exception to the 9x9 sprite rule, because they show the actual item.
- **List row:** near-black (#1f1f1f) row, 2px outline, slot, name, then rarity and price. The worn row takes the grey face and says "Wearing"; clicking it again takes the item off.
- **Filters:** chips show a count and are disabled, not hidden, when a tab has none.
- **Phones:** the 3D player sticks under the top bar while the list scrolls.
- **Editing:** tabs, filters and outfits live in `assets/wardrobe/config.js`.

### Inputs / Fields
- **Style:** black field, 2px #a0a0a0 border, white Pixelify text, 40px tall, square.
- **Focus:** border turns white.

### Tables
- **Style:** black at 72% on the pane, 2px black outline, rows split by 2px #1f1f1f. Row headers in Pixelify white; commands in mono yellow; buy prices yellow and sell prices green in right-aligned Pixelify. Rows lift to 6% white on hover. On phones each row becomes a stacked block.

### Toast
"Advancement Made!": a 300px charcoal card with 6px corners, a 32px sprite, a yellow Pixelify title and white body. Slides in from the right edge in 0.38s cubic-bezier(0.16, 1, 0.3, 1), stays 2.6s, queued one at a time, announced politely to screen readers. Static under reduced motion. Bottom of the screen on phones.

### Note bar
A green bevelled strip (#0f2a12 with #2f6a34 / #061508 bevel), a sprite, a green Pixelify lead word and pale-green Pixelify text. Used for honest status lines on the Snowflakes and cart pages.

### Navigation
The top bar is a grey GUI strip, 64px, 2px black outline, Pixelify 22px wordmark beside a grass-block badge. Links are Pixelify 17px ink; hover lightens to 35% white; the active link is a white box with a black outline. Copy IP and Cart sit right as stone buttons. On phones a stone menu button opens a grey-face sheet of white outlined links, the active one yellow.

### Sprites
9x9 grids in `world.js`, painted as crisp SVG into any `[data-sprite]` element and tinted with `data-color` (a darker shade is derived automatically). The current set: snowflake, heart, note, star, flame, aurora, cane, tag, paw, cookie, firework, bolt, bed, sword, grass, gear, book, chest, cart, copy, lock.

## Do's and Don'ts

### Do:
- **Do** put every new page inside a window on the tiled ground: display title, tab row, window, tiled pane.
- **Do** express content as advancement frames; choose task, goal or challenge by weight, and done or locked by state.
- **Do** draw new icons as 9x9 sprites in `world.js` and place them with `data-sprite`.
- **Do** use 2px black outlines and 2px inset bevels (raised white/#555, sunken #373737/white) on every GUI surface.
- **Do** keep chat colours to state: yellow buy and commands, aqua Snowflakes, green sell and gains, red locked.
- **Do** set all text in Pixelify Sans, and only the IP and commands in JetBrains Mono.
- **Do** keep hover and press states instant (no transition) except the toast slide.
- **Do** keep "Cosmetic only, no pay-to-win" visible in the store window.

### Don't:
- **Don't** round corners other than the goal frame (18px) and the toast (6px).
- **Don't** use blurred box shadows, glass, smooth gradients or glows (hard-stop fills like the challenge frame's corner bevel are fine); depth is bevel and outline.
- **Don't** use chat colours as decoration or brand fill.
- **Don't** set paragraphs in Pixelify Sans.
- **Don't** use emoji, icon fonts or text glyphs as icons; draw a sprite.
- **Don't** bring back the dark-glass hero or a feature-card grid.
