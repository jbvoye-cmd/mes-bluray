import CanvasLayer from './CanvasLayer'
import { glow, dot, grainLayer } from './ThemeBackdrop8'

// Série 11 : Gladiator (2000), First Man (2018)

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2

// ── Gladiator : le Colisée dans la lumière dorée, les blés d'Élysée, la main de Maximus ──

// Colisée vu de l'extérieur : arcades projetées sur un cylindre, mur extérieur en partie effondré
function colosseumSprite(W) {
  const H = Math.round(W * 0.5)
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  const tiers = [0.27, 0.25, 0.23, 0.17] // hauteurs relatives des 3 arcades + attique
  const stone = ['#3e220e', '#361d0c', '#2f190a', '#281508']
  const N = 36 // arcades sur la demi-circonférence visible
  let y = H
  tiers.forEach((th, ti) => {
    const bh = th * H
    y -= bh
    // l'attique et le 3e étage s'effondrent en pente vers la droite
    const ruin = (x) => (ti >= 2 ? Math.max(0, (x / W - (ti === 3 ? 0.42 : 0.68)) / 0.3) : 0)
    for (let i = 0; i < N; i++) {
      const a0 = -Math.PI / 2 + (i / N) * Math.PI, a1 = -Math.PI / 2 + ((i + 1) / N) * Math.PI
      const x0 = W / 2 + Math.sin(a0) * W / 2, x1 = W / 2 + Math.sin(a1) * W / 2
      const r = ruin((x0 + x1) / 2)
      if (r >= 1) continue
      const top = y + bh * Math.min(1, r) // la ruine abaisse le sommet
      const shade = Math.cos((a0 + a1) / 2) // faces de côté plus sombres
      g.fillStyle = stone[ti]
      g.globalAlpha = 0.75 + 0.25 * shade
      g.fillRect(x0, top, x1 - x0 + 0.6, y + bh - top)
      g.globalAlpha = 1
      // arche : lumière du couchant qui passe au travers
      const aw = (x1 - x0) * 0.62
      if (ti < 3 && aw > 2 && r < 0.4) {
        const ax = (x0 + x1) / 2 - aw / 2, ab = y + bh - bh * 0.06, at = y + bh * 0.3
        g.fillStyle = `rgba(255,${170 + ti * 15},${90 + ti * 20},${0.1 + 0.28 * shade})`
        g.beginPath(); g.moveTo(ax, ab); g.lineTo(ax, at + aw / 2); g.arc(ax + aw / 2, at + aw / 2, aw / 2, Math.PI, 0); g.lineTo(ax + aw, ab); g.fill()
      } else if (ti === 3 && r < 0.4 && i % 2 === 0) { // petites fenêtres de l'attique
        g.fillStyle = `rgba(255,210,150,${0.25 * shade})`
        g.fillRect((x0 + x1) / 2 - 1.5, y + bh * 0.35, 3, bh * 0.3)
      }
    }
    // corniche entre les étages
    g.fillStyle = 'rgba(40,20,8,0.6)'
    g.fillRect(0, y + bh - 2, W * (ti >= 2 ? (ti === 3 ? 0.62 : 0.88) : 1), 2)
  })
  return { c, W, H }
}

// Main de Maximus (contour sur 100×60, doigts vers la droite), effleurant les épis
const HAND = [[0, 38], [30, 32], [46, 26], [56, 20], [70, 16], [86, 15], [88, 19], [72, 22], [60, 25], [80, 26], [97, 28], [98, 32], [78, 32], [62, 32], [82, 36], [94, 39], [93, 43], [76, 41], [60, 38], [74, 46], [84, 50], [82, 54], [66, 49], [52, 44], [44, 47], [30, 50], [0, 58]]

function gladiatorSetup(ctx, w, h) {
  const land = w > h
  const col = colosseumSprite(Math.round(Math.min(w * (land ? 0.5 : 0.95), h * 0.9)))
  const cx = w * (land ? 0.72 : 0.62) - col.W / 2, cy = h * (land ? 0.66 : 0.62) - col.H
  const sun = glow('255,214,140'), gold = glow('255,196,110'), dust = glow('255,226,170'), red = glow('200,40,40')
  const fieldY = h * 0.72
  const stalks = Array.from({ length: Math.round(Math.min(260, w / 4)) }, () => {
    const z = Math.random()
    return { x: rnd(-20, w + 20), base: fieldY + z * (h - fieldY) * 1.1, len: h * (0.08 + z * 0.12), z, p: rnd(TAU), bend: 0 }
  }).sort((a, b) => a.z - b.z)
  const motes = Array.from({ length: 70 }, () => ({ x: rnd(w), y: rnd(h * 0.3, h), v: rnd(0.1, 0.35), r: rnd(1, 2.6), p: rnd(TAU) }))
  const petals = Array.from({ length: 16 }, () => ({ x: rnd(w), y: rnd(-h, 0), v: rnd(0.5, 1.1), a: rnd(TAU), s: rnd(3, 5.5) }))
  const birds = Array.from({ length: 5 }, (_, i) => ({ x: rnd(w), y: h * rnd(0.12, 0.3), v: rnd(0.4, 0.7), p: i }))
  const grain = grainLayer(0.06, true)
  // ciel, soleil et Colisée pré-rendus
  const bg = document.createElement('canvas'); bg.width = w; bg.height = h
  {
    const g = bg.getContext('2d')
    g.globalCompositeOperation = 'lighter'
    const sx = cx + col.W * 0.3, sy = cy + col.H * 0.55
    g.globalAlpha = 0.4; dot(g, sun, sx, sy, h * 0.6)
    g.globalAlpha = 0.9; dot(g, sun, sx, sy, h * 0.12)
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1
    // collines de Rome dans la brume
    for (const [yy, col2, amp] of [[0.6, 'rgba(120,70,35,0.55)', 0.03], [0.66, 'rgba(80,42,20,0.75)', 0.04]]) {
      g.fillStyle = col2; g.beginPath(); g.moveTo(0, h)
      for (let x = 0; x <= w; x += 20) g.lineTo(x, h * yy - Math.sin(x * 0.006 + yy * 9) * h * amp - Math.sin(x * 0.017) * h * amp * 0.4)
      g.lineTo(w, h); g.fill()
    }
    g.drawImage(col.c, cx, cy)
    // cyprès et pins parasols
    g.fillStyle = '#2a1608'
    for (let i = 0; i < 9; i++) {
      const x = rnd(w), base = h * 0.66 + rnd(0, h * 0.03)
      if (Math.random() < 0.5) { const s = h * rnd(0.06, 0.12); g.beginPath(); g.ellipse(x, base - s * 0.55, s * 0.09, s * 0.55, 0, 0, TAU); g.fill() }
      else { const s = h * rnd(0.04, 0.07); g.fillRect(x - 1.5, base - s, 3, s); g.beginPath(); g.ellipse(x, base - s, s * 0.7, s * 0.22, 0, 0, TAU); g.fill() }
    }
    // brume dorée au pied
    const hz = g.createLinearGradient(0, h * 0.55, 0, h * 0.75)
    hz.addColorStop(0, 'rgba(255,190,120,0)'); hz.addColorStop(1, 'rgba(255,180,110,0.28)')
    g.fillStyle = hz; g.fillRect(0, h * 0.55, w, h * 0.2)
  }
  const sx = cx + col.W * 0.3, sy = cy + col.H * 0.55
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(bg, 0, 0)
      // rayons de soleil qui tournent lentement
      ctx.globalCompositeOperation = 'lighter'
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.0006)
      for (let i = 0; i < 10; i++) {
        ctx.rotate(TAU / 10)
        ctx.globalAlpha = 0.035 + 0.02 * Math.sin(t * 0.01 + i)
        ctx.fillStyle = '#ffd49a'
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(h * 1.2, -h * 0.05); ctx.lineTo(h * 1.2, h * 0.05); ctx.fill()
      }
      ctx.restore()
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // oiseaux
      ctx.strokeStyle = 'rgba(40,20,10,0.7)'; ctx.lineWidth = 1.4
      for (const b of birds) {
        b.x += b.v; if (b.x > w + 20) { b.x = -20; b.y = h * rnd(0.12, 0.3) }
        const f = Math.sin(t * 0.2 + b.p) * 4
        ctx.beginPath(); ctx.moveTo(b.x - 7, b.y - f); ctx.quadraticCurveTo(b.x - 3, b.y - 3, b.x, b.y); ctx.quadraticCurveTo(b.x + 3, b.y - 3, b.x + 7, b.y - f); ctx.stroke()
      }
      // la main qui traverse les blés (cycle de 26 s)
      const cyc = (t % 780) / 780
      const hx = -w * 0.25 + cyc * w * 1.5, hy = fieldY + (h - fieldY) * 0.35 + Math.sin(cyc * TAU * 2) * h * 0.012
      const hs = h * (land ? 0.22 : 0.16) / 100
      // épis : du fond vers l'avant, la main passe au milieu
      ctx.lineCap = 'round'
      let handDrawn = false
      for (const s of stalks) {
        if (!handDrawn && s.z > 0.55) { drawHand(); handDrawn = true }
        const dx = s.x - hx - 70 * hs, dy = s.base - s.len - hy
        const near = Math.max(0, 1 - Math.hypot(dx, dy * 1.5) / (h * 0.09))
        s.bend += ((near * Math.sign(dx || 1) * 0.5) - s.bend) * 0.08
        const sway = Math.sin(t * 0.03 + s.p + s.x * 0.004) * 0.12 + s.bend
        const tx = s.x + Math.sin(sway) * s.len, ty = s.base - Math.cos(sway) * s.len
        const k = 0.35 + s.z * 0.65
        ctx.strokeStyle = `rgba(${Math.round(70 + 90 * k)},${Math.round(45 + 60 * k)},${Math.round(15 + 20 * k)},1)`
        ctx.lineWidth = 0.8 + s.z * 1.4
        ctx.beginPath(); ctx.moveTo(s.x, s.base); ctx.quadraticCurveTo(s.x, s.base - s.len * 0.5, tx, ty); ctx.stroke()
        // épi de grains, bord éclairé
        ctx.save(); ctx.translate(tx, ty); ctx.rotate(sway)
        ctx.fillStyle = `rgba(${Math.round(150 + 90 * k)},${Math.round(100 + 70 * k)},${Math.round(30 + 30 * k)},1)`
        ctx.beginPath(); ctx.ellipse(0, -s.len * 0.09, 1.2 + s.z * 2.4, s.len * 0.11, 0, 0, TAU); ctx.fill()
        ctx.strokeStyle = 'rgba(255,220,150,0.5)'; ctx.lineWidth = 0.6
        ctx.beginPath(); ctx.moveTo(0, -s.len * 0.2); ctx.lineTo(-3, -s.len * 0.34); ctx.moveTo(0, -s.len * 0.2); ctx.lineTo(3, -s.len * 0.33); ctx.stroke()
        ctx.restore()
      }
      if (!handDrawn) drawHand()
      function drawHand() {
        ctx.save(); ctx.translate(hx, hy - 30 * hs)
        ctx.fillStyle = '#2a170b'
        ctx.beginPath(); HAND.forEach(([x, y], i) => (i ? ctx.lineTo(x * hs, y * hs) : ctx.moveTo(x * hs, y * hs))); ctx.closePath(); ctx.fill()
        ctx.fillStyle = '#1a0e06'; ctx.fillRect(-10 * hs, 34 * hs, 22 * hs, 22 * hs) // protège-bras de cuir
        ctx.strokeStyle = 'rgba(255,200,130,0.55)'; ctx.lineWidth = Math.max(1, 1.2 * hs) // liseré doré sur le dessus
        ctx.beginPath(); for (let i = 0; i < 10; i++) { const [x, y] = HAND[i]; i ? ctx.lineTo(x * hs, y * hs) : ctx.moveTo(x * hs, y * hs) } ctx.stroke()
        ctx.restore()
      }
      // poussière d'or et pétales de rose
      ctx.globalCompositeOperation = 'lighter'
      for (const m of motes) {
        m.x += m.v; m.y -= m.v * 0.3 + Math.sin(t * 0.02 + m.p) * 0.2
        if (m.x > w || m.y < h * 0.2) { m.x = rnd(-20, w * 0.5); m.y = rnd(h * 0.4, h) }
        ctx.globalAlpha = 0.45 + 0.3 * Math.sin(t * 0.05 + m.p); dot(ctx, dust, m.x, m.y, m.r * 2.4)
      }
      ctx.globalAlpha = 0.25; dot(ctx, gold, sx, sy, h * 0.3 + Math.sin(t * 0.02) * h * 0.02)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      for (const q of petals) {
        q.y += q.v; q.x += Math.sin(t * 0.02 + q.a) * 0.9 + 0.3; q.a += 0.035
        if (q.y > h + 10) { q.y = -10; q.x = rnd(w) }
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.scale(1, Math.abs(Math.sin(q.a * 1.3)) * 0.6 + 0.4)
        ctx.fillStyle = 'rgba(170,22,30,0.85)'; ctx.beginPath(); ctx.ellipse(0, 0, q.s, q.s * 0.65, 0, 0, TAU); ctx.fill()
        ctx.fillStyle = 'rgba(230,80,80,0.5)'; ctx.beginPath(); ctx.ellipse(-q.s * 0.25, -q.s * 0.15, q.s * 0.4, q.s * 0.25, 0, 0, TAU); ctx.fill()
        ctx.restore()
      }
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.06; dot(ctx, red, w * 0.1, h * 0.9, h * 0.3) // braise rouge au coin
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ── First Man : Mer de la Tranquillité, le module lunaire, la Terre dans le noir ──

function moonSurface(w, h, horizon) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d')
  // sol : dégradé gris, plus clair vers l'horizon (le soleil rase)
  const gr = g.createLinearGradient(0, horizon, 0, h)
  gr.addColorStop(0, '#6a6864'); gr.addColorStop(0.2, '#44423f'); gr.addColorStop(1, '#121211')
  g.fillStyle = gr
  g.beginPath(); g.moveTo(0, h)
  for (let x = 0; x <= w; x += 12) g.lineTo(x, horizon + Math.sin(x * 0.004) * h * 0.012 + Math.sin(x * 0.013) * h * 0.004)
  g.lineTo(w, h); g.fill()
  // cratères en perspective : ombre côté soleil (gauche), rebord éclairé à droite
  for (let i = 0; i < 70; i++) {
    const zz = Math.random() ** 1.6
    const y = horizon + 6 + zz * (h - horizon), rx = (4 + zz * 60) * rnd(0.5, 1.4), ry = rx * (0.12 + zz * 0.25)
    const x = rnd(w)
    g.fillStyle = `rgba(10,10,10,${0.35 + zz * 0.25})`
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill()
    g.strokeStyle = `rgba(220,218,210,${0.2 + zz * 0.2})`; g.lineWidth = 0.8 + zz * 1.5
    g.beginPath(); g.ellipse(x + rx * 0.08, y, rx, ry, 0, -0.6, Math.PI * 0.6); g.stroke()
  }
  // régolithe : poussière fine
  for (let i = 0; i < 2500; i++) {
    const y = horizon + Math.random() ** 1.3 * (h - horizon)
    g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.12)'
    g.fillRect(rnd(w), y, 1 + (y - horizon) / h * 2, 1)
  }
  // rochers avec ombres portées longues vers la droite
  for (let i = 0; i < 18; i++) {
    const zz = Math.random(); const y = horizon + 8 + zz * (h - horizon) * 0.9, r = 2 + zz * 14, x = rnd(w)
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.beginPath(); g.ellipse(x + r * 2.2, y + r * 0.2, r * 2.4, r * 0.35, 0, 0, TAU); g.fill()
    g.fillStyle = '#6e6c68'; g.beginPath(); g.ellipse(x, y - r * 0.3, r, r * 0.6, 0, Math.PI, 0); g.fill()
    g.fillStyle = '#b8b6ae'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.4, r * 0.5, r * 0.3, 0, Math.PI, 0); g.fill()
  }
  return c
}

// Module lunaire « Eagle » posé : étage de descente en feuille d'or, étage de remontée anguleux
function lemSprite(S) {
  const c = document.createElement('canvas'); c.width = Math.round(S * 1.6); c.height = Math.round(S * 1.3)
  const g = c.getContext('2d'); const ox = c.width / 2, base = c.height - S * 0.05
  g.lineCap = 'round'; g.lineJoin = 'round'
  // jambes et patins
  g.strokeStyle = '#c8c4b8'; g.lineWidth = S * 0.025
  for (const d of [-1, 1]) {
    g.beginPath(); g.moveTo(ox + d * S * 0.28, base - S * 0.42); g.lineTo(ox + d * S * 0.62, base - S * 0.04); g.stroke()
    g.beginPath(); g.moveTo(ox + d * S * 0.3, base - S * 0.26); g.lineTo(ox + d * S * 0.56, base - S * 0.1); g.stroke()
    g.fillStyle = '#a8a49a'; g.beginPath(); g.ellipse(ox + d * S * 0.62, base - S * 0.02, S * 0.08, S * 0.025, 0, 0, TAU); g.fill()
  }
  // étage de descente octogonal : feuille d'or froissée
  const dg = g.createLinearGradient(ox - S * 0.35, 0, ox + S * 0.35, 0)
  dg.addColorStop(0, '#f6d878'); dg.addColorStop(0.45, '#c8901e'); dg.addColorStop(1, '#5a3a08')
  g.fillStyle = dg; g.fillRect(ox - S * 0.34, base - S * 0.5, S * 0.68, S * 0.26)
  for (let i = 0; i < 40; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,240,180,0.35)' : 'rgba(80,40,0,0.3)'; g.fillRect(ox - S * 0.34 + rnd(S * 0.66), base - S * 0.5 + rnd(S * 0.24), rnd(2, 6), rnd(1, 3)) }
  // échelle
  g.strokeStyle = '#d8d4c8'; g.lineWidth = S * 0.012
  g.beginPath(); g.moveTo(ox - S * 0.06, base - S * 0.24); g.lineTo(ox - S * 0.14, base - S * 0.06); g.moveTo(ox + S * 0.04, base - S * 0.24); g.lineTo(ox - S * 0.04, base - S * 0.06); g.stroke()
  // étage de remontée : facettes grises, hublot triangulaire, antennes
  g.fillStyle = '#d6d4cc'
  g.beginPath(); g.moveTo(ox - S * 0.3, base - S * 0.5); g.lineTo(ox - S * 0.32, base - S * 0.72); g.lineTo(ox - S * 0.16, base - S * 0.9); g.lineTo(ox + S * 0.2, base - S * 0.9); g.lineTo(ox + S * 0.32, base - S * 0.74); g.lineTo(ox + S * 0.3, base - S * 0.5); g.fill()
  g.fillStyle = '#7e7c76' // côté à l'ombre
  g.beginPath(); g.moveTo(ox + S * 0.1, base - S * 0.5); g.lineTo(ox + S * 0.12, base - S * 0.9); g.lineTo(ox + S * 0.2, base - S * 0.9); g.lineTo(ox + S * 0.32, base - S * 0.74); g.lineTo(ox + S * 0.3, base - S * 0.5); g.fill()
  g.fillStyle = '#1a1a22'; g.beginPath(); g.moveTo(ox - S * 0.2, base - S * 0.66); g.lineTo(ox - S * 0.08, base - S * 0.78); g.lineTo(ox - S * 0.08, base - S * 0.66); g.fill()
  g.fillStyle = '#3a3a40'; g.fillRect(ox - S * 0.04, base - S * 0.64, S * 0.1, S * 0.12) // écoutille
  g.strokeStyle = '#e8e6de'; g.lineWidth = S * 0.012
  g.beginPath(); g.moveTo(ox + S * 0.18, base - S * 0.9); g.lineTo(ox + S * 0.26, base - S * 1.08); g.moveTo(ox - S * 0.1, base - S * 0.9); g.lineTo(ox - S * 0.14, base - S * 1.02); g.stroke()
  g.fillStyle = '#e8e6de'; g.beginPath(); g.arc(ox + S * 0.26, base - S * 1.1, S * 0.04, 0, TAU); g.fill()
  // ombre portée longue sur le sol
  g.fillStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.ellipse(ox + S * 0.6, base, S * 0.75, S * 0.05, 0, 0, TAU); g.fill()
  return c
}

function earthSprite(R) {
  const c = document.createElement('canvas'); c.width = c.height = Math.round(R * 2.6)
  const g = c.getContext('2d'); const o = c.width / 2
  g.globalCompositeOperation = 'lighter'
  const halo = g.createRadialGradient(o, o, R * 0.9, o, o, R * 1.3)
  halo.addColorStop(0, 'rgba(90,150,255,0.35)'); halo.addColorStop(1, 'rgba(90,150,255,0)')
  g.fillStyle = halo; g.fillRect(0, 0, c.width, c.height)
  g.globalCompositeOperation = 'source-over'
  g.save(); g.beginPath(); g.arc(o, o, R, 0, TAU); g.clip()
  const oc = g.createRadialGradient(o - R * 0.35, o - R * 0.3, R * 0.1, o, o, R)
  oc.addColorStop(0, '#3a78c8'); oc.addColorStop(0.7, '#1a4488'); oc.addColorStop(1, '#0c2450')
  g.fillStyle = oc; g.fillRect(0, 0, c.width, c.height)
  // continents brun-vert, discrets sous les nuages
  for (let i = 0; i < 5; i++) {
    const x0 = o + rnd(-0.6, 0.5) * R, y0 = o + rnd(-0.6, 0.6) * R
    g.fillStyle = i % 2 ? 'rgba(120,110,70,0.8)' : 'rgba(80,100,60,0.8)'
    g.beginPath()
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU, r = R * rnd(0.12, 0.3); g.lineTo(x0 + Math.cos(a) * r, y0 + Math.sin(a) * r * 0.8) }
    g.fill()
  }
  // nuages en bandes et tourbillons
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${rnd(0.25, 0.7)})`; g.beginPath(); g.ellipse(o + rnd(-R, R), o + rnd(-R, R), R * rnd(0.05, 0.22), R * rnd(0.015, 0.05), rnd(-0.5, 0.5), 0, TAU); g.fill() }
  // limbe atmosphérique
  const lb = g.createRadialGradient(o, o, R * 0.8, o, o, R)
  lb.addColorStop(0, 'rgba(140,190,255,0)'); lb.addColorStop(1, 'rgba(140,190,255,0.45)')
  g.fillStyle = lb; g.fillRect(0, 0, c.width, c.height)
  // terminateur : la Terre est à moitié dans la nuit
  const sh = g.createLinearGradient(o - R * 0.2, 0, o + R * 0.5, 0)
  sh.addColorStop(0, 'rgba(0,0,6,0)'); sh.addColorStop(1, 'rgba(0,0,6,0.96)')
  g.fillStyle = sh; g.fillRect(0, 0, c.width, c.height)
  g.restore()
  return c
}

// Astronaute (silhouette sur 100×100, de profil vers la droite), sac PLSS sur le dos
function drawAstro(g, x, y, s, step, visor) {
  const k = s / 100
  g.save(); g.translate(x, y - 100 * k)
  const leg = Math.sin(step) * 10, legB = -leg
  g.fillStyle = '#e6e4dc'
  g.strokeStyle = '#e6e4dc'; g.lineCap = 'round'; g.lineWidth = 13 * k
  g.beginPath(); g.moveTo(48 * k, 62 * k); g.lineTo((46 + legB) * k, 96 * k); g.stroke() // jambe arrière
  g.fillStyle = '#9e9c94'; g.beginPath(); g.ellipse((48 + legB) * k, 97 * k, 9 * k, 4 * k, 0, 0, TAU); g.fill()
  g.fillStyle = '#e6e4dc'
  g.fillRect(28 * k, 22 * k, 16 * k, 34 * k) // sac de survie
  g.beginPath(); g.ellipse(52 * k, 44 * k, 17 * k, 23 * k, 0, 0, TAU); g.fill() // torse
  g.beginPath(); g.arc(56 * k, 18 * k, 13 * k, 0, TAU); g.fill() // casque
  g.beginPath(); g.moveTo(52 * k, 60 * k); g.lineTo((56 + leg) * k, 96 * k); g.stroke() // jambe avant
  g.fillStyle = '#9e9c94'; g.beginPath(); g.ellipse((59 + leg) * k, 97 * k, 9 * k, 4 * k, 0, 0, TAU); g.fill()
  g.lineWidth = 9 * k; g.strokeStyle = '#d4d2ca'
  g.beginPath(); g.moveTo(58 * k, 34 * k); g.lineTo((66 - leg * 0.4) * k, 54 * k); g.stroke() // bras
  // visière dorée qui reflète
  const vg = g.createLinearGradient(56 * k, 8 * k, 70 * k, 26 * k)
  vg.addColorStop(0, '#f8dc80'); vg.addColorStop(0.5, '#a8701a'); vg.addColorStop(1, '#3a2408')
  g.fillStyle = vg; g.beginPath(); g.ellipse(61 * k, 18 * k, 8 * k, 9 * k, 0.2, 0, TAU); g.fill()
  g.fillStyle = `rgba(255,255,240,${0.4 + visor * 0.6})`; g.beginPath(); g.ellipse(63 * k, 14 * k, 2.4 * k, 1.6 * k, -0.4, 0, TAU); g.fill()
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(28 * k, 22 * k, 4 * k, 34 * k) // ombre du sac
  g.restore()
}

function firstManSetup(ctx, w, h) {
  const land = w > h
  const horizon = h * (land ? 0.62 : 0.6)
  const ground = moonSurface(w, h, horizon)
  const lemS = h * (land ? 0.2 : 0.15)
  const lem = lemSprite(lemS)
  const lx = w * (land ? 0.82 : 0.78) - lem.width / 2, ly = horizon + h * 0.06 - lem.height
  const ER = Math.min(w, h) * (land ? 0.075 : 0.07)
  const earth = earthSprite(ER)
  const ex = w * (land ? 0.62 : 0.5), ey = h * (land ? 0.26 : 0.44)
  const star = glow('220,230,255'), white = glow('255,255,250'), sunG = glow('255,250,235')
  const stars = Array.from({ length: 160 }, () => ({ x: rnd(w), y: rnd(horizon), r: rnd(0.4, 1.3), p: rnd(TAU) }))
  const grain = grainLayer(0.09, false)
  let t = 0, dust = [], csm = null, nextCsm = 200
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // étoiles très discrètes (l'éclat du sol les efface presque)
      ctx.globalCompositeOperation = 'lighter'
      for (const s of stars) { ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 0.03 + s.p); dot(ctx, star, s.x, s.y, s.r * 2.2) }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // la Terre, qui tourne doucement sur elle-même (respiration du halo)
      ctx.drawImage(earth, ex - earth.width / 2, ey - earth.height / 2)
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.08 + 0.03 * Math.sin(t * 0.02)
      dot(ctx, white, ex - ER * 0.3, ey, ER * 1.6)
      // Columbia passe en orbite : un point qui brille et traverse
      if (!csm && --nextCsm <= 0) csm = { x: -10, y: h * rnd(0.08, 0.3), v: rnd(0.6, 1) }
      if (csm) {
        csm.x += csm.v; ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 0.3); dot(ctx, white, csm.x, csm.y, 5)
        if (csm.x > w + 10) { csm = null; nextCsm = Math.round(rnd(400, 700)) }
      }
      // éclat du soleil rasant, hors champ à gauche
      ctx.globalAlpha = 0.18; dot(ctx, sunG, -w * 0.05, horizon - h * 0.08, h * 0.5)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(ground, 0, 0)
      ctx.globalAlpha = 0.85; ctx.drawImage(lem, lx, ly); ctx.globalAlpha = 1
      // reflets qui courent sur la feuille d'or
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.04)
      dot(ctx, glow('255,220,140'), lx + lem.width * (0.4 + 0.12 * Math.sin(t * 0.013)), ly + lem.height * 0.6, lemS * 0.08)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // l'astronaute marche par bonds lents (gravité lunaire) devant le module
      const cyc = (t % 1500) / 1500
      const ax = w * (land ? 0.5 : 0.3) + cyc * w * (land ? 0.18 : 0.22)
      const bound = Math.abs(Math.sin(t * 0.045))
      const ay = horizon + h * 0.035 - bound * h * 0.018
      const as = h * (land ? 0.085 : 0.06)
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.ellipse(ax + as * 0.55, horizon + h * 0.035 + 2, as * 0.5, as * 0.04, 0, 0, TAU); ctx.fill()
      drawAstro(ctx, ax - as / 2, ay, as, t * 0.045, Math.max(0, Math.sin(t * 0.02)) ** 8)
      // poussière soulevée à chaque appui : paraboles nettes, sans air
      if (bound < 0.06 && t % 2 === 0) for (let i = 0; i < 6; i++) dust.push({ x: ax + as * 0.1, y: horizon + h * 0.035, vx: rnd(-1.2, 1.6), vy: -rnd(0.8, 2.2), l: 90 })
      ctx.fillStyle = 'rgba(200,198,190,0.8)'
      dust = dust.filter((d) => { d.x += d.vx; d.y += d.vy; d.vy += 0.035; return d.l-- > 0 && d.y <= horizon + h * 0.035 + 1 })
      for (const d of dust) ctx.fillRect(d.x, d.y, 1.6, 1.6)
      // vignette de hublot + grain 16 mm
      grain(ctx, w, h)
    },
  }
}

export function renderSeries11(theme, animations) {
  switch (theme) {
    case 'gladiator':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="gl-sky" />
          <CanvasLayer animate={animations} setup={gladiatorSetup} />
          <div className="gl-vignette" />
        </div>
      )
    case 'firstman':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="fm-sky" />
          <CanvasLayer animate={animations} setup={firstManSetup} />
          <div className="fm-vignette" />
        </div>
      )
    default:
      return null
  }
}
