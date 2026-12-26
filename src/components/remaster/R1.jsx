import CanvasLayer from '../CanvasLayer'
import { glow, dot, grainLayer } from '../ThemeBackdrop8'
import './r1.css'

// Remaster 2026, lot 1 : Star Wars, Avatar, Inception, Mad Max: Fury Road, Seul sur Mars,
// The Dark Knight, Shutter Island, Abyss, Ghost Rider.
// Principe : scènes en plusieurs plans (lointain / moyen / premier plan), décors pré-rendus
// hors écran, lumière additive, particules et événements ponctuels. Zone haut-gauche calme.

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2
const lerp = (a, b, k) => a + (b - a) * k
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))

/** Canvas hors écran à la résolution de l'écran (dpr ≤ 1.5), coordonnées logiques W×H */
function off(W, H) {
  const d = Math.min(window.devicePixelRatio || 1, 1.5)
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(W * d))
  c.height = Math.max(1, Math.ceil(H * d))
  const g = c.getContext('2d')
  g.scale(d, d)
  c.W = W
  c.H = H
  return [c, g]
}
const put = (ctx, c, x, y) => ctx.drawImage(c, x, y, c.W, c.H)

/** Point d'une courbe de Bézier quadratique */
const qb = (p0, p1, p2, u) => {
  const v = 1 - u
  return [v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0], v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1]]
}

// ═════════════ Star Wars : bataille au-dessus d'une planète désertique, saut en hyperespace ═════════════
function swBackground(w, h) {
  const [c, g] = off(w, h)
  const big = Math.max(w, h)
  // nébuleuses, surtout à droite
  for (const [x, y, r, col, a] of [[0.82, 0.28, 0.5, '70,40,150', 0.34], [1.0, 0.7, 0.45, '20,90,170', 0.3], [0.6, 0.55, 0.35, '140,40,120', 0.16], [0.25, 1.0, 0.45, '30,50,130', 0.18]]) {
    const R = r * big
    const gr = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, R)
    gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.5, `rgba(${col},${a * 0.35})`); gr.addColorStop(1, `rgba(${col},0)`)
    g.fillStyle = gr; g.fillRect(0, 0, w, h)
  }
  // filaments de poussière galactique en diagonale
  const sp = glow('150,120,230'), sp2 = glow('90,160,255')
  for (let i = 0; i < 260; i++) {
    const u = Math.random()
    const x = w * (0.4 + u * 0.7) + rnd(-70, 70), y = h * (0.02 + u * 0.75) + Math.sin(u * 9) * h * 0.05 + rnd(-60, 60)
    g.globalAlpha = rnd(0.015, 0.05)
    dot(g, Math.random() < 0.6 ? sp : sp2, x, y, rnd(20, 80))
  }
  // bandes sombres de poussière
  g.globalAlpha = 1
  g.fillStyle = 'rgba(2,2,10,0.08)'
  for (let i = 0; i < 70; i++) {
    const u = Math.random()
    g.beginPath(); g.ellipse(w * (0.45 + u * 0.6), h * (0.05 + u * 0.7) + rnd(-20, 20), rnd(30, 90), rnd(6, 16), 0.6, 0, TAU); g.fill()
  }
  // champ d'étoiles fixes
  const n = Math.round((w * h) / 700)
  for (let i = 0; i < n; i++) {
    const x = rnd(w), y = rnd(h), r = Math.random() < 0.95 ? rnd(0.3, 0.9) : rnd(0.9, 1.7)
    const b = rnd(0.2, 0.9) * (x < w * 0.35 && y < h * 0.3 ? 0.6 : 1), tint = Math.random()
    g.fillStyle = tint < 0.15 ? `rgba(170,200,255,${b})` : tint < 0.25 ? `rgba(255,220,180,${b})` : `rgba(255,255,255,${b})`
    g.fillRect(x, y, r, r)
  }
  // quelques étoiles brillantes à aigrettes
  const st = glow('200,220,255')
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 16; i++) {
    const x = rnd(w * 0.35, w), y = rnd(h), L = rnd(6, 14)
    g.globalAlpha = rnd(0.3, 0.7); dot(g, st, x, y, rnd(3, 8))
    g.globalAlpha = 0.22; g.fillStyle = '#cfe0ff'
    g.fillRect(x - L, y - 0.4, L * 2, 0.8); g.fillRect(x - 0.4, y - L, 0.8, L * 2)
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1
  return c
}

// Planète désertique éclairée par deux soleils (en haut à gauche)
function desertPlanet(R) {
  const S = R * 2.4
  const [c, g] = off(S, S)
  const cx = S / 2, cy = S / 2
  const halo = g.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.18)
  halo.addColorStop(0, 'rgba(255,190,130,0.3)'); halo.addColorStop(0.4, 'rgba(255,150,90,0.1)'); halo.addColorStop(1, 'rgba(255,150,80,0)')
  g.fillStyle = halo; g.fillRect(0, 0, S, S)
  g.save()
  g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip()
  const base = g.createRadialGradient(cx - R * 0.45, cy - R * 0.65, R * 0.05, cx, cy, R * 1.1)
  base.addColorStop(0, '#d9b07a'); base.addColorStop(0.35, '#a86b3a'); base.addColorStop(0.7, '#5a2f1a'); base.addColorStop(1, '#1a0c08')
  g.fillStyle = base; g.fillRect(0, 0, S, S)
  const k = R / 400
  // ergs et bandes de dunes
  for (let i = 0; i < 260; i++) {
    const a = rnd(TAU), d = Math.sqrt(Math.random()) * R
    g.fillStyle = Math.random() < 0.5 ? `rgba(255,228,175,${rnd(0.03, 0.09)})` : `rgba(90,40,15,${rnd(0.04, 0.11)})`
    g.beginPath(); g.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, rnd(20, 100) * k, rnd(3, 10) * k, -0.3 + rnd(-0.15, 0.15), 0, TAU); g.fill()
  }
  // cratères et canyons
  for (let i = 0; i < 46; i++) {
    const a = rnd(TAU), d = Math.sqrt(Math.random()) * R * 0.95, r = rnd(3, 16) * k
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d
    g.fillStyle = 'rgba(70,30,12,0.28)'; g.beginPath(); g.arc(x + r * 0.15, y + r * 0.15, r, 0, TAU); g.fill()
    g.strokeStyle = 'rgba(255,225,170,0.18)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, Math.PI * 0.9, Math.PI * 1.7); g.stroke()
  }
  g.strokeStyle = 'rgba(60,25,10,0.35)'; g.lineWidth = 1.4 * k
  for (let i = 0; i < 5; i++) {
    let x = cx + rnd(-R, R) * 0.7, y = cy + rnd(-R, R) * 0.7
    g.beginPath(); g.moveTo(x, y)
    for (let j = 0; j < 12; j++) { x += rnd(-10, 14) * k; y += rnd(-4, 10) * k; g.lineTo(x, y) }
    g.stroke()
  }
  // terminateur : nuit sur le côté opposé aux soleils
  const sh = g.createRadialGradient(cx - R * 0.55, cy - R * 0.8, R * 0.55, cx - R * 0.2, cy - R * 0.3, R * 1.9)
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.45, 'rgba(6,3,10,0.55)'); sh.addColorStop(1, 'rgba(3,1,6,0.96)')
  g.fillStyle = sh; g.fillRect(0, 0, S, S)
  g.restore()
  // liseré atmosphérique
  g.globalCompositeOperation = 'lighter'
  g.lineWidth = R * 0.014
  const rim = g.createLinearGradient(cx - R, cy - R, cx + R * 0.2, cy + R * 0.2)
  rim.addColorStop(0, 'rgba(255,225,180,0.9)'); rim.addColorStop(0.45, 'rgba(255,170,100,0.25)'); rim.addColorStop(1, 'rgba(255,150,80,0)')
  g.strokeStyle = rim; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke()
  g.globalCompositeOperation = 'source-over'
  return c
}

// Destroyer stellaire : coin effilé vers la gauche, superstructure en gradins, tour de commandement
function destroyerSprite(W) {
  const H = W * 0.42
  const [c, g] = off(W, H)
  const ridge = H * 0.62
  const yTop = (x) => ridge - H * 0.27 * (x / W)
  const yBot = (x) => ridge + H * 0.25 * (x / W)
  // face supérieure, éclairée par les soleils
  const gt = g.createLinearGradient(0, 0, W, 0)
  gt.addColorStop(0, '#9aa3b4'); gt.addColorStop(0.6, '#5d6576'); gt.addColorStop(1, '#3a404d')
  g.fillStyle = gt
  g.beginPath(); g.moveTo(0, ridge); g.lineTo(W, yTop(W)); g.lineTo(W, ridge); g.closePath(); g.fill()
  // face inférieure dans l'ombre
  const gb = g.createLinearGradient(0, ridge, 0, yBot(W))
  gb.addColorStop(0, '#272b35'); gb.addColorStop(1, '#0c0d12')
  g.fillStyle = gb
  g.beginPath(); g.moveTo(0, ridge); g.lineTo(W, ridge); g.lineTo(W, yBot(W)); g.closePath(); g.fill()
  // panneaux et tranchées sur la coque
  g.save()
  g.beginPath(); g.moveTo(0, ridge); g.lineTo(W, yTop(W)); g.lineTo(W, ridge); g.closePath(); g.clip()
  g.strokeStyle = 'rgba(20,24,32,0.35)'; g.lineWidth = 0.8
  for (let i = 1; i < 14; i++) { const x = W * (i / 14); g.beginPath(); g.moveTo(x, yTop(x)); g.lineTo(x - W * 0.04, ridge); g.stroke() }
  for (let i = 0; i < 160; i++) {
    const x = rnd(W * 0.05, W), y = rnd(yTop(x), ridge)
    g.fillStyle = Math.random() < 0.5 ? 'rgba(200,210,230,0.25)' : 'rgba(10,12,18,0.35)'
    g.fillRect(x, y, rnd(2, 8) * W / 500, rnd(1, 2.5) * W / 500)
  }
  g.restore()
  g.save()
  g.beginPath(); g.moveTo(0, ridge); g.lineTo(W, ridge); g.lineTo(W, yBot(W)); g.closePath(); g.clip()
  for (let i = 0; i < 70; i++) {
    const x = rnd(W * 0.1, W), y = rnd(ridge, yBot(x))
    g.fillStyle = 'rgba(120,130,150,0.12)'; g.fillRect(x, y, rnd(3, 10) * W / 500, 1)
  }
  g.restore()
  // arête lumineuse
  g.strokeStyle = 'rgba(230,236,255,0.65)'; g.lineWidth = 1
  g.beginPath(); g.moveTo(0, ridge); g.lineTo(W, ridge); g.stroke()
  // superstructure en gradins
  const blocks = [[0.5, 1.0, 0.42], [0.6, 0.985, 0.36], [0.68, 0.97, 0.3], [0.76, 0.955, 0.24]]
  for (const [a, b, top] of blocks) {
    const x0 = W * a, x1 = W * b, yt = H * top
    g.fillStyle = '#4b5262'
    g.beginPath(); g.moveTo(x0, yTop(x0) + 1); g.lineTo(x0 + W * 0.012, yt); g.lineTo(x1, yt); g.lineTo(x1, yTop(x1) + 1); g.closePath(); g.fill()
    g.fillStyle = 'rgba(190,200,220,0.55)'; g.fillRect(x0 + W * 0.012, yt, x1 - x0 - W * 0.012, 1.2)
    g.fillStyle = 'rgba(15,17,24,0.5)'
    for (let x = x0 + W * 0.02; x < x1; x += W * 0.02) g.fillRect(x, yt + 2, 1, yTop(x) - yt - 2)
  }
  // tour et passerelle de commandement, dômes
  g.fillStyle = '#3f4554'
  g.fillRect(W * 0.845, H * 0.1, W * 0.05, H * 0.15)
  g.fillStyle = '#596173'
  g.fillRect(W * 0.8, H * 0.085, W * 0.14, H * 0.035)
  g.fillStyle = 'rgba(200,215,255,0.55)'
  for (let x = W * 0.805; x < W * 0.935; x += W * 0.006) g.fillRect(x, H * 0.1, W * 0.003, 1)
  g.fillStyle = '#6b7385'
  for (const x of [0.815, 0.925]) { g.beginPath(); g.arc(W * x, H * 0.075, W * 0.011, 0, TAU); g.fill() }
  // petites lumières de coque
  g.fillStyle = 'rgba(255,240,200,0.8)'
  for (let i = 0; i < 26; i++) { const x = rnd(W * 0.2, W); g.fillRect(x, ridge + rnd(1, (yBot(x) - ridge) * 0.6), 1, 1) }
  return { c, W, H, ridge }
}

// Chasseur aile en X vu de dessus, pointant vers +x (s = demi-envergure)
function drawXwing(g, s) {
  g.fillStyle = '#c9cdd6'
  for (const d of [-1, 1]) {
    g.beginPath(); g.moveTo(-0.12 * s, 0.06 * s * d); g.lineTo(-0.32 * s, 0.78 * s * d); g.lineTo(-0.52 * s, 0.78 * s * d); g.lineTo(-0.5 * s, 0.06 * s * d); g.closePath(); g.fill()
    g.fillRect(-0.52 * s, d > 0 ? 0.76 * s : -0.82 * s, 1.0 * s, 0.06 * s) // canon laser
  }
  g.fillStyle = '#a8322a'
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(-0.27 * s, 0.6 * s * d); g.lineTo(-0.31 * s, 0.72 * s * d); g.lineTo(-0.5 * s, 0.72 * s * d); g.lineTo(-0.49 * s, 0.6 * s * d); g.closePath(); g.fill() }
  g.fillStyle = '#dfe2ea'
  g.beginPath(); g.moveTo(1.05 * s, 0); g.lineTo(0.25 * s, -0.08 * s); g.lineTo(-0.62 * s, -0.12 * s); g.lineTo(-0.62 * s, 0.12 * s); g.lineTo(0.25 * s, 0.08 * s); g.closePath(); g.fill()
  g.fillStyle = '#1a1e28'; g.beginPath(); g.ellipse(0.12 * s, 0, 0.14 * s, 0.05 * s, 0, 0, TAU); g.fill()
  g.fillStyle = '#7a808c'; g.fillRect(-0.62 * s, -0.16 * s, 0.18 * s, 0.32 * s)
}

// Chasseur TIE vu de face (s = demi-largeur)
function drawTie(g, s) {
  g.fillStyle = '#5b616d'
  g.fillRect(-0.9 * s, -0.05 * s, 1.8 * s, 0.1 * s)
  for (const d of [-1, 1]) {
    const x = d * 0.95 * s
    g.fillStyle = '#1d2029'
    g.beginPath(); g.moveTo(x, -1.1 * s); g.lineTo(x + 0.16 * s, -0.6 * s); g.lineTo(x + 0.16 * s, 0.6 * s); g.lineTo(x, 1.1 * s); g.lineTo(x - 0.16 * s, 0.6 * s); g.lineTo(x - 0.16 * s, -0.6 * s); g.closePath(); g.fill()
    g.strokeStyle = '#6c7380'; g.lineWidth = Math.max(0.6, s * 0.05); g.stroke()
  }
  g.fillStyle = '#8b92a0'; g.beginPath(); g.arc(0, 0, 0.32 * s, 0, TAU); g.fill()
  g.fillStyle = '#14161d'; g.beginPath(); g.arc(0, 0, 0.17 * s, 0, TAU); g.fill()
}

function hyperspaceSetup(ctx, w, h) {
  const land = w > h, big = Math.max(w, h), small = Math.min(w, h)
  const bg = swBackground(w, h)
  const R = land ? big * 0.42 : h * 0.36
  const planet = desertPlanet(R)
  const pcx = w * (land ? 0.84 : 0.78), pcy = h + R * (land ? 0.22 : 0.3)
  const sunA = -2.1, suns = [[pcx + Math.cos(sunA) * R * 1.03, pcy + Math.sin(sunA) * R * 1.03], [pcx + Math.cos(sunA + 0.06) * R * 1.06, pcy + Math.sin(sunA + 0.06) * R * 1.06]]
  const sd = destroyerSprite(Math.round(land ? w * 0.4 : w * 0.78))
  const sdX = w * (land ? 0.56 : 0.24), sdY = h * (land ? 0.16 : 0.2)
  const sunG = glow('255,236,190'), sunO = glow('255,170,90'), eng = glow('140,190,255'), white = glow('255,255,255')
  const red = glow('255,60,50'), green = glow('90,255,120'), fire = glow('255,150,60')
  // Étoile de la Mort, petite et lointaine
  const dsR = small * 0.035, dsX = w * (land ? 0.955 : 0.86), dsY = h * (land ? 0.46 : 0.5)
  const [ds, dg] = off(dsR * 2 + 4, dsR * 2 + 4)
  {
    const c0 = dsR + 2
    const gr = dg.createRadialGradient(c0 - dsR * 0.5, c0 - dsR * 0.5, dsR * 0.1, c0, c0, dsR)
    gr.addColorStop(0, '#b9bfca'); gr.addColorStop(0.6, '#6a707c'); gr.addColorStop(1, '#22252c')
    dg.fillStyle = gr; dg.beginPath(); dg.arc(c0, c0, dsR, 0, TAU); dg.fill()
    dg.fillStyle = 'rgba(10,12,16,0.7)'; dg.fillRect(c0 - dsR, c0 - dsR * 0.03, dsR * 2, dsR * 0.06)
    dg.fillStyle = 'rgba(30,32,40,0.8)'; dg.beginPath(); dg.arc(c0 - dsR * 0.38, c0 - dsR * 0.42, dsR * 0.22, 0, TAU); dg.fill()
    dg.fillStyle = 'rgba(200,205,215,0.3)'; dg.beginPath(); dg.arc(c0 - dsR * 0.38, c0 - dsR * 0.42, dsR * 0.07, 0, TAU); dg.fill()
  }
  // étoiles en 3D pour la vitesse lumière
  const vx = w * (land ? 0.62 : 0.55), vy = h * 0.42, f = big * 0.5
  const N = 190
  const stars = Array.from({ length: N }, () => ({ x: rnd(-1, 1), y: rnd(-1, 1), z: rnd(0.05, 1), pz: 1 }))
  // passes de chasseurs
  let pass = null, nextPass = 60
  const newPass = () => {
    const k = Math.floor(rnd(3))
    const P = k === 0 ? [[w * rnd(0.35, 0.55), h + 60], [w * rnd(0.65, 0.85), h * rnd(0.35, 0.55)], [w + 80, h * rnd(0.05, 0.3)]]
      : k === 1 ? [[w + 80, h * rnd(0.6, 0.85)], [w * rnd(0.5, 0.65), h * rnd(0.45, 0.6)], [w * rnd(0.6, 0.85), -80]]
        : [[w + 80, h * rnd(0.2, 0.4)], [w * rnd(0.55, 0.7), h * rnd(0.45, 0.6)], [w * rnd(0.45, 0.7), h + 80]]
    return { P, u: 0, v: rnd(0.0045, 0.0065), s0: small * rnd(0.018, 0.024), s1: small * rnd(0.03, 0.045), boom: Math.random() < 0.5, dead: false }
  }
  let bolts = [], sparks = [], rings = []
  const grain = grainLayer(0.05)
  let t = 0, jump = -1, nextJump = Math.round(rnd(420, 600))
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // vitesse : croisière lente, ou saut en hyperespace
      let speed = 0.0016, J = 0
      if (jump < 0 && --nextJump <= 0) jump = 0
      if (jump >= 0) {
        jump++
        const p = jump / 120
        J = p < 0.25 ? p / 0.25 : p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3
        J = J * J * (3 - 2 * J)
        speed = lerp(0.0016, 0.05, J)
        if (jump >= 120) { jump = -1; nextJump = Math.round(rnd(600, 900)) }
      }
      ctx.globalAlpha = 1 - J * 0.75
      ctx.drawImage(bg, 0, 0, w, h)
      ctx.globalAlpha = 1
      // étoiles en mouvement
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'
      const paths = [new Path2D(), new Path2D(), new Path2D()]
      for (const s of stars) {
        s.pz = s.z
        s.z -= speed
        let x = vx + (s.x / s.z) * f, y = vy + (s.y / s.z) * f
        if (s.z < 0.02 || x < -20 || x > w + 20 || y < -20 || y > h + 20) {
          s.x = rnd(-1, 1); s.y = rnd(-1, 1); s.z = rnd(0.7, 1); s.pz = s.z
          x = vx + (s.x / s.z) * f; y = vy + (s.y / s.z) * f
        }
        const px = vx + (s.x / (s.pz + speed * 2.5)) * f, py = vy + (s.y / (s.pz + speed * 2.5)) * f
        const b = s.z < 0.35 ? 2 : s.z < 0.7 ? 1 : 0
        paths[b].moveTo(px, py); paths[b].lineTo(x + 0.3, y + 0.3)
      }
      for (let b = 0; b < 3; b++) {
        ctx.strokeStyle = J > 0.05 ? `rgba(${lerp(255, 190, J)},${lerp(255, 220, J)},255,${0.25 + b * 0.3})` : `rgba(255,255,255,${0.2 + b * 0.3})`
        ctx.lineWidth = 0.8 + b * 0.5 + J * 0.6
        ctx.stroke(paths[b])
      }
      if (J > 0.02) { // tunnel bleuté
        ctx.globalAlpha = J * 0.35; dot(ctx, eng, vx, vy, small * 0.5)
        ctx.globalAlpha = J * 0.5; dot(ctx, white, vx, vy, small * 0.05)
      }
      // Étoile de la Mort, lointaine
      ctx.globalCompositeOperation = 'source-over'
      const scene = 1 - J * 0.8
      ctx.globalAlpha = 0.75 * scene
      put(ctx, ds, dsX - dsR - 2, dsY - dsR - 2)
      // les deux soleils qui se lèvent derrière la planète
      ctx.globalCompositeOperation = 'lighter'
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.02)
      ctx.globalAlpha = (0.28 + 0.04 * pulse) * scene; dot(ctx, sunO, suns[0][0], suns[0][1], R * 0.75)
      ctx.globalAlpha = 0.85 * scene; dot(ctx, sunG, suns[0][0], suns[0][1], R * 0.07)
      ctx.globalAlpha = 0.75 * scene; dot(ctx, sunG, suns[1][0], suns[1][1], R * 0.05)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = scene
      put(ctx, planet, pcx - planet.W / 2, pcy - planet.H / 2)
      // le destroyer stellaire qui dérive lentement
      const dx = sdX + Math.sin(t * 0.0012) * w * 0.02, dy = sdY + Math.sin(t * 0.0017) * h * 0.008
      put(ctx, sd.c, dx, dy)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = (0.55 + 0.25 * Math.sin(t * 0.2 + i * 2)) * scene
        dot(ctx, eng, dx + sd.W * 0.995, dy + sd.H * (0.46 + i * 0.1), sd.W * 0.035)
      }
      // turbolasers vers la bataille
      if (Math.random() < 0.025 && scene > 0.5) {
        const sx = dx + sd.W * rnd(0.3, 0.8), sy = dy + sd.ridge + rnd(0, sd.H * 0.12)
        const ty = h * rnd(0.5, 0.9), tx = w * rnd(0.5, 1)
        const L = Math.hypot(tx - sx, ty - sy)
        bolts.push({ x: sx, y: sy, vx: ((tx - sx) / L) * 16, vy: ((ty - sy) / L) * 16, l: 40, c: 1, len: 26 })
      }
      // passe de chasseurs : un aile en X poursuivi par deux TIE
      if (!pass && --nextPass <= 0) pass = newPass()
      if (pass) {
        pass.u += pass.v
        const { P } = pass
        const at = (u) => {
          const a = qb(P[0], P[1], P[2], clamp(u)), b = qb(P[0], P[1], P[2], clamp(u + 0.01))
          return { x: a[0], y: a[1], ang: Math.atan2(b[1] - a[1], b[0] - a[0]), s: lerp(pass.s0, pass.s1, clamp(u)) }
        }
        const lead = at(pass.u)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = scene
        ctx.save(); ctx.translate(lead.x, lead.y); ctx.rotate(lead.ang); drawXwing(ctx, lead.s); ctx.restore()
        ctx.globalCompositeOperation = 'lighter'
        const bx = lead.x - Math.cos(lead.ang) * lead.s * 0.65, by = lead.y - Math.sin(lead.ang) * lead.s * 0.65
        ctx.globalAlpha = 0.8 * scene; dot(ctx, fire, bx, by, lead.s * 0.45)
        if (Math.random() < 0.06) bolts.push({ x: lead.x, y: lead.y, vx: Math.cos(lead.ang) * 20, vy: Math.sin(lead.ang) * 20, l: 30, c: 0, len: lead.s * 1.2 })
        for (let i = 0; i < 2; i++) {
          if (i === 1 && pass.dead) continue
          const T = at(pass.u - 0.07 - i * 0.06)
          const nx = -Math.sin(T.ang) * T.s * (i ? 1.4 : -1.2), ny = Math.cos(T.ang) * T.s * (i ? 1.4 : -1.2)
          const tx = T.x + nx, ty = T.y + ny
          if (pass.u - 0.07 - i * 0.06 < 0) continue
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = scene
          ctx.save(); ctx.translate(tx, ty); ctx.rotate(Math.sin(t * 0.05 + i) * 0.25); drawTie(ctx, T.s * 0.55); ctx.restore()
          if (Math.random() < 0.08) {
            const L = Math.hypot(lead.x - tx, lead.y - ty) || 1
            bolts.push({ x: tx, y: ty, vx: ((lead.x - tx) / L) * 22 + rnd(-2, 2), vy: ((lead.y - ty) / L) * 22 + rnd(-2, 2), l: 26, c: 1, len: T.s * 1.1 })
          }
          if (i === 1 && pass.boom && !pass.dead && pass.u > 0.62) {
            pass.dead = true
            for (let k = 0; k < 40; k++) { const a = rnd(TAU), v = rnd(0.5, 5); sparks.push({ x: tx, y: ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rnd(20, 45), L: 45, r: rnd(1, 3) }) }
            rings.push({ x: tx, y: ty, l: 30, s: T.s })
          }
        }
        if (pass.u > 1.25) { pass = null; nextPass = Math.round(rnd(90, 200)) }
      }
      // tirs laser
      ctx.globalCompositeOperation = 'lighter'
      bolts = bolts.filter((b) => b.l-- > 0)
      for (const b of bolts) {
        b.x += b.vx; b.y += b.vy
        const L = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / L, uy = b.vy / L
        ctx.globalAlpha = scene
        ctx.strokeStyle = b.c ? 'rgba(120,255,140,0.35)' : 'rgba(255,80,60,0.35)'; ctx.lineWidth = 5
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - ux * b.len, b.y - uy * b.len); ctx.stroke()
        ctx.strokeStyle = b.c ? '#eaffea' : '#fff0ea'; ctx.lineWidth = 1.4
        ctx.stroke()
        ctx.globalAlpha = 0.5 * scene; dot(ctx, b.c ? green : red, b.x, b.y, 6)
      }
      // explosions
      rings = rings.filter((r) => r.l-- > 0)
      for (const r of rings) {
        const k = r.l / 30
        ctx.globalAlpha = k * 0.9; dot(ctx, fire, r.x, r.y, r.s * (5 - k * 3.5))
        ctx.globalAlpha = k * k; dot(ctx, white, r.x, r.y, r.s * 1.5 * k)
      }
      sparks = sparks.filter((p) => p.l-- > 0)
      for (const p of sparks) {
        p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96
        ctx.globalAlpha = p.l / p.L; dot(ctx, fire, p.x, p.y, p.r * 2.5)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Avatar : nuit bioluminescente, montagnes flottantes, Arbre des âmes ═════════════
function gasGiant(R) {
  const S = R * 2.5
  const [c, g] = off(S, S)
  const cx = S / 2, cy = S / 2
  const halo = g.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.25)
  halo.addColorStop(0, 'rgba(120,200,255,0.28)'); halo.addColorStop(1, 'rgba(120,200,255,0)')
  g.fillStyle = halo; g.fillRect(0, 0, S, S)
  g.save()
  g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip()
  g.fillStyle = '#4f8fb8'; g.fillRect(0, 0, S, S)
  g.translate(cx, cy); g.rotate(-0.32)
  // bandes nuageuses
  const cols = ['#7fc3e0', '#3f78a6', '#a9dcef', '#2d5d8a', '#6fb1d6', '#86a6d8', '#3a6c9c']
  let y = -R
  while (y < R) {
    const bh = rnd(R * 0.03, R * 0.12)
    g.fillStyle = cols[Math.floor(rnd(cols.length))]; g.globalAlpha = rnd(0.35, 0.75)
    g.beginPath(); g.moveTo(-R, y)
    for (let x = -R; x <= R; x += R * 0.1) g.lineTo(x, y + Math.sin(x * 0.03 + y) * bh * 0.25)
    g.lineTo(R, y + bh); g.lineTo(-R, y + bh); g.fill()
    y += bh
  }
  // tourbillons
  for (let i = 0; i < 26; i++) {
    g.globalAlpha = rnd(0.1, 0.3); g.fillStyle = Math.random() < 0.5 ? '#d8f3ff' : '#20476e'
    g.beginPath(); g.ellipse(rnd(-R, R), rnd(-R, R), rnd(R * 0.04, R * 0.14), rnd(R * 0.01, R * 0.03), 0, 0, TAU); g.fill()
  }
  g.globalAlpha = 1
  g.setTransform(1, 0, 0, 1, 0, 0)
  const d = c.width / S
  g.scale(d, d)
  // ombre : croissant éclairé en haut à droite
  const sh = g.createRadialGradient(cx + R * 0.55, cy - R * 0.5, R * 0.4, cx + R * 0.3, cy - R * 0.2, R * 1.7)
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.55, 'rgba(1,6,18,0.35)'); sh.addColorStop(1, 'rgba(1,4,12,0.92)')
  g.fillStyle = sh; g.fillRect(0, 0, S, S)
  g.restore()
  return c
}

// Montagne flottante : dôme couvert de jungle, falaises verticales, base effilée et lianes pendantes
function floatRock(W, tone, glowSpots) {
  const H = W * 1.9
  const [c, g] = off(W, H)
  const top = H * 0.08
  const jag = (a) => rnd(-a, a) * W
  const shape = new Path2D()
  shape.moveTo(W * 0.03, top + H * 0.08)
  shape.bezierCurveTo(W * 0.08, top - H * 0.06, W * 0.85, top - H * 0.08, W * 0.97, top + H * 0.06)
  const R = [[0.97, 0.12], [0.93, 0.25], [0.96, 0.38], [0.9, 0.5], [0.92, 0.6], [0.8, 0.7], [0.74, 0.8], [0.62, 0.88], [0.56, 0.97]]
  for (const [x, y] of R) shape.lineTo(W * x + jag(0.03), top + H * y * 0.9)
  shape.lineTo(W * 0.48, H * 0.99)
  const L = [[0.4, 0.93], [0.3, 0.84], [0.2, 0.74], [0.12, 0.62], [0.08, 0.5], [0.1, 0.38], [0.05, 0.25], [0.03, 0.12]]
  for (const [x, y] of L) shape.lineTo(W * x + jag(0.03), top + H * y * 0.9)
  shape.closePath()
  const gr = g.createLinearGradient(0, 0, W, 0)
  gr.addColorStop(0, tone[2]); gr.addColorStop(0.55, tone[1]); gr.addColorStop(1, tone[0])
  g.fillStyle = gr; g.fill(shape)
  g.save(); g.clip(shape)
  // ombre propre vers le bas
  const sh = g.createLinearGradient(0, top, 0, H)
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,4,12,0.55)')
  g.fillStyle = sh; g.fillRect(0, 0, W, H)
  // falaises : stries verticales
  for (let i = 0; i < 30; i++) {
    const x = rnd(W), y = top + rnd(H * 0.05, H * 0.4)
    g.strokeStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(170,235,255,0.04)'; g.lineWidth = rnd(0.6, 1.4)
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(-4, 4), y + H * 0.2, x + (W * 0.5 - x) * 0.3, y + rnd(H * 0.25, H * 0.5)); g.stroke()
  }
  // côté éclairé par Polyphème
  const lit = g.createLinearGradient(W * 0.55, 0, W, 0)
  lit.addColorStop(0, 'rgba(140,220,255,0)'); lit.addColorStop(1, 'rgba(140,220,255,0.16)')
  g.fillStyle = lit; g.fillRect(0, 0, W, H)
  // corniches rocheuses
  for (let i = 0; i < 5; i++) { const y = top + H * rnd(0.15, 0.75), x0 = rnd(W * 0.4); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x0, y, rnd(W * 0.2, W * 0.5), rnd(1, 2.5)) }
  g.restore()
  // liseré de lumière côté planète
  g.save(); g.clip(shape)
  g.strokeStyle = 'rgba(150,230,255,0.35)'; g.lineWidth = Math.max(1, W * 0.02)
  g.translate(-W * 0.012, 0); g.stroke(shape)
  g.restore()
  // canopée qui déborde du sommet
  g.fillStyle = tone[3]
  for (let i = 0; i < 46; i++) {
    const u = rnd(0.02, 0.98), y = top + H * 0.08 - Math.sin(u * Math.PI) * H * 0.065
    const r = rnd(W * 0.035, W * 0.08)
    g.beginPath(); g.arc(W * u, y + rnd(-r * 0.2, r * 0.5), r, 0, TAU); g.fill()
  }
  g.fillStyle = 'rgba(150,230,255,0.12)'
  for (let i = 0; i < 18; i++) { const u = rnd(0.5, 0.98), y = top + H * 0.06 - Math.sin(u * Math.PI) * H * 0.07; g.beginPath(); g.arc(W * u, y, rnd(W * 0.02, W * 0.04), Math.PI, TAU); g.fill() }
  // lianes qui pendent des bords
  g.strokeStyle = tone[3]; g.lineWidth = Math.max(0.6, W * 0.005)
  for (let i = 0; i < 14; i++) {
    const side = Math.random() < 0.5, u = side ? rnd(0, 0.18) : rnd(0.82, 1)
    const x = W * u, y0 = top + H * rnd(0.04, 0.2), Lh = rnd(H * 0.06, H * 0.25)
    g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + rnd(-6, 6), y0 + Lh * 0.5, x + rnd(-4, 4), y0 + Lh); g.stroke()
  }
  if (glowSpots) for (let i = 0; i < 14; i++) { const u = rnd(0.05, 0.95); glowSpots.push([u, (top + H * 0.07 - Math.sin(u * Math.PI) * H * 0.06) / H]) }
  return { c, W, H }
}

// Banshee (ikran) en vol : corps effilé, deux paires d'ailes battantes
function drawBanshee(g, x, y, s, flap, dir) {
  g.save(); g.translate(x, y); g.scale(dir, 1)
  g.fillStyle = '#0a1426'
  const a = Math.sin(flap)
  for (const side of [-1, 1]) {
    g.beginPath()
    g.moveTo(-s * 0.1, 0)
    g.quadraticCurveTo(-s * 0.1, -s * (0.9 * a) * side * 0.6 - s * 0.2 * side, -s * 0.35, -s * (1.1 * a + 0.1) * side)
    g.lineTo(-s * 0.15, -s * (0.5 * a) * side)
    g.lineTo(s * 0.25, -s * (0.8 * a) * side)
    g.quadraticCurveTo(s * 0.15, -s * 0.2 * side * a, s * 0.2, 0)
    g.fill()
  }
  g.beginPath(); g.ellipse(0, 0, s * 0.55, s * 0.07, 0, 0, TAU); g.fill()
  g.beginPath(); g.moveTo(-s * 0.5, 0); g.lineTo(-s * 0.95, s * 0.06 + a * s * 0.05); g.lineTo(-s * 0.5, s * 0.03); g.fill()
  g.restore()
}

function pandoraSetup(ctx, w, h) {
  const land = w > h, small = Math.min(w, h)
  const gR = small * (land ? 0.2 : 0.19)
  const giant = gasGiant(gR)
  const gx = w * (land ? 0.86 : 0.8), gy = h * (land ? 0.2 : 0.14)
  // montagnes flottantes, de la plus lointaine à la plus proche
  const tones = [
    ['#3e5f7e', '#2b4766', '#1d3350', '#35607a'],
    ['#21405c', '#152c45', '#0b1a2c', '#1a3d4a'],
    ['#132a3e', '#0a1726', '#050c16', '#0b2528'],
  ]
  const rocks = (land
    ? [[0.5, 0.26, 0.035, 0], [0.61, 0.3, 0.05, 0], [0.98, 0.33, 0.045, 0], [0.73, 0.2, 0.08, 1], [0.9, 0.32, 0.11, 2]]
    : [[0.42, 0.36, 0.08, 0], [0.98, 0.3, 0.08, 0], [0.68, 0.3, 0.14, 1], [0.9, 0.4, 0.2, 2]]
  ).map(([x, y, s, d]) => {
    const spots = d === 0 ? [] : null
    const r = floatRock(Math.round(w * s), tones[d], spots)
    return { ...r, x: w * x - r.W / 2, y: h * y, d, p: rnd(TAU), spots }
  })
  const falls = rocks.filter((r) => r.d > 0).map((r) => ({ r, fx: rnd(0.25, 0.7) }))
  const fallDrops = Array.from({ length: 30 }, () => ({ i: Math.floor(rnd(falls.length)), y: rnd(1), v: rnd(0.004, 0.008), o: rnd(-1, 1) }))
  // premier plan : jungle et Arbre des âmes
  const [fg, g] = off(w, h)
  const spots = []
  const treeX = w * (land ? 0.8 : 0.72), treeTop = h * (land ? 0.5 : 0.62)
  const tendrils = []
  {
    // canopée lointaine, au pied des montagnes
    const hz = g.createLinearGradient(0, h * 0.6, 0, h * 0.85)
    hz.addColorStop(0, 'rgba(40,110,160,0)'); hz.addColorStop(1, 'rgba(40,110,160,0.22)')
    g.fillStyle = hz; g.fillRect(0, h * 0.6, w, h * 0.25)
    for (const [y0, col, rr] of [[0.8, '#062035', 0.035], [0.86, '#03121f', 0.05]]) {
      g.fillStyle = col
      for (let x = -20; x < w + 20; x += rnd(10, 26)) { const r = h * rr * rnd(0.6, 1.3); g.beginPath(); g.arc(x, h * y0 + rnd(-r * 0.3, r * 0.3), r, 0, TAU); g.fill() }
      g.fillRect(0, h * y0, w, h * (1 - y0))
      for (let i = 0; i < 20; i++) spots.push([rnd(w * 0.3, w), h * y0 + rnd(-h * 0.02, h * 0.03), Math.floor(rnd(3))])
    }
    // sol
    g.fillStyle = '#01060c'
    g.beginPath(); g.moveTo(0, h * 0.94); g.bezierCurveTo(w * 0.3, h * 0.9, w * 0.6, h * 0.93, w, h * 0.88); g.lineTo(w, h); g.lineTo(0, h); g.fill()
    // tronc de l'Arbre des âmes, racines et branches arquées
    g.fillStyle = '#02070e'
    const tw = small * 0.06
    g.beginPath()
    g.moveTo(treeX - tw * 3, h); g.quadraticCurveTo(treeX - tw, h * 0.92, treeX - tw * 0.6, treeTop + h * 0.08)
    g.lineTo(treeX + tw * 0.6, treeTop + h * 0.08); g.quadraticCurveTo(treeX + tw, h * 0.92, treeX + tw * 3, h); g.fill()
    // couronne de l'arbre : un dôme de branches retombantes, comme un saule
    g.strokeStyle = '#02070e'; g.lineCap = 'round'
    const span = small * (land ? 0.3 : 0.32)
    const crown = (u) => treeTop - h * 0.06 * (1 - u * u)
    for (let i = 0; i < 22; i++) {
      const u = rnd(-1, 1), ex = treeX + u * span, ey = crown(Math.abs(u)) + h * 0.01
      g.lineWidth = tw * (0.45 - Math.abs(u) * 0.35)
      g.beginPath(); g.moveTo(treeX, treeTop + h * 0.08); g.quadraticCurveTo(treeX + u * span * 0.35, crown(0) - h * 0.03, ex, ey); g.stroke()
    }
    g.lineWidth = 1
    for (let i = 0; i < 40; i++) {
      const u = rnd(-1, 1), ex = treeX + u * span
      const ey = crown(Math.abs(u)) + rnd(-3, 5)
      tendrils.push({ x: ex, y: ey, L: (h - ey) * rnd(0.45, 0.9) * (1 - Math.abs(u) * 0.3), p: rnd(TAU), c: Math.random() < 0.72 ? 0 : 1 })
    }
    // fougères géantes et grandes feuilles
    const frond = (x, y, L, ang, curl) => {
      g.strokeStyle = '#020910'; g.lineWidth = Math.max(1.2, L * 0.02)
      g.beginPath()
      let px = x, py = y, a = ang
      g.moveTo(px, py)
      const pts = []
      for (let i = 0; i < 16; i++) { a += curl; px += Math.cos(a) * L / 16; py += Math.sin(a) * L / 16; g.lineTo(px, py); pts.push([px, py, a]) }
      g.stroke()
      g.lineWidth = Math.max(0.8, L * 0.012)
      for (let i = 1; i < pts.length; i++) {
        const [qx, qy, qa] = pts[i], ll = L * 0.16 * (1 - i / 18)
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(qx, qy); g.quadraticCurveTo(qx + Math.cos(qa + s * 1.2) * ll * 0.6, qy + Math.sin(qa + s * 1.2) * ll * 0.6, qx + Math.cos(qa + s * 0.9) * ll, qy + Math.sin(qa + s * 0.9) * ll + ll * 0.3); g.stroke() }
        if (i % 3 === 0) spots.push([qx, qy, Math.random() < 0.7 ? 0 : 2])
      }
    }
    const fronds = Math.round(w / 60)
    for (let i = 0; i < fronds; i++) {
      const x = rnd(w), y = h * rnd(0.95, 1.02), left = x < w * 0.5
      frond(x, y, h * rnd(0.12, 0.26) * (left ? 0.7 : 1), -Math.PI / 2 + rnd(-0.9, 0.9), rnd(-0.06, 0.06))
    }
    // plantes « hélicoradiales » et champignons lumineux
    for (let i = 0; i < Math.round(w / 45); i++) {
      const x = rnd(w * 0.25, w), y = h * rnd(0.9, 0.99), r = rnd(4, 10)
      g.fillStyle = '#020910'
      g.fillRect(x - 1, y - r * 2.5, 2, r * 2.5)
      g.beginPath(); g.ellipse(x, y - r * 2.5, r, r * 0.45, 0, Math.PI, TAU); g.fill()
      spots.push([x, y - r * 2.6, 1])
    }
    // grand tronc de bord, à gauche
    g.fillStyle = '#01050a'
    g.beginPath(); g.moveTo(-10, 0); g.bezierCurveTo(w * 0.035, h * 0.3, w * 0.02, h * 0.7, w * 0.06, h); g.lineTo(-10, h); g.fill()
    for (let i = 0; i < 12; i++) spots.push([w * rnd(0.005, 0.035), h * rnd(0.55, 0.98), 0])
  }
  const cyan = glow('80,240,255'), mag = glow('220,110,255'), lime = glow('150,255,170'), white = glow('235,250,255'), fogG = glow('60,120,180'), moon = glow('140,210,255')
  const spotSpr = [cyan, mag, lime]
  // au plus ~110 taches lumineuses (budget de particules sur iPhone)
  const sp = spots.filter(() => Math.random() < Math.min(1, 110 / spots.length)).map(([x, y, c]) => ({ x, y, c, p: rnd(TAU), r: rnd(2.5, 6) }))
  const banshees = Array.from({ length: 3 }, (_, i) => ({ cx: w * rnd(0.6, 0.85), cy: h * rnd(0.22, 0.4), rx: w * rnd(0.08, 0.18), ry: h * rnd(0.03, 0.08), a: rnd(TAU), v: rnd(0.003, 0.006) * (i % 2 ? 1 : -1), s: small * rnd(0.025, 0.045), f: rnd(TAU) }))
  const sprites = Array.from({ length: 12 }, () => ({ x: rnd(w * 0.3, w), y: rnd(h * 0.45, h), s: rnd(5, 12), p: rnd(TAU), v: rnd(0.15, 0.4) }))
  const spores = Array.from({ length: 40 }, () => ({ x: rnd(w), y: rnd(h * 0.3, h), r: rnd(0.8, 2), p: rnd(TAU), v: rnd(0.1, 0.4), c: Math.floor(rnd(3)) }))
  const mists = Array.from({ length: 8 }, () => ({ x: rnd(w), y: h * rnd(0.4, 0.7), r: rnd(120, 260), v: rnd(0.05, 0.15) }))
  const grain = grainLayer(0.04)
  let t = 0, ripple = null, nextRipple = 120
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // Polyphème et sa lueur
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.18; dot(ctx, moon, gx, gy, gR * 2.4)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 0.92
      put(ctx, giant, gx - giant.W / 2, gy - giant.H / 2)
      ctx.globalAlpha = 1
      // montagnes, brume et cascades
      for (const r of rocks) {
        const y = r.y + Math.sin(t * 0.004 + r.p) * h * (0.006 + r.d * 0.004)
        put(ctx, r.c, r.x, y)
        r.cy = y
        if (r.d === 0) { ctx.globalCompositeOperation = 'lighter'; for (const [u, v] of r.spots) { ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 0.03 + u * 20); dot(ctx, cyan, r.x + u * r.W, y + v * r.H, 3) } ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1 }
        if (r.d === 1) for (const m of mists) {
          m.x += m.v; if (m.x - m.r > w) m.x = -m.r
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.05; dot(ctx, fogG, m.x, m.y, m.r); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        }
      }
      ctx.globalCompositeOperation = 'lighter'
      for (const d of fallDrops) {
        const F = falls[d.i]
        d.y += d.v; if (d.y > 1) d.y = 0
        const x = F.r.x + F.r.W * F.fx + d.o * 3 + d.y * 6, y0 = F.r.cy + F.r.H * 0.2
        ctx.globalAlpha = 0.35 * (1 - d.y); dot(ctx, white, x, y0 + d.y * h * 0.35, 3 + d.y * 6)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // banshees qui tournent autour des montagnes
      for (const b of banshees) {
        b.a += b.v; b.f += 0.16
        const x = b.cx + Math.cos(b.a) * b.rx, y = b.cy + Math.sin(b.a) * b.ry
        drawBanshee(ctx, x, y, b.s * (0.85 + 0.15 * Math.sin(b.a)), b.f, -Math.sin(b.a) * Math.sign(b.v) > 0 ? 1 : -1)
      }
      // premier plan
      ctx.drawImage(fg, 0, 0, w, h)
      // vague de lumière quand on « marche » sur la mousse
      if (!ripple && --nextRipple <= 0) ripple = { x: w * rnd(0.35, 0.95), y: h * rnd(0.92, 0.97), r: 0 }
      if (ripple) { ripple.r += 5; if (ripple.r > w * 0.5) { ripple = null; nextRipple = Math.round(rnd(140, 260)) } }
      ctx.globalCompositeOperation = 'lighter'
      // filaments lumineux de l'Arbre des âmes
      ctx.lineWidth = 1.1
      for (const td of tendrils) {
        const sw = Math.sin(t * 0.02 + td.p) * 8
        const ex = td.x + sw, ey = td.y + td.L
        ctx.strokeStyle = td.c ? 'rgba(120,230,255,0.28)' : 'rgba(215,140,255,0.3)'
        ctx.beginPath(); ctx.moveTo(td.x, td.y); ctx.quadraticCurveTo(td.x + sw * 0.3, td.y + td.L * 0.5, ex, ey); ctx.stroke()
        const u = ((t * 0.004 + td.p / TAU) % 1)
        const qx = lerp(lerp(td.x, td.x + sw * 0.3, u), lerp(td.x + sw * 0.3, ex, u), u), qy = lerp(td.y, ey, u)
        ctx.globalAlpha = 0.9; dot(ctx, td.c ? cyan : mag, qx, qy, 4)
        ctx.globalAlpha = 1
      }
      ctx.globalAlpha = 0.12 + 0.04 * Math.sin(t * 0.02); dot(ctx, mag, treeX, treeTop + h * 0.15, small * 0.3)
      // taches bioluminescentes
      for (const s of sp) {
        let a = 0.35 + 0.3 * Math.sin(t * 0.04 + s.p)
        if (ripple) { const d = Math.abs(Math.hypot((s.x - ripple.x) * 0.6, (s.y - ripple.y) * 3) - ripple.r); if (d < 40) a += (1 - d / 40) * 0.9 }
        ctx.globalAlpha = Math.min(1, a); dot(ctx, spotSpr[s.c], s.x, s.y, s.r)
      }
      if (ripple) {
        ctx.globalAlpha = 0.25 * (1 - ripple.r / (w * 0.5)); ctx.strokeStyle = 'rgb(90,240,255)'; ctx.lineWidth = 2
        ctx.beginPath(); ctx.ellipse(ripple.x, ripple.y, ripple.r, ripple.r * 0.12, 0, 0, TAU); ctx.stroke()
      }
      // graines de l'Arbre sacré (atokirina) qui flottent
      ctx.lineWidth = 0.8
      for (const s of sprites) {
        s.y -= s.v * 0.5; s.x += Math.sin(t * 0.01 + s.p) * 0.5
        if (s.y < h * 0.25) { s.y = h + 10; s.x = rnd(w * 0.3, w) }
        const pulse = 0.6 + 0.4 * Math.sin(t * 0.05 + s.p)
        ctx.globalAlpha = 0.45 * pulse; dot(ctx, white, s.x, s.y, s.s * 0.8)
        ctx.globalAlpha = 0.22 * pulse; ctx.strokeStyle = 'rgb(220,250,255)'
        ctx.beginPath()
        // ombrelle de filaments qui retombent, comme une méduse
        for (let k = 0; k < 9; k++) { const a = Math.PI * (0.1 + (k / 8) * 0.8) + Math.sin(t * 0.03 + s.p) * 0.1; const ex = s.x + Math.cos(a) * s.s * 1.3, ey = s.y - Math.sin(a) * s.s * 0.7; ctx.moveTo(s.x, s.y); ctx.quadraticCurveTo(ex, ey - s.s * 0.4, ex, ey + s.s * 0.6) }
        ctx.stroke()
      }
      for (const s of spores) {
        s.y -= s.v * 0.3; s.x += Math.sin(t * 0.02 + s.p) * 0.3
        if (s.y < h * 0.25) { s.y = h; s.x = rnd(w) }
        ctx.globalAlpha = 0.4 + 0.3 * Math.sin(t * 0.07 + s.p); dot(ctx, spotSpr[s.c], s.x, s.y, s.r * 2)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Inception : la ville de Paris qui se replie sur elle-même, la toupie ═════════════
// Immeuble haussmannien dessiné « debout » : base en y=0, toit vers les y négatifs
function haussmann(g, bw, bh, col, lit) {
  g.fillStyle = col
  g.fillRect(0, -bh, bw, bh)
  // toit mansardé et lucarnes
  const rh = bh * 0.14
  g.beginPath(); g.moveTo(-1, -bh); g.lineTo(bw * 0.08, -bh - rh); g.lineTo(bw * 0.92, -bh - rh); g.lineTo(bw + 1, -bh); g.fill()
  for (let x = bw * 0.15; x < bw * 0.85; x += bw * 0.22) g.fillRect(x, -bh - rh * 1.3, bw * 0.08, rh * 0.6)
  if (Math.random() < 0.6) g.fillRect(bw * rnd(0.1, 0.8), -bh - rh * 1.8, bw * 0.06, rh * 0.9) // cheminée
  // fenêtres en grille, balcons filants
  const cols = Math.max(3, Math.round(bw / (bh * 0.09))), rows = 6
  const cw = bw / cols, rhh = (bh * 0.86) / rows
  for (let r = 0; r < rows; r++) {
    const y = -bh + bh * 0.06 + r * rhh
    if (r === 1 || r === 4) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, y + rhh * 0.78, bw, Math.max(1, rhh * 0.08)) }
    for (let c = 0; c < cols; c++) {
      const on = Math.random() < lit
      g.fillStyle = on ? `rgba(255,${rnd(190, 215)},${rnd(120, 150)},${rnd(0.55, 0.9)})` : 'rgba(10,14,20,0.55)'
      g.fillRect(c * cw + cw * 0.3, y + rhh * 0.18, cw * 0.4, rhh * 0.55)
    }
  }
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(0, -bh * 0.08, bw, bh * 0.08) // rez-de-chaussée
}

function foldCity(w, h, land) {
  const [c, g] = off(w, h)
  const horizon = h * (land ? 0.72 : 0.74)
  const r = land ? h * 0.3 : h * 0.17
  const cx = land ? w * 0.74 : w * 0.66
  const cy = horizon - r
  const topY = horizon - 2 * r
  const road = r * 0.09
  const bhMax = r * 0.72
  const col = () => { const v = rnd(0.85, 1.1); return `rgb(${(58 * v) | 0},${(66 * v) | 0},${(78 * v) | 0})` }
  // chaussée : sol, coude et plafond
  g.fillStyle = '#1b2027'
  g.beginPath(); g.arc(cx, cy, r + road, -Math.PI / 2, Math.PI / 2); g.arc(cx, cy, r, Math.PI / 2, -Math.PI / 2, true); g.fill()
  g.fillRect(0, topY - road, cx, road)
  g.strokeStyle = 'rgba(230,210,160,0.35)'; g.lineWidth = Math.max(1, road * 0.08); g.setLineDash([road * 0.8, road * 0.8])
  g.beginPath(); g.arc(cx, cy, r + road * 0.5, -Math.PI / 2, Math.PI / 2); g.stroke()
  g.beginPath(); g.moveTo(cx, topY - road * 0.5); g.lineTo(0, topY - road * 0.5); g.stroke()
  g.setLineDash([])
  // « dessous » du sol replié (au-dessus du plafond)
  const under = g.createLinearGradient(0, 0, 0, topY)
  under.addColorStop(0, 'rgba(14,18,24,0)'); under.addColorStop(1, 'rgba(26,31,38,0.9)')
  g.fillStyle = under; g.fillRect(0, 0, cx, topY - road)
  // immeubles du plafond (suspendus)
  let x = cx
  while (x > -60) {
    const bw = rnd(r * 0.18, r * 0.34), bh = rnd(0.6, 1) * bhMax
    g.save(); g.translate(x - bw, topY); g.scale(1, -1); haussmann(g, bw, bh, col(), 0.1); g.restore()
    x -= bw + rnd(0, 3)
  }
  // immeubles le long du coude, tournés vers le centre
  let a = Math.PI / 2
  while (a > -Math.PI / 2 + 0.05) {
    const bw = rnd(r * 0.16, r * 0.26), da = bw / r, bh = rnd(0.6, 1) * bhMax
    g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a - Math.PI / 2); haussmann(g, bw, bh, col(), 0.12); g.restore()
    a -= da + 0.005
  }
  // brume atmosphérique : le plafond s'efface vers la gauche
  g.globalCompositeOperation = 'destination-out'
  const fade = g.createLinearGradient(0, 0, cx, 0)
  fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(0.35, 'rgba(0,0,0,0.92)'); fade.addColorStop(0.75, 'rgba(0,0,0,0.45)'); fade.addColorStop(1, 'rgba(0,0,0,0.1)')
  g.fillStyle = fade; g.fillRect(0, 0, cx, horizon - r * 0.2)
  g.globalCompositeOperation = 'source-atop'
  const haze = g.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.2)
  haze.addColorStop(0, 'rgba(190,200,210,0.28)'); haze.addColorStop(1, 'rgba(120,135,150,0.05)')
  g.fillStyle = haze; g.fillRect(0, 0, w, h)
  g.globalCompositeOperation = 'source-over'
  return { c, horizon, cx, cy, r, topY }
}

function groundCity(w, h, horizon, cx, r) {
  const [c, g] = off(w, h)
  let x = -10
  while (x < cx) {
    const bw = rnd(r * 0.2, r * 0.38), bh = rnd(0.55, 1) * r * 0.75
    const v = rnd(0.8, 1.05)
    g.save(); g.translate(x, horizon); haussmann(g, bw, bh, `rgb(${(48 * v) | 0},${(55 * v) | 0},${(66 * v) | 0})`, 0.12); g.restore()
    x += bw + rnd(0, 3)
  }
  const gr = g.createLinearGradient(0, horizon, 0, h)
  gr.addColorStop(0, '#20262e'); gr.addColorStop(1, '#0a0d11')
  g.fillStyle = gr; g.fillRect(0, horizon, w, h - horizon)
  // pavés en perspective
  g.strokeStyle = 'rgba(200,190,160,0.06)'; g.lineWidth = 1
  for (let i = 1; i < 14; i++) { const y = horizon + (h - horizon) * (i / 14) ** 1.6; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
  for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(cx + i * 20, horizon); g.lineTo(cx + i * 160, h); g.stroke() }
  // brume au pied des immeubles
  const hz = g.createLinearGradient(0, horizon - r * 0.6, 0, horizon + 10)
  hz.addColorStop(0, 'rgba(150,160,175,0)'); hz.addColorStop(1, 'rgba(150,160,175,0.18)')
  g.fillStyle = hz; g.fillRect(0, horizon - r * 0.6, w, r * 0.6 + 10)
  return c
}

function inceptionSetup(ctx, w, h) {
  const land = w > h, small = Math.min(w, h)
  const fold = foldCity(w, h, land)
  const ground = groundCity(w, h, fold.horizon, fold.cx, fold.r)
  const amber = glow('255,200,130'), white = glow('240,245,255'), dustG = glow('210,215,225')
  // la toupie
  const ts = small * (land ? 0.07 : 0.08)
  const tx = w * (land ? 0.9 : 0.82), ty = h * (land ? 0.93 : 0.94)
  const body = ctx.createLinearGradient(-ts * 0.5, 0, ts * 0.5, 0)
  body.addColorStop(0, '#3b3f46'); body.addColorStop(0.3, '#c9ced6'); body.addColorStop(0.45, '#f4f6f9'); body.addColorStop(0.7, '#6d737c'); body.addColorStop(1, '#25282d')
  // éclats en apesanteur
  const shards = Array.from({ length: 46 }, () => ({ x: rnd(w * 0.35, w), y: rnd(h * 0.25, h * 0.9), vx: rnd(-0.15, 0.15), vy: rnd(-0.12, 0.05), a: rnd(TAU), va: rnd(-0.02, 0.02), s: rnd(2, 7), k: Math.random() < 0.35 }))
  const motes = Array.from({ length: 70 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(0.6, 1.8), v: rnd(0.05, 0.2), p: rnd(TAU) }))
  const grain = grainLayer(0.06, true)
  let t = 0, ang = 0, av = 0, wob = 0.04, wobT = 0.04, nextKick = 240, nextWob = 500, spin = 0, kick = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // le pli de la ville « respire » ; un « kick » le secoue (ressort amorti)
      const target = -0.035 + 0.03 * Math.sin(t * 0.004)
      av += (target - ang) * 0.002 - av * 0.03
      if (--nextKick <= 0) { av -= 0.004; kick = 1; nextKick = Math.round(rnd(420, 620)) }
      ang += av
      kick *= 0.96
      ctx.drawImage(ground, 0, 0, w, h)
      ctx.save()
      ctx.translate(fold.cx, fold.horizon); ctx.rotate(ang); ctx.translate(-fold.cx, -fold.horizon)
      ctx.drawImage(fold.c, 0, 0, w, h)
      ctx.restore()
      // lueur chaude de fin d'après-midi au fond du coude
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.16 + 0.03 * Math.sin(t * 0.01); dot(ctx, amber, fold.cx + fold.r * 0.4, fold.cy, fold.r * 1.4)
      // éclats de verre et gravats en suspension
      for (const s of shards) {
        s.x += s.vx * (1 + kick * 8); s.y += s.vy * (1 + kick * 8) - kick * 0.3; s.a += s.va
        if (s.y < h * 0.15 || s.x < w * 0.3 || s.x > w + 10 || s.y > h) { s.x = rnd(w * 0.4, w); s.y = rnd(h * 0.5, h * 0.9) }
        const face = Math.cos(s.a)
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 0.75
        ctx.fillStyle = s.k ? (face > 0 ? '#c4d0dc' : '#5f6b78') : (face > 0 ? '#4b4f55' : '#2c2f34')
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a * 0.7); ctx.scale(Math.max(0.15, Math.abs(face)), 1)
        ctx.beginPath(); ctx.moveTo(-s.s, -s.s * 0.6); ctx.lineTo(s.s * 0.8, -s.s * 0.3); ctx.lineTo(s.s * 0.3, s.s * 0.7); ctx.closePath(); ctx.fill()
        ctx.restore()
        if (s.k && face > 0.92) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (face - 0.92) * 10; dot(ctx, white, s.x, s.y, s.s * 2.2) }
      }
      ctx.globalCompositeOperation = 'lighter'
      for (const m of motes) {
        m.y -= m.v; m.x += Math.sin(t * 0.01 + m.p) * 0.2
        if (m.y < -4) { m.y = h + 4; m.x = rnd(w) }
        ctx.globalAlpha = 0.25; dot(ctx, dustG, m.x, m.y, m.r * 2)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // la toupie : rotation, précession, et parfois… elle vacille
      if (--nextWob <= 0) { wobT = 0.2; nextWob = Math.round(rnd(600, 900)) }
      if (wobT > 0.045) wobT *= 0.994
      wob += (wobT - wob) * 0.05
      spin += 0.55
      const tilt = Math.sin(t * 0.12) * wob
      const ox = Math.cos(t * 0.12) * ts * wob * 1.5
      ctx.fillStyle = 'rgba(0,0,0,0.45)'
      ctx.beginPath(); ctx.ellipse(tx + ox, ty + ts * 0.02, ts * (0.45 + wob), ts * 0.1, 0, 0, TAU); ctx.fill()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.18; dot(ctx, amber, tx, ty - ts * 0.4, ts * 1.2)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.save()
      ctx.translate(tx + ox, ty); ctx.rotate(tilt)
      ctx.fillStyle = body
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(ts * 0.1, -ts * 0.08, ts * 0.5, -ts * 0.3, ts * 0.48, -ts * 0.5)
      ctx.bezierCurveTo(ts * 0.46, -ts * 0.62, ts * 0.2, -ts * 0.66, ts * 0.07, -ts * 0.66)
      ctx.lineTo(ts * 0.06, -ts * 0.95); ctx.quadraticCurveTo(0, -ts * 1.0, -ts * 0.06, -ts * 0.95)
      ctx.lineTo(-ts * 0.07, -ts * 0.66)
      ctx.bezierCurveTo(-ts * 0.2, -ts * 0.66, -ts * 0.46, -ts * 0.62, -ts * 0.48, -ts * 0.5)
      ctx.bezierCurveTo(-ts * 0.5, -ts * 0.3, -ts * 0.1, -ts * 0.08, 0, 0)
      ctx.fill()
      // stries qui défilent : illusion de rotation
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(0.8, ts * 0.015)
      for (let k = 0; k < 6; k++) {
        const ph = spin + (k * TAU) / 6
        if (Math.cos(ph) < 0) continue
        const xx = Math.sin(ph) * ts * 0.44
        ctx.beginPath(); ctx.moveTo(xx * 0.3, -ts * 0.12); ctx.lineTo(xx, -ts * 0.5); ctx.lineTo(xx * 0.25, -ts * 0.64); ctx.stroke()
      }
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-ts * 0.48, -ts * 0.52, ts * 0.96, ts * 0.025)
      ctx.restore()
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Mad Max: Fury Road : le convoi fonce devant la tempête de sable ═════════════
/** Bande de relief qui boucle sur 2w (pour le défilement) */
function duneBand(W2, H, base, amps, col, rim, detail) {
  const [c, g] = off(W2, H)
  const ks = amps.map(([k, a]) => [k, a, rnd(TAU)])
  const yAt = (x) => base + ks.reduce((s, [k, a, p]) => s + Math.sin((x / W2) * TAU * k + p) * a, 0)
  g.fillStyle = col
  g.beginPath(); g.moveTo(0, H)
  for (let x = 0; x <= W2; x += 6) g.lineTo(x, yAt(x))
  g.lineTo(W2, H); g.closePath(); g.fill()
  if (rim) {
    g.strokeStyle = rim; g.lineWidth = 1.5
    g.beginPath(); for (let x = 0; x <= W2; x += 6) x ? g.lineTo(x, yAt(x) + 0.5) : g.moveTo(x, yAt(x) + 0.5); g.stroke()
  }
  if (detail) detail(g, yAt)
  return c
}

/** Le War Rig vu de profil, roulant vers la gauche (roues dessinées à part) */
function warRigSprite(L) {
  const H = L * 0.34
  const [c, g] = off(L, H)
  const dark = '#170804', rim = 'rgba(255,150,70,0.55)'
  const gy = H * 0.78 // axe des roues
  g.fillStyle = dark
  // châssis
  g.fillRect(L * 0.04, gy - H * 0.1, L * 0.92, H * 0.08)
  // pare-buffle à piques
  g.beginPath(); g.moveTo(0, gy); g.lineTo(L * 0.05, gy - H * 0.3); g.lineTo(L * 0.07, gy - H * 0.3); g.lineTo(L * 0.07, gy); g.fill()
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(L * 0.02 + i * L * 0.012, gy - H * 0.05 - i * H * 0.06); g.lineTo(-L * 0.02, gy - H * 0.08 - i * H * 0.06); g.lineTo(L * 0.03 + i * L * 0.012, gy - H * 0.09 - i * H * 0.06); g.fill() }
  // capot et moteur à compresseur
  g.fillRect(L * 0.06, gy - H * 0.36, L * 0.12, H * 0.28)
  g.fillRect(L * 0.09, gy - H * 0.5, L * 0.06, H * 0.15)
  g.fillRect(L * 0.085, gy - H * 0.56, L * 0.07, H * 0.05)
  // cabine
  g.beginPath(); g.moveTo(L * 0.17, gy - H * 0.1); g.lineTo(L * 0.17, gy - H * 0.56); g.lineTo(L * 0.22, gy - H * 0.66); g.lineTo(L * 0.3, gy - H * 0.66); g.lineTo(L * 0.31, gy - H * 0.1); g.fill()
  g.fillStyle = 'rgba(255,170,90,0.18)'; g.fillRect(L * 0.2, gy - H * 0.58, L * 0.08, H * 0.14) // vitre
  g.fillStyle = dark
  // cheminées d'échappement
  g.fillRect(L * 0.305, gy - H * 0.98, L * 0.012, H * 0.88); g.fillRect(L * 0.322, gy - H * 0.94, L * 0.012, H * 0.84)
  // carcasse de voiture soudée derrière la cabine
  g.beginPath(); g.moveTo(L * 0.34, gy - H * 0.12); g.lineTo(L * 0.34, gy - H * 0.42); g.quadraticCurveTo(L * 0.39, gy - H * 0.62, L * 0.45, gy - H * 0.42); g.lineTo(L * 0.45, gy - H * 0.12); g.fill()
  // citerne
  g.beginPath()
  g.moveTo(L * 0.47, gy - H * 0.14); g.lineTo(L * 0.47, gy - H * 0.52); g.quadraticCurveTo(L * 0.47, gy - H * 0.64, L * 0.53, gy - H * 0.64)
  g.lineTo(L * 0.92, gy - H * 0.64); g.quadraticCurveTo(L * 0.97, gy - H * 0.64, L * 0.97, gy - H * 0.52); g.lineTo(L * 0.97, gy - H * 0.14); g.fill()
  // cerclages et passerelle
  g.fillStyle = 'rgba(255,150,70,0.16)'
  for (let i = 0; i < 6; i++) g.fillRect(L * (0.52 + i * 0.075), gy - H * 0.64, L * 0.006, H * 0.5)
  g.fillStyle = dark
  g.fillRect(L * 0.48, gy - H * 0.7, L * 0.48, H * 0.02)
  for (let i = 0; i < 9; i++) g.fillRect(L * (0.49 + i * 0.055), gy - H * 0.75, L * 0.004, H * 0.07)
  // liseré du soleil couchant sur les arêtes
  g.strokeStyle = rim; g.lineWidth = Math.max(1, L * 0.003)
  g.beginPath(); g.moveTo(L * 0.53, gy - H * 0.64); g.lineTo(L * 0.92, gy - H * 0.64); g.moveTo(L * 0.22, gy - H * 0.66); g.lineTo(L * 0.3, gy - H * 0.66); g.moveTo(L * 0.06, gy - H * 0.36); g.lineTo(L * 0.17, gy - H * 0.36); g.stroke()
  const wheels = [0.1, 0.26, 0.31, 0.55, 0.62, 0.82, 0.89].map((x) => [L * x, gy, H * (x < 0.15 ? 0.17 : 0.19)])
  return { c, L, H, wheels, stacks: [[L * 0.311, gy - H * 0.98], [L * 0.328, gy - H * 0.94]], gy }
}

/** Voiture de guerre hérissée de piques */
function warCarSprite(L) {
  const H = L * 0.5
  const [c, g] = off(L, H)
  const gy = H * 0.78
  g.fillStyle = '#160703'
  g.beginPath(); g.moveTo(0, gy - H * 0.1); g.lineTo(L * 0.08, gy - H * 0.32); g.lineTo(L * 0.35, gy - H * 0.36); g.lineTo(L * 0.45, gy - H * 0.58); g.lineTo(L * 0.7, gy - H * 0.58); g.lineTo(L * 0.82, gy - H * 0.38); g.lineTo(L, gy - H * 0.34); g.lineTo(L, gy - H * 0.05); g.lineTo(0, gy - H * 0.05); g.fill()
  // piques
  for (let i = 0; i < 14; i++) { const x = L * (0.1 + i * 0.065); g.beginPath(); g.moveTo(x - 2, gy - H * 0.4); g.lineTo(x + rnd(-6, 6), gy - H * rnd(0.7, 0.95)); g.lineTo(x + 2, gy - H * 0.4); g.fill() }
  // moteur et pots qui dépassent
  g.fillRect(L * 0.1, gy - H * 0.52, L * 0.12, H * 0.18)
  g.fillRect(L * 0.82, gy - H * 0.5, L * 0.16, H * 0.05)
  g.strokeStyle = 'rgba(255,150,70,0.5)'; g.lineWidth = 1
  g.beginPath(); g.moveTo(L * 0.45, gy - H * 0.58); g.lineTo(L * 0.7, gy - H * 0.58); g.stroke()
  return { c, L, H, gy, wheels: [[L * 0.18, gy, H * 0.2], [L * 0.8, gy, H * 0.26]], pipe: [L * 0.98, gy - H * 0.475] }
}

/** Le camion-sono : mur d'enceintes et guitariste suspendu */
function doofSprite(L) {
  const H = L * 0.62
  const [c, g] = off(L, H)
  const gy = H * 0.82
  g.fillStyle = '#150703'
  g.fillRect(L * 0.08, gy - H * 0.1, L * 0.9, H * 0.08)
  g.fillRect(L * 0.06, gy - H * 0.3, L * 0.2, H * 0.22) // cabine
  g.fillRect(L * 0.3, gy - H * 0.92, L * 0.66, H * 0.82) // mur d'enceintes
  g.fillStyle = 'rgba(255,140,60,0.22)'
  for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(L * (0.36 + k * 0.105), gy - H * (0.82 - r * 0.15), H * 0.045, 0, TAU); g.fill() }
  g.fillStyle = '#150703'
  // tambours sur l'arrière
  for (let i = 0; i < 3; i++) g.fillRect(L * (0.9 + i * 0.02), gy - H * (1.0 - i * 0.02), L * 0.018, H * 0.08)
  // le guitariste suspendu à l'avant, sur ses élastiques
  g.strokeStyle = '#150703'; g.lineWidth = 1.2
  g.beginPath(); g.moveTo(L * 0.12, gy - H * 0.95); g.lineTo(L * 0.3, gy - H * 0.92); g.moveTo(L * 0.12, gy - H * 0.95); g.lineTo(L * 0.06, gy - H * 0.3); g.stroke()
  g.fillRect(L * 0.1, gy - H * 0.86, L * 0.04, H * 0.2)
  g.beginPath(); g.arc(L * 0.12, gy - H * 0.9, H * 0.035, 0, TAU); g.fill()
  return { c, L, H, gy, wheels: [[L * 0.17, gy, H * 0.12], [L * 0.6, gy, H * 0.13], [L * 0.85, gy, H * 0.13]], guitar: [L * 0.05, gy - H * 0.76] }
}

function drawWheel(ctx, x, y, r, a) {
  ctx.fillStyle = '#0d0503'
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill()
  ctx.strokeStyle = 'rgba(70,35,18,0.8)'; ctx.lineWidth = Math.max(1, r * 0.08)
  ctx.beginPath()
  for (let k = 0; k < 3; k++) { const b = a + (k * Math.PI) / 3; ctx.moveTo(x + Math.cos(b) * r * 0.55, y + Math.sin(b) * r * 0.55); ctx.lineTo(x - Math.cos(b) * r * 0.55, y - Math.sin(b) * r * 0.55) }
  ctx.stroke()
  ctx.fillStyle = 'rgba(150,80,40,0.55)'; ctx.beginPath(); ctx.arc(x, y, r * 0.15, 0, TAU); ctx.fill()
  ctx.strokeStyle = 'rgba(255,150,70,0.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r * 0.95, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke()
}

function furySetup(ctx, w, h) {
  const land = w > h, small = Math.min(w, h)
  const W2 = w * 2
  const far = duneBand(W2, h * 0.36, h * 0.17, [[3, h * 0.03], [7, h * 0.015], [2, h * 0.02]], '#6e3018', 'rgba(255,190,120,0.22)', (g, yAt) => {
    // mesas tabulaires au loin
    for (let i = 0; i < 7; i++) {
      const x = rnd(W2), mw = rnd(60, 160), mh = h * rnd(0.04, 0.09), y = yAt(x) + 2
      g.fillStyle = '#6e3018'
      g.beginPath(); g.moveTo(x - mw * 0.6, y); g.lineTo(x - mw * 0.4, y - mh); g.lineTo(x + mw * 0.4, y - mh); g.lineTo(x + mw * 0.6, y); g.fill()
      g.fillStyle = 'rgba(255,190,120,0.2)'; g.fillRect(x - mw * 0.4, y - mh, mw * 0.8, 1.5)
    }
  })
  const mid = duneBand(W2, h * 0.3, h * 0.12, [[4, h * 0.03], [9, h * 0.012]], '#46190a', 'rgba(255,160,90,0.25)')
  const near = duneBand(W2, h * 0.22, h * 0.06, [[5, h * 0.008], [13, h * 0.004]], '#2a0f06', null, (g, yAt) => {
    // ornières et cailloux
    g.fillStyle = 'rgba(0,0,0,0.25)'
    for (let x = 0; x < W2; x += rnd(6, 30)) g.fillRect(x, yAt(x) + rnd(4, h * 0.15), rnd(2, 8), rnd(1, 3))
    g.strokeStyle = 'rgba(255,140,70,0.08)'; g.lineWidth = 2
    for (const k of [0.35, 0.55]) { g.beginPath(); g.moveTo(0, h * 0.06 + h * 0.16 * k); g.lineTo(W2, h * 0.06 + h * 0.16 * k); g.stroke() }
  })
  const groundY = h * (land ? 0.86 : 0.88)
  // la tempête : un mur de sable et d'éclairs pré-rendu
  const [storm, sg] = off(w, h)
  {
    const sx = w * (land ? 0.68 : 0.6), sy = h * 0.4
    const dust = glow('90,40,20'), lit = glow('200,110,60'), dark = glow('35,14,8')
    // colonnes de sable qui montent jusqu'au ciel
    for (let i = 0; i < 160; i++) {
      const u = Math.random(), x = sx + (u - 0.45) * small * 1.6 + rnd(-30, 30)
      const y = h * 0.66 - Math.pow(Math.random(), 0.7) * h * (0.55 - Math.abs(u - 0.5) * 0.4)
      sg.globalAlpha = rnd(0.18, 0.42); dot(sg, Math.random() < 0.55 ? dust : dark, x, y, rnd(50, 140))
    }
    // volutes sombres au cœur de la tempête
    for (let i = 0; i < 26; i++) { sg.globalAlpha = rnd(0.2, 0.35); dot(sg, dark, sx + rnd(-small * 0.4, small * 0.5), sy + rnd(-small * 0.2, small * 0.2), rnd(70, 150)) }
    sg.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 30; i++) { sg.globalAlpha = rnd(0.03, 0.08); dot(sg, lit, sx + rnd(-small * 0.6, small * 0.6), sy - small * rnd(0.1, 0.35), rnd(40, 110)) }
    sg.globalCompositeOperation = 'source-over'; sg.globalAlpha = 1
  }
  const stormX = w * (land ? 0.68 : 0.6), stormY = h * 0.4
  // véhicules
  const rig = warRigSprite(Math.round(land ? w * 0.36 : w * 0.58))
  const car = warCarSprite(Math.round(rig.L * 0.32))
  const doof = doofSprite(Math.round(rig.L * 0.45))
  const rigX = land ? w * 0.28 : w * 0.02
  const units = [
    { s: rig, x: rigX, p: 0 },
    { s: car, x: rigX + rig.L + (land ? w * 0.025 : w * 0.03), p: 1.3 },
    { s: doof, x: rigX + rig.L + car.L + (land ? w * 0.045 : w * 0.06), p: 2.1 },
  ]
  const sun = glow('255,220,160'), fireG = glow('255,140,40'), hot = glow('255,230,160'), dustG = glow('170,90,50'), smoke = glow('40,20,12'), bolt = glow('200,220,255')
  let dust = [], fire = [], puffs = []
  const debris = Array.from({ length: 60 }, () => ({ x: rnd(w), y: rnd(h * 0.1, h * 0.8), v: rnd(3, 9), s: rnd(1, 3), p: rnd(TAU) }))
  const tornado = Array.from({ length: 36 }, (_, i) => ({ k: i / 36, a: rnd(TAU) }))
  const grain = grainLayer(0.08, true)
  let t = 0, scroll = 0, light = null, nextLight = 60, nextFire = 80
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      scroll += 1
      // soleil voilé
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.5; dot(ctx, sun, w * (land ? 0.3 : 0.25), h * 0.62, small * 0.3)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // la tempête qui « bouillonne »
      const b = 1 + 0.02 * Math.sin(t * 0.01)
      ctx.save(); ctx.translate(stormX, stormY); ctx.scale(b, 1 / b); ctx.rotate(Math.sin(t * 0.004) * 0.02); ctx.translate(-stormX, -stormY)
      ctx.drawImage(storm, 0, 0, w, h)
      ctx.restore()
      // tornade de feu dans la tempête
      ctx.globalCompositeOperation = 'lighter'
      const tx0 = stormX + small * 0.25 + Math.sin(t * 0.006) * small * 0.08
      for (const p of tornado) {
        p.a += 0.12 + p.k * 0.05
        const y = h * 0.66 - p.k * h * 0.42, rr = small * (0.012 + p.k * 0.06)
        const x = tx0 + Math.cos(p.a) * rr + p.k * small * 0.08
        ctx.globalAlpha = 0.18 + 0.3 * (1 - p.k) * (0.6 + 0.4 * Math.sin(p.a))
        dot(ctx, p.k < 0.6 ? fireG : dustG, x, y, rr * 0.7 + 8)
      }
      // éclairs dans la tempête
      if (!light && --nextLight <= 0) {
        const pts = []
        let x = stormX + rnd(-small * 0.05, small * 0.5), y = stormY - small * 0.3
        for (let i = 0; i < 12; i++) { pts.push([x, y]); x += rnd(-22, 22); y += rnd(8, 24) }
        light = { pts, l: 8, x: pts[0][0], y: stormY }
        nextLight = Math.round(rnd(60, 160))
      }
      if (light) {
        const k = light.l / 8
        ctx.globalAlpha = 0.35 * k; dot(ctx, bolt, light.x, light.y, small * 0.4)
        ctx.globalAlpha = k
        ctx.strokeStyle = 'rgba(220,235,255,0.9)'; ctx.lineWidth = 1.6
        ctx.beginPath(); light.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke()
        if (--light.l <= 0) light = null
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // reliefs qui défilent (le convoi file vers la gauche)
      for (const [band, sp, y] of [[far, 0.15, h * 0.5], [mid, 0.6, h * 0.66], [near, 2.4, groundY - h * 0.06]]) {
        const o = (scroll * sp) % W2
        ctx.drawImage(band, o - W2, y, band.W, band.H)
        ctx.drawImage(band, o, y, band.W, band.H)
      }
      // brume de sable au ras du sol
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.12; dot(ctx, dustG, w * 0.7, groundY, w * 0.4)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // le convoi
      for (const u of units) {
        const s = u.s
        const bob = Math.sin(t * 0.35 + u.p) * 1.2 + Math.sin(t * 0.13 + u.p) * 1.5
        const x = u.x + Math.sin(t * 0.008 + u.p) * w * 0.01, y = groundY - s.gy + bob
        u.cx = x; u.cy = y
        ctx.drawImage(s.c, x, y, s.c.W, s.c.H)
        for (const [wx, wy, r] of s.wheels) {
          drawWheel(ctx, x + wx, y + wy + (r > s.H * 0.15 ? 0 : 0), r, -t * 0.4)
          if (Math.random() < 0.5 && dust.length < 90) dust.push({ x: x + wx + r, y: groundY, r: rnd(6, 14), vx: rnd(1.5, 3.5), vy: rnd(-0.8, -0.2), l: 0, L: rnd(40, 70) })
        }
      }
      // fumée noire des cheminées du War Rig
      const R0 = units[0]
      if (t % 3 === 0) for (const [sx, sy] of rig.stacks) puffs.push({ x: R0.cx + sx, y: R0.cy + sy, r: 4, l: 0 })
      puffs = puffs.filter((p) => p.l++ < 50)
      for (const p of puffs) { p.x += 2.2; p.y -= 0.6; p.r += 0.5; ctx.globalAlpha = 0.5 * (1 - p.l / 50); dot(ctx, smoke, p.x, p.y, p.r) }
      ctx.globalAlpha = 1
      // nuages de poussière soulevés par les roues
      ctx.globalCompositeOperation = 'source-over'
      dust = dust.filter((d) => d.l++ < d.L)
      for (const d of dust) { d.x += d.vx; d.y += d.vy; d.r += 0.6; ctx.globalAlpha = 0.22 * (1 - d.l / d.L); dot(ctx, dustG, d.x, d.y, d.r) }
      // flammes : guitare lance-flammes et pots d'échappement
      ctx.globalCompositeOperation = 'lighter'
      const D = units[2], C = units[1]
      if (--nextFire <= 0) {
        for (let i = 0; i < 26; i++) fire.push({ x: D.cx + doof.guitar[0], y: D.cy + doof.guitar[1], vx: rnd(-7, -3), vy: rnd(-4.5, -1.5), l: 0, L: rnd(14, 26) })
        nextFire = Math.round(rnd(70, 130))
      }
      if (Math.random() < 0.3) for (let i = 0; i < 3; i++) fire.push({ x: C.cx + car.pipe[0], y: C.cy + car.pipe[1], vx: rnd(2, 4), vy: rnd(-0.6, 0.2), l: 0, L: rnd(6, 12) })
      fire = fire.filter((f) => f.l++ < f.L)
      for (const f of fire) {
        f.x += f.vx + 1.5; f.y += f.vy; f.vy -= 0.08
        const k = f.l / f.L
        ctx.globalAlpha = 0.9 * (1 - k); dot(ctx, k < 0.3 ? hot : fireG, f.x, f.y, 4 + k * 12)
      }
      // débris et sable emportés par le vent
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'rgba(40,16,8,0.7)'
      for (const d of debris) {
        d.x += d.v; d.y += Math.sin(t * 0.05 + d.p) * 0.6
        if (d.x > w + 10) { d.x = -10; d.y = rnd(h * 0.1, h * 0.85) }
        ctx.globalAlpha = 0.6
        ctx.fillRect(d.x, d.y, d.s * 3, d.s * 0.7)
      }
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Seul sur Mars : l'Hab, le rover, une tempête de poussière qui approche ═════════════
function marsSetup(ctx, w, h) {
  const land = w > h, small = Math.min(w, h)
  const hor = h * (land ? 0.57 : 0.66)
  const [bg, g] = off(w, h)
  {
    // le front de la tempête de poussière, sur l'horizon à gauche
    const sd = glow('120,52,26'), sl = glow('200,120,80')
    for (let i = 0; i < 60; i++) { const u = Math.random(); g.globalAlpha = rnd(0.12, 0.3); dot(g, Math.random() < 0.7 ? sd : sl, w * (0.0 + u * 0.45), hor - h * 0.04 - Math.random() * h * 0.16 * (1 - u * 0.8), rnd(40, 110)) }
    // nuages de glace d'eau, très fins
    g.globalAlpha = 1
    g.strokeStyle = 'rgba(210,225,255,0.06)'; g.lineWidth = 2
    for (let i = 0; i < 14; i++) { const y = h * rnd(0.12, 0.3), x = w * rnd(0.4, 1); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 60, y - 6, x + 120, y + 4, x + rnd(160, 260), y - 2); g.stroke() }
    // reliefs lointains : remparts de cratères et mesas
    for (const [y0, amp, col, n] of [[hor - h * 0.06, h * 0.05, '#b4683f', 5], [hor - h * 0.02, h * 0.04, '#94502c', 8], [hor + h * 0.02, h * 0.02, '#7a3c1f', 12]]) {
      g.fillStyle = col
      g.beginPath(); g.moveTo(0, h)
      const ph = rnd(TAU)
      for (let x = 0; x <= w; x += 4) {
        let y = y0 + Math.sin(x / w * n + ph) * amp * 0.4 + Math.sin(x / w * n * 2.7 + ph * 2) * amp * 0.2
        if (Math.sin(x / w * n * 0.7 + ph) > 0.75) y -= amp * 0.8 // mesas à sommet plat
        g.lineTo(x, y)
      }
      g.lineTo(w, h); g.fill()
      g.fillStyle = 'rgba(255,200,150,0.06)'; g.fillRect(0, y0 - amp, w, amp * 0.5)
    }
    // plaine, cailloux, traces du rover
    const pg = g.createLinearGradient(0, hor, 0, h)
    pg.addColorStop(0, '#80401f'); pg.addColorStop(1, '#3a170b')
    g.fillStyle = pg; g.fillRect(0, hor + h * 0.03, w, h)
    for (let i = 0; i < 260; i++) {
      const y = rnd(hor + h * 0.03, h), k = (y - hor) / (h - hor), r = rnd(1, 4) * (0.4 + k * 2)
      g.fillStyle = 'rgba(40,14,6,0.55)'; g.beginPath(); g.ellipse(rnd(w), y, r, r * 0.5, 0, 0, TAU); g.fill()
      g.fillStyle = 'rgba(255,190,140,0.12)'; g.beginPath(); g.ellipse(rnd(w), y - r * 0.2, r * 0.6, r * 0.2, 0, 0, TAU); g.fill()
    }
    g.strokeStyle = 'rgba(40,14,6,0.35)'; g.lineWidth = 2
    for (const o of [0, 10]) { g.beginPath(); g.moveTo(w * 0.62 + o, hor + h * 0.06); g.bezierCurveTo(w * 0.5 + o, h * 0.82, w * 0.3 + o, h * 0.9, w * 0.05 + o * 2, h * 1.02); g.stroke() }
  }
  // l'Hab, les panneaux solaires, le rover, l'antenne
  const [fg, f] = off(w, h)
  const hx = w * (land ? 0.8 : 0.66), hy = hor + h * 0.07, hs = small * (land ? 0.2 : 0.24)
  const panels = []
  {
    // panneaux solaires en rangées
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
      const px = hx - hs * (1.6 - k * 0.42) - r * hs * 0.1, py = hy + hs * (0.08 + r * 0.14), pw = hs * 0.36, ph = hs * 0.07
      f.fillStyle = '#20263a'; f.beginPath(); f.moveTo(px, py); f.lineTo(px + pw, py); f.lineTo(px + pw * 1.06, py + ph); f.lineTo(px + pw * 0.06, py + ph); f.fill()
      f.strokeStyle = 'rgba(150,170,220,0.25)'; f.lineWidth = 0.6
      for (let i = 1; i < 5; i++) { f.beginPath(); f.moveTo(px + pw * i / 5, py); f.lineTo(px + pw * i / 5 + pw * 0.06, py + ph); f.stroke() }
      f.fillStyle = '#2a1208'; f.fillRect(px + pw * 0.48, py + ph, 1.5, ph * 0.8)
      panels.push([px, py, pw, ph])
    }
    // l'Hab : tente gonflable blanche à nervures
    const hw = hs * 1.0, hh = hs * 0.38
    const hg = f.createLinearGradient(hx - hw / 2, 0, hx + hw / 2, 0)
    hg.addColorStop(0, '#e9ddd0'); hg.addColorStop(0.6, '#c8b6a6'); hg.addColorStop(1, '#8c7363')
    f.fillStyle = hg
    f.beginPath(); f.moveTo(hx - hw / 2, hy); f.bezierCurveTo(hx - hw / 2, hy - hh * 1.3, hx + hw / 2, hy - hh * 1.3, hx + hw / 2, hy); f.closePath(); f.fill()
    f.strokeStyle = 'rgba(90,60,45,0.35)'; f.lineWidth = 1
    for (let i = 1; i < 8; i++) { const x = hx - hw / 2 + hw * i / 8; f.beginPath(); f.moveTo(x, hy); f.quadraticCurveTo(x + (x - hx) * 0.1, hy - hh * 1.1, hx + (x - hx) * 0.4, hy - hh * 0.98); f.stroke() }
    f.fillStyle = 'rgba(80,40,20,0.35)'; f.fillRect(hx - hw / 2, hy - 3, hw, 3)
    // sas cylindriques
    for (const d of [-1, 1]) {
      const ax = hx + d * hw * 0.56
      f.fillStyle = d < 0 ? '#d8ccbe' : '#9c8676'
      f.beginPath(); f.ellipse(ax, hy - hh * 0.32, hs * 0.08, hh * 0.32, 0, 0, TAU); f.fill()
      f.fillRect(ax - hs * 0.08, hy - hh * 0.64, hs * 0.16, hh * 0.64)
      f.fillStyle = 'rgba(40,30,30,0.6)'; f.fillRect(ax - hs * 0.03, hy - hh * 0.5, hs * 0.06, hh * 0.35)
    }
    // antenne parabolique et mât
    f.strokeStyle = '#3a2216'; f.lineWidth = 1.5
    f.beginPath(); f.moveTo(hx + hw * 0.3, hy - hh * 0.9); f.lineTo(hx + hw * 0.32, hy - hh * 1.9); f.stroke()
    f.fillStyle = '#d6cabc'; f.beginPath(); f.ellipse(hx + hw * 0.32, hy - hh * 1.95, hs * 0.07, hs * 0.03, -0.5, 0, TAU); f.fill()
    // le rover pressurisé
    const rx = hx + hs * (land ? 0.75 : 0.2), ry = hy + hs * (land ? 0.32 : 0.55), rs = hs * 0.55
    f.fillStyle = '#d9cdbf'
    f.beginPath(); f.moveTo(rx - rs * 0.5, ry - rs * 0.12); f.lineTo(rx - rs * 0.42, ry - rs * 0.36); f.lineTo(rx + rs * 0.36, ry - rs * 0.38); f.lineTo(rx + rs * 0.5, ry - rs * 0.18); f.lineTo(rx + rs * 0.5, ry - rs * 0.08); f.lineTo(rx - rs * 0.5, ry - rs * 0.06); f.fill()
    f.fillStyle = '#9a8474'; f.fillRect(rx - rs * 0.5, ry - rs * 0.12, rs, rs * 0.06)
    f.fillStyle = 'rgba(40,40,60,0.8)'; f.fillRect(rx - rs * 0.38, ry - rs * 0.3, rs * 0.16, rs * 0.08); f.fillRect(rx - rs * 0.12, ry - rs * 0.3, rs * 0.12, rs * 0.08)
    f.fillStyle = '#22283a'; f.fillRect(rx - rs * 0.4, ry - rs * 0.44, rs * 0.7, rs * 0.05) // panneau sur le toit
    for (let i = 0; i < 3; i++) { f.fillStyle = '#1a0b05'; f.beginPath(); f.arc(rx - rs * 0.36 + i * rs * 0.36, ry, rs * 0.09, 0, TAU); f.fill(); f.fillStyle = '#5a4a40'; f.beginPath(); f.arc(rx - rs * 0.36 + i * rs * 0.36, ry, rs * 0.035, 0, TAU); f.fill() }
    f.fillStyle = 'rgba(30,10,4,0.4)'; f.beginPath(); f.ellipse(rx, ry + rs * 0.08, rs * 0.6, rs * 0.04, 0, 0, TAU); f.fill()
    f.panelsInfo = { rx, ry, rs, hw, hh }
  }
  const { rx, ry, rs, hw, hh } = f.panelsInfo
  // astronaute près du rover
  const ax = land ? hx + hs * 0.42 : hx - hs * 0.9, ay = hy + hs * (land ? 0.42 : 0.9), as = hs * 0.36
  const sunG = glow('235,240,255'), halo = glow('255,210,170'), warm = glow('255,190,110'), redG = glow('255,60,40'), dustG = glow('200,110,60'), white = glow('255,255,255')
  const motes = Array.from({ length: 70 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(0.6, 2), v: rnd(0.2, 0.7), p: rnd(TAU) }))
  const devil = Array.from({ length: 40 }, (_, i) => ({ k: i / 40, a: rnd(TAU) }))
  let streaks = []
  const grain = grainLayer(0.07, true)
  let t = 0, gust = 0, nextGust = 300, dvx = w * 0.92
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // petit soleil pâle et halo bleuté (le crépuscule martien est bleu)
      const sx = w * (land ? 0.6 : 0.5), sy = h * (land ? 0.34 : 0.4)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.35; dot(ctx, halo, sx, sy, small * 0.32)
      ctx.globalAlpha = 0.25; dot(ctx, glow('150,190,255'), sx, sy, small * 0.1)
      ctx.globalAlpha = 0.9; dot(ctx, sunG, sx, sy, small * 0.018)
      // Phobos qui traverse le ciel, Deimos immobile
      const ph = (t * 0.00025) % 1
      const px = w * (1.05 - ph * 0.7), py = h * (0.3 - Math.sin(ph * Math.PI) * 0.12)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 0.85; ctx.fillStyle = '#b9a395'
      ctx.beginPath(); ctx.ellipse(px, py, small * 0.012, small * 0.008, 0.4, 0, TAU); ctx.fill()
      ctx.fillStyle = '#4a3328'; ctx.beginPath(); ctx.ellipse(px + small * 0.003, py + small * 0.002, small * 0.008, small * 0.006, 0.4, 0, TAU); ctx.fill()
      ctx.globalAlpha = 0.7; ctx.fillStyle = '#e8d8c8'; ctx.fillRect(w * 0.9, h * 0.2, 2, 2)
      ctx.globalAlpha = 1
      ctx.drawImage(bg, 0, 0, w, h)
      // tourbillon de poussière qui traverse la plaine
      dvx -= 0.35; if (dvx < -w * 0.1) dvx = w * 1.1
      const dvy = hor + h * 0.02
      ctx.globalAlpha = 0.25; ctx.fillStyle = 'rgba(40,14,6,0.5)'; ctx.beginPath(); ctx.ellipse(dvx + 10, dvy + 3, small * 0.04, small * 0.006, 0, 0, TAU); ctx.fill()
      for (const p of devil) {
        p.a += 0.18 - p.k * 0.08
        const y = dvy - p.k * h * 0.26, rr = small * (0.006 + p.k * p.k * 0.05)
        const x = dvx + Math.cos(p.a) * rr + p.k * small * 0.05 + Math.sin(t * 0.03 + p.k * 4) * p.k * 10
        ctx.globalAlpha = 0.32 * (1 - p.k * 0.7) * (0.6 + 0.4 * Math.sin(p.a))
        dot(ctx, dustG, x, y, rr * 0.8 + 6)
      }
      ctx.globalAlpha = 1
      ctx.drawImage(fg, 0, 0, w, h)
      // reflets qui glissent sur les panneaux
      ctx.globalCompositeOperation = 'lighter'
      const sweep = (t * 0.004) % 1.6
      for (const [x, y, pw, ph2] of panels) {
        const u = sweep - (x - hx) / (w * 0.6)
        if (u > 0 && u < 1) { ctx.globalAlpha = Math.sin(u * Math.PI) * 0.35; ctx.fillStyle = 'rgb(200,220,255)'; ctx.fillRect(x + pw * u, y, pw * 0.12, ph2) }
      }
      // hublots de l'Hab, balise rouge, phares du rover
      ctx.globalAlpha = 0.5 + 0.08 * Math.sin(t * 0.05); dot(ctx, warm, hx - hw * 0.56, hy - hh * 0.33, hs * 0.08)
      ctx.globalAlpha = 0.4; dot(ctx, warm, hx, hy - hh * 0.2, hs * 0.25)
      const blink = t % 60 < 6 ? 1 : 0
      ctx.globalAlpha = blink * 0.9; dot(ctx, redG, hx + hw * 0.32, hy - hh * 1.9, 8)
      ctx.globalAlpha = 0.55; dot(ctx, white, rx - rs * 0.5, ry - rs * 0.12, rs * 0.07)
      // l'astronaute : combinaison blanche, visière dorée
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      const turn = Math.sin(t * 0.01) * 0.5
      ctx.save(); ctx.translate(ax, ay)
      ctx.fillStyle = 'rgba(30,10,4,0.4)'; ctx.beginPath(); ctx.ellipse(as * 0.3, 0, as * 0.4, as * 0.05, 0, 0, TAU); ctx.fill()
      ctx.fillStyle = '#e8e2da'
      ctx.fillRect(-as * 0.13, -as * 0.45, as * 0.1, as * 0.45); ctx.fillRect(as * 0.03, -as * 0.45, as * 0.1, as * 0.45) // jambes
      ctx.beginPath(); ctx.moveTo(-as * 0.18, -as * 0.42); ctx.lineTo(-as * 0.2, -as * 0.85); ctx.lineTo(as * 0.2, -as * 0.85); ctx.lineTo(as * 0.18, -as * 0.42); ctx.fill() // torse
      ctx.fillStyle = '#bdb3a8'; ctx.fillRect(-as * 0.3, -as * 0.85, as * 0.12, as * 0.32) // sac de survie
      ctx.fillStyle = '#e8e2da'
      ctx.fillRect(as * 0.17, -as * 0.82, as * 0.07, as * 0.36); ctx.fillRect(-as * 0.24, -as * 0.82, as * 0.07, as * 0.36) // bras
      ctx.beginPath(); ctx.arc(0, -as * 0.97, as * 0.14, 0, TAU); ctx.fill() // casque
      ctx.fillStyle = '#8a5a22'; ctx.beginPath(); ctx.ellipse(as * 0.04 + turn * as * 0.05, -as * 0.97, as * 0.09, as * 0.07, 0, 0, TAU); ctx.fill()
      ctx.fillStyle = '#ff7b39'; ctx.fillRect(-as * 0.2, -as * 0.72, as * 0.4, as * 0.03)
      ctx.restore()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.3 + 0.3 * Math.max(0, Math.sin(t * 0.02)); dot(ctx, white, ax + as * 0.06 + turn * as * 0.05, ay - as * 1.0, as * 0.06)
      // rafales : tempête de sable qui approche
      if (--nextGust <= 0) { gust = 1; nextGust = Math.round(rnd(500, 800)) }
      gust *= 0.992
      if (gust > 0.05 && Math.random() < gust) for (let i = 0; i < 3; i++) streaks.push({ x: w + 20, y: rnd(h * 0.3, h), v: rnd(10, 18), L: rnd(20, 60), l: 80 })
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = 'rgba(230,150,100,0.25)'; ctx.lineWidth = 1
      streaks = streaks.filter((s) => s.l-- > 0 && s.x > -80)
      ctx.beginPath()
      for (const s of streaks) { s.x -= s.v; ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + s.L, s.y) }
      ctx.stroke()
      if (gust > 0.02) { ctx.globalAlpha = gust * 0.18; ctx.fillStyle = '#a0502a'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1 }
      ctx.globalCompositeOperation = 'lighter'
      for (const m of motes) {
        m.x -= m.v * (1 + gust * 8); m.y += Math.sin(t * 0.02 + m.p) * 0.2
        if (m.x < -5) { m.x = w + 5; m.y = rnd(h) }
        ctx.globalAlpha = 0.25; dot(ctx, dustG, m.x, m.y, m.r * 2.5)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ The Dark Knight : Gotham sous la pluie, le signal dans les nuages ═════════════
function batShape(g, x, y, s) {
  // silhouette de chauve-souris naturaliste : doigts osseux et membranes festonnées
  g.beginPath()
  g.moveTo(x, y - s * 0.2)
  g.lineTo(x + s * 0.05, y - s * 0.33); g.lineTo(x + s * 0.07, y - s * 0.2)
  g.quadraticCurveTo(x + s * 0.3, y - s * 0.32, x + s * 0.55, y - s * 0.3)
  g.lineTo(x + s * 0.95, y - s * 0.12)
  g.quadraticCurveTo(x + s * 0.82, y - s * 0.02, x + s * 0.8, y + s * 0.12)
  g.quadraticCurveTo(x + s * 0.68, y + s * 0.02, x + s * 0.56, y + s * 0.1)
  g.quadraticCurveTo(x + s * 0.44, y - s * 0.02, x + s * 0.3, y + s * 0.12)
  g.quadraticCurveTo(x + s * 0.18, y + s * 0.02, x + s * 0.08, y + s * 0.16)
  g.lineTo(x, y + s * 0.28)
  g.lineTo(x - s * 0.08, y + s * 0.16)
  g.quadraticCurveTo(x - s * 0.18, y + s * 0.02, x - s * 0.3, y + s * 0.12)
  g.quadraticCurveTo(x - s * 0.44, y - s * 0.02, x - s * 0.56, y + s * 0.1)
  g.quadraticCurveTo(x - s * 0.68, y + s * 0.02, x - s * 0.8, y + s * 0.12)
  g.quadraticCurveTo(x - s * 0.82, y - s * 0.02, x - s * 0.95, y - s * 0.12)
  g.lineTo(x - s * 0.55, y - s * 0.3)
  g.quadraticCurveTo(x - s * 0.3, y - s * 0.32, x - s * 0.07, y - s * 0.2)
  g.lineTo(x - s * 0.05, y - s * 0.33)
  g.closePath()
}

function skylineLayer(w, h, base, hMin, hMax, col, winA, wins, spires) {
  const [c, g] = off(w, h)
  let x = -10
  while (x < w) {
    const bw = rnd(24, 70) * (h / 900), bh = h * rnd(hMin, hMax)
    g.fillStyle = col
    g.fillRect(x, base - bh, bw, bh + h)
    if (spires && Math.random() < 0.25) { // gratte-ciel à antennes (Chicago)
      g.fillRect(x + bw * 0.2, base - bh - bh * 0.15, bw * 0.6, bh * 0.15)
      g.fillRect(x + bw * 0.3, base - bh - bh * 0.4, 2, bh * 0.25); g.fillRect(x + bw * 0.65, base - bh - bh * 0.32, 2, bh * 0.17)
      if (wins) wins.push([x + bw * 0.3 + 1, base - bh - bh * 0.4, 1])
    }
    for (let yy = base - bh + 6; yy < base; yy += 7) for (let xx = x + 3; xx < x + bw - 3; xx += 6) {
      if (Math.random() < winA) {
        g.fillStyle = Math.random() < 0.8 ? `rgba(255,${rnd(190, 220)},${rnd(120, 160)},${rnd(0.35, 0.8)})` : 'rgba(180,210,255,0.5)'
        g.fillRect(xx, yy, 2, 3)
        if (wins && Math.random() < 0.02) wins.push([xx + 1, yy + 1.5, 0])
      }
    }
    x += bw + rnd(1, 8)
  }
  return c
}

function gothamSetup(ctx, w, h) {
  const land = w > h, small = Math.min(w, h)
  // nuages bas, éclairés par la ville
  const W2 = w * 2
  const [clouds, cg] = off(W2, h * 0.6)
  {
    const dark = glow('30,36,48'), lit = glow('120,100,90'), mid = glow('60,66,80')
    for (let i = 0; i < 130; i++) {
      const x = rnd(-100, W2 + 100), y = rnd(0, h * 0.5)
      cg.globalAlpha = rnd(0.15, 0.35); dot(cg, Math.random() < 0.5 ? dark : mid, x, y, rnd(60, 160))
      // boucler proprement sur la largeur
      if (x < 200) dot(cg, dark, x + W2, y, 100)
    }
    cg.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 40; i++) { cg.globalAlpha = rnd(0.03, 0.07); dot(cg, lit, rnd(W2), rnd(h * 0.3, h * 0.55), rnd(80, 180)) }
    cg.globalCompositeOperation = 'source-over'; cg.globalAlpha = 1
  }
  const twinkle = []
  const far = skylineLayer(w, h, h * 0.8, 0.12, 0.3, '#1a2230', 0.06, null, false)
  const midL = skylineLayer(w, h, h * 0.86, 0.15, 0.42, '#0e131c', 0.12, twinkle, true)
  // premier plan : tour sombre à droite avec corniche et gargouille
  const [near, ng] = off(w, h)
  const bx = w * (land ? 0.84 : 0.7), by = h * (land ? 0.56 : 0.6)
  {
    ng.fillStyle = '#05070b'
    ng.fillRect(bx, by, w - bx + 10, h)
    ng.fillRect(bx - small * 0.02, by - small * 0.012, w - bx + small * 0.04, small * 0.014) // corniche
    // colonnes art déco et fenêtres
    ng.fillStyle = 'rgba(120,140,170,0.08)'
    for (let x = bx + 10; x < w; x += small * 0.035) ng.fillRect(x, by + 10, 2, h)
    ng.fillStyle = 'rgba(255,200,140,0.25)'
    for (let i = 0; i < 18; i++) ng.fillRect(bx + rnd(10, w - bx), by + rnd(30, h - by), 3, 5)
    // gargouille
    ng.fillStyle = '#05070b'
    ng.beginPath(); ng.moveTo(bx - small * 0.01, by - small * 0.01); ng.lineTo(bx - small * 0.07, by - small * 0.03); ng.lineTo(bx - small * 0.085, by - small * 0.055); ng.lineTo(bx - small * 0.06, by - small * 0.045); ng.lineTo(bx - small * 0.03, by - small * 0.04); ng.lineTo(bx, by - small * 0.03); ng.fill()
    // toit du commissariat avec le projecteur, plus bas à gauche du bâtiment
  }
  const projX = land ? w * 0.6 : w * 0.3, projY = h * 0.78
  const spotX = w * (land ? 0.62 : 0.5), spotY = h * (land ? 0.2 : 0.22)
  const helG = glow('255,255,240'), redG = glow('255,50,40'), blueG = glow('60,120,255'), beamG = glow('255,235,190'), flashG = glow('190,210,255')
  const rain = Array.from({ length: 170 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(14, 22), l: rnd(10, 22) }))
  // Batman accroupi sur la corniche, cape au vent
  const bs = small * (land ? 0.2 : 0.17)
  const batX = bx + small * (land ? 0.06 : 0.05), batY = by - small * 0.012
  const grain = grainLayer(0.06)
  let t = 0, flash = 0, bolt = null, nextBolt = 240, heli = null, nextHeli = 150, scroll = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      scroll += 0.15
      const o = scroll % W2
      ctx.drawImage(clouds, o - W2, 0, clouds.W, clouds.H)
      ctx.drawImage(clouds, o, 0, clouds.W, clouds.H)
      // le faisceau du signal et la tache sur les nuages
      const sw = Math.sin(t * 0.006) * 0.03
      const tx = spotX + Math.sin(t * 0.006) * w * 0.02, ty = spotY
      ctx.globalCompositeOperation = 'lighter'
      const bm = ctx.createLinearGradient(projX, projY, tx, ty)
      bm.addColorStop(0, 'rgba(255,240,200,0.32)'); bm.addColorStop(1, 'rgba(255,240,200,0.06)')
      ctx.fillStyle = bm
      const dx = tx - projX, dy = ty - projY, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L
      const sr = small * 0.13
      ctx.beginPath(); ctx.moveTo(projX + nx * 5, projY + ny * 5); ctx.lineTo(tx + nx * sr, ty + ny * sr * 0.5); ctx.lineTo(tx - nx * sr, ty - ny * sr * 0.5); ctx.lineTo(projX - nx * 5, projY - ny * 5); ctx.fill()
      const flick = 0.85 + 0.15 * Math.sin(t * 0.07) * Math.sin(t * 0.031)
      ctx.globalAlpha = 0.55 * flick; dot(ctx, beamG, tx, ty, sr * 1.5)
      ctx.globalAlpha = 0.35 * flick
      ctx.fillStyle = 'rgb(255,236,180)'
      ctx.beginPath(); ctx.ellipse(tx, ty, sr, sr * 0.62, sw, 0, TAU); ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 0.75 * flick; ctx.fillStyle = '#141820'
      batShape(ctx, tx, ty, sr * 0.82); ctx.fill()
      ctx.globalAlpha = 1
      // éclair dans les nuages
      if (!bolt && --nextBolt <= 0) {
        const pts = []; let x = w * rnd(0.45, 0.95), y = h * 0.05
        for (let i = 0; i < 14; i++) { pts.push([x, y]); x += rnd(-25, 25); y += rnd(10, 26) }
        bolt = { pts, l: 7 }; flash = 1; nextBolt = Math.round(rnd(300, 520))
      }
      if (bolt) {
        ctx.globalCompositeOperation = 'lighter'
        ctx.strokeStyle = `rgba(220,230,255,${bolt.l / 7})`; ctx.lineWidth = 1.5
        ctx.beginPath(); bolt.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke()
        ctx.globalAlpha = 0.4 * (bolt.l / 7); dot(ctx, flashG, bolt.pts[0][0], h * 0.15, small * 0.5)
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        if (--bolt.l <= 0) bolt = null
      }
      // la ville
      ctx.drawImage(far, 0, 0, w, h)
      // halo orangé de la ville dans la brume
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.12; dot(ctx, glow('255,150,80'), w * 0.6, h * 0.85, w * 0.5)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.drawImage(midL, 0, 0, w, h)
      // fenêtres qui s'allument et s'éteignent, feux d'antennes
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < twinkle.length; i++) {
        const [x, y, kind] = twinkle[i]
        if (kind === 1) { ctx.globalAlpha = (t + i * 13) % 50 < 25 ? 0.9 : 0.15; dot(ctx, redG, x, y, 5) }
        else if (Math.sin(t * 0.01 + i * 7.3) > 0.7) { ctx.globalAlpha = 0.6; ctx.fillStyle = 'rgb(255,210,150)'; ctx.fillRect(x - 1, y - 1.5, 2, 3) }
      }
      ctx.globalAlpha = 1
      // projecteur sur le toit
      dot(ctx, beamG, projX, projY, 14)
      // hélicoptère de police qui balaie la ville
      if (!heli && --nextHeli <= 0) heli = { x: -60, y: h * rnd(0.32, 0.45), v: rnd(1.2, 2) }
      if (heli) {
        heli.x += heli.v
        const sa = Math.sin(t * 0.02) * 0.35
        const gx = heli.x + Math.sin(sa) * h * 0.5
        const cone = ctx.createLinearGradient(heli.x, heli.y, gx, h)
        cone.addColorStop(0, 'rgba(230,240,255,0.22)'); cone.addColorStop(1, 'rgba(230,240,255,0)')
        ctx.fillStyle = cone
        ctx.beginPath(); ctx.moveTo(heli.x, heli.y + 3); ctx.lineTo(gx - h * 0.08, h); ctx.lineTo(gx + h * 0.08, h); ctx.fill()
        ctx.globalCompositeOperation = 'source-over'
        ctx.fillStyle = '#05070b'
        ctx.beginPath(); ctx.ellipse(heli.x, heli.y, 11, 5, 0, 0, TAU); ctx.fill()
        ctx.fillRect(heli.x - 26, heli.y - 1.5, 18, 2.5)
        ctx.fillRect(heli.x - 18 - 10 * Math.abs(Math.sin(t * 0.9)), heli.y - 8, 36 * Math.abs(Math.sin(t * 0.9)) + 4, 1.2)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = t % 20 < 4 ? 1 : 0.2; dot(ctx, redG, heli.x - 26, heli.y, 5)
        ctx.globalAlpha = 0.8; dot(ctx, helG, heli.x + 6, heli.y + 4, 6)
        ctx.globalAlpha = 1
        if (heli.x > w + 80) { heli = null; nextHeli = Math.round(rnd(400, 700)) }
      }
      // gyrophares au pied des immeubles
      const ph = Math.floor(t / 6) % 2
      ctx.globalAlpha = 0.35; dot(ctx, ph ? redG : blueG, w * (land ? 0.7 : 0.55), h * 0.96, small * 0.12)
      ctx.globalAlpha = 0.25; dot(ctx, ph ? blueG : redG, w * (land ? 0.76 : 0.62), h * 0.97, small * 0.09)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // premier plan et le Chevalier noir
      ctx.drawImage(near, 0, 0, w, h)
      ctx.save(); ctx.translate(batX, batY)
      ctx.fillStyle = '#020306'
      // cape qui claque au vent, vers la droite
      ctx.beginPath()
      ctx.moveTo(-bs * 0.19, -bs * 0.76)
      ctx.quadraticCurveTo(-bs * 0.3, -bs * 0.4, -bs * 0.3, -bs * 0.04)
      const n = 8
      for (let i = 0; i <= n; i++) {
        const u = i / n
        const x = -bs * 0.3 + u * bs * 0.95 + Math.sin(t * 0.13 + u * 5) * bs * 0.03 * u
        const y = -bs * 0.04 - u * u * bs * 0.28 + Math.sin(t * 0.17 + u * 6) * bs * 0.045 * (0.2 + u)
        ctx.lineTo(x, y)
      }
      ctx.quadraticCurveTo(bs * 0.45, -bs * 0.55 + Math.sin(t * 0.1) * bs * 0.03, bs * 0.19, -bs * 0.76)
      ctx.closePath(); ctx.fill()
      // jambes, torse, cou
      ctx.beginPath()
      ctx.moveTo(-bs * 0.13, 0); ctx.lineTo(-bs * 0.1, -bs * 0.42); ctx.lineTo(bs * 0.1, -bs * 0.42); ctx.lineTo(bs * 0.13, 0)
      ctx.lineTo(bs * 0.05, 0); ctx.lineTo(0, -bs * 0.28); ctx.lineTo(-bs * 0.05, 0); ctx.closePath(); ctx.fill()
      ctx.beginPath()
      ctx.moveTo(-bs * 0.12, -bs * 0.42); ctx.lineTo(-bs * 0.2, -bs * 0.74); ctx.lineTo(-bs * 0.08, -bs * 0.8); ctx.lineTo(bs * 0.08, -bs * 0.8); ctx.lineTo(bs * 0.2, -bs * 0.74); ctx.lineTo(bs * 0.12, -bs * 0.42); ctx.closePath(); ctx.fill()
      // tête et oreilles pointues du masque
      ctx.beginPath()
      ctx.moveTo(-bs * 0.065, -bs * 0.79); ctx.lineTo(-bs * 0.07, -bs * 0.9); ctx.lineTo(-bs * 0.058, -bs * 1.0); ctx.lineTo(-bs * 0.035, -bs * 0.93)
      ctx.lineTo(bs * 0.035, -bs * 0.93); ctx.lineTo(bs * 0.058, -bs * 1.0); ctx.lineTo(bs * 0.07, -bs * 0.9); ctx.lineTo(bs * 0.065, -bs * 0.79); ctx.closePath(); ctx.fill()
      // liseré froid du signal et des éclairs
      ctx.strokeStyle = `rgba(170,190,230,${0.3 + flash * 0.5})`; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(-bs * 0.058, -bs * 1.0); ctx.lineTo(-bs * 0.07, -bs * 0.9); ctx.lineTo(-bs * 0.065, -bs * 0.8); ctx.lineTo(-bs * 0.2, -bs * 0.74); ctx.lineTo(-bs * 0.3, -bs * 0.4); ctx.stroke()
      ctx.restore()
      // pluie
      ctx.strokeStyle = 'rgba(170,190,220,0.28)'; ctx.lineWidth = 1
      ctx.beginPath()
      for (const r of rain) {
        r.y += r.v; r.x -= r.v * 0.18
        if (r.y > h) { r.y = -r.l; r.x = rnd(w * 1.1) }
        ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + r.l * 0.18, r.y - r.l)
      }
      ctx.stroke()
      if (flash > 0.01) { ctx.globalAlpha = flash * 0.07; ctx.fillStyle = '#dfe8ff'; ctx.fillRect(0, 0, w, h); flash *= 0.8; ctx.globalAlpha = 1 }
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Shutter Island : l'île sous l'orage, le phare, le fort d'Ashecliffe ═════════════
function islandSprite(w, h, land) {
  const [c, g] = off(w, h)
  const sea = h * (land ? 0.6 : 0.64)
  const x0 = w * (land ? 0.5 : 0.3)
  const top = sea - h * (land ? 0.14 : 0.1)
  // falaises : masse rocheuse qui plonge dans la mer
  const cliff = new Path2D()
  cliff.moveTo(x0, sea + 4)
  cliff.bezierCurveTo(x0 + w * 0.04, sea - h * 0.02, x0 + w * 0.05, top + h * 0.03, x0 + w * 0.09, top)
  for (let x = x0 + w * 0.09; x < w * 0.84; x += 8) cliff.lineTo(x, top + Math.sin(x * 0.05) * 2 + rnd(-1.5, 1.5))
  cliff.lineTo(w * 0.86, top + h * 0.04); cliff.lineTo(w * 0.88, sea - h * 0.02); cliff.lineTo(w * 0.9, sea + 4)
  cliff.closePath()
  const cg = g.createLinearGradient(0, top, 0, sea)
  cg.addColorStop(0, '#16201f'); cg.addColorStop(1, '#070b0b')
  g.fillStyle = cg; g.fill(cliff)
  g.save(); g.clip(cliff)
  g.strokeStyle = 'rgba(140,180,170,0.08)'; g.lineWidth = 1
  for (let i = 0; i < 40; i++) { const x = rnd(x0, w * 0.9), y = rnd(top, sea); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-6, 6), y + rnd(6, 20)); g.stroke() }
  g.restore()
  // pins tordus par le vent
  g.fillStyle = '#0a1110'
  for (let i = 0; i < 26; i++) {
    const x = rnd(x0 + w * 0.08, w * 0.85), th = h * rnd(0.03, 0.07)
    g.beginPath(); g.moveTo(x - 2, top + 1); g.lineTo(x + th * 0.15, top - th); g.lineTo(x + 2, top + 1); g.fill()
    for (let k = 0; k < 4; k++) { const yy = top - th * (0.3 + k * 0.18), ww = th * (0.4 - k * 0.07); g.beginPath(); g.moveTo(x - ww * 0.6 + th * 0.05 * k, yy); g.lineTo(x + th * 0.15 * (k / 4) + ww * 0.2, yy - th * 0.22); g.lineTo(x + ww + th * 0.05 * k, yy + th * 0.02); g.fill() }
  }
  // le fort : enceinte crénelée, Ward C, bâtiments en brique
  const fx = x0 + w * (land ? 0.12 : 0.14), fw = w * (land ? 0.2 : 0.32), fh = h * 0.05
  const fortWins = []
  g.fillStyle = '#0b1211'
  g.fillRect(fx, top - fh, fw, fh + 2)
  for (let x = fx; x < fx + fw; x += 7) g.fillRect(x, top - fh - 3, 4, 3)
  // bâtiments principaux à pignons
  const blds = [[0.05, 0.22, 2.2], [0.3, 0.2, 2.8], [0.55, 0.25, 2.0], [0.82, 0.14, 1.6]]
  for (const [u, bw, k] of blds) {
    const bx = fx + fw * u, bW = fw * bw, bH = fh * k
    g.fillStyle = '#0d1514'
    g.fillRect(bx, top - bH, bW, bH)
    g.beginPath(); g.moveTo(bx - 2, top - bH); g.lineTo(bx + bW / 2, top - bH - fh * 0.7); g.lineTo(bx + bW + 2, top - bH); g.fill()
    g.fillRect(bx + bW * 0.2, top - bH - fh * 0.9, 3, fh * 0.5) // cheminée
    for (let r = 0; r < Math.floor(k * 2); r++) for (let cc = 0; cc < Math.floor(bW / 7); cc++) {
      const wx = bx + 3 + cc * 7, wy = top - bH + 4 + r * 6
      if (Math.random() < 0.18) { g.fillStyle = 'rgba(255,200,120,0.6)'; g.fillRect(wx, wy, 2, 3); if (Math.random() < 0.3) fortWins.push([wx + 1, wy + 1.5]) }
    }
  }
  // le phare, sur son rocher isolé
  const lx = w * (land ? 0.95 : 0.94), lBase = sea + 2, lh = h * (land ? 0.2 : 0.15), lw = lh * 0.12
  g.fillStyle = '#0a1010'
  g.beginPath(); g.moveTo(lx - lw * 2.6, sea + 4); g.quadraticCurveTo(lx - lw * 1.5, sea - h * 0.04, lx, sea - h * 0.045); g.quadraticCurveTo(lx + lw * 1.8, sea - h * 0.035, lx + lw * 3, sea + 4); g.fill()
  const ltop = lBase - h * 0.04 - lh
  g.fillStyle = '#1c2524'
  g.beginPath(); g.moveTo(lx - lw * 0.6, lBase - h * 0.04); g.lineTo(lx - lw * 0.4, ltop + lh * 0.12); g.lineTo(lx + lw * 0.4, ltop + lh * 0.12); g.lineTo(lx + lw * 0.6, lBase - h * 0.04); g.fill()
  g.fillStyle = 'rgba(160,200,190,0.12)'; g.fillRect(lx + lw * 0.15, ltop + lh * 0.14, lw * 0.25, lh * 0.8)
  g.fillStyle = '#0a1010'
  g.fillRect(lx - lw * 0.65, ltop + lh * 0.1, lw * 1.3, lh * 0.025) // galerie
  g.fillRect(lx - lw * 0.32, ltop, lw * 0.64, lh * 0.1) // lanterne
  g.beginPath(); g.moveTo(lx - lw * 0.4, ltop); g.lineTo(lx, ltop - lh * 0.07); g.lineTo(lx + lw * 0.4, ltop); g.fill()
  g.fillStyle = 'rgba(255,230,170,0.55)'; g.fillRect(lx - lw * 0.26, ltop + lh * 0.015, lw * 0.52, lh * 0.07)
  return { c, sea, lamp: [lx, ltop + lh * 0.05], lw, rocksX: [x0 + w * 0.02, w * 0.89, lx - lw * 2], fortWins, top }
}

function shutterSetup(ctx, w, h) {
  const land = w > h, small = Math.min(w, h)
  const isl = islandSprite(w, h, land)
  const W2 = w * 2
  const [clouds, cg] = off(W2, h * 0.62)
  {
    const d1 = glow('20,32,32'), d2 = glow('48,66,64'), l1 = glow('110,140,130')
    for (let i = 0; i < 140; i++) { const x = rnd(-80, W2 + 80), y = rnd(-40, h * 0.55); cg.globalAlpha = rnd(0.18, 0.4); dot(cg, Math.random() < 0.55 ? d1 : d2, x, y, rnd(60, 170)) }
    cg.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 50; i++) { cg.globalAlpha = rnd(0.04, 0.09); dot(cg, l1, rnd(W2), rnd(h * 0.12, h * 0.58), rnd(60, 180)) }
    cg.globalCompositeOperation = 'source-over'; cg.globalAlpha = 1
  }
  // faisceau du phare pré-rendu : un cône qui part vers la droite
  const BL = Math.max(w, h) * 0.9
  const [beam, bg2] = off(BL, BL * 0.22)
  {
    const H = BL * 0.22
    const gr = bg2.createLinearGradient(0, 0, BL, 0)
    gr.addColorStop(0, 'rgba(255,240,200,0.45)'); gr.addColorStop(0.4, 'rgba(255,240,200,0.14)'); gr.addColorStop(1, 'rgba(255,240,200,0)')
    bg2.fillStyle = gr
    bg2.beginPath(); bg2.moveTo(0, H / 2 - 2); bg2.lineTo(BL, 0); bg2.lineTo(BL, H); bg2.lineTo(0, H / 2 + 2); bg2.fill()
  }
  const lampG = glow('255,236,180'), flashG = glow('200,230,225'), foamG = glow('220,240,235'), mist = glow('90,120,115'), warm = glow('255,190,110')
  const waves = Array.from({ length: 7 }, (_, i) => ({ y: isl.sea + (h - isl.sea) * ((i + 0.5) / 7) ** 1.4, a: 2 + i * 1.6, k: 0.012 - i * 0.001, v: 0.03 + i * 0.012, p: rnd(TAU) }))
  const rain = Array.from({ length: 190 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(16, 24), l: rnd(12, 26) }))
  let spray = []
  const fogs = Array.from({ length: 7 }, () => ({ x: rnd(w), y: isl.sea + rnd(-h * 0.05, h * 0.05), r: rnd(120, 260), v: rnd(0.2, 0.5) }))
  const boat = { x: w * (land ? 0.25 : 0.1), v: 0.12 }
  const grain = grainLayer(0.08)
  let t = 0, scroll = 0, bolt = null, nextBolt = 200, flash = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      scroll += 0.3
      const o = scroll % W2
      ctx.drawImage(clouds, o - W2, 0, clouds.W, clouds.H)
      ctx.drawImage(clouds, o, 0, clouds.W, clouds.H)
      // éclair qui frappe la mer
      if (!bolt && --nextBolt <= 0) {
        const pts = []; let x = w * rnd(0.45, 0.9), y = h * 0.08
        while (y < isl.sea) { pts.push([x, y]); x += rnd(-18, 18); y += rnd(10, 26) }
        pts.push([x, isl.sea])
        bolt = { pts, l: 9 }; flash = 1; nextBolt = Math.round(rnd(280, 480))
      }
      if (bolt) {
        ctx.globalCompositeOperation = 'lighter'
        const k = bolt.l / 9 * (bolt.l % 3 === 0 ? 0.4 : 1)
        ctx.strokeStyle = `rgba(230,245,255,${k})`; ctx.lineWidth = 1.8
        ctx.beginPath(); bolt.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke()
        ctx.globalAlpha = 0.35 * k; dot(ctx, flashG, bolt.pts[0][0], h * 0.2, small * 0.6)
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        if (--bolt.l <= 0) bolt = null
      }
      // la mer : dégradé + houle animée
      const sg = ctx.createLinearGradient(0, isl.sea, 0, h)
      sg.addColorStop(0, '#24332f'); sg.addColorStop(1, '#050a0a')
      ctx.fillStyle = sg; ctx.fillRect(0, isl.sea, w, h - isl.sea)
      ctx.lineWidth = 1
      for (const wv of waves) {
        ctx.strokeStyle = `rgba(170,205,195,${0.08 + (wv.y - isl.sea) / h * 0.25})`
        ctx.beginPath()
        for (let x = 0; x <= w; x += 12) {
          const y = wv.y + Math.sin(x * wv.k + t * wv.v + wv.p) * wv.a + Math.sin(x * wv.k * 2.3 - t * wv.v * 0.7) * wv.a * 0.4
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
        }
        ctx.stroke()
      }
      // le ferry qui approche dans la tempête
      boat.x += boat.v; if (boat.x > w * 0.42) boat.x = -40
      const by = isl.sea + h * 0.03 + Math.sin(t * 0.05) * 2, br = Math.sin(t * 0.04) * 0.06
      ctx.save(); ctx.translate(boat.x, by); ctx.rotate(br)
      ctx.fillStyle = '#060a0a'
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(24, 0); ctx.lineTo(18, 7); ctx.lineTo(-18, 7); ctx.fill()
      ctx.fillRect(-12, -8, 18, 8); ctx.fillRect(-6, -16, 4, 8)
      ctx.restore()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.7; dot(ctx, warm, boat.x - 4, by - 5, 6); dot(ctx, warm, boat.x + 3, by - 5, 4)
      ctx.globalAlpha = 0.15; dot(ctx, warm, boat.x, by + 8, 18)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // l'île
      ctx.drawImage(isl.c, 0, 0, w, h)
      // fenêtres du fort qui vacillent
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < isl.fortWins.length; i++) { const [x, y] = isl.fortWins[i]; ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 0.05 + i * 3); dot(ctx, warm, x, y, 5) }
      // faisceau tournant du phare
      const [lx, ly] = isl.lamp
      const a = t * 0.018
      const c = Math.cos(a), s = Math.sin(a)
      ctx.globalAlpha = 0.85 * (0.35 + 0.65 * Math.abs(c))
      ctx.save(); ctx.translate(lx, ly); ctx.scale(c, 0.6 + 0.4 * Math.abs(c)); ctx.drawImage(beam, 0, -beam.H / 2, beam.W, beam.H); ctx.restore()
      const face = Math.max(0, s) ** 6
      ctx.globalAlpha = 0.5 + face * 0.5; dot(ctx, lampG, lx, ly, isl.lw * (1.2 + face * 6))
      ctx.globalAlpha = 1
      // brouillard au ras de l'eau
      for (const f of fogs) { f.x += f.v; if (f.x - f.r > w) f.x = -f.r; ctx.globalAlpha = 0.08; dot(ctx, mist, f.x, f.y, f.r) }
      // vagues qui se brisent sur les rochers
      if (t % 70 === 0 || Math.random() < 0.01) {
        const rx = isl.rocksX[Math.floor(rnd(isl.rocksX.length))]
        for (let i = 0; i < 28; i++) spray.push({ x: rx + rnd(-20, 20), y: isl.sea + 2, vx: rnd(-1.5, 1.5), vy: rnd(-5, -1.5), l: 0, L: rnd(25, 45) })
      }
      spray = spray.filter((p) => p.l++ < p.L)
      for (const p of spray) { p.x += p.vx; p.y += p.vy; p.vy += 0.18; ctx.globalAlpha = 0.5 * (1 - p.l / p.L); dot(ctx, foamG, p.x, p.y, 3 + p.l * 0.15) }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // pluie battante
      ctx.strokeStyle = 'rgba(180,210,200,0.3)'; ctx.lineWidth = 1
      ctx.beginPath()
      for (const r of rain) {
        r.y += r.v; r.x -= r.v * 0.3
        if (r.y > h) { r.y = -r.l; r.x = rnd(w * 1.2) }
        ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + r.l * 0.3, r.y - r.l)
      }
      ctx.stroke()
      if (flash > 0.01) { ctx.globalAlpha = flash * 0.07; ctx.fillStyle = '#e8f4f0'; ctx.fillRect(0, 0, w, h); flash *= 0.82; ctx.globalAlpha = 1 }
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Abyss : la fosse des Caïmans, la plate-forme Deepcore, les êtres lumineux ═════════════
function trenchSprite(w, h, land) {
  const [c, g] = off(w, h)
  // paroi gauche lointaine
  g.fillStyle = '#031421'
  g.beginPath(); g.moveTo(0, h * 0.45)
  for (let y = h * 0.45; y <= h; y += 12) g.lineTo(w * 0.08 + Math.sin(y * 0.03) * 10 + (y - h * 0.45) * 0.12 + rnd(-4, 4), y)
  g.lineTo(0, h); g.fill()
  // paroi droite, avec la corniche de la plate-forme
  const lx = w * (land ? 0.66 : 0.52), ly = h * (land ? 0.56 : 0.6)
  g.fillStyle = '#021019'
  g.beginPath(); g.moveTo(w, h * 0.25)
  g.lineTo(w * 0.9, h * 0.32); g.lineTo(w * 0.86, h * 0.44); g.lineTo(lx + w * 0.06, ly - h * 0.01); g.lineTo(lx, ly); g.lineTo(lx - w * 0.01, ly + h * 0.03)
  for (let y = ly + h * 0.03; y <= h; y += 10) g.lineTo(lx + w * 0.05 + (y - ly) * 0.18 + Math.sin(y * 0.05) * 8 + rnd(-4, 4), y)
  g.lineTo(w, h); g.fill()
  // reliefs éclairés par le haut
  g.strokeStyle = 'rgba(90,200,230,0.12)'; g.lineWidth = 1.5
  g.beginPath(); g.moveTo(w, h * 0.25); g.lineTo(w * 0.9, h * 0.32); g.lineTo(w * 0.86, h * 0.44); g.lineTo(lx + w * 0.06, ly - h * 0.01); g.lineTo(lx, ly); g.stroke()
  // coraux et éponges sur la corniche
  for (let i = 0; i < 30; i++) {
    const x = rnd(lx, w), y = ly - (x - lx) * 0.1 - rnd(0, 4)
    g.strokeStyle = '#03141e'; g.lineWidth = 1.5
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-4, 4), y - rnd(5, 14)); g.stroke()
  }
  return { c, lx, ly }
}

function rigSprite(S) {
  const W = S * 1.4, H = S * 0.9
  const [c, g] = off(W, H)
  const ports = []
  g.fillStyle = '#0a1c28'
  // modules cylindriques reliés
  const mods = [[0.08, 0.5, 0.34, 0.2], [0.4, 0.42, 0.3, 0.26], [0.68, 0.55, 0.28, 0.16], [0.25, 0.2, 0.22, 0.18]]
  for (const [x, y, mw, mh] of mods) {
    const X = W * x, Y = H * y, MW = W * mw, MH = H * mh
    const gr = g.createLinearGradient(0, Y, 0, Y + MH)
    gr.addColorStop(0, '#36576a'); gr.addColorStop(0.4, '#1b3444'); gr.addColorStop(1, '#08141c')
    g.fillStyle = gr
    g.beginPath(); g.ellipse(X + MH * 0.3, Y + MH / 2, MH * 0.3, MH / 2, 0, 0, TAU); g.fill()
    g.fillRect(X + MH * 0.3, Y, MW - MH * 0.6, MH)
    g.beginPath(); g.ellipse(X + MW - MH * 0.3, Y + MH / 2, MH * 0.3, MH / 2, 0, 0, TAU); g.fill()
    g.fillStyle = 'rgba(0,0,0,0.35)'
    for (let k = 1; k < 5; k++) g.fillRect(X + MW * k / 5, Y, 1.5, MH)
    for (let k = 0; k < 4; k++) ports.push([X + MW * (0.2 + k * 0.2), Y + MH * 0.45])
  }
  // pieds, treillis et grue
  g.strokeStyle = '#0a1c28'; g.lineWidth = 3
  g.beginPath()
  for (const x of [0.12, 0.38, 0.62, 0.9]) { g.moveTo(W * x, H * 0.6); g.lineTo(W * x - 6, H); }
  g.moveTo(W * 0.5, H * 0.42); g.lineTo(W * 0.6, H * 0.05); g.lineTo(W * 0.95, H * 0.12)
  g.stroke()
  g.lineWidth = 1
  g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(W * (0.1 + i * 0.15), H * 0.76); g.lineTo(W * (0.17 + i * 0.15), H * 0.92) } g.stroke()
  return { c, W, H, ports, cable: [W * 0.36, H * 0.2], crane: [W * 0.95, H * 0.12] }
}

function abyssSetup(ctx, w, h) {
  const land = w > h, small = Math.min(w, h)
  const tr = trenchSprite(w, h, land)
  const rig = rigSprite(small * (land ? 0.3 : 0.32))
  const rigX = tr.lx + w * 0.02, rigY = tr.ly - rig.H * 0.95
  // rayons de lumière venus de la surface
  const RL = h * 0.9
  const [ray, rg] = off(RL * 0.3, RL)
  {
    const gr = rg.createLinearGradient(0, 0, 0, RL)
    gr.addColorStop(0, 'rgba(120,220,255,0.35)'); gr.addColorStop(1, 'rgba(120,220,255,0)')
    rg.fillStyle = gr
    rg.beginPath(); rg.moveTo(RL * 0.12, 0); rg.lineTo(RL * 0.18, 0); rg.lineTo(RL * 0.3, RL); rg.lineTo(0, RL); rg.fill()
  }
  const rays = Array.from({ length: 6 }, (_, i) => ({ x: w * (0.45 + i * 0.1), a: rnd(-0.2, 0.2), p: rnd(TAU), al: rnd(0.25, 0.5) }))
  // la cité NTI au fond de la fosse
  const [nti, ng] = off(w, h)
  const nx = w * (land ? 0.5 : 0.4), ny = h * 0.98
  {
    const cy = glow('60,240,255'), vi = glow('170,110,255')
    ng.globalCompositeOperation = 'lighter'
    ng.globalAlpha = 0.25; dot(ng, cy, nx, ny, small * 0.55)
    ng.globalAlpha = 0.15; dot(ng, vi, nx + small * 0.1, ny - small * 0.05, small * 0.4)
    ng.globalAlpha = 1
    // arches et nervures translucides
    for (let i = 0; i < 9; i++) {
      const R = small * (0.12 + i * 0.045)
      ng.strokeStyle = `rgba(${i % 2 ? '120,230,255' : '190,150,255'},${0.22 - i * 0.018})`; ng.lineWidth = 2
      ng.beginPath(); ng.ellipse(nx, ny, R * 1.5, R, 0, Math.PI * 1.05, Math.PI * 1.95); ng.stroke()
    }
    for (let i = 0; i < 16; i++) {
      const a = Math.PI * (1.1 + i * 0.05)
      ng.strokeStyle = 'rgba(140,230,255,0.12)'; ng.lineWidth = 1
      ng.beginPath(); ng.moveTo(nx, ny); ng.lineTo(nx + Math.cos(a) * small * 0.75, ny + Math.sin(a) * small * 0.5); ng.stroke()
    }
    ng.globalCompositeOperation = 'source-over'
  }
  const cyan = glow('80,240,255'), vio = glow('180,120,255'), warm = glow('255,210,150'), white = glow('235,250,255'), red = glow('255,70,60'), snowG = glow('190,230,240')
  const hues = ['80,240,255', '120,255,200', '180,120,255', '255,120,220', '120,170,255'].map((c) => glow(c))
  const snow = Array.from({ length: 140 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(0.5, 1.8), v: rnd(0.08, 0.3), p: rnd(TAU) }))
  let bubbles = []
  // l'être lumineux (forme de raie translucide)
  const ang = { x: w * (land ? 0.74 : 0.62), y: h * (land ? 0.4 : 0.5), s: small * (land ? 0.14 : 0.17), p: 0 }
  const sub = { x: w * 1.1, y: h * 0.4 }
  const grain = grainLayer(0.05)
  let t = 0, wave = null, nextWave = 160
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // rayons de surface
      ctx.globalCompositeOperation = 'lighter'
      for (const r of rays) {
        ctx.globalAlpha = r.al * (0.6 + 0.4 * Math.sin(t * 0.01 + r.p))
        ctx.save(); ctx.translate(r.x, -10); ctx.rotate(r.a + Math.sin(t * 0.004 + r.p) * 0.05); ctx.drawImage(ray, -ray.W / 2, 0, ray.W, ray.H); ctx.restore()
      }
      // la cité NTI qui respire
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 0.02)
      ctx.drawImage(nti, 0, 0, w, h)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // parois de la fosse
      ctx.drawImage(tr.c, 0, 0, w, h)
      // câble ombilical vers la surface
      const cx0 = rigX + rig.cable[0], cy0 = rigY + rig.cable[1]
      ctx.strokeStyle = '#0d2633'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.bezierCurveTo(cx0 + 10, cy0 - h * 0.15, cx0 - 20 + Math.sin(t * 0.01) * 8, h * 0.15, cx0 - 30, -10); ctx.stroke()
      // la plate-forme Deepcore
      ctx.drawImage(rig.c, rigX, rigY, rig.W, rig.H)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < rig.ports.length; i++) { const [px, py] = rig.ports[i]; ctx.globalAlpha = 0.55 + 0.2 * Math.sin(t * 0.03 + i); dot(ctx, warm, rigX + px, rigY + py, 4) }
      ctx.globalAlpha = 0.3; dot(ctx, warm, rigX + rig.W * 0.5, rigY + rig.H * 0.5, rig.W * 0.4)
      ctx.globalAlpha = t % 50 < 5 ? 1 : 0.2; dot(ctx, red, rigX + rig.crane[0], rigY + rig.crane[1], 7)
      ctx.globalAlpha = 1
      // bulles qui s'échappent de la plate-forme
      if (Math.random() < 0.25) bubbles.push({ x: rigX + rig.W * rnd(0.1, 0.9), y: rigY + rig.H * 0.3, r: rnd(1, 3), v: rnd(0.6, 1.4), p: rnd(TAU) })
      bubbles = bubbles.filter((b) => b.y > -10 && bubbles.length < 60)
      ctx.strokeStyle = 'rgba(200,240,255,0.45)'; ctx.lineWidth = 0.8
      for (const b of bubbles) { b.y -= b.v; b.x += Math.sin(t * 0.08 + b.p) * 0.4; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke() }
      ctx.globalAlpha = 1
      // le petit submersible et ses phares
      sub.x -= 0.35; if (sub.x < -60) { sub.x = w + 60; sub.y = h * rnd(0.32, 0.5) }
      const sy = sub.y + Math.sin(t * 0.02) * 4
      const cone = ctx.createLinearGradient(sub.x, sy, sub.x - small * 0.4, sy + small * 0.12)
      cone.addColorStop(0, 'rgba(230,245,255,0.3)'); cone.addColorStop(1, 'rgba(230,245,255,0)')
      ctx.fillStyle = cone
      ctx.beginPath(); ctx.moveTo(sub.x - 10, sy); ctx.lineTo(sub.x - small * 0.4, sy - small * 0.02); ctx.lineTo(sub.x - small * 0.38, sy + small * 0.2); ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#c9a63a'
      ctx.beginPath(); ctx.ellipse(sub.x, sy, 16, 9, 0, 0, TAU); ctx.fill()
      ctx.fillStyle = '#0d2633'; ctx.fillRect(sub.x - 4, sy - 13, 10, 6); ctx.fillRect(sub.x + 12, sy - 3, 8, 6)
      ctx.fillStyle = 'rgba(140,230,255,0.7)'; ctx.beginPath(); ctx.arc(sub.x - 9, sy - 1, 4, 0, TAU); ctx.fill()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.9; dot(ctx, white, sub.x - 15, sy, 6)
      ctx.globalAlpha = 1
      // l'être des profondeurs : ailes ondulantes et lumières irisées
      ang.p += 0.02
      const ax = ang.x + Math.sin(t * 0.003) * w * 0.05, ay = ang.y + Math.sin(t * 0.005) * h * 0.03, s = ang.s
      const flap = Math.sin(ang.p * 2)
      ctx.globalAlpha = 0.18; dot(ctx, cyan, ax, ay, s * 1.6)
      ctx.globalAlpha = 0.12
      ctx.fillStyle = 'rgb(140,230,255)'
      ctx.beginPath()
      ctx.moveTo(ax, ay - s * 0.35)
      ctx.bezierCurveTo(ax + s * 0.5, ay - s * (0.3 + flap * 0.15), ax + s * 0.95, ay - s * (0.1 + flap * 0.35), ax + s * 1.05, ay + s * (0.05 - flap * 0.3))
      ctx.bezierCurveTo(ax + s * 0.6, ay + s * 0.15, ax + s * 0.25, ay + s * 0.25, ax, ay + s * 0.6)
      ctx.bezierCurveTo(ax - s * 0.25, ay + s * 0.25, ax - s * 0.6, ay + s * 0.15, ax - s * 1.05, ay + s * (0.05 - flap * 0.3))
      ctx.bezierCurveTo(ax - s * 0.95, ay - s * (0.1 + flap * 0.35), ax - s * 0.5, ay - s * (0.3 + flap * 0.15), ax, ay - s * 0.35)
      ctx.fill()
      ctx.globalAlpha = 0.35; ctx.strokeStyle = 'rgb(170,240,255)'; ctx.lineWidth = 1; ctx.stroke()
      // lumières qui courent le long des ailes
      for (let k = 0; k < 18; k++) {
        const u = ((k / 18 + t * 0.006) % 1), side = k % 2 ? 1 : -1
        const ex = ax + side * s * u * 1.0, ey = ay - s * 0.3 * (1 - u) + s * (0.05 - flap * 0.3) * u - Math.sin(u * Math.PI) * s * 0.12
        ctx.globalAlpha = 0.7 * Math.sin(u * Math.PI)
        dot(ctx, hues[(k + Math.floor(t / 20)) % hues.length], ex, ey, 4 + Math.sin(u * Math.PI) * 4)
      }
      ctx.globalAlpha = 0.8; dot(ctx, white, ax, ay, s * 0.12)
      ctx.globalAlpha = 0.5; dot(ctx, vio, ax, ay + s * 0.2, s * 0.25)
      // onde de lumière qui monte du fond
      if (!wave && --nextWave <= 0) wave = { r: 0 }
      if (wave) {
        wave.r += 4
        const k = 1 - wave.r / (h * 0.9)
        ctx.globalAlpha = 0.35 * k; ctx.strokeStyle = 'rgb(110,240,255)'; ctx.lineWidth = 2
        ctx.beginPath(); ctx.ellipse(nx, ny, wave.r * 1.5, wave.r, 0, Math.PI, TAU); ctx.stroke()
        if (k <= 0) { wave = null; nextWave = Math.round(rnd(220, 380)) }
      }
      // neige marine
      for (const p of snow) {
        p.y += p.v; p.x += Math.sin(t * 0.01 + p.p) * 0.15
        if (p.y > h) { p.y = -3; p.x = rnd(w) }
        const near = Math.hypot(p.x - ax, p.y - ay) < s * 1.5 ? 0.4 : 0
        ctx.globalAlpha = 0.3 + near; dot(ctx, snowG, p.x, p.y, p.r * 2)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Ghost Rider : le motard de l'enfer sur la route du désert ═════════════
function hellcycleSprite(S) {
  const W = S * 1.65, H = S * 1.42
  const [c, g] = off(W, H)
  const gy = H * 0.84
  const P = (x, y) => [x * S, gy + y * S]
  const line = (pts, lw) => { g.lineWidth = lw * S; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(...P(x, y)) : g.moveTo(...P(x, y)))); g.stroke() }
  const poly = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(...P(x, y)) : g.moveTo(...P(x, y)))); g.closePath(); g.fill() }
  const dark = '#0b0504'
  g.fillStyle = dark; g.strokeStyle = dark; g.lineCap = 'round'; g.lineJoin = 'round'
  // fourche longue et guidon relevé
  line([[0.24, 0], [0.56, -0.62]], 0.06)
  line([[0.56, -0.62], [0.6, -0.8], [0.68, -0.8]], 0.03)
  // cadre
  line([[0.56, -0.6], [1.05, -0.5]], 0.05)
  line([[0.58, -0.55], [0.72, -0.12], [1.25, 0]], 0.05)
  line([[1.05, -0.5], [1.25, 0]], 0.04)
  // garde-boue arrière à piques
  g.lineWidth = 0.04 * S
  g.beginPath(); g.arc(1.25 * S, gy, 0.29 * S, Math.PI * 1.08, Math.PI * 1.75); g.stroke()
  for (let i = 0; i < 5; i++) { const a = Math.PI * (1.12 + i * 0.13); poly([[1.25 + Math.cos(a - 0.05) * 0.29, Math.sin(a - 0.05) * 0.29], [1.25 + Math.cos(a) * 0.42, Math.sin(a) * 0.42], [1.25 + Math.cos(a + 0.05) * 0.29, Math.sin(a + 0.05) * 0.29]]) }
  // moteur bicylindre en V, carter, ailettes
  g.beginPath(); g.arc(0.86 * S, gy - 0.22 * S, 0.13 * S, 0, TAU); g.fill()
  poly([[0.74, -0.24], [0.62, -0.5], [0.74, -0.56], [0.86, -0.3]])
  poly([[0.88, -0.3], [0.96, -0.56], [1.08, -0.52], [0.98, -0.26]])
  g.strokeStyle = 'rgba(255,120,40,0.28)'; g.lineWidth = Math.max(1, 0.01 * S)
  for (let i = 0; i < 4; i++) {
    const k = 0.32 + i * 0.055
    g.beginPath(); g.moveTo(...P(0.64 + (0.5 - k) * 0.2, -k)); g.lineTo(...P(0.78 + (0.5 - k) * 0.2, -k - 0.04)); g.stroke()
    g.beginPath(); g.moveTo(...P(0.92 + (k - 0.3) * 0.25, -k)); g.lineTo(...P(1.04 + (k - 0.3) * 0.2, -k + 0.02)); g.stroke()
  }
  g.strokeStyle = dark
  // pots d'échappement
  line([[0.76, -0.3], [0.8, -0.1], [1.55, -0.1]], 0.04)
  line([[0.98, -0.32], [1.02, -0.18], [1.58, -0.2]], 0.035)
  // réservoir en goutte
  g.beginPath(); g.ellipse(0.78 * S, gy - 0.6 * S, 0.21 * S, 0.085 * S, 0.12, 0, TAU); g.fill()
  // selle
  poly([[0.95, -0.56], [1.08, -0.6], [1.2, -0.55], [1.18, -0.49], [0.95, -0.5]])
  // le motard : jambe, torse penché, bras tendu
  line([[1.0, -0.6], [0.84, -0.44], [0.8, -0.16]], 0.1)
  poly([[0.74, -0.18], [0.86, -0.18], [0.86, -0.12], [0.72, -0.12]]) // botte
  line([[1.0, -0.62], [0.76, -0.93]], 0.22)
  line([[0.76, -0.91], [0.68, -0.8], [0.66, -0.8]], 0.075)
  line([[0.7, -0.97], [0.69, -1.0]], 0.08) // cou
  // piques d'épaule et chaîne en bandoulière
  for (let i = 0; i < 5; i++) { const x = 0.7 + i * 0.035, y = -1.0 + i * 0.012; poly([[x - 0.012, y + 0.02], [x, y - 0.05], [x + 0.012, y + 0.02]]) }
  g.fillStyle = 'rgba(200,190,180,0.45)'
  for (let i = 0; i < 9; i++) { const u = i / 8; g.beginPath(); g.arc(...P(0.74 + u * 0.24, -0.98 + u * 0.36), 0.012 * S, 0, TAU); g.fill() }
  // liseré de feu sur les arêtes
  g.strokeStyle = 'rgba(255,140,40,0.6)'; g.lineWidth = Math.max(1, S * 0.01)
  g.beginPath(); g.moveTo(...P(0.66, -1.0)); g.lineTo(...P(0.92, -0.72)); g.moveTo(...P(0.6, -0.66)); g.lineTo(...P(0.97, -0.68)); g.moveTo(...P(0.24, -0.02)); g.lineTo(...P(0.55, -0.64)); g.stroke()
  return { c, W, H, fw: [0.24 * S, gy, 0.24 * S], rw: [1.25 * S, gy, 0.25 * S], head: [0.69 * S, gy - 1.06 * S], hand: [0.66 * S, gy - 0.82 * S], exhaust: [1.57 * S, gy - 0.15 * S], S, gy }
}

function ghostRiderSetup(ctx, w, h) {
  const land = w > h, small = Math.min(w, h)
  const hor = h * (land ? 0.7 : 0.72)
  const W2 = w * 2
  // mesas lointaines qui défilent lentement
  const [mesa, mg] = off(W2, h * 0.3)
  {
    mg.fillStyle = '#1a0805'
    let x = -20
    while (x < W2) {
      const mw = rnd(80, 260), mh = h * rnd(0.05, 0.16), y = h * 0.3
      mg.beginPath(); mg.moveTo(x, y); mg.lineTo(x + mw * 0.15, y - mh); mg.lineTo(x + mw * 0.85, y - mh); mg.lineTo(x + mw, y); mg.fill()
      mg.fillStyle = 'rgba(255,90,30,0.15)'; mg.fillRect(x + mw * 0.15, y - mh, mw * 0.7, 1.5); mg.fillStyle = '#1a0805'
      x += mw + rnd(20, 140)
    }
    mg.fillRect(0, h * 0.29, W2, h * 0.02)
  }
  // cactus et poteaux télégraphiques (plan moyen)
  const [midL, ml] = off(W2, h * 0.3)
  {
    ml.fillStyle = '#0c0403'; ml.strokeStyle = '#0c0403'
    const base = h * 0.3
    for (let x = rnd(40); x < W2; x += rnd(90, 200)) {
      const ch = h * rnd(0.05, 0.1), cw = ch * 0.12
      ml.fillRect(x - cw / 2, base - ch, cw, ch); ml.beginPath(); ml.arc(x, base - ch, cw / 2, 0, TAU); ml.fill()
      for (const d of [-1, 1]) if (Math.random() < 0.8) { const ay = base - ch * rnd(0.35, 0.6), ah = ch * rnd(0.25, 0.4); ml.fillRect(x + d * cw * 0.5, ay, d * ch * 0.22, cw * 0.8); ml.fillRect(x + d * ch * 0.22 - (d > 0 ? cw * 0.8 : 0), ay - ah, cw * 0.8, ah + cw * 0.8) }
    }
    ml.lineWidth = 2
    const step = W2 / 8
    for (let i = 0; i < 8; i++) { const x = i * step + 30; ml.fillRect(x, base - h * 0.2, 3, h * 0.2); ml.fillRect(x - 10, base - h * 0.19, 23, 2.5) }
    ml.lineWidth = 0.8; ml.beginPath()
    for (let i = 0; i < 8; i++) { const x = i * step + 30; for (const o of [-9, 11]) { ml.moveTo(x + o, base - h * 0.19); ml.quadraticCurveTo(x + step / 2 + o, base - h * 0.16, x + step + o, base - h * 0.19) } }
    ml.stroke()
  }
  const bike = hellcycleSprite(small * (land ? 0.27 : 0.25))
  const bx = w * (land ? 0.58 : 0.3), groundY = h * (land ? 0.9 : 0.86)
  const moonX = w * (land ? 0.8 : 0.78), moonY = h * (land ? 0.3 : 0.3), moonR = small * 0.15
  const [moon, mo] = off(moonR * 2.2, moonR * 2.2)
  {
    const c0 = moonR * 1.1
    const gr = mo.createRadialGradient(c0 - moonR * 0.3, c0 - moonR * 0.3, 0, c0, c0, moonR)
    gr.addColorStop(0, '#ffb070'); gr.addColorStop(0.6, '#d8541e'); gr.addColorStop(1, '#7a1a08')
    mo.fillStyle = gr; mo.beginPath(); mo.arc(c0, c0, moonR, 0, TAU); mo.fill()
    mo.globalCompositeOperation = 'source-atop'
    const mar = glow('90,20,5')
    for (let i = 0; i < 26; i++) { mo.globalAlpha = rnd(0.15, 0.4); dot(mo, mar, c0 + rnd(-moonR, moonR) * 0.8, c0 + rnd(-moonR, moonR) * 0.8, rnd(moonR * 0.08, moonR * 0.35)) }
    mo.globalAlpha = 1
  }
  const sprites = [glow('255,245,200'), glow('255,180,60'), glow('255,90,20'), glow('170,30,10')]
  const moonG = glow('255,110,50'), groundG = glow('255,80,20')
  let fire = []
  const embers = Array.from({ length: 40 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.4, 1.4), p: rnd(TAU), r: rnd(0.8, 2) }))
  const clouds = Array.from({ length: 5 }, () => ({ x: rnd(w), y: moonY + rnd(-moonR, moonR), L: rnd(moonR, moonR * 2.5), v: rnd(0.1, 0.3) }))
  const grain = grainLayer(0.07, true)
  let t = 0, scroll = 0, chain = null, nextChain = 150
  const spawn = (x, y, vx, vy, L, r) => { if (fire.length < 190) fire.push({ x, y, vx, vy, l: 0, L, r }) }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      scroll += 1
      // lune de sang et nuages qui la barrent
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.35; dot(ctx, moonG, moonX, moonY, moonR * 3)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.9
      put(ctx, moon, moonX - moon.W / 2, moonY - moon.H / 2)
      ctx.fillStyle = 'rgb(14,4,3)'
      for (const c of clouds) { c.x -= c.v; if (c.x + c.L < 0) c.x = w + 20; for (let k = 0; k < 3; k++) { ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.ellipse(c.x + k * c.L * 0.2, c.y + k * 3, c.L * (1 - k * 0.25), moonR * (0.03 + k * 0.02), 0, 0, TAU); ctx.fill() } }
      ctx.globalAlpha = 1
      // décor qui défile (le motard roule vers la gauche)
      for (const [band, sp, y] of [[mesa, 0.3, hor - h * 0.3], [midL, 2.5, hor - h * 0.3 + h * 0.08]]) {
        const o = (scroll * sp) % W2
        ctx.drawImage(band, o - W2, y, band.W, band.H)
        ctx.drawImage(band, o, y, band.W, band.H)
      }
      // sol et route
      ctx.fillStyle = '#0c0403'; ctx.fillRect(0, hor + h * 0.08, w, h)
      ctx.fillStyle = '#150806'; ctx.fillRect(0, groundY - h * 0.03, w, h * 0.06)
      ctx.fillStyle = 'rgba(255,190,120,0.35)'
      const dash = 60, gap = 50, off0 = (scroll * 9) % (dash + gap)
      for (let x = -dash + off0; x < w; x += dash + gap) ctx.fillRect(x, groundY + h * 0.005, dash, 2)
      // lueur infernale sur l'asphalte
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.25 + 0.05 * Math.sin(t * 0.2); dot(ctx, groundG, bx + bike.W * 0.5, groundY, bike.W * 0.9)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // la moto, qui vibre
      const vib = Math.sin(t * 1.3) * 0.8
      const ox = bx, oy = groundY - bike.gy + vib
      // roues enflammées
      for (const [wx, wy, r] of [bike.fw, bike.rw]) {
        // pneu épais, jante incandescente, rayons qui tournent
        ctx.fillStyle = '#080303'; ctx.beginPath(); ctx.arc(ox + wx, oy + wy, r, 0, TAU); ctx.fill()
        ctx.strokeStyle = 'rgba(255,110,25,0.85)'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.arc(ox + wx, oy + wy, r * 0.66, 0, TAU); ctx.stroke()
        ctx.strokeStyle = 'rgba(255,200,120,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(ox + wx, oy + wy, r * 0.97, 0, TAU); ctx.stroke()
        ctx.strokeStyle = 'rgba(120,45,15,0.9)'; ctx.lineWidth = 1
        ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = -t * 0.5 + (k * Math.PI) / 4; ctx.moveTo(ox + wx + Math.cos(a) * r * 0.1, oy + wy + Math.sin(a) * r * 0.1); ctx.lineTo(ox + wx + Math.cos(a) * r * 0.62, oy + wy + Math.sin(a) * r * 0.62) } ctx.stroke()
        ctx.fillStyle = '#2a0e06'; ctx.beginPath(); ctx.arc(ox + wx, oy + wy, r * 0.12, 0, TAU); ctx.fill()
        ctx.globalCompositeOperation = 'lighter'
        for (let k = 0; k < 6; k++) { const a = -t * 0.5 + (k * TAU) / 6; ctx.globalAlpha = 0.5; dot(ctx, sprites[1], ox + wx + Math.cos(a) * r * 0.66, oy + wy + Math.sin(a) * r * 0.66, r * 0.12) }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        for (let k = 0; k < 2; k++) { const a = rnd(Math.PI * 0.9, Math.PI * 2.1); spawn(ox + wx + Math.cos(a) * r * 0.9, oy + wy + Math.sin(a) * r * 0.9, rnd(2, 5), rnd(-2, -0.5), rnd(10, 20), r * 0.25) }
      }
      ctx.drawImage(bike.c, ox, oy, bike.W, bike.H)
      // le crâne enflammé
      const [hx, hy] = bike.head, S = bike.S
      const sx = ox + hx, sy = oy + hy
      ctx.fillStyle = '#e8dcc4'
      ctx.beginPath(); ctx.ellipse(sx, sy, S * 0.07, S * 0.08, -0.3, 0, TAU); ctx.fill()
      ctx.fillRect(sx - S * 0.06, sy + S * 0.03, S * 0.07, S * 0.06) // mâchoire
      ctx.fillStyle = '#1a0503'
      ctx.beginPath(); ctx.ellipse(sx - S * 0.035, sy - S * 0.005, S * 0.018, S * 0.024, 0, 0, TAU); ctx.fill()
      ctx.fillRect(sx - S * 0.055, sy + S * 0.06, S * 0.05, 2)
      for (let k = 0; k < 4; k++) spawn(sx + rnd(-S * 0.04, S * 0.05), sy - S * 0.06, rnd(2.5, 5), rnd(-3, -1.2), rnd(14, 26), S * 0.06)
      // flammes des pots et traînée de feu sur la route
      const [ex, ey] = bike.exhaust
      spawn(ox + ex, oy + ey, rnd(3, 6), rnd(-0.6, 0.2), rnd(8, 14), S * 0.04)
      if (t % 2 === 0) spawn(ox + bike.rw[0], groundY - 2, 9, rnd(-0.4, -0.1), rnd(40, 60), S * 0.05)
      // la chaîne qui fouette l'air
      if (!chain && --nextChain <= 0) chain = { l: 0 }
      ctx.globalCompositeOperation = 'lighter'
      if (chain) {
        chain.l++
        const k = chain.l / 50, sw = -Math.PI * 0.2 - Math.sin(k * Math.PI) * Math.PI * 1.1
        const [cx0, cy0] = [ox + bike.hand[0], oy + bike.hand[1]]
        for (let i = 1; i <= 16; i++) {
          const u = i / 16, a = sw + Math.sin(k * Math.PI * 2 + u * 2) * 0.3 * u
          const x = cx0 + Math.cos(a) * S * 1.1 * u, y = cy0 + Math.sin(a) * S * 1.1 * u
          ctx.globalAlpha = 0.9; dot(ctx, sprites[1], x, y, S * 0.03)
          if (i % 3 === 0) spawn(x, y, rnd(1, 3), rnd(-2, 0), rnd(8, 14), S * 0.035)
        }
        if (chain.l >= 50) { chain = null; nextChain = Math.round(rnd(200, 320)) }
      }
      // particules de feu
      fire = fire.filter((f) => f.l++ < f.L)
      for (const f of fire) {
        f.x += f.vx; f.y += f.vy; f.vy -= 0.05; f.vx *= 0.99
        const k = f.l / f.L
        ctx.globalAlpha = 0.85 * (1 - k)
        dot(ctx, sprites[k < 0.15 ? 0 : k < 0.45 ? 1 : k < 0.75 ? 2 : 3], f.x, f.y, f.r * (1 + k * 1.5) + 2)
      }
      // braises qui montent dans la nuit
      for (const e of embers) {
        e.y -= e.v; e.x += 1.5 + Math.sin(t * 0.03 + e.p) * 0.5
        if (e.y < -5 || e.x > w + 5) { e.y = h + 5; e.x = rnd(w * 0.2, w) }
        ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 0.2 + e.p); dot(ctx, sprites[2], e.x, e.y, e.r * 2.5)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

export function renderR1(theme, animations) {
  switch (theme) {
    case 'hyperspace':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r1-hyperspace-sky" />
          <CanvasLayer animate={animations} setup={hyperspaceSetup} />
          <div className="r1-hyperspace-vignette" />
        </div>
      )
    case 'pandora':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r1-pandora-sky" />
          <CanvasLayer animate={animations} setup={pandoraSetup} />
          <div className="r1-pandora-vignette" />
        </div>
      )
    case 'inception':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r1-inception-sky" />
          <CanvasLayer animate={animations} setup={inceptionSetup} />
          <div className="r1-inception-vignette" />
        </div>
      )
    case 'fury':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r1-fury-sky" />
          <CanvasLayer animate={animations} setup={furySetup} />
          <div className="r1-fury-vignette" />
        </div>
      )
    case 'mars':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r1-mars-sky" />
          <CanvasLayer animate={animations} setup={marsSetup} />
          <div className="r1-mars-vignette" />
        </div>
      )
    case 'gotham':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r1-gotham-sky" />
          <CanvasLayer animate={animations} setup={gothamSetup} />
          <div className="r1-gotham-vignette" />
        </div>
      )
    case 'shutter':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r1-shutter-sky" />
          <CanvasLayer animate={animations} setup={shutterSetup} />
          <div className="r1-shutter-vignette" />
        </div>
      )
    case 'abyss':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r1-abyss-sky" />
          <CanvasLayer animate={animations} setup={abyssSetup} />
          <div className="r1-abyss-vignette" />
        </div>
      )
    case 'ghostrider':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r1-ghostrider-sky" />
          <CanvasLayer animate={animations} setup={ghostRiderSetup} />
          <div className="r1-ghostrider-vignette" />
        </div>
      )
    default:
      return null
  }
}
