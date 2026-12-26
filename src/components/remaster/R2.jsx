import CanvasLayer from '../CanvasLayer'
import { glow, dot, grainLayer } from '../ThemeBackdrop8'
import './r2.css'

// Remaster 2026, lot 2 : Blade Runner 2049 (Las Vegas), Le Labyrinthe, Iron Man / Avengers, James Bond (Skyfall),
// Silent Hill : Revelation, Ça (2017), Kill Bill vol. 1, Hunger Games, Titanic

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v) }

// Calque hors écran à la résolution réelle de l'écran : { c, g, w, h }
function mk(w, h) {
  const d = Math.min(window.devicePixelRatio || 1, 1.5)
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w * d)); c.height = Math.max(1, Math.round(h * d))
  const g = c.getContext('2d')
  g.scale(d, d)
  return { c, g, w, h }
}
const put = (ctx, L, x = 0, y = 0) => ctx.drawImage(L.c, x, y, L.w, L.h)

function poly(g, pts) {
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.closePath()
}
// Contour lissé passant par les milieux des segments (formes organiques)
function smooth(g, pts) {
  const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  g.beginPath()
  const s = m(pts[n - 1], pts[0])
  g.moveTo(s[0], s[1])
  for (let i = 0; i < n; i++) { const p = pts[i], q = m(p, pts[(i + 1) % n]); g.quadraticCurveTo(p[0], p[1], q[0], q[1]) }
  g.closePath()
}
const tf = (pts, x, y, k) => pts.map(([a, b]) => [x + a * k, y + b * k])
// Trait épais (membres des silhouettes)
function limb(g, pts, lw) {
  g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke()
}
// Arbre mort / branches récursives
function branch(g, x, y, len, a, wdt, depth, cb) {
  const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len
  g.lineWidth = wdt; g.lineCap = 'round'
  g.beginPath(); g.moveTo(x, y)
  const bend = rnd(-0.55, 0.55)
  g.quadraticCurveTo(x + Math.cos(a + bend) * len * 0.55, y + Math.sin(a + bend) * len * 0.55, x2, y2)
  g.stroke()
  cb?.(x, y, x2, y2, wdt, depth)
  if (depth <= 0) return
  const n = depth > 3 ? 2 : 2 + (Math.random() < 0.5 ? 1 : 0)
  for (let i = 0; i < n; i++) branch(g, x2, y2, len * rnd(0.6, 0.8), a + rnd(-0.7, 0.7), wdt * 0.66, depth - 1, cb)
}

// ═════════════ Blade Runner 2049 : Las Vegas, la brume orange et les statues géantes ═════════════
// Jambe de statue en talon aiguille (vue de profil, sol en 0, hauteur 1)
const LEG = [[-0.088, -1.1], [-0.084, -0.86], [-0.073, -0.66], [-0.064, -0.56], [-0.074, -0.47], [-0.079, -0.4], [-0.071, -0.3], [-0.053, -0.2], [-0.044, -0.14], [-0.05, -0.105], [-0.047, -0.07], [-0.041, 0], [-0.035, 0], [-0.036, -0.055], [-0.01, -0.046], [0.03, -0.026], [0.062, -0.009], [0.08, 0], [0.085, -0.011], [0.05, -0.036], [0.015, -0.076], [-0.01, -0.13], [-0.016, -0.2], [-0.017, -0.32], [-0.02, -0.45], [-0.016, -0.56], [-0.011, -0.64], [-0.003, -0.8], [0.014, -1.1]]
function drawLeg(g, x, y, H, rot) {
  g.save(); g.translate(x, y); g.rotate(rot)
  poly(g, LEG.map(([a, b]) => [a * H * 1.22, b * H]))
  g.fill(); g.restore()
}
// Une statue : deux jambes en marche, le bassin qui se perd dans la brume
function statue(g, x, y, H, body, rim) {
  const gap = H * 0.34
  const shape = (dx) => {
    drawLeg(g, x + dx, y, H, 0.16)
    drawLeg(g, x + gap + dx, y, H, -0.15)
    g.beginPath(); g.ellipse(x + gap / 2 + dx, y - H * 1.06, H * 0.19, H * 0.12, 0, 0, TAU); g.fill()
  }
  g.fillStyle = rim; shape(0)
  g.fillStyle = body; shape(-Math.max(2, H * 0.006))
}
function coatMan(g, x, y, s) { // silhouette en long manteau, col relevé
  const k = s / 100
  poly(g, tf([[-5, -84], [5, -84], [11, -81], [14, -62], [12, -44], [15, -14], [9, -12], [7, 0], [3, 0], [2, -12], [-2, -12], [-3, 0], [-7, 0], [-9, -12], [-15, -14], [-12, -44], [-14, -62], [-11, -81], [-8, -88], [8, -88]], x, y, k))
  g.fill()
  g.beginPath(); g.arc(x, y - 93 * k, 7 * k, 0, TAU); g.fill()
}

function vegasSetup(ctx, w, h) {
  const L = w > h
  const yG = h * (L ? 0.76 : 0.8)
  const u = Math.min(h, w * 1.3)
  // ── lointain : ziggourats, tours d'enseignes en carcasse, dômes effondrés, mangés par la brume
  const far = mk(w, h)
  {
    const g = far.g
    for (const [k, al] of [[0.55, 0.14], [1, 0.24]]) {
      let x = rnd(-60, 0)
      while (x < w) {
        const bw = rnd(50, 150) * k * (u / 900), bh = h * rnd(0.07, 0.24) * k
        const base = yG - h * 0.02 * k
        g.fillStyle = `rgba(${Math.round(150 - k * 50)},${Math.round(55 - k * 20)},16,${al})`
        g.strokeStyle = g.fillStyle
        const r = Math.random()
        if (r < 0.4) { // ziggourat en gradins
          const n = 3 + ((rnd(3)) | 0)
          for (let i = 0; i < n; i++) { const q = i / n; g.fillRect(x + bw * q * 0.35, base - (bh * (i + 1)) / n, bw * (1 - q * 0.7), bh / n + 1) }
        } else if (r < 0.75) { // tour + carcasse d'enseigne vide
          g.fillRect(x, base - bh, bw * 0.35, bh)
          const sx = x + bw * 0.3, sy = base - bh * rnd(0.7, 1), sw = bw * 0.8, sh = bh * 0.32
          g.lineWidth = 1.1
          g.strokeRect(sx, sy, sw, sh)
          g.beginPath()
          for (let i = 1; i < 7; i++) { g.moveTo(sx + (sw * i) / 7, sy); g.lineTo(sx + (sw * (i - 1)) / 7, sy + sh) }
          g.stroke()
        } else { // dôme effondré
          g.beginPath(); g.ellipse(x + bw / 2, base, bw / 2, bh * 0.45, 0, Math.PI, TAU); g.fill()
          g.clearRect(x + bw * rnd(0.3, 0.5), base - bh * 0.5, bw * 0.15, bh * 0.25)
        }
        x += bw + rnd(10, 80) * k
      }
    }
  }
  // ── les statues géantes
  const st = mk(w, h)
  const H = L ? h * 1.02 : h * 0.62
  const sx = L ? w * 0.64 : w * 0.42
  {
    const g = st.g
    // seconde statue, plus loin à gauche, presque effacée par la brume
    const H2 = H * 0.42
    const far2 = mk(w, h)
    statue(far2.g, L ? w * 0.3 : w * 0.06, yG - h * 0.02, H2, '#7a2c0c', '#c8602a')
    far2.g.globalCompositeOperation = 'destination-out'
    const f2 = far2.g.createLinearGradient(0, yG - H2 * 1.15, 0, yG - H2 * 0.6)
    f2.addColorStop(0, 'rgba(0,0,0,1)'); f2.addColorStop(1, 'rgba(0,0,0,0)')
    far2.g.fillStyle = f2; far2.g.fillRect(0, 0, w, h)
    g.globalAlpha = 0.45; g.drawImage(far2.c, 0, 0, w, h); g.globalAlpha = 1
    statue(g, sx, yG + h * 0.005, H, '#2e1105', '#c2581c')
    // patine : coulures et fissures
    g.globalCompositeOperation = 'source-atop'
    for (let i = 0; i < 90; i++) {
      g.fillStyle = Math.random() < 0.5 ? `rgba(10,3,0,${rnd(0.08, 0.2)})` : `rgba(160,70,25,${rnd(0.05, 0.12)})`
      g.fillRect(sx + rnd(-H * 0.2, H * 0.6), yG - rnd(H), rnd(0.6, 2.2), rnd(10, 60))
    }
    // perspective aérienne : le haut des statues se fond dans la brume
    const hz = g.createLinearGradient(0, yG - H * 1.15, 0, yG - H * 0.25)
    hz.addColorStop(0, 'rgba(226,112,44,0.97)'); hz.addColorStop(0.55, 'rgba(170,70,25,0.5)'); hz.addColorStop(1, 'rgba(120,45,14,0)')
    g.fillStyle = hz; g.fillRect(0, 0, w, h)
    g.globalCompositeOperation = 'destination-out'
    const fd = g.createLinearGradient(0, yG - H * 1.2, 0, yG - H * 0.78)
    fd.addColorStop(0, 'rgba(0,0,0,1)'); fd.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = fd; g.fillRect(0, 0, w, h)
    g.globalCompositeOperation = 'source-over'
  }
  // ── premier plan : dunes de sable rouge, K entre les talons
  const fy = yG - h * 0.05
  const fg = mk(w, h - fy)
  const kx = sx + H * 0.15, ky = h * 0.05 + h * 0.012, kh = h * (L ? 0.075 : 0.06)
  {
    const g = fg.g
    for (const [off, top, bot, ph] of [[0, '#7a3010', '#3a1505', 0], [h * 0.06, '#3a1606', '#120501', 2]]) {
      g.beginPath(); g.moveTo(0, fg.h)
      const pts = []
      for (let x = 0; x <= w + 8; x += 8) {
        const y = off + h * 0.05 + Math.sin((x / w) * 3 + ph) * h * 0.018 + Math.sin((x / w) * 8.3 + ph) * h * 0.006
        pts.push([x, y]); g.lineTo(x, y)
      }
      g.lineTo(w, fg.h); g.closePath()
      const gr = g.createLinearGradient(0, off, 0, fg.h)
      gr.addColorStop(0, top); gr.addColorStop(1, bot)
      g.fillStyle = gr; g.fill()
      // arête éclairée par le soleil voilé
      g.strokeStyle = 'rgba(255,150,70,0.28)'; g.lineWidth = 1.2
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke()
      // rides de sable
      g.strokeStyle = 'rgba(255,140,60,0.07)'
      for (let i = 0; i < 40; i++) {
        const x = rnd(w), y = off + h * rnd(0.07, 0.2)
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 4, x + rnd(30, 70), y + 1); g.stroke()
      }
    }
    // K, long manteau, face aux géantes
    g.fillStyle = '#1a0702'
    coatMan(g, kx, ky, kh)
    g.fillStyle = 'rgba(255,140,60,0.3)'
    g.fillRect(kx + kh * 0.1, ky - kh * 0.8, 1, kh * 0.7)
  }
  const sun = glow('255,170,90'), haze = glow('235,120,50'), dustG = glow('255,190,120'), lamp = glow('255,230,190'), red = glow('255,60,40')
  const puffs = Array.from({ length: 12 }, () => ({ x: rnd(w), y: h * rnd(0.2, 0.85), r: rnd(0.18, 0.36) * Math.max(w, h), v: rnd(0.15, 0.5), a: rnd(0.06, 0.13), front: Math.random() < 0.4 }))
  const motes = Array.from({ length: 130 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(0.6, 2.2), v: rnd(0.4, 1.6), p: rnd(TAU) }))
  const bees = Array.from({ length: 16 }, () => ({ a: rnd(TAU), r: rnd(0.3, 1), v: rnd(0.03, 0.08) * (Math.random() < 0.5 ? 1 : -1), p: rnd(TAU) }))
  const grain = grainLayer(0.07, true)
  let t = 0, spinner = null, nextSpin = 140
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // soleil voilé
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.35 + 0.04 * Math.sin(t * 0.01)
      dot(ctx, sun, w * (L ? 0.52 : 0.6), h * 0.34, h * 0.5)
      ctx.globalAlpha = 0.25
      dot(ctx, lamp, w * (L ? 0.52 : 0.6), h * 0.34, h * 0.07)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      put(ctx, far)
      for (const p of puffs) if (!p.front) { p.x += p.v; if (p.x - p.r > w) p.x = -p.r; ctx.globalAlpha = p.a; dot(ctx, haze, p.x, p.y, p.r) }
      ctx.globalAlpha = 1
      put(ctx, st, Math.sin(t * 0.002) * 2, 0)
      // le spinner traverse la brume, phares allumés
      if (!spinner && --nextSpin <= 0) spinner = { x: w + 60, y: h * rnd(0.18, 0.32), v: -rnd(2.2, 3.2) * (w / 1000) - 1 }
      if (spinner) {
        const s = spinner
        s.x += s.v
        const y = s.y + Math.sin(t * 0.05) * 3, k = h / 900
        ctx.fillStyle = '#1c0904'
        ctx.beginPath(); ctx.moveTo(s.x - 26 * k, y); ctx.lineTo(s.x - 16 * k, y - 8 * k); ctx.lineTo(s.x + 14 * k, y - 9 * k); ctx.lineTo(s.x + 28 * k, y - 2 * k); ctx.lineTo(s.x + 24 * k, y + 5 * k); ctx.lineTo(s.x - 22 * k, y + 5 * k); ctx.closePath(); ctx.fill()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.9; dot(ctx, lamp, s.x - 25 * k, y + 1 * k, 9 * k)
        ctx.globalAlpha = 0.25; dot(ctx, lamp, s.x - 60 * k, y + 10 * k, 50 * k)
        if (t % 30 < 4) { ctx.globalAlpha = 0.9; dot(ctx, red, s.x + 22 * k, y - 4 * k, 7 * k) }
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        if (s.x < -80) { spinner = null; nextSpin = rnd(500, 900) }
      }
      for (const p of puffs) if (p.front) { p.x += p.v; if (p.x - p.r > w) p.x = -p.r; ctx.globalAlpha = p.a * 0.8; dot(ctx, haze, p.x, p.y, p.r) }
      ctx.globalAlpha = 1
      put(ctx, fg, 0, fy)
      // abeilles autour de K (la ruche du désert)
      ctx.fillStyle = '#1a0702'
      const bx = kx + kh * 0.4, by = fy + ky - kh * 0.9
      for (const b of bees) {
        b.a += b.v
        const rr = kh * (0.5 + 0.4 * b.r) * (1 + 0.2 * Math.sin(t * 0.07 + b.p))
        ctx.fillRect(bx + Math.cos(b.a) * rr, by + Math.sin(b.a * 1.3) * rr * 0.5, 1.6, 1.3)
      }
      // poussière en suspension, poussée par le vent
      ctx.globalCompositeOperation = 'lighter'
      for (const m of motes) {
        m.x += m.v; m.y += Math.sin(t * 0.02 + m.p) * 0.3
        if (m.x > w + 4) { m.x = -4; m.y = rnd(h) }
        ctx.globalAlpha = 0.18 + 0.15 * Math.sin(t * 0.04 + m.p)
        dot(ctx, dustG, m.x, m.y, m.r * 2.4)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Le Labyrinthe : le Bloc au crépuscule, les portes qui se referment ═════════════
function ivyStrand(g, x, y, len, k) {
  let cx = x, cy = y
  for (let i = 0; i < len; i++) {
    cx += rnd(-1.2, 1.2) * k; cy += rnd(2, 4) * k
    g.fillStyle = Math.random() < 0.7 ? `rgba(${rnd(20, 40) | 0},${rnd(50, 80) | 0},${rnd(18, 30) | 0},0.9)` : `rgba(${rnd(60, 90) | 0},${rnd(100, 130) | 0},40,0.85)`
    g.beginPath(); g.ellipse(cx + rnd(-3, 3) * k, cy, rnd(1.5, 3.2) * k, rnd(1, 2) * k, rnd(TAU), 0, TAU); g.fill()
  }
}
function concrete(g, x, y, W, H, base) {
  const gr = g.createLinearGradient(0, y, 0, y + H)
  gr.addColorStop(0, base[0]); gr.addColorStop(0.5, base[1]); gr.addColorStop(1, base[2])
  g.fillStyle = gr; g.fillRect(x, y, W, H)
  // dalles, joints, coulures
  g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 1
  const pw = Math.max(40, W / Math.max(1, Math.round(W / 150)))
  for (let px = x + pw; px < x + W; px += pw) { g.beginPath(); g.moveTo(px, y); g.lineTo(px, y + H); g.stroke() }
  for (let py = y + H * 0.22; py < y + H; py += H * 0.22) { g.beginPath(); g.moveTo(x, py); g.lineTo(x + W, py); g.stroke() }
  for (let i = 0; i < W / 6; i++) {
    g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '200,200,170'},${rnd(0.03, 0.09)})`
    g.fillRect(x + rnd(W), y + rnd(H * 0.9), rnd(1, 4), rnd(H * 0.05, H * 0.4))
  }
  g.strokeStyle = 'rgba(0,0,0,0.35)'
  for (let i = 0; i < W / 120; i++) {
    let cx = x + rnd(W), cy = y + rnd(H)
    g.beginPath(); g.moveTo(cx, cy)
    for (let j = 0; j < 8; j++) { cx += rnd(-8, 8); cy += rnd(3, 12); g.lineTo(cx, cy) }
    g.stroke()
  }
}
function runnerPose(ctx, x, y, s, ph, col) {
  const k = s / 100, sw = Math.sin(ph)
  ctx.strokeStyle = col; ctx.fillStyle = col
  ctx.beginPath(); ctx.arc(x, y - 90 * k, 7 * k, 0, TAU); ctx.fill()
  limb(ctx, [[x, y - 80 * k], [x + 1 * k, y - 50 * k]], 13 * k)
  limb(ctx, [[x - 4 * k, y - 76 * k], [x - 10 * k + sw * 6 * k, y - 62 * k], [x - 8 * k - sw * 10 * k, y - 52 * k]], 5 * k)
  limb(ctx, [[x + 4 * k, y - 76 * k], [x + 10 * k - sw * 6 * k, y - 62 * k], [x + 8 * k + sw * 10 * k, y - 52 * k]], 5 * k)
  limb(ctx, [[x - 3 * k, y - 50 * k], [x - 5 * k, y - 26 * k - sw * 8 * k], [x - 5 * k, y - Math.max(0, sw) * 14 * k]], 7 * k)
  limb(ctx, [[x + 3 * k, y - 50 * k], [x + 5 * k, y - 26 * k + sw * 8 * k], [x + 5 * k, y - Math.max(0, -sw) * 14 * k]], 7 * k)
}

function mazeSetup(ctx, w, h) {
  const L = w > h
  const wt = h * (L ? 0.17 : 0.22), yG = h * (L ? 0.74 : 0.74), WH = yG - wt
  const dx = w * (L ? 0.68 : 0.64), dw = Math.max(54, Math.min(w * 0.13, h * 0.15))
  const d0 = dx - dw / 2, d1 = dx + dw / 2
  const k = h / 900
  // ── couloir derrière l'ouverture (perspective, fond éclairé de vert pâle)
  const corr = mk(dw, WH)
  {
    const g = corr.g, fx0 = dw * 0.38, fx1 = dw * 0.62, fy0 = WH * 0.28, fy1 = WH * 0.86
    const back = g.createLinearGradient(0, fy0, 0, fy1)
    back.addColorStop(0, '#59634a'); back.addColorStop(1, '#2a3022')
    g.fillStyle = back; g.fillRect(0, 0, dw, WH)
    g.fillStyle = '#c7cfa8'; g.globalAlpha = 0.35; g.fillRect(fx0, 0, fx1 - fx0, fy1); g.globalAlpha = 1
    for (const [s, x0, xf] of [[1, 0, fx0], [-1, dw, fx1]]) {
      poly(g, [[x0, 0], [xf, fy0], [xf, fy1], [x0, WH]])
      const gw = g.createLinearGradient(x0, 0, xf, 0)
      gw.addColorStop(0, s > 0 ? '#14170f' : '#1c2016'); gw.addColorStop(1, '#3a4130')
      g.fillStyle = gw; g.fill()
      for (let i = 0; i < 14; i++) ivyStrand(g, x0 + (xf - x0) * rnd(0, 0.8), rnd(WH * 0.4), (rnd(4, 16)) | 0, 0.7)
    }
    poly(g, [[0, WH], [fx0, fy1], [fx1, fy1], [dw, WH]])
    g.fillStyle = '#1a1d14'; g.fill()
  }
  // ── battants de la porte, crantés
  const tooth = dw * 0.09, doorW = dw / 2 + tooth
  const doorL = mk(doorW, WH), doorR = mk(doorW, WH)
  for (const [D, side] of [[doorL, 1], [doorR, -1]]) {
    const g = D.g
    g.save()
    if (side < 0) { g.translate(doorW, 0); g.scale(-1, 1) }
    g.beginPath(); g.moveTo(0, 0); g.lineTo(dw / 2, 0)
    const n = 6
    for (let i = 0; i < n; i++) {
      const y0 = (WH * i) / n, off = side > 0 ? 0 : WH / n / 2
      g.lineTo(dw / 2, y0 + off); g.lineTo(dw / 2 + tooth, y0 + off + WH / n / 4); g.lineTo(dw / 2 + tooth, y0 + off + WH / n / 2); g.lineTo(dw / 2, y0 + off + (WH / n) * 0.75)
    }
    g.lineTo(dw / 2, WH); g.lineTo(0, WH); g.closePath()
    g.save(); g.clip()
    concrete(g, 0, 0, doorW, WH, ['#4b4f42', '#34382d', '#1f221a'])
    g.fillStyle = 'rgba(0,0,0,0.3)'
    for (let x = 6; x < dw / 2; x += dw / 10) g.fillRect(x, 0, 2, WH)
    g.restore(); g.restore()
  }
  // ── le mur titanesque + la clairière
  const wall = mk(w, h)
  {
    const g = wall.g
    g.beginPath(); g.moveTo(0, wt + rnd(-6, 6) * k)
    for (let x = 0; x <= w; x += w / 40) g.lineTo(x, wt + (Math.random() < 0.2 ? rnd(2, 12) : rnd(-2, 2)) * k)
    g.lineTo(w, yG); g.lineTo(0, yG); g.closePath()
    g.save(); g.clip()
    concrete(g, 0, wt - 14 * k, w, WH + 14 * k, ['#5d5f50', '#3c3f33', '#1d2019'])
    // lumière rasante du couchant, plus chaude à droite
    const lit = g.createLinearGradient(0, 0, w, 0)
    lit.addColorStop(0, 'rgba(0,0,0,0.55)'); lit.addColorStop(0.6, 'rgba(255,170,90,0.0)'); lit.addColorStop(1, 'rgba(255,170,90,0.14)')
    g.fillStyle = lit; g.fillRect(0, 0, w, h)
    const top = g.createLinearGradient(0, wt, 0, wt + WH * 0.3)
    top.addColorStop(0, 'rgba(255,190,120,0.16)'); top.addColorStop(1, 'rgba(255,190,120,0)')
    g.fillStyle = top; g.fillRect(0, wt - 20, w, WH * 0.3)
    // lierre : rideaux qui tombent du sommet
    // lierre : grands rideaux par plaques, plus denses vers la droite
    const patches = Array.from({ length: Math.round(w / 120) + 4 }, () => ({ x: w * Math.sqrt(Math.random()), wd: rnd(40, 170) * k + 20, len: rnd(0.25, 0.95) }))
    for (const pa of patches) {
      for (let i = 0; i < pa.wd / 2.2; i++) {
        const u = rnd(-1, 1), l = WH * pa.len * (1 - u * u * 0.85) * rnd(0.55, 1)
        ivyStrand(g, pa.x + (u * pa.wd) / 2, wt + rnd(-4, 6) * k, (l / (3.6 * k)) | 0, k * 1.2)
      }
    }
    for (let i = 0; i < w / 30; i++) ivyStrand(g, w * Math.sqrt(Math.random()), wt + rnd(-4, 6) * k, (rnd(3, 12)) | 0, k * 1.2)
    for (let i = 0; i < w / 14; i++) ivyStrand(g, rnd(w), yG - rnd(WH * 0.25), (rnd(4, 14)) | 0, k)
    // contreforts massifs : ombres verticales qui donnent la profondeur
    for (let x = rnd(40, 120) * k; x < w; x += rnd(180, 300) * k) {
      const sg = g.createLinearGradient(x, 0, x + 40 * k, 0)
      sg.addColorStop(0, 'rgba(0,0,0,0.35)'); sg.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = sg; g.fillRect(x, wt - 20, 40 * k, WH + 20)
      g.fillStyle = 'rgba(255,220,170,0.06)'; g.fillRect(x - 3 * k, wt - 20, 3 * k, WH + 20)
    }
    g.restore()
    // l'ouverture
    g.clearRect(d0, wt - 30 * k, dw, WH + 30 * k)
    // piliers de l'ouverture
    for (const [x0, s] of [[d0, -1], [d1, 1]]) {
      const pg = g.createLinearGradient(x0 + s * 16 * k, 0, x0, 0)
      pg.addColorStop(0, 'rgba(0,0,0,0)'); pg.addColorStop(1, s < 0 ? 'rgba(255,200,140,0.14)' : 'rgba(0,0,0,0.45)')
      g.fillStyle = pg; g.fillRect(Math.min(x0, x0 + s * 16 * k), wt, 16 * k, WH)
    }
    // sol de la clairière
    const gr = g.createLinearGradient(0, yG, 0, h)
    gr.addColorStop(0, '#1c2414'); gr.addColorStop(1, '#070906')
    g.fillStyle = gr; g.fillRect(0, yG, w, h - yG)
    g.strokeStyle = 'rgba(120,160,70,0.18)'; g.lineWidth = 1
    for (let i = 0; i < w * 1.2; i++) {
      const x = rnd(w), y = yG + rnd(h - yG), l = (3 + (y - yG) * 0.06) * rnd(0.5, 1.4)
      g.globalAlpha = rnd(0.3, 1)
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-2, 2), y - l); g.stroke()
    }
    g.globalAlpha = 1
    // l'arbre du Bloc, à gauche, sobre
    g.strokeStyle = '#0a0d08'
    branch(g, w * (L ? 0.1 : 0.06), yG + 10 * k, h * 0.12, -Math.PI / 2 - 0.1, 12 * k, 5, (x, y, x2, y2, wd, d) => {
      if (d < 2) { g.fillStyle = 'rgba(16,26,10,0.9)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x2 + rnd(-14, 14) * k, y2 + rnd(-10, 10) * k, rnd(5, 12) * k, 0, TAU); g.fill() } }
    })
  }
  // herbes hautes animées au premier plan
  const blades = Array.from({ length: Math.round(w / 12) }, () => ({ x: rnd(w), hgt: rnd(0.04, 0.1) * h, p: rnd(TAU), c: rnd(0, 1) }))
  const birds = Array.from({ length: 5 }, (_, i) => ({ x: -40 - i * 24, y: h * 0.08 + rnd(-10, 10), p: rnd(TAU) }))
  const motes = Array.from({ length: 70 }, () => ({ x: rnd(w), y: rnd(wt, h), r: rnd(0.6, 1.8), v: rnd(0.1, 0.4), p: rnd(TAU), fly: Math.random() < 0.35 }))
  const dust = []
  const warm = glow('255,200,130'), fly = glow('200,255,120'), gate = glow('210,230,170'), redG = glow('255,40,30')
  const grain = grainLayer(0.07)
  const C = 960
  let t = 360, birdT = 120
  const doorAt = (f) => (f < 440 ? 0 : f < 580 ? ease((f - 440) / 140) : f < 840 ? 1 : f < 940 ? 1 - ease((f - 840) / 100) : 0)
  return {
    draw(ctx, w, h) {
      t++
      const f = t % C
      const dk = doorAt(f)
      const closing = f > 440 && f < 580
      ctx.clearRect(0, 0, w, h)
      // halo du couchant derrière les murs
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.3 + 0.03 * Math.sin(t * 0.01)
      dot(ctx, warm, w * 0.86, wt, h * 0.55)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // oiseaux qui rentrent avant la nuit
      if (--birdT < 0) {
        for (const b of birds) {
          b.x += 1.4; b.p += 0.25
          const s = 5 * k, fl = Math.sin(b.p) * s * 0.7
          ctx.strokeStyle = 'rgba(10,12,8,0.8)'; ctx.lineWidth = 1.2
          ctx.beginPath(); ctx.moveTo(b.x - s, b.y - fl); ctx.lineTo(b.x, b.y); ctx.lineTo(b.x + s, b.y - fl); ctx.stroke()
        }
        if (birds.every((b) => b.x > w + 20)) { birdT = rnd(400, 800); birds.forEach((b, i) => { b.x = -40 - i * 24; b.y = h * rnd(0.05, 0.12) }) }
      }
      const shake = closing ? rnd(-1.2, 1.2) : 0
      ctx.save(); ctx.translate(shake, 0)
      put(ctx, corr, d0, wt)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.25 + 0.05 * Math.sin(t * 0.03)
      dot(ctx, gate, dx, wt + WH * 0.5, dw * 0.6)
      // lueur rouge d'un Griffeur, tout au fond
      if (f > 620 && f < 840 && Math.sin(t * 0.3) > 0.2) { ctx.globalAlpha = 0.5; dot(ctx, redG, dx + dw * 0.04, wt + WH * 0.78, 4 * k) }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // coureur qui sort du labyrinthe
      if (f > 300 && f < 440) {
        const q = (f - 300) / 140
        const s = h * 0.08 * (0.2 + 0.8 * q * q)
        ctx.save(); ctx.beginPath(); ctx.rect(d0, wt, dw, WH); ctx.clip()
        runnerPose(ctx, dx + Math.sin(q * 3) * dw * 0.05, wt + WH * (0.86 + 0.14 * q * q), s, t * 0.5, '#0e100b')
        ctx.restore()
      }
      // les deux battants
      const tr = dk * (dw / 2 + tooth / 2)
      put(ctx, doorL, d0 - doorW + tr, wt)
      put(ctx, doorR, d1 - tr, wt)
      put(ctx, wall)
      ctx.restore()
      if (f >= 440 && f < 560) {
        const q = (f - 440) / 120
        const s = h * 0.08 * (1 + 0.9 * q)
        ctx.globalAlpha = 1 - clamp01((q - 0.7) / 0.3)
        runnerPose(ctx, dx + q * w * 0.08, yG + q * h * 0.14, s, t * 0.5, '#0b0d09')
        ctx.globalAlpha = 1
      }
      // poussière qui tombe du sommet quand les murs bougent
      if (closing && dust.length < 90) for (let i = 0; i < 3; i++) dust.push({ x: dx + rnd(-dw, dw), y: wt + rnd(0, 20), vx: rnd(-0.3, 0.3), vy: rnd(0.5, 1.5), l: rnd(60, 120) })
      ctx.fillStyle = 'rgba(200,190,160,0.5)'
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i]
        d.x += d.vx; d.y += d.vy; d.vy += 0.03
        if (--d.l < 0 || d.y > yG) { dust.splice(i, 1); continue }
        ctx.fillRect(d.x, d.y, 1.4, 1.4)
      }
      // herbes hautes
      for (const b of blades) {
        const sway = Math.sin(t * 0.03 + b.p + b.x * 0.004) * b.hgt * 0.18
        ctx.strokeStyle = b.c < 0.5 ? '#0c1209' : '#16210f'; ctx.lineWidth = 2
        ctx.beginPath(); ctx.moveTo(b.x, h + 2); ctx.quadraticCurveTo(b.x + sway * 0.3, h - b.hgt * 0.5, b.x + sway, h - b.hgt); ctx.stroke()
      }
      // lucioles et pollen dans la lumière du soir
      ctx.globalCompositeOperation = 'lighter'
      for (const m of motes) {
        m.x += m.fly ? Math.sin(t * 0.02 + m.p) * 0.5 : m.v; m.y += m.fly ? Math.cos(t * 0.017 + m.p) * 0.4 : Math.sin(t * 0.02 + m.p) * 0.2
        if (m.x > w + 4) m.x = -4
        if (m.y < wt || m.y > h) m.y = rnd(wt, h)
        ctx.globalAlpha = m.fly ? clamp01(Math.sin(t * 0.05 + m.p * 3)) * 0.8 : 0.25
        dot(ctx, m.fly ? fly : warm, m.x, m.y, m.r * (m.fly ? 4 : 2.4))
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Iron Man : la tour Stark de nuit, l'armure en vol stationnaire ═════════════
function cityLayer(w, h, k) {
  const L = mk(w, h)
  const g = L.g
  for (const [lay, col, hMin, hMax, win] of [[0, '#0b1a2c', 0.25, 0.6, 0.06], [1, '#071222', 0.2, 0.75, 0.12], [2, '#030914', 0.15, 0.45, 0.18]]) {
    let x = -10
    while (x < w) {
      const bw = rnd(16, 44) * k * (1 + lay * 0.35), bh = h * rnd(hMin, hMax)
      g.fillStyle = col
      g.fillRect(x, h - bh, bw, bh)
      if (Math.random() < 0.25) g.fillRect(x + bw * 0.4, h - bh - bh * 0.12, 1.5, bh * 0.12)
      for (let i = 0; i < (bw * bh) / 90; i++) {
        if (Math.random() < 0.5) continue
        g.fillStyle = Math.random() < 0.7 ? `rgba(150,210,255,${win})` : `rgba(255,200,130,${win})`
        g.fillRect(x + 2 + ((rnd(bw - 4) / 3) | 0) * 3, h - bh + 3 + ((rnd(bh - 6) / 4) | 0) * 4, 1.6, 1.6)
      }
      x += bw + rnd(0, 4)
    }
  }
  return L
}
function starkTowerSprite(Ht) {
  const W = Ht * 0.42
  const T = mk(W, Ht)
  const g = T.g, cx = W * 0.6
  const body = g.createLinearGradient(cx - W * 0.25, 0, cx + W * 0.25, 0)
  body.addColorStop(0, '#040a14'); body.addColorStop(0.6, '#0a1828'); body.addColorStop(1, '#16324e')
  g.fillStyle = body
  // fût principal, courbé, qui s'affine vers le haut
  smooth(g, [[cx - W * 0.2, Ht + 10], [cx - W * 0.18, Ht * 0.55], [cx - W * 0.14, Ht * 0.24], [cx - W * 0.06, Ht * 0.1], [cx + W * 0.08, Ht * 0.04], [cx + W * 0.2, Ht * 0.12], [cx + W * 0.2, Ht * 0.5], [cx + W * 0.23, Ht + 10]])
  g.fill()
  // couronne biseautée
  poly(g, [[cx - W * 0.1, Ht * 0.14], [cx + W * 0.06, Ht * 0.015], [cx + W * 0.2, Ht * 0.07], [cx + W * 0.18, Ht * 0.16]])
  g.fill()
  // plateforme d'atterrissage en porte-à-faux
  g.fillStyle = '#081424'
  g.beginPath(); g.ellipse(cx - W * 0.32, Ht * 0.215, W * 0.2, W * 0.03, 0, 0, TAU); g.fill()
  poly(g, [[cx - W * 0.18, Ht * 0.21], [cx - W * 0.14, Ht * 0.21], [cx - W * 0.15, Ht * 0.28], [cx - W * 0.17, Ht * 0.28]]); g.fill()
  g.strokeStyle = 'rgba(120,220,255,0.5)'; g.lineWidth = 1
  g.beginPath(); g.ellipse(cx - W * 0.32, Ht * 0.215, W * 0.19, W * 0.026, 0, 0, Math.PI); g.stroke()
  // bandes vitrées et étages
  g.save(); smooth(g, [[cx - W * 0.2, Ht + 10], [cx - W * 0.18, Ht * 0.55], [cx - W * 0.14, Ht * 0.24], [cx - W * 0.06, Ht * 0.1], [cx + W * 0.08, Ht * 0.04], [cx + W * 0.2, Ht * 0.12], [cx + W * 0.2, Ht * 0.5], [cx + W * 0.23, Ht + 10]]); g.clip()
  for (let y = Ht * 0.12; y < Ht; y += Math.max(3, Ht * 0.008)) { g.fillStyle = `rgba(120,200,255,${rnd(0.02, 0.05)})`; g.fillRect(0, y, W, 1) }
  for (let i = 0; i < 140; i++) { g.fillStyle = Math.random() < 0.8 ? 'rgba(170,225,255,0.25)' : 'rgba(255,210,150,0.4)'; g.fillRect(cx + rnd(-W * 0.18, W * 0.2), rnd(Ht * 0.15, Ht), 1.5, 1.5) }
  g.fillStyle = 'rgba(120,220,255,0.35)'; g.fillRect(cx + W * 0.17, Ht * 0.12, 1.5, Ht)
  g.restore()
  // anneau lumineux de la couronne
  g.strokeStyle = 'rgba(140,230,255,0.85)'; g.lineWidth = 2
  g.beginPath(); g.moveTo(cx - W * 0.1, Ht * 0.14); g.lineTo(cx + W * 0.18, Ht * 0.16); g.stroke()
  return { T, W, cx }
}
// Armure : pré-rendue (rouge et or), les lueurs s'ajoutent à chaque image
function armorSprite(S) {
  const W = S * 0.7, H = S * 1.05
  const A = mk(W, H)
  const g = A.g, k = S / 100, cx = W / 2, by = H - S * 0.02
  const P = (x, y) => [cx + x * k, by + y * k]
  const red = g.createLinearGradient(cx - 18 * k, 0, cx + 18 * k, 0)
  red.addColorStop(0, '#120203'); red.addColorStop(0.45, '#3e0808'); red.addColorStop(0.8, '#7a1410'); red.addColorStop(1, '#c84020')
  const gold = g.createLinearGradient(cx - 18 * k, 0, cx + 18 * k, 0)
  gold.addColorStop(0, '#221806'); gold.addColorStop(0.5, '#5a4416'); gold.addColorStop(0.85, '#a8843a'); gold.addColorStop(1, '#e8c470')
  // jambes : cuisses massives, genouillères or, bottes évasées (propulseurs)
  g.fillStyle = red
  for (const sd of [-1, 1]) {
    smooth(g, [P(sd * 2, -50), P(sd * 12, -50), P(sd * 11.5, -36), P(sd * 10, -27), P(sd * 4.5, -27), P(sd * 3, -38)]); g.fill()
    smooth(g, [P(sd * 4.5, -27), P(sd * 10, -27), P(sd * 10.5, -14), P(sd * 12.5, -2), P(sd * 3.5, -2), P(sd * 4.5, -14)]); g.fill()
  }
  g.fillStyle = gold
  for (const sd of [-1, 1]) {
    smooth(g, [P(sd * 4.2, -31), P(sd * 10.2, -31), P(sd * 10, -25), P(sd * 4.5, -25)]); g.fill()
    poly(g, [P(sd * 3.5, -2), P(sd * 12.5, -2), P(sd * 12, 0), P(sd * 3.8, 0)]); g.fill()
  }
  // bras écartés, paumes vers le sol, avant-bras en gantelets
  g.fillStyle = red
  for (const sd of [-1, 1]) {
    smooth(g, [P(sd * 13, -80), P(sd * 21, -79), P(sd * 24, -66), P(sd * 22, -60), P(sd * 16, -63), P(sd * 14, -72)]); g.fill()
    smooth(g, [P(sd * 17, -63), P(sd * 24, -63), P(sd * 30, -48), P(sd * 28, -43), P(sd * 23, -45)]); g.fill()
    g.fillStyle = gold
    smooth(g, [P(sd * 25, -55), P(sd * 29, -50), P(sd * 27, -46), P(sd * 23.5, -50)]); g.fill()
    g.fillStyle = red
    // épaulière
    g.beginPath(); g.ellipse(...P(sd * 16.5, -78), 7 * k, 5 * k, sd * 0.4, 0, TAU); g.fill()
  }
  // torse (pectoraux, taille fine)
  g.fillStyle = red
  smooth(g, [P(-16, -82), P(0, -84), P(16, -82), P(17, -70), P(12, -58), P(10, -48), P(-10, -48), P(-12, -58), P(-17, -70)]); g.fill()
  g.fillStyle = gold
  poly(g, [P(-8.5, -59), P(8.5, -59), P(7, -49), P(-7, -49)]); g.fill()
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 0.6 * k
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(...P(-7, -56 + i * 3)); g.lineTo(...P(7, -56 + i * 3)); g.stroke() }
  // lignes de plaques
  g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 0.7 * k
  g.beginPath(); g.moveTo(...P(-14, -66)); g.quadraticCurveTo(...P(0, -62), ...P(14, -66)); g.stroke()
  g.beginPath(); g.moveTo(...P(0, -84)); g.lineTo(...P(0, -76)); g.stroke()
  g.strokeStyle = 'rgba(255,210,170,0.35)'
  g.beginPath(); g.moveTo(...P(16, -81)); g.lineTo(...P(17, -70)); g.lineTo(...P(12, -58)); g.stroke()
  // casque : visage or, yeux en fente
  g.fillStyle = red
  smooth(g, [P(-7, -98), P(0, -101), P(7, -98), P(8, -90), P(6, -83), P(-6, -83), P(-8, -90)]); g.fill()
  g.fillStyle = gold
  poly(g, [P(-5, -95), P(5, -95), P(5.5, -88), P(3, -84), P(-3, -84), P(-5.5, -88)]); g.fill()
  g.fillStyle = '#eaffff'
  poly(g, [P(-4.5, -92), P(-1, -91.5), P(-1.2, -90.5), P(-4.2, -91)]); g.fill()
  poly(g, [P(4.5, -92), P(1, -91.5), P(1.2, -90.5), P(4.2, -91)]); g.fill()
  // liseré bleuté de la ville
  g.globalCompositeOperation = 'source-atop'
  const rim = g.createLinearGradient(0, 0, W, 0)
  rim.addColorStop(0, 'rgba(80,180,255,0.25)'); rim.addColorStop(0.3, 'rgba(0,0,0,0)'); rim.addColorStop(0.8, 'rgba(0,0,0,0)'); rim.addColorStop(1, 'rgba(255,170,120,0.2)')
  g.fillStyle = rim; g.fillRect(0, 0, W, H)
  g.globalCompositeOperation = 'source-over'
  return { A, W, H, k, cx, by }
}

function starkSetup(ctx, w, h) {
  const L = w > h
  const k = h / 900
  const cityH = h * (L ? 0.32 : 0.26)
  const city = cityLayer(w, cityH, k)
  const tower = starkTowerSprite(h * (L ? 0.78 : 0.6))
  const tX = w * (L ? 0.84 : 0.8) - tower.cx, tY = h - tower.T.h
  const S = h * (L ? 0.17 : 0.11)
  const arm = armorSprite(S)
  const ix = w * (L ? 0.6 : 0.5), iy = h * (L ? 0.36 : 0.42)
  const cyan = glow('120,220,255'), white = glow('230,250,255'), fire = glow('255,170,90'), redG = glow('255,60,60')
  const nodes = Array.from({ length: 42 }, () => ({ x: rnd(w * 0.3, w), y: rnd(h * 0.05, h * 0.7), vx: rnd(-0.2, 0.2), vy: rnd(-0.15, 0.15) }))
  const lights = Array.from({ length: 50 }, () => ({ x: rnd(w), y: h - rnd(cityH * 0.9), p: rnd(TAU) }))
  const grain = grainLayer(0.06)
  let t = 0, drone = null, nextDrone = 120, beam = 0, sparks = [], streak = null, nextStreak = 260
  const hud = mk(Math.min(w, h) * 0.5, Math.min(w, h) * 0.5)
  {
    const g = hud.g, R = hud.w / 2
    g.translate(R, R)
    g.strokeStyle = 'rgba(120,220,255,0.5)'
    for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, r0 = R * (i % 6 ? 0.9 : 0.85); g.lineWidth = 1; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * R * 0.94, Math.sin(a) * R * 0.94); g.stroke() }
    g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R * 0.78, -0.4, 1.2); g.stroke()
    g.beginPath(); g.arc(0, 0, R * 0.78, 2.2, 3.6); g.stroke()
    g.lineWidth = 1; g.setLineDash([3, 6]); g.beginPath(); g.arc(0, 0, R * 0.68, 0, TAU); g.stroke(); g.setLineDash([])
  }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // plexus de données dans le ciel (J.A.R.V.I.S.)
      ctx.lineWidth = 1
      for (const n of nodes) { n.x += n.vx; n.y += n.vy; if (n.x < w * 0.25 || n.x > w) n.vx *= -1; if (n.y < 0 || n.y > h * 0.72) n.vy *= -1 }
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
        if (d < 130 * k + 40) { ctx.strokeStyle = `rgba(90,200,255,${0.14 * (1 - d / (130 * k + 40))})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke() }
      }
      ctx.globalCompositeOperation = 'lighter'
      for (const n of nodes) { ctx.globalAlpha = 0.35; dot(ctx, cyan, n.x, n.y, 3) }
      // projecteurs de la tour qui balaient le ciel
      for (let i = 0; i < 2; i++) {
        const a = -Math.PI / 2 + Math.sin(t * 0.008 + i * 2.4) * 0.6
        const ox = tX + tower.cx, oy = tY + tower.T.h * 0.1, len = h * 0.9
        const gr = ctx.createLinearGradient(ox, oy, ox + Math.cos(a) * len, oy + Math.sin(a) * len)
        gr.addColorStop(0, 'rgba(150,220,255,0.12)'); gr.addColorStop(1, 'rgba(150,220,255,0)')
        ctx.globalAlpha = 1; ctx.fillStyle = gr
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(a - 0.05) * len, oy + Math.sin(a - 0.05) * len); ctx.lineTo(ox + Math.cos(a + 0.05) * len, oy + Math.sin(a + 0.05) * len); ctx.fill()
      }
      // traînée de l'Iron Legion au loin
      if (!streak && --nextStreak <= 0) streak = { x: -30, y: h * rnd(0.1, 0.3), v: rnd(6, 9) * (w / 1200), l: 0 }
      if (streak) {
        streak.x += streak.v; streak.y -= streak.v * 0.08
        const gr = ctx.createLinearGradient(streak.x - 140 * k, 0, streak.x, 0)
        gr.addColorStop(0, 'rgba(255,190,120,0)'); gr.addColorStop(1, 'rgba(255,200,140,0.5)')
        ctx.strokeStyle = gr; ctx.lineWidth = 1.6
        ctx.beginPath(); ctx.moveTo(streak.x - 140 * k, streak.y + 11 * k); ctx.lineTo(streak.x, streak.y); ctx.stroke()
        ctx.globalAlpha = 0.9; dot(ctx, white, streak.x, streak.y, 5)
        if (streak.x > w + 50) { streak = null; nextStreak = rnd(300, 600) }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // la ville et la tour
      ctx.drawImage(tower.T.c, tX, tY, tower.T.w, tower.T.h)
      put(ctx, city, 0, h - cityH)
      ctx.globalCompositeOperation = 'lighter'
      for (const l of lights) { ctx.globalAlpha = 0.2 + 0.2 * Math.sin(t * 0.04 + l.p); dot(ctx, Math.sin(l.p * 7) > 0 ? cyan : fire, l.x, l.y, 4) }
      ctx.globalAlpha = 0.18 + 0.08 * Math.sin(t * 0.03)
      dot(ctx, cyan, tX + tower.cx + tower.W * 0.04, tY + tower.T.h * 0.15, tower.W * 0.4)
      if (t % 50 < 6) { ctx.globalAlpha = 0.9; dot(ctx, redG, tX + tower.cx + tower.W * 0.08, tY + tower.T.h * 0.03, 5) }
      // réticule de visée en bas à droite
      ctx.globalAlpha = 0.18
      ctx.save(); ctx.translate(w - hud.w * 0.32, h - hud.h * 0.3); ctx.rotate(t * 0.004)
      ctx.drawImage(hud.c, -hud.w / 2, -hud.h / 2, hud.w, hud.h); ctx.rotate(-t * 0.011)
      ctx.drawImage(hud.c, -hud.w * 0.32, -hud.h * 0.32, hud.w * 0.64, hud.h * 0.64)
      ctx.restore()
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // l'armure en vol stationnaire
      const bx = ix + Math.sin(t * 0.017) * 8 * k, by = iy + Math.sin(t * 0.031) * 6 * k
      const ax = bx - arm.cx, ay = by - arm.by
      ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(t * 0.013) * 0.05 - 0.05); ctx.translate(-bx, -by)
      ctx.globalCompositeOperation = 'lighter'
      // propulseurs des bottes
      for (const fx of [-7, 9]) {
        const x = ax + arm.cx + fx * arm.k, y = ay + arm.by
        for (let i = 0; i < 5; i++) { ctx.globalAlpha = (0.55 - i * 0.1) * rnd(0.8, 1); dot(ctx, i < 2 ? white : cyan, x, y + i * 5 * arm.k, (5 - i * 0.6) * arm.k) }
        ctx.globalAlpha = 0.35 * rnd(0.8, 1); ctx.drawImage(cyan, x - 3 * arm.k, y - 2 * arm.k, 6 * arm.k, 46 * arm.k * rnd(0.9, 1.1))
      }
      // gants
      for (const fx of [-26, 26]) { ctx.globalAlpha = 0.6 + 0.2 * Math.sin(t * 0.2); dot(ctx, cyan, ax + arm.cx + fx * arm.k, ay + arm.by - 44 * arm.k, 6 * arm.k) }
      ctx.globalAlpha = 0.12; dot(ctx, cyan, bx, by + 30 * k, S * 0.8)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.drawImage(arm.A.c, ax, ay, arm.W, arm.H)
      ctx.globalCompositeOperation = 'lighter'
      // réacteur ARK et yeux
      ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 0.1)
      dot(ctx, white, ax + arm.cx, ay + arm.by - 70 * arm.k, 3.2 * arm.k)
      ctx.globalAlpha = 0.5; dot(ctx, cyan, ax + arm.cx, ay + arm.by - 70 * arm.k, 9 * arm.k)
      ctx.globalAlpha = 0.6; dot(ctx, white, ax + arm.cx - 2.6 * arm.k, ay + arm.by - 91.3 * arm.k, 2 * arm.k); dot(ctx, white, ax + arm.cx + 2.6 * arm.k, ay + arm.by - 91.3 * arm.k, 2 * arm.k)
      ctx.restore()
      // une sentinelle d'Ultron approche, tir de répulseur
      if (!drone && --nextDrone <= 0) drone = { x: Math.random() < 0.5 ? -30 : w + 30, y: h * rnd(0.12, 0.3), l: 0 }
      if (drone) {
        drone.l++
        const tx = drone.x < ix ? w * 0.3 : w * 0.88
        drone.x += (tx - drone.x) * 0.02
        const dx = drone.x, dy = drone.y + Math.sin(t * 0.08) * 4, s = 7 * k
        if (drone.l < 90) {
          ctx.globalCompositeOperation = 'source-over'
          ctx.fillStyle = '#5a6670'
          ctx.beginPath(); ctx.ellipse(dx, dy, s * 0.7, s * 1.2, 0, 0, TAU); ctx.fill()
          ctx.fillRect(dx - s * 1.2, dy - s * 0.3, s * 2.4, s * 0.4)
          ctx.globalCompositeOperation = 'lighter'
          ctx.globalAlpha = 0.9; dot(ctx, redG, dx, dy - s * 0.5, s * 0.6)
          dot(ctx, cyan, dx, dy + s * 1.3, s * 0.5)
        }
        if (drone.l === 80) beam = 9
        if (beam > 0) {
          beam--
          const hx = ax + arm.cx + (dx < bx ? -26 : 26) * arm.k, hy = ay + arm.by - 44 * arm.k
          for (const [lw, al] of [[8 * k, 0.15], [3 * k, 0.4], [1.2, 0.9]]) {
            ctx.globalAlpha = al * (beam / 9); ctx.strokeStyle = 'rgb(190,240,255)'; ctx.lineWidth = lw
            ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(dx, dy); ctx.stroke()
          }
          ctx.globalAlpha = beam / 9; dot(ctx, white, hx, hy, 12 * k)
          if (beam === 8) for (let i = 0; i < 34; i++) { const a = rnd(TAU), v = rnd(0.5, 4); sparks.push({ x: dx, y: dy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rnd(20, 50) }) }
        }
        if (drone.l > 160) { drone = null; nextDrone = rnd(380, 700) }
      }
      sparks = sparks.filter((p) => p.l-- > 0)
      for (const p of sparks) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; ctx.globalAlpha = Math.min(1, p.l / 20); dot(ctx, fire, p.x, p.y, 3) }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Skyfall : le manoir des Highlands en flammes, la DB5, l'hélicoptère ═════════════
function lodgeSprite(W) {
  const H = W * 0.5
  const S = mk(W, H)
  const g = S.g
  g.fillStyle = '#060504'
  const P = (x, y) => [x * W, y * H]
  // corps principal, pignons pointus, cheminées, aile basse
  poly(g, [P(0.12, 1), P(0.12, 0.5), P(0.2, 0.32), P(0.28, 0.5), P(0.34, 0.5), P(0.34, 0.38), P(0.44, 0.2), P(0.54, 0.38), P(0.54, 0.45), P(0.66, 0.45), P(0.74, 0.28), P(0.82, 0.45), P(0.82, 0.6), P(0.97, 0.6), P(0.97, 1)])
  g.fill()
  for (const [x, y, ww, hh] of [[0.2, 0.2, 0.03, 0.18], [0.42, 0.06, 0.035, 0.2], [0.62, 0.3, 0.03, 0.16], [0.88, 0.48, 0.025, 0.14]]) g.fillRect(x * W, y * H, ww * W, hh * H)
  // fenêtres (éclairées par l'incendie)
  const win = []
  for (const [x0, x1, y] of [[0.15, 0.3, 0.62], [0.36, 0.52, 0.5], [0.36, 0.52, 0.72], [0.56, 0.8, 0.58], [0.56, 0.8, 0.78], [0.84, 0.95, 0.72]]) {
    for (let x = x0; x < x1; x += 0.05) win.push([x * W, y * H, W * 0.014, H * 0.07])
  }
  return { S, W, H, win }
}
function db5(g, x, y, L) {
  const k = L / 100
  g.beginPath()
  g.moveTo(x, y - 8 * k); g.lineTo(x + 1 * k, y - 15 * k); g.quadraticCurveTo(x + 4 * k, y - 19 * k, x + 12 * k, y - 19.5 * k)
  g.lineTo(x + 38 * k, y - 21 * k); g.quadraticCurveTo(x + 45 * k, y - 30 * k, x + 54 * k, y - 32.5 * k)
  g.lineTo(x + 68 * k, y - 32.5 * k); g.quadraticCurveTo(x + 80 * k, y - 28 * k, x + 90 * k, y - 22 * k)
  g.lineTo(x + 98 * k, y - 21 * k); g.lineTo(x + 100 * k, y - 13 * k); g.lineTo(x + 99 * k, y - 7 * k); g.lineTo(x + 89 * k, y - 7 * k)
  g.arc(x + 80 * k, y - 7 * k, 9 * k, 0, Math.PI, true)
  g.lineTo(x + 29 * k, y - 7 * k)
  g.arc(x + 20 * k, y - 7 * k, 9 * k, 0, Math.PI, true)
  g.lineTo(x, y - 7 * k); g.closePath()
}

function bondSetup(ctx, w, h) {
  const L = w > h
  const k = h / 900
  // ── collines des Highlands, trois plans dans la brume
  const hills = mk(w, h)
  const lw = Math.min(w * (L ? 0.42 : 0.66), h * 0.62)
  const lx = w * (L ? 0.7 : 0.6) - lw / 2, ridge = h * (L ? 0.58 : 0.6)
  const lodge = lodgeSprite(lw)
  const ly = ridge - lodge.H + 4
  const chapel = [w * (L ? 0.3 : 0.12), h * (L ? 0.52 : 0.55)]
  {
    const g = hills.g
    for (const [base, amp, col, ph] of [[ridge / h - 0.06, 0.05, '#191712', 1], [ridge / h, 0.025, '#0c0b09', 3]]) {
      g.beginPath(); g.moveTo(0, h)
      for (let x = 0; x <= w; x += 6) g.lineTo(x, h * base - Math.sin((x / w) * 3.2 + ph) * h * amp - Math.sin((x / w) * 11 + ph) * h * amp * 0.15)
      g.lineTo(w, h); g.closePath(); g.fillStyle = col; g.fill()
    }
    // petite chapelle sur la crête lointaine
    const [cx, cy] = chapel, s = h * 0.035
    g.fillStyle = '#0f0e0b'
    poly(g, [[cx - s, cy], [cx - s, cy - s * 0.7], [cx, cy - s * 1.2], [cx + s, cy - s * 0.7], [cx + s, cy]]); g.fill()
    g.fillRect(cx - s * 0.2, cy - s * 1.7, s * 0.4, s * 0.6)
    // bruyère au premier plan
    const fy = h * (L ? 0.8 : 0.82)
    g.beginPath(); g.moveTo(0, h)
    for (let x = 0; x <= w; x += 6) g.lineTo(x, fy - Math.sin((x / w) * 2.4) * h * 0.03 - rnd(0, 3))
    g.lineTo(w, h); g.closePath(); g.fillStyle = '#040403'; g.fill()
    g.strokeStyle = 'rgba(40,30,18,0.9)'; g.lineWidth = 1
    for (let i = 0; i < w * 0.8; i++) { const x = rnd(w), y = fy + rnd(-h * 0.02, h * 0.12); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-3, 3), y - rnd(3, 10) * k); g.stroke() }
  }
  // ── premier plan : la DB5 et Bond
  const fgL = mk(w, h)
  const carL = Math.min(w * (L ? 0.24 : 0.46), h * 0.34)
  const carX = L ? w * 0.4 : w * 0.06, carY = h * (L ? 0.86 : 0.88)
  const bx = L ? w * 0.92 : w * 0.84, byy = h * (L ? 0.97 : 0.92), bh = h * (L ? 0.36 : 0.2)
  {
    const g = fgL.g
    g.fillStyle = '#050403'
    db5(g, carX, carY, carL); g.fill()
    // liseré doré de l'incendie sur le toit et le capot
    g.save(); db5(g, carX, carY, carL); g.clip()
    g.strokeStyle = 'rgba(255,190,90,0.55)'; g.lineWidth = 2
    db5(g, carX + 1.5, carY + 1.5, carL); g.stroke()
    g.fillStyle = 'rgba(200,170,120,0.08)'
    poly(g, [[carX + carL * 0.42, carY - carL * 0.215], [carX + carL * 0.53, carY - carL * 0.3], [carX + carL * 0.68, carY - carL * 0.3], [carX + carL * 0.78, carY - carL * 0.24], [carX + carL * 0.78, carY - carL * 0.21]]); g.fill()
    g.restore()
    for (const wx of [20, 80]) { g.fillStyle = '#020202'; g.beginPath(); g.arc(carX + wx * carL / 100, carY - 7 * carL / 100, 7.5 * carL / 100, 0, TAU); g.fill(); g.strokeStyle = 'rgba(220,190,120,0.35)'; g.lineWidth = 1; g.beginPath(); g.arc(carX + wx * carL / 100, carY - 7 * carL / 100, 4.5 * carL / 100, 0, TAU); g.stroke() }
    // Bond, costume, arme le long du corps, de dos au feu
    const q = bh / 100
    g.fillStyle = '#030302'
    poly(g, tf([[-6, -84], [6, -84], [13, -80], [15, -60], [13, -48], [11, -46], [10, -30], [8, 0], [3, 0], [1, -38], [-1, -38], [-3, 0], [-8, 0], [-10, -30], [-11, -46], [-13, -48], [-15, -60], [-13, -80]], bx, byy, q)); g.fill()
    g.beginPath(); g.arc(bx, byy - 92 * q, 7 * q, 0, TAU); g.fill()
    g.fillRect(bx - 2.5 * q, byy - 86 * q, 5 * q, 4 * q)
    g.strokeStyle = '#030302'; limb(g, [[bx + 13 * q, byy - 78 * q], [bx + 16 * q, byy - 62 * q], [bx + 16 * q, byy - 46 * q]], 5 * q)
    g.fillRect(bx + 14 * q, byy - 46 * q, 3 * q, 10 * q) // le Walther
    g.strokeStyle = 'rgba(255,170,70,0.6)'; g.lineWidth = 1.4
    g.beginPath(); g.moveTo(bx - 13 * q, byy - 80 * q); g.lineTo(bx - 15 * q, byy - 60 * q); g.lineTo(bx - 13 * q, byy - 48 * q); g.stroke()
    g.beginPath(); g.arc(bx, byy - 92 * q, 7 * q, Math.PI * 0.7, Math.PI * 1.3); g.stroke()
  }
  const fireG = glow('255,140,40'), hot = glow('255,220,140'), gold = glow('255,200,110'), smoke = glow('22,18,14'), mist = glow('120,110,95'), beamG = glow('255,250,230')
  const flames = Array.from({ length: 34 }, () => ({ x: lx + lw * rnd(0.14, 0.92), p: rnd(TAU), s: rnd(0.6, 1.3) }))
  const roofY = (x) => { // hauteur approximative du toit
    const u = (x - lx) / lw
    const pk = [[0.12, 0.5], [0.2, 0.32], [0.28, 0.5], [0.34, 0.38], [0.44, 0.2], [0.54, 0.38], [0.66, 0.45], [0.74, 0.28], [0.82, 0.45], [0.97, 0.6]]
    for (let i = 0; i < pk.length - 1; i++) if (u >= pk[i][0] && u <= pk[i + 1][0]) { const q = (u - pk[i][0]) / (pk[i + 1][0] - pk[i][0]); return ly + (pk[i][1] + (pk[i + 1][1] - pk[i][1]) * q) * lodge.H }
    return ly + lodge.H * 0.5
  }
  const embers = Array.from({ length: 110 }, () => ({ x: lx + lw * rnd(0.1, 0.95), y: ly + rnd(lodge.H), vx: rnd(-0.6, 0.1), vy: -rnd(0.4, 1.4), p: rnd(TAU) }))
  const smokes = Array.from({ length: 16 }, (_, i) => ({ x: lx + lw * rnd(0.2, 0.8), y: ly - (i / 16) * h * 0.6, r: rnd(40, 90) * k }))
  const mists = Array.from({ length: 10 }, () => ({ x: rnd(w), y: h * rnd(0.6, 0.8), r: rnd(120, 260) * k, v: rnd(0.1, 0.3) }))
  const grain = grainLayer(0.07, true)
  let t = 0, heli = null, nextHeli = 200, torch = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      const flick = 0.85 + 0.15 * Math.sin(t * 0.3) * Math.sin(t * 0.17)
      // halo de l'incendie dans le ciel
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.45 * flick
      dot(ctx, fireG, lx + lw * 0.5, ly + lodge.H * 0.3, lw * 0.9)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // fumée qui monte et part vers la gauche
      for (const s of smokes) {
        s.y -= 0.5; s.x -= 0.35; s.r += 0.12
        if (s.y < -s.r) { s.y = ly; s.x = lx + lw * rnd(0.2, 0.8); s.r = rnd(40, 90) * k }
        ctx.globalAlpha = 0.55 * clamp01((ly - s.y) / (h * 0.1)); dot(ctx, smoke, s.x, s.y, s.r)
      }
      ctx.globalAlpha = 1
      put(ctx, hills)
      ctx.drawImage(lodge.S.c, lx, ly, lodge.W, lodge.H)
      // fenêtres incandescentes
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < lodge.win.length; i++) {
        const [x, y, ww, hh] = lodge.win[i]
        ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 0.21 + i * 1.7) * Math.sin(t * 0.13 + i)
        ctx.fillStyle = i % 3 ? 'rgb(255,150,50)' : 'rgb(255,200,110)'
        ctx.fillRect(lx + x, ly + y, ww, hh)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#060504'
      for (const [x, y, ww, hh] of lodge.win) { ctx.fillRect(lx + x, ly + y + hh * 0.45, ww, Math.max(1, hh * 0.1)); ctx.fillRect(lx + x + ww * 0.45, ly + y, Math.max(1, ww * 0.12), hh) }
      ctx.globalCompositeOperation = 'lighter'
      // flammes qui lèchent la toiture
      for (const f of flames) {
        const ry = roofY(f.x), fl = 0.6 + 0.4 * Math.sin(t * 0.25 * f.s + f.p)
        const r = lw * 0.05 * f.s * fl
        ctx.globalAlpha = 0.5; ctx.drawImage(fireG, f.x - r, ry - r * 2.6, r * 2, r * 3.4)
        ctx.globalAlpha = 0.35; ctx.drawImage(hot, f.x - r * 0.5, ry - r * 1.3, r, r * 1.8)
      }
      ctx.globalAlpha = 0.3 * flick; dot(ctx, hot, lx + lw * 0.5, ridge, lw * 0.4)
      // braises
      for (const e of embers) {
        e.x += e.vx + Math.sin(t * 0.05 + e.p) * 0.3; e.y += e.vy
        if (e.y < ly - h * 0.4) { e.x = lx + lw * rnd(0.1, 0.95); e.y = ly + rnd(lodge.H * 0.5) }
        ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 0.2 + e.p); dot(ctx, gold, e.x, e.y, 2.4)
      }
      // la lampe torche qui traverse la lande vers la chapelle
      torch = (torch + 0.0007) % 1
      const tx = lx + lw * 0.1 + (chapel[0] - lx - lw * 0.1) * torch, ty = ridge + h * 0.01 + (chapel[1] - ridge) * torch + Math.sin(torch * 40) * 1.5
      ctx.globalAlpha = 0.7 * clamp01(Math.sin(torch * Math.PI) * 4); dot(ctx, beamG, tx, ty, 4); ctx.globalAlpha *= 0.3; dot(ctx, beamG, tx - 8, ty, 16)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // l'hélicoptère, projecteur braqué sur la lande, rafales
      if (!heli && --nextHeli <= 0) heli = { x: -80, y: h * rnd(0.14, 0.24), l: 0 }
      if (heli) {
        const hh = heli
        hh.l++; hh.x += (w / 900) * 1.6
        const x = hh.x, y = hh.y + Math.sin(hh.l * 0.03) * 6, s = 16 * k
        const tgx = lx + lw * (0.3 + 0.4 * Math.sin(hh.l * 0.01)), tgy = ridge
        const gr = ctx.createLinearGradient(x, y, tgx, tgy)
        gr.addColorStop(0, 'rgba(255,250,230,0.2)'); gr.addColorStop(1, 'rgba(255,250,230,0.03)')
        ctx.fillStyle = gr
        ctx.beginPath(); ctx.moveTo(x, y + s * 0.4); ctx.lineTo(tgx - lw * 0.12, tgy); ctx.lineTo(tgx + lw * 0.12, tgy); ctx.fill()
        ctx.fillStyle = '#0a0908'
        ctx.beginPath(); ctx.ellipse(x, y, s * 1.2, s * 0.55, 0, 0, TAU); ctx.fill()
        ctx.fillRect(x - s * 3, y - s * 0.15, s * 2, s * 0.25)
        ctx.fillRect(x - s * 3.1, y - s * 0.6, s * 0.2, s * 0.8)
        ctx.fillRect(x - s * 0.8, y + s * 0.6, s * 1.6, s * 0.1)
        ctx.strokeStyle = 'rgba(40,36,30,0.8)'; ctx.lineWidth = 1.2
        const ro = Math.sin(hh.l * 1.7) * s * 2.6
        ctx.beginPath(); ctx.moveTo(x - ro, y - s * 0.7); ctx.lineTo(x + ro, y - s * 0.7); ctx.stroke()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.8; dot(ctx, beamG, x + s * 0.6, y + s * 0.4, 6)
        if (hh.l % 40 < 3) { ctx.globalAlpha = 0.9; dot(ctx, fireG, x - s * 3, y - s * 0.5, 5) }
        // rafales de mitrailleuse vers le manoir
        if (hh.l % 90 < 24 && hh.l % 4 < 2) {
          ctx.globalAlpha = 0.8; dot(ctx, hot, x + s * 0.9, y + s * 0.3, 7)
          ctx.strokeStyle = 'rgba(255,200,110,0.7)'; ctx.lineWidth = 1
          const ex = tgx + rnd(-lw * 0.15, lw * 0.15), ey = tgy - rnd(0, lodge.H * 0.6)
          const q = rnd(0.3, 0.8)
          ctx.beginPath(); ctx.moveTo(x + (ex - x) * q, y + (ey - y) * q); ctx.lineTo(x + (ex - x) * (q + 0.12), y + (ey - y) * (q + 0.12)); ctx.stroke()
        }
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        if (x > w + 120) { heli = null; nextHeli = rnd(500, 900) }
      }
      // brume basse
      for (const m of mists) { m.x += m.v; if (m.x - m.r > w) m.x = -m.r; ctx.globalAlpha = 0.07; dot(ctx, mist, m.x, m.y, m.r) }
      ctx.globalAlpha = 1
      put(ctx, fgL)
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Silent Hill : la rue noyée dans le brouillard, la cendre, l'Autre Monde ═════════════
function silentSetup(ctx, w, h) {
  const L = w > h
  const vx = w * (L ? 0.6 : 0.56), vy = h * (L ? 0.5 : 0.48), f = h * (L ? 0.85 : 0.62), cam = 1.7
  const P = (X, Y, Z) => [vx + (X * f) / Z, vy + ((cam - Y) * f) / Z]
  const fogc = [124, 122, 116], dark = [22, 21, 19]
  const col = (Z, add = 0) => { const q = 1 - Math.exp(-Z / 16) + add; const m = (a, b) => Math.round(a + (b - a) * clamp01(q)); return `rgb(${m(dark[0], fogc[0])},${m(dark[1], fogc[1])},${m(dark[2], fogc[2])})` }
  // ── la rue en perspective, pré-rendue de loin vers près
  const street = mk(w, h)
  {
    const g = street.g
    // chaussée
    const rg = g.createLinearGradient(0, vy, 0, h)
    rg.addColorStop(0, 'rgb(118,116,110)'); rg.addColorStop(0.25, 'rgb(70,68,64)'); rg.addColorStop(1, 'rgb(20,19,18)')
    g.fillStyle = rg
    g.fillRect(0, vy, w, h - vy)
    // ligne centrale effacée
    for (let Z = 3; Z < 70; Z += 4) {
      const [x0, y0] = P(-0.08, 0, Z), [x1, y1] = P(0.08, 0, Z + 2)
      g.fillStyle = `rgba(200,190,150,${0.25 * Math.exp(-Z / 20)})`
      g.fillRect(x0, y1, x1 - x0, y0 - y1)
    }
    // fissures dans l'asphalte
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1
    for (let i = 0; i < 30; i++) {
      let x = rnd(w), y = rnd(vy + (h - vy) * 0.4, h)
      g.beginPath(); g.moveTo(x, y)
      for (let j = 0; j < 6; j++) { x += rnd(-20, 20); y += rnd(-6, 6); g.lineTo(x, y) }
      g.stroke()
    }
    const items = []
    for (const s of [-1, 1]) {
      let Z = 2
      while (Z < 90) {
        const len = rnd(4, 10), Hb = rnd(4, 11)
        if (Math.random() < 0.85) items.push({ type: 'b', s, z0: Z, z1: Z + len, Hb, X: s * rnd(6.2, 7) })
        Z += len + (Math.random() < 0.3 ? rnd(1.5, 3) : 0.1)
      }
      for (let Zp = 3; Zp < 90; Zp += 9) items.push({ type: 'p', s, z0: Zp, X: s * 5.3 })
      // trottoir
      const [a0, b0] = P(s * 4, 0, 1.2), [a1, b1] = P(s * 6.5, 0, 1.2), [a2, b2] = P(s * 6.5, 0, 90), [a3, b3] = P(s * 4, 0, 90)
      poly(g, [[a0, b0], [a1, b1], [a2, b2], [a3, b3]])
      const sg = g.createLinearGradient(0, vy, 0, h); sg.addColorStop(0, 'rgb(120,118,112)'); sg.addColorStop(0.3, 'rgb(80,78,74)'); sg.addColorStop(1, 'rgb(36,35,33)')
      g.fillStyle = sg; g.fill()
    }
    items.sort((a, b) => b.z0 - a.z0)
    const poles = { '-1': [], 1: [] }
    for (const it of items) {
      if (it.type === 'b') {
        const { X, z0, z1, Hb, s } = it
        const q = [P(X, 0, z0), P(X, 0, z1), P(X, Hb, z1), P(X, Hb, z0)]
        poly(g, q); g.fillStyle = col(z0); g.fill()
        // fenêtres sombres
        const nw = Math.max(1, Math.round((z1 - z0) / 1.6)), nf = Math.max(1, Math.round(Hb / 3))
        for (let i = 0; i < nw; i++) for (let j = 0; j < nf; j++) {
          const za = z0 + (z1 - z0) * ((i + 0.25) / nw), zb = z0 + (z1 - z0) * ((i + 0.7) / nw), ya = 1.2 + j * 3, yb = ya + 1.6
          if (yb > Hb - 0.4) continue
          poly(g, [P(X, ya, za), P(X, ya, zb), P(X, yb, zb), P(X, yb, za)])
          g.fillStyle = col(za, -0.12); g.fill()
        }
        // corniche
        poly(g, [P(X, Hb, z0), P(X, Hb, z1), P(X - s * 0.4, Hb + 0.3, z1), P(X - s * 0.4, Hb + 0.3, z0)]); g.fillStyle = col(z0, -0.05); g.fill()
        // enseigne vierge en drapeau
        if (Math.random() < 0.35) { const zs = z0 + 0.5; poly(g, [P(X, Hb * 0.55, zs), P(X - s * 1.4, Hb * 0.55, zs), P(X - s * 1.4, Hb * 0.55 + 1.3, zs), P(X, Hb * 0.55 + 1.3, zs)]); g.fillStyle = col(zs, -0.08); g.fill() }
      } else {
        const { X, z0, s } = it
        const [x0, y0] = P(X, 0, z0), [, y1] = P(X, 8.5, z0)
        g.fillStyle = col(z0, -0.1)
        const pw = Math.max(1, (0.22 * f) / z0)
        g.fillRect(x0 - pw / 2, y1, pw, y0 - y1)
        const [c0x, c0y] = P(X - 0.9, 8, z0), [c1x] = P(X + 0.9, 8, z0)
        g.fillRect(c0x, c0y, c1x - c0x, Math.max(1, pw * 0.5))
        poles[s].push([P(X - 0.8, 8, z0), P(X + 0.8, 8, z0), z0])
      }
    }
    // câbles électriques affaissés
    g.lineWidth = 1
    for (const s of [-1, 1]) {
      const pl = poles[s].sort((a, b) => a[2] - b[2])
      for (let i = 0; i < pl.length - 1; i++) for (const e of [0, 1]) {
        const [ax, ay] = pl[i][e], [bx, by] = pl[i + 1][e]
        g.strokeStyle = col(pl[i][2], -0.1)
        g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + (by - ay) * 0.1 + 14 * (6 / pl[i][2]), bx, by); g.stroke()
      }
    }
    // mur de brouillard à l'horizon
    const fg = g.createLinearGradient(0, vy - h * 0.25, 0, vy + h * 0.08)
    fg.addColorStop(0, 'rgba(124,122,116,0)'); fg.addColorStop(0.7, 'rgba(130,128,122,0.75)'); fg.addColorStop(1, 'rgba(124,122,116,0)')
    g.fillStyle = fg; g.fillRect(0, vy - h * 0.25, w, h * 0.33)
  }
  // ── Pyramid Head au milieu de la rue, son grand couteau traîné derrière lui
  const pZ = 14, pX = 1.4
  const [phx, phy] = P(pX, 0, pZ), pH = (2.6 * f) / pZ
  const ph = mk(pH * 1.7, pH * 1.15)
  {
    const g = ph.g, k = pH / 100, cx = ph.w * 0.4, by = ph.h - 2
    const body = col(pZ, -0.3)
    g.fillStyle = body; g.strokeStyle = body
    // le Grand Couteau, traîné derrière lui (lame longue, pointe au sol)
    poly(g, [[cx + 19 * k, by - 47 * k], [cx + 24 * k, by - 49 * k], [cx + 112 * k, by - 3 * k], [cx + 114 * k, by], [cx + 100 * k, by], [cx + 21 * k, by - 42 * k]]); g.fill()
    g.fillStyle = col(pZ, -0.38); poly(g, [[cx + 15 * k, by - 50 * k], [cx + 24 * k, by - 49 * k], [cx + 22 * k, by - 44 * k], [cx + 14 * k, by - 45 * k]]); g.fill()
    g.fillStyle = body
    // jambes nues et tablier de boucher en lambeaux jusqu'aux mollets
    limb(g, [[cx - 6 * k, by - 42 * k], [cx - 7 * k, by - 20 * k], [cx - 9 * k, by]], 6.5 * k)
    limb(g, [[cx + 5 * k, by - 42 * k], [cx + 7 * k, by - 20 * k], [cx + 10 * k, by]], 6.5 * k)
    poly(g, [[cx - 13 * k, by - 62 * k], [cx + 13 * k, by - 62 * k], [cx + 16 * k, by - 22 * k], [cx + 10 * k, by - 18 * k], [cx + 6 * k, by - 24 * k], [cx + 1 * k, by - 16 * k], [cx - 4 * k, by - 23 * k], [cx - 9 * k, by - 17 * k], [cx - 16 * k, by - 22 * k]]); g.fill()
    // torse massif et bras musculeux
    smooth(g, [[cx - 13 * k, by - 60 * k], [cx - 18 * k, by - 74 * k], [cx - 14 * k, by - 83 * k], [cx + 14 * k, by - 83 * k], [cx + 18 * k, by - 74 * k], [cx + 13 * k, by - 60 * k]]); g.fill()
    limb(g, [[cx - 15 * k, by - 80 * k], [cx - 20 * k, by - 64 * k], [cx - 19 * k, by - 47 * k]], 6.5 * k)
    limb(g, [[cx + 15 * k, by - 80 * k], [cx + 20 * k, by - 64 * k], [cx + 21 * k, by - 50 * k]], 7 * k)
    // le casque pyramidal : un prisme rouillé, arête vers l'avant, pointe vers l'arrière
    poly(g, [[cx - 9 * k, by - 80 * k], [cx + 11 * k, by - 81 * k], [cx + 46 * k, by - 118 * k], [cx + 40 * k, by - 124 * k], [cx - 3 * k, by - 134 * k], [cx - 8 * k, by - 128 * k]]); g.fill()
    g.fillStyle = col(pZ, -0.2)
    poly(g, [[cx - 9 * k, by - 80 * k], [cx - 8 * k, by - 128 * k], [cx - 3 * k, by - 134 * k], [cx + 1 * k, by - 82 * k]]); g.fill()
    g.strokeStyle = col(pZ, -0.42); g.lineWidth = Math.max(1, 0.8 * k)
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(cx + (3 + i * 7) * k, by - (85 + i * 7) * k); g.lineTo(cx + (1 + i * 6) * k, by - (100 + i * 6) * k); g.stroke() }
  }
  // ── texture de l'Autre Monde : rouille, grillage, coulures
  const rust = mk(w, h)
  {
    const g = rust.g
    for (let i = 0; i < 70; i++) {
      const x = rnd(w), y = rnd(h), r = rnd(30, 160)
      const gr = g.createRadialGradient(x, y, 0, x, y, r)
      const c = Math.random() < 0.6 ? '90,30,12' : '40,12,6'
      gr.addColorStop(0, `rgba(${c},${rnd(0.3, 0.6)})`); gr.addColorStop(1, `rgba(${c},0)`)
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2)
    }
    g.fillStyle = 'rgba(20,6,3,0.5)'
    for (let i = 0; i < 80; i++) { const x = rnd(w), l = rnd(20, h * 0.4); g.fillRect(x, 0, rnd(1, 3), l) }
    g.strokeStyle = 'rgba(15,8,5,0.55)'; g.lineWidth = 1.5
    const s = 22
    g.beginPath()
    for (let x = -h; x < w; x += s) { g.moveTo(x, vy + h * 0.1); g.lineTo(x + h, vy + h * 0.1 + h) ; g.moveTo(x + h, vy + h * 0.1); g.lineTo(x, vy + h * 0.1 + h) }
    g.stroke()
  }
  const fogG = glow('150,148,142'), ashG = glow('225,222,214'), ember = glow('255,110,40'), sirenG = glow('200,30,20')
  const fogs = Array.from({ length: 10 }, () => ({ x: rnd(w), y: h * rnd(0.35, 0.9), r: rnd(0.16, 0.32) * Math.max(w, h), v: rnd(0.1, 0.35) * (Math.random() < 0.5 ? 1 : -1), a: rnd(0.1, 0.18) }))
  const ash = Array.from({ length: 160 }, () => ({ x: rnd(w), y: rnd(h), s: rnd(1, 3.2), v: rnd(0.3, 0.9), p: rnd(TAU), r: rnd(TAU) }))
  const grain = grainLayer(0.1)
  const C = 1500
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      const f = t % C
      // la sirène : l'Autre Monde prend le dessus puis recule
      const dk = f < 900 ? 0 : f < 1000 ? ease((f - 900) / 100) : f < 1350 ? 1 : 1 - ease((f - 1350) / 150)
      ctx.clearRect(0, 0, w, h)
      put(ctx, street)
      // nappes de brouillard qui dérivent
      for (const q of fogs) {
        q.x += q.v
        if (q.x - q.r > w) q.x = -q.r
        if (q.x + q.r < 0) q.x = w + q.r
        ctx.globalAlpha = q.a * (1 - dk * 0.6); dot(ctx, fogG, q.x, q.y, q.r)
      }
      ctx.globalAlpha = 1
      ctx.drawImage(ph.c, phx - ph.w * 0.4, phy - ph.h + 2, ph.w, ph.h)
      ctx.globalAlpha = 0.22 * (1 - dk); dot(ctx, fogG, phx, phy - pH * 0.4, pH * 0.8)
      ctx.globalAlpha = 1
      if (dk > 0.01) {
        ctx.globalAlpha = dk * 0.6; ctx.fillStyle = 'rgb(14,6,4)'; ctx.fillRect(0, 0, w, h)
        ctx.globalAlpha = dk * 0.85; put(ctx, rust)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = dk * (0.25 + 0.2 * Math.sin(t * 0.12)); dot(ctx, sirenG, vx, vy, h * 0.45)
        ctx.globalCompositeOperation = 'source-over'
      }
      ctx.globalAlpha = 1
      // cendre qui tombe… ou monde qui pèle vers le ciel
      for (const a of ash) {
        a.r += 0.03
        if (dk > 0.5) { a.y -= a.v * 1.4; a.x += Math.sin(t * 0.02 + a.p) * 0.6 } else { a.y += a.v; a.x += Math.sin(t * 0.015 + a.p) * 0.5 }
        if (a.y > h + 5) { a.y = -5; a.x = rnd(w) }
        if (a.y < -5) { a.y = h + 5; a.x = rnd(w) }
        ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.r)
        if (dk > 0.5) {
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * dk; ctx.drawImage(ember, -a.s * 1.6, -a.s * 1.6, a.s * 3.2, a.s * 3.2)
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.9; ctx.fillStyle = '#120806'; ctx.fillRect(-a.s, -a.s * 0.6, a.s * 2, a.s * 1.2)
        } else {
          ctx.globalAlpha = 0.6 * (1 - dk); ctx.drawImage(ashG, -a.s * 1.4, -a.s, a.s * 2.8, a.s * 2)
        }
        ctx.restore()
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Ça : Derry sous l'orage, le bateau en papier, le caniveau, le ballon rouge ═════════════
function neiboltSprite(W) {
  const H = W * 0.95
  const S = mk(W, H)
  const g = S.g
  const P = (x, y) => [x * W, y * H]
  g.fillStyle = '#05080a'
  poly(g, [P(0.2, 1), P(0.2, 0.44), P(0.15, 0.45), P(0.5, 0.08), P(0.54, 0.1), P(0.9, 0.46), P(0.85, 0.45), P(0.85, 1)]); g.fill()
  // tourelle et toit conique, un peu de travers
  g.fillRect(0.04 * W, 0.32 * H, 0.2 * W, 0.68 * H)
  poly(g, [P(0.01, 0.34), P(0.155, -0.02), P(0.27, 0.34)]); g.fill()
  g.fillRect(0.68 * W, 0.12 * H, 0.06 * W, 0.2 * H)
  // porche effondré
  poly(g, [P(-0.02, 0.72), P(0.96, 0.7), P(0.96, 0.74), P(-0.02, 0.77)]); g.fill()
  for (const x of [0.02, 0.3, 0.6, 0.92]) g.fillRect(x * W, 0.74 * H, 0.015 * W, 0.26 * H)
  // planches de bardage
  g.save(); g.beginPath(); g.rect(0.04 * W, 0.3 * H, 0.82 * W, 0.7 * H); g.clip()
  g.fillStyle = 'rgba(70,90,105,0.1)'
  for (let y = 0.3 * H; y < H; y += Math.max(3, H * 0.018)) g.fillRect(0, y, W, 1)
  g.restore()
  // fenêtres condamnées
  const wins = [[0.08, 0.42], [0.08, 0.6], [0.33, 0.48], [0.6, 0.48], [0.43, 0.25], [0.33, 0.8], [0.6, 0.8]]
  for (const [x, y] of wins) {
    g.fillStyle = 'rgba(60,78,90,0.35)'; g.fillRect(x * W, y * H, 0.1 * W, 0.12 * H)
    g.strokeStyle = '#05080a'; g.lineWidth = Math.max(1.5, W * 0.012)
    g.beginPath(); g.moveTo(x * W, y * H); g.lineTo((x + 0.1) * W, (y + 0.12) * H); g.moveTo((x + 0.1) * W, y * H); g.lineTo(x * W, (y + 0.1) * H); g.stroke()
  }
  // volet arraché
  g.fillStyle = '#05080a'
  g.save(); g.translate(0.71 * W, 0.48 * H); g.rotate(0.35); g.fillRect(0, 0, 0.04 * W, 0.13 * H); g.restore()
  // liseré bleu-gris de l'orage
  g.strokeStyle = 'rgba(130,155,170,0.25)'; g.lineWidth = 1.2
  g.beginPath(); g.moveTo(...P(0.15, 0.45)); g.lineTo(...P(0.5, 0.08)); g.lineTo(...P(0.9, 0.46)); g.stroke()
  g.beginPath(); g.moveTo(...P(0.01, 0.34)); g.lineTo(...P(0.155, -0.02)); g.lineTo(...P(0.27, 0.34)); g.stroke()
  return { S, W, H, glowWin: [0.13 * W, 0.66 * H] }
}
function balloonSprite(r) {
  const S = mk(r * 2.4, r * 2.8)
  const g = S.g, cx = S.w / 2, cy = r * 1.2
  const gr = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.1)
  gr.addColorStop(0, '#ff9a8c'); gr.addColorStop(0.35, '#e0242c'); gr.addColorStop(1, '#5e080c')
  g.fillStyle = gr
  g.beginPath(); g.moveTo(cx, cy - r * 1.1)
  g.bezierCurveTo(cx + r * 1.2, cy - r * 1.1, cx + r * 1.1, cy + r * 0.7, cx, cy + r * 1.2)
  g.bezierCurveTo(cx - r * 1.1, cy + r * 0.7, cx - r * 1.2, cy - r * 1.1, cx, cy - r * 1.1)
  g.fill()
  poly(g, [[cx - r * 0.12, cy + r * 1.3], [cx + r * 0.12, cy + r * 1.3], [cx, cy + r * 1.15]]); g.fill()
  g.fillStyle = 'rgba(255,255,255,0.55)'
  g.beginPath(); g.ellipse(cx - r * 0.42, cy - r * 0.5, r * 0.12, r * 0.25, -0.5, 0, TAU); g.fill()
  return { S, cx, ty: cy + r * 1.3 }
}

function derrySetup(ctx, w, h) {
  const L = w > h
  const k = h / 900
  const ySw = h * (L ? 0.8 : 0.82), yC = ySw + h * 0.034
  const hw = Math.min(w * (L ? 0.3 : 0.6), h * 0.5)
  const house = neiboltSprite(hw)
  const hx = w * (L ? 0.8 : 0.68) - hw / 2, hy = ySw - h * 0.05 - house.H
  const drainX = w * (L ? 0.88 : 0.8)
  const lampX = w * (L ? 0.5 : 0.2), lampTop = h * (L ? 0.46 : 0.52)
  // ── nuages d'orage, deux bandes qui défilent
  const clouds = mk(w, h * 0.55)
  {
    const g = clouds.g
    for (let i = 0; i < 70; i++) {
      const x = rnd(-50, w + 50), y = rnd(clouds.h * 0.75), r = rnd(50, 150) * k + 20
      const gr = g.createRadialGradient(x, y, 0, x, y, r)
      const c = Math.random() < 0.5 ? '40,52,60' : '14,20,24'
      gr.addColorStop(0, `rgba(${c},0.45)`); gr.addColorStop(1, `rgba(${c},0)`)
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2)
    }
  }
  // ── décor : maison de Neibolt, arbre mort, grille, trottoir, caniveau, bouche d'égout
  const scene = mk(w, h)
  {
    const g = scene.g
    // jardin envahi
    g.fillStyle = '#070a0c'
    g.beginPath(); g.moveTo(0, ySw)
    for (let x = 0; x <= w; x += 10) g.lineTo(x, ySw - h * 0.05 - Math.sin(x * 0.02) * 3 - rnd(4))
    g.lineTo(w, ySw); g.closePath(); g.fill()
    g.drawImage(house.S.c, hx, hy, house.W, house.H)
    // arbre mort tordu
    g.strokeStyle = '#05080a'
    branch(g, hx + hw * (L ? 1.05 : 0.95), ySw - h * 0.05, h * 0.13, -Math.PI / 2 + 0.15, 11 * k, 6)
    branch(g, hx - hw * 0.1, ySw - h * 0.05, h * 0.09, -Math.PI / 2 - 0.2, 7 * k, 5)
    // grille en fer forgé
    g.strokeStyle = '#04070a'; g.lineWidth = 1.6; g.fillStyle = '#04070a'
    const fy = ySw - h * 0.012
    g.fillRect(hx - hw * 0.3, fy - h * 0.06, hw * 1.6, 2)
    for (let x = hx - hw * 0.3; x < hx + hw * 1.3; x += 9 * k + 3) {
      if (Math.abs(x - (hx + hw * 0.5)) < hw * 0.08) continue // portail ouvert
      g.beginPath(); g.moveTo(x, fy); g.lineTo(x, fy - h * 0.075); g.stroke()
      poly(g, [[x - 2, fy - h * 0.075], [x + 2, fy - h * 0.075], [x, fy - h * 0.085]]); g.fill()
    }
    // trottoir, bordure, chaussée mouillée
    const sw = g.createLinearGradient(0, ySw, 0, yC); sw.addColorStop(0, '#1d252b'); sw.addColorStop(1, '#12181c')
    g.fillStyle = sw; g.fillRect(0, ySw, w, yC - ySw)
    g.fillStyle = '#2a343b'; g.fillRect(0, ySw, w, 2)
    g.fillStyle = '#0b1013'; g.fillRect(0, yC, w, h * 0.016)
    const rd = g.createLinearGradient(0, yC, 0, h); rd.addColorStop(0, '#0f1519'); rd.addColorStop(1, '#06090b')
    g.fillStyle = rd; g.fillRect(0, yC + h * 0.016, w, h)
    g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 1
    for (let x = 0; x < w; x += 60 * k + 20) { g.beginPath(); g.moveTo(x, ySw); g.lineTo(x - 6, yC); g.stroke() }
    // la bouche d'égout dans la bordure
    const dw = h * 0.1, dy0 = ySw + h * 0.007, dh = yC - dy0
    g.fillStyle = '#010101'
    g.beginPath(); g.moveTo(drainX - dw / 2, yC); g.lineTo(drainX - dw / 2 + 4, dy0); g.lineTo(drainX + dw / 2 - 4, dy0); g.lineTo(drainX + dw / 2, yC); g.closePath(); g.fill()
    g.fillStyle = '#26313a'; g.fillRect(drainX - dw / 2 - 4, dy0 - 3, dw + 8, 3)
    // le réverbère
    g.fillStyle = '#05080a'
    g.fillRect(lampX - 2.5 * k - 1, lampTop, 5 * k + 2, ySw - lampTop)
    g.fillRect(lampX - 5 * k, ySw - 12 * k, 10 * k, 12 * k)
    poly(g, [[lampX - 14 * k, lampTop + 2], [lampX + 14 * k, lampTop + 2], [lampX + 8 * k, lampTop - 14 * k], [lampX - 8 * k, lampTop - 14 * k]]); g.fill()
  }
  // cône de lumière du réverbère
  const cone = mk(w, h)
  {
    const g = cone.g
    const gr = g.createLinearGradient(0, lampTop, 0, ySw)
    gr.addColorStop(0, 'rgba(255,214,150,0.22)'); gr.addColorStop(1, 'rgba(255,214,150,0.04)')
    g.fillStyle = gr
    poly(g, [[lampX - 10 * k, lampTop + 2], [lampX + 10 * k, lampTop + 2], [lampX + h * 0.13, ySw], [lampX - h * 0.13, ySw]]); g.fill()
    const pool = g.createRadialGradient(lampX, ySw + h * 0.01, 0, lampX, ySw + h * 0.01, h * 0.16)
    pool.addColorStop(0, 'rgba(255,214,150,0.22)'); pool.addColorStop(1, 'rgba(255,214,150,0)')
    g.fillStyle = pool; g.save(); g.translate(0, ySw); g.scale(1, 0.25); g.translate(0, -ySw); g.fillRect(0, 0, w, h * 2); g.restore()
  }
  const bal = balloonSprite(h * 0.028)
  const lampG = glow('255,214,150'), eyeG = glow('255,200,40'), winG = glow('255,140,60'), flashG = glow('200,220,255')
  const rain = Array.from({ length: 210 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(14, 22), l: rnd(10, 22) }))
  const splashes = []
  const flow = Array.from({ length: 26 }, () => ({ x: rnd(w), l: rnd(8, 24) }))
  const grain = grainLayer(0.08)
  let t = 0, flash = 0, nextFlash = 160, bolt = null, clown = 0, eyes = 0
  const C = 1100
  const boatAt = (f) => (f < 600 ? f / 600 : null)
  return {
    draw(ctx, w, h) {
      t++
      const f = t % C
      ctx.clearRect(0, 0, w, h)
      // nuages
      const off = (t * 0.25) % w
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.22
      dot(ctx, flashG, w * 0.88, h * 0.1, h * 0.25)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      put(ctx, clouds, -off, 0); put(ctx, clouds, w - off, 0)
      // éclair
      if (--nextFlash <= 0) {
        flash = 1; nextFlash = rnd(520, 900); clown = 70
        const pts = []; let x = w * rnd(0.55, 0.95), y = 0
        while (y < hy + house.H * 0.2) { pts.push([x, y]); x += rnd(-30, 30) * k; y += rnd(20, 50) * k }
        bolt = { pts, l: 8 }
      }
      if (flash > 0.02) {
        const fl = flash * (t % 4 < 2 ? 1 : 0.5)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = fl * 0.08; ctx.fillStyle = 'rgb(200,220,255)'; ctx.fillRect(0, 0, w, h)
        ctx.globalAlpha = fl * 0.35; dot(ctx, flashG, bolt ? bolt.pts[0][0] : w * 0.7, h * 0.1, h * 0.5)
        if (bolt && bolt.l-- > 0) {
          for (const [lw, al] of [[6, 0.15], [1.6, 0.9]]) {
            ctx.globalAlpha = al * fl; ctx.strokeStyle = 'rgb(220,235,255)'; ctx.lineWidth = lw
            ctx.beginPath(); bolt.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke()
          }
        }
        ctx.globalCompositeOperation = 'source-over'
        flash *= 0.86
      }
      ctx.globalAlpha = 1
      put(ctx, scene)
      ctx.globalCompositeOperation = 'lighter'
      // une fenêtre de la maison, une lueur qui vacille
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 0.07) * Math.sin(t * 0.031)
      dot(ctx, winG, hx + house.glowWin[0], hy + house.glowWin[1], hw * 0.07)
      // réverbère
      ctx.globalAlpha = 0.85 + 0.15 * (Math.random() < 0.03 ? -3 : 0)
      put(ctx, cone)
      ctx.globalAlpha = 0.9; dot(ctx, lampG, lampX, lampTop + 4 * k, 16 * k)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // une silhouette de clown sous le réverbère, le temps d'un éclair
      if (clown > 0) {
        clown--
        const a = clamp01(clown / 30), cx = lampX + h * 0.03, cy = ySw + 2, s = h * 0.13, q = s / 100
        ctx.globalAlpha = a; ctx.fillStyle = '#020304'
        smooth(ctx, tf([[-10, -70], [-22, -62], [-14, -50], [-16, -30], [-12, 0], [-4, 0], [0, -24], [4, 0], [12, 0], [16, -30], [14, -50], [22, -62], [10, -70]], cx, cy, q)); ctx.fill()
        ctx.beginPath(); ctx.ellipse(cx, cy - 72 * q, 16 * q, 5 * q, 0, 0, TAU); ctx.fill() // collerette
        ctx.beginPath(); ctx.arc(cx, cy - 84 * q, 9 * q, 0, TAU); ctx.fill()
        for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + sgn * 10 * q, cy - 88 * q, 6 * q, 4 * q, sgn * 0.5, 0, TAU); ctx.fill() }
        ctx.strokeStyle = 'rgba(220,220,220,0.5)'; ctx.lineWidth = 1
        ctx.beginPath(); ctx.moveTo(cx + 20 * q, cy - 60 * q); ctx.lineTo(cx + 26 * q, cy - 120 * q); ctx.stroke()
        ctx.drawImage(bal.S.c, cx + 26 * q - bal.cx * 0.8, cy - 120 * q - bal.ty * 0.8, bal.S.w * 0.8, bal.S.h * 0.8)
        ctx.globalAlpha = 1
      }
      // l'eau qui file dans le caniveau
      ctx.strokeStyle = 'rgba(150,175,190,0.35)'; ctx.lineWidth = 1
      for (const fw of flow) {
        fw.x += 2.2; if (fw.x > w) fw.x = -fw.l
        ctx.beginPath(); ctx.moveTo(fw.x, yC + h * 0.012); ctx.lineTo(fw.x + fw.l, yC + h * 0.012 + rnd(-0.5, 0.5)); ctx.stroke()
      }
      // le S.S. Georgie qui file vers la bouche d'égout
      const bq = boatAt(f)
      if (bq !== null) {
        const bxx = w * 0.05 + (drainX - w * 0.05) * bq, byy = yC + h * 0.01 + Math.sin(t * 0.2) * 1.2, s = h * 0.022 * (bq > 0.95 ? (1 - bq) * 20 : 1)
        ctx.save(); ctx.translate(bxx, byy); ctx.rotate(Math.sin(t * 0.15) * 0.08)
        ctx.fillStyle = '#d8d4c4'
        poly(ctx, [[-s, -s * 0.15], [s, -s * 0.15], [s * 0.7, s * 0.35], [-s * 0.7, s * 0.35]]); ctx.fill()
        ctx.fillStyle = '#c4bfae'
        poly(ctx, [[-s * 0.5, -s * 0.15], [0, -s * 1.1], [s * 0.5, -s * 0.15]]); ctx.fill()
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; poly(ctx, [[0, -s * 1.1], [s * 0.5, -s * 0.15], [0, -s * 0.15]]); ctx.fill()
        ctx.restore()
      }
      // les yeux dans l'égout
      if (f > 560 && f < 760) eyes = Math.min(1, eyes + 0.05); else eyes = Math.max(0, eyes - 0.05)
      if (eyes > 0) {
        const bl = (t % 120) < 5 ? 0.1 : 1
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = eyes * bl * 0.9
        dot(ctx, eyeG, drainX - h * 0.01, (ySw + yC) / 2 + 2, h * 0.007); dot(ctx, eyeG, drainX + h * 0.01, (ySw + yC) / 2 + 2, h * 0.007)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      }
      // le ballon rouge qui sort de l'égout et s'envole
      if (f > 720) {
        const q = (f - 720) / (C - 720)
        const by = yC - q * q * (h * 1.15), bx2 = drainX - q * w * 0.12 + Math.sin(t * 0.03) * 10 * k
        ctx.strokeStyle = 'rgba(220,220,220,0.55)'; ctx.lineWidth = 1
        ctx.beginPath(); ctx.moveTo(bx2, by); ctx.quadraticCurveTo(bx2 + Math.sin(t * 0.08) * 8 * k, by + h * 0.04, bx2 - 2, by + h * 0.08); ctx.stroke()
        ctx.drawImage(bal.S.c, bx2 - bal.cx, by - bal.ty, bal.S.w, bal.S.h)
      }
      // pluie oblique, plus visible dans le cône du réverbère
      for (const r of rain) {
        r.y += r.v; r.x -= r.v * 0.18
        if (r.y > ySw + rnd(h * 0.15)) { if (Math.random() < 0.3 && splashes.length < 60) splashes.push({ x: r.x, y: r.y, l: 8 }); r.y = rnd(-40, 0); r.x = rnd(w * 1.1) }
        const inCone = Math.abs(r.x - lampX) < (r.y - lampTop) * 0.35 && r.y > lampTop
        ctx.strokeStyle = inCone ? 'rgba(255,225,180,0.55)' : 'rgba(170,190,205,0.2)'
        ctx.lineWidth = 1
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + r.l * 0.18, r.y - r.l); ctx.stroke()
      }
      ctx.strokeStyle = 'rgba(170,190,205,0.35)'
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i]
        if (--s.l < 0) { splashes.splice(i, 1); continue }
        ctx.beginPath(); ctx.ellipse(s.x, s.y, (8 - s.l) * 1.2, (8 - s.l) * 0.3, 0, 0, TAU); ctx.stroke()
      }
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Kill Bill : le jardin enneigé, la Mariée en jaune, katana levé ═════════════
// Segment de membre effilé (quad aux bouts arrondis)
function seg(g, [x1, y1], [x2, y2], w1, w2) {
  const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a)
  g.beginPath()
  g.moveTo(x1 + nx * w1, y1 + ny * w1); g.lineTo(x2 + nx * w2, y2 + ny * w2)
  g.arc(x2, y2, w2, a + Math.PI / 2, a - Math.PI / 2, true)
  g.lineTo(x1 - nx * w1, y1 - ny * w1)
  g.arc(x1, y1, w1, a - Math.PI / 2, a + Math.PI / 2, true)
  g.fill()
}
// La Mariée : combinaison jaune à bande noire, garde basse, sabre tendu vers l'adversaire
function brideSprite(S) {
  const W = S * 1.25, H = S * 1.08
  const B = mk(W, H)
  const g = B.g, k = S / 100, cx = W * 0.64, by = H - 2
  const P = (x, y) => [cx + x * k, by + y * k]
  const yel = g.createLinearGradient(cx - 25 * k, 0, cx + 20 * k, 0)
  yel.addColorStop(0, '#6a5200'); yel.addColorStop(0.45, '#b38f00'); yel.addColorStop(0.8, '#e6bb10'); yel.addColorStop(1, '#ffe066')
  const blk = '#0b0a06'
  // jambe arrière (droite), puis jambe avant fléchie
  g.fillStyle = yel
  seg(g, P(4, -50), P(13, -27), 6.2 * k, 4.6 * k); seg(g, P(13, -27), P(22, -4), 4.6 * k, 3.2 * k)
  g.fillStyle = blk; seg(g, P(8, -50), P(16, -28), 1 * k, 0.9 * k); seg(g, P(16, -28), P(24.5, -5), 0.9 * k, 0.8 * k)
  g.fillStyle = yel
  seg(g, P(-3, -50), P(-15, -30), 6.5 * k, 4.8 * k); seg(g, P(-15, -30), P(-21, -4), 4.8 * k, 3.2 * k)
  g.fillStyle = blk; seg(g, P(-6, -53), P(-19, -31), 1 * k, 0.9 * k); seg(g, P(-19, -31), P(-24, -5), 0.9 * k, 0.8 * k)
  // chaussures
  g.fillStyle = '#e8c020'
  smooth(g, [P(-28, -1), P(-27, -6), P(-19, -6), P(-16, -1)]); g.fill()
  smooth(g, [P(18, -1), P(19, -6), P(27, -5), P(28, -1)]); g.fill()
  g.fillStyle = blk; g.fillRect(...P(-28, -1.5), 12 * k, 1.5 * k); g.fillRect(...P(18, -1.5), 10 * k, 1.5 * k)
  // buste penché vers l'avant
  g.fillStyle = yel
  smooth(g, [P(-8, -50), P(7, -50), P(8, -60), P(6, -72), P(3, -82), P(-7, -81), P(-10, -70), P(-11, -58)]); g.fill()
  g.fillStyle = blk
  poly(g, [P(-10.5, -70), P(-7.5, -81), P(-5.5, -81), P(-8, -70), P(-7.5, -50), P(-9.5, -50)]); g.fill()
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(...P(-9, -52), 17 * k, 2 * k) // ceinture
  // tête : visage de profil, chevelure blonde attachée
  g.save(); g.translate(...P(-4, -84)); g.scale(0.78, 0.78); g.translate(-cx - -4 * k, -by - -84 * k)
  g.fillStyle = '#d6b588'
  smooth(g, [P(-6, -84), P(-3, -83), P(-1, -86), P(-1, -94), P(-5, -97), P(-9, -94), P(-10.5, -90), P(-9.5, -87)]); g.fill()
  g.fillStyle = '#e2c26a'
  smooth(g, [P(-10, -92), P(-8, -97), P(-3, -98), P(1, -95), P(2, -89), P(0, -85), P(-2, -87), P(-3, -93), P(-7, -94)]); g.fill()
  g.strokeStyle = '#d8b450'; limb(g, [P(1, -92), P(6, -89), P(8, -82), P(7, -76)], 2.6 * k)
  g.restore()
  // bras tendus, mains jointes sur la poignée
  g.fillStyle = yel
  seg(g, P(-2, -78), P(-13, -73), 3.4 * k, 2.8 * k); seg(g, P(-13, -73), P(-23, -74), 2.8 * k, 2.2 * k)
  seg(g, P(3, -77), P(-7, -70), 3.4 * k, 2.8 * k); seg(g, P(-7, -70), P(-20, -72), 2.8 * k, 2.2 * k)
  g.fillStyle = '#d6b588'; g.beginPath(); g.arc(...P(-22, -73.5), 2.3 * k, 0, TAU); g.fill()
  // tsuka, tsuba et lame
  g.strokeStyle = blk; limb(g, [P(-17, -72), P(-30, -76)], 2.4 * k)
  g.fillStyle = '#c9a84a'; g.beginPath(); g.ellipse(...P(-30.5, -76.2), 0.9 * k, 3 * k, 0.3, 0, TAU); g.fill()
  g.strokeStyle = '#dfe8f2'; g.lineWidth = 1.6 * k; g.lineCap = 'round'
  g.beginPath(); g.moveTo(...P(-31, -76.5)); g.quadraticCurveTo(...P(-56, -83), ...P(-84, -95)); g.stroke()
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 0.5 * k
  g.beginPath(); g.moveTo(...P(-31, -77.2)); g.quadraticCurveTo(...P(-56, -83.7), ...P(-84, -95.6)); g.stroke()
  return { B, W, H, cx, by, k, tip: P(-84, -95), base: P(-31, -76.5) }
}

function killbillSetup(ctx, w, h) {
  const L = w > h
  const k = h / 900
  const yW = h * (L ? 0.4 : 0.48), wallH = h * 0.1, yS = yW + wallH
  const moon = [w * (L ? 0.8 : 0.74), h * (L ? 0.2 : 0.18)], mR = h * (L ? 0.09 : 0.065)
  const scene = mk(w, h)
  const lanX = w * (L ? 0.66 : 0.36), lanY = yS + h * 0.1, lanS = h * (L ? 0.15 : 0.11)
  const pond = [w * (L ? 0.5 : 0.3), yS + h * (L ? 0.14 : 0.22)], pR = Math.min(w * 0.18, h * 0.2)
  {
    const g = scene.g
    // la lune
    const mg = g.createRadialGradient(moon[0] - mR * 0.3, moon[1] - mR * 0.3, 0, moon[0], moon[1], mR)
    mg.addColorStop(0, '#f4f7ff'); mg.addColorStop(1, '#b9c6e2')
    g.fillStyle = mg; g.beginPath(); g.arc(moon[0], moon[1], mR, 0, TAU); g.fill()
    g.fillStyle = 'rgba(120,135,170,0.18)'
    for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(moon[0] + rnd(-0.6, 0.6) * mR, moon[1] + rnd(-0.6, 0.6) * mR, rnd(0.08, 0.22) * mR, 0, TAU); g.fill() }
    // le grand arbre derrière le mur : branches noires, neige, camélias rouges
    g.strokeStyle = '#05070d'
    branch(g, w * (L ? 0.99 : 1.02), yW - h * 0.02, h * 0.11, -Math.PI / 2 - 0.75, 16 * k, 8, (x, y, x2, y2, wd, d) => {
      g.save(); g.strokeStyle = 'rgba(215,228,250,0.75)'; g.lineWidth = Math.max(1, wd * 0.35)
      g.beginPath(); g.moveTo(x, y - wd * 0.4); g.lineTo(x2, y2 - wd * 0.4); g.stroke(); g.restore()
      if (d < 2 && Math.random() < 0.1) { g.save(); g.fillStyle = Math.random() < 0.7 ? '#b0101c' : '#e23040'; g.beginPath(); g.arc(x2, y2, rnd(2, 4) * k + 1, 0, TAU); g.fill(); g.restore() }
    })
    // mur du jardin : enduit pâle, toit de tuiles, chaperon de neige
    const wg = g.createLinearGradient(0, yW, 0, yS)
    wg.addColorStop(0, '#2b3a58'); wg.addColorStop(1, '#1a253c')
    g.fillStyle = wg; g.fillRect(0, yW, w, wallH)
    g.fillStyle = 'rgba(0,0,0,0.25)'
    for (let x = 0; x < w; x += h * 0.16) g.fillRect(x, yW, 3, wallH)
    g.fillStyle = '#0a0f1a'
    g.fillRect(0, yW - h * 0.02, w, h * 0.025)
    for (let x = 0; x < w; x += 8 * k + 4) { g.beginPath(); g.arc(x, yW + h * 0.005, 3 * k + 1.5, 0, Math.PI); g.fill() }
    g.fillStyle = '#93a6c8'
    g.beginPath(); g.moveTo(0, yW - h * 0.02)
    for (let x = 0; x <= w; x += 12) g.lineTo(x, yW - h * 0.028 - Math.abs(Math.sin(x * 0.03)) * 4 * k - rnd(1))
    g.lineTo(w, yW - h * 0.018); g.lineTo(0, yW - h * 0.018); g.closePath(); g.fill()
    // neige au sol
    const sg = g.createLinearGradient(0, yS, 0, h)
    sg.addColorStop(0, '#506690'); sg.addColorStop(0.35, '#2f4068'); sg.addColorStop(1, '#111a30')
    g.fillStyle = sg; g.fillRect(0, yS, w, h - yS)
    g.fillStyle = 'rgba(220,232,255,0.08)'
    for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(rnd(w), rnd(yS, h), rnd(30, 120) * k, rnd(4, 12) * k, 0, 0, TAU); g.fill() }
    // le bassin gelé
    g.fillStyle = '#0a1224'
    g.beginPath(); g.ellipse(pond[0], pond[1], pR, pR * 0.18, 0, 0, TAU); g.fill()
    g.strokeStyle = 'rgba(200,215,245,0.5)'; g.lineWidth = 2
    g.beginPath(); g.ellipse(pond[0], pond[1], pR, pR * 0.18, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke()
    for (let i = 0; i < 9; i++) { g.fillStyle = '#121a2c'; g.beginPath(); g.ellipse(pond[0] + Math.cos((i / 9) * TAU) * pR * 1.02, pond[1] + Math.sin((i / 9) * TAU) * pR * 0.2, rnd(8, 16) * k, rnd(4, 8) * k, 0, 0, TAU); g.fill(); g.fillStyle = '#b8c7e4'; g.beginPath(); g.ellipse(pond[0] + Math.cos((i / 9) * TAU) * pR * 1.02, pond[1] + Math.sin((i / 9) * TAU) * pR * 0.2 - 3 * k, rnd(6, 12) * k, rnd(2, 4) * k, 0, 0, TAU); g.fill() }
    // lanterne de pierre (tōrō)
    const s = lanS, x = lanX, y = lanY
    g.fillStyle = '#0c1220'
    g.fillRect(x - s * 0.2, y - s * 0.08, s * 0.4, s * 0.08)
    g.fillRect(x - s * 0.06, y - s * 0.45, s * 0.12, s * 0.38)
    g.fillRect(x - s * 0.18, y - s * 0.5, s * 0.36, s * 0.06)
    g.fillRect(x - s * 0.13, y - s * 0.72, s * 0.26, s * 0.22)
    poly(g, [[x - s * 0.3, y - s * 0.72], [x + s * 0.3, y - s * 0.72], [x + s * 0.12, y - s * 0.86], [x - s * 0.12, y - s * 0.86]]); g.fill()
    g.beginPath(); g.arc(x, y - s * 0.9, s * 0.05, 0, TAU); g.fill()
    g.fillStyle = '#d0dcf2'
    poly(g, [[x - s * 0.3, y - s * 0.73], [x - s * 0.12, y - s * 0.87], [x + s * 0.12, y - s * 0.87], [x + s * 0.3, y - s * 0.73], [x + s * 0.2, y - s * 0.76], [x - s * 0.2, y - s * 0.76]]); g.fill()
    g.fillStyle = '#ffcf7a'; g.fillRect(x - s * 0.07, y - s * 0.68, s * 0.14, s * 0.12)
    // empreintes de pas dans la neige
    g.fillStyle = 'rgba(15,25,50,0.45)'
    for (let i = 0; i < 12; i++) { const q = i / 12; g.beginPath(); g.ellipse(w * (L ? 0.98 : 0.96) - q * w * (L ? 0.12 : 0.16) + (i % 2) * 6 * k, h * 0.99 - q * h * (L ? 0.24 : 0.18), (5 * k + 1) * (0.6 + 0.4 * (1 - q)), (2 * k + 1) * (0.6 + 0.4 * (1 - q)), 0, 0, TAU); g.fill() }
  }
  const bride = brideSprite(h * (L ? 0.38 : 0.26))
  const bX = w * (L ? 0.84 : 0.78), bY = h * (L ? 0.74 : 0.8)
  const bOx = bX - bride.cx, bOy = bY - bride.by
  const snowG = glow('230,240,255'), moonG = glow('190,210,255'), lanG = glow('255,200,120'), steel = glow('240,250,255')
  const flakes = Array.from({ length: 170 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(0.6, 2.4), v: rnd(0.4, 1.4), p: rnd(TAU) }))
  const petals = []
  const grain = grainLayer(0.07)
  // shishi-odoshi : le bambou qui bascule
  const soX = pond[0] + pR * 0.9, soY = pond[1] - pR * 0.05, soL = h * 0.07
  let t = 0, slash = null, nextSlash = 120, tip = 0, drops = []
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.35; dot(ctx, moonG, moon[0], moon[1], mR * 4)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      put(ctx, scene)
      ctx.globalCompositeOperation = 'lighter'
      // reflet de la lune dans le bassin
      for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.18 + 0.1 * Math.sin(t * 0.05 + i); dot(ctx, moonG, pond[0] - pR * 0.2 + Math.sin(t * 0.03 + i) * 4, pond[1] - pR * 0.08 + i * pR * 0.03, pR * 0.12) }
      // lanterne qui vacille
      ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 0.2) * Math.sin(t * 0.13)
      dot(ctx, lanG, lanX, lanY - lanS * 0.62, lanS * 0.5)
      ctx.globalAlpha = 0.12; dot(ctx, lanG, lanX, lanY, lanS * 1.4)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // shishi-odoshi : se remplit lentement, bascule, claque
      const cyc = t % 140
      tip = cyc < 120 ? -0.35 + (cyc / 120) * 0.25 : 0.55 * Math.sin(((cyc - 120) / 20) * Math.PI)
      if (cyc === 124) for (let i = 0; i < 6; i++) drops.push({ x: soX - soL * 0.55, y: soY + soL * 0.2, vx: rnd(-1, 0.2), vy: rnd(-1, 0.5), l: 24 })
      ctx.fillStyle = '#2d5032'; ctx.strokeStyle = '#3e6a44'
      ctx.fillRect(soX + soL * 0.05, soY - soL * 0.1, 3 * k + 1, soL * 0.5)
      ctx.save(); ctx.translate(soX, soY); ctx.rotate(tip)
      ctx.fillStyle = '#4c7a4a'; ctx.fillRect(-soL * 0.6, -soL * 0.07, soL * 0.9, soL * 0.14)
      ctx.fillStyle = '#2a4a2c'; ctx.fillRect(-soL * 0.2, -soL * 0.07, 2, soL * 0.14)
      ctx.restore()
      ctx.fillStyle = 'rgba(170,200,255,0.7)'
      drops = drops.filter((d) => d.l-- > 0)
      for (const d of drops) { d.x += d.vx; d.y += d.vy; d.vy += 0.2; ctx.fillRect(d.x, d.y, 1.6, 1.6) }
      // la Mariée
      ctx.drawImage(bride.B.c, bOx, bOy, bride.W, bride.H)
      ctx.globalCompositeOperation = 'lighter'
      // reflet qui court le long de la lame
      const gq = (t % 160) / 60
      if (gq < 1) {
        const [x0, y0] = bride.base, [x1, y1] = bride.tip
        ctx.globalAlpha = Math.sin(gq * Math.PI); dot(ctx, steel, bOx + x0 + (x1 - x0) * gq, bOy + y0 + (y1 - y0) * gq, 10 * k + 3)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // coup de sabre : un arc lumineux et des pétales arrachés
      if (!slash && --nextSlash <= 0) slash = { l: 18, x: bOx + bride.tip[0], y: bOy + bride.tip[1] }
      if (slash) {
        const p = 1 - slash.l / 18
        ctx.strokeStyle = `rgba(230,240,255,${0.7 * (1 - p)})`; ctx.lineWidth = 3 * k + 1
        ctx.beginPath(); ctx.arc(bOx + bride.base[0], bOy + bride.base[1], bride.k * 60, Math.PI * 1.05, Math.PI * (1.05 + 0.6 * Math.min(1, p * 3))); ctx.stroke()
        if (slash.l === 14) for (let i = 0; i < 18; i++) petals.push({ x: slash.x + rnd(-20, 20), y: slash.y + rnd(-10, 30), vx: rnd(-2.5, 0.5), vy: rnd(-1.5, 0.5), a: rnd(TAU), s: rnd(2, 4) * k + 1, l: rnd(90, 160) })
        if (--slash.l <= 0) { slash = null; nextSlash = rnd(260, 420) }
      }
      ctx.fillStyle = '#c8142a'
      for (let i = petals.length - 1; i >= 0; i--) {
        const q = petals[i]
        q.x += q.vx; q.y += q.vy; q.vy = Math.min(1, q.vy + 0.03); q.vx *= 0.99; q.a += 0.08
        if (--q.l < 0) { petals.splice(i, 1); continue }
        ctx.globalAlpha = Math.min(1, q.l / 40)
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.beginPath(); ctx.ellipse(0, 0, q.s, q.s * 0.5, 0, 0, TAU); ctx.fill(); ctx.restore()
      }
      ctx.globalAlpha = 1
      // neige
      ctx.globalCompositeOperation = 'lighter'
      for (const fl of flakes) {
        fl.y += fl.v; fl.x += Math.sin(t * 0.015 + fl.p) * 0.4
        if (fl.y > h) { fl.y = -4; fl.x = rnd(w) }
        ctx.globalAlpha = 0.6; dot(ctx, snowG, fl.x, fl.y, fl.r * 2)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Hunger Games : l'arène en feu, le dôme hexagonal, la flèche de Katniss ═════════════
function pineRow(g, w, base, hMin, hMax, col, step) {
  g.fillStyle = col
  for (let x = -20; x < w + 20; x += step * rnd(0.6, 1.2)) {
    const th = rnd(hMin, hMax), tw = th * rnd(0.22, 0.32)
    g.beginPath(); g.moveTo(x, base - th)
    for (let i = 1; i <= 6; i++) { const q = i / 6; g.lineTo(x + tw * q * 0.5 + tw * 0.12, base - th + th * q * 0.95); g.lineTo(x + tw * q * 0.3, base - th + th * q * 0.95 - th * 0.04) }
    g.lineTo(x + tw * 0.06, base); g.lineTo(x - tw * 0.06, base)
    for (let i = 6; i >= 1; i--) { const q = i / 6; g.lineTo(x - tw * q * 0.3, base - th + th * q * 0.95 - th * 0.04); g.lineTo(x - tw * q * 0.5 - tw * 0.12, base - th + th * q * 0.95) }
    g.closePath(); g.fill()
  }
  g.fillRect(0, base - 2, w, 300)
}
function panemSetup(ctx, w, h) {
  const L = w > h
  const k = h / 900
  const yF = h * (L ? 0.6 : 0.64)
  // ── dôme de l'arène : treillis hexagonal à peine visible + version lumineuse pour les ondulations
  const hexA = mk(w, h), hexB = mk(w, h)
  for (const [H, al] of [[hexA, 0.1], [hexB, 0.55]]) {
    const g = H.g, r = h * 0.045, dxh = r * 1.5, dyh = r * Math.sqrt(3)
    g.strokeStyle = `rgba(170,220,255,${al})`; g.lineWidth = 1
    g.beginPath()
    for (let i = -1; i * dxh < w + r; i++) for (let j = -1; j * dyh < h; j++) {
      const cx = i * dxh, cy = j * dyh + (i % 2 ? dyh / 2 : 0)
      for (let s = 0; s < 6; s++) { const a = (s / 6) * TAU; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; s ? g.lineTo(x, y) : g.moveTo(x, y) }
      g.closePath()
    }
    g.stroke()
    g.globalCompositeOperation = 'destination-out'
    const m = g.createLinearGradient(0, 0, 0, yF)
    m.addColorStop(0, 'rgba(0,0,0,0.2)'); m.addColorStop(0.7, 'rgba(0,0,0,0.8)'); m.addColorStop(1, 'rgba(0,0,0,1)')
    g.fillStyle = m; g.fillRect(0, 0, w, h)
    g.globalCompositeOperation = 'source-over'
  }
  // ── forêt : un rang lointain (derrière le feu), un rang proche (devant)
  const farF = mk(w, h), nearF = mk(w, h)
  pineRow(farF.g, w, yF, h * 0.08, h * 0.2, '#1c0e07', 26 * k + 8)
  pineRow(nearF.g, w, h * 0.86, h * 0.1, h * 0.3, '#070403', 40 * k + 14)
  // ── l'arbre de Katniss, à droite, et sa branche
  const tree = mk(w, h)
  const trX = w * (L ? 0.95 : 0.93), brY = h * (L ? 0.5 : 0.56)
  const kx = w * (L ? 0.82 : 0.72), kh = h * (L ? 0.25 : 0.16)
  {
    const g = tree.g
    g.fillStyle = '#060302'
    poly(g, [[trX - w * 0.03, h], [trX - w * 0.018, -10], [trX + w * 0.03, -10], [trX + w * 0.04, h]]); g.fill()
    poly(g, [[trX - w * 0.02, brY - h * 0.02], [kx - kh * 0.4, brY + h * 0.004], [kx - kh * 0.6, brY + h * 0.008], [kx - kh * 0.35, brY + h * 0.018], [trX - w * 0.02, brY + h * 0.028]]); g.fill()
    g.strokeStyle = '#060302'
    branch(g, trX - w * 0.01, h * 0.25, h * 0.1, Math.PI + 0.4, 6 * k, 3)
    // écorce éclairée par l'incendie
    g.strokeStyle = 'rgba(255,130,50,0.55)'; g.lineWidth = 2
    g.beginPath(); g.moveTo(trX - w * 0.03, h); g.lineTo(trX - w * 0.018, -10); g.stroke()
    g.strokeStyle = 'rgba(255,120,40,0.18)'; g.lineWidth = 1
    for (let i = 0; i < 40; i++) { const y = rnd(h), x = trX - w * 0.02 + rnd(w * 0.05); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-2, 2), y + rnd(10, 40)); g.stroke() }
    g.strokeStyle = 'rgba(255,130,50,0.5)'; g.lineWidth = 1.5
    g.beginPath(); g.moveTo(kx - kh * 0.6, brY + h * 0.008); g.lineTo(trX - w * 0.02, brY - h * 0.02); g.stroke()
  }
  const tgt = [w * (L ? 0.56 : 0.42), h * (L ? 0.12 : 0.16)]
  const fireG = glow('255,110,30'), hot = glow('255,200,90'), ember = glow('255,160,60'), arc = glow('180,230,255'), whiteG = glow('235,250,255'), smoke = glow('30,16,10')
  const tongues = Array.from({ length: 44 }, () => ({ x: rnd(w), p: rnd(TAU), s: rnd(0.6, 1.4) }))
  const embers = Array.from({ length: 120 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.5, 1.8), p: rnd(TAU) }))
  const smokes = Array.from({ length: 12 }, () => ({ x: rnd(w), y: yF - rnd(h * 0.6), r: rnd(80, 180) * k }))
  const jays = Array.from({ length: 3 }, (_, i) => ({ x: rnd(w), y: h * rnd(0.25, 0.45), v: rnd(1, 1.8) * (i % 2 ? 1 : -1), p: rnd(TAU) }))
  const grain = grainLayer(0.08, true)
  const C = 720
  let t = 400, arrow = null, crack = null, trail = []
  return {
    draw(ctx, w, h) {
      t++
      const f = t % C
      ctx.clearRect(0, 0, w, h)
      put(ctx, hexA)
      // ondulation du champ de force
      const by = ((t * 1.2) % (yF + 200)) - 100, bh = h * 0.06
      if (by > 0 && by < yF) { ctx.globalAlpha = 0.35; ctx.drawImage(hexB.c, 0, by * (hexB.c.height / h), hexB.c.width, bh * (hexB.c.height / h), 0, by, w, bh) }
      ctx.globalAlpha = 1
      // fumée
      for (const s of smokes) { s.y -= 0.35; s.x += 0.2; if (s.y < -s.r) { s.y = yF; s.x = rnd(w) } ctx.globalAlpha = 0.5 * clamp01((yF - s.y) / (h * 0.15)); dot(ctx, smoke, s.x, s.y, s.r) }
      ctx.globalAlpha = 1
      put(ctx, farF)
      // le mur de feu des Juges
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.5 + 0.06 * Math.sin(t * 0.1); dot(ctx, fireG, w * 0.5, yF, w * 0.6)
      for (const q of tongues) {
        const fl = 0.55 + 0.45 * Math.sin(t * 0.22 * q.s + q.p) * Math.sin(t * 0.09 + q.p)
        const r = h * 0.05 * q.s * (0.6 + fl * 0.6)
        ctx.globalAlpha = 0.45; ctx.drawImage(fireG, q.x - r, yF - r * 3, r * 2, r * 3.8)
        ctx.globalAlpha = 0.35; ctx.drawImage(hot, q.x - r * 0.45, yF - r * 1.5, r * 0.9, r * 2)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      put(ctx, nearF)
      // geais moqueurs
      ctx.fillStyle = '#0a0605'
      for (const j of jays) {
        j.x += j.v; j.p += 0.3
        if (j.x > w + 30) j.x = -30
        if (j.x < -30) j.x = w + 30
        const s = 8 * k + 3, fl = Math.sin(j.p) * s * 0.8, d = Math.sign(j.v)
        ctx.beginPath(); ctx.moveTo(j.x + d * s, j.y); ctx.lineTo(j.x - d * s * 0.2, j.y - fl); ctx.lineTo(j.x - d * s * 0.4, j.y + 1); ctx.lineTo(j.x - d * s * 1.1, j.y + s * 0.25); ctx.lineTo(j.x - d * s * 0.3, j.y + s * 0.2); ctx.closePath(); ctx.fill()
      }
      put(ctx, tree)
      // Katniss, arc bandé vers le dôme
      const fx = kx, fy = brY + h * 0.005, q = kh / 100
      const aim = Math.atan2(tgt[1] - (fy - 78 * q), tgt[0] - fx)
      const drawn = f < 300 ? clamp01(f / 120) : 0
      ctx.fillStyle = '#050302'; ctx.strokeStyle = '#050302'
      limb(ctx, [[fx + 6 * q, fy - 78 * q], [fx + 14 * q, fy - 96 * q]], 5 * q) // carquois
      for (let i = 0; i < 3; i++) limb(ctx, [[fx + (13 + i * 1.5) * q, fy - 95 * q], [fx + (15 + i * 2) * q, fy - 102 * q]], 1.2 * q)
      limb(ctx, [[fx - 2 * q, fy - 50 * q], [fx - 9 * q, fy - 26 * q], [fx - 13 * q, fy]], 8 * q)
      limb(ctx, [[fx + 3 * q, fy - 50 * q], [fx + 11 * q, fy - 28 * q], [fx + 10 * q, fy]], 8 * q)
      smooth(ctx, tf([[-8, -50], [8, -50], [9, -66], [8, -81], [-7, -81], [-9, -66]], fx, fy, q)); ctx.fill()
      ctx.beginPath(); ctx.arc(fx - 1 * q, fy - 88 * q, 6.5 * q, 0, TAU); ctx.fill()
      limb(ctx, [[fx + 3 * q, fy - 90 * q], [fx + 7 * q, fy - 78 * q], [fx + 6 * q, fy - 62 * q]], 2.6 * q) // la tresse
      const sx = fx - 4 * q, sy = fy - 77 * q, ca = Math.cos(aim), sa = Math.sin(aim)
      const hand = [sx + ca * 34 * q, sy + sa * 34 * q], pull = [sx + ca * (6 - 10 * drawn) * q, sy + sa * (6 - 10 * drawn) * q]
      limb(ctx, [[sx, sy], hand], 5 * q)
      limb(ctx, [[sx + 2 * q, sy + 2 * q], [sx - ca * 13 * q - sa * 4 * q, sy - sa * 13 * q + ca * 4 * q], pull], 4.8 * q)
      // l'arc
      const px = -sa, py = ca, R = 30 * q
      ctx.lineWidth = 2.4 * q
      ctx.beginPath(); ctx.moveTo(hand[0] + px * R - ca * 6 * q, hand[1] + py * R - sa * 6 * q); ctx.quadraticCurveTo(hand[0] + ca * 8 * q, hand[1] + sa * 8 * q, hand[0] - px * R - ca * 6 * q, hand[1] - py * R - sa * 6 * q); ctx.stroke()
      ctx.strokeStyle = 'rgba(255,200,140,0.5)'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(hand[0] + px * R - ca * 6 * q, hand[1] + py * R - sa * 6 * q); ctx.lineTo(...pull); ctx.lineTo(hand[0] - px * R - ca * 6 * q, hand[1] - py * R - sa * 6 * q); ctx.stroke()
      if (f < 300) {
        ctx.strokeStyle = '#050302'; ctx.lineWidth = 1.6 * q
        ctx.beginPath(); ctx.moveTo(...pull); ctx.lineTo(hand[0] + ca * 10 * q, hand[1] + sa * 10 * q); ctx.stroke()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.7 + 0.3 * Math.random(); dot(ctx, hot, hand[0] + ca * 10 * q, hand[1] + sa * 10 * q, 6 * q)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      }
      // le tir : la flèche enflammée file vers le dôme
      if (f === 300) arrow = { x: hand[0], y: hand[1], x0: hand[0], y0: hand[1], q: 0 }
      ctx.globalCompositeOperation = 'lighter'
      if (arrow) {
        arrow.q += 0.022
        const e = arrow.q
        arrow.x = arrow.x0 + (tgt[0] - arrow.x0) * e; arrow.y = arrow.y0 + (tgt[1] - arrow.y0) * e - Math.sin(e * Math.PI) * h * 0.06
        trail.push({ x: arrow.x, y: arrow.y, l: 20 })
        dot(ctx, hot, arrow.x, arrow.y, 7 * k + 3)
        if (e >= 1) {
          arrow = null
          const lines = []
          for (let i = 0; i < 7; i++) { const pts = [[tgt[0], tgt[1]]]; let x = tgt[0], y = tgt[1], a = rnd(TAU); for (let j = 0; j < 9; j++) { a += rnd(-0.7, 0.7); x += Math.cos(a) * 22 * k; y += Math.sin(a) * 22 * k; pts.push([x, y]) } lines.push(pts) }
          crack = { l: 70, lines }
        }
      }
      trail = trail.filter((p) => p.l-- > 0)
      for (const p of trail) { ctx.globalAlpha = p.l / 30; dot(ctx, fireG, p.x + rnd(-1, 1), p.y + rnd(-1, 1), 4 + p.l * 0.2) }
      // l'impact : le dôme se fissure en arcs électriques
      if (crack) {
        const a = crack.l / 70
        ctx.globalAlpha = a * 0.08; ctx.fillStyle = 'rgb(200,235,255)'; if (crack.l > 62) ctx.fillRect(0, 0, w, h)
        ctx.globalAlpha = a * 0.6; dot(ctx, arc, tgt[0], tgt[1], h * 0.12 * (1.4 - a * 0.4))
        ctx.globalAlpha = a; dot(ctx, whiteG, tgt[0], tgt[1], 10 * k + 4)
        ctx.strokeStyle = 'rgb(200,240,255)'
        for (const pts of crack.lines) {
          if (Math.random() < 0.3) continue
          ctx.lineWidth = 1.4; ctx.globalAlpha = a * rnd(0.5, 1)
          ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + rnd(-2, 2), y + rnd(-2, 2)) : ctx.moveTo(x, y))); ctx.stroke()
        }
        ctx.globalAlpha = a * 0.5
        ctx.drawImage(hexB.c, (tgt[0] - h * 0.2) * (hexB.c.width / w), (tgt[1] - h * 0.2) * (hexB.c.height / h), h * 0.4 * (hexB.c.width / w), h * 0.4 * (hexB.c.height / h), tgt[0] - h * 0.2, tgt[1] - h * 0.2, h * 0.4, h * 0.4)
        if (--crack.l <= 0) crack = null
      }
      // braises
      for (const e of embers) {
        e.y -= e.v; e.x += Math.sin(t * 0.03 + e.p) * 0.6
        if (e.y < -5) { e.y = yF + rnd(h * 0.2); e.x = rnd(w) }
        ctx.globalAlpha = (0.4 + 0.4 * Math.sin(t * 0.15 + e.p)) * clamp01(1 - (yF - e.y) / h); dot(ctx, ember, e.x, e.y, 2.6)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Titanic : nuit sans lune sur l'Atlantique Nord, le paquebot illuminé, l'iceberg ═════════════
function linerSprite(W) {
  const H = W * 0.24
  const S = mk(W, H)
  const g = S.g
  const P = (x, y) => [x * W, y * H]
  const lights = []
  // mâts et gréement
  g.strokeStyle = 'rgba(120,110,90,0.7)'; g.lineWidth = 1
  g.beginPath(); g.moveTo(...P(0.13, 0.6)); g.lineTo(...P(0.15, 0.02)); g.moveTo(...P(0.86, 0.6)); g.lineTo(...P(0.84, 0.02))
  g.moveTo(...P(0.15, 0.04)); g.lineTo(...P(0.84, 0.04)); g.moveTo(...P(0.15, 0.04)); g.lineTo(...P(0.02, 0.62)); g.moveTo(...P(0.84, 0.04)); g.lineTo(...P(0.98, 0.62))
  g.stroke()
  // cheminées chamois au sommet noir, inclinées
  for (let i = 0; i < 4; i++) {
    const x = 0.3 + i * 0.12
    poly(g, [P(x, 0.56), P(x + 0.012, 0.12), P(x + 0.062, 0.12), P(x + 0.05, 0.56)])
    g.fillStyle = '#7a5a2e'; g.fill()
    g.fillStyle = 'rgba(0,0,0,0.35)'; poly(g, [P(x + 0.035, 0.56), P(x + 0.047, 0.12), P(x + 0.062, 0.12), P(x + 0.05, 0.56)]); g.fill()
    g.fillStyle = '#0a0806'; poly(g, [P(x + 0.011, 0.12), P(x + 0.013, 0.2), P(x + 0.06, 0.2), P(x + 0.062, 0.12)]); g.fill()
  }
  // superstructure blanche
  g.fillStyle = '#c9c4b6'
  poly(g, [P(0.2, 0.72), P(0.2, 0.62), P(0.24, 0.56), P(0.8, 0.56), P(0.8, 0.72)]); g.fill()
  g.fillStyle = '#9d988b'; g.fillRect(...P(0.22, 0.66), 0.58 * W, 0.015 * H)
  // coque noire, liseré doré, étrave verticale, poupe arrondie
  g.fillStyle = '#050608'
  g.beginPath(); g.moveTo(...P(0.02, 0.62)); g.lineTo(...P(0.98, 0.6)); g.lineTo(...P(0.975, 0.98)); g.lineTo(...P(0.06, 0.98)); g.quadraticCurveTo(...P(0.0, 0.85), ...P(0.02, 0.62)); g.fill()
  g.fillStyle = '#d6c8a0'; g.fillRect(...P(0.03, 0.64), 0.95 * W, Math.max(1, 0.012 * H))
  g.fillStyle = '#4a0f0a'; g.fillRect(...P(0.06, 0.95), 0.915 * W, 0.03 * H)
  // hublots et ponts éclairés
  for (const [y, x0, x1, n] of [[0.6, 0.22, 0.8, 46], [0.68, 0.06, 0.95, 70], [0.76, 0.06, 0.96, 72], [0.84, 0.08, 0.95, 60]]) {
    for (let i = 0; i < n; i++) if (Math.random() < 0.85) lights.push([(x0 + ((x1 - x0) * i) / n) * W, y * H])
  }
  return { S, W, H, lights }
}
function bergSprite(W, H) {
  const S = mk(W, H * 1.6)
  const g = S.g
  const pts = [[0, H], [0.05, 0.82], [0.1, 0.7], [0.16, 0.73], [0.22, 0.48], [0.27, 0.34], [0.31, 0.4], [0.36, 0.2], [0.41, 0.05], [0.45, 0.12], [0.5, 0.26], [0.55, 0.2], [0.6, 0.24], [0.66, 0.46], [0.73, 0.5], [0.8, 0.47], [0.86, 0.66], [0.93, 0.8], [1, H]]
  const P = pts.map(([x, y], i) => [x * W, i === 0 || i === pts.length - 1 ? H : y * H])
  const gr = g.createLinearGradient(0, 0, W, 0)
  gr.addColorStop(0, '#8ea6c6'); gr.addColorStop(0.45, '#c8d8ee'); gr.addColorStop(1, '#4e6688')
  poly(g, P); g.fillStyle = gr; g.fill()
  // facettes
  g.save(); poly(g, P); g.clip()
  for (let i = 0; i < 60; i++) {
    const x = rnd(W), y = rnd(H * 0.05, H)
    g.fillStyle = Math.random() < 0.5 ? `rgba(255,255,255,${rnd(0.08, 0.25)})` : `rgba(30,50,90,${rnd(0.1, 0.3)})`
    const sz = W / 12
    poly(g, [[x, y], [x + rnd(-1, 1) * sz, y + rnd(0.5, 1.6) * sz], [x + rnd(-1, 1) * sz, y + rnd(0.5, 1.6) * sz]]); g.fill()
  }
  const sh = g.createLinearGradient(0, 0, 0, H)
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(10,25,50,0.55)')
  g.fillStyle = sh; g.fillRect(0, 0, W, H)
  g.restore()
  // reflet dans l'eau noire
  g.save(); g.translate(0, H); g.scale(1, -0.5); g.translate(0, -H)
  g.globalAlpha = 0.2; poly(g, P); g.fillStyle = '#8ea6c6'; g.fill()
  g.restore()
  return { S }
}

function titanicSetup(ctx, w, h) {
  const L = w > h
  const k = h / 900
  const yH = h * (L ? 0.58 : 0.6)
  // ── ciel : poussière d'étoiles et Voie lactée
  const sky = mk(w, yH)
  {
    const g = sky.g
    for (let i = 0; i < 900; i++) {
      const x = rnd(w), y = rnd(yH), q = Math.random()
      g.fillStyle = `rgba(${q < 0.2 ? '255,230,200' : q < 0.4 ? '190,210,255' : '240,245,255'},${rnd(0.2, 0.9) * (0.4 + 0.6 * (y / yH))})`
      const s = Math.random() < 0.06 ? 1.8 : rnd(0.5, 1.2)
      g.fillRect(x, y, s, s)
    }
    // la Voie lactée en diagonale (bas gauche → haut droite)
    for (let i = 0; i < 1600; i++) {
      const u = Math.random(), d = (Math.random() + Math.random() - 1) * h * 0.09
      const x = w * (0.15 + u * 0.95) + d * 0.6, y = yH * (1.0 - u * 0.95) + d
      g.fillStyle = `rgba(220,230,255,${rnd(0.15, 0.55)})`
      g.fillRect(x, y, rnd(0.4, 1.1), rnd(0.4, 1.1))
    }
    for (let i = 0; i < 40; i++) {
      const u = Math.random(), x = w * (0.15 + u * 0.95), y = yH * (1.0 - u * 0.95), r = rnd(30, 90) * k + 20
      const gr = g.createRadialGradient(x, y, 0, x, y, r)
      gr.addColorStop(0, 'rgba(150,170,220,0.06)'); gr.addColorStop(1, 'rgba(150,170,220,0)')
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2)
    }
    // zone calme en haut à gauche
    g.globalCompositeOperation = 'destination-out'
    const cg = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.45)
    cg.addColorStop(0, 'rgba(0,0,0,0.75)'); cg.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = cg; g.fillRect(0, 0, w, yH)
  }
  // ── mer d'huile
  const sea = mk(w, h - yH)
  {
    const g = sea.g
    const gr = g.createLinearGradient(0, 0, 0, sea.h)
    gr.addColorStop(0, '#0b1830'); gr.addColorStop(0.15, '#050c1a'); gr.addColorStop(1, '#01040a')
    g.fillStyle = gr; g.fillRect(0, 0, w, sea.h)
    for (let i = 0; i < 260; i++) {
      const y = Math.pow(Math.random(), 1.6) * sea.h, l = rnd(10, 60) * (0.3 + y / sea.h)
      g.fillStyle = `rgba(140,170,220,${rnd(0.03, 0.1)})`
      g.fillRect(rnd(w), y, l, 1)
    }
    g.fillStyle = 'rgba(150,180,230,0.25)'; g.fillRect(0, 0, w, 1)
  }
  const bW = Math.min(w * (L ? 0.3 : 0.55), h * 0.42), bH = bW * 0.55
  const berg = bergSprite(bW, bH)
  const bgX = w - bW * (L ? 0.92 : 0.8), bgY = yH - bH + bH * 0.04
  const sW = Math.min(w * (L ? 0.46 : 0.85), h * 0.75)
  const ship = linerSprite(sW)
  const sY = yH - ship.H * 0.9
  const warm = glow('255,210,140'), white = glow('255,255,245'), smokeG = glow('70,75,90'), starG = glow('220,235,255'), mistG = glow('110,130,170')
  const tw = Array.from({ length: 30 }, () => ({ x: rnd(w * 0.3, w), y: rnd(yH * 0.9), p: rnd(TAU) }))
  const glint = Array.from({ length: 70 }, () => ({ x: rnd(w), y: yH + Math.pow(Math.random(), 1.5) * (h - yH), p: rnd(TAU), l: rnd(6, 30) }))
  const smoke = []
  const mists = Array.from({ length: 8 }, () => ({ x: rnd(w), y: yH + rnd(-10, 30) * k, r: rnd(140, 260) * k, v: rnd(0.1, 0.25) }))
  const grain = grainLayer(0.06)
  let t = 0, shoot = null, nextShoot = 160, rocket = null, nextRocket = 240, burst = []
  let sx = w * (L ? 0.16 : -0.05)
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      put(ctx, sky)
      ctx.globalCompositeOperation = 'lighter'
      for (const s of tw) { ctx.globalAlpha = clamp01(0.3 + 0.7 * Math.sin(t * 0.06 + s.p)); dot(ctx, starG, s.x, s.y, 3.2) }
      // étoile filante
      if (!shoot && --nextShoot <= 0) shoot = { x: rnd(w * 0.45, w), y: rnd(h * 0.04, yH * 0.4), vx: -rnd(8, 12) * k - 3, vy: rnd(3, 5) * k + 1, l: 30 }
      if (shoot) {
        shoot.x += shoot.vx; shoot.y += shoot.vy
        const a = Math.sin((shoot.l / 30) * Math.PI)
        ctx.strokeStyle = `rgba(230,240,255,${0.7 * a})`; ctx.lineWidth = 1.3; ctx.globalAlpha = 1
        ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x - shoot.vx * 6, shoot.y - shoot.vy * 6); ctx.stroke()
        if (--shoot.l <= 0) { shoot = null; nextShoot = rnd(240, 520) }
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      put(ctx, sea, 0, yH)
      // scintillements sur l'eau
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = 'rgb(170,200,255)'
      for (const g of glint) { ctx.globalAlpha = clamp01(Math.sin(t * 0.05 + g.p)) * 0.25; ctx.fillRect(g.x + Math.sin(t * 0.02 + g.p) * 4, g.y, g.l, 1) }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // l'iceberg
      ctx.drawImage(berg.S.c, bgX, bgY, berg.S.w, berg.S.h)
      // le paquebot avance doucement vers l'iceberg
      sx += 0.12 * (w / 1000)
      if (sx > bgX - sW * 0.35) sx = -sW * 1.1
      // fumée des trois premières cheminées
      if (t % 4 === 0) for (let i = 0; i < 3; i++) smoke.push({ x: sx + sW * (0.33 + i * 0.12), y: sY + ship.H * 0.12, r: 4 * k + 2, l: 160 })
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i]
        s.x -= 0.45; s.y -= 0.18; s.r += 0.25
        if (--s.l < 0) { smoke.splice(i, 1); continue }
        ctx.globalAlpha = (s.l / 160) * 0.35; dot(ctx, smokeG, s.x, s.y, s.r)
      }
      ctx.globalAlpha = 1
      ctx.drawImage(ship.S.c, sx, sY, ship.W, ship.H)
      ctx.globalCompositeOperation = 'lighter'
      // hublots et leurs reflets tremblants
      for (let i = 0; i < ship.lights.length; i += 1) {
        const [lx, ly] = ship.lights[i]
        ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 0.05 + i)
        ctx.fillStyle = 'rgb(255,214,150)'
        ctx.fillRect(sx + lx, sY + ly, 1.4, 1.2)
        if (i % 3 === 0) {
          // reflet en tirets tremblés
          for (let j = 0; j < 4; j++) {
            ctx.globalAlpha = (0.16 - j * 0.035) * (0.6 + 0.4 * Math.sin(t * 0.15 + i * 1.7 + j))
            ctx.fillRect(sx + lx + Math.sin(t * 0.08 + i + j * 1.3) * 2.5, yH + ship.H * 0.14 + j * ship.H * 0.12 + (i % 4), 1.6 + j * 0.6, ship.H * 0.06)
          }
        }
      }
      ctx.globalAlpha = 0.18; dot(ctx, warm, sx + sW * 0.5, sY + ship.H * 0.7, sW * 0.4)
      // fusées de détresse blanches
      if (!rocket && --nextRocket <= 0) rocket = { x: sx + sW * rnd(0.3, 0.7), y: sY + ship.H * 0.5, top: yH * rnd(0.3, 0.45) }
      if (rocket) {
        rocket.y -= 5 * k + 2
        ctx.globalAlpha = 0.9; dot(ctx, white, rocket.x, rocket.y, 4)
        ctx.globalAlpha = 0.3; dot(ctx, white, rocket.x, rocket.y + 10, 6)
        if (rocket.y < rocket.top) {
          for (let i = 0; i < 36; i++) { const a = rnd(TAU), v = rnd(0.5, 2.6) * k + 0.4; burst.push({ x: rocket.x, y: rocket.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rnd(60, 110) }) }
          burst.flash = 10
          rocket = null; nextRocket = rnd(600, 1000)
        }
      }
      if (burst.flash > 0) { ctx.globalAlpha = burst.flash / 10 * 0.06; ctx.fillStyle = 'rgb(220,230,255)'; ctx.fillRect(0, 0, w, h); burst.flash-- }
      for (let i = burst.length - 1; i >= 0; i--) {
        const p = burst[i]
        p.x += p.vx; p.y += p.vy; p.vy += 0.02; p.vx *= 0.985
        if (--p.l < 0) { burst.splice(i, 1); continue }
        ctx.globalAlpha = Math.min(1, p.l / 40); dot(ctx, white, p.x, p.y, 3)
      }
      ctx.globalCompositeOperation = 'source-over'
      // nappes de brume sur l'eau
      for (const m of mists) { m.x += m.v; if (m.x - m.r > w) m.x = -m.r; ctx.globalAlpha = 0.06; dot(ctx, mistG, m.x, m.y, m.r) }
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

const SCENES = {
  vegas: ['r2-vegas', vegasSetup],
  maze: ['r2-maze', mazeSetup],
  stark: ['r2-stark', starkSetup],
  bond: ['r2-bond', bondSetup],
  silenthill: ['r2-silenthill', silentSetup],
  derry: ['r2-derry', derrySetup],
  killbill: ['r2-killbill', killbillSetup],
  panem: ['r2-panem', panemSetup],
  titanic: ['r2-titanic', titanicSetup],
}

export function renderR2(theme, animations) {
  switch (theme) {
    case 'vegas':
    case 'maze':
    case 'stark':
    case 'bond':
    case 'silenthill':
    case 'derry':
    case 'killbill':
    case 'panem':
    case 'titanic': {
      const [cls, setup] = SCENES[theme]
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className={`${cls}-sky`} />
          <CanvasLayer animate={animations} setup={setup} />
          <div className={`${cls}-vignette`} />
        </div>
      )
    }
    default:
      return null
  }
}
