import CanvasLayer from '../CanvasLayer'
import { glow, dot, grainLayer } from '../ThemeBackdrop8'
import './r7.css'

// Remaster 2026, lot 7 : Cinéma, Synthwave, Streaming, Alien, The Thing, World War Z,
// Percy Jackson, The Batman, Drive, Le Jour où la Terre s'arrêta.
// Principe (comme la série 10) : plans lointain / moyen / premier plan pré-rendus hors écran,
// silhouettes iconiques en chemins canvas, lumière en 'lighter', particules, événements ponctuels, grain.

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

// Canvas hors écran à la densité de l'écran (≤ 1,5) : on y dessine en px CSS
function layer(w, h) {
  const k = Math.min(window.devicePixelRatio || 1, 1.5)
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(w * k)); c.height = Math.max(1, Math.ceil(h * k))
  const g = c.getContext('2d')
  g.scale(k, k)
  c.cw = w; c.ch = h; c.k = k
  return [c, g]
}
const blit = (ctx, c, x = 0, y = 0) => ctx.drawImage(c, x, y, c.cw, c.ch)
const free = (...cs) => { for (const c of cs) if (c) c.width = c.height = 0 }

// Éclair fractal : liste de segments
function boltSegs(x1, y1, x2, y2, spread, depth, out) {
  if (depth === 0) { out.push([x1, y1, x2, y2]); return out }
  const mx = (x1 + x2) / 2 + rnd(-spread, spread), my = (y1 + y2) / 2 + rnd(-spread * 0.3, spread * 0.3)
  boltSegs(x1, y1, mx, my, spread / 2, depth - 1, out)
  boltSegs(mx, my, x2, y2, spread / 2, depth - 1, out)
  if (depth > 2 && Math.random() < 0.3) boltSegs(mx, my, mx + rnd(-spread, spread), my + rnd(spread * 0.5, spread * 1.4), spread / 2, depth - 2, out)
  return out
}
function drawBolt(ctx, segs, a, color, s = 1) {
  ctx.lineCap = 'round'
  for (const [wdt, al] of [[9, 0.1], [3.2, 0.4], [1.3, 1]]) {
    ctx.strokeStyle = `rgba(${color},${a * al})`
    ctx.lineWidth = wdt * s
    ctx.beginPath()
    for (const [x1, y1, x2, y2] of segs) { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2) }
    ctx.stroke()
  }
}

// Cône de lumière pré-rendu (pointe à gauche, ouverture vers la droite), bords adoucis
function coneSprite(len, spread, rgb, a0 = 0.5) {
  const half = Math.tan(spread) * len
  const [c, g] = layer(len, half * 2 + 2)
  const gr = g.createLinearGradient(0, 0, len, 0)
  gr.addColorStop(0, `rgba(${rgb},${a0})`); gr.addColorStop(0.35, `rgba(${rgb},${a0 * 0.45})`); gr.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = gr
  for (let i = 0; i < 5; i++) {
    const hh = half * (1 - i * 0.17)
    g.globalAlpha = 0.24
    g.beginPath(); g.moveTo(0, half); g.lineTo(len, half + 1 - hh); g.lineTo(len, half + 1 + hh); g.closePath(); g.fill()
  }
  return c
}
function drawCone(ctx, cone, x, y, ang, alpha) {
  ctx.save()
  ctx.translate(x, y); ctx.rotate(ang)
  ctx.globalAlpha = alpha
  ctx.drawImage(cone, 0, -cone.ch / 2, cone.cw, cone.ch)
  ctx.restore()
}

// Petit nuage de brume pré-rendu (plusieurs halos) pour fumées et nuages
function puffSprite(S, rgb, n = 9) {
  const [c, g] = layer(S, S)
  const s = glow(rgb)
  for (let i = 0; i < n; i++) {
    const a = rnd(TAU), d = rnd(0, S * 0.22)
    g.globalAlpha = rnd(0.25, 0.5)
    dot(g, s, S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d * 0.7, rnd(S * 0.2, S * 0.32))
  }
  return c
}

// ═════════════ Cinéma : le grand palace d'antan, rideaux de velours, faisceau du projecteur ═════════════
// Petits « films » projetés sur l'écran (pré-rendus, sans texte), chacun avec sa teinte de lumière
function filmShots(W, H) {
  const mk = (paint) => { const [c, g] = layer(W, H); paint(g); return c }
  const sky = (g, stops) => { const s = g.createLinearGradient(0, 0, 0, H); stops.forEach(([o, col]) => s.addColorStop(o, col)); g.fillStyle = s; g.fillRect(0, 0, W, H) }
  const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(W * x, H * y) : g.moveTo(W * x, H * y))); g.fill() }
  return [
    { tint: '255,150,80', c: mk((g) => { // western au crépuscule
      sky(g, [[0, '#2a1030'], [0.5, '#c8602e'], [0.74, '#ffcf86'], [0.75, '#2a140c'], [1, '#100604']])
      g.fillStyle = 'rgba(255,236,190,0.95)'; g.beginPath(); g.arc(W * 0.66, H * 0.74, H * 0.14, 0, TAU); g.fill()
      g.fillStyle = '#180a06'
      poly(g, [[0, 0.76], [0.06, 0.76], [0.09, 0.44], [0.2, 0.42], [0.23, 0.76], [0.76, 0.76], [0.79, 0.55], [0.88, 0.54], [0.9, 0.76], [1, 0.76], [1, 1], [0, 1]])
      const rx = W * 0.42, ry = H * 0.77, s = H * 0.1
      g.beginPath(); g.ellipse(rx, ry - s * 0.95, s * 0.75, s * 0.3, 0, 0, TAU); g.fill() // cheval
      for (const dx of [-0.6, -0.38, 0.36, 0.56]) g.fillRect(rx + dx * s, ry - s * 0.85, s * 0.09, s * 0.85)
      g.beginPath(); g.moveTo(rx + s * 0.5, ry - s * 1.1); g.lineTo(rx + s * 0.9, ry - s * 1.65); g.lineTo(rx + s * 1.15, ry - s * 1.52); g.lineTo(rx + s * 0.8, ry - s * 0.95); g.fill()
      g.fillRect(rx - s * 0.12, ry - s * 1.85, s * 0.26, s * 0.7) // cavalier
      g.beginPath(); g.arc(rx + s * 0.01, ry - s * 1.98, s * 0.13, 0, TAU); g.fill()
      g.fillRect(rx - s * 0.32, ry - s * 2.08, s * 0.66, s * 0.05); g.fillRect(rx - s * 0.13, ry - s * 2.26, s * 0.28, s * 0.2)
    }) },
    { tint: '130,170,255', c: mk((g) => { // l'espace : planète à anneaux
      sky(g, [[0, '#02040c'], [1, '#0a1430']])
      g.fillStyle = '#fff'
      for (let i = 0; i < 90; i++) { g.globalAlpha = rnd(0.3, 1); g.fillRect(rnd(W), rnd(H), 1, 1) }
      g.globalAlpha = 1
      const px = W * 0.3, py = H * 0.62, pr = H * 0.42
      const pl = g.createRadialGradient(px - pr * 0.4, py - pr * 0.5, pr * 0.1, px, py, pr)
      pl.addColorStop(0, '#cfe0ff'); pl.addColorStop(0.5, '#4a6cb0'); pl.addColorStop(1, '#0a1020')
      g.fillStyle = pl; g.beginPath(); g.arc(px, py, pr, 0, TAU); g.fill()
      g.strokeStyle = 'rgba(200,220,255,0.7)'; g.lineWidth = H * 0.03
      g.beginPath(); g.ellipse(px, py, pr * 1.8, pr * 0.3, -0.22, 0, TAU); g.stroke()
      g.fillStyle = '#dfe8ff'; poly(g, [[0.72, 0.3], [0.84, 0.35], [0.72, 0.4]])
      g.fillStyle = 'rgba(140,200,255,0.8)'; g.fillRect(W * 0.66, H * 0.34, W * 0.06, 1.5)
    }) },
    { tint: '200,200,210', c: mk((g) => { // film noir : stores vénitiens, homme au chapeau
      sky(g, [[0, '#3c3c40'], [1, '#0c0c0e']])
      g.fillStyle = 'rgba(235,235,228,0.5)'
      g.save(); g.translate(W * 0.5, -H * 0.1); g.rotate(0.35)
      for (let i = 0; i < 10; i++) g.fillRect(-W * 0.1, i * H * 0.12, W * 0.8, H * 0.05)
      g.restore()
      g.fillStyle = '#060607'
      const x = W * 0.3, y = H
      g.beginPath(); g.moveTo(x - H * 0.36, y); g.quadraticCurveTo(x - H * 0.3, y - H * 0.42, x, y - H * 0.45); g.quadraticCurveTo(x + H * 0.3, y - H * 0.42, x + H * 0.38, y); g.fill()
      g.beginPath(); g.ellipse(x, y - H * 0.6, H * 0.12, H * 0.15, 0, 0, TAU); g.fill()
      g.beginPath(); g.ellipse(x, y - H * 0.72, H * 0.27, H * 0.035, 0, 0, TAU); g.fill()
      g.fillRect(x - H * 0.13, y - H * 0.87, H * 0.26, H * 0.15)
      g.strokeStyle = 'rgba(230,230,230,0.4)'; g.lineWidth = 1.2
      g.beginPath(); g.moveTo(x + H * 0.15, y - H * 0.55); g.bezierCurveTo(x + H * 0.32, y - H * 0.7, x + H * 0.1, y - H * 0.85, x + H * 0.26, y - H); g.stroke()
    }) },
    { tint: '110,170,255', c: mk((g) => { // l'océan sous la lune, un voilier
      sky(g, [[0, '#06122a'], [0.55, '#1c3c6c'], [0.56, '#0a1a30'], [1, '#02060e']])
      g.fillStyle = '#e8f0ff'; g.beginPath(); g.arc(W * 0.7, H * 0.24, H * 0.1, 0, TAU); g.fill()
      g.fillStyle = 'rgba(220,235,255,0.5)'
      for (let i = 0; i < 14; i++) { const ww = W * 0.04 + i * W * 0.008; g.fillRect(W * 0.7 - ww / 2 + rnd(-3, 3), H * 0.58 + i * H * 0.03, ww, 1.2) }
      g.fillStyle = '#02040a'
      poly(g, [[0.26, 0.6], [0.38, 0.6], [0.365, 0.65], [0.275, 0.65]])
      poly(g, [[0.32, 0.18], [0.37, 0.58], [0.32, 0.58]])
      poly(g, [[0.318, 0.24], [0.275, 0.57], [0.318, 0.57]])
    }) },
    { tint: '255,110,60', c: mk((g) => { // film d'action : explosion derrière la ville
      sky(g, [[0, '#1a0604'], [1, '#050202']])
      const ex = W * 0.6, ey = H * 0.6
      const b = g.createRadialGradient(ex, ey, 0, ex, ey, H * 0.8)
      b.addColorStop(0, '#fff2c0'); b.addColorStop(0.2, '#ffb040'); b.addColorStop(0.5, 'rgba(200,50,10,0.7)'); b.addColorStop(1, 'rgba(40,5,0,0)')
      g.fillStyle = b; g.fillRect(0, 0, W, H)
      g.fillStyle = '#060202'
      for (let x = 0; x < W;) { const bw = rnd(10, 26), bh = rnd(0.15, 0.45) * H; g.fillRect(x, H - bh, bw, bh); x += bw + rnd(1, 4) }
      const hx = W * 0.3, s = H * 0.16 // le héros qui court vers nous
      g.beginPath(); g.arc(hx, H - s * 2.1, s * 0.16, 0, TAU); g.fill()
      poly(g, [[0.3 - 0.02, 1 - 0.3], [0.3 + 0.02, 1 - 0.3], [0.3 + 0.035, 1 - 0.13], [0.3 + 0.05, 1], [0.3 + 0.02, 1], [0.3, 1 - 0.12], [0.3 - 0.03, 1], [0.3 - 0.055, 1], [0.3 - 0.03, 1 - 0.14]])
    }) },
  ]
}

// Panneau de velours : plis verticaux, puis drapé resserré à l'embrasse
function velvetPanel(cw, ch, tieY, tieW, right) {
  const [flat, f] = layer(cw, ch)
  const folds = Math.max(6, Math.round(cw / 18))
  for (let i = 0; i < folds; i++) {
    const x0 = (i / folds) * cw, fw = cw / folds + 1, hi = rnd(0.7, 1)
    const gr = f.createLinearGradient(x0, 0, x0 + fw, 0)
    gr.addColorStop(0, '#1a0205')
    gr.addColorStop(0.4, `rgb(${(120 * hi) | 0},${(12 * hi) | 0},${(22 * hi) | 0})`)
    gr.addColorStop(0.58, `rgb(${(178 * hi) | 0},${(30 * hi) | 0},${(42 * hi) | 0})`)
    gr.addColorStop(0.75, `rgb(${(110 * hi) | 0},${(10 * hi) | 0},${(20 * hi) | 0})`)
    gr.addColorStop(1, '#1e0207')
    f.fillStyle = gr; f.fillRect(x0, 0, fw, ch)
  }
  // texture du velours : fines stries
  f.fillStyle = 'rgba(0,0,0,0.12)'
  for (let i = 0; i < cw; i += 2) if (Math.random() < 0.5) f.fillRect(i, 0, 1, ch)
  const v = f.createLinearGradient(0, 0, 0, ch)
  v.addColorStop(0, 'rgba(0,0,0,0.6)'); v.addColorStop(0.25, 'rgba(0,0,0,0.05)'); v.addColorStop(0.7, 'rgba(0,0,0,0.15)'); v.addColorStop(1, 'rgba(0,0,0,0.75)')
  f.fillStyle = v; f.fillRect(0, 0, cw, ch)
  const [c, g] = layer(cw, ch)
  const K = flat.width / cw
  let tieX = 0
  for (let y = 0; y < ch; y += 2) {
    const u = y / ch
    const k = u < tieY ? 1 - (1 - tieW) * Math.pow(u / tieY, 1.5) : tieW + (1 - tieW) * 0.8 * Math.pow((u - tieY) / (1 - tieY), 0.75)
    const ww = cw * k, x = right ? cw - ww : 0
    g.drawImage(flat, 0, y * K, flat.width, 2 * K, x, y, ww, 2.4)
    if (Math.abs(u - tieY) < 0.002) tieX = right ? x : ww
  }
  // embrasse : cordon doré et gland
  const ty = ch * tieY, x0 = right ? cw : 0
  const rope = g.createLinearGradient(0, ty - 5, 0, ty + 5)
  rope.addColorStop(0, '#ffe29a'); rope.addColorStop(0.5, '#b07a28'); rope.addColorStop(1, '#4a2e0c')
  g.strokeStyle = rope; g.lineWidth = Math.max(3, cw * 0.035); g.lineCap = 'round'
  g.beginPath(); g.moveTo(x0, ty - 4); g.quadraticCurveTo((x0 + tieX) / 2, ty + 10, tieX, ty); g.stroke()
  const gx = (x0 + tieX) / 2 + (right ? -cw * 0.05 : cw * 0.05), gy = ty + 8
  g.fillStyle = rope
  g.beginPath(); g.moveTo(gx - 4, gy); g.lineTo(gx + 4, gy); g.lineTo(gx + 9, gy + cw * 0.22); g.lineTo(gx - 9, gy + cw * 0.22); g.closePath(); g.fill()
  g.strokeStyle = 'rgba(255,220,150,0.5)'; g.lineWidth = 1
  for (let i = -8; i <= 8; i += 2) { g.beginPath(); g.moveTo(gx + i * 0.4, gy + 4); g.lineTo(gx + i, gy + cw * 0.22); g.stroke() }
  free(flat)
  return c
}

// Lambrequin : drapés en festons, frange dorée et cascades
function valanceSprite(w, vh) {
  const [c, g] = layer(w, vh * 1.7)
  const n = Math.max(3, Math.round(w / 260))
  const sw = w / n
  for (let i = 0; i < n; i++) {
    const x0 = i * sw, x1 = x0 + sw, mx = (x0 + x1) / 2
    const gr = g.createLinearGradient(0, 0, 0, vh * 1.2)
    gr.addColorStop(0, '#2a0306'); gr.addColorStop(0.55, '#8e1420'); gr.addColorStop(0.8, '#b8222e'); gr.addColorStop(1, '#3a0408')
    g.fillStyle = gr
    g.beginPath(); g.moveTo(x0 - 6, 0); g.quadraticCurveTo(mx, vh * 1.45, x1 + 6, 0); g.closePath(); g.fill()
    g.strokeStyle = 'rgba(20,0,4,0.5)'; g.lineWidth = 2
    for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo(mx, vh * 1.45 * (k / 5), x1, 0); g.stroke() }
    g.strokeStyle = 'rgba(255,120,120,0.12)'; g.lineWidth = 1
    for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(x0, 2); g.quadraticCurveTo(mx, vh * 1.45 * (k / 5) + 3, x1, 2); g.stroke() }
    // frange dorée le long du feston
    for (let s = 0; s <= 1; s += 0.012) {
      const x = (1 - s) * (1 - s) * x0 + 2 * (1 - s) * s * mx + s * s * x1, y = 2 * (1 - s) * s * vh * 1.45 * 0.995
      g.fillStyle = `rgba(${220 + rnd(30)},${170 + rnd(40)},${80 + rnd(30)},0.85)`
      g.fillRect(x, y, 1.4, vh * 0.12)
    }
    // cascade entre deux festons
    const jg = g.createLinearGradient(x1 - 14, 0, x1 + 14, 0)
    jg.addColorStop(0, '#3a0408'); jg.addColorStop(0.5, '#a01a26'); jg.addColorStop(1, '#2a0306')
    g.fillStyle = jg
    g.beginPath(); g.moveTo(x1 - 16, 0); g.lineTo(x1 + 16, 0); g.lineTo(x1 + 12, vh * 1.25); g.lineTo(x1, vh * 1.1); g.lineTo(x1 - 12, vh * 1.25); g.closePath(); g.fill()
    g.fillStyle = 'rgba(230,180,90,0.8)'; g.fillRect(x1 - 12, vh * 1.18, 24, 2)
  }
  // tringle dorée
  const rod = g.createLinearGradient(0, 0, 0, 8)
  rod.addColorStop(0, '#ffe8a8'); rod.addColorStop(0.5, '#a8762a'); rod.addColorStop(1, '#3a240a')
  g.fillStyle = rod; g.fillRect(0, 0, w, 7)
  return c
}

function cinemaSetup(ctx, w, h) {
  const land = w > h
  const sw = w * (land ? 0.5 : 0.82), sh = sw / 2.39
  const sx = w * (land ? 0.555 : 0.5) - sw / 2, sy = h * (land ? 0.2 : 0.43)
  const cx = sx + sw / 2, cy = sy + sh / 2
  const m = sh * 0.09
  const ox = sx + sw * 0.56, oy = -h * 0.05 // fenêtre de la cabine de projection, derrière nous
  const shots = filmShots(320, 134)
  const grain = grainLayer(0.09, true)

  // ── la salle (statique) ──
  const [room, g] = layer(w, h)
  const bg = g.createRadialGradient(cx, cy, sh * 0.3, cx, cy, Math.max(w, h) * 0.85)
  bg.addColorStop(0, '#2c0c0f'); bg.addColorStop(0.45, '#160508'); bg.addColorStop(1, '#040102')
  g.fillStyle = bg; g.fillRect(0, 0, w, h)
  // plafond art déco : arcs et rayons dorés autour de l'écran
  g.lineWidth = 1
  for (let i = 0; i < 8; i++) {
    const r = sw * 0.62 + i * sw * 0.11
    g.strokeStyle = `rgba(214,170,90,${0.1 - i * 0.01})`
    g.beginPath(); g.ellipse(cx, cy, r, r * 0.55, 0, Math.PI * 1.06, Math.PI * 1.94); g.stroke()
  }
  for (let i = 0; i < 28; i++) {
    const a = Math.PI * (1.08 + (0.84 * i) / 27)
    g.strokeStyle = 'rgba(214,170,90,0.045)'
    g.beginPath(); g.moveTo(cx + Math.cos(a) * sw * 0.62, cy + Math.sin(a) * sw * 0.62 * 0.55); g.lineTo(cx + Math.cos(a) * sw * 1.5, cy + Math.sin(a) * sw * 1.5 * 0.55); g.stroke()
  }
  // pilastres et appliques en éventail sur les murs latéraux
  const sconces = []
  for (const fx of land ? [0.205, 0.255, 0.855, 0.905] : [0.24, 0.76]) {
    const x = w * fx, y0 = sy - sh * 0.4, y1 = h * 0.85
    const pg = g.createLinearGradient(x - 7, 0, x + 7, 0)
    pg.addColorStop(0, 'rgba(60,30,12,0.5)'); pg.addColorStop(0.5, 'rgba(190,140,70,0.22)'); pg.addColorStop(1, 'rgba(30,14,6,0.5)')
    g.fillStyle = pg; g.fillRect(x - 7, y0, 14, y1 - y0)
    g.fillStyle = 'rgba(214,170,90,0.35)'; g.fillRect(x - 9, y0, 18, 2); g.fillRect(x - 9, y1 - 2, 18, 2)
    const ay = sy + sh * (land ? 0.65 : 1.6)
    g.fillStyle = 'rgba(240,190,110,0.55)'
    g.beginPath(); g.moveTo(x, ay + 9); g.lineTo(x - 11, ay - 8); g.quadraticCurveTo(x, ay - 16, x + 11, ay - 8); g.closePath(); g.fill()
    g.strokeStyle = 'rgba(120,70,20,0.8)'
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, ay + 8); g.lineTo(x + k * 4.5, ay - 11); g.stroke() }
    sconces.push([x, ay - 4])
  }
  // panneau « sortie » sans texte : une simple veilleuse verte
  const exitP = [w * (land ? 0.88 : 0.86), sy + sh + m * 6]
  g.fillStyle = 'rgba(60,200,110,0.55)'; g.fillRect(exitP[0] - 8, exitP[1] - 3, 16, 6)
  // cadre de scène doré (moulures en gradins)
  const fr = g.createLinearGradient(0, sy - m * 2.4, 0, sy + sh + m * 2.4)
  fr.addColorStop(0, '#9a7030'); fr.addColorStop(0.5, '#3a2410'); fr.addColorStop(1, '#6a4a1e')
  g.fillStyle = fr; g.fillRect(sx - m * 2.4, sy - m * 2.4, sw + m * 4.8, sh + m * 4.8)
  g.fillStyle = '#050203'; g.fillRect(sx - m * 1.3, sy - m * 1.3, sw + m * 2.6, sh + m * 2.6)
  g.strokeStyle = 'rgba(255,220,150,0.6)'; g.lineWidth = 1.2
  g.strokeRect(sx - m * 2.4, sy - m * 2.4, sw + m * 4.8, sh + m * 4.8)
  g.strokeStyle = 'rgba(255,220,150,0.3)'
  g.strokeRect(sx - m * 1.75, sy - m * 1.75, sw + m * 3.5, sh + m * 3.5)
  if (land) for (let i = 0; i < 4; i++) { // couronnement
    const ww = sw * (0.4 - i * 0.085), hh = m * 0.8
    g.fillStyle = i % 2 ? '#4a3014' : '#8a6428'
    g.fillRect(cx - ww / 2, sy - m * 2.4 - (i + 1) * hh, ww, hh)
    g.strokeStyle = 'rgba(255,220,150,0.35)'; g.strokeRect(cx - ww / 2, sy - m * 2.4 - (i + 1) * hh, ww, hh)
  }
  const crownY = sy - m * 2.4 - 4 * m * 0.8 // soleil levant art déco
  if (land) for (let i = 0; i < 13; i++) {
    const a = Math.PI * (1 + i / 12)
    g.strokeStyle = 'rgba(230,185,100,0.35)'; g.lineWidth = 1.5
    g.beginPath(); g.moveTo(cx + Math.cos(a) * m * 1.2, crownY + Math.sin(a) * m * 1.2); g.lineTo(cx + Math.cos(a) * m * 4, crownY + Math.sin(a) * m * 4); g.stroke()
  }
  if (land) { g.fillStyle = '#9a7030'; g.beginPath(); g.arc(cx, crownY, m * 1.2, Math.PI, 0); g.fill() }
  // la scène et sa rampe
  const stY = sy + sh + m * 2.4
  const st = g.createLinearGradient(0, stY, 0, stY + m * 2)
  st.addColorStop(0, '#2a140a'); st.addColorStop(1, '#0a0403')
  g.fillStyle = st; g.fillRect(sx - m * 5, stY, sw + m * 10, m * 2)
  g.fillStyle = 'rgba(230,185,100,0.7)'; g.fillRect(sx - m * 5, stY, sw + m * 10, 1.5)
  const foot = Array.from({ length: 11 }, (_, i) => [sx - m * 3 + ((sw + m * 6) * i) / 10, stY + 3])

  // ── fauteuils et spectateurs (sombres) + liseré de lumière de l'écran (séparé) ──
  const [seats, sg] = layer(w, h)
  const [rim, rg] = layer(w, h)
  const rows = land ? [[0.79, 0.055], [0.885, 0.068], [0.99, 0.085]] : [[0.8, 0.09], [0.9, 0.11], [1.0, 0.135]]
  rows.forEach(([yb, wr], ri) => {
    const s = w * wr, y = h * yb, top = y - s * 0.8
    for (let x = -rnd(s); x < w + s; x += s) {
      if (Math.abs(x + s / 2 - w * 0.5) < s * 0.7) continue // allée centrale
      const bw = s * 0.88, bx = x + s * 0.06
      const sgr = sg.createLinearGradient(0, top, 0, h)
      sgr.addColorStop(0, '#3a070c'); sgr.addColorStop(0.3, '#1a0306'); sgr.addColorStop(1, '#050102')
      sg.fillStyle = sgr
      sg.beginPath(); sg.moveTo(bx, h); sg.lineTo(bx, top + bw * 0.25); sg.quadraticCurveTo(bx, top, bx + bw * 0.25, top); sg.lineTo(bx + bw * 0.75, top); sg.quadraticCurveTo(bx + bw, top, bx + bw, top + bw * 0.25); sg.lineTo(bx + bw, h); sg.fill()
      rg.strokeStyle = `rgba(255,230,205,${0.35 - ri * 0.06})`; rg.lineWidth = 1
      rg.beginPath(); rg.moveTo(bx + bw * 0.2, top + 0.5); rg.lineTo(bx + bw * 0.8, top + 0.5); rg.stroke()
      if (Math.random() < 0.6) { // un spectateur
        const hx = bx + bw / 2 + rnd(-s * 0.08, s * 0.08), r = s * rnd(0.17, 0.21), hy = top - r * 0.9
        sg.fillStyle = '#060203'
        sg.beginPath(); sg.ellipse(hx, top + r * 0.3, r * 1.7, r * 0.9, 0, Math.PI, 0); sg.fill()
        sg.beginPath(); sg.ellipse(hx, hy, r * 0.86, r, rnd(-0.15, 0.15), 0, TAU); sg.fill()
        if (Math.random() < 0.15) { sg.beginPath(); sg.ellipse(hx, hy - r * 0.8, r * 1.4, r * 0.2, 0, 0, TAU); sg.fill(); sg.fillRect(hx - r * 0.7, hy - r * 1.5, r * 1.4, r * 0.75) } // chapeau
        else if (Math.random() < 0.3) { sg.beginPath(); sg.ellipse(hx + r * 0.2, hy - r * 0.2, r * 1.15, r * 1.1, 0, 0, TAU); sg.fill() } // chignon, coiffure
        rg.strokeStyle = `rgba(255,236,215,${0.75 - ri * 0.12})`; rg.lineWidth = 1.3
        rg.beginPath(); rg.ellipse(hx, hy, r * 0.86, r, 0, Math.PI * 1.12, Math.PI * 1.88); rg.stroke()
        rg.lineWidth = 1
        rg.beginPath(); rg.ellipse(hx, top + r * 0.3, r * 1.7, r * 0.9, 0, Math.PI * 1.15, Math.PI * 1.85); rg.stroke()
      }
    }
  })

  // ── faisceau du projecteur (statique, posé en 'lighter' avec scintillement) ──
  const [beam, bg2] = layer(w, h)
  const hull = [[ox, oy], [sx + sw, sy], [sx + sw, sy + sh], [sx, sy + sh], [sx, sy]]
  const beamPath = new Path2D()
  hull.forEach(([x, y], i) => (i ? beamPath.lineTo(x, y) : beamPath.moveTo(x, y)))
  beamPath.closePath()
  const bgr = bg2.createLinearGradient(ox, oy, cx, cy)
  bgr.addColorStop(0, 'rgba(255,244,220,0.5)'); bgr.addColorStop(0.35, 'rgba(255,236,205,0.14)'); bgr.addColorStop(1, 'rgba(255,230,200,0.05)')
  bg2.fillStyle = bgr; bg2.fill(beamPath)
  bg2.save(); bg2.clip(beamPath)
  for (let i = 0; i < 46; i++) { // rais de lumière
    const tx = sx + rnd(sw), ty = sy + rnd(sh)
    bg2.strokeStyle = `rgba(255,240,215,${rnd(0.02, 0.07)})`; bg2.lineWidth = rnd(1, 6)
    bg2.beginPath(); bg2.moveTo(ox, oy); bg2.lineTo(tx, ty); bg2.stroke()
  }
  bg2.restore()
  // test « dans le faisceau » pour la poussière
  const inBeam = (x, y) => {
    if (y < oy || y > sy + sh) return -1
    const u = y < sy ? (y - oy) / (sy - oy) : 1
    const l = ox + (sx - ox) * u, r = ox + (sx + sw - ox) * u
    if (x < l || x > r) return -1
    return 1 - Math.abs((x - (l + r) / 2) / ((r - l) / 2 + 1))
  }

  // ── rideaux et lambrequin ──
  const cw = w * (land ? 0.19 : 0.2)
  const curL = velvetPanel(cw, h, 0.6, 0.42, false), curR = velvetPanel(cw, h, 0.6, 0.42, true)
  const vh = h * (land ? 0.085 : 0.06)
  const val = valanceSprite(w, vh)

  const motes = Array.from({ length: 150 }, () => ({ x: rnd(w), y: rnd(oy, sy + sh), vx: rnd(-0.12, 0.12), vy: rnd(-0.08, 0.1), r: rnd(0.5, 1.7), p: rnd(TAU) }))
  const smokes = Array.from({ length: 9 }, () => ({ u: rnd(0.15, 1), off: rnd(-0.5, 0.5), r: rnd(sw * 0.12, sw * 0.28), v: rnd(0.0004, 0.0012), p: rnd(TAU) }))
  const warm = glow('255,200,130'), white = glow('255,240,215'), green = glow('80,230,130'), torch = glow('255,225,170')
  let t = 0, shot = 0, shotT = 0, shotLen = rnd(170, 300), late = null, nextLate = 260, cue = 0, nextCue = 640, usher = null, nextUsher = 420
  const sliceN = 18

  const drawCurtain = (c, x0, dir) => {
    const K = c.k, sh2 = h / sliceN
    for (let i = 0; i < sliceN; i++) {
      const y0 = i * sh2, u = i / sliceN
      const dx = Math.sin(t * 0.018 + i * 0.32) * 2.6 * u * u + Math.sin(t * 0.007) * 1.2 * u
      ctx.drawImage(c, 0, y0 * K, c.width, sh2 * K + 1, x0 + dx * dir, y0, cw, sh2 + 0.6)
    }
  }
  return {
    draw(ctx, w, h) {
      t++
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      blit(ctx, room)
      // ── l'écran : le film en cours, coupes franches, léger travelling ──
      if (++shotT > shotLen) { shot = (shot + 1 + ((Math.random() * (shots.length - 1)) | 0)) % shots.length; shotT = 0; shotLen = rnd(170, 320) }
      const S = shots[shot]
      const lum = Math.min(1, shotT / 4) * (0.9 + 0.1 * Math.random())
      ctx.fillStyle = '#1a1614'; ctx.fillRect(sx, sy, sw, sh)
      ctx.save()
      ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip()
      const z = 1.02 + shotT * 0.00035
      ctx.globalAlpha = 0.36 * lum
      ctx.drawImage(S.c, cx - (sw * z) / 2 + Math.sin(shotT * 0.004) * sw * 0.01, cy - (sh * z) / 2, sw * z, sh * z)
      // un retardataire traverse le faisceau : son ombre passe sur l'écran
      if (!late && --nextLate <= 0) late = { x: sx - sw * 0.1, v: sw / rnd(150, 210) }
      if (late) {
        late.x += late.v
        const bob = Math.abs(Math.sin(late.x * 0.05)) * sh * 0.015, s = sh * 0.3
        ctx.globalAlpha = 0.55; ctx.fillStyle = '#050304'
        ctx.beginPath(); ctx.ellipse(late.x, sy + sh + s * 0.2 - bob, s * 0.95, s * 0.6, 0, Math.PI, 0); ctx.fill()
        ctx.beginPath(); ctx.ellipse(late.x + s * 0.05, sy + sh - s * 0.62 - bob, s * 0.3, s * 0.36, 0, 0, TAU); ctx.fill()
        if (late.x > sx + sw * 1.1) { late = null; nextLate = rnd(700, 1200) }
      }
      // repère de fin de bobine (rond en haut à droite de l'image)
      if (--nextCue <= 0) { cue = 70; nextCue = rnd(900, 1500) }
      if (cue > 0) {
        cue--
        if (cue > 62 || (cue < 8 && cue > 0)) {
          ctx.globalAlpha = 0.5; ctx.fillStyle = '#f4eee0'
          ctx.beginPath(); ctx.arc(sx + sw * 0.93, sy + sh * 0.13, sh * 0.045, 0, TAU); ctx.fill()
        }
      }
      ctx.restore()
      // la lumière de l'écran déborde dans la salle
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.13 * lum
      dot(ctx, glow(S.tint), cx, cy, sw * 0.85)
      ctx.globalAlpha = 0.07 * lum
      dot(ctx, glow(S.tint), cx, h * 0.92, sw * 0.9)
      // ── le faisceau, sa fumée, sa poussière ──
      ctx.globalAlpha = (0.62 + 0.06 * Math.sin(t * 0.9) + 0.05 * Math.random()) * (0.5 + 0.5 * lum)
      blit(ctx, beam)
      ctx.save(); ctx.clip(beamPath)
      for (const s of smokes) {
        s.u += s.v; if (s.u > 1.05) s.u = 0.12
        const yy = oy + (cy - oy) * s.u, half = (sw / 2) * s.u
        ctx.globalAlpha = 0.05 + 0.02 * Math.sin(t * 0.01 + s.p)
        dot(ctx, white, ox + (cx - ox) * s.u + s.off * half + Math.sin(t * 0.006 + s.p) * 20, yy, s.r)
      }
      ctx.restore()
      for (const d of motes) {
        d.x += d.vx + Math.sin(t * 0.02 + d.p) * 0.08; d.y += d.vy + Math.cos(t * 0.015 + d.p) * 0.05
        if (d.y > sy + sh) d.y = oy + 4; if (d.y < oy) d.y = sy + sh
        if (d.x < 0) d.x = w; if (d.x > w) d.x = 0
        const k = inBeam(d.x, d.y)
        if (k <= 0) continue
        ctx.globalAlpha = k * (0.4 + 0.4 * Math.sin(t * 0.06 + d.p)) * (0.6 + 0.4 * lum)
        dot(ctx, white, d.x, d.y, d.r * 3)
      }
      // ── appliques, rampe, veilleuse ──
      for (const [x, y] of sconces) {
        ctx.globalAlpha = 0.32 + 0.03 * Math.sin(t * 0.05 + x)
        dot(ctx, warm, x, y, 46)
        ctx.globalAlpha = 0.8; dot(ctx, warm, x, y, 7)
      }
      for (const [x, y] of foot) { ctx.globalAlpha = 0.28; dot(ctx, warm, x, y, 16) }
      ctx.globalAlpha = 0.35; dot(ctx, green, exitP[0], exitP[1], 22)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      // ── rideaux qui respirent, lambrequin ──
      drawCurtain(curL, 0, 1)
      drawCurtain(curR, w - cw, -1)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.1 + 0.05 * lum // reflet de l'écran sur le velours
      dot(ctx, glow(S.tint), cw * 0.7, cy, cw * 0.9)
      dot(ctx, glow(S.tint), w - cw * 0.7, cy, cw * 0.9)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      ctx.drawImage(val, 0, 0, val.cw, val.ch)
      // ── la salle, éclairée par l'écran ──
      blit(ctx, seats)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.25 + 0.55 * lum
      blit(ctx, rim)
      // l'ouvreuse descend l'allée, lampe de poche baissée
      if (!usher && --nextUsher <= 0) usher = { u: 0 }
      if (usher) {
        usher.u += 0.004
        const ux = w * 0.5 + Math.sin(usher.u * 9) * 3, uy = h * (0.74 + usher.u * 0.3)
        ctx.globalAlpha = Math.sin(usher.u * Math.PI) * 0.7
        dot(ctx, torch, ux, uy, 5)
        ctx.globalAlpha = Math.sin(usher.u * Math.PI) * 0.25
        dot(ctx, torch, ux + 6, uy + h * 0.03, 26)
        if (usher.u >= 1) { usher = null; nextUsher = rnd(900, 1500) }
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
    destroy() { free(room, seats, rim, beam, curL, curR, val) },
  }
}

// ═════════════ Synthwave : soleil néon rayé, montagnes filaires, grille infinie ═════════════
function ridge(w, base, n, hMin, hMax, valley) {
  const pts = [[-10, base]]
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * (w + 20) - 10
    const v = valley ? Math.max(0.12, Math.min(1, Math.abs(x - valley) / (w * 0.22))) : 1
    pts.push([x + rnd(-w / n / 3, w / n / 3), base - rnd(hMin, hMax) * v * (i % 2 ? 1 : 0.55)])
  }
  pts.push([w + 10, base])
  return pts
}

function drawPalm(ctx, x, base, H, t, flip, ph) {
  const top = base - H, lean = H * 0.12 * flip
  // tronc annelé
  ctx.strokeStyle = '#0d0118'; ctx.lineCap = 'round'
  const N = 14
  for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N
    const p = (u) => [x + lean * u * u, base - H * u]
    const [x0, y0] = p(u0), [x1, y1] = p(u1)
    ctx.lineWidth = H * (0.045 - u0 * 0.02)
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke()
  }
  const cx = x + lean, cy = top
  ctx.fillStyle = '#0d0118'
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + ((i / 9) - 0.5) * Math.PI * 1.9 + Math.sin(t * 0.03 + i + ph) * 0.05
    const L = H * (0.34 + (i % 3) * 0.05)
    const tx = cx + Math.cos(a) * L, ty = cy + Math.sin(a) * L * 0.55 + L * 0.42
    const mx = cx + Math.cos(a) * L * 0.55, my = cy + Math.sin(a) * L * 0.55 - L * 0.12
    const nx = -Math.sin(a) * L * 0.09, ny = Math.cos(a) * L * 0.09
    ctx.beginPath(); ctx.moveTo(cx, cy)
    ctx.quadraticCurveTo(mx + nx, my + ny, tx, ty)
    ctx.quadraticCurveTo(mx - nx * 0.4, my - ny * 0.4 + L * 0.06, cx, cy + 2)
    ctx.fill()
  }
  ctx.beginPath(); ctx.arc(cx, cy + 2, H * 0.025, 0, TAU); ctx.fill()
}

function synthSetup(ctx, w, h) {
  const land = w > h
  const hz = h * (land ? 0.52 : 0.56)
  const R = Math.min(w, h) * (land ? 0.25 : 0.33)
  const sunX = w * (land ? 0.67 : 0.6), sunY = hz - R * 0.42
  const vx = w * (land ? 0.47 : 0.5)
  const grain = grainLayer(0.07)

  // ciel, étoiles, ville lointaine (statique)
  const [sky, g] = layer(w, h)
  const sg = g.createLinearGradient(0, 0, 0, hz)
  sg.addColorStop(0, '#07011a'); sg.addColorStop(0.45, '#1c0640'); sg.addColorStop(0.8, '#4a0c62'); sg.addColorStop(1, '#a01a7a')
  g.fillStyle = sg; g.fillRect(0, 0, w, hz + 1)
  for (let i = 0; i < 260; i++) {
    const y = Math.pow(Math.random(), 1.4) * hz * 0.85
    g.globalAlpha = rnd(0.2, 0.9) * (1 - y / hz)
    g.fillStyle = Math.random() < 0.2 ? '#9ef4ff' : '#ffe6ff'
    g.fillRect(rnd(w), y, rnd(0.6, 1.6), rnd(0.6, 1.6))
  }
  g.globalAlpha = 1
  // bandes de brume horizontales (rose et violet)
  for (let i = 0; i < 6; i++) {
    g.fillStyle = `rgba(255,80,200,${rnd(0.03, 0.07)})`
    g.fillRect(0, hz * rnd(0.45, 0.95), w, rnd(2, 8))
  }
  // ville néon lointaine sur l'horizon, à gauche
  for (let x = w * 0.02; x < w * 0.38;) {
    const bw = rnd(8, 20), bh = rnd(0.02, 0.09) * h * (1 - Math.abs(x - w * 0.2) / (w * 0.3))
    g.fillStyle = '#13032a'; g.fillRect(x, hz - bh, bw, bh)
    g.fillStyle = Math.random() < 0.5 ? 'rgba(0,240,255,0.55)' : 'rgba(255,60,200,0.55)'
    g.fillRect(x, hz - bh, bw, 1)
    for (let yy = hz - bh + 4; yy < hz - 2; yy += 4) if (Math.random() < 0.35) g.fillRect(x + rnd(bw - 2), yy, 1.5, 1)
    x += bw + rnd(0, 4)
  }
  // le sol : dégradé sombre et lignes de fuite (statiques)
  const fg = g.createLinearGradient(0, hz, 0, h)
  fg.addColorStop(0, '#2a0646'); fg.addColorStop(0.25, '#12032a'); fg.addColorStop(1, '#05010e')
  g.fillStyle = fg; g.fillRect(0, hz, w, h - hz)
  g.globalCompositeOperation = 'lighter'
  for (let i = -26; i <= 26; i++) {
    const xb = vx + i * w * 0.09
    for (const [lw, a] of [[4, 0.05], [1.2, 0.3]]) {
      g.strokeStyle = `rgba(255,60,210,${a})`; g.lineWidth = lw
      g.beginPath(); g.moveTo(vx + i * w * 0.006, hz); g.lineTo(xb + (xb - vx) * 0.6, h * 1.2); g.stroke()
    }
  }
  g.globalCompositeOperation = 'source-over'

  // montagnes filaires (statiques) : arêtes néon + triangulation
  const [mnt, mg] = layer(w, hz + 2)
  const drawRidge = (pts, fill, edge, mesh) => {
    mg.fillStyle = fill
    mg.beginPath(); pts.forEach(([x, y], i) => (i ? mg.lineTo(x, y) : mg.moveTo(x, y))); mg.closePath(); mg.fill()
    mg.strokeStyle = mesh; mg.lineWidth = 0.8
    mg.beginPath()
    for (let i = 1; i < pts.length - 1; i++) {
      const [x, y] = pts[i]
      mg.moveTo(x, y); mg.lineTo(x + rnd(-20, 20), hz)
      if (pts[i + 1]) { const [x2, y2] = pts[i + 1]; mg.moveTo((x + x2) / 2, (y + y2) / 2 + (hz - y) * 0.3); mg.lineTo(x, y) }
      mg.moveTo(x, y + (hz - y) * 0.5); mg.lineTo(pts[i + 1][0], pts[i + 1][1] + (hz - pts[i + 1][1]) * 0.5)
    }
    mg.stroke()
    mg.save()
    mg.shadowColor = edge; mg.shadowBlur = 10
    mg.strokeStyle = edge; mg.lineWidth = 1.6
    mg.beginPath(); pts.slice(1, -1).forEach(([x, y], i) => (i ? mg.lineTo(x, y) : mg.moveTo(x, y))); mg.stroke()
    mg.restore()
  }
  drawRidge(ridge(w, hz, land ? 16 : 9, h * 0.06, h * 0.2, vx), '#1a0336', 'rgba(255,90,220,0.9)', 'rgba(255,90,220,0.16)')
  drawRidge(ridge(w, hz, land ? 11 : 6, h * 0.03, h * 0.11, vx), '#0c0220', 'rgba(0,230,255,0.9)', 'rgba(0,230,255,0.14)')
  // ligne d'horizon incandescente
  mg.fillStyle = 'rgba(255,120,220,0.9)'; mg.fillRect(0, hz - 1, w, 2)

  // soleil : disque dégradé + bandes découpées à chaque image dans un petit canvas
  const [disk, dg] = layer(R * 2, R * 2)
  const sgr = dg.createLinearGradient(0, 0, 0, R * 2)
  sgr.addColorStop(0, '#fff27a'); sgr.addColorStop(0.35, '#ffb347'); sgr.addColorStop(0.62, '#ff5a7a'); sgr.addColorStop(1, '#c5129a')
  dg.fillStyle = sgr; dg.beginPath(); dg.arc(R, R, R, 0, TAU); dg.fill()
  const [sun, sc] = layer(R * 2, R * 2)
  const sunGlow = glow('255,80,170'), hot = glow('255,200,120'), cyan = glow('0,230,255'), white = glow('255,240,255'), red = glow('255,30,60')

  const stars = Array.from({ length: 40 }, () => ({ x: rnd(w), y: rnd(hz * 0.6), p: rnd(TAU), s: rnd(1.5, 3.5) }))
  let t = 0, shoot = null, nextShoot = 120, glitch = 0, nextGlitch = 400, car = null, nextCar = 60
  return {
    draw(ctx, w, h) {
      t++
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      blit(ctx, sky)
      ctx.globalCompositeOperation = 'lighter'
      for (const s of stars) { ctx.globalAlpha = Math.max(0, Math.sin(t * 0.04 + s.p)) * 0.7; dot(ctx, white, s.x, s.y, s.s) }
      // halo du soleil
      ctx.globalAlpha = 0.5 + 0.06 * Math.sin(t * 0.02)
      dot(ctx, sunGlow, sunX, sunY, R * 2.6)
      ctx.globalAlpha = 0.25
      dot(ctx, hot, sunX, sunY - R * 0.3, R * 1.4)
      ctx.globalCompositeOperation = 'source-over'
      // soleil rayé : les fentes descendent lentement et s'épaississent
      sc.globalCompositeOperation = 'source-over'
      sc.clearRect(0, 0, R * 2, R * 2)
      sc.drawImage(disk, 0, 0, R * 2, R * 2)
      sc.globalCompositeOperation = 'destination-out'
      const gap = R * 0.16, ph = (t * 0.35) % gap
      for (let y = R * 0.85 + ph; y < R * 2; y += gap) {
        const u = (y - R * 0.85) / (R * 1.15)
        sc.fillRect(0, y, R * 2, 1 + u * gap * 0.55)
      }
      ctx.globalAlpha = 0.74
      ctx.drawImage(sun, sunX - R, sunY - R, R * 2, R * 2)
      ctx.globalAlpha = 1
      // étoile filante
      if (!shoot && --nextShoot <= 0) shoot = { x: rnd(w * 0.45, w * 0.95), y: rnd(h * 0.04, hz * 0.4), l: 1, vx: rnd(-14, -8), vy: rnd(3, 6) }
      if (shoot) {
        shoot.x += shoot.vx; shoot.y += shoot.vy; shoot.l -= 0.03
        ctx.globalCompositeOperation = 'lighter'
        const g2 = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 9, shoot.y - shoot.vy * 9)
        g2.addColorStop(0, `rgba(200,250,255,${shoot.l})`); g2.addColorStop(1, 'rgba(255,80,220,0)')
        ctx.strokeStyle = g2; ctx.lineWidth = 2
        ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x - shoot.vx * 9, shoot.y - shoot.vy * 9); ctx.stroke()
        ctx.globalAlpha = shoot.l; dot(ctx, cyan, shoot.x, shoot.y, 6); ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
        if (shoot.l <= 0) { shoot = null; nextShoot = rnd(200, 420) }
      }
      blit(ctx, mnt)
      // la grille qui défile vers nous
      ctx.globalCompositeOperation = 'lighter'
      const sp = (t * 0.03) % 1
      for (let k = 0; k < 26; k++) {
        const z = 26 - k - sp
        if (z < 0.6) continue
        const y = hz + ((h - hz) * 0.9) / z
        if (y > h) continue
        const a = Math.min(1, 1.4 / Math.sqrt(z))
        ctx.fillStyle = `rgba(255,60,210,${0.06 * a})`; ctx.fillRect(0, y - 2, w, 4)
        ctx.fillStyle = `rgba(255,120,230,${0.4 * a})`; ctx.fillRect(0, y - 0.5, w, 1 + 1.2 / z)
      }
      // reflet du soleil sur le sol
      for (let k = 0; k < 18; k++) {
        const yy = hz + 3 + k * k * 0.9, ww = R * (1.2 - k * 0.05) * (0.6 + 0.4 * Math.sin(t * 0.07 + k * 1.3))
        ctx.globalAlpha = 0.22 * (1 - k / 18)
        ctx.fillStyle = k % 2 ? '#ff4aa8' : '#ffb347'
        ctx.fillRect(sunX - ww / 2 + Math.sin(t * 0.05 + k) * 4, yy, ww, 1.5)
      }
      ctx.globalAlpha = 0.35
      dot(ctx, sunGlow, sunX, hz, R * 1.1)
      // une voiture file vers l'horizon : feux arrière et traînées
      if (!car && --nextCar <= 0) car = { z: 1.2 }
      if (car) {
        car.z *= 1.012
        const y = hz + ((h - hz) * 0.9) / car.z, sp2 = (w * 0.05) / car.z
        const cxp = vx + (w * 0.1) / car.z
        const a = Math.min(1, 6 / car.z) * 0.9
        ctx.globalAlpha = a
        dot(ctx, red, cxp - sp2, y, 3 + 14 / car.z); dot(ctx, red, cxp + sp2, y, 3 + 14 / car.z)
        ctx.globalAlpha = a * 0.3
        ctx.fillStyle = '#ff2a5a'; ctx.fillRect(cxp - sp2 * 1.2, y, sp2 * 2.4, (h - y) * 0.15)
        if (car.z > 30) { car = null; nextCar = rnd(220, 420) }
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      // palmiers en silhouette sur les bords
      drawPalm(ctx, w * (land ? 0.955 : 0.93), h * 1.02, h * (land ? 0.62 : 0.5), t, -1, 0)
      drawPalm(ctx, w * (land ? 0.885 : 0.8), h * 1.02, h * (land ? 0.46 : 0.36), t, -1, 2)
      drawPalm(ctx, w * 0.03, h * 1.02, h * (land ? 0.4 : 0.3), t, 1, 4)
      // bande de « tracking » VHS, de temps en temps
      if (--nextGlitch <= 0) { glitch = 40; nextGlitch = rnd(380, 700) }
      if (glitch > 0) {
        glitch--
        const gy = h * (1 - glitch / 40)
        ctx.globalCompositeOperation = 'lighter'
        ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, gy, w, 10)
        ctx.fillStyle = 'rgba(0,230,255,0.16)'
        for (let i = 0; i < 10; i++) ctx.fillRect(rnd(w), gy + rnd(10), rnd(20, 90), 1)
        ctx.fillStyle = 'rgba(255,60,200,0.14)'; ctx.fillRect(0, gy + 11, w, 2)
        ctx.globalCompositeOperation = 'source-over'
      }
      grain(ctx, w, h)
    },
    destroy() { free(sky, mnt, disk, sun) },
  }
}

// ═════════════ Streaming : mur d'écrans en perspective, ruban de lumière rouge ═════════════
// Vignettes « affiches » procédurales (sans texte)
function posterTile(W, H, kind) {
  const [c, g] = layer(W, H)
  const hues = [[0, 70], [210, 60], [30, 80], [270, 45], [160, 40], [350, 75], [195, 70], [20, 60]]
  const [hu, sa] = hues[kind % hues.length]
  const bg = g.createLinearGradient(0, 0, W * 0.4, H)
  bg.addColorStop(0, `hsl(${hu} ${sa * 0.8}% 22%)`); bg.addColorStop(1, `hsl(${(hu + 20) % 360} ${sa}% 6%)`)
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  g.fillStyle = 'rgba(0,0,0,0.85)'
  switch (kind % 8) {
    case 0: // silhouette devant un grand disque
      g.fillStyle = `hsl(${hu} 90% 70%)`; g.beginPath(); g.arc(W * 0.5, H * 0.42, W * 0.32, 0, TAU); g.fill()
      g.fillStyle = '#050304'; g.fillRect(W * 0.45, H * 0.38, W * 0.1, H * 0.4); g.beginPath(); g.arc(W * 0.5, H * 0.35, W * 0.07, 0, TAU); g.fill(); break
    case 1: // ville
      for (let x = 0; x < W;) { const bw = rnd(W * 0.08, W * 0.18), bh = rnd(0.2, 0.6) * H; g.fillRect(x, H - bh, bw, bh); x += bw + 1 }
      g.fillStyle = 'rgba(255,220,150,0.7)'; for (let i = 0; i < 30; i++) g.fillRect(rnd(W), rnd(H * 0.5, H), 1.5, 1.5); break
    case 2: // visage de profil
      g.beginPath(); g.ellipse(W * 0.55, H * 0.45, W * 0.3, H * 0.3, 0, 0, TAU); g.fill(); g.fillRect(W * 0.35, H * 0.6, W * 0.4, H * 0.4)
      g.fillStyle = `hsla(${hu},90%,70%,0.6)`; g.fillRect(W * 0.25, H * 0.2, W * 0.04, H * 0.5); break
    case 3: // montagnes et lune
      g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(W * 0.7, H * 0.25, W * 0.1, 0, TAU); g.fill()
      g.fillStyle = 'rgba(0,0,0,0.85)'; g.beginPath(); g.moveTo(0, H); g.lineTo(W * 0.3, H * 0.45); g.lineTo(W * 0.55, H * 0.7); g.lineTo(W * 0.8, H * 0.4); g.lineTo(W, H * 0.6); g.lineTo(W, H); g.fill(); break
    case 4: { // explosion
      const b = g.createRadialGradient(W * 0.5, H * 0.55, 0, W * 0.5, H * 0.55, W * 0.6)
      b.addColorStop(0, '#fff0b0'); b.addColorStop(0.3, '#ff8a20'); b.addColorStop(1, 'rgba(120,20,0,0)')
      g.fillStyle = b; g.fillRect(0, 0, W, H)
      g.fillStyle = '#050202'; g.fillRect(W * 0.42, H * 0.6, W * 0.16, H * 0.4); break
    }
    case 5: // planète
      g.fillStyle = `hsl(${hu} 70% 55%)`; g.beginPath(); g.arc(W * 0.5, H * 0.75, W * 0.5, 0, TAU); g.fill()
      g.fillStyle = '#fff'; for (let i = 0; i < 20; i++) g.fillRect(rnd(W), rnd(H * 0.4), 1, 1); break
    case 6: // forêt
      for (let i = 0; i < 9; i++) { const x = rnd(W), hh = rnd(0.4, 0.8) * H; g.beginPath(); g.moveTo(x, H - hh); g.lineTo(x - W * 0.1, H); g.lineTo(x + W * 0.1, H); g.fill() }
      break
    default: // phares dans la nuit
      g.fillStyle = 'rgba(255,240,200,0.9)'; g.beginPath(); g.arc(W * 0.35, H * 0.7, 3, 0, TAU); g.arc(W * 0.65, H * 0.7, 3, 0, TAU); g.fill()
  }
  // bas assombri, barre de progression rouge sur certaines
  const sh = g.createLinearGradient(0, H * 0.6, 0, H)
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.7)')
  g.fillStyle = sh; g.fillRect(0, 0, W, H)
  if (Math.random() < 0.5) { g.fillStyle = 'rgba(80,80,80,0.9)'; g.fillRect(0, H - 3, W, 3); g.fillStyle = '#e50914'; g.fillRect(0, H - 3, W * rnd(0.15, 0.9), 3) }
  g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 1; g.strokeRect(0.5, 0.5, W - 1, H - 1)
  return c
}

function streamSetup(ctx, w, h) {
  const land = w > h
  const vpX = w * (land ? 0.16 : 0.06), vpY = h * (land ? 0.34 : 0.4)
  const nearX = w * 1.02
  const rows = land ? [[0.06, 0.2], [0.29, 0.43], [0.52, 0.66], [0.75, 0.89]] : [[0.16, 0.26], [0.29, 0.39], [0.42, 0.52], [0.55, 0.65], [0.68, 0.78]]
  const ZK = 0.42 // profondeur par unité de mur
  const tileL = land ? 0.32 : 0.4, gapL = 0.05, span = 11
  const arts = Array.from({ length: 16 }, (_, i) => posterTile(90, 128, i))
  const tiles = []
  rows.forEach((r, ri) => {
    for (let s = 0; s < span; s += tileL + gapL) tiles.push({ ri, s, art: arts[(Math.random() * arts.length) | 0] })
  })
  const speeds = rows.map((_, i) => 0.006 + (i % 2) * 0.003)
  const proj = (s, yn) => { const z = 1 + s * ZK; return [vpX + (nearX - vpX) / z, vpY + (yn - vpY) / z, z] }
  const grain = grainLayer(0.08)
  const red = glow('229,9,20'), redSoft = glow('255,40,50'), white = glow('255,235,235'), blue = glow('90,130,255')
  const bokeh = Array.from({ length: 50 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(3, 14), v: rnd(0.1, 0.4), p: rnd(TAU), c: Math.random() < 0.8 ? red : white }))

  // premier plan : canapé et spectateurs en contre-jour (statique), liseré rouge
  const [front, fg] = layer(w, h)
  const sy = h * (land ? 0.84 : 0.86), sw = w * (land ? 0.5 : 0.9), sxL = w * (land ? 0.02 : 0.05)
  fg.fillStyle = '#030102'
  fg.beginPath(); fg.moveTo(sxL, h); fg.lineTo(sxL, sy + h * 0.02); fg.quadraticCurveTo(sxL, sy - h * 0.03, sxL + w * 0.04, sy - h * 0.03)
  fg.lineTo(sxL + sw - w * 0.04, sy - h * 0.03); fg.quadraticCurveTo(sxL + sw, sy - h * 0.03, sxL + sw, sy + h * 0.02); fg.lineTo(sxL + sw, h); fg.fill()
  const heads = [[0.36, 1], [0.62, 0.92]]
  for (const [u, k] of heads) {
    const hx = sxL + sw * u, r = h * 0.035 * k * (land ? 1 : 0.8), hy = sy - h * 0.06
    fg.beginPath(); fg.ellipse(hx, hy + r * 2.2, r * 2.1, r * 1.3, 0, Math.PI, 0); fg.fill()
    fg.beginPath(); fg.ellipse(hx, hy, r * 0.85, r, 0, 0, TAU); fg.fill()
  }
  fg.strokeStyle = 'rgba(255,60,60,0.5)'; fg.lineWidth = 1.4
  for (const [u, k] of heads) {
    const hx = sxL + sw * u, r = h * 0.035 * k * (land ? 1 : 0.8), hy = sy - h * 0.06
    fg.beginPath(); fg.ellipse(hx, hy, r * 0.85, r, 0, -Math.PI * 0.5, Math.PI * 0.2); fg.stroke()
  }
  fg.beginPath(); fg.moveTo(sxL + w * 0.04, sy - h * 0.03 + 0.5); fg.lineTo(sxL + sw - w * 0.04, sy - h * 0.03 + 0.5); fg.stroke()

  let t = 0, sel = null, nextSel = 150, ribbon = null, nextRibbon = 260, spin = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // lueur rouge qui respire au fond
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.22 + 0.06 * Math.sin(t * 0.015)
      dot(ctx, red, vpX + w * 0.2, vpY, Math.max(w, h) * 0.5)
      ctx.globalAlpha = 0.1
      dot(ctx, blue, w * 0.85, h * 0.1, w * 0.3)
      ctx.globalCompositeOperation = 'source-over'
      // le mur d'écrans (du plus lointain au plus proche)
      tiles.sort((a, b) => b.s - a.s)
      for (const T of tiles) {
        T.s -= speeds[T.ri]
        if (T.s < -tileL) { T.s += span; T.art = arts[(Math.random() * arts.length) | 0] }
        const [y0n, y1n] = rows[T.ri].map((v) => v * h)
        const s0 = Math.max(T.s, -0.4), s1 = T.s + tileL
        const [xa, , za] = proj(s0, y0n), [xb, , zb] = proj(s1, y0n)
        if (xa < -10 && xb < -10) continue
        const pxw = Math.abs(xa - xb)
        const n = pxw > 60 ? 6 : pxw > 25 ? 3 : 1
        const fog = Math.min(1, 1.6 / ((za + zb) / 2))
        ctx.globalAlpha = (0.12 + 0.42 * fog) * (xa > w * 0.8 ? 0.75 : 1)
        const A = T.art, sW = A.width
        for (let i = 0; i < n; i++) {
          const u0 = i / n, u1 = (i + 1) / n
          const su0 = T.s + tileL * u0, su1 = T.s + tileL * u1
          if (su1 < s0) continue
          const [x0, ya0] = proj(Math.max(su0, s0), y0n), [x1, ya1] = proj(su1, y0n)
          const [, yb0] = proj(Math.max(su0, s0), y1n), [, yb1] = proj(su1, y1n)
          const top = Math.min(ya0, ya1), bot = Math.max(yb0, yb1)
          // l'image est inversée : s croissant = vers le fond, donc vers la gauche
          ctx.drawImage(A, sW * (1 - u1), 0, sW * (u1 - u0), A.height, x1, top, x0 - x1 + 0.6, bot - top)
        }
      }
      ctx.globalAlpha = 1
      // une vignette se fait « choisir » : cadre rouge, halo, chargement, lecture
      if (!sel && --nextSel <= 0) {
        const cand = tiles.filter((T) => T.s > 0.6 && T.s < 2.2 && T.ri === (land ? 1 : 2))
        if (cand.length) sel = { T: cand[(Math.random() * cand.length) | 0], l: 0 }
        else nextSel = 30
      }
      if (sel) {
        sel.l++
        const T = sel.T, [y0n, y1n] = rows[T.ri].map((v) => v * h)
        const [x0, ya] = proj(T.s, y0n), [x1, yb] = proj(T.s + tileL, y0n)
        const [, yc] = proj(T.s, y1n), [, yd] = proj(T.s + tileL, y1n)
        const a = Math.min(1, sel.l / 10) * Math.min(1, (130 - sel.l) / 15)
        ctx.strokeStyle = `rgba(229,9,20,${a})`; ctx.lineWidth = 3
        ctx.beginPath(); ctx.moveTo(x0, ya); ctx.lineTo(x1, yb); ctx.lineTo(x1, yd); ctx.lineTo(x0, yc); ctx.closePath(); ctx.stroke()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = a * 0.5
        dot(ctx, red, (x0 + x1) / 2, (ya + yc) / 2, (x0 - x1) * 1.4)
        // anneau de chargement
        if (sel.l > 30 && sel.l < 90) {
          spin += 0.25
          ctx.globalAlpha = a
          ctx.strokeStyle = '#e50914'; ctx.lineWidth = 2.5
          ctx.beginPath(); ctx.arc((x0 + x1) / 2, (ya + yc) / 2, (x0 - x1) * 0.14, spin, spin + Math.PI * 1.4); ctx.stroke()
        }
        if (sel.l > 90 && sel.l < 110) { ctx.globalAlpha = (110 - sel.l) / 20 * 0.5; dot(ctx, white, (x0 + x1) / 2, (ya + yc) / 2, (x0 - x1) * 1.2) }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        if (sel.l > 130) { sel = null; nextSel = rnd(160, 300) }
      }
      // reflets sur un sol laqué
      const fy = h * (land ? 0.92 : 0.82)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.18
      ctx.drawImage(redSoft, -w * 0.1, fy - h * 0.05, w * 1.2, h * 0.12)
      // ruban de lumière rouge qui balaie la scène
      if (!ribbon && --nextRibbon <= 0) ribbon = { l: 0 }
      if (ribbon) {
        ribbon.l++
        const p = ribbon.l / 110, a = Math.sin(Math.min(1, p) * Math.PI)
        for (let i = 0; i < 22; i++) {
          const off = (i - 11) * h * 0.006
          ctx.strokeStyle = `rgba(${200 + (i % 3) * 25},${10 + (i % 5) * 12},${30 + (i % 4) * 15},${0.12 * a})`
          ctx.lineWidth = 1 + (i % 4)
          ctx.beginPath()
          ctx.moveTo(-w * 0.1, h * 0.95 + off)
          ctx.bezierCurveTo(w * (0.2 + p * 0.3), h * 0.3 + off * 2, w * (0.5 + p * 0.2), h * (0.9 - p * 0.3) + off, w * 1.1, h * 0.05 + off * 3)
          ctx.stroke()
        }
        if (ribbon.l > 110) { ribbon = null; nextRibbon = rnd(330, 560) }
      }
      for (const b of bokeh) {
        b.y -= b.v; b.x += Math.sin(t * 0.01 + b.p) * 0.2
        if (b.y < -20) { b.y = h + 20; b.x = rnd(w) }
        ctx.globalAlpha = 0.12 + 0.1 * Math.sin(t * 0.03 + b.p)
        dot(ctx, b.c, b.x, b.y, b.r)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      blit(ctx, front)
      grain(ctx, w, h)
    },
    destroy() { free(front, ...arts) },
  }
}

// ═════════════ Alien : la soute aux œufs du vaisseau abandonné, nappe de brume bleue ═════════════
// Œuf : ovoïde cuir, croix des quatre lèvres au sommet, liseré de lumière froide
function eggSprite(S) {
  const W = S, H = S * 1.25
  const [c, g] = layer(W, H)
  const cx = W / 2
  const body = new Path2D()
  body.moveTo(cx, H * 0.06)
  body.bezierCurveTo(cx + W * 0.42, H * 0.06, cx + W * 0.5, H * 0.6, cx + W * 0.3, H * 0.92)
  body.quadraticCurveTo(cx, H * 1.0, cx - W * 0.3, H * 0.92)
  body.bezierCurveTo(cx - W * 0.5, H * 0.6, cx - W * 0.42, H * 0.06, cx, H * 0.06)
  const gr = g.createRadialGradient(cx - W * 0.15, H * 0.3, W * 0.05, cx, H * 0.55, W * 0.6)
  gr.addColorStop(0, '#3e4234'); gr.addColorStop(0.45, '#1c1f17'); gr.addColorStop(1, '#050604')
  g.fillStyle = gr; g.fill(body)
  g.save(); g.clip(body)
  g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 1
  for (let i = 0; i < 14; i++) { // veines
    let x = rnd(W), y = H * rnd(0.2, 0.9)
    g.beginPath(); g.moveTo(x, y)
    for (let k = 0; k < 4; k++) { x += rnd(-8, 8); y += rnd(-10, 4); g.lineTo(x, y) }
    g.stroke()
  }
  g.strokeStyle = 'rgba(130,230,220,0.5)'; g.lineWidth = 2.5
  g.beginPath(); g.ellipse(cx + W * 0.04, H * 0.5, W * 0.38, H * 0.44, 0, -Math.PI * 0.45, Math.PI * 0.1); g.stroke()
  g.restore()
  // la croix des lèvres
  g.strokeStyle = 'rgba(0,0,0,0.8)'; g.lineWidth = 2.2
  g.beginPath(); g.moveTo(cx - W * 0.2, H * 0.16); g.quadraticCurveTo(cx, H * 0.2, cx + W * 0.2, H * 0.16); g.moveTo(cx, H * 0.07); g.quadraticCurveTo(cx + 2, H * 0.16, cx, H * 0.3); g.stroke()
  g.strokeStyle = 'rgba(170,240,225,0.3)'; g.lineWidth = 1
  g.beginPath(); g.moveTo(cx - W * 0.2, H * 0.155); g.quadraticCurveTo(cx, H * 0.19, cx + W * 0.2, H * 0.155); g.stroke()
  return c
}

// Tête de xénomorphe de profil (vers la gauche), contour sur 100×100
const XENO = [[100, 16], [86, 14], [70, 15], [54, 19], [38, 26], [24, 34], [12, 42], [4, 49], [3, 53], [10, 55], [20, 56], [27, 60], [34, 59], [40, 56], [46, 58], [50, 66], [52, 80], [54, 100], [66, 100], [66, 82], [68, 66], [74, 56], [84, 44], [94, 32], [100, 24]]

function alienSetup(ctx, w, h) {
  const land = w > h
  const vx = w * (land ? 0.6 : 0.56), vy = h * (land ? 0.36 : 0.42)
  const RX = w * (land ? 0.62 : 0.9), RY = h * (land ? 0.75 : 0.62)
  const floorH = h * 0.62
  const grain = grainLayer(0.09)
  // ── le couloir biomécanique (statique) ──
  const [hall, g] = layer(w, h)
  g.fillStyle = '#020605'; g.fillRect(0, 0, w, h)
  const deep = g.createRadialGradient(vx, vy, 0, vx, vy, Math.max(w, h) * 0.6)
  deep.addColorStop(0, 'rgba(60,140,150,0.35)'); deep.addColorStop(0.3, 'rgba(20,60,64,0.25)'); deep.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = deep; g.fillRect(0, 0, w, h)
  for (let i = 26; i >= 0; i--) { // côtes du couloir, du fond vers nous
    const z = 1 + i * 0.42
    const rx = RX / z, ry = RY / z, fog = 1 - i / 27
    const lw = Math.max(1.5, (w * 0.05) / z)
    g.lineWidth = lw
    g.strokeStyle = `rgb(${(8 + 22 * fog) | 0},${(20 + 40 * fog) | 0},${(22 + 40 * fog) | 0})`
    g.beginPath(); g.ellipse(vx, vy + ry * 0.12, rx, ry, 0, Math.PI * 0.92, Math.PI * 2.08); g.stroke()
    g.lineWidth = Math.max(0.8, lw * 0.18)
    g.strokeStyle = `rgba(140,220,210,${0.05 + 0.22 * fog})`
    g.beginPath(); g.ellipse(vx, vy + ry * 0.12, rx - lw * 0.35, ry - lw * 0.35, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke()
    // vertèbres et tuyaux entre deux côtes
    if (i < 14) {
      g.strokeStyle = `rgba(10,30,30,${0.8 * fog})`; g.lineWidth = Math.max(1, lw * 0.3)
      for (let k = 0; k < 7; k++) {
        const a = Math.PI * (1.0 + k * 0.165)
        const x = vx + Math.cos(a) * rx, y = vy + ry * 0.12 + Math.sin(a) * ry
        const z2 = z + 0.42, x2 = vx + Math.cos(a) * (RX / z2), y2 = vy + (RY / z2) * 0.12 + Math.sin(a) * (RY / z2)
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + rnd(-6, 6), (y + y2) / 2 + rnd(-6, 6), x2, y2); g.stroke()
      }
    }
  }
  // le sol, plongé dans l'ombre
  const fl = g.createLinearGradient(0, vy, 0, h)
  fl.addColorStop(0, 'rgba(4,14,14,0.6)'); fl.addColorStop(1, 'rgba(1,4,4,1)')
  g.fillStyle = fl
  g.beginPath(); g.moveTo(0, h); g.lineTo(0, vy + floorH / 6); g.lineTo(vx - RX / 9, vy + floorH / 12); g.lineTo(vx + RX / 9, vy + floorH / 12); g.lineTo(w, vy + floorH / 6); g.lineTo(w, h); g.fill()
  // xénomorphe tapi contre la paroi droite (révélé par la lampe)
  const xk = h * (land ? 0.0034 : 0.0028), xX = w * (land ? 0.8 : 0.7), xY = h * (land ? 0.2 : 0.3)
  g.fillStyle = '#020403'
  g.beginPath(); XENO.forEach(([x, y], i) => (i ? g.lineTo(xX + x * xk, xY + y * xk) : g.moveTo(xX + x * xk, xY + y * xk))); g.closePath(); g.fill()
  g.strokeStyle = 'rgba(120,200,190,0.16)'; g.lineWidth = 1 // côtes du cou, liseré permanent du crâne
  for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(xX + (50 + k * 1.2) * xk, xY + (64 + k * 6) * xk); g.lineTo(xX + (66 - k * 0.4) * xk, xY + (62 + k * 6) * xk); g.stroke() }
  g.strokeStyle = 'rgba(140,220,210,0.32)'; g.lineWidth = 1.2
  g.beginPath(); for (let i = 0; i <= 7; i++) { const [x, y] = XENO[i]; i ? g.lineTo(xX + x * xk, xY + y * xk + 1) : g.moveTo(xX + x * xk, xY + y * xk + 1) } g.stroke()
  // ── les œufs (statiques, sauf celui qui s'ouvre) ──
  const egg = eggSprite(90)
  const eggs = []
  for (let i = 0; i < 130; i++) {
    const z = 1.05 * Math.exp(Math.random() * Math.log(6))
    const half = (RX * 0.8) / z
    eggs.push({ x: vx + rnd(-half, half), y: vy + floorH / z, s: (h * rnd(0.095, 0.12)) / z, z })
  }
  eggs.sort((a, b) => b.z - a.z)
  const pick = eggs.filter((e) => e.z > 1.6 && e.z < 2.6 && e.x > vx - w * 0.05 && e.x < vx + w * 0.2)
  const opener = pick.length ? pick[(Math.random() * pick.length) | 0] : eggs[eggs.length - 1]
  for (const e of eggs) {
    if (e === opener) continue
    g.globalAlpha = Math.min(1, 0.35 + 1.1 / e.z)
    g.drawImage(egg, e.x - e.s * 0.4, e.y - e.s, e.s * 0.8, e.s)
  }
  g.globalAlpha = 1
  // la nappe bleue : plan horizontal juste au-dessus des œufs
  const lz0 = 5.6, lz1 = 1.0, lift = h * 0.07
  const yFar = vy + (floorH - lift) / lz0
  const plane = g.createLinearGradient(0, yFar, 0, h)
  plane.addColorStop(0, 'rgba(110,200,255,0.0)'); plane.addColorStop(0.04, 'rgba(110,200,255,0.22)'); plane.addColorStop(0.3, 'rgba(70,150,230,0.12)'); plane.addColorStop(1, 'rgba(40,110,200,0.06)')
  g.fillStyle = plane
  g.beginPath(); g.moveTo(vx - (RX * 1.1) / lz0, yFar); g.lineTo(vx + (RX * 1.1) / lz0, yFar); g.lineTo(vx + RX * 1.4, h * 1.3); g.lineTo(vx - RX * 1.4, h * 1.3); g.closePath(); g.fill()
  const cone = coneSprite(Math.max(w, h) * 1.1, 0.16, '200,240,255', 0.32)
  const mist = glow('120,210,255'), green = glow('190,255,150'), cold = glow('150,240,230'), drip = glow('200,255,240')
  const ripples = Array.from({ length: 16 }, (_, i) => ({ z: lz1 + (i / 16) * (lz0 - lz1), p: rnd(TAU) }))
  const puffs = Array.from({ length: 14 }, () => ({ x: rnd(w), z: rnd(1.2, 5), r: rnd(60, 160), v: rnd(0.08, 0.25) }))
  const drips = Array.from({ length: 7 }, () => ({ x: rnd(w * 0.45, w * 0.98), y: rnd(h * 0.4), v: 0, wait: rnd(200) }))
  let t = 0, open = 0, nextOpen = 260, openDir = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      blit(ctx, hall)
      // l'œuf qui s'ouvre : quatre lèvres qui s'écartent, lueur à l'intérieur
      if (!openDir && --nextOpen <= 0) openDir = 1
      open = clamp(open + openDir * 0.01, 0, 1)
      if (open >= 1 && openDir > 0) openDir = -0.4
      if (open <= 0 && openDir < 0) { openDir = 0; nextOpen = rnd(500, 800) }
      const E = opener, ex = E.x, ey = E.y - E.s * 0.88
      ctx.drawImage(egg, E.x - E.s * 0.4, E.y - E.s, E.s * 0.8, E.s)
      if (open > 0) {
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = open * (0.5 + 0.2 * Math.sin(t * 0.2))
        dot(ctx, green, ex, ey + E.s * 0.05, E.s * 0.5)
        ctx.globalAlpha = open * 0.15
        dot(ctx, green, ex, ey - E.s * 0.3, E.s * 1.6)
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 1
        ctx.fillStyle = '#2e2c22'
        for (let k = 0; k < 4; k++) {
          const a = -Math.PI / 2 + (k - 1.5) * 0.9 * open
          ctx.save(); ctx.translate(ex, ey + E.s * 0.08); ctx.rotate(a)
          ctx.beginPath(); ctx.moveTo(-E.s * 0.09, 0); ctx.quadraticCurveTo(-E.s * 0.1, -E.s * 0.22, 0, -E.s * 0.26 * (0.6 + open * 0.4)); ctx.quadraticCurveTo(E.s * 0.1, -E.s * 0.22, E.s * 0.09, 0); ctx.fill()
          ctx.restore()
        }
      }
      // lampe de casque qui balaie le couloir
      const la = -0.62 + Math.sin(t * 0.008) * 0.32 + Math.sin(t * 0.021) * 0.05
      const lx = w * (land ? 0.2 : 0.1), ly = h * 1.02
      ctx.globalCompositeOperation = 'lighter'
      drawCone(ctx, cone, lx, ly, la, 0.8)
      ctx.globalAlpha = 0.18; dot(ctx, cold, lx + Math.cos(la) * h * 0.4, ly + Math.sin(la) * h * 0.4, h * 0.2)
      // la lampe révèle la créature : reflet sur le dôme du crâne
      const bx = Math.cos(la), by = Math.sin(la)
      const dx = xX + 40 * xk - lx, dy = xY + 25 * xk - ly
      const along = dx * bx + dy * by, perp = Math.abs(dx * by - dy * bx)
      const lit = along > 0 ? clamp(1 - perp / (along * 0.3), 0, 1) : 0
      if (lit > 0) {
        ctx.globalAlpha = lit * 0.9
        ctx.strokeStyle = 'rgba(190,240,235,0.9)'; ctx.lineWidth = 1.6
        ctx.beginPath()
        for (let i = 1; i <= 6; i++) { const [x, y] = XENO[i]; i === 1 ? ctx.moveTo(xX + x * xk, xY + y * xk + 2) : ctx.lineTo(xX + x * xk, xY + y * xk + 2) }
        ctx.stroke()
        ctx.lineWidth = 1 // dents
        ctx.beginPath(); for (let i = 0; i < 5; i++) { const x = xX + (12 + i * 5) * xk; ctx.moveTo(x, xY + 50 * xk); ctx.lineTo(x + 1, xY + 54 * xk) } ctx.stroke()
        ctx.globalAlpha = lit * 0.35; dot(ctx, cold, xX + 45 * xk, xY + 24 * xk, 30 * xk)
      }
      // la nappe de brume bleue, ondulante
      ctx.globalAlpha = 0.5
      ctx.drawImage(mist, -w * 0.3, yFar - h * 0.03, w * 1.6, (h - yFar) * 1.6)
      for (const r of ripples) {
        r.z -= 0.006; if (r.z < lz1) r.z = lz0
        const y = vy + (floorH - lift) / r.z, half = (RX * 1.1) / r.z
        const a = Math.min(1, (lz0 - r.z) * 0.8) * (0.08 + 0.18 / r.z)
        ctx.strokeStyle = `rgba(120,210,255,${a})`; ctx.lineWidth = 1 + 1.5 / r.z
        ctx.beginPath()
        for (let k = 0; k <= 24; k++) {
          const x = vx - half + (k / 24) * half * 2
          const yy = y + Math.sin(k * 0.8 + t * 0.05 + r.p) * (4 / r.z)
          k ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy)
        }
        ctx.stroke()
      }
      for (const p of puffs) {
        p.x += p.v; if (p.x - p.r > w) p.x = -p.r
        ctx.globalAlpha = 0.06
        dot(ctx, mist, p.x, vy + (floorH - lift) / p.z, p.r / Math.sqrt(p.z))
      }
      // gouttes de bave qui tombent de la voûte
      for (const d of drips) {
        if (d.wait > 0) { d.wait--; continue }
        d.v += 0.25; d.y += d.v
        ctx.globalAlpha = 0.7; dot(ctx, drip, d.x, d.y, 2.2)
        ctx.globalAlpha = 0.25; ctx.fillStyle = 'rgb(200,255,240)'; ctx.fillRect(d.x - 0.5, d.y - d.v * 3, 1, d.v * 3)
        if (d.y > h * 0.9) { d.y = rnd(h * 0.02, h * 0.3); d.x = rnd(w * 0.45, w * 0.98); d.v = 0; d.wait = rnd(60, 260) }
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
    destroy() { free(hall, egg, cone) },
  }
}

// ═════════════ The Thing : l'Avant-poste 31 dans le blizzard, la fusée éclairante ═════════════
function drawHusky(ctx, x, y, s, ph, dir) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1)
  ctx.fillStyle = '#0a1018'; ctx.strokeStyle = '#0a1018'; ctx.lineCap = 'round'
  const b = Math.sin(ph * 2) * s * 0.04
  ctx.beginPath(); ctx.ellipse(0, -s * 0.55 + b, s * 0.5, s * 0.17, 0, 0, TAU); ctx.fill() // corps
  ctx.beginPath(); ctx.moveTo(s * 0.4, -s * 0.62 + b); ctx.lineTo(s * 0.62, -s * 0.82 + b); ctx.lineTo(s * 0.8, -s * 0.74 + b); ctx.lineTo(s * 0.66, -s * 0.6 + b); ctx.fill() // tête
  ctx.beginPath(); ctx.moveTo(s * 0.6, -s * 0.84 + b); ctx.lineTo(s * 0.62, -s * 0.96 + b); ctx.lineTo(s * 0.67, -s * 0.84 + b); ctx.fill() // oreille
  ctx.lineWidth = s * 0.08
  ctx.beginPath(); ctx.moveTo(-s * 0.48, -s * 0.6 + b); ctx.quadraticCurveTo(-s * 0.7, -s * 0.85, -s * 0.58, -s * 0.9); ctx.stroke() // queue
  ctx.lineWidth = s * 0.07
  for (const [hx, o] of [[0.32, 0], [0.22, Math.PI], [-0.3, Math.PI * 0.5], [-0.4, Math.PI * 1.5]]) {
    const a = Math.sin(ph + o) * 0.7
    ctx.beginPath(); ctx.moveTo(hx * s, -s * 0.5 + b); ctx.lineTo(hx * s + Math.sin(a) * s * 0.45, -s * 0.5 + Math.cos(a) * s * 0.48); ctx.stroke()
  }
  ctx.restore()
}

function drawChopper(ctx, x, y, s, t, dir) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1)
  ctx.fillStyle = '#060a10'
  ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.42, 0, 0, TAU); ctx.fill()
  ctx.beginPath(); ctx.moveTo(-s * 0.7, -s * 0.1); ctx.lineTo(-s * 2.4, -s * 0.12); ctx.lineTo(-s * 2.4, s * 0.02); ctx.lineTo(-s * 0.7, s * 0.2); ctx.fill()
  ctx.fillRect(-s * 2.5, -s * 0.5, s * 0.18, s * 0.6)
  ctx.fillRect(-s * 0.6, s * 0.5, s * 1.3, s * 0.06)
  ctx.globalAlpha = 0.5
  ctx.fillRect(-s * 2 * Math.abs(Math.sin(t * 0.9)), -s * 0.56, s * 4 * Math.abs(Math.sin(t * 0.9)), s * 0.05)
  ctx.globalAlpha = 1
  ctx.restore()
}

function thingSetup(ctx, w, h) {
  const land = w > h
  const hz = h * (land ? 0.4 : 0.54)
  const base = h * (land ? 0.47 : 0.6)
  const grain = grainLayer(0.08)
  const [bgc, g] = layer(w, h)
  // ciel polaire
  const sky = g.createLinearGradient(0, 0, 0, hz)
  sky.addColorStop(0, '#01040a'); sky.addColorStop(0.6, '#061428'); sky.addColorStop(1, '#14304e')
  g.fillStyle = sky; g.fillRect(0, 0, w, hz + 2)
  for (let i = 0; i < 160; i++) { g.globalAlpha = rnd(0.15, 0.7); g.fillStyle = '#dff3ff'; g.fillRect(rnd(w), rnd(hz * 0.8), 1, 1) }
  g.globalAlpha = 1
  // chaîne de montagnes lointaine, arêtes enneigées
  for (const [col, hh, edge] of [['#132a44', 0.13, 'rgba(200,230,255,0.25)'], ['#0c1e33', 0.08, 'rgba(200,230,255,0.18)']]) {
    const pts = []
    for (let x = -20; x <= w + 20; x += rnd(30, 70)) pts.push([x, hz - rnd(0.2, 1) * h * hh])
    g.fillStyle = col
    g.beginPath(); g.moveTo(-20, hz + 2); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(w + 20, hz + 2); g.fill()
    g.strokeStyle = edge; g.lineWidth = 1
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke()
  }
  // la plaine de neige
  const sn = g.createLinearGradient(0, hz, 0, h)
  sn.addColorStop(0, '#2a4566'); sn.addColorStop(0.3, '#17304c'); sn.addColorStop(1, '#081626')
  g.fillStyle = sn; g.fillRect(0, hz, w, h - hz)
  for (let i = 0; i < 26; i++) { // congères
    const y = hz + Math.pow(Math.random(), 1.6) * (h - hz), x = rnd(w)
    g.fillStyle = `rgba(190,220,255,${rnd(0.03, 0.08)})`
    g.beginPath(); g.ellipse(x, y, rnd(60, 260), rnd(3, 10), 0, 0, TAU); g.fill()
  }
  // l'Avant-poste 31 : bâtiments bas, toits enneigés, pylône radio
  const ox0 = w * (land ? 0.56 : 0.42), ox1 = w * 0.99
  const wins = []
  let x = ox0
  while (x < ox1) {
    const bw = rnd(0.06, 0.12) * w * (land ? 1 : 1.3), bh = rnd(0.045, 0.085) * h
    g.fillStyle = '#0a1420'; g.fillRect(x, base - bh, bw, bh)
    g.fillStyle = 'rgba(255,255,255,0.05)' // tôle ondulée
    for (let k = x + 2; k < x + bw; k += 4) g.fillRect(k, base - bh, 1, bh)
    g.fillStyle = '#c8dcf0'; g.fillRect(x - 2, base - bh - 3, bw + 4, 4) // neige sur le toit
    g.fillStyle = 'rgba(200,225,250,0.5)'; g.fillRect(x - 2, base - bh + 1, bw + 4, 1)
    for (let k = 0; k < Math.floor(bw / 22); k++) if (Math.random() < 0.75) wins.push([x + 8 + k * 22, base - bh * 0.62, 9, bh * 0.28])
    if (Math.random() < 0.4) { g.fillStyle = '#0a1420'; g.fillRect(x + bw * 0.6, base - bh - h * 0.03, 5, h * 0.03) } // cheminée
    x += bw + rnd(4, 20)
  }
  const mastX = w * (land ? 0.9 : 0.86), mastTop = base - h * 0.3
  g.strokeStyle = '#0c1826'; g.lineWidth = 2
  g.beginPath(); g.moveTo(mastX - 6, base); g.lineTo(mastX, mastTop); g.lineTo(mastX + 6, base); g.stroke()
  g.lineWidth = 0.8
  for (let y = base; y > mastTop; y -= 10) { const k = (base - y) / (base - mastTop), hw = 6 * (1 - k); g.beginPath(); g.moveTo(mastX - hw, y); g.lineTo(mastX + hw, y - 10); g.stroke() }
  g.strokeStyle = 'rgba(20,40,60,0.7)' // haubans
  g.beginPath(); g.moveTo(mastX, mastTop + 10); g.lineTo(mastX - w * 0.08, base); g.moveTo(mastX, mastTop + 10); g.lineTo(mastX + w * 0.06, base); g.stroke()
  g.fillStyle = '#0c1826' // antenne parabolique
  const dX = w * (land ? 0.66 : 0.5), dY = base - h * 0.1
  g.fillRect(dX - 2, dY, 4, base - dY - h * 0.06)
  g.beginPath(); g.ellipse(dX, dY, h * 0.03, h * 0.012, -0.6, 0, TAU); g.fill()
  // lampadaires
  const lamps = [[ox0 - w * 0.03, base - h * 0.09], [w * (land ? 0.8 : 0.72), base - h * 0.11]]
  for (const [lx, ly] of lamps) { g.fillStyle = '#0a1420'; g.fillRect(lx - 1.5, ly, 3, base - ly + 4); g.fillRect(lx - 1.5, ly, 10, 2) }
  // fenêtres : calque séparé (les lumières vacillent quand le groupe électrogène tousse)
  const [winC, wg] = layer(w, h)
  for (const [wx, wy, ww, wh] of wins) {
    wg.fillStyle = 'rgba(255,205,120,0.85)'; wg.fillRect(wx, wy, ww, wh)
    wg.fillStyle = 'rgba(255,180,90,0.12)'; wg.fillRect(wx - 6, wy - 4, ww + 12, wh + 8)
    wg.fillStyle = 'rgba(255,200,120,0.06)'; wg.fillRect(wx - 2, base, ww + 4, h * 0.03) // flaque de lumière sur la neige
  }
  // ── particules ──
  const aur = (() => { const [c, ag] = layer(6, 120); const gr = ag.createLinearGradient(0, 120, 0, 0); gr.addColorStop(0, 'rgba(120,255,190,0.9)'); gr.addColorStop(0.3, 'rgba(90,230,200,0.4)'); gr.addColorStop(1, 'rgba(120,120,255,0)'); ag.fillStyle = gr; ag.fillRect(0, 0, 6, 120); return c })()
  const flakes = Array.from({ length: 200 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(0.6, 2.6), s: rnd(0.5, 1.6), o: rnd(0.3, 0.85) }))
  const veils = Array.from({ length: 8 }, () => ({ x: rnd(w), y: rnd(h * 0.3, h), r: rnd(120, 260) }))
  const sparks = Array.from({ length: 24 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, l: 0 }))
  const smoke = Array.from({ length: 12 }, (_, i) => ({ y: i / 12, p: rnd(TAU) }))
  const red = glow('255,40,30'), redHot = glow('255,170,140'), sodium = glow('255,190,110'), searchS = glow('230,240,255'), white = glow('240,248,255')
  const mac = { x: w * (land ? 0.47 : 0.3), y: base + h * (land ? 0.03 : 0.05), s: h * (land ? 0.1 : 0.085) }
  const searchCone = coneSprite(h * 0.7, 0.12, '230,240,255', 0.35)
  let t = 0, power = 1, outage = 0, nextOutage = 300, dog = null, nextDog = 160
  return {
    draw(ctx, w, h) {
      t++
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      blit(ctx, bgc)
      // aurore australe, en haut à droite
      ctx.globalCompositeOperation = 'lighter'
      for (let r = 0; r < 2; r++) {
        for (let i = 0; i < 48; i++) {
          const x = w * (0.42 + r * 0.1) + i * w * 0.012
          const y = h * (0.2 + r * 0.06) + Math.sin(i * 0.18 + t * 0.012 + r * 2) * h * 0.05 + i * h * 0.002
          const hh = h * (0.12 + 0.08 * Math.sin(i * 0.4 + t * 0.02 + r))
          ctx.globalAlpha = (0.08 + 0.06 * Math.sin(i * 0.7 + t * 0.05 + r * 3)) * Math.sin((i / 47) * Math.PI)
          ctx.drawImage(aur, x, y - hh, w * 0.014, hh)
        }
      }
      // groupe électrogène : coupures de courant de temps en temps
      if (--nextOutage <= 0) { outage = 50; nextOutage = rnd(500, 900) }
      if (outage > 0) { outage--; power = outage > 40 ? (Math.random() < 0.5 ? 0.1 : 1) : outage > 10 ? 0.05 : Math.random() < 0.6 ? 1 : 0.2 }
      else power = 0.92 + 0.08 * Math.random()
      ctx.globalAlpha = power
      blit(ctx, winC)
      for (const [lx, ly] of lamps) {
        ctx.globalAlpha = 0.55 * power; dot(ctx, sodium, lx + 7, ly + 3, 8)
        ctx.globalAlpha = 0.22 * power; dot(ctx, sodium, lx + 5, ly + h * 0.06, h * 0.07)
      }
      ctx.globalAlpha = t % 50 < 5 ? 1 : 0.2
      dot(ctx, red, mastX, mastTop, 5)
      // MacReady et sa fusée éclairante
      const fl = 0.75 + 0.25 * Math.random()
      const fx = mac.x + mac.s * 0.42, fy = mac.y - mac.s * 1.08
      ctx.globalAlpha = 0.3 * fl; dot(ctx, red, fx, mac.y, mac.s * 2.8)
      ctx.globalAlpha = 0.55 * fl; dot(ctx, red, fx, fy, mac.s * 1.2)
      ctx.globalAlpha = 0.9 * fl; dot(ctx, redHot, fx, fy, mac.s * 0.14)
      for (const s of smoke) { // fumée rouge qui monte et part dans le vent
        s.y += 0.004; if (s.y > 1) s.y = 0
        ctx.globalAlpha = 0.1 * (1 - s.y)
        dot(ctx, red, fx + s.y * mac.s * 2.4 + Math.sin(t * 0.03 + s.p) * 6, fy - s.y * mac.s * 1.8, mac.s * (0.2 + s.y * 0.7))
      }
      for (const s of sparks) {
        if (s.l <= 0) { s.x = fx; s.y = fy; s.vx = rnd(-1.2, 1.8); s.vy = rnd(-2, 0.5); s.l = rnd(10, 30) }
        s.vy += 0.15; s.x += s.vx; s.y += s.vy; s.l--
        ctx.globalAlpha = Math.min(1, s.l / 10); dot(ctx, redHot, s.x, s.y, 1.6)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      const k = mac.s / 100, X = mac.x - 50 * k, Y = mac.y - 100 * k
      ctx.fillStyle = '#05080d'
      ctx.beginPath() // parka, chapeau, bras levé
      for (const [px, py] of [[38, 100], [40, 70], [34, 66], [32, 40], [38, 28], [44, 25], [42, 18], [36, 17], [38, 13], [44, 12], [47, 4], [55, 4], [57, 12], [64, 13], [66, 17], [58, 18], [57, 25], [62, 28], [68, 34], [80, 22], [86, 9], [90, 11], [84, 27], [70, 44], [66, 46], [66, 70], [62, 100], [53, 100], [51, 72], [48, 72], [46, 100]]) ctx.lineTo(X + px * k, Y + py * k)
      ctx.closePath(); ctx.fill()
      ctx.strokeStyle = 'rgba(255,60,40,0.55)'; ctx.lineWidth = 1.2 // liseré rouge de la fusée
      ctx.beginPath(); ctx.moveTo(X + 68 * k, Y + 34 * k); ctx.lineTo(X + 80 * k, Y + 22 * k); ctx.lineTo(X + 86 * k, Y + 9 * k); ctx.moveTo(X + 57 * k, Y + 12 * k); ctx.lineTo(X + 64 * k, Y + 13 * k); ctx.moveTo(X + 62 * k, Y + 28 * k); ctx.lineTo(X + 66 * k, Y + 46 * k); ctx.lineTo(X + 66 * k, Y + 70 * k); ctx.stroke()
      // le chien de traîneau poursuivi par l'hélicoptère
      if (!dog && --nextDog <= 0) dog = { x: w * 1.08, hx: w * 1.4 }
      if (dog) {
        dog.x -= w * 0.0032; dog.hx -= w * 0.0034
        const dy = base + h * (land ? 0.035 : 0.06)
        drawHusky(ctx, dog.x, dy, h * 0.05, t * 0.5, -1)
        const hy = h * 0.3 + Math.sin(t * 0.04) * h * 0.01
        ctx.globalCompositeOperation = 'lighter'
        const ang = Math.atan2(dy - hy, dog.x - dog.hx)
        drawCone(ctx, searchCone, dog.hx, hy, ang, 0.5)
        ctx.save(); ctx.translate(dog.x, dy); ctx.scale(1, 0.3); ctx.globalAlpha = 0.25; dot(ctx, searchS, 0, 0, h * 0.06); ctx.restore()
        ctx.globalAlpha = t % 20 < 3 ? 1 : 0.2; dot(ctx, red, dog.hx - h * 0.05, hy - h * 0.01, 4)
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        drawChopper(ctx, dog.hx, hy, h * 0.022, t, -1)
        if (dog.hx < -w * 0.2) { dog = null; nextDog = rnd(700, 1100) }
      }
      // blizzard : rafales, voiles de neige, flocons étirés par le vent
      const gust = Math.max(0, Math.sin(t * 0.011)) ** 6
      const wind = 2 + Math.sin(t * 0.004) * 1.2 + gust * 7
      ctx.globalCompositeOperation = 'lighter'
      for (const v of veils) {
        v.x += wind * 1.4; if (v.x - v.r > w) { v.x = -v.r; v.y = rnd(h * 0.3, h) }
        ctx.globalAlpha = 0.03 + gust * 0.05; dot(ctx, white, v.x, v.y, v.r)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#eef8ff'
      for (const f of flakes) {
        f.x += wind * f.s; f.y += f.s * 1.1 + Math.sin(t * 0.05 + f.r) * 0.4
        if (f.x > w + 10) f.x = -10
        if (f.y > h + 10) { f.y = -10; f.x = rnd(-w * 0.3, w) }
        ctx.globalAlpha = f.o
        ctx.fillRect(f.x, f.y, f.r * (1 + wind * 0.25), f.r)
      }
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
    destroy() { free(bgc, winC, aur, searchCone) },
  }
}

// ═════════════ World War Z : la pyramide humaine escalade le mur de Jérusalem ═════════════
// Motif de foule : mille petites silhouettes serrées, bras levés (rempli dans la pyramide)
function crowdPattern(S) {
  const [c, g] = layer(S, S)
  g.fillStyle = '#050302'; g.fillRect(0, 0, S, S)
  for (let i = 0; i < 520; i++) {
    const x = rnd(S), y = rnd(S), s = rnd(2.2, 3.6)
    const l = rnd(0, 1)
    g.fillStyle = l < 0.08 ? `rgba(200,120,60,${rnd(0.3, 0.5)})` : `rgb(${(14 + l * 26) | 0},${(10 + l * 16) | 0},${(8 + l * 10) | 0})`
    g.fillRect(x, y, s * 0.7, s * 1.6)
    g.beginPath(); g.arc(x + s * 0.35, y - s * 0.35, s * 0.42, 0, TAU); g.fill()
    if (Math.random() < 0.5) { g.fillRect(x - s * 0.3, y - s * 1.4, s * 0.3, s * 1.2); g.fillRect(x + s * 0.7, y - s * 1.3, s * 0.3, s * 1.1) }
  }
  return c
}

function wwzSetup(ctx, w, h) {
  const land = w > h
  const wallTop = h * (land ? 0.28 : 0.38), wallBot = h * (land ? 0.49 : 0.56)
  const px = w * (land ? 0.6 : 0.56)
  const maxH = wallBot - wallTop + h * 0.03
  const halfB = w * (land ? 0.2 : 0.34)
  const grain = grainLayer(0.1, true)
  const [bgc, g] = layer(w, h)
  // ciel de poussière au couchant
  const sky = g.createLinearGradient(0, 0, 0, wallTop)
  sky.addColorStop(0, '#120c0a'); sky.addColorStop(0.55, '#3a2216'); sky.addColorStop(1, '#8a4a22')
  g.fillStyle = sky; g.fillRect(0, 0, w, wallTop + 2)
  // la vieille ville : maisons cubiques, coupoles, minarets, le dôme doré
  for (const [col, yb, hh, lit] of [['#2a1a14', wallTop, 0.12, 0.06], ['#1a100c', wallTop + 2, 0.08, 0.1]]) {
    for (let x = -10; x < w + 10;) {
      const bw = rnd(14, 34), bh = rnd(0.3, 1) * h * hh
      g.fillStyle = col; g.fillRect(x, yb - bh, bw, bh)
      if (Math.random() < 0.22) { g.beginPath(); g.arc(x + bw / 2, yb - bh, bw * 0.38, Math.PI, 0); g.fill() }
      if (Math.random() < 0.08) { g.fillRect(x + bw * 0.4, yb - bh - h * 0.07, 4, h * 0.07); g.beginPath(); g.moveTo(x + bw * 0.4 - 2, yb - bh - h * 0.07); g.lineTo(x + bw * 0.4 + 2, yb - bh - h * 0.09); g.lineTo(x + bw * 0.4 + 6, yb - bh - h * 0.07); g.fill() }
      g.fillStyle = `rgba(255,170,90,${lit * 4})`
      for (let k = 0; k < 3; k++) if (Math.random() < 0.4) g.fillRect(x + rnd(bw - 3), yb - rnd(bh * 0.9), 2, 2.5)
      x += bw + rnd(0, 3)
    }
  }
  const dx = w * (land ? 0.82 : 0.78), dr = h * 0.045, dyb = wallTop - h * 0.04
  g.fillStyle = '#2a1a12'; g.fillRect(dx - dr * 1.6, dyb, dr * 3.2, h * 0.05) // tambour octogonal
  const dome = g.createRadialGradient(dx - dr * 0.4, dyb - dr * 0.6, dr * 0.1, dx, dyb, dr * 1.1)
  dome.addColorStop(0, '#ffe7a0'); dome.addColorStop(0.45, '#d29a3a'); dome.addColorStop(1, '#6a4416')
  g.fillStyle = dome; g.beginPath(); g.arc(dx, dyb, dr, Math.PI, 0); g.fill()
  g.fillRect(dx - 1, dyb - dr - 8, 2, 8)
  // le mur : blocs de pierre, créneaux, bastions
  const wl = g.createLinearGradient(0, wallTop, 0, wallBot)
  wl.addColorStop(0, '#5a4030'); wl.addColorStop(0.4, '#34241a'); wl.addColorStop(1, '#160e08')
  g.fillStyle = wl; g.fillRect(0, wallTop, w, wallBot - wallTop)
  for (let y = wallTop + 6, r = 0; y < wallBot; y += 9, r++) {
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(0, y, w, 1)
    for (let x = (r % 2) * 9; x < w; x += 18) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x, y - 9, 1, 9); if (Math.random() < 0.2) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,220,170' : '0,0,0'},${rnd(0.03, 0.08)})`; g.fillRect(x + 1, y - 8, 16, 7) } }
  }
  for (let x = 0; x < w; x += 16) { g.fillStyle = '#4a3424'; g.fillRect(x, wallTop - 8, 9, 8) }
  for (let i = 0; i < 40; i++) { // coulures et usure de la pierre
    const x = rnd(w), y = wallTop + rnd(wallBot - wallTop) * 0.3
    const sg = g.createLinearGradient(0, y, 0, y + (wallBot - wallTop) * 0.6)
    sg.addColorStop(0, 'rgba(0,0,0,0.18)'); sg.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = sg; g.fillRect(x, y, rnd(3, 14), (wallBot - wallTop) * 0.6)
  }
  const warmW = g.createLinearGradient(0, wallTop, 0, wallBot) // lueur des incendies sur le bas du mur
  warmW.addColorStop(0, 'rgba(255,120,40,0)'); warmW.addColorStop(1, 'rgba(255,120,40,0.12)')
  g.fillStyle = warmW; g.fillRect(0, wallTop, w, wallBot - wallTop)
  for (const bx of land ? [0.08, 0.34, 0.86] : [0.12, 0.9]) {
    const X = w * bx, bw = w * 0.06
    g.fillStyle = '#5a412c'; g.fillRect(X - bw / 2, wallTop - h * 0.04, bw, wallBot - wallTop + h * 0.04)
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(X + bw * 0.2, wallTop - h * 0.04, bw * 0.3, wallBot - wallTop + h * 0.04)
    for (let x = X - bw / 2; x < X + bw / 2; x += 12) { g.fillStyle = '#6a4e36'; g.fillRect(x, wallTop - h * 0.04 - 7, 7, 7) }
  }
  // la plaine devant le mur, épaves qui brûlent
  const gr = g.createLinearGradient(0, wallBot, 0, h)
  gr.addColorStop(0, '#2a1c12'); gr.addColorStop(1, '#0a0705')
  g.fillStyle = gr; g.fillRect(0, wallBot, w, h - wallBot)
  const fires = []
  for (let i = 0; i < 5; i++) {
    const fx = rnd(w * 0.05, w * 0.95), fy = wallBot + rnd(0.05, 0.3) * h
    g.fillStyle = '#0c0806'; g.fillRect(fx - 14, fy - 8, 28, 8); g.fillRect(fx - 8, fy - 13, 14, 6)
    fires.push([fx, fy - 8])
  }
  const pat = crowdPattern(160)
  const patF = ctx.createPattern(pat, 'repeat')
  // la pyramide : profil gaussien qui monte jusqu'au sommet du mur
  const pyrY = (x, H) => { const d = (x - px) / halfB; return wallBot - H * Math.exp(-d * d * 2.4) }
  const climbers = Array.from({ length: 150 }, () => ({ u: rnd(-1, 1), v: rnd(0.002, 0.006), ph: rnd(TAU), over: false, oy: 0, ovy: 0, ox: 0 }))
  const runners = Array.from({ length: 70 }, () => ({ x: rnd(w), y: rnd(0.01, 0.2), v: rnd(0.8, 2.2), ph: rnd(TAU) }))
  const ash = Array.from({ length: 80 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.3, 0.9), p: rnd(TAU) }))
  const fireS = glow('255,120,40'), smokeS = glow('40,30,24'), lightS = glow('255,240,210'), redS = glow('255,40,30'), dustS = glow('150,110,80'), flash = glow('255,230,170')
  const helis = [0, 1].map((i) => ({ x: w * (land ? 0.62 + i * 0.26 : 0.55 + i * 0.3), y: h * (land ? 0.1 + i * 0.05 : 0.2 + i * 0.05), p: rnd(TAU) }))
  const soldiers = Array.from({ length: land ? 14 : 8 }, () => ({ x: rnd(w * 0.05, w * 0.95), fire: 0 }))
  let t = 0, Hp = maxH * rnd(0.6, 0.9), phase = 'grow', dust = 0, flare = null, nextFlare = 200
  return {
    draw(ctx, w, h) {
      t++
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      blit(ctx, bgc)
      // soleil voilé et colonnes de fumée derrière la ville
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.3; dot(ctx, fireS, w * 0.9, wallTop - h * 0.06, h * 0.3)
      ctx.globalCompositeOperation = 'source-over'
      for (let k = 0; k < 3; k++) {
        const fx = w * (0.2 + k * 0.28)
        for (let j = 0; j < 8; j++) {
          const yy = wallTop - j * h * 0.05 - ((t * 0.5 + j * 30) % (h * 0.05))
          ctx.globalAlpha = 0.35 * (1 - j / 8)
          dot(ctx, smokeS, fx + Math.sin(t * 0.01 + j + k) * 14 + j * 10, yy, 30 + j * 14)
        }
      }
      // la pyramide grandit, déborde, puis s'effondre dans un nuage de poussière
      if (phase === 'grow') { Hp += maxH * 0.0011; if (Hp >= maxH) { phase = 'spill'; dust = 0 } }
      else if (phase === 'spill') { dust++; if (dust > 420) { phase = 'fall'; dust = 1 } }
      else { Hp -= maxH * 0.02; dust *= 0.985; if (Hp <= maxH * 0.25) { phase = 'grow'; } }
      const H = Hp + Math.sin(t * 0.05) * h * 0.003
      ctx.globalAlpha = 1
      ctx.save()
      ctx.beginPath(); ctx.moveTo(px - halfB * 1.6, wallBot + 2)
      for (let x = px - halfB * 1.6; x <= px + halfB * 1.6; x += 5) ctx.lineTo(x, pyrY(x, H) + Math.sin(x * 0.3 + t * 0.4) * 1.2)
      ctx.closePath()
      ctx.translate(Math.sin(t * 0.02) * 3, -(t * 0.25) % pat.width)
      ctx.fillStyle = patF; ctx.fill()
      ctx.restore()
      ctx.strokeStyle = 'rgba(255,140,70,0.35)'; ctx.lineWidth = 1.2 // crête de la pyramide, éclairée par les incendies
      ctx.beginPath()
      for (let x = px - halfB * 1.2; x <= px + halfB * 1.2; x += 6) { const y = pyrY(x, H) + Math.sin(x * 0.3 + t * 0.4) * 1.2; x === px - halfB * 1.2 ? ctx.moveTo(x, y) : ctx.lineTo(x, y) }
      ctx.stroke()
      // la foule au pied du mur, qui afflue
      ctx.save()
      ctx.beginPath(); ctx.moveTo(0, h)
      for (let x = 0; x <= w; x += 8) ctx.lineTo(x, wallBot + h * 0.02 - Math.sin(x * 0.05 + t * 0.08) * 2 - Math.exp(-(((x - px) / (halfB * 2)) ** 2)) * h * 0.03)
      ctx.lineTo(w, h); ctx.closePath()
      ctx.translate(((t * 0.8) % pat.width), 0)
      ctx.globalAlpha = 0.8
      ctx.fillStyle = patF; ctx.fill()
      ctx.restore()
      // grimpeurs : ils courent sur la pente et basculent par-dessus le mur
      ctx.fillStyle = '#080504'
      for (const c of climbers) {
        if (c.over) {
          c.ovy += 0.3; c.oy += c.ovy; c.ox += c.dir
          const y = wallTop - h * 0.02 + c.oy
          if (c.oy > h * 0.06) { c.over = false; c.u = rnd(-1, 1) } else { ctx.fillRect(px + c.ox, y, 2.5, 5) }
          continue
        }
        c.ph += 0.45
        c.u += c.u < 0 ? c.v : -c.v
        if (Math.abs(c.u) < 0.04) {
          if (H > maxH * 0.94 && phase !== 'fall') { c.over = true; c.oy = 0; c.ovy = rnd(-3, -1); c.dir = rnd(-1.5, 1.5); continue }
          c.u = (Math.random() < 0.5 ? -1 : 1) * rnd(0.6, 1.2)
        }
        const x = px + c.u * halfB * 0.9, y = pyrY(x, H) - Math.abs(Math.sin(c.ph)) * 2
        const sw = Math.sin(c.ph) * 1.2
        ctx.fillRect(x, y - 6, 2.6, 6); ctx.fillRect(x + 0.3 + sw, y - 9, 2, 2.2); ctx.fillRect(x - 1 + sw, y - 11, 1, 4)
      }
      for (const r of runners) {
        r.x += r.x < px ? r.v : -r.v; r.ph += 0.5
        if (Math.abs(r.x - px) < halfB * 0.5) r.x = Math.random() < 0.5 ? -10 : w + 10
        const y = wallBot + r.y * h
        ctx.fillRect(r.x, y - 7, 3, 7); ctx.fillRect(r.x + Math.sin(r.ph), y - 10, 2.2, 2.4)
      }
      // soldats sur le chemin de ronde, éclairs de tir
      ctx.globalCompositeOperation = 'lighter'
      for (const s of soldiers) {
        if (s.fire <= 0 && Math.random() < 0.01) s.fire = 6
        if (s.fire > 0) { s.fire--; ctx.globalAlpha = s.fire % 2 ? 0.9 : 0.3; dot(ctx, flash, s.x + 3, wallTop - 14, 6) }
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#120c08'
      for (const s of soldiers) { ctx.fillRect(s.x, wallTop - 16, 3, 8); ctx.fillRect(s.x + 0.3, wallTop - 19, 2.4, 2.6) }
      // incendies, poussière de l'effondrement
      ctx.globalCompositeOperation = 'lighter'
      for (const [fx, fy] of fires) { ctx.globalAlpha = 0.3 + 0.12 * Math.sin(t * 0.3 + fx) * Math.random(); dot(ctx, fireS, fx, fy, 30) }
      if (phase === 'fall' || dust > 400) {
        ctx.globalCompositeOperation = 'source-over'
        for (let i = 0; i < 8; i++) { ctx.globalAlpha = 0.2 * Math.min(1, dust); dot(ctx, dustS, px + (i - 4) * halfB * 0.25, wallBot - h * 0.05 - (i % 3) * h * 0.04, halfB * 0.5) }
        ctx.globalCompositeOperation = 'lighter'
      }
      // fusée éclairante rouge tirée depuis le mur
      if (!flare && --nextFlare <= 0) flare = { x: rnd(w * 0.25, w * 0.85), y: wallTop, vy: -h * 0.012, l: 1 }
      if (flare) {
        flare.y += flare.vy; flare.vy = Math.min(flare.vy + h * 0.00012, h * 0.0012); flare.x += 0.2
        if (flare.vy > 0) flare.l -= 0.004
        ctx.globalAlpha = 0.6 * flare.l; dot(ctx, redS, flare.x, flare.y, 10)
        ctx.globalAlpha = 0.14 * flare.l; dot(ctx, redS, flare.x, flare.y, h * 0.3)
        if (flare.l <= 0) { flare = null; nextFlare = rnd(400, 700) }
      }
      // hélicoptères et projecteurs sur la pyramide
      for (const hl of helis) {
        hl.p += 0.006; hl.x += Math.sin(hl.p) * 0.5; hl.y += Math.cos(hl.p * 1.3) * 0.12
        const tx = px + Math.sin(hl.p * 3) * halfB * 0.6, ty = pyrY(tx, H)
        const bm = ctx.createLinearGradient(hl.x, hl.y, tx, ty)
        bm.addColorStop(0, 'rgba(230,240,255,0.16)'); bm.addColorStop(1, 'rgba(230,240,255,0.03)')
        ctx.globalAlpha = 1; ctx.fillStyle = bm
        ctx.beginPath(); ctx.moveTo(hl.x - 2, hl.y + 5); ctx.lineTo(tx - 50, ty); ctx.lineTo(tx + 50, ty); ctx.lineTo(hl.x + 2, hl.y + 5); ctx.fill()
        ctx.save(); ctx.translate(tx, ty); ctx.scale(1, 0.4); ctx.globalAlpha = 0.25; dot(ctx, lightS, 0, 0, 60); ctx.restore()
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      for (const hl of helis) {
        ctx.fillStyle = '#060403'
        ctx.beginPath(); ctx.ellipse(hl.x, hl.y, 15, 6, 0, 0, TAU); ctx.fill()
        ctx.fillRect(hl.x - 36, hl.y - 2, 24, 2.5); ctx.fillRect(hl.x - 38, hl.y - 7, 3, 8); ctx.fillRect(hl.x - 8, hl.y + 6, 18, 1.5)
        ctx.globalAlpha = 0.5; ctx.fillRect(hl.x - 30 + Math.sin(t * 2.3) * 4, hl.y - 9, 60, 1.4); ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = t % 30 < 4 ? 1 : 0.15; dot(ctx, redS, hl.x - 36, hl.y - 6, 6)
        ctx.globalAlpha = 0.8; dot(ctx, lightS, hl.x + 2, hl.y + 6, 6)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      }
      ctx.fillStyle = 'rgba(210,190,170,0.5)'
      for (const a of ash) {
        a.y += a.v; a.x += Math.sin(t * 0.02 + a.p) * 0.4 + 0.25
        if (a.y > h) { a.y = -4; a.x = rnd(w) }
        ctx.fillRect(a.x, a.y, 1.4, 1.4)
      }
      grain(ctx, w, h)
    },
    destroy() { free(bgc, pat) },
  }
}

// ═════════════ Percy Jackson : tempête sur la mer, l'Olympe flotte au-dessus de l'Empire State ═════════════
function olympusSprite(W) {
  const H = W * 0.95
  const [c, g] = layer(W, H)
  const cx = W / 2, top = H * 0.42
  // rocher en cône renversé, déchiqueté
  g.fillStyle = '#0c1220'
  g.beginPath(); g.moveTo(W * 0.04, top)
  for (let i = 0; i <= 14; i++) { const u = i / 14, x = W * (0.04 + u * 0.92); g.lineTo(x, top + H * 0.02 + Math.sin(u * Math.PI) * H * rnd(0.25, 0.5)) }
  g.lineTo(W * 0.96, top); g.closePath(); g.fill()
  g.strokeStyle = 'rgba(150,180,230,0.12)'; g.lineWidth = 1
  for (let i = 0; i < 18; i++) { const x = rnd(W * 0.15, W * 0.85); g.beginPath(); g.moveTo(x, top + 4); g.lineTo(x + rnd(-10, 10), top + rnd(H * 0.1, H * 0.35)); g.stroke() }
  // plateau et temples
  g.fillStyle = '#121a2c'; g.fillRect(W * 0.03, top - 4, W * 0.94, 6)
  const temple = (x, y, tw, th, cols) => {
    g.fillStyle = '#1a2234'
    g.fillRect(x - tw / 2, y - th * 0.12, tw, th * 0.12) // soubassement
    g.beginPath(); g.moveTo(x - tw * 0.55, y - th * 0.82); g.lineTo(x, y - th); g.lineTo(x + tw * 0.55, y - th * 0.82); g.fill() // fronton
    g.fillRect(x - tw / 2, y - th * 0.86, tw, th * 0.06)
    g.fillStyle = 'rgba(255,200,120,0.28)'; g.fillRect(x - tw * 0.45, y - th * 0.8, tw * 0.9, th * 0.68) // lumière entre les colonnes
    g.fillStyle = '#1e283c'
    for (let i = 0; i < cols; i++) g.fillRect(x - tw / 2 + (i / (cols - 1)) * (tw - tw * 0.045), y - th * 0.8, tw * 0.045, th * 0.68)
    g.strokeStyle = 'rgba(255,224,160,0.6)'; g.lineWidth = 1
    g.beginPath(); g.moveTo(x - tw * 0.55, y - th * 0.82); g.lineTo(x, y - th); g.lineTo(x + tw * 0.55, y - th * 0.82); g.stroke()
  }
  temple(cx, top - 2, W * 0.34, H * 0.2, 8)
  temple(cx - W * 0.3, top - 2, W * 0.16, H * 0.12, 5)
  temple(cx + W * 0.29, top - 2, W * 0.18, H * 0.13, 5)
  temple(cx, top - H * 0.22, W * 0.16, H * 0.1, 4)
  g.fillStyle = 'rgba(255,220,150,0.8)' // petites lumières dans la roche
  for (let i = 0; i < 26; i++) g.fillRect(rnd(W * 0.2, W * 0.8), top + rnd(4, H * 0.18), 1.5, 1.5)
  return { c, W, H, top }
}

function percySetup(ctx, w, h) {
  const land = w > h
  const hz = h * (land ? 0.49 : 0.58)
  const esbX = w * (land ? 0.76 : 0.72), u = h * (land ? 0.0013 : 0.0019)
  const grain = grainLayer(0.09)
  const oly = olympusSprite(Math.round(w * (land ? 0.2 : 0.42)))
  const olX = esbX - oly.W / 2, olY = h * (land ? 0.1 : 0.2)
  // ciel d'orage : deux calques de nuages (sombre / éclairé par la foudre)
  const [cloudD, cd] = layer(w, hz)
  const [cloudL, cl] = layer(w, hz)
  const dark = glow('22,32,52'), lightC = glow('170,195,240')
  for (let i = 0; i < 90; i++) {
    const x = rnd(-0.1, 1.1) * w, y = Math.pow(Math.random(), 0.8) * hz * 0.75, r = rnd(0.08, 0.2) * Math.max(w, h)
    cd.globalAlpha = rnd(0.35, 0.7); dot(cd, dark, x, y, r)
    cl.globalAlpha = rnd(0.08, 0.22); dot(cl, lightC, x, y + r * 0.2, r * 0.8)
  }
  const rimC = glow('70,92,130') // sommets des nuages accrochant une lumière lointaine
  for (let i = 0; i < 70; i++) {
    const x = rnd(w), y = Math.pow(Math.random(), 0.7) * hz * 0.7, r = rnd(0.03, 0.09) * Math.max(w, h)
    cd.globalAlpha = rnd(0.1, 0.25); dot(cd, rimC, x, y, r)
    cd.globalAlpha = rnd(0.3, 0.5); dot(cd, dark, x + r * 0.1, y + r * 0.45, r * 1.1)
  }
  cd.globalAlpha = 1
  // Manhattan et l'Empire State, à l'horizon
  const [city, g] = layer(w, hz + 2)
  g.fillStyle = '#03070d'
  for (let x = w * 0.35; x < w;) {
    const bw = rnd(5, 14), near = 1 - Math.min(1, Math.abs(x - esbX) / (w * 0.35))
    const bh = rnd(4, 14) * u * (0.5 + near * 1.8)
    g.fillRect(x, hz - bh, bw, bh + 2)
    x += bw + rnd(0, 3)
  }
  const tiers = [[13, 0, 50], [10, 50, 70], [7, 70, 80], [4, 80, 87], [2, 87, 91], [0.6, 91, 104]]
  for (const [hw, y0, y1] of tiers) g.fillRect(esbX - hw * u, hz - y1 * u, hw * 2 * u, (y1 - y0) * u + 1)
  g.fillStyle = 'rgba(255,220,160,0.55)'
  for (let k = 0; k < 200; k++) { const x = w * 0.35 + rnd(w * 0.65), y = hz - rnd(2, 22) * u; if (Math.random() < 0.5) g.fillRect(x, y, 1, 1) }
  const crownY = hz - 84 * u
  const crownS = glow('150,225,255'), gold = glow('255,214,140'), sea = glow('90,230,210'), spray = glow('200,240,255'), red = glow('255,60,40')
  const rain = Array.from({ length: 200 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(15, 23), l: rnd(10, 24), a: rnd(0.08, 0.25) }))
  const falls = Array.from({ length: 40 }, () => ({ x: rnd(0.15, 0.85), y: rnd(1), v: rnd(0.008, 0.016) }))
  const spout = Array.from({ length: 70 }, () => ({ a: rnd(TAU), y: rnd(1), v: rnd(0.004, 0.01), r: rnd(0.4, 1) }))
  const spoutX = w * (land ? 0.44 : 0.3)
  let t = 0, strike = null, nextStrike = 80, flash = 0, flashX = w / 2, sp = 0, nextSpout = 300, spT = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // la foudre de Zeus : rare et puissante, parfois sur l'antenne de l'Empire State
      if (--nextStrike <= 0) {
        nextStrike = rnd(150, 330)
        const onEsb = Math.random() < 0.3
        const x = onEsb ? esbX : rnd(w * 0.3, w * 0.98)
        strike = { segs: boltSegs(x + rnd(-80, 80), h * 0.05, x, onEsb ? hz - 104 * u : hz + 2, w * 0.1, 6, []), life: 1 }
        flash = 1; flashX = x
      }
      // nuages qui dérivent (deux copies pour boucler)
      const off = (t * 0.15) % w
      ctx.globalAlpha = 1
      ctx.drawImage(cloudD, off, 0, w, hz); ctx.drawImage(cloudD, off - w, 0, w, hz)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.25 + flash * 0.9
      ctx.drawImage(cloudL, off, 0, w, hz); ctx.drawImage(cloudL, off - w, 0, w, hz)
      if (flash > 0) { ctx.globalAlpha = flash * 0.3; dot(ctx, lightC, flashX, h * 0.2, w * 0.4) }
      // l'Olympe : halo doré, chutes d'eau lumineuses, colonne de lumière jusqu'à l'Empire State
      ctx.globalAlpha = 0.28 + 0.05 * Math.sin(t * 0.02)
      dot(ctx, gold, esbX, olY + oly.top, oly.W * 0.9)
      const bob = Math.sin(t * 0.012) * h * 0.006
      ctx.globalAlpha = 0.1 + 0.04 * Math.sin(t * 0.03)
      ctx.fillStyle = 'rgb(255,220,160)'
      ctx.fillRect(esbX - 2, olY + oly.H * 0.7 + bob, 4, crownY - olY - oly.H * 0.7)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      ctx.drawImage(oly.c, olX, olY + bob, oly.W, oly.H)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 0.13 + i * 2.1) * Math.random(); dot(ctx, gold, olX + oly.W * (0.2 + i * 0.15), olY + bob + oly.top - oly.H * 0.06, oly.W * 0.05) }
      for (const f of falls) {
        f.y += f.v; if (f.y > 1) f.y = 0
        const fx = olX + f.x * oly.W, top = olY + bob + oly.top + 2
        ctx.globalAlpha = 0.35 * (1 - f.y)
        dot(ctx, spray, fx, top + f.y * oly.H * 0.55, 2.2)
      }
      if (strike) {
        drawBolt(ctx, strike.segs, strike.life * (0.6 + 0.4 * Math.random()), '205,225,255', h / 900)
        strike.life -= 0.07
        if (strike.life <= 0) strike = null
      }
      if (flash > 0) { ctx.globalAlpha = 1; ctx.fillStyle = `rgba(185,210,255,${flash * 0.07})`; ctx.fillRect(0, 0, w, h) }
      flash = Math.max(0, flash - 0.06)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      ctx.drawImage(city, 0, 0, w, hz + 2)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.85; dot(ctx, crownS, esbX, crownY, 16 * u)
      ctx.globalAlpha = t % 50 < 6 ? 1 : 0.2; dot(ctx, red, esbX, hz - 104 * u, 4)
      ctx.globalCompositeOperation = 'source-over'
      // l'océan : houle en perspective, crêtes d'écume
      const ROWS = 18
      for (let k = 0; k < ROWS; k++) {
        const s = (k + 1) / ROWS
        const y0 = hz + (h - hz) * Math.pow(s, 1.7)
        const amp = 0.6 + s * s * h * 0.032, wl = 30 + s * 240, spd = 0.025 + s * 0.02
        const shade = Math.round(18 - s * 12)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        ctx.fillStyle = `rgb(${(shade * 0.3) | 0},${shade},${(shade * 1.5) | 0})`
        ctx.beginPath(); ctx.moveTo(0, h)
        const pts = []
        for (let x = -10; x <= w + 14; x += 14) {
          const y = y0 + Math.sin(x / wl + t * spd + k * 1.7) * amp + Math.sin(x / (wl * 0.43) - t * spd * 1.3 + k) * amp * 0.35
          pts.push(x, y); ctx.lineTo(x, y)
        }
        ctx.lineTo(w, h); ctx.fill()
        ctx.globalCompositeOperation = 'lighter'
        ctx.strokeStyle = `rgba(160,200,235,${0.05 + s * 0.07 + flash * 0.3})`
        ctx.lineWidth = 0.6 + s * 1.3
        ctx.beginPath()
        for (let i = 0; i < pts.length; i += 2) i ? ctx.lineTo(pts[i], pts[i + 1]) : ctx.moveTo(pts[i], pts[i + 1])
        ctx.stroke()
        if (s > 0.45) { // écume sur les crêtes
          for (let i = 2; i < pts.length - 2; i += 2) if (pts[i + 1] < pts[i - 1] && pts[i + 1] < pts[i + 3]) { ctx.globalAlpha = 0.35 * s; dot(ctx, spray, pts[i], pts[i + 1], 3 + s * 5); ctx.globalAlpha = 1 }
        }
      }
      ctx.globalCompositeOperation = 'lighter'
      // reflet de la foudre et de l'Olympe sur l'eau
      if (flash > 0.1) { ctx.globalAlpha = flash * 0.4; ctx.drawImage(lightC, flashX - 30, hz, 60, (h - hz) * 0.8) }
      ctx.globalAlpha = 0.12; ctx.drawImage(gold, esbX - 40, hz, 80, (h - hz) * 0.6)
      // la trombe de Poséidon : l'eau monte en spirale, le trident s'allume
      if (!sp && --nextSpout <= 0) { sp = 1; spT = 0 }
      if (sp) {
        spT++
        const k = Math.min(1, spT / 60) * Math.min(1, (360 - spT) / 60)
        const topY = hz - (hz - h * 0.18) * Math.min(1, spT / 90)
        for (const p of spout) {
          p.y += p.v; p.a += 0.12; if (p.y > 1) p.y = 0
          const yy = hz - (hz - topY) * p.y, rad = (h * 0.012 + p.y * p.y * h * 0.06) * p.r
          ctx.globalAlpha = 0.5 * k * (1 - p.y * 0.5)
          dot(ctx, spray, spoutX + Math.cos(p.a) * rad, yy + Math.sin(p.a) * rad * 0.2, 3 + p.y * 5)
        }
        ctx.globalAlpha = 0.3 * k; dot(ctx, sea, spoutX, hz, h * 0.12)
        if (spT > 120 && spT < 330) { // le trident, tracé de lumière vert d'eau
          const a = k * Math.min(1, (spT - 120) / 30) * (0.7 + 0.3 * Math.sin(t * 0.2))
          const ty = topY - h * 0.02, s2 = h * 0.07
          ctx.globalAlpha = a * 0.4; dot(ctx, sea, spoutX, ty - s2 * 0.6, s2 * 1.6)
          for (const [lw, al] of [[6, 0.15], [2.4, 0.5], [1, 1]]) {
            ctx.strokeStyle = `rgba(160,255,240,${a * al})`; ctx.lineWidth = lw; ctx.lineCap = 'round'
            ctx.beginPath()
            ctx.moveTo(spoutX, ty + s2 * 0.4); ctx.lineTo(spoutX, ty - s2 * 1.2)
            ctx.moveTo(spoutX - s2 * 0.4, ty - s2 * 1.0); ctx.lineTo(spoutX - s2 * 0.4, ty - s2 * 0.55); ctx.quadraticCurveTo(spoutX - s2 * 0.4, ty - s2 * 0.3, spoutX, ty - s2 * 0.3); ctx.quadraticCurveTo(spoutX + s2 * 0.4, ty - s2 * 0.3, spoutX + s2 * 0.4, ty - s2 * 0.55); ctx.lineTo(spoutX + s2 * 0.4, ty - s2 * 1.0)
            ctx.stroke()
          }
        }
        if (spT >= 360) { sp = 0; nextSpout = rnd(500, 800) }
      }
      // pluie
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = 'rgb(190,210,240)'; ctx.lineWidth = 1
      for (const r of rain) {
        r.y += r.v; r.x -= r.v * 0.18
        if (r.y > h) { r.y = -r.l; r.x = rnd(w * 1.2) }
        ctx.globalAlpha = r.a
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + r.l * 0.18, r.y - r.l); ctx.stroke()
      }
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
    destroy() { free(cloudD, cloudL, city, oly.c) },
  }
}

// ═════════════ The Batman : Gotham sous la pluie rouge, le métro aérien, le justicier sur sa gargouille ═════════════
function gothamLayers(w, h, land) {
  const [c, g] = layer(w, h)
  const layers = [
    { base: h * 0.5, hmin: 0.08, hmax: 0.28, color: '#3a0c08', win: 0.015 },
    { base: h * 0.62, hmin: 0.12, hmax: 0.44, color: '#1c0504', win: 0.035 },
  ]
  layers.forEach((L, li) => {
    const hg = g.createLinearGradient(0, L.base - h * 0.3, 0, L.base)
    hg.addColorStop(0, 'rgba(140,24,14,0)'); hg.addColorStop(1, `rgba(140,24,14,${0.22 + li * 0.08})`)
    g.fillStyle = hg; g.fillRect(0, L.base - h * 0.3, w, h * 0.3)
    let x = -20
    while (x < w + 20) {
      const bw = rnd(22, 60) * (1 + li * 0.35) * (land ? 1 : 0.7)
      const bh = rnd(L.hmin, L.hmax) * h, top = L.base - bh
      g.fillStyle = L.color
      g.fillRect(x, top, bw, bh + h)
      const kind = Math.random()
      g.beginPath()
      if (kind < 0.2) { g.moveTo(x + bw * 0.15, top); g.lineTo(x + bw * 0.5, top - bh * 0.3); g.lineTo(x + bw * 0.85, top) } // flèche gothique
      else if (kind < 0.36) { g.rect(x + bw * 0.15, top - bh * 0.08, bw * 0.7, bh * 0.08); g.rect(x + bw * 0.3, top - bh * 0.14, bw * 0.4, bh * 0.06); g.rect(x + bw * 0.48, top - bh * 0.26, bw * 0.04, bh * 0.12) }
      else if (kind < 0.5) { g.rect(x + bw * 0.1, top - 8, 3, 8); g.rect(x + bw * 0.85, top - 8, 3, 8); g.rect(x + bw * 0.45, top - 20, 2, 20) }
      else if (kind < 0.6) { g.rect(x + bw * 0.6, top - 14, 12, 10); g.moveTo(x + bw * 0.6 - 2, top - 14); g.lineTo(x + bw * 0.6 + 6, top - 20); g.lineTo(x + bw * 0.6 + 14, top - 14) } // château d'eau
      g.fill()
      for (let wy = top + 6; wy < L.base - 4; wy += 8 + li * 3) for (let wx = x + 4; wx < x + bw - 4; wx += 6 + li * 2) {
        if (Math.random() > L.win) continue
        g.fillStyle = Math.random() < 0.7 ? `rgba(255,${rnd(90, 150) | 0},70,${rnd(0.3, 0.75)})` : 'rgba(255,220,180,0.5)'
        g.fillRect(wx, wy, 2 + li, 2.5 + li)
      }
      x += bw + rnd(-4, 6)
    }
  })
  // cathédrale et sa rosace, au centre
  const cx = w * (land ? 0.36 : 0.3), cb = h * 0.62, ch = h * 0.26
  g.fillStyle = '#160403'
  g.fillRect(cx - ch * 0.25, cb - ch * 0.6, ch * 0.5, ch * 0.6)
  for (const s of [-1, 1]) { g.fillRect(cx + s * ch * 0.25 - ch * 0.06, cb - ch * 0.95, ch * 0.12, ch * 0.95); g.beginPath(); g.moveTo(cx + s * ch * 0.25 - ch * 0.07, cb - ch * 0.95); g.lineTo(cx + s * ch * 0.25, cb - ch * 1.25); g.lineTo(cx + s * ch * 0.25 + ch * 0.07, cb - ch * 0.95); g.fill() }
  g.beginPath(); g.moveTo(cx - ch * 0.25, cb - ch * 0.6); g.lineTo(cx, cb - ch * 0.8); g.lineTo(cx + ch * 0.25, cb - ch * 0.6); g.fill()
  g.fillStyle = 'rgba(255,120,60,0.35)'; g.beginPath(); g.arc(cx, cb - ch * 0.5, ch * 0.07, 0, TAU); g.fill()
  g.strokeStyle = 'rgba(30,6,4,0.9)'; g.lineWidth = 1
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; g.beginPath(); g.moveTo(cx, cb - ch * 0.5); g.lineTo(cx + Math.cos(a) * ch * 0.07, cb - ch * 0.5 + Math.sin(a) * ch * 0.07); g.stroke() }
  return c
}

// Le justicier debout, de trois quarts, cape tombante (contour sur 100×100, cape à part)
const BAT = [[46, 10], [44, 2], [47, 7], [50, 6], [53, 7], [56, 2], [54, 10], [55, 16], [53, 19], [60, 22], [63, 34], [62, 50], [58, 52], [57, 66], [58, 98], [52, 98], [50, 70], [48, 98], [42, 98], [43, 66], [42, 52], [38, 50], [37, 34], [40, 22], [47, 19], [45, 16]]

function batmanSetup(ctx, w, h) {
  const land = w > h
  const city = gothamLayers(w, h, land)
  // le viaduc du métro aérien (statique) et le premier plan : corniche + gargouille
  const vy = h * (land ? 0.47 : 0.56)
  const [front, fg] = layer(w, h)
  fg.fillStyle = '#0a0202'
  fg.fillRect(0, vy, w, h * 0.022)
  fg.strokeStyle = '#0a0202'; fg.lineWidth = 1.2
  fg.beginPath(); for (let x = 0; x < w; x += 14) { fg.moveTo(x, vy + h * 0.022); fg.lineTo(x + 14, vy + h * 0.05); fg.moveTo(x + 14, vy + h * 0.022); fg.lineTo(x, vy + h * 0.05) } fg.stroke()
  fg.fillRect(0, vy + h * 0.05, w, 3)
  for (let x = w * 0.05; x < w; x += w * 0.14) fg.fillRect(x, vy + h * 0.05, 7, h)
  fg.fillStyle = 'rgba(255,80,60,0.25)'; fg.fillRect(0, vy, w, 1)
  const ledgeY = h * (land ? 0.55 : 0.6), lx = w * (land ? 0.8 : 0.62)
  fg.fillStyle = '#060101'
  fg.beginPath(); fg.moveTo(lx, ledgeY); fg.lineTo(w, ledgeY - h * 0.01); fg.lineTo(w, h); fg.lineTo(lx + w * 0.06, h); fg.lineTo(lx + w * 0.03, ledgeY + h * 0.05); fg.closePath(); fg.fill()
  // gargouille : tête de bête qui dépasse de la corniche
  const gx = lx + w * 0.02, gy = ledgeY + h * 0.008, gs = h * 0.05
  fg.beginPath(); fg.moveTo(gx + gs, gy - gs * 0.2); fg.lineTo(gx - gs * 0.6, gy - gs * 0.35); fg.lineTo(gx - gs * 1.0, gy - gs * 0.1); fg.lineTo(gx - gs * 1.2, gy + gs * 0.05); fg.lineTo(gx - gs * 0.9, gy + gs * 0.25); fg.lineTo(gx - gs * 0.4, gy + gs * 0.3); fg.lineTo(gx + gs, gy + gs * 0.5); fg.fill()
  fg.beginPath(); fg.moveTo(gx - gs * 0.5, gy - gs * 0.33); fg.lineTo(gx - gs * 0.4, gy - gs * 0.7); fg.lineTo(gx - gs * 0.25, gy - gs * 0.3); fg.fill() // corne
  fg.strokeStyle = 'rgba(255,70,50,0.4)'; fg.lineWidth = 1
  fg.beginPath(); fg.moveTo(lx, ledgeY); fg.lineTo(w, ledgeY - h * 0.01); fg.moveTo(gx - gs * 0.6, gy - gs * 0.35); fg.lineTo(gx - gs * 1.0, gy - gs * 0.1); fg.lineTo(gx - gs * 1.2, gy + gs * 0.05); fg.stroke()
  // ── éléments animés ──
  const bs = h * (land ? 0.32 : 0.22), bk = bs / 100
  const bX = lx + w * (land ? 0.08 : 0.17) - 50 * bk, bY = ledgeY - h * 0.006 - 98 * bk
  const sigX = w * (land ? 0.6 : 0.55), sigY = h * (land ? 0.13 : 0.17), sigR = Math.min(w, h) * 0.13
  const beamSrc = [w * (land ? 0.5 : 0.4), h * 0.5]
  const [drop, dg] = layer(32, 32) // goutte sur l'objectif, pré-rendue
  const dgr = dg.createRadialGradient(16, 12, 1, 16, 16, 16)
  dgr.addColorStop(0, 'rgba(255,150,120,0.25)'); dgr.addColorStop(0.75, 'rgba(20,0,0,0.35)'); dgr.addColorStop(1, 'rgba(255,170,150,0.7)')
  dg.fillStyle = dgr; dg.beginPath(); dg.arc(16, 16, 15.5, 0, TAU); dg.fill()
  dg.fillStyle = 'rgba(255,225,210,0.8)'; dg.beginPath(); dg.arc(11, 10, 2.5, 0, TAU); dg.fill()
  const rain = Array.from({ length: 220 }, () => ({ x: rnd(w), y: rnd(h), l: rnd(12, 28), v: rnd(15, 24), a: rnd(0.1, 0.3) }))
  const drops = Array.from({ length: 10 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(4, 13), vy: 0, life: rnd(1.5) }))
  const flareS = glow('255,40,20'), mist = glow('170,30,20'), sigS = glow('255,190,160'), white = glow('255,235,220'), spark = glow('190,220,255')
  const flares = [0.12, 0.5, 0.9].map((x) => ({ x: x * w, p: rnd(TAU) }))
  const bats = Array.from({ length: 9 }, () => ({ a: rnd(TAU), r: rnd(0.8, 1.6), v: rnd(0.008, 0.016) * (Math.random() < 0.5 ? 1 : -1), p: rnd(TAU) }))
  const grain = grainLayer(0.1)
  let t = 0, train = null, nextTrain = 120, flash = 0, nextFlash = 260
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // éclairs de chaleur dans les nuages
      if (--nextFlash <= 0) { flash = 1; nextFlash = rnd(300, 600) }
      ctx.globalCompositeOperation = 'lighter'
      if (flash > 0.02) { ctx.globalAlpha = flash * 0.4; dot(ctx, sigS, w * 0.25, h * 0.08, w * 0.4); flash *= Math.random() < 0.2 ? 1.1 : 0.85; flash = Math.min(flash, 1) }
      // le signal dans les nuages, son faisceau depuis un toit
      const sw = Math.sin(t * 0.006) * 0.06
      const tx = sigX + Math.sin(t * 0.006) * w * 0.03, ty = sigY
      const ang = Math.atan2(ty - beamSrc[1], tx - beamSrc[0])
      const len = Math.hypot(tx - beamSrc[0], ty - beamSrc[1])
      ctx.save(); ctx.translate(beamSrc[0], beamSrc[1]); ctx.rotate(ang)
      const bm = ctx.createLinearGradient(0, 0, len, 0)
      bm.addColorStop(0, 'rgba(255,190,160,0.22)'); bm.addColorStop(1, 'rgba(255,170,140,0.05)')
      ctx.globalAlpha = 1; ctx.fillStyle = bm
      ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(len, -sigR * 0.55); ctx.lineTo(len, sigR * 0.55); ctx.lineTo(0, 3); ctx.fill()
      ctx.restore()
      ctx.globalAlpha = 0.5 + 0.05 * Math.sin(t * 0.05)
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(sw); ctx.scale(1, 0.55)
      dot(ctx, sigS, 0, 0, sigR * 1.3)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 0.6; ctx.fillStyle = '#2a0604'
      const s = sigR * 0.75 // chauve-souris au pochoir
      ctx.beginPath(); ctx.moveTo(0, -s * 0.12)
      ctx.lineTo(-s * 0.06, -s * 0.3); ctx.lineTo(-s * 0.1, -s * 0.12); ctx.quadraticCurveTo(-s * 0.45, -s * 0.4, -s, -s * 0.2)
      ctx.quadraticCurveTo(-s * 0.75, -s * 0.05, -s * 0.8, s * 0.25); ctx.quadraticCurveTo(-s * 0.55, s * 0.05, -s * 0.4, s * 0.3); ctx.quadraticCurveTo(-s * 0.25, s * 0.08, -s * 0.08, s * 0.35)
      ctx.lineTo(0, s * 0.5); ctx.lineTo(s * 0.08, s * 0.35); ctx.quadraticCurveTo(s * 0.25, s * 0.08, s * 0.4, s * 0.3); ctx.quadraticCurveTo(s * 0.55, s * 0.05, s * 0.8, s * 0.25)
      ctx.quadraticCurveTo(s * 0.75, -s * 0.05, s, -s * 0.2); ctx.quadraticCurveTo(s * 0.45, -s * 0.4, s * 0.1, -s * 0.12); ctx.lineTo(s * 0.06, -s * 0.3); ctx.closePath(); ctx.fill()
      ctx.restore()
      // chauves-souris qui tournoient autour du signal
      ctx.fillStyle = '#1a0302'
      for (const b of bats) {
        b.a += b.v
        const x = tx + Math.cos(b.a) * sigR * b.r * 1.4, y = ty + Math.sin(b.a) * sigR * b.r * 0.5
        const f = Math.sin(t * 0.5 + b.p) * 3
        ctx.beginPath(); ctx.moveTo(x - 6, y - f); ctx.lineTo(x, y + 1); ctx.lineTo(x + 6, y - f); ctx.lineTo(x, y - 1); ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.drawImage(city, 0, 0, w, h)
      // fumigènes rouges au pied des immeubles
      ctx.globalCompositeOperation = 'lighter'
      for (const f of flares) {
        const k = 0.7 + 0.3 * Math.sin(t * 0.4 + f.p) * Math.sin(t * 0.13 + f.p)
        ctx.globalAlpha = 0.5 * k; dot(ctx, flareS, f.x, vy - h * 0.02, 20)
        for (let j = 0; j < 5; j++) {
          ctx.globalAlpha = 0.07 * (1 - j / 5)
          dot(ctx, mist, f.x + Math.sin(t * 0.01 + j + f.p) * 30 + j * 10, vy - h * 0.03 - j * h * 0.05 - ((t * 0.4) % (h * 0.05)), 50 + j * 30)
        }
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // le métro aérien passe sur le viaduc
      if (!train && --nextTrain <= 0) train = { x: -w * 0.7, dir: 1 }
      if (train) {
        train.x += w * 0.008
        const cars = 5, cl = w * (land ? 0.13 : 0.24), th = h * 0.03
        for (let i = 0; i < cars; i++) {
          const x0 = train.x + i * (cl + 4)
          if (x0 > w || x0 + cl < 0) continue
          ctx.fillStyle = '#0c0303'; ctx.fillRect(x0, vy - th, cl, th)
          ctx.fillStyle = 'rgba(255,200,140,0.75)'
          for (let k = 6; k < cl - 8; k += 12) ctx.fillRect(x0 + k, vy - th * 0.75, 7, th * 0.35)
        }
        const head = train.x + cars * (cl + 4)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.6; dot(ctx, white, head, vy - th * 0.5, 10)
        ctx.globalAlpha = 0.15; ctx.drawImage(white, head, vy - th * 2, w * 0.25, th * 3)
        if (Math.random() < 0.25) { ctx.globalAlpha = 0.9; dot(ctx, spark, train.x + rnd(cars * cl), vy + 1, rnd(3, 7)) } // étincelles sur les rails
        ctx.globalAlpha = 0.25; ctx.fillStyle = 'rgb(255,190,130)'; ctx.fillRect(Math.max(0, train.x), vy + 1, cars * (cl + 4), 2)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        if (train.x > w * 1.05) { train = null; nextTrain = rnd(420, 700) }
      }
      blit(ctx, front)
      // le justicier, immobile, la cape agitée par le vent
      const k = bk, X = bX, Y = bY + Math.sin(t * 0.03) * 0.4
      const wind = Math.sin(t * 0.04) * 0.5 + Math.sin(t * 0.11) * 0.3
      ctx.fillStyle = '#040101'
      ctx.beginPath() // cape
      ctx.moveTo(X + 40 * k, Y + 21 * k)
      ctx.quadraticCurveTo(X + (28 - wind * 4) * k, Y + 60 * k, X + (30 + wind * 6) * k, Y + 99 * k)
      for (let i = 0; i <= 6; i++) ctx.lineTo(X + (30 + wind * 6 + i * (40 / 6) + wind * 3 * Math.sin(i + t * 0.2)) * k, Y + (99 - (i % 2) * 3 + Math.sin(t * 0.2 + i) * wind) * k)
      ctx.quadraticCurveTo(X + (74 + wind * 5) * k, Y + 60 * k, X + 60 * k, Y + 21 * k)
      ctx.closePath(); ctx.fill()
      ctx.beginPath(); BAT.forEach(([x, y], i) => (i ? ctx.lineTo(X + x * k, Y + y * k) : ctx.moveTo(X + x * k, Y + y * k))); ctx.closePath(); ctx.fill()
      ctx.strokeStyle = 'rgba(255,80,60,0.5)'; ctx.lineWidth = 1.2 // liseré de la ville en feu
      ctx.beginPath(); ctx.moveTo(X + 54 * k, Y + 10 * k); ctx.lineTo(X + 55 * k, Y + 16 * k); ctx.lineTo(X + 60 * k, Y + 22 * k); ctx.quadraticCurveTo(X + (74 + wind * 5) * k, Y + 60 * k, X + (70 + wind * 9) * k, Y + 97 * k); ctx.stroke()
      // pluie
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = 'rgb(255,175,160)'; ctx.lineWidth = 1
      for (const d of rain) {
        d.y += d.v; d.x -= d.v * 0.08
        if (d.y > h) { d.y = -d.l; d.x = rnd(w * 1.1) }
        ctx.globalAlpha = d.a
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.08, d.y - d.l); ctx.stroke()
      }
      ctx.globalCompositeOperation = 'source-over'
      // gouttes sur l'objectif
      for (const d of drops) {
        d.life += 0.002
        if (Math.random() < 0.01) d.vy = rnd(1, 4)
        d.y += d.vy; d.vy *= 0.92
        if (d.y - d.r > h || d.life > 1.6) { d.x = rnd(w); d.y = rnd(h * 0.8); d.r = rnd(4, 13); d.life = 0 }
        ctx.globalAlpha = Math.min(1, d.life * 4) * Math.min(1, (1.6 - d.life) * 3) * 0.55
        ctx.drawImage(drop, d.x - d.r, d.y - d.r, d.r * 2, d.r * 2)
      }
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
    destroy() { free(city, front, drop) },
  }
}

// ═════════════ Drive : le belvédère au-dessus de Los Angeles, la Chevelle, le blouson au scorpion ═════════════
function drivePalm(g, x, base, H, lean) {
  g.strokeStyle = '#050208'; g.lineCap = 'round'
  g.lineWidth = Math.max(2, H * 0.012)
  g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + lean * 0.3, base - H * 0.5, x + lean, base - H); g.stroke()
  const cx = x + lean, cy = base - H
  g.fillStyle = '#050208'
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + rnd(-0.1, 0.1), L = H * rnd(0.07, 0.1)
    const tx = cx + Math.cos(a) * L, ty = cy + Math.sin(a) * L * 0.5 + L * 0.5
    g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * L * 0.6, cy - L * 0.25, tx, ty); g.quadraticCurveTo(cx + Math.cos(a) * L * 0.5, cy, cx, cy + 2); g.fill()
  }
}

function driveSetup(ctx, w, h) {
  const land = w > h
  const hz = h * (land ? 0.29 : 0.37)
  const vx = w * 0.42
  const Z0 = 1.12, Z1 = 90
  const proj = (gx, gz) => [vx + (gx * w * 0.9) / gz, hz + ((h - hz) * Z0) / gz]
  const [city, g] = layer(w, h)
  const sodium = glow('255,165,80'), white = glow('235,235,255'), red = glow('255,40,40'), pink = glow('255,80,170'), gold = glow('255,200,90')
  // ciel : crépuscule rose qui s'éteint
  const sky = g.createLinearGradient(0, 0, 0, hz)
  sky.addColorStop(0, '#05030a'); sky.addColorStop(0.55, '#1c0a26'); sky.addColorStop(0.85, '#5a1a4a'); sky.addColorStop(1, '#a03a6a')
  g.fillStyle = sky; g.fillRect(0, 0, w, hz + 1)
  for (let i = 0; i < 70; i++) { g.globalAlpha = rnd(0.1, 0.5); g.fillStyle = '#fff'; g.fillRect(rnd(w), rnd(hz * 0.5), 1, 1) }
  g.globalAlpha = 1
  g.fillStyle = '#08040c'; g.fillRect(0, hz, w, h - hz)
  // collines lointaines
  g.fillStyle = '#120818'
  g.beginPath(); g.moveTo(0, hz + 2)
  for (let x = 0; x <= w; x += 20) g.lineTo(x, hz - Math.max(0, Math.sin(x / w * 5 + 1) * h * 0.025 + Math.sin(x / w * 13) * h * 0.008))
  g.lineTo(w, hz + 2); g.fill()
  // la nappe de lumières : rues en damier, quartiers sombres
  const N = Math.round(Math.min(12000, w * 10))
  for (let i = 0; i < N; i++) {
    let gz = Z0 * Math.exp(Math.random() * Math.log(Z1 / Z0))
    let gx = rnd(-0.7, 0.7) * gz
    if (Math.random() < 0.5) gx = Math.round(gx / 0.16) * 0.16 + rnd(-0.004, 0.004)
    else gz = Math.round(gz / 0.22) * 0.22 + rnd(-0.01, 0.01)
    if (gz < Z0) continue
    if (Math.sin(gx * 1.7 + 0.6) + Math.cos(gz * 0.35) > 1.6) continue
    const [x, y] = proj(gx, gz)
    if (x < -4 || x > w + 4 || y < hz) continue
    const fog = Math.min(1, (y - hz) / ((h - hz) * 0.12))
    const r = Math.max(0.5, 2.6 / Math.sqrt(gz))
    g.globalAlpha = rnd(0.35, 0.9) * (0.3 + 0.7 * fog)
    if (r < 1.1) { g.fillStyle = Math.random() < 0.82 ? '#ffb060' : '#e6e6ff'; g.fillRect(x, y, r, r) }
    else dot(g, Math.random() < 0.82 ? sodium : white, x, y, r * 2.2)
  }
  g.globalAlpha = 1
  const fwys = [(z) => 0.25 + Math.sin(z * 0.09) * 1.1, (z) => -0.9 + z * 0.06, (z) => 1.6 - z * 0.03]
  g.globalCompositeOperation = 'lighter'
  for (const f of fwys) {
    g.strokeStyle = 'rgba(255,150,70,0.22)'; g.lineWidth = 2
    g.beginPath()
    for (let z = Z0; z < Z1; z *= 1.02) { const [x, y] = proj(f(z), z); z === Z0 ? g.moveTo(x, y) : g.lineTo(x, y) }
    g.stroke()
  }
  g.globalCompositeOperation = 'source-over'
  // downtown : les tours au loin
  const blinks = []
  const towers = Array.from({ length: 16 }, () => ({ gx: rnd(-1.4, 0.2), gz: rnd(9, 16), hw: rnd(0.4, 1.6), bw: rnd(0.1, 0.24) })).sort((a, b) => b.gz - a.gz)
  for (const T of towers) {
    const [x, y] = proj(T.gx, T.gz)
    const sc = ((h - hz) * Z0) / T.gz
    const th = T.hw * sc * 0.9, tw = (T.bw * w * 0.9) / T.gz
    g.fillStyle = '#07040c'; g.fillRect(x - tw / 2, y - th, tw, th)
    g.fillStyle = 'rgba(200,215,255,0.38)'
    for (let wy = y - th + 3; wy < y - 2; wy += 3) for (let wx = x - tw / 2 + 1.5; wx < x + tw / 2 - 1; wx += 2.5) if (Math.random() < 0.2) g.fillRect(wx, wy, 1, 1.2)
    g.fillStyle = 'rgba(255,120,200,0.4)'; g.fillRect(x - tw / 2, y - th, tw, 1)
    blinks.push({ x, y: y - th - 1, p: rnd(TAU) })
  }
  // premier plan (statique) : la colline du belvédère, palmiers, rambarde, lampadaire
  const [front, fg] = layer(w, h)
  const hillY = h * (land ? 0.5 : 0.6)
  const hx0 = land ? w * 0.42 : w * 0.06
  fg.fillStyle = '#040206'
  fg.beginPath(); fg.moveTo(hx0, h); fg.quadraticCurveTo(hx0 + w * 0.04, hillY + h * 0.01, hx0 + w * 0.1, hillY); fg.lineTo(w, hillY - h * 0.02); fg.lineTo(w, h); fg.fill()
  fg.strokeStyle = 'rgba(255,100,180,0.25)'; fg.lineWidth = 1
  fg.beginPath(); fg.moveTo(hx0 + w * 0.1, hillY); fg.lineTo(w, hillY - h * 0.02); fg.stroke()
  fg.strokeStyle = '#040206'; fg.lineWidth = 1 // herbes sèches
  for (let i = 0; i < 160; i++) { const x = rnd(hx0 + w * 0.1, w), y = hillY - (x - hx0 - w * 0.1) / (w - hx0 - w * 0.1) * h * 0.02 + 1; fg.beginPath(); fg.moveTo(x, y); fg.lineTo(x + rnd(-3, 3), y - rnd(3, 9)); fg.stroke() }
  fg.fillStyle = '#040206' // rambarde
  const railY = hillY - h * 0.03
  for (let x = hx0 + w * 0.12; x < w; x += w * 0.05) fg.fillRect(x, railY, 2, h * 0.03)
  fg.fillRect(hx0 + w * 0.12, railY, w, 2)
  drivePalm(fg, w * (land ? 0.97 : 0.95), hillY, h * (land ? 0.78 : 0.62), -w * 0.02)
  drivePalm(fg, w * (land ? 0.91 : 0.84), hillY, h * (land ? 0.66 : 0.52), -w * 0.01)
  if (land) drivePalm(fg, w * 0.5, hillY + h * 0.03, h * 0.46, w * 0.01)
  const lampX = w * (land ? 0.56 : 0.24), lampY = hillY - h * 0.17
  fg.fillRect(lampX - 1.5, lampY, 3, hillY - lampY); fg.fillRect(lampX - 1.5, lampY, 14, 2.5)
  // la voiture garée, de trois quarts arrière, et le chauffeur debout à côté
  const cs = w * (land ? 0.17 : 0.34), cX = w * (land ? 0.68 : 0.5), cY = hillY - h * 0.012
  fg.fillStyle = '#07040a'
  fg.beginPath()
  fg.moveTo(cX - cs * 0.5, cY - cs * 0.06); fg.lineTo(cX - cs * 0.48, cY - cs * 0.17); fg.lineTo(cX - cs * 0.28, cY - cs * 0.2)
  fg.lineTo(cX - cs * 0.16, cY - cs * 0.31); fg.lineTo(cX + cs * 0.14, cY - cs * 0.31); fg.lineTo(cX + cs * 0.27, cY - cs * 0.2)
  fg.lineTo(cX + cs * 0.5, cY - cs * 0.18); fg.lineTo(cX + cs * 0.52, cY - cs * 0.06); fg.lineTo(cX + cs * 0.5, cY); fg.lineTo(cX - cs * 0.5, cY); fg.closePath(); fg.fill()
  fg.fillRect(cX - cs * 0.46, cY - 2, cs * 0.92, h * 0.035) // ombre sous la caisse
  fg.beginPath(); fg.arc(cX - cs * 0.32, cY, cs * 0.075, 0, TAU); fg.arc(cX + cs * 0.33, cY, cs * 0.075, 0, TAU); fg.fill()
  fg.fillStyle = 'rgba(120,60,120,0.25)' // vitres qui reflètent le ciel
  fg.beginPath(); fg.moveTo(cX - cs * 0.14, cY - cs * 0.29); fg.lineTo(cX + cs * 0.12, cY - cs * 0.29); fg.lineTo(cX + cs * 0.23, cY - cs * 0.2); fg.lineTo(cX - cs * 0.25, cY - cs * 0.2); fg.fill()
  fg.strokeStyle = 'rgba(255,140,200,0.5)'; fg.lineWidth = 1.2 // reflets chromés
  fg.beginPath(); fg.moveTo(cX - cs * 0.48, cY - cs * 0.17); fg.lineTo(cX - cs * 0.28, cY - cs * 0.2); fg.lineTo(cX - cs * 0.16, cY - cs * 0.31); fg.lineTo(cX + cs * 0.14, cY - cs * 0.31); fg.lineTo(cX + cs * 0.27, cY - cs * 0.2); fg.lineTo(cX + cs * 0.5, cY - cs * 0.18); fg.stroke()
  fg.strokeStyle = 'rgba(255,200,230,0.35)'; fg.beginPath(); fg.moveTo(cX - cs * 0.46, cY - cs * 0.09); fg.lineTo(cX + cs * 0.5, cY - cs * 0.1); fg.stroke()
  const tails = [[cX - cs * 0.47, cY - cs * 0.12], [cX + cs * 0.49, cY - cs * 0.12]]
  // le chauffeur, de dos, blouson clair
  const ds = cs * 0.42, dX = cX + cs * 0.66, dY = cY + cs * 0.075
  const dk = ds / 100, X = dX - 50 * dk, Y = dY - 100 * dk
  fg.fillStyle = '#06040a'
  fg.beginPath(); for (const [px, py] of [[42, 100], [43, 60], [56, 60], [58, 100], [52, 100], [50, 66], [48, 100]]) fg.lineTo(X + px * dk, Y + py * dk); fg.fill() // jambes
  const jk = fg.createLinearGradient(X + 30 * dk, 0, X + 70 * dk, 0)
  jk.addColorStop(0, '#1a1622'); jk.addColorStop(0.55, '#5a5266'); jk.addColorStop(1, '#201c28')
  fg.fillStyle = jk
  fg.beginPath(); for (const [px, py] of [[40, 62], [36, 28], [40, 22], [46, 20], [54, 20], [60, 22], [64, 28], [62, 62]]) fg.lineTo(X + px * dk, Y + py * dk); fg.fill()
  fg.fillStyle = '#06040a'
  fg.fillRect(X + 33 * dk, Y + 28 * dk, 5 * dk, 30 * dk); fg.fillRect(X + 62 * dk, Y + 28 * dk, 5 * dk, 30 * dk) // bras
  fg.beginPath(); fg.ellipse(X + 50 * dk, Y + 12 * dk, 6 * dk, 7.5 * dk, 0, 0, TAU); fg.fill() // tête
  fg.fillStyle = '#c8a050'; fg.beginPath(); fg.ellipse(X + 50 * dk, Y + 12 * dk, 6 * dk, 7.5 * dk, 0, Math.PI * 1.1, Math.PI * 1.9); fg.fill() // cheveux blonds
  fg.fillStyle = '#d8a840' // le scorpion doré dans le dos
  const sx0 = X + 50 * dk, sy0 = Y + 38 * dk
  fg.beginPath(); fg.ellipse(sx0, sy0, 3 * dk, 5 * dk, 0, 0, TAU); fg.fill()
  fg.strokeStyle = '#d8a840'; fg.lineWidth = 1.2 * dk
  fg.beginPath(); fg.moveTo(sx0, sy0 + 4 * dk); fg.quadraticCurveTo(sx0 + 1 * dk, sy0 + 12 * dk, sx0 + 4 * dk, sy0 + 10 * dk); fg.quadraticCurveTo(sx0 + 7 * dk, sy0 + 6 * dk, sx0 + 4 * dk, sy0 + 4 * dk); fg.stroke()
  fg.beginPath(); for (const s of [-1, 1]) { fg.moveTo(sx0 + s * 2 * dk, sy0 - 4 * dk); fg.quadraticCurveTo(sx0 + s * 6 * dk, sy0 - 9 * dk, sx0 + s * 3 * dk, sy0 - 10 * dk); for (let i = 0; i < 3; i++) { fg.moveTo(sx0 + s * 2.5 * dk, sy0 - 1 * dk + i * 2 * dk); fg.lineTo(sx0 + s * 6 * dk, sy0 + i * 2.5 * dk) } } fg.stroke()
  const cars = Array.from({ length: 160 }, () => ({ f: (Math.random() * 3) | 0, z: Z0 * Math.exp(Math.random() * Math.log(40)), dir: Math.random() < 0.5 ? 1 : -1, v: rnd(0.8, 1.2) }))
  const heli = { x: -0.2, p: 0 }
  const moths = Array.from({ length: 10 }, () => ({ a: rnd(TAU), r: rnd(4, 16), v: rnd(0.08, 0.2) }))
  const beamCone = coneSprite(h * 0.6, 0.06, '220,230,255', 0.4)
  const grain = grainLayer(0.09)
  let t = 0, pass = null, nextPass = 200
  return {
    draw(ctx, w, h) {
      t++
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      blit(ctx, city)
      ctx.globalCompositeOperation = 'lighter'
      for (const c of cars) {
        c.z *= 1 + c.dir * 0.0035 * c.v
        if (c.z > 45) c.z = Z0 * 1.02
        if (c.z < Z0) c.z = 44
        const [x, y] = proj(fwys[c.f](c.z) + c.dir * 0.012, c.z)
        ctx.globalAlpha = 0.8
        dot(ctx, c.dir > 0 ? red : white, x, y, Math.max(0.6, 3 / Math.sqrt(c.z)) * 2.4)
      }
      for (const b of blinks) { ctx.globalAlpha = Math.sin(t * 0.08 + b.p) > 0.6 ? 0.9 : 0.1; dot(ctx, red, b.x, b.y, 3) }
      // halo rose de la ville au-dessus de l'horizon
      ctx.globalAlpha = 0.2 + 0.03 * Math.sin(t * 0.01)
      ctx.drawImage(pink, -w * 0.2, hz - h * 0.18, w * 1.4, h * 0.34)
      // hélicoptère de police : projecteur qui balaie la ville
      heli.x += 0.0008; heli.p += 0.02
      if (heli.x > 1.3) heli.x = -0.3
      const hx = heli.x * w, hy = h * 0.2 + Math.sin(heli.p * 0.5) * 6
      const gx = hx + Math.sin(heli.p) * w * 0.08, gy = h * 0.62 + Math.cos(heli.p * 0.7) * h * 0.05
      drawCone(ctx, beamCone, hx, hy, Math.atan2(gy - hy, gx - hx), 0.6)
      ctx.save(); ctx.translate(gx, gy); ctx.scale(1, 0.35); ctx.globalAlpha = 0.22; dot(ctx, white, 0, 0, 40); ctx.restore()
      ctx.globalAlpha = 0.9; dot(ctx, white, hx, hy, 3)
      ctx.globalAlpha = t % 24 < 3 ? 1 : 0.15; dot(ctx, red, hx - 8, hy - 2, 4)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      blit(ctx, front)
      ctx.globalCompositeOperation = 'lighter'
      // feux arrière de la Chevelle, lampadaire, papillons de nuit, scorpion qui accroche la lumière
      for (const [x, y] of tails) { ctx.globalAlpha = 0.75; dot(ctx, red, x, y, 6); ctx.globalAlpha = 0.2; dot(ctx, red, x, y, 22) }
      ctx.globalAlpha = 0.6; dot(ctx, sodium, lampX + 11, lampY + 3, 9)
      ctx.globalAlpha = 0.16; dot(ctx, sodium, lampX + 8, lampY + h * 0.08, h * 0.1)
      for (const m of moths) {
        m.a += m.v
        ctx.globalAlpha = 0.6; dot(ctx, sodium, lampX + 11 + Math.cos(m.a) * m.r, lampY + 6 + Math.sin(m.a * 1.7) * m.r * 0.6, 1.5)
      }
      const glint = 0.5 + 0.5 * Math.sin(t * 0.03)
      ctx.globalAlpha = 0.25 + 0.4 * glint ** 4; dot(ctx, gold, sx0, sy0, 6 * dk)
      // des phares passent sur la route du belvédère et balaient la scène
      if (!pass && --nextPass <= 0) pass = { x: -w * 0.1, dir: 1 }
      if (pass) {
        pass.x += w * 0.012
        const py = hillY + h * 0.03
        ctx.globalAlpha = 0.7; dot(ctx, white, pass.x, py, 7); dot(ctx, white, pass.x - 14, py, 7)
        ctx.globalAlpha = 0.12; ctx.drawImage(white, pass.x, py - h * 0.04, w * 0.3, h * 0.08)
        const near = Math.max(0, 1 - Math.abs(pass.x - dX) / (w * 0.25))
        ctx.globalAlpha = 0.25 * near; dot(ctx, white, dX, dY - ds * 0.5, ds * 0.6)
        if (pass.x > w * 1.2) { pass = null; nextPass = rnd(360, 640) }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
    destroy() { free(city, front, beamCone) },
  }
}

// ═════════════ Le Jour où la Terre s'arrêta : la sphère dans Central Park, Gort, l'essaim ═════════════
// Gort : géant lisse, épaules larges, visière fendue (contour sur 100×100)
const GORT = [[47, 1], [53, 1], [56, 4], [57.5, 10], [57, 16], [55, 19], [64, 21], [72, 24], [77, 30], [79, 42], [78, 56], [76, 64], [73, 64], [72, 52], [70, 41], [67, 50], [65, 61], [66, 73], [64, 99], [55, 99], [53, 77], [47, 77], [45, 99], [36, 99], [34, 73], [35, 61], [33, 50], [30, 41], [28, 52], [27, 64], [24, 64], [22, 56], [21, 42], [23, 30], [28, 24], [36, 21], [45, 19], [43, 16], [42.5, 10], [44, 4]]

function dayEarthSetup(ctx, w, h) {
  const land = w > h
  const ground = h * (land ? 0.6 : 0.62)
  const cx = w * (land ? 0.64 : 0.56), cy = ground - h * (land ? 0.17 : 0.13)
  const R = Math.min(w, h) * (land ? 0.17 : 0.22)
  const grain = grainLayer(0.09)
  const [bgc, g] = layer(w, h)
  const sky = g.createLinearGradient(0, 0, 0, ground)
  sky.addColorStop(0, '#02050a'); sky.addColorStop(0.6, '#0a1626'); sky.addColorStop(1, '#1a2c46')
  g.fillStyle = sky; g.fillRect(0, 0, w, ground + 2)
  for (let i = 0; i < 90; i++) { g.globalAlpha = rnd(0.1, 0.5); g.fillStyle = '#dfeaff'; g.fillRect(rnd(w), rnd(ground * 0.5), 1, 1) }
  g.globalAlpha = 1
  // la ligne des gratte-ciel au bord du parc (fenêtres rares : la ville est évacuée)
  for (const [col, hh, base, win] of [['#0e1a2a', 0.3, ground - h * 0.03, 0.03], ['#08111d', 0.22, ground - h * 0.01, 0.05]]) {
    for (let x = -10; x < w + 10;) {
      const bw = rnd(18, 50), bh = rnd(0.25, 1) * h * hh
      g.fillStyle = col; g.fillRect(x, base - bh, bw, bh + h * 0.05)
      if (Math.random() < 0.12) { g.fillRect(x + bw * 0.4, base - bh - h * 0.04, bw * 0.2, h * 0.04); g.fillRect(x + bw * 0.48, base - bh - h * 0.07, 2, h * 0.03) }
      for (let wy = base - bh + 5; wy < base; wy += 6) for (let wx = x + 3; wx < x + bw - 3; wx += 5) if (Math.random() < win) { g.fillStyle = 'rgba(200,220,255,0.5)'; g.fillRect(wx, wy, 1.5, 2) }
      x += bw + rnd(0, 5)
    }
  }
  // les arbres du parc
  const tg = g.createLinearGradient(0, ground - h * 0.04, 0, h)
  tg.addColorStop(0, '#04080c'); tg.addColorStop(1, '#010204')
  g.fillStyle = tg; g.fillRect(0, ground, w, h - ground)
  for (let i = 0; i < 140; i++) { const x = rnd(-20, w + 20), y = ground + rnd(-h * 0.02, h * 0.06), r = rnd(14, 40); g.fillStyle = '#03070b'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill() }
  // canopée du premier plan, plus sombre
  const [front, fg] = layer(w, h)
  for (let i = 0; i < 70; i++) { const x = rnd(-20, w + 20), y = h * rnd(0.86, 1.02), r = rnd(30, 80); fg.fillStyle = '#010203'; fg.beginPath(); fg.arc(x, y, r, 0, TAU); fg.fill() }
  // chars et soldats minuscules autour de la sphère
  fg.fillStyle = '#020407'
  const units = []
  for (let i = 0; i < (land ? 9 : 6); i++) {
    const x = cx + (i - 4) * R * 0.55 + rnd(-10, 10), y = ground + h * rnd(0.03, 0.08)
    if (Math.abs(x - cx) < R * 0.6) continue
    if (i % 3 === 0) { fg.fillRect(x - 12, y - 6, 24, 6); fg.fillRect(x - 6, y - 10, 12, 5); fg.fillRect(x + 4, y - 9, 12, 2) } // char
    else for (let k = 0; k < 3; k++) { fg.fillRect(x + k * 6, y - 7, 2, 7); fg.fillRect(x + k * 6 + 0.2, y - 9, 1.6, 1.8) } // soldats
    units.push([x, y - 6])
  }
  // Gort
  const gs = h * (land ? 0.32 : 0.24), gk = gs / 100
  const gX = w * (land ? 0.88 : 0.86) - 50 * gk, gY = ground + h * 0.02 - 99 * gk
  fg.fillStyle = '#05080e'
  fg.beginPath(); GORT.forEach(([x, y], i) => (i ? fg.lineTo(gX + x * gk, gY + y * gk) : fg.moveTo(gX + x * gk, gY + y * gk))); fg.closePath(); fg.fill()
  fg.strokeStyle = 'rgba(160,200,255,0.35)'; fg.lineWidth = 1.2 // liseré de la sphère sur son flanc gauche
  fg.beginPath(); for (const i of [36, 35, 34, 33, 32, 31, 30]) { const [x, y] = GORT[i]; fg.lineTo(gX + x * gk, gY + y * gk) } fg.stroke()
  fg.beginPath(); for (const i of [0, 39, 38, 37]) { const [x, y] = GORT[i]; fg.lineTo(gX + x * gk, gY + y * gk) } fg.stroke()
  const visor = [gX + 50 * gk, gY + 9 * gk]
  // ── animés ──
  const halo = glow('150,195,255'), mistS = glow('200,220,255'), spark = glow('230,245,255'), red = glow('255,50,30'), redHot = glow('255,200,180'), white = glow('235,240,255')
  const blobs = ['120,200,255', '200,170,255', '140,255,230', '255,255,255', '90,140,255', '255,200,240'].map((c, i) => ({ s: glow(c), a: rnd(TAU), r: rnd(0.2, 0.55), sp: rnd(0.004, 0.009) * (i % 2 ? 1 : -1), size: rnd(0.55, 0.95) }))
  const mists = Array.from({ length: 14 }, () => ({ x: rnd(w), y: ground + rnd(-h * 0.04, h * 0.04), r: rnd(R * 0.8, R * 1.8), v: rnd(0.1, 0.3) }))
  const sparks = Array.from({ length: 40 }, () => ({ a: rnd(TAU), d: rnd(1.02, 1.5), p: rnd(TAU), v: rnd(0.002, 0.006) }))
  const searchC = coneSprite(h * 0.9, 0.05, '220,232,255', 0.3)
  const lights = (land ? [0.1, 0.3, 0.46, 0.78] : [0.08, 0.32, 0.72]).map((x, i) => ({ x: w * x, p: rnd(TAU), v: rnd(0.004, 0.008) * (i % 2 ? 1 : -1) }))
  const helis = [0, 1].map((i) => ({ a: rnd(TAU), r: R * (2 + i * 0.8), v: 0.004 + i * 0.002, y: cy - R * (1.3 + i * 0.5) }))
  const swarm = Array.from({ length: 180 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, on: false }))
  let t = 0, beam = 0, nextBeam = 280, sw = 0, nextSwarm = 500, swT = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      blit(ctx, bgc)
      ctx.globalCompositeOperation = 'lighter'
      // projecteurs de l'armée
      for (const L of lights) {
        L.p += L.v
        drawCone(ctx, searchC, L.x, ground + h * 0.02, -Math.PI / 2 + Math.sin(L.p) * 0.55, 0.5)
      }
      ctx.globalAlpha = 0.3 + 0.04 * Math.sin(t * 0.02)
      dot(ctx, halo, cx, cy, R * 3.4)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      // la sphère : nuages intérieurs qui tournent, bandes, ombre propre
      ctx.save()
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip()
      const base = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R)
      base.addColorStop(0, '#d8e8ff'); base.addColorStop(0.45, '#6c8cc0'); base.addColorStop(1, '#101a34')
      ctx.fillStyle = base; ctx.fillRect(cx - R, cy - R, R * 2, R * 2)
      ctx.globalCompositeOperation = 'lighter'
      for (const b of blobs) {
        b.a += b.sp
        ctx.globalAlpha = 0.22
        dot(ctx, b.s, cx + Math.cos(b.a) * R * b.r, cy + Math.sin(b.a * 1.3) * R * b.r, R * b.size)
      }
      ctx.lineWidth = R * 0.07
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = `rgba(235,245,255,${0.05 + 0.02 * Math.sin(t * 0.02 + i)})`
        ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.98, R * (0.12 + i * 0.16), t * 0.003 * (i % 2 ? 1 : -1) + i * 0.9, 0, TAU); ctx.stroke()
      }
      ctx.globalCompositeOperation = 'source-over'
      const sh = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.5, cx, cy, R * 1.05)
      sh.addColorStop(0, 'rgba(4,8,22,0)'); sh.addColorStop(1, 'rgba(4,8,22,0.6)')
      ctx.fillStyle = sh; ctx.fillRect(cx - R, cy - R, R * 2, R * 2)
      ctx.restore()
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = 'rgba(210,235,255,0.45)'; ctx.lineWidth = 1.2
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke()
      ctx.globalAlpha = 0.35; dot(ctx, white, cx - R * 0.4, cy - R * 0.45, R * 0.22) // reflet spéculaire
      for (const s of sparks) {
        s.a += s.v
        ctx.globalAlpha = Math.max(0, Math.sin(t * 0.05 + s.p)) * 0.6
        dot(ctx, spark, cx + Math.cos(s.a) * R * s.d, cy + Math.sin(s.a) * R * s.d, 2.5)
      }
      // brume bleutée sur le parc, la sphère s'y enfonce
      for (const m of mists) {
        m.x += m.v; if (m.x - m.r > w) m.x = -m.r
        ctx.globalAlpha = 0.07; dot(ctx, mistS, m.x, m.y, m.r)
      }
      // hélicoptères qui tournent autour
      ctx.globalCompositeOperation = 'source-over'
      for (const hl of helis) {
        hl.a += hl.v
        const x = cx + Math.cos(hl.a) * hl.r, y = hl.y + Math.sin(hl.a) * R * 0.15, s = Math.sin(hl.a) > 0 ? 1 : 0.7
        ctx.globalAlpha = 1; ctx.fillStyle = '#03060a'
        ctx.beginPath(); ctx.ellipse(x, y, 9 * s, 3.5 * s, 0, 0, TAU); ctx.fill(); ctx.fillRect(x - 20 * s, y - 1, 12 * s, 2)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = t % 26 < 4 ? 1 : 0.2; dot(ctx, red, x - 20 * s, y, 4)
        ctx.globalAlpha = 0.7; dot(ctx, white, x + 4, y + 3, 4)
        ctx.globalCompositeOperation = 'source-over'
      }
      ctx.globalAlpha = 1
      blit(ctx, front)
      ctx.globalCompositeOperation = 'lighter'
      // visière de Gort : elle pulse, puis s'ouvre et lâche son rayon
      if (!beam && --nextBeam <= 0) beam = 1
      let vis = 0.35 + 0.15 * Math.sin(t * 0.05)
      if (beam) {
        beam++
        const k = Math.min(1, beam / 20) * Math.min(1, (120 - beam) / 20)
        vis = 0.5 + 0.5 * k
        const ang = Math.PI * 0.78 + Math.sin(beam * 0.05) * 0.12
        const tx = visor[0] + Math.cos(ang) * w, ty = visor[1] + Math.sin(ang) * w
        for (const [lw, a] of [[10, 0.08], [4, 0.25], [1.5, 0.9]]) {
          ctx.strokeStyle = `rgba(255,${120 + a * 100},${90 + a * 100},${a * k})`; ctx.lineWidth = lw * (h / 900)
          ctx.beginPath(); ctx.moveTo(visor[0], visor[1]); ctx.lineTo(tx, ty); ctx.stroke()
        }
        for (const [ux, uy] of units) if (Math.random() < 0.05 * k) { ctx.globalAlpha = 0.8; dot(ctx, redHot, ux, uy, 8) }
        if (beam >= 120) { beam = 0; nextBeam = rnd(420, 700) }
      }
      ctx.globalAlpha = vis; dot(ctx, red, visor[0], visor[1], 9 * gk + 5)
      ctx.globalAlpha = Math.min(1, vis + 0.2); ctx.fillStyle = 'rgb(255,190,170)'
      ctx.fillRect(visor[0] - 5 * gk, visor[1] - 0.6 * gk, 10 * gk, 1.2 * gk)
      // l'essaim de nanites : il sort de Gort, tourbillonne au-dessus du parc, puis rentre
      if (!sw && --nextSwarm <= 0) { sw = 1; swT = 0; for (const p of swarm) { p.x = gX + rnd(25, 75) * gk; p.y = gY + rnd(20, 90) * gk; p.vx = rnd(-1, 1); p.vy = rnd(-1, 1); p.on = true } }
      if (sw) {
        swT++
        const back = swT > 420
        const ax = back ? gX + 50 * gk : cx - R * 1.8 + Math.cos(swT * 0.02) * R * 1.6
        const ay = back ? gY + 50 * gk : cy - R * 0.9 + Math.sin(swT * 0.03) * R * 0.6
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        ctx.fillStyle = '#05070b'
        let alive = 0
        for (const p of swarm) {
          if (!p.on) continue
          alive++
          p.vx += (ax - p.x) * 0.0015 + rnd(-0.25, 0.25); p.vy += (ay - p.y) * 0.0015 + rnd(-0.25, 0.25)
          p.vx *= 0.96; p.vy *= 0.96; p.x += p.vx; p.y += p.vy
          ctx.fillRect(p.x, p.y, 2, 2)
          if (back && Math.hypot(p.x - ax, p.y - ay) < gs * 0.25) p.on = false
        }
        ctx.globalCompositeOperation = 'lighter'
        for (let i = 0; i < 12; i++) { const p = swarm[(Math.random() * swarm.length) | 0]; if (p.on) { ctx.globalAlpha = 0.6; dot(ctx, spark, p.x, p.y, 2) } }
        if (swT > 700 || (back && alive < 4)) { sw = 0; nextSwarm = rnd(900, 1400); for (const p of swarm) p.on = false }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
    destroy() { free(bgc, front, searchC) },
  }
}

// ═════════════ Rendu ═════════════
const scene = (sky, setup, vignette, animations, extra = null) => (
  <div className="backdrop-layer" aria-hidden="true">
    {sky && <div className={sky} />}
    <CanvasLayer animate={animations} setup={setup} />
    {extra}
    <div className={vignette} />
  </div>
)

export function renderR7(theme, animations) {
  switch (theme) {
    case 'cinema': return scene(null, cinemaSetup, 'r7-cinema-vignette', animations)
    case 'synthwave': return scene(null, synthSetup, 'r7-synthwave-vignette', animations, <div className="r7-synthwave-scan" />)
    case 'streaming': return scene('r7-streaming-sky', streamSetup, 'r7-streaming-vignette', animations)
    case 'nostromo': return scene(null, alienSetup, 'r7-nostromo-vignette', animations)
    case 'thing': return scene(null, thingSetup, 'r7-thing-vignette', animations, <div className="r7-thing-frost" />)
    case 'wwz': return scene(null, wwzSetup, 'r7-wwz-vignette', animations)
    case 'percy': return scene('r7-percy-sky', percySetup, 'r7-percy-vignette', animations)
    case 'thebatman': return scene('r7-thebatman-sky', batmanSetup, 'r7-thebatman-vignette', animations)
    case 'drive': return scene(null, driveSetup, 'r7-drive-vignette', animations)
    case 'dayearth': return scene(null, dayEarthSetup, 'r7-dayearth-vignette', animations)
    default:
      return null
  }
}
