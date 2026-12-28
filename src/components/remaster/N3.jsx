import CanvasLayer from '../CanvasLayer'
import { glow, dot, grainLayer } from '../ThemeBackdrop8'
import './n3.css'

// Nouveaux thèmes, lot N3 : Twisters (2024)

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2
const lerp = (a, b, k) => a + (b - a) * k

/** Canvas hors écran (taille CSS) + son contexte */
function mk(w, h) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d')]
}

// ═════════════ Twisters (2024) : coucher de soleil doré, supercellule « vaisseau-mère »,
// tornade multi-vortex, convoi de pick-ups qui fonce sur la route droite à travers les blés ═════════════

/** Pick-up de chasseurs vu de dos : benne, cabine, rampe de gyrophares, antennes, radar sur le toit */
function pickupSprite(S) {
  const W = S, H = S * 0.95
  const [c, g] = mk(W, H)
  const body = '#120c08'
  g.fillStyle = body
  // antennes fouets
  g.strokeStyle = body; g.lineWidth = Math.max(1, S * 0.012)
  g.beginPath(); g.moveTo(W * 0.2, H * 0.3); g.lineTo(W * 0.14, H * 0.02); g.moveTo(W * 0.78, H * 0.3); g.lineTo(W * 0.86, H * 0.05); g.stroke()
  // radar / anémomètre sur le toit
  g.fillRect(W * 0.47, H * 0.14, W * 0.06, H * 0.12)
  g.beginPath(); g.ellipse(W * 0.5, H * 0.13, W * 0.12, H * 0.04, 0, 0, TAU); g.fill()
  // cabine
  g.beginPath()
  g.moveTo(W * 0.16, H * 0.5); g.lineTo(W * 0.22, H * 0.3); g.quadraticCurveTo(W * 0.5, H * 0.26, W * 0.78, H * 0.3); g.lineTo(W * 0.84, H * 0.5); g.closePath(); g.fill()
  // rampe de feux sur le toit
  g.fillRect(W * 0.26, H * 0.26, W * 0.48, H * 0.04)
  // lunette arrière : reflet du couchant
  const lg = g.createLinearGradient(0, H * 0.33, 0, H * 0.47)
  lg.addColorStop(0, 'rgba(255,170,90,0.55)'); lg.addColorStop(1, 'rgba(120,50,20,0.35)')
  g.fillStyle = lg
  g.beginPath(); g.moveTo(W * 0.25, H * 0.47); g.lineTo(W * 0.29, H * 0.34); g.lineTo(W * 0.71, H * 0.34); g.lineTo(W * 0.75, H * 0.47); g.closePath(); g.fill()
  // benne / hayon
  g.fillStyle = body
  g.fillRect(W * 0.04, H * 0.48, W * 0.92, H * 0.3)
  // matériel dans la benne (caisses, sondes)
  g.fillRect(W * 0.1, H * 0.42, W * 0.18, H * 0.08); g.fillRect(W * 0.7, H * 0.4, W * 0.2, H * 0.1)
  // pare-chocs et roues
  g.fillStyle = '#0a0705'
  g.fillRect(W * 0.02, H * 0.76, W * 0.96, H * 0.07)
  g.fillRect(W * 0.05, H * 0.8, W * 0.17, H * 0.15); g.fillRect(W * 0.78, H * 0.8, W * 0.17, H * 0.15)
  // liserés dorés (contre-jour du soleil sur les arêtes)
  g.strokeStyle = 'rgba(255,170,80,0.45)'; g.lineWidth = Math.max(1, S * 0.012)
  g.beginPath(); g.moveTo(W * 0.04, H * 0.485); g.lineTo(W * 0.96, H * 0.485); g.moveTo(W * 0.26, H * 0.26); g.lineTo(W * 0.74, H * 0.26); g.stroke()
  g.strokeStyle = 'rgba(255,150,70,0.18)'
  g.beginPath(); g.moveTo(W * 0.06, H * 0.62); g.lineTo(W * 0.94, H * 0.62); g.stroke() // pli du hayon
  return c
}

function twistersSetup(ctx, w, h) {
  const land = w > h
  const m = Math.min(w, h)
  const gy = h * (land ? 0.7 : 0.72) // horizon
  const cb = gy * (land ? 0.5 : 0.56) // base de la supercellule
  const fx0 = w * (land ? 0.73 : 0.68) // axe de la tornade
  const sx = w * (land ? 0.3 : 0.2), sy = gy - m * 0.012 // soleil posé sur l'horizon, sous la base de l'orage

  // ── ciel pré-rendu : masse de la supercellule, striures en spirale éclairées par le couchant, rayons
  const [sky, s] = mk(w, gy + 4)
  const dark = glow('20,18,22'), slate = glow('46,42,48'), ember = glow('255,140,60'), gold = glow('255,200,120'), rose = glow('230,110,80')
  // halo du soleil sous la base (lumière rasante)
  s.globalCompositeOperation = 'lighter'
  s.globalAlpha = 0.55; dot(s, ember, sx, sy, m * 0.55)
  s.globalAlpha = 0.5; dot(s, gold, sx, sy, m * 0.2)
  s.globalAlpha = 0.25; dot(s, rose, sx + w * 0.25, cb + (gy - cb) * 0.5, m * 0.5)
  s.globalCompositeOperation = 'source-over'
  // la masse orageuse : on remplit le haut puis on sculpte la base en dômes
  for (let i = 0; i < 220; i++) {
    const x = rnd(-0.15, 1.15) * w, y = rnd(-0.2, 0.92) * cb
    s.globalAlpha = rnd(0.25, 0.55); dot(s, dark, x, y, rnd(0.08, 0.24) * m)
  }
  // le « vaisseau-mère » : étages elliptiques empilés autour de l'axe de rotation
  const tiers = []
  for (let k = 0; k < 7; k++) {
    const ry = cb - m * (0.03 + k * 0.042)
    const rx = m * (0.24 + k * 0.065) * (land ? 1.05 : 1)
    tiers.push({ y: ry, rx, ryy: rx * (0.2 + k * 0.01) })
    // bourrelet sombre de l'étage
    for (let j = 0; j < 26; j++) {
      const a = rnd(Math.PI * 0.05, Math.PI * 0.95)
      s.globalAlpha = rnd(0.35, 0.6)
      dot(s, slate, fx0 + Math.cos(a) * rx, ry + Math.sin(a) * rx * (0.2 + k * 0.01), rnd(0.03, 0.06) * m)
    }
  }
  // rebords inférieurs des étages : liseré cuivré tourné vers le soleil
  s.globalCompositeOperation = 'lighter'
  tiers.forEach((T, k) => {
    for (let j = 0; j < 3; j++) {
      s.strokeStyle = `rgba(255,${130 + k * 10},${60 + k * 6},${0.1 - j * 0.025})`
      s.lineWidth = m * (0.012 - j * 0.003)
      s.beginPath(); s.ellipse(fx0, T.y + j * 2, T.rx, T.ryy, 0, Math.PI * 0.08, Math.PI * 0.92); s.stroke()
    }
  })
  // dessous de la base embrasé côté soleil (mamelons éclairés par en dessous)
  for (let i = 0; i < 90; i++) {
    const x = rnd(-0.05, 1.05) * w, y = cb * rnd(0.86, 1.04)
    const d = Math.abs(x - sx) / w
    s.globalAlpha = Math.max(0, 0.16 - d * 0.14) * rnd(0.5, 1); dot(s, ember, x, y + m * 0.01, rnd(0.03, 0.07) * m)
  }
  s.globalCompositeOperation = 'source-over'
  // base nette : une bande sombre qui ferme le plafond (le ciel orangé apparaît dessous)
  for (let i = 0; i < 60; i++) { s.globalAlpha = rnd(0.4, 0.7); dot(s, dark, rnd(-0.05, 1.05) * w, cb * rnd(0.88, 0.98), rnd(0.035, 0.07) * m) }
  // rideau de pluie et grêle du flanc arrière, doré à contre-jour
  s.globalAlpha = 1
  const rx0 = fx0 - m * (land ? 0.55 : 0.42), rx1 = fx0 - m * (land ? 0.25 : 0.2)
  const rs0 = rnd(0.2, 0.3)
  for (let i = 0; i < 420; i++) {
    const u = Math.random(), x = lerp(rx0, rx1, u), y0 = cb * rnd(0.95, 1.02)
    const edge = Math.sin(u * Math.PI) // plus dense au centre du rideau
    const lg = s.createLinearGradient(0, y0, 0, gy)
    const col = rnd() < 0.45 ? '255,190,120' : '60,48,52', a = rnd(0.02, 0.06) * (0.4 + edge)
    lg.addColorStop(0, `rgba(${col},0)`); lg.addColorStop(0.3, `rgba(${col},${a})`); lg.addColorStop(1, `rgba(${col},${a * 0.6})`)
    s.strokeStyle = lg; s.lineWidth = rnd(1, 4)
    s.beginPath(); s.moveTo(x, y0); s.lineTo(x + (gy - y0) * rs0 + rnd(-6, 6), gy); s.stroke()
  }
  s.globalAlpha = 0.22; for (let i = 0; i < 14; i++) dot(s, slate, lerp(rx0, rx1, rnd()) + m * 0.05, lerp(cb, gy, rnd(0.1, 0.9)), m * rnd(0.08, 0.14))
  s.globalAlpha = 1
  // rayons crépusculaires (pré-rendus à part, ils respirent)
  const [rays, rg] = mk(w, gy + 4)
  rg.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * rnd(0.55, 0.98), sp = rnd(0.015, 0.04), L = m * rnd(0.5, 1)
    const gr = rg.createLinearGradient(sx, sy, sx + Math.cos(a) * L, sy + Math.sin(a) * L)
    gr.addColorStop(0, 'rgba(255,190,110,0.12)'); gr.addColorStop(1, 'rgba(255,150,80,0)')
    rg.fillStyle = gr
    rg.beginPath(); rg.moveTo(sx, sy); rg.lineTo(sx + Math.cos(a - sp) * L, sy + Math.sin(a - sp) * L); rg.lineTo(sx + Math.cos(a + sp) * L, sy + Math.sin(a + sp) * L); rg.closePath(); rg.fill()
  }
  // disque du soleil (légèrement aplati par la réfraction)
  const [sunC, su] = mk(m * 0.12, m * 0.12)
  const sr = m * 0.032
  const sgr = su.createRadialGradient(m * 0.06, m * 0.06, 0, m * 0.06, m * 0.06, sr)
  sgr.addColorStop(0, '#fff4d8'); sgr.addColorStop(0.6, '#ffd08a'); sgr.addColorStop(1, '#ff9a48')
  su.fillStyle = sgr; su.beginPath(); su.ellipse(m * 0.06, m * 0.06, sr, sr * 0.86, 0, 0, TAU); su.fill()

  // ── nuage-mur au-dessus de l'entonnoir (pré-rendu)
  const WW = m * 0.95, WH = m * 0.34
  const [wall, wg] = mk(WW, WH)
  for (let i = 0; i < 80; i++) { const u = rnd(-1, 1); wg.globalAlpha = rnd(0.4, 0.75) * (1 - Math.abs(u) * 0.5); dot(wg, dark, WW / 2 + u * WW * 0.42, WH * (0.3 + rnd(0.3) * (1 - Math.abs(u) * 0.8)), rnd(0.05, 0.11) * m) }
  wg.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 18; i++) { wg.globalAlpha = rnd(0.05, 0.1); dot(wg, ember, WW / 2 - rnd(0.05, 0.4) * WW, WH * rnd(0.52, 0.66), rnd(0.02, 0.05) * m) }
  wg.globalAlpha = 1

  // ── sol : champs de blé dorés, route droite vers l'entonnoir, poteaux, silo à grains
  const vx = fx0 - m * 0.05, bx = w * (land ? 0.4 : 0.34)
  const road = (u) => { const p = (1 - u) * (1 - u); return { x: lerp(vx, bx, p), y: gy + (h - gy) * p, hw: p * w * (land ? 0.1 : 0.2) + 0.6, p } }
  const go = m * 0.2 // marge au-dessus de l'horizon (silo, poteaux)
  const GH = h - gy + 2
  const [gnd, g] = mk(w, GH + go)
  g.translate(0, go)
  const gg = g.createLinearGradient(0, 0, 0, GH)
  gg.addColorStop(0, '#d08a38'); gg.addColorStop(0.04, '#9a5e24'); gg.addColorStop(0.2, '#4e2e12'); gg.addColorStop(0.55, '#200f05'); gg.addColorStop(1, '#090402')
  g.fillStyle = gg; g.fillRect(0, 0, w, GH)
  // reflet du soleil sur les épis, autour de l'axe du soleil
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = 0.35; g.drawImage(gold, sx - w * 0.3, -GH * 0.1, w * 0.6, GH * 0.35)
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1
  // rangs de blé qui fuient vers l'horizon
  for (let i = -60; i < 60; i++) {
    g.strokeStyle = i % 2 ? 'rgba(40,20,6,0.16)' : 'rgba(255,190,100,0.05)'; g.lineWidth = 1
    g.beginPath(); g.moveTo(vx, 0); g.lineTo(vx + i * w * 0.05, GH); g.stroke()
  }
  // textures d'épis (petits traits verticaux plus denses au loin)
  for (let i = 0; i < 1400; i++) {
    const p = Math.pow(Math.random(), 1.8), y = p * GH, x = rnd(w), L = 1 + p * m * 0.02
    g.strokeStyle = rnd() < 0.45 ? `rgba(255,190,110,${0.04 + 0.08 * (1 - p)})` : `rgba(20,9,2,${0.15 + 0.25 * p})`
    g.lineWidth = 0.6 + p * 1.2
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + L * 0.2, y - L); g.stroke()
  }
  // haies et bosquets au loin
  g.fillStyle = 'rgba(30,16,8,0.9)'
  for (let x = 0; x < w; x += rnd(10, 40)) { if (rnd() < 0.4) continue; const n = 1 + Math.floor(rnd(5)); for (let j = 0; j < n; j++) { const hh = rnd(1, m * 0.011); g.beginPath(); g.ellipse(x + j * rnd(3, 7), 1, rnd(2, 7), hh, 0, Math.PI, 0); g.fill() } }
  // route asphaltée
  g.beginPath()
  for (let u = 0; u <= 1.001; u += 0.04) { const r = road(u); g.lineTo(r.x - r.hw, r.y - gy) }
  for (let u = 1; u >= -0.001; u -= 0.04) { const r = road(u); g.lineTo(r.x + r.hw, r.y - gy) }
  const ag = g.createLinearGradient(0, 0, 0, GH)
  ag.addColorStop(0, '#6a4a30'); ag.addColorStop(0.15, '#2a1d15'); ag.addColorStop(1, '#0e0907')
  g.fillStyle = ag; g.fill()
  // accotements poussiéreux
  g.strokeStyle = 'rgba(255,180,100,0.14)'; g.lineWidth = 1.2; g.stroke()
  // ligne médiane pointillée qui accroche la lumière
  g.fillStyle = 'rgba(255,196,90,0.55)'
  for (let u = 0; u < 0.98; u += 0.035) {
    if (Math.floor(u / 0.035) % 2) continue
    const a = road(u), b = road(u + 0.0175)
    const lw = Math.max(0.5, a.p * w * 0.006)
    g.beginPath(); g.moveTo(a.x - lw, a.y - gy); g.lineTo(a.x + lw, a.y - gy); g.lineTo(b.x + lw * 0.8, b.y - gy); g.lineTo(b.x - lw * 0.8, b.y - gy); g.closePath(); g.fill()
  }
  // poteaux électriques le long de la route (côté gauche) et fils qui pendent
  const poles = [0.0, 0.28, 0.48, 0.62, 0.72, 0.8, 0.86, 0.9].map((u) => { const r = road(u); return { x: r.x - r.hw * 1.8 - 10 * r.p, y: r.y - gy, H: 3 + r.p * h * 0.26 } })
  g.strokeStyle = '#0d0805'; g.fillStyle = '#0d0805'
  poles.forEach((P, i) => {
    g.lineWidth = Math.max(1, P.H * 0.035); g.beginPath(); g.moveTo(P.x, P.y); g.lineTo(P.x, P.y - P.H); g.stroke()
    g.fillRect(P.x - P.H * 0.18, P.y - P.H * 0.92, P.H * 0.36, Math.max(1, P.H * 0.03))
    const Q = poles[i + 1]
    if (Q) for (const o of [-0.16, 0, 0.16]) { g.lineWidth = 0.8; g.beginPath(); g.moveTo(P.x + P.H * o, P.y - P.H * 0.92); g.quadraticCurveTo((P.x + Q.x) / 2, (P.y - P.H * 0.92 + Q.y - Q.H * 0.92) / 2 + P.H * 0.07, Q.x + Q.H * o, Q.y - Q.H * 0.92); g.stroke() }
  })
  // silo à grains (élévateur de l'Oklahoma) à l'horizon, à gauche, et petite ferme
  const ex = w * (land ? 0.1 : 0.06), es = m * 0.07
  g.fillStyle = '#1a0e07'
  for (let k = 0; k < 4; k++) g.fillRect(ex + k * es * 0.26, -es * 1.3, es * 0.24, es * 1.31) // cylindres
  g.fillRect(ex + es * 0.3, -es * 1.75, es * 0.42, es * 0.46) // tour de tête
  g.beginPath(); g.moveTo(ex + es * 0.28, -es * 1.75); g.lineTo(ex + es * 0.51, -es * 1.9); g.lineTo(ex + es * 0.74, -es * 1.75); g.fill()
  g.fillRect(ex + es * 1.1, -es * 0.5, es * 0.7, es * 0.51) // hangar
  g.strokeStyle = '#1a0e07'; g.lineWidth = 1.2
  g.beginPath(); g.moveTo(ex + es * 0.7, -es * 1.5); g.lineTo(ex + es * 1.6, -es * 0.5); g.stroke() // goulotte
  g.strokeStyle = 'rgba(255,170,80,0.35)'; g.lineWidth = 1 // arêtes au couchant
  g.beginPath(); g.moveTo(ex + es * 0.3, -es * 1.75); g.lineTo(ex + es * 0.3, -es * 1.3); g.moveTo(ex + es * 1.04, -es * 1.3); g.lineTo(ex + es * 1.04, 0); g.stroke()
  // clôture de barbelés au premier plan droit
  g.strokeStyle = '#0a0503'; g.lineWidth = 1
  const fy0 = GH * 0.55
  for (let k = 0; k < 7; k++) {
    const px = w * (land ? 0.62 : 0.6) + k * k * w * 0.012 + k * w * 0.03, ph = 6 + k * k * 1.6 + k * 4
    const py = fy0 + k * k * GH * 0.012
    g.lineWidth = 1 + k * 0.5; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 1, py - ph); g.stroke()
  }
  g.lineWidth = 0.8
  for (const o of [0.35, 0.7]) {
    g.beginPath()
    for (let k = 0; k < 7; k++) { const px = w * (land ? 0.62 : 0.6) + k * k * w * 0.012 + k * w * 0.03 + 1, ph = 6 + k * k * 1.6 + k * 4, py = fy0 + k * k * GH * 0.012; g.lineTo(px, py - ph * o) }
    g.stroke()
  }

  // ── l'entonnoir : coin massif (« wedge »), éclairé de flanc par le soleil
  const rT = m * (land ? 0.2 : 0.21), rB = m * (land ? 0.085 : 0.09)
  const fill = ctx.createLinearGradient(0, cb - m * 0.02, 0, gy)
  fill.addColorStop(0, 'rgba(18,16,20,0)'); fill.addColorStop(0.08, 'rgba(20,18,22,1)'); fill.addColorStop(0.45, 'rgba(28,22,22,1)'); fill.addColorStop(0.8, 'rgba(52,34,24,1)'); fill.addColorStop(1, 'rgba(96,62,36,0.95)')
  const lit = ctx.createLinearGradient(0, cb, 0, gy)
  lit.addColorStop(0, 'rgba(255,140,60,0)'); lit.addColorStop(0.4, 'rgba(255,140,60,0.2)'); lit.addColorStop(1, 'rgba(255,170,90,0.36)')
  const N = 36
  const xs = new Float32Array(N + 1), ys = new Float32Array(N + 1), rs = new Float32Array(N + 1)
  const debC = glow('58,38,26'), dust = glow('150,100,60'), dustLit = glow('255,170,90'), power = glow('120,230,255'), flashC = glow('255,225,200'), tail = glow('255,40,20'), amber = glow('255,170,40'), white = glow('255,250,235')
  // sous-vortex qui orbitent autour de la base
  const subs = Array.from({ length: 4 }, (_, i) => ({ a: (i * TAU) / 4 + rnd(0.5), v: rnd(0.04, 0.06), top: rnd(0.6, 0.78), wid: rnd(0.6, 1.1) }))
  const debris = Array.from({ length: 70 }, () => ({ a: rnd(TAU), R: rnd(0.6, 1.5), hh: rnd(0.6), v: rnd(0.05, 0.1), sz: rnd(1.5, 4.5) }))
  // gros débris éjectés (planches, tôles) qui tournoient puis retombent
  const chunks = Array.from({ length: 10 }, () => ({ on: false, wait: rnd(200) }))
  // poussière soulevée par le convoi
  const puffs = Array.from({ length: 70 }, () => ({ life: 0 }))
  let pi = 0
  // paille et poussière aspirées vers la tornade
  const chaff = Array.from({ length: 70 }, () => ({ x: rnd(w), y: gy + rnd(-0.05, 0.3) * (h - gy), v: rnd(1, 3), z: rnd(0.4, 1) }))
  // épis du premier plan
  const stalks = Array.from({ length: land ? 130 : 80 }, () => ({ x: rnd(-0.02, 1.02) * w, hgt: rnd(0.06, 0.16) * m, p: rnd(TAU) }))
  // convoi : 3 pick-ups espacés
  const truckSpr = pickupSprite(m * 0.16)
  const trucks = [0.02, 0.12, 0.22].map((u) => ({ u, v: rnd(0.0017, 0.002) }))
  const grain = grainLayer(0.06, true)
  let t = 0, bolt = null, nextBolt = 60, flash = 0, nextFlash = 50, pow = 0, nextPow = 120
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // éclairs internes : la masse orageuse s'illumine de l'intérieur
      if (!flash && --nextFlash <= 0) { flash = { l: 6, x: fx0 + rnd(-0.5, 0.3) * m, y: cb * rnd(0.3, 0.8) } }
      ctx.drawImage(sky, 0, 0)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 0.017); ctx.drawImage(rays, 0, 0)
      ctx.globalAlpha = 1; ctx.drawImage(sunC, sx - m * 0.06, sy - m * 0.06)
      if (flash) {
        const k = flash.l / 6 * (flash.l % 2 ? 1 : 0.55)
        ctx.globalAlpha = 0.4 * k; dot(ctx, flashC, flash.x, flash.y, m * 0.35)
        ctx.globalAlpha = 0.2 * k; dot(ctx, flashC, flash.x + m * 0.1, flash.y - m * 0.05, m * 0.2)
        if (--flash.l <= 0) { flash = 0; nextFlash = Math.round(rnd(40, 120)) }
      }
      // rotation de la supercellule : arcs de lumière qui balayent les étages
      for (let k = 0; k < 4; k++) {
        const T = tiers[k], a0 = t * (0.012 - k * 0.0015) + k * 1.3
        for (let j = 0; j < 2; j++) {
          const a = (a0 + j * Math.PI) % TAU
          if (Math.sin(a) < 0.05) continue // seulement la face avant
          ctx.globalAlpha = 0.06 * Math.sin(a)
          ctx.strokeStyle = '#ffb070'; ctx.lineWidth = m * 0.006
          ctx.beginPath(); ctx.ellipse(fx0, T.y, T.rx, T.ryy, 0, a - 0.35, a + 0.35); ctx.stroke()
        }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // foudre nuage-sol dans le rideau de pluie
      if (!bolt && --nextBolt <= 0) {
        const x0 = lerp(rx0, rx1, rnd(0.1, 0.9))
        const pts = [[x0, cb * 0.95]]; let x = x0, y = cb * 0.95
        while (y < gy) { y += rnd(6, 18); x += rnd(-12, 12); pts.push([x, Math.min(y, gy)]) }
        bolt = { pts, l: 8, cx: x0 }
      }
      if (bolt) {
        const k = bolt.l / 8
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.4 * k; dot(ctx, flashC, bolt.cx, cb * 0.9, m * 0.35)
        if (bolt.l > 3 || bolt.l === 2) {
          for (const [lw, a] of [[6, 0.14], [1.6, 0.9]]) {
            ctx.strokeStyle = `rgba(255,240,225,${a})`; ctx.lineWidth = lw
            ctx.beginPath(); bolt.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke()
          }
        }
        ctx.globalAlpha = 0.04 * k; ctx.fillStyle = '#fff0e0'; ctx.fillRect(0, 0, w, h)
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        if (--bolt.l <= 0) { bolt = null; nextBolt = Math.round(rnd(140, 300)) }
      }
      // ── profil de l'entonnoir : base large qui serpente
      const fx = fx0 + Math.sin(t * 0.004) * m * 0.03
      const lean = Math.sin(t * 0.005) * m * 0.05
      for (let i = 0; i <= N; i++) {
        const k = i / N
        ys[i] = cb - m * 0.02 + (gy + 2 - cb + m * 0.02) * k
        rs[i] = (rB + (rT - rB) * Math.pow(1 - k, 2.6)) * (1 + Math.sin(k * 9 - t * 0.08) * 0.05 + Math.sin(k * 27 + t * 0.05) * 0.025)
        xs[i] = fx + Math.sin(t * 0.011 + k * 2.2) * m * 0.018 * k + k * k * lean
      }
      const bxx = xs[N]
      // sous-vortex de l'arrière (cachés en partie par le corps)
      const drawSub = (S, front) => {
        const iT = Math.round(N * S.top)
        const c = Math.cos(S.a), sn = Math.sin(S.a)
        if ((sn > 0) !== front) return
        const x0 = bxx + c * rB * 2, x1 = xs[iT] + Math.cos(S.a + 0.6) * rs[iT] * 1.05
        const ym = lerp(ys[iT], gy, 0.5)
        ctx.globalAlpha = front ? 0.45 + 0.35 * sn : 0.35
        ctx.strokeStyle = front ? 'rgba(34,24,20,1)' : 'rgba(60,42,32,1)'
        for (const [lw, al] of [[m * 0.035 * S.wid, 0.35], [m * 0.014 * S.wid, 0.7]]) {
          ctx.lineWidth = lw; ctx.globalAlpha *= al
          ctx.beginPath(); ctx.moveTo(x0, gy + 1); ctx.quadraticCurveTo(lerp(x0, x1, 0.5) + Math.sin(t * 0.09 + S.a * 3) * m * 0.02, ym, x1, ys[iT]); ctx.stroke()
          ctx.globalAlpha = front ? 0.45 + 0.35 * sn : 0.35
        }
      }
      ctx.lineCap = 'round'
      for (const S of subs) drawSub(S, false)
      ctx.globalAlpha = 1
      // corps
      ctx.beginPath()
      for (let i = 0; i <= N; i++) ctx.lineTo(xs[i] - rs[i], ys[i])
      for (let i = N; i >= 0; i--) ctx.lineTo(xs[i] + rs[i], ys[i])
      ctx.fillStyle = fill; ctx.fill()
      // flanc gauche embrasé par le couchant
      ctx.beginPath()
      for (let i = 2; i <= N; i++) ctx.lineTo(xs[i] - rs[i], ys[i])
      for (let i = N; i >= 2; i--) ctx.lineTo(xs[i] - rs[i] * 0.72, ys[i])
      ctx.fillStyle = lit; ctx.fill()
      // ombre côté droit
      ctx.beginPath()
      for (let i = 2; i <= N; i++) ctx.lineTo(xs[i] + rs[i] * 0.3, ys[i])
      for (let i = N; i >= 2; i--) ctx.lineTo(xs[i] + rs[i], ys[i])
      ctx.fillStyle = 'rgba(10,8,10,0.38)'; ctx.fill()
      ctx.strokeStyle = 'rgba(255,170,90,0.32)'; ctx.lineWidth = 2
      ctx.beginPath(); for (let i = 4; i <= N; i++) ctx.lineTo(xs[i] - rs[i] * 0.95, ys[i]); ctx.stroke()
      // bandes de rotation (face avant)
      ctx.lineCap = 'butt'
      for (let b = 0; b < 12; b++) {
        ctx.strokeStyle = b % 2 ? '#c08058' : '#0c0808'; ctx.lineWidth = b % 3 ? 2 : 4.5
        for (let i = 3; i <= N; i++) {
          const a0 = t * 0.11 + b * 0.53 + i * 0.26, a1 = a0 - 0.26
          const c0 = Math.cos(a0)
          if (c0 < 0.1) continue
          ctx.globalAlpha = c0 * (b % 2 ? 0.09 : 0.22)
          ctx.beginPath(); ctx.moveTo(xs[i - 1] + rs[i - 1] * Math.sin(a1), ys[i - 1]); ctx.lineTo(xs[i] + rs[i] * Math.sin(a0), ys[i]); ctx.stroke()
        }
      }
      // voile de poussière qui adoucit les flancs
      for (let i = 0; i < 40; i++) {
        const j = 4 + ((i * 5) % (N - 4)), side = i % 2 ? 1 : -1
        const ph = t * 0.03 + i * 2.1
        ctx.globalAlpha = 0.3; dot(ctx, i % 4 ? debC : dust, xs[j] + side * rs[j] * (0.9 + 0.25 * Math.sin(ph)), ys[j] + Math.cos(ph) * m * 0.01, rs[j] * 0.45 + m * 0.01)
      }
      ctx.globalAlpha = 1
      ctx.drawImage(wall, xs[0] - WW / 2, cb - WH * 0.5)
      // éclairs bleus des transformateurs arrachés à la base
      if (!pow && --nextPow <= 0) pow = { l: Math.round(rnd(5, 10)), x: bxx + rnd(-1, 1) * rB * 1.6 }
      if (pow) {
        const on = pow.l % 3 !== 1
        if (on) {
          ctx.globalCompositeOperation = 'lighter'
          ctx.globalAlpha = 0.55; dot(ctx, power, pow.x, gy - m * 0.02, m * 0.14)
          ctx.globalAlpha = 0.8; dot(ctx, white, pow.x, gy - m * 0.012, m * 0.025)
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        }
        if (--pow.l <= 0) { pow = 0; nextPow = Math.round(rnd(150, 380)) }
      }
      // sol
      ctx.drawImage(gnd, 0, gy - go)
      // vagues dorées qui courent sur les blés (le vent d'aspiration)
      ctx.globalCompositeOperation = 'lighter'
      for (let k = 0; k < 4; k++) {
        const u = ((t * 0.0035 + k * 0.25) % 1)
        const yy = gy + (h - gy) * (0.15 + u * 0.8), xx = ((k * 0.37 + t * 0.002) % 1.2 - 0.1) * w
        ctx.globalAlpha = 0.1 * Math.sin(u * Math.PI)
        ctx.drawImage(dustLit, xx - w * 0.25, yy - (h - gy) * 0.06, w * 0.5, (h - gy) * 0.12)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // nuage de débris à la base, doré côté soleil
      for (let i = 0; i < 14; i++) {
        const xx = bxx + Math.sin(t * 0.04 + i * 1.7) * rB * (1.2 + (i % 3) * 0.6)
        ctx.globalAlpha = 0.6; dot(ctx, debC, xx, gy - m * (i % 7) * 0.012 + m * 0.01, rB * (1.2 + (i % 5) * 0.25))
      }
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.16; dot(ctx, dustLit, bxx - rB * (1.6 + i * 0.35) + Math.sin(t * 0.05 + i) * m * 0.015, gy - m * (0.005 + i * 0.022), rB * (1.3 - i * 0.12)) }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // débris en orbite autour de la tornade
      for (const d of debris) {
        d.a += d.v * (1.3 - d.hh); d.hh += 0.0015
        if (d.hh > 0.75) { d.hh = 0; d.a = rnd(TAU) }
        const i = Math.round(N * (1 - d.hh * 0.6))
        const rad = (rB * 1.4 + d.hh * m * 0.12) * d.R
        const x = xs[i] + Math.cos(d.a) * rad, y = ys[i] + Math.sin(d.a) * rad * 0.22
        ctx.fillStyle = Math.sin(d.a) > 0 ? 'rgba(24,16,12,0.9)' : 'rgba(120,80,50,0.45)'
        ctx.fillRect(x, y, d.sz, d.sz * 0.55)
      }
      // sous-vortex de l'avant
      ctx.lineCap = 'round'
      for (const S of subs) { S.a += S.v; drawSub(S, true) }
      ctx.lineCap = 'butt'; ctx.globalAlpha = 1
      // gros débris éjectés
      ctx.fillStyle = '#140c08'
      for (const c of chunks) {
        if (!c.on) { if (--c.wait <= 0) Object.assign(c, { on: true, x: bxx + rnd(-1, 1) * rB, y: gy - m * rnd(0.05, 0.25), vx: rnd(-1, 1) * m * 0.006, vy: -m * rnd(0.002, 0.006), r: rnd(TAU), vr: rnd(-0.3, 0.3), L: m * rnd(0.008, 0.02) }); continue }
        c.x += c.vx; c.y += c.vy; c.vy += m * 0.00012; c.r += c.vr
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillRect(-c.L / 2, -c.L * 0.12, c.L, c.L * 0.24); ctx.restore()
        if (c.y > gy + m * 0.02) Object.assign(c, { on: false, wait: rnd(40, 200) })
      }
      // le convoi : du plus lointain au plus proche
      for (const T of trucks) {
        T.u += T.v * (1 - T.u * 0.6)
        if (T.u > 0.93) T.u = 0
      }
      const order = [...trucks].sort((a, b) => b.u - a.u)
      // poussière de la piste : émission puis dessin (avant les camions)
      for (const T of trucks) {
        const r = road(T.u)
        if (t % 2 === 0) { const P = puffs[pi++ % puffs.length]; Object.assign(P, { life: 1, x: r.x + rnd(-0.5, 0.5) * r.hw, y: r.y - r.p * m * 0.02, R: m * 0.04 * (0.15 + r.p), vx: rnd(-0.4, 0.4) + 0.5, vy: -rnd(0.1, 0.4) }) }
      }
      for (const P of puffs) {
        if (P.life <= 0) continue
        P.life -= 0.014; P.x += P.vx; P.y += P.vy; P.R *= 1.03
        ctx.globalAlpha = 0.35 * P.life; dot(ctx, dust, P.x, P.y, P.R)
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.08 * P.life; dot(ctx, dustLit, P.x - P.R * 0.3, P.y, P.R * 0.7); ctx.globalCompositeOperation = 'source-over'
      }
      ctx.globalAlpha = 1
      for (const T of order) {
        const r = road(T.u), sc = 0.08 + r.p * 0.95
        const tw = m * 0.13 * sc, th = tw * 0.95
        const tx = r.x + r.hw * 0.35, ty = r.y + Math.sin(t * 0.6 + T.v * 1e4) * sc * 0.6
        ctx.globalAlpha = 1; ctx.drawImage(truckSpr, tx - tw / 2, ty - th, tw, th)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.9; dot(ctx, tail, tx - tw * 0.43, ty - th * 0.38, tw * 0.2); dot(ctx, tail, tx + tw * 0.43, ty - th * 0.38, tw * 0.2)
        // gyrophares ambrés alternés sur la rampe
        const ph = (t + T.v * 3e4) % 12 < 6
        ctx.globalAlpha = 0.85; dot(ctx, amber, tx + (ph ? -0.18 : 0.18) * tw, ty - th * 0.72, tw * 0.22)
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      }
      // paille et poussière aspirées vers la base
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,200,120,0.55)'
      for (const c of chaff) {
        const dx = bxx - c.x
        c.x += Math.sign(dx) * c.v * c.z * 1.4; c.y += (gy - m * 0.04 - c.y) * 0.004 - 0.1 * c.z
        if (Math.abs(dx) < rB || c.y < gy - m * 0.15) { c.x = rnd() < 0.5 ? rnd(-0.05, 0.1) * w : rnd(0.9, 1.05) * w; c.y = gy + rnd(0, 0.4) * (h - gy) }
        ctx.globalAlpha = c.z * 0.6
        ctx.fillRect(c.x, c.y, 1 + c.z * 2.2, 0.6 + c.z * 0.6)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // épis du premier plan, couchés vers la tornade (rafales)
      const gust = 0.5 + 0.5 * Math.sin(t * 0.025)
      ctx.strokeStyle = '#0d0603'; ctx.fillStyle = '#0d0603'; ctx.lineWidth = 1.5
      ctx.beginPath()
      for (const b of stalks) {
        const bend = (0.2 + gust * 0.35 + Math.sin(t * 0.09 + b.p) * 0.1) * b.hgt
        const ex = b.x + bend, ey = h - b.hgt + bend * 0.25
        ctx.moveTo(b.x, h + 2); ctx.quadraticCurveTo(b.x + bend * 0.25, h - b.hgt * 0.6, ex, ey)
      }
      ctx.stroke()
      // épis (grains) au bout des tiges
      ctx.beginPath()
      for (const b of stalks) {
        const bend = (0.2 + gust * 0.35 + Math.sin(t * 0.09 + b.p) * 0.1) * b.hgt
        const ex = b.x + bend, ey = h - b.hgt + bend * 0.25
        ctx.moveTo(ex + b.hgt * 0.06, ey); ctx.ellipse(ex, ey, b.hgt * 0.07, b.hgt * 0.022, -1.2 + bend / b.hgt, 0, TAU)
      }
      ctx.fill()
      // liseré doré sur les épis (contre-jour)
      ctx.strokeStyle = 'rgba(255,170,80,0.18)'; ctx.lineWidth = 1
      ctx.beginPath()
      for (let i = 0; i < stalks.length; i += 2) {
        const b = stalks[i], bend = (0.2 + gust * 0.35 + Math.sin(t * 0.09 + b.p) * 0.1) * b.hgt
        const ex = b.x + bend, ey = h - b.hgt + bend * 0.25
        ctx.moveTo(ex - b.hgt * 0.05, ey - b.hgt * 0.01); ctx.lineTo(ex + b.hgt * 0.05, ey - b.hgt * 0.03)
      }
      ctx.stroke()
      grain(ctx, w, h)
    },
  }
}

export function renderN3(theme, animations) {
  switch (theme) {
    case 'twisters':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="n3-twisters-sky" />
          <CanvasLayer animate={animations} setup={twistersSetup} />
          <div className="n3-twisters-vignette" />
        </div>
      )
    default:
      return null
  }
}
