/*
 * War Riders wardrobe, part 1: the 3D player and the item icons.
 * Settings (tabs, filters, outfits) are in config.js; the menus are in wardrobe-ui.js.
 * Tells the menus what happened with events on #wardrobe: wd:ready, wd:change, wd:pick, wd:fail.
 */
(() => {
  const root = document.getElementById('wardrobe'); if (!root) return
  const base = root.dataset.base || '../assets/wardrobe/'
  const $ = s => root.querySelector(s), stage = $('.wd-stage'), tip = $('.wd-tip'), CONFIG = window.WARDROBE_CONFIG
  const SLOTS = CONFIG.slots.map(s => s.id)
  const emit = (name, detail) => root.dispatchEvent(new CustomEvent('wd:' + name, { detail }))
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const tag = d => d.rank ? d.rank + ' rank' : d.rarity
  const info = d => `<b>${esc(d.name)}</b><span>${esc(tag(d))} · ${esc(d.slotName)}</span>`
  let renderer
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }) } catch (e) { emit('fail', 'Your browser can\'t show 3D here. Try another browser, or turn on hardware acceleration.'); return }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); stage.prepend(renderer.domElement)
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 1, 500), player = new THREE.Group(); scene.add(player)
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(11, 32), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.28 })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -17.45; scene.add(shadow)

  // ---- geometry: every box becomes quads with Minecraft's corner order, shaded like the game
  const Q = { north: [[1, 1, 0], [0, 1, 0], [0, 0, 0], [1, 0, 0]], south: [[0, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 1]], west: [[0, 1, 0], [0, 1, 1], [0, 0, 1], [0, 0, 0]], east: [[1, 1, 1], [1, 1, 0], [1, 0, 0], [1, 0, 1]], up: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], down: [[0, 0, 1], [1, 0, 1], [1, 0, 0], [0, 0, 0]] }
  const SH = { up: 1, down: 0.6, north: 0.92, south: 0.86, east: 0.76, west: 0.76 }
  const textures = {}   // one per image, shared by the player and the icons
  const texture = uri => { if (textures[uri]) return textures[uri]; let done; const ready = new Promise(r => { done = r }), t = new THREE.TextureLoader().load(uri, done, undefined, done)
    t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.ready = ready; return (textures[uri] = t) }
  const mesh = (pos, uv, col, map) => { const g = new THREE.BufferGeometry(), ix = []; for (let i = 0; i < pos.length / 3; i += 4) ix.push(i, i + 1, i + 2, i, i + 2, i + 3)
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix)
    return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide })) }
  const boxes = (els, map) => { const P = [], U = [], C = []
    for (const e of els) for (const f in e.u) { const [a, b, c, d] = e.u[f]
      Q[f].forEach((q, k) => { let p = new THREE.Vector3(...q.map((v, i) => v ? e.t[i] : e.f[i]))
        if (e.r) { const o = new THREE.Vector3(...e.r.origin); p.sub(o).applyAxisAngle(new THREE.Vector3(+(e.r.axis === 'x'), +(e.r.axis === 'y'), +(e.r.axis === 'z')), e.r.angle * Math.PI / 180).add(o) }
        P.push(p.x - 8, p.y, p.z - 8); U.push((k === 0 || k === 3 ? a : c) / 16, 1 - (k < 2 ? b : d) / 16); const s = e.s ? SH[f] : 1; C.push(s, s, s) }) }
    return mesh(P, U, C, map) }

  // ---- the player (own painted skin)
  const skinPart = (a, b, colour, art) => { const N = 8, c = document.createElement('canvas'); c.width = N * 6; c.height = 12; const x = c.getContext('2d'); const faces = Object.keys(Q); let seed = colour.charCodeAt(2) * 91 + b[1] * 7
    const rnd = () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647
    faces.forEach((f, i) => { for (let yy = 0; yy < 12; yy++) for (let xx = 0; xx < N; xx++) { x.fillStyle = (art && art(f, xx, yy)) || colour; x.fillRect(i * N + xx, yy, 1, 1); x.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${rnd() * 0.07})`; x.fillRect(i * N + xx, yy, 1, 1) } })
    const u = {}; faces.forEach((f, i) => { u[f] = [i * 16 / 6, 0, (i + 1) * 16 / 6, 16] }); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; return boxes([{ f: a, t: b, u, s: 1 }], t) }
  const SKIN = '#c98f68', HAIR = '#33211a', COAT = '#23232b', RED = '#a5262b', PANT = '#2b303d', BOOT = '#15151a', GOLD = '#d7a93c'
  const face = (f, x, y) => f === 'up' || (f !== 'north' && f !== 'down' && y < (f === 'south' ? 10 : 6)) || y < 3 ? HAIR : f === 'north' && y >= 5 && y < 7 ? (x === 1 || x === 6 ? '#ffffff' : x === 2 || x === 5 ? '#3a6ea8' : null) : f === 'north' && y === 9 && x > 1 && x < 6 ? '#8f5b43' : null
  const coat = (f, x, y) => f === 'down' || y > 10 ? PANT : y === 9 ? (f === 'north' && (x === 3 || x === 4) ? GOLD : '#4a3222') : f === 'north' && (x === 3 || x === 4) ? RED : y < 1 ? RED : null
  const arm = (f, x, y) => f === 'down' || y > 9 ? SKIN : y === 9 ? GOLD : y < 3 ? RED : null
  const leg = (f, x, y) => f === 'down' || y > 8 ? BOOT : null
  const limb = (a, b, col, art, pivot) => { const g = new THREE.Group(), m = skinPart(a, b, col, art); g.position.copy(pivot); m.position.copy(pivot).negate(); g.add(m); g.part = m; return g }
  const V = (x, y, z) => new THREE.Vector3(x, y, z); player.add(skinPart([4, 4, 4], [12, 12, 12], SKIN, face), skinPart([4, -8, 6], [12, 4, 10], COAT, coat))
  const armR = limb([12, -8, 6], [16, 4, 10], COAT, arm, V(6, 2, 0)), armL = limb([0, -8, 6], [4, 4, 10], COAT, arm, V(-6, 2, 0)); armL.rotation.x = 0.31; player.add(armR, armL)
  const legR = limb([8, -20, 6], [12, -8, 10], PANT, leg, V(2, -8, 0)), legL = limb([4, -20, 6], [8, -8, 10], PANT, leg, V(-2, -8, 0)); player.add(legR, legL)

  // ---- worn items
  const wear = {}, worn = {}; let byId = {}, petNode = null
  const wingsOf = (d, low) => { const g = new THREE.Group(), map = texture(low && d.sneak || d.wing), [ax, ay, az] = low ? [0.6981, 0.0873, 0.7854] : [0.2618, 0, 0.2618], u = (x, y) => [x / 64, 1 - y / 32]
    for (const side of [1, -1]) { const P = [], U = [], C = []; const xs = side > 0 ? [1, -11] : [-1, 11]   // outer edge, inner edge (pivot = outer shoulder)
      const [l, r] = [u(36, 2), u(46, 22)]; for (const [x, y, uu, vv] of [[xs[0], 1, l[0], l[1]], [xs[1], 1, r[0], l[1]], [xs[1], -21, r[0], r[1]], [xs[0], -21, l[0], r[1]]]) { P.push(x, y, 3); U.push(uu, vv); C.push(0.97, 0.97, 0.97) }
      const m = mesh(P, U, C, map); m.position.set(side * 5, 4, 2); m.rotation.set(-ax, side * ay, side * az, 'ZYX'); g.add(m) } return g }
  // armour: the game's own sheet layout (64x32), drawn as slightly bigger boxes over the body
  const ARM = [['outer', 'head', 0, 0, [4, 4, 4], [12, 12, 12], 1.02], ['outer', 'body', 16, 16, [4, -8, 6], [12, 4, 10], 1.01], ['inner', 'body', 16, 16, [4, -8, 6], [12, 4, 10], 0.51], ['outer', 'armR', 40, 16, [12, -8, 6], [16, 4, 10], 1], ['outer', 'armL', 40, 16, [0, -8, 6], [4, 4, 10], 1],
    ['outer', 'legR', 0, 16, [8, -20, 6], [12, -8, 10], 1], ['outer', 'legL', 0, 16, [4, -20, 6], [8, -8, 10], 1], ['inner', 'legR', 0, 16, [8, -20, 6], [12, -8, 10], 0.5], ['inner', 'legL', 0, 16, [4, -20, 6], [8, -8, 10], 0.5]]
  const armorOf = (d, loose) => { const maps = { outer: texture(d.outer), inner: texture(d.inner) }, g = new THREE.Group(), limbs = { armR, armL, legR, legL }; g.parts = []
    for (const [sheet, part, U, W, a, b, grow] of ARM) { if (loose && (sheet === 'inner' || /^leg/.test(part))) continue; const w = b[0] - a[0], h = b[1] - a[1], dp = b[2] - a[2], R = (x, y, ww, hh) => [x / 4, y / 2, (x + ww) / 4, (y + hh) / 2]
      let u = { up: R(U + dp, W, w, dp), down: R(U + dp + w, W, w, dp), east: R(U, W + dp, dp, h), north: R(U + dp, W + dp, w, h), west: R(U + dp + w, W + dp, dp, h), south: R(U + 2 * dp + w, W + dp, w, h) }
      u.up = [u.up[2], u.up[3], u.up[0], u.up[1]]; if (/L$/.test(part)) { [u.east, u.west] = [u.west, u.east]; for (const f in u) u[f] = [u[f][2], u[f][1], u[f][0], u[f][3]] }
      const m = boxes([{ f: a.map(v => v - grow), t: b.map(v => v + grow), u, s: 1 }], maps[sheet]); m.helmet = part === 'head'; m.item = d; g.parts.push(m)
      if (loose) g.add(m)
      else if (limbs[part]) { m.position.copy(limbs[part].position).negate(); limbs[part].add(m) } else player.add(m) }
    return g }
  const helmet = () => { if (wear.armor) wear.armor.parts.forEach(m => { if (m.helmet) m.visible = !worn.hat }) }
  const put = (slot, id) => { if (hot && hot.slot === slot) { hot = null; tip.hidden = true } if (wear[slot]) (wear[slot].parts || [wear[slot]]).forEach(x => x.parent.remove(x)); wear[slot] = null; worn[slot] = id || null; const d = byId[id]; if (slot === 'pet') petNode = null; if (slot === 'prop') armL.rotation.z = 0
    if (d && slot === 'armor') wear.armor = armorOf(d)
    else if (d) { let o = d.wing ? wingsOf(d) : boxes(d.el, texture(d.tex)); const g = new THREE.Group(); g.add(o); g.item = d
      if (slot === 'hat' || slot === 'wings') player.add(g)
      else if (slot === 'prop') { const [k, y] = d.hold; o.scale.setScalar(k); o.position.y = -y * k; g.position.set(0, -9, -1.5); armL.add(g)
        const floats = (CONFIG.uprightProps || []).includes(d.id), tall = d.el.some(e => (e.t[1] - y) * k > 11)   // tall = reaches the face
        armL.rotation.z = floats ? -0.45 : 0   // hold floating props out to the side, still pointing straight up
        g.rotation.set(-0.31, 0, floats ? 0.45 : tall ? (CONFIG.propTilt || 0) * Math.PI / 180 : 0, 'ZYX') }
      else if (slot === 'pet') { o.scale.setScalar(0.66); o.position.y = -5; g.position.set(15, 5, 4); player.add(g); petNode = g }
      else { o.scale.setScalar(0.5); o.position.y = -4; g.position.set(0, -10, -3.5); armR.add(g) }
      g.traverse(x => { if (x.isMesh) x.item = d }); wear[slot] = g }
    helmet(); emit('change', { slot, item: d || null }) }

  // ---- icons: each item's own model, drawn once into a small picture
  const ICON = 112, BIG = 320, icons = {}; let iconGL
  const iconPass = (o, yaw, roll) => { const turn = new THREE.Group(), lean = new THREE.Group(), s = new THREE.Scene(); turn.add(o); turn.rotation.y = yaw; lean.add(turn); lean.rotation.set(-0.35, 0, roll, 'ZXY'); s.add(lean); s.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(lean), c = box.getCenter(new THREE.Vector3()), z = box.getSize(new THREE.Vector3()), h = Math.max(z.x, z.y) / 2 * 1.04
    const view = new THREE.OrthographicCamera(-h, h, h, -h, 1, 600); view.position.set(c.x, c.y, c.z - 300); view.lookAt(c); iconGL.render(s, view)
    const cv = document.createElement('canvas'); cv.width = cv.height = BIG; const x = cv.getContext('2d'); x.drawImage(iconGL.domElement, 0, 0, BIG, BIG)
    const px = x.getImageData(0, 0, BIG, BIG).data; let l = BIG, t = BIG, r = -1, b = -1
    for (let yy = 0; yy < BIG; yy++) for (let xx = 0; xx < BIG; xx++) if (px[(yy * BIG + xx) * 4 + 3] > 40) { if (xx < l) l = xx; if (xx > r) r = xx; if (yy < t) t = yy; if (yy > b) b = yy }
    return { cv, l, t, w: r - l + 1, h: b - t + 1 } }
  const icon = id => icons[id] || (icons[id] = (async () => { const d = byId[id]; if (!d) return ''
    const o = d.slot === 'armor' ? armorOf(d, true) : d.wing ? wingsOf(d) : boxes(d.el, texture(d.tex))
    await Promise.all([d.outer, d.wing, d.tex].filter(Boolean).map(u => texture(u).ready))
    if (!iconGL) { iconGL = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); iconGL.setPixelRatio(1); iconGL.setSize(BIG, BIG, false) }
    const yaw = d.wing ? Math.PI : 0.5; let p = iconPass(o, yaw, 0); if (p.h > p.w * 1.9) p = iconPass(o, yaw, -0.7)   // long items lie on the diagonal, like in an inventory
    const out = document.createElement('canvas'); out.width = out.height = ICON; const x = out.getContext('2d'), k = (ICON - 4) / Math.max(p.w, p.h, 1); x.imageSmoothingQuality = 'high'
    if (p.w > 0) x.drawImage(p.cv, p.l, p.t, p.w, p.h, (ICON - p.w * k) / 2, (ICON - p.h * k) / 2, p.w * k, p.h * k)
    o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose() } }); return out.toDataURL() })())

  // ---- look around, hover, tap
  let yaw = 0.45, pitch = 0.08, drag = null, moved = 0, hot = null, auto = true; const ray = new THREE.Raycaster(), mouse = new THREE.Vector2()
  const pick = e => { const r = renderer.domElement.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(mouse, cam)
    const hit = ray.intersectObjects([player], true).find(h => h.object.visible && solid(h)); return hit && hit.object.item ? hit.object : null }
  const cv = document.createElement('canvas'), cache = new WeakMap()
  const solid = h => { const t = h.object.material.map, im = t && t.image; if (!im || !im.width || !h.uv) return true; let px = cache.get(t); if (!px) { cv.width = im.width; cv.height = im.height; const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(im, 0, 0); px = c.getImageData(0, 0, im.width, im.height); cache.set(t, px) }
    const x = Math.min(im.width - 1, Math.floor(h.uv.x * im.width)), y = Math.min(im.height - 1, Math.floor((1 - h.uv.y) * im.height)); return px.data[(y * im.width + x) * 4 + 3] > 127 }
  const light = (slotItem, on) => { if (slotItem && wear[slotItem.slot]) (wear[slotItem.slot].parts || [wear[slotItem.slot]]).forEach(q => q.traverse(x => { if (x.isMesh) x.material.color.setScalar(on ? 1.35 : 1) })) }
  const hover = (o, e) => { const d = o && o.item; if (hot !== d) { light(hot, false); hot = d; light(hot, true) } tip.hidden = !d; renderer.domElement.style.cursor = d ? 'pointer' : 'grab'
    if (d) { const r = stage.getBoundingClientRect(); tip.innerHTML = info(d); tip.style.left = Math.min(r.width - tip.offsetWidth - 8, Math.max(8, e.clientX - r.left + 14)) + 'px'; tip.style.top = Math.max(8, e.clientY - r.top - 52) + 'px' } }
  const el = renderer.domElement; el.style.touchAction = 'pan-y'
  el.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; moved = 0; auto = false; el.setPointerCapture(e.pointerId) })
  el.addEventListener('pointermove', e => { if (drag) { const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; moved += Math.abs(dx) + Math.abs(dy); yaw += dx * 0.011; pitch = Math.max(-0.25, Math.min(0.6, pitch + dy * 0.006)); drag = [e.clientX, e.clientY]; if (moved > 5) tip.hidden = true } else { auto = false; hover(pick(e), e) } })
  el.addEventListener('pointerup', e => { drag = null; if (moved < 6) { const o = pick(e); hover(o, e); emit('pick', o ? o.item : null) } }); el.addEventListener('pointercancel', () => { drag = null }); el.addEventListener('pointerleave', () => { if (!drag) hover(null) })
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.9 ? 40 : 32; cam.updateProjectionMatrix() }; new ResizeObserver(size).observe(stage); size()
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting }).observe(stage)
  player.position.y = 2.5; cam.position.set(0, 6, -88); cam.lookAt(0, 1, 0)
  const frame = t => { requestAnimationFrame(frame); if (!seen) return; if (auto && !calm) yaw += 0.003; player.rotation.y = yaw; cam.position.set(0, 6 + Math.sin(pitch) * 88, -Math.cos(pitch) * 96); cam.lookAt(0, 1, 0)
    if (petNode && !calm) petNode.position.y = 5 + Math.sin(t / 620) * 1.3; renderer.render(scene, cam) }
  fetch(base + 'data.json').then(r => r.json()).then(d => { byId = Object.fromEntries(d.map(x => [x.id, x]))
    const outfit = o => SLOTS.forEach(s => put(s, o && o[s]))
    const look = side => { auto = false; yaw = side === 'back' ? Math.PI * 0.82 : 0.45; pitch = 0.08 }
    outfit(CONFIG.outfits[0])
    window.wardrobe = { items: d, byId, worn, put, outfit, look, icon, turn: (y, p = 0.08) => { yaw = y; pitch = p; auto = false }, crouch: on => { wear.wings.remove(wear.wings.children[0]); wear.wings.add(wingsOf(byId[worn.wings], on)) } }
    root.classList.add('ready'); emit('ready') }).catch(e => { console.error(e); emit('fail', 'The wardrobe could not load. Try refreshing the page.') })
  requestAnimationFrame(frame)
})()
