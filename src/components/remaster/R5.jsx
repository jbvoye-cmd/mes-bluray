import CanvasLayer from '../CanvasLayer'
import { glow, dot, grainLayer } from '../ThemeBackdrop8'
import './r5.css'

// Remaster 2026, lot 5 : Man of Steel, 2012, The Phoenix Incident, 1917, American Sniper,
// Le Silence des agneaux, Prisoners, Creed, 28 jours plus tard, Heat

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)

// Canvas hors écran [canvas, contexte]
function cv(w, h) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d')]
}
// Chemin polygonal (liste de points)
function poly(g, pts, close = true) {
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  if (close) g.closePath()
}
// Nuage doux : halo aplati (sprite glow étiré)
const puff = (g, s, x, y, rx, ry) => g.drawImage(s, x - rx, y - ry, rx * 2, ry * 2)
// Ne recopie qu'une bande horizontale d'un calque plein écran (économise le remplissage)
function strip(ctx, c, y0, y1) {
  y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(c.height, Math.ceil(y1))
  if (y1 > y0) ctx.drawImage(c, 0, y0, c.width, y1 - y0, 0, y0, c.width, y1 - y0)
}

// ═════════════ Man of Steel : la stratosphère, la courbure de la Terre, Kal-El s'élance ═════════════
function drawSuperman(g, x, y, s, ang, t, lurch) {
  g.save()
  g.translate(x, y); g.rotate(ang); g.scale(s, s)
  const k = t * 0.14
  const w1 = Math.sin(k) * 0.08, w2 = Math.sin(k + 1.2) * 0.18, w3 = Math.sin(k + 2.3) * 0.3 * (1 + lurch)
  const len = 2.15 + lurch * 0.4
  // cape : large, évasée, qui claque au vent (liseré éclairé, puis rouge)
  const cape = (dx, dy) => {
    g.beginPath()
    g.moveTo(-0.4 + dx, -1.36 + dy)
    g.bezierCurveTo(-0.7 + w1 + dx, -0.5 + dy, -0.98 + w2 + dx, 0.6 + dy, -0.9 + w3 + dx, len + dy)
    g.quadraticCurveTo(-0.62 + w3 + dx, len - 0.18 + dy, -0.36 + w3 * 0.9 + dx, len + 0.08 + dy)
    g.quadraticCurveTo(-0.1 + w3 * 0.8 + dx, len - 0.12 + dy, 0.16 + w3 * 0.7 + dx, len + 0.14 + dy)
    g.quadraticCurveTo(0.4 + w3 * 0.6 + dx, len - 0.05 + dy, 0.66 + w3 * 0.5 + dx, len + 0.02 + dy)
    g.bezierCurveTo(0.8 + w2 + dx, 0.5 + dy, 0.62 + w1 + dx, -0.5 + dy, 0.4 + dx, -1.36 + dy)
    g.closePath()
  }
  cape(0.06, -0.02); g.fillStyle = 'rgba(255,150,110,0.8)'; g.fill()
  cape(0, 0)
  const cg = g.createLinearGradient(-0.8, 0, 0.8, 0)
  cg.addColorStop(0, '#2a0405'); cg.addColorStop(0.45, '#6a0c0d'); cg.addColorStop(0.8, '#9c1715'); cg.addColorStop(1, '#c8302a')
  g.fillStyle = cg; g.fill()
  // plis profonds
  for (const [f, a] of [[-0.45, 0.6], [-0.12, 0.45], [0.22, 0.5], [0.48, 0.3]]) {
    g.strokeStyle = `rgba(15,0,0,${a})`; g.lineWidth = 0.06
    g.beginPath(); g.moveTo(f * 0.4, -1.15)
    g.bezierCurveTo(f + w1, -0.2, f * 1.3 + w2 * 0.7, 0.9, f * 1.2 + w3 * 0.85, len - 0.04); g.stroke()
    g.strokeStyle = `rgba(255,120,100,${a * 0.25})`; g.lineWidth = 0.025
    g.beginPath(); g.moveTo(f * 0.4 + 0.06, -1.1)
    g.bezierCurveTo(f + w1 + 0.06, -0.2, f * 1.3 + w2 * 0.7 + 0.06, 0.9, f * 1.2 + w3 * 0.85 + 0.06, len - 0.08); g.stroke()
  }
  // corps : membres en traits arrondis (plus organiques), deux passes pour le liseré solaire
  g.lineCap = 'round'; g.lineJoin = 'round'
  const body = (dx, dy, col) => {
    g.fillStyle = col; g.strokeStyle = col
    g.beginPath(); g.ellipse(0.02 + dx, -1.64 + dy, 0.15, 0.18, 0.1, 0, TAU); g.fill() // tête
    g.beginPath() // torse en V, dorsaux larges
    g.moveTo(-0.1 + dx, -1.48 + dy); g.lineTo(-0.42 + dx, -1.36 + dy)
    g.quadraticCurveTo(-0.46 + dx, -1.0 + dy, -0.2 + dx, -0.56 + dy)
    g.lineTo(0.2 + dx, -0.56 + dy)
    g.quadraticCurveTo(0.46 + dx, -1.0 + dy, 0.42 + dx, -1.36 + dy)
    g.lineTo(0.1 + dx, -1.48 + dy); g.closePath(); g.fill()
    // bras levé, poing en avant
    g.lineWidth = 0.19
    g.beginPath(); g.moveTo(0.3 + dx, -1.3 + dy); g.quadraticCurveTo(0.42 + dx, -1.85 + dy, 0.26 + dx, -2.3 + dy); g.stroke()
    g.beginPath(); g.ellipse(0.24 + dx, -2.4 + dy, 0.12, 0.13, 0.2, 0, TAU); g.fill()
    // bras replié le long du corps
    g.lineWidth = 0.17
    g.beginPath(); g.moveTo(-0.34 + dx, -1.3 + dy); g.quadraticCurveTo(-0.56 + dx, -0.95 + dy, -0.42 + dx, -0.62 + dy); g.stroke()
    g.beginPath(); g.arc(-0.41 + dx, -0.58 + dy, 0.09, 0, TAU); g.fill()
    // jambes jointes qui traînent, pointes tendues
    g.lineWidth = 0.22
    g.beginPath(); g.moveTo(-0.1 + dx, -0.6 + dy); g.quadraticCurveTo(-0.16 + dx, 0.2 + dy, -0.12 + dx, 1.02 + dy); g.stroke()
    g.lineWidth = 0.21
    g.beginPath(); g.moveTo(0.11 + dx, -0.6 + dy); g.quadraticCurveTo(0.14 + dx, 0.25 + dy, 0.04 + dx, 1.08 + dy); g.stroke()
  }
  body(0.05, -0.025, 'rgba(255,218,176,0.9)')
  body(0, 0, '#0a162c')
  // modelé bleu du costume (pectoraux, épaule éclairée)
  g.fillStyle = 'rgba(80,125,190,0.35)'
  g.beginPath(); g.ellipse(0.14, -1.2, 0.14, 0.2, 0.3, 0, TAU); g.fill()
  // cheveux
  g.fillStyle = '#04070e'; g.beginPath(); g.ellipse(0.0, -1.74, 0.15, 0.1, 0.1, Math.PI, 0); g.fill()
  // ceinture et bottes rouges
  g.strokeStyle = '#8a1514'; g.lineWidth = 0.07
  g.beginPath(); g.moveTo(-0.21, -0.6); g.lineTo(0.21, -0.6); g.stroke()
  g.lineWidth = 0.2
  g.beginPath(); g.moveTo(-0.14, 0.62); g.lineTo(-0.12, 1.02); g.stroke()
  g.beginPath(); g.moveTo(0.11, 0.66); g.lineTo(0.04, 1.08); g.stroke()
  g.strokeStyle = 'rgba(255,170,140,0.5)'; g.lineWidth = 0.03
  g.beginPath(); g.moveTo(-0.04, 0.64); g.lineTo(-0.03, 1.0); g.moveTo(0.19, 0.68); g.lineTo(0.13, 1.06); g.stroke()
  g.restore()
}

function steelSetup(ctx, w, h) {
  const land = w > h, big = Math.max(w, h), m = Math.min(w, h)
  const sunX = w * (land ? 0.84 : 0.88), sunY = h * (land ? 0.16 : 0.13)
  // ciel profond : étoiles visibles à cette altitude
  const [stars, sg] = cv(w, h)
  for (let i = 0; i < 160; i++) {
    const y = h * Math.pow(Math.random(), 1.8) * 0.5
    sg.fillStyle = `rgba(220,232,255,${rnd(0.15, 0.6) * (1 - y / (h * 0.5))})`
    sg.fillRect(rnd(w), y, rnd(0.6, 1.5), rnd(0.6, 1.5))
  }
  // rayons divins autour du soleil (pré-rendus, tournent lentement)
  const D = Math.round(big * 1.3)
  const [rays, rg] = cv(D, D)
  rg.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 22; i++) {
    const a = rnd(TAU), sp = rnd(0.008, 0.04), L = D * rnd(0.3, 0.5)
    const gr = rg.createLinearGradient(D / 2, D / 2, D / 2 + Math.cos(a) * L, D / 2 + Math.sin(a) * L)
    gr.addColorStop(0, `rgba(255,236,205,${rnd(0.05, 0.12)})`); gr.addColorStop(1, 'rgba(255,236,205,0)')
    rg.fillStyle = gr
    poly(rg, [[D / 2, D / 2], [D / 2 + Math.cos(a - sp) * L, D / 2 + Math.sin(a - sp) * L], [D / 2 + Math.cos(a + sp) * L, D / 2 + Math.sin(a + sp) * L]]); rg.fill()
  }
  // la Terre : limbe atmosphérique (courbure)
  const top = h * (land ? 0.64 : 0.7), R = big * 2.2, ecx = w * 0.4, ecy = top + R
  const [earth, eg] = cv(w, h)
  const eb = eg.createLinearGradient(0, top, 0, h)
  eb.addColorStop(0, '#2c5a8c'); eb.addColorStop(0.25, '#16345a'); eb.addColorStop(1, '#040912')
  eg.fillStyle = eb
  eg.beginPath(); eg.arc(ecx, ecy, R, 0, TAU); eg.fill()
  eg.globalCompositeOperation = 'lighter'
  for (const [lw, al, col] of [[h * 0.16, 0.05, '110,170,255'], [h * 0.06, 0.1, '140,195,255'], [h * 0.018, 0.22, '190,225,255'], [2.2, 0.75, '235,248,255']]) {
    eg.lineWidth = lw; eg.strokeStyle = `rgba(${col},${al})`
    eg.beginPath(); eg.arc(ecx, ecy, R + lw * 0.25, Math.PI * 1.2, Math.PI * 1.8); eg.stroke()
  }
  // lueur dorée du limbe côté soleil
  const lg = eg.createRadialGradient(sunX, top, 0, sunX, top, w * 0.5)
  lg.addColorStop(0, 'rgba(255,200,140,0.35)'); lg.addColorStop(1, 'rgba(255,200,140,0)')
  eg.fillStyle = lg; eg.fillRect(0, top - h * 0.12, w, h * 0.3)
  // mer de nuages (deux largeurs, défile)
  const CW = Math.round(w * 2), CH = Math.round(h - top + R * 0.02 + 10)
  const [clouds, cg] = cv(CW, CH)
  const cloudW = glow('225,236,250'), cloudS = glow('40,70,110'), cloudG = glow('255,215,170')
  for (let i = 0; i < 420; i++) {
    const yy = CH * Math.pow(Math.random(), 1.3)
    const r = (6 + (yy / CH) * 60) * (m / 800 + 0.4) * rnd(0.6, 1.4)
    const x = rnd(CW)
    for (const ox of [0, -CW, CW]) {
      if (x + ox < -r * 2 || x + ox > CW + r * 2) continue
      cg.globalAlpha = 0.5; puff(cg, cloudS, x + ox, yy + r * 0.25, r * 1.8, r * 0.6)
      cg.globalAlpha = rnd(0.25, 0.55); puff(cg, cloudW, x + ox, yy, r * 1.6, r * 0.5)
      if (x > CW * 0.55) { cg.globalAlpha = 0.18; puff(cg, cloudG, x + ox, yy - r * 0.15, r * 1.2, r * 0.3) }
    }
  }
  cg.globalAlpha = 1
  const hero = { x: w * (land ? 0.7 : 0.68), y: h * (land ? 0.47 : 0.5), s: m * (land ? 0.075 : 0.07), ang: 0.55 }
  const hd = { x: Math.sin(hero.ang), y: -Math.cos(hero.ang) }
  const sunG = glow('255,232,196'), core = glow('255,252,240'), blue = glow('150,200,255'), red = glow('255,90,70'), wht = glow('235,245,255')
  const streaks = Array.from({ length: 70 }, () => ({ x: rnd(w), y: rnd(h), l: rnd(20, 90), v: rnd(10, 26), a: rnd(0.05, 0.18) }))
  const motes = Array.from({ length: 50 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(0.8, 2.2), v: rnd(0.4, 1.4), p: rnd(TAU) }))
  const grain = grainLayer(0.05)
  let t = 0, boom = null, next = 220, lurch = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 0.01)
      strip(ctx, stars, 0, h * 0.5)
      // soleil, rayons, flare anamorphique
      ctx.globalCompositeOperation = 'lighter'
      ctx.save(); ctx.translate(sunX, sunY); ctx.rotate(t * 0.0006)
      ctx.globalAlpha = 0.75 + 0.15 * Math.sin(t * 0.013)
      ctx.drawImage(rays, -D / 2, -D / 2)
      ctx.restore()
      ctx.globalAlpha = 0.4; dot(ctx, sunG, sunX, sunY, big * 0.32)
      ctx.globalAlpha = 0.9; dot(ctx, core, sunX, sunY, big * 0.05)
      ctx.globalAlpha = 0.45 + 0.1 * Math.sin(t * 0.02)
      ctx.drawImage(blue, sunX - w * 0.55, sunY - 3, w * 1.1, 6)
      ctx.globalAlpha = 0.25; ctx.drawImage(blue, sunX - 2, sunY - h * 0.2, 4, h * 0.4)
      // fantômes d'objectif le long de l'axe soleil → centre
      const fx = w * 0.55 - sunX, fy = h * 0.6 - sunY
      for (const [f, r, a, s] of [[0.35, 18, 0.1, blue], [0.6, 40, 0.06, sunG], [0.85, 10, 0.14, red], [1.1, 70, 0.04, blue]]) {
        ctx.globalAlpha = a; dot(ctx, s, sunX + fx * f, sunY + fy * f, r * (m / 800 + 0.5))
      }
      ctx.globalCompositeOperation = 'source-over'
      // Terre et nuages qui défilent sous lui
      ctx.globalAlpha = 1
      strip(ctx, earth, top - h * 0.18, h)
      ctx.save()
      ctx.beginPath(); ctx.arc(ecx, ecy, R - 1, 0, TAU); ctx.clip()
      const off = (t * 0.35) % CW
      ctx.globalAlpha = 0.85
      ctx.drawImage(clouds, -off, top - 4)
      ctx.drawImage(clouds, CW - off, top - 4)
      ctx.restore()
      // vent relatif : traînées de vitesse
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'; ctx.lineWidth = 1.2
      const sp = 1 + lurch * 2.5
      for (const p of streaks) {
        p.x -= hd.x * p.v * sp; p.y -= hd.y * p.v * sp
        if (p.x < -100 || p.y > h + 100) {
          if (Math.random() < 0.6) { p.x = rnd(w * 0.2, w * 1.3); p.y = -40 } else { p.x = w + 40; p.y = rnd(h) }
        }
        ctx.strokeStyle = `rgba(200,225,255,${p.a})`
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + hd.x * p.l * sp, p.y + hd.y * p.l * sp); ctx.stroke()
      }
      for (const d of motes) {
        d.x -= hd.x * d.v; d.y -= hd.y * d.v
        if (d.y > h + 5) { d.y = -5; d.x = rnd(w) }
        if (d.x < -5) d.x = w + 5
        ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 0.06 + d.p); dot(ctx, wht, d.x, d.y, d.r * 3)
      }
      // halo de chaleur autour du héros
      const bob = Math.sin(t * 0.025) * hero.s * 0.08
      const hx = hero.x + hd.x * lurch * hero.s * 0.6, hy = hero.y + bob + hd.y * lurch * hero.s * 0.6
      ctx.globalAlpha = 0.18 + lurch * 0.3; dot(ctx, sunG, hx, hy - hero.s, hero.s * 3)
      // onde de choc (mur du son)
      if (--next <= 0 && !boom) { boom = { l: 0 }; next = Math.round(rnd(300, 520)) }
      if (boom) {
        boom.l++
        const p = boom.l / 55, rr = hero.s * (0.8 + p * 9)
        lurch = Math.max(0, 1 - p * 1.4)
        ctx.save(); ctx.translate(hx - hd.x * hero.s * 0.4, hy - hd.y * hero.s * 0.4); ctx.rotate(hero.ang)
        for (const [lw, a] of [[hero.s * 0.5, 0.06], [hero.s * 0.15, 0.16], [2, 0.5]]) {
          ctx.lineWidth = lw * (1 - p * 0.6); ctx.strokeStyle = `rgba(215,235,255,${a * (1 - p)})`
          ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * 0.26, 0, 0, TAU); ctx.stroke()
        }
        // cône de condensation
        ctx.globalAlpha = 0.35 * (1 - p)
        ctx.drawImage(wht, -hero.s * 1.4, -hero.s * 1.2, hero.s * 2.8, hero.s * 3.6)
        ctx.restore()
        if (boom.l < 6) { ctx.globalAlpha = 0.06 * (1 - boom.l / 6); ctx.fillStyle = '#dfeaff'; ctx.fillRect(0, 0, w, h) }
        if (boom.l > 55) boom = null
      } else lurch *= 0.9
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      drawSuperman(ctx, hx, hy, hero.s, hero.ang, t, lurch)
      grain(ctx, w, h)
    },
  }
}

// ═════════════ 2012 : la fin du monde — Los Angeles s'effondre, le supervolcan explose ═════════════
function towerSprite(W, H, warm) {
  const [c, g] = cv(W, H)
  const gr = g.createLinearGradient(0, 0, W, 0)
  gr.addColorStop(0, '#120a07'); gr.addColorStop(0.7, '#221410'); gr.addColorStop(1, warm ? '#5a2a14' : '#2a1a12')
  g.fillStyle = gr
  g.fillRect(0, H * 0.04, W, H)
  g.fillRect(W * 0.2, 0, W * 0.6, H * 0.05)
  g.fillRect(W * 0.48, -2, W * 0.04, H * 0.04)
  // fenêtres : rangées, certaines encore allumées
  for (let y = H * 0.08; y < H - 6; y += 7) {
    for (let x = W * 0.1; x < W * 0.9; x += 6) {
      const r = Math.random()
      g.fillStyle = r < 0.12 ? `rgba(255,170,80,${rnd(0.4, 0.9)})` : r < 0.5 ? 'rgba(80,50,35,0.6)' : 'rgba(30,18,12,0.7)'
      g.fillRect(x, y, 3, 4)
    }
  }
  g.fillStyle = 'rgba(255,150,70,0.5)'; g.fillRect(W - 2, H * 0.04, 2, H)
  return c
}

function y2012Setup(ctx, w, h) {
  const land = w > h, m = Math.min(w, h)
  const hz = h * (land ? 0.54 : 0.56)
  const vx = w * (land ? 0.6 : 0.64), vTop = hz - h * (land ? 0.2 : 0.15), vW = w * (land ? 0.26 : 0.4)
  // plan lointain : chaîne de montagnes + supervolcan avec coulées de lave
  const [back, bg] = cv(w, h)
  bg.fillStyle = '#3a1e14'
  bg.beginPath(); bg.moveTo(0, hz)
  for (let x = 0; x <= w; x += 20) bg.lineTo(x, hz - h * 0.06 - Math.sin(x * 0.01) * h * 0.02 - rnd(h * 0.015))
  bg.lineTo(w, hz); bg.fill()
  const vg = bg.createLinearGradient(0, vTop, 0, hz)
  vg.addColorStop(0, '#2a140c'); vg.addColorStop(1, '#1a0c08')
  bg.fillStyle = vg
  poly(bg, [[vx - vW, hz], [vx - vW * 0.25, vTop + h * 0.02], [vx - vW * 0.08, vTop], [vx + vW * 0.1, vTop + h * 0.006], [vx + vW * 0.28, vTop + h * 0.025], [vx + vW, hz]]); bg.fill()
  bg.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 7; i++) {
    let x = vx + rnd(-vW * 0.08, vW * 0.1), y = vTop + 2
    bg.beginPath(); bg.moveTo(x, y)
    const dir = Math.random() < 0.5 ? -1 : 1
    while (y < hz - 4) { y += rnd(4, 10); x += dir * rnd(1, 7) + rnd(-3, 3); bg.lineTo(x, y) }
    for (const [lw, a] of [[9, 0.05], [3.5, 0.16], [1.2, 0.45]]) { bg.lineWidth = lw; bg.strokeStyle = `rgba(255,${90 + a * 160},30,${a})`; bg.stroke() }
  }
  bg.globalCompositeOperation = 'source-over'
  // Los Angeles : la ligne d'immeubles (plan moyen)
  const skyH = h * 0.26
  bg.fillStyle = '#0e0806'
  let x = -5
  const slots = []
  while (x < w) {
    const bw = rnd(14, 40) * (m / 700 + 0.5), bh = skyH * rnd(0.2, 0.7)
    bg.fillStyle = '#0e0806'; bg.fillRect(x, hz + h * 0.04 - bh, bw, bh + h)
    for (let yy = hz + h * 0.04 - bh + 4; yy < hz + h * 0.04; yy += 6) {
      for (let xx = x + 2; xx < x + bw - 3; xx += 5) if (Math.random() < 0.08) { bg.fillStyle = `rgba(255,150,70,${rnd(0.3, 0.7)})`; bg.fillRect(xx, yy, 2, 3) }
    }
    if (bh > skyH * 0.5) slots.push(x)
    x += bw + rnd(0, 4)
  }
  // incendies dans la ville (lueurs fixes)
  bg.globalCompositeOperation = 'lighter'
  const fire = glow('255,110,30')
  for (let i = 0; i < 6; i++) { bg.globalAlpha = rnd(0.2, 0.45); dot(bg, fire, rnd(w), hz + h * rnd(0.0, 0.04), rnd(20, 60)) }
  bg.globalAlpha = 1; bg.globalCompositeOperation = 'source-over'
  // deux gratte-ciel qui basculent dans la faille
  const base = hz + h * 0.05
  const towers = [
    { x: w * (land ? 0.74 : 0.7), W: m * 0.07, H: h * (land ? 0.42 : 0.34), dir: -1 },
    { x: w * (land ? 0.88 : 0.9), W: m * 0.055, H: h * (land ? 0.32 : 0.26), dir: 1 },
  ].map((o, i) => ({ ...o, c: towerSprite(o.W, o.H, true), k: i * 0.45, v: rnd(0.0016, 0.0024) }))
  // premier plan : dalle d'asphalte fendue, faille de lave
  const fy = hz + h * (land ? 0.2 : 0.2)
  const crack = []
  for (let xx = -10; xx <= w + 10; xx += w / 18) crack.push([xx, fy + rnd(-h * 0.02, h * 0.02), rnd(2, 8) * (m / 700 + 0.5)])
  const [front, fg] = cv(w, h)
  // intérieur de la faille (lave), sous les dalles
  const lgr = fg.createLinearGradient(0, fy - 20, 0, fy + 20)
  lgr.addColorStop(0, '#ffc860'); lgr.addColorStop(0.5, '#e8500f'); lgr.addColorStop(1, '#5a0c02')
  fg.fillStyle = lgr
  poly(fg, [...crack.map(([a, b, c]) => [a, b - c]), ...crack.slice().reverse().map(([a, b, c]) => [a, b + c + 6])]); fg.fill()
  fg.fillStyle = '#0a0605'
  poly(fg, [[0, base], [w, base], ...crack.slice().reverse().map(([a, b, c]) => [a, b - c])]); fg.fill()
  // asphalte : marquage au sol et fissures secondaires
  fg.strokeStyle = 'rgba(120,90,60,0.25)'; fg.lineWidth = 3; fg.setLineDash([24, 18])
  fg.beginPath(); fg.moveTo(0, base + (fy - base) * 0.5); fg.lineTo(w, base + (fy - base) * 0.45); fg.stroke(); fg.setLineDash([])
  // bord supérieur de la dalle éclairé par la lave
  fg.strokeStyle = 'rgba(255,120,40,0.55)'; fg.lineWidth = 1.5
  poly(fg, crack.map(([a, b, c]) => [a, b - c]), false); fg.stroke()
  // dalle inférieure, affaissée
  fg.fillStyle = '#080504'
  poly(fg, [[0, h], ...crack.map(([a, b, c]) => [a, b + c + 6]), [w, h]]); fg.fill()
  fg.strokeStyle = 'rgba(255,90,30,0.4)'
  poly(fg, crack.map(([a, b, c]) => [a, b + c + 6]), false); fg.stroke()
  for (let i = 0; i < 9; i++) {
    let cx = rnd(w), cy = fy + rnd(-h * 0.08, -h * 0.02)
    fg.strokeStyle = 'rgba(255,100,40,0.25)'; fg.lineWidth = 1
    fg.beginPath(); fg.moveTo(cx, cy)
    for (let j = 0; j < 5; j++) { cx += rnd(-20, 20); cy -= rnd(4, 14); fg.lineTo(cx, cy) }
    fg.stroke()
  }
  const smoke = glow('78,58,50'), lit = glow('255,120,40'), ember = glow('255,170,70'), hot = glow('255,220,150')
  const backY = Math.max(0, Math.min(vTop, hz - h * 0.2) - 6)
  const plume = Array.from({ length: 24 }, () => ({ age: rnd(1), x: 0, y: 0, vx: 0, vy: 0, life: rnd(260, 400) }))
  plume.forEach((p) => { p.x = vx + rnd(-10, 10) + p.age * 60; p.y = vTop - p.age * h * 0.5; p.age *= p.life; p.vx = rnd(-0.2, 0.6); p.vy = -1.2 })
  const bombs = Array.from({ length: 12 }, () => ({ x: vx, y: vTop, vx: 0, vy: 0, px: vx, py: vTop, l: 0 }))
  const ash = Array.from({ length: 110 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.4, 1.4), r: rnd(0.8, 2.2), p: rnd(TAU) }))
  const embers = Array.from({ length: 60 }, () => ({ x: rnd(w), y: rnd(fy - h * 0.3, h), v: rnd(0.4, 1.6), p: rnd(TAU), r: rnd(1, 2.5) }))
  const dust = []
  const grain = grainLayer(0.07, true)
  let t = 0, quake = 0, nextQ = 160, plane = null, nextP = 260, bolt = null
  const boltG = glow('190,200,255'), navG = glow('255,60,40')
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      if (--nextQ <= 0) { quake = 70; nextQ = Math.round(rnd(380, 620)) }
      const q = quake > 0 ? (quake-- / 70) : 0
      ctx.save()
      if (q) ctx.translate(rnd(-1, 1) * 5 * q, rnd(-1, 1) * 4 * q)
      // lueur du supervolcan
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.35 + 0.1 * Math.sin(t * 0.05) + q * 0.2
      dot(ctx, lit, vx, vTop, h * 0.3)
      ctx.globalCompositeOperation = 'source-over'
      // panache de cendres
      for (const p of plume) {
        p.age++
        if (p.age > p.life) { p.age = 0; p.x = vx + rnd(-8, 8); p.y = vTop; p.vx = rnd(-0.2, 0.6); p.vy = -rnd(1.6, 2.6) }
        p.x += p.vx + 0.25 + Math.max(0, p.age / p.life - 0.4) * (p.vx > 0.2 ? 2 : -2); p.y += p.vy; p.vy *= 0.992
        const k = p.age / p.life, r = (16 + k * h * 0.2) * (m / 800 + 0.5)
        ctx.globalAlpha = 0.6 * (1 - k * 0.5); dot(ctx, smoke, p.x, p.y, r)
        if (k < 0.6) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.26 * (1 - k / 0.6) + 0.04; dot(ctx, lit, p.x, p.y + r * 0.35, r * 0.75); ctx.globalCompositeOperation = 'source-over' }
      }
      // éclairs volcaniques dans le panache
      if (!bolt && Math.random() < 0.012 + q * 0.05) {
        const pts = []; let bx = vx + rnd(-vW * 0.3, vW * 0.3), by = vTop - h * rnd(0.18, 0.32)
        for (let i = 0; i < 9; i++) { pts.push([bx, by]); bx += rnd(-12, 12); by += rnd(6, 14) * (h / 700) }
        bolt = { pts, l: 8 }
      }
      if (bolt) {
        ctx.globalCompositeOperation = 'lighter'
        for (const [lw, a] of [[6, 0.12], [2.5, 0.4], [1, 0.95]]) { ctx.lineWidth = lw; ctx.strokeStyle = `rgba(200,210,255,${a * (bolt.l % 3 ? 1 : 0.4)})`; poly(ctx, bolt.pts, false); ctx.stroke() }
        ctx.globalAlpha = 0.3; dot(ctx, boltG, bolt.pts[4][0], bolt.pts[4][1], h * 0.12)
        ctx.globalCompositeOperation = 'source-over'
        if (--bolt.l <= 0) bolt = null
      }
      ctx.globalAlpha = 1
      strip(ctx, back, backY, h)
      // bombes de lave (paraboles)
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'
      for (const b of bombs) {
        if (b.l <= 0) { if (Math.random() < 0.02 + q * 0.2) { b.x = b.px = vx + rnd(-6, 6); b.y = b.py = vTop; b.vx = rnd(-3, 3) * (m / 700); b.vy = -rnd(3, 6) * (m / 700); b.l = 90 } continue }
        b.px = b.x; b.py = b.y; b.x += b.vx; b.y += b.vy; b.vy += 0.09 * (m / 700); b.l--
        if (b.y > hz) b.l = 0
        for (let j = 5; j >= 0; j--) { ctx.globalAlpha = 0.6 * (1 - j / 6); dot(ctx, j ? lit : hot, b.x - b.vx * j * 1.2, b.y - b.vy * j * 1.2, 6 - j * 0.6) }
        ctx.globalAlpha = 1
      }
      ctx.globalCompositeOperation = 'source-over'
      // un petit bimoteur se faufile entre les tours
      if (!plane && --nextP <= 0) plane = { x: -60, y: h * rnd(0.42, 0.52), v: w / 320 }
      if (plane) {
        plane.x += plane.v
        const s = m * 0.018, bank = Math.sin(plane.x * 0.01) * 0.15
        ctx.save(); ctx.translate(plane.x, plane.y + Math.sin(plane.x * 0.012) * 10); ctx.rotate(bank)
        ctx.fillStyle = '#0c0705'
        ctx.beginPath(); ctx.ellipse(0, 0, s * 2.2, s * 0.32, 0, 0, TAU); ctx.fill()
        poly(ctx, [[-s * 0.3, 0], [s * 0.5, -s * 0.15], [s * 0.2, s * 1.4], [-s * 0.4, s * 1.4]]); ctx.fill()
        poly(ctx, [[-s * 2, 0], [-s * 2.4, -s * 0.9], [-s * 1.9, -s * 0.9], [-s * 1.5, 0]]); ctx.fill()
        ctx.restore()
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.4 * (t % 20 < 3)
        dot(ctx, navG, plane.x - s * 0.2, plane.y + s * 1.4 + Math.sin(plane.x * 0.012) * 10, 4)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        if (plane.x > w + 80) { plane = null; nextP = Math.round(rnd(500, 800)) }
      }
      // tours qui basculent
      ctx.save()
      ctx.beginPath(); ctx.rect(0, 0, w, base + 2); ctx.clip()
      for (const tw of towers) {
        tw.k += tw.v * (1 + q * 3)
        if (tw.k > 1.15) tw.k = 0
        const k = clamp(tw.k, 0, 1), tilt = Math.pow(k, 2.2) * 0.7 * tw.dir, sink = Math.pow(k, 2.6) * tw.H * 0.9
        const fade = tw.k < 0.06 ? tw.k / 0.06 : tw.k > 1 ? 1 - (tw.k - 1) / 0.15 : 1
        ctx.save(); ctx.globalAlpha = fade
        ctx.translate(tw.x, base + sink); ctx.rotate(tilt)
        ctx.drawImage(tw.c, -tw.W / 2, -tw.H)
        ctx.restore()
        if (k > 0.3 && k < 1 && Math.random() < 0.3 && dust.length < 20) dust.push({ x: tw.x + rnd(-tw.W, tw.W), y: base, r: rnd(10, 30), l: 80, vx: rnd(-0.6, 0.6) })
      }
      ctx.restore()
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i]
        d.x += d.vx; d.y -= 0.4; d.r += 0.6
        ctx.globalAlpha = (d.l / 80) * 0.45; dot(ctx, smoke, d.x, d.y, d.r)
        if (--d.l <= 0) dust.splice(i, 1)
      }
      ctx.globalAlpha = 1
      // faille de lave et premier plan
      strip(ctx, front, base, h)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < crack.length; i += 2) {
        const [cx, cy] = crack[i]
        ctx.globalAlpha = 0.18 + 0.12 * Math.sin(t * 0.07 + i) + q * 0.25; dot(ctx, lit, cx, cy, h * 0.08)
      }
      // cendres et braises
      for (const e of embers) {
        e.y -= e.v; e.x += Math.sin(t * 0.03 + e.p) * 0.6
        if (e.y < h * 0.2) { e.y = h + 5; e.x = rnd(w) }
        ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 0.2 + e.p); dot(ctx, ember, e.x, e.y, e.r * 2.5)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'rgba(150,130,120,0.5)'
      for (const a of ash) {
        a.y += a.v; a.x += 0.5 + Math.sin(t * 0.02 + a.p) * 0.4
        if (a.y > h) { a.y = -4; a.x = rnd(w) }
        if (a.x > w) a.x = 0
        ctx.fillRect(a.x, a.y, a.r, a.r)
      }
      ctx.restore()
      if (q > 0.85) { ctx.globalAlpha = 0.05; ctx.fillStyle = '#ff8a3d'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1 }
      grain(ctx, w, h)
    },
  }
}

// ═════════════ The Phoenix Incident : les lumières de Phoenix au-dessus du désert d'Arizona ═════════════
function saguaro(g, x, y, H, col) {
  const W = H * 0.13
  g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'
  g.beginPath(); g.roundRect(x - W / 2, y - H, W, H + 2, W / 2); g.fill()
  // bras recourbés vers le haut
  g.lineWidth = W * 0.8
  for (const [side, hy, len, up] of [[-1, 0.55, 0.32, 0.3], [1, 0.42, 0.28, 0.25], [1, 0.7, 0.2, 0.18]]) {
    if (len === 0.2 && Math.random() < 0.5) continue
    const sx = x + side * W * 0.3, sy = y - H * hy
    g.beginPath(); g.moveTo(sx, sy)
    g.quadraticCurveTo(x + side * H * len, sy, x + side * H * len, sy - H * up)
    g.lineTo(x + side * H * len, sy - H * (up + 0.12)); g.stroke()
  }
}

function phoenixSetup(ctx, w, h) {
  const land = w > h, m = Math.min(w, h)
  const hz = h * (land ? 0.58 : 0.6)
  // ciel : étoiles, voie lactée, lueur de la ville à l'horizon
  const [sky, sg] = cv(w, h)
  for (let i = 0; i < 520; i++) {
    const y = rnd(hz)
    sg.fillStyle = `rgba(${rnd() < 0.2 ? '255,220,190' : '215,225,255'},${rnd(0.1, 0.75) * (0.4 + 0.6 * (1 - y / hz))})`
    const s = Math.random() < 0.05 ? 2 : rnd(0.6, 1.3)
    sg.fillRect(rnd(w), y, s, s)
  }
  // voie lactée : bande diagonale de poussière d'étoiles (côté droit)
  const mw = glow('150,160,210')
  for (let i = 0; i < 900; i++) {
    const k = Math.random(), x = w * (0.45 + k * 0.6) + rnd(-1, 1) * w * 0.06, y = hz * (1.05 - k * 1.1) + rnd(-1, 1) * h * 0.05
    if (Math.random() < 0.08) { sg.globalAlpha = 0.03; dot(sg, mw, x, y, rnd(20, 50)) }
    sg.globalAlpha = rnd(0.2, 0.6); sg.fillStyle = '#dfe4ff'; sg.fillRect(x, y, 0.8, 0.8)
  }
  sg.globalAlpha = 1
  const cityG = sg.createRadialGradient(w * 0.2, hz, 0, w * 0.2, hz, w * 0.5)
  cityG.addColorStop(0, 'rgba(255,150,70,0.35)'); cityG.addColorStop(0.4, 'rgba(160,80,60,0.12)'); cityG.addColorStop(1, 'rgba(60,30,40,0)')
  sg.fillStyle = cityG; sg.fillRect(0, hz - h * 0.4, w, h * 0.4)
  // montagnes lointaines (Estrella) et mesa plus proche
  const [land2, lg] = cv(w, h)
  lg.fillStyle = '#121626'
  lg.beginPath(); lg.moveTo(0, hz)
  for (let x = 0; x <= w + 10; x += 10) lg.lineTo(x, hz - h * 0.05 - Math.abs(Math.sin(x * 0.006 + 1)) * h * 0.06 - rnd(h * 0.006))
  lg.lineTo(w, hz); lg.fill()
  // lueurs de la ville au pied des montagnes
  for (let i = 0; i < 160; i++) {
    const x = rnd(w * 0.55)
    lg.fillStyle = `rgba(255,${rnd(150, 210)},${rnd(80, 140)},${rnd(0.3, 0.8) * (1 - x / (w * 0.55))})`
    lg.fillRect(x, hz - rnd(0, h * 0.008), 1.4, 1.4)
  }
  lg.fillStyle = '#0a0c14'
  poly(lg, [[w * 0.42, hz + 2], [w * 0.5, hz - h * 0.05], [w * 0.53, hz - h * 0.085], [w * 0.68, hz - h * 0.085], [w * 0.71, hz - h * 0.06], [w * 0.78, hz - h * 0.03], [w * 0.92, hz - h * 0.02], [w, hz - h * 0.04], [w, hz + 2]]); lg.fill()
  lg.strokeStyle = 'rgba(255,170,110,0.12)'; lg.lineWidth = 1
  lg.beginPath(); lg.moveTo(w * 0.53, hz - h * 0.085); lg.lineTo(w * 0.68, hz - h * 0.085); lg.stroke()
  // sol du désert, route qui file vers l'horizon
  const gg = lg.createLinearGradient(0, hz, 0, h)
  gg.addColorStop(0, '#0d0c14'); gg.addColorStop(1, '#040408')
  lg.fillStyle = gg; lg.fillRect(0, hz, w, h - hz)
  const vpx = w * 0.36
  lg.fillStyle = '#16141c'
  poly(lg, [[vpx - 2, hz], [vpx + 2, hz], [w * 0.62, h], [w * 0.02, h]]); lg.fill()
  lg.strokeStyle = 'rgba(220,190,120,0.25)'; lg.lineWidth = 2; lg.setLineDash([16, 22])
  lg.beginPath(); lg.moveTo(vpx, hz + 2); lg.lineTo(w * 0.32, h); lg.stroke(); lg.setLineDash([])
  // broussailles (créosote)
  for (let i = 0; i < 70; i++) {
    const y = hz + Math.pow(Math.random(), 1.6) * (h - hz), s = 1 + ((y - hz) / (h - hz)) * 9
    const x = rnd(w)
    lg.fillStyle = '#05050a'
    for (let j = 0; j < 4; j++) { lg.beginPath(); lg.arc(x + rnd(-s, s), y - rnd(s * 0.6), s * rnd(0.4, 0.8), 0, TAU); lg.fill() }
  }
  // saguaros en silhouette
  saguaro(lg, w * (land ? 0.93 : 0.88), h * 1.01, h * (land ? 0.34 : 0.26), '#030307')
  saguaro(lg, w * (land ? 0.06 : 0.1), h * 1.02, h * (land ? 0.26 : 0.2), '#030307')
  saguaro(lg, w * 0.78, hz + h * 0.06, h * 0.09, '#06060c')
  saguaro(lg, w * 0.2, hz + h * 0.03, h * 0.05, '#08080f')
  // pick-up arrêté sur le bas-côté, un homme qui regarde le ciel
  const px = w * (land ? 0.66 : 0.6), py = h * (land ? 0.9 : 0.88), ps = m * 0.06
  lg.fillStyle = '#020205'
  poly(lg, [[px - ps * 1.6, py], [px - ps * 1.6, py - ps * 0.45], [px - ps * 0.2, py - ps * 0.5], [px, py - ps * 0.85], [px + ps * 0.7, py - ps * 0.85], [px + ps * 0.95, py - ps * 0.45], [px + ps * 1.5, py - ps * 0.4], [px + ps * 1.55, py]]); lg.fill()
  for (const wx of [px - ps * 1.05, px + ps * 1.05]) { lg.beginPath(); lg.arc(wx, py, ps * 0.24, 0, TAU); lg.fill() }
  const mx = px - ps * 2.2
  lg.beginPath(); lg.arc(mx, py - ps * 1.12, ps * 0.11, 0, TAU); lg.fill()
  poly(lg, [[mx - ps * 0.15, py - ps * 1.0], [mx + ps * 0.15, py - ps * 1.0], [mx + ps * 0.12, py - ps * 0.5], [mx + ps * 0.1, py], [mx + ps * 0.02, py], [mx, py - ps * 0.45], [mx - ps * 0.02, py], [mx - ps * 0.1, py], [mx - ps * 0.12, py - ps * 0.5]]); lg.fill()
  lg.strokeStyle = '#020205'; lg.lineWidth = ps * 0.07; lg.lineCap = 'round'
  lg.beginPath(); lg.moveTo(mx + ps * 0.12, py - ps * 0.95); lg.lineTo(mx + ps * 0.25, py - ps * 1.3); lg.stroke() // il pointe le ciel
  // le vaisseau en V : sept lumières ambrées
  const S = m * (land ? 0.42 : 0.6)
  const vLights = []
  for (let i = -3; i <= 3; i++) vLights.push({ x: Math.abs(i) * 0.15, y: i * 0.1, p: rnd(TAU), on: 1 })
  const amber = glow('255,170,70'), amberC = glow('255,232,190'), red = glow('255,60,50'), white = glow('230,240,255'), dust = glow('200,180,170')
  const flares = []
  const motes = Array.from({ length: 40 }, () => ({ x: rnd(w), y: rnd(hz, h), v: rnd(0.1, 0.4), p: rnd(TAU) }))
  const grain = grainLayer(0.09)
  let t = 0, nextF = 200, nextS = 150, star = null, blink = -1, nextB = 400
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(sky, 0, 0)
      // position du vaisseau : dérive très lente
      const cx = w * (land ? 0.6 : 0.5) + Math.sin(t * 0.0015) * w * 0.05, cy = h * (land ? 0.3 : 0.42) + Math.sin(t * 0.0023) * h * 0.015
      const rot = -0.08 + Math.sin(t * 0.002) * 0.04
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot)
      // la masse sombre qui masque les étoiles
      ctx.fillStyle = 'rgba(3,4,10,0.55)'
      poly(ctx, [[-S * 0.05, 0], [S * 0.47, -S * 0.38], [S * 0.52, -S * 0.34], [S * 0.1, 0], [S * 0.52, S * 0.34], [S * 0.47, S * 0.38]]); ctx.fill()
      ctx.restore()
      // lumières (pulsation lente, extinction en cascade de temps en temps)
      if (--nextB <= 0 && blink < 0) { blink = 0; nextB = Math.round(rnd(700, 1000)) }
      if (blink >= 0) blink++
      ctx.globalCompositeOperation = 'lighter'
      vLights.forEach((l, i) => {
        let on = 1
        if (blink >= 0) {
          const off = blink - i * 14, back = blink - 220 - i * 10
          on = off < 0 ? 1 : back > 0 ? clamp(back / 20, 0, 1) : clamp(1 - off / 10, 0, 1)
        }
        const k = (0.8 + 0.2 * Math.sin(t * 0.04 + l.p)) * on
        const x = cx + Math.cos(rot) * (l.x * S) - Math.sin(rot) * (l.y * S), y = cy + Math.sin(rot) * (l.x * S) + Math.cos(rot) * (l.y * S)
        ctx.globalAlpha = 0.22 * k; dot(ctx, amber, x, y, S * 0.14)
        ctx.globalAlpha = 0.9 * k; dot(ctx, amber, x, y, S * 0.028)
        ctx.globalAlpha = k; dot(ctx, amberC, x, y, S * 0.011)
      })
      if (blink > 330) blink = -1
      // étoile filante
      if (!star && --nextS <= 0) star = { x: rnd(w * 0.4, w), y: rnd(h * 0.05, h * 0.3), l: 0 }
      if (star) {
        star.l++
        const k = star.l / 24, x = star.x - k * w * 0.2, y = star.y + k * h * 0.08
        const gr = ctx.createLinearGradient(x, y, x + w * 0.06, y - h * 0.024)
        gr.addColorStop(0, `rgba(230,240,255,${0.8 * (1 - k)})`); gr.addColorStop(1, 'rgba(230,240,255,0)')
        ctx.strokeStyle = gr; ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * 0.06, y - h * 0.024); ctx.stroke()
        if (star.l > 24) { star = null; nextS = Math.round(rnd(300, 600)) }
      }
      // fusées éclairantes de 22 h : une rangée de lumières qui descend derrière la crête
      if (--nextF <= 0 && !flares.length) {
        const x0 = w * rnd(0.45, 0.7), y0 = hz - h * rnd(0.12, 0.18)
        for (let i = 0; i < 5; i++) flares.push({ x: x0 + i * w * 0.035, y: y0 + rnd(-4, 4), d: rnd(0.04, 0.08), l: 0, life: rnd(420, 560) })
        nextF = Math.round(rnd(900, 1300))
      }
      for (let i = flares.length - 1; i >= 0; i--) {
        const f = flares[i]
        f.l++; f.y += f.d; f.x += Math.sin(t * 0.01 + i) * 0.05
        const a = clamp(f.l / 40, 0, 1) * clamp((f.life - f.l) / 60, 0, 1) * (0.85 + 0.15 * Math.sin(t * 0.3 + i * 2))
        ctx.globalAlpha = 0.25 * a; dot(ctx, amber, f.x, f.y, 26)
        ctx.globalAlpha = a; dot(ctx, amberC, f.x, f.y, 5)
        if (f.l > f.life) flares.splice(i, 1)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      strip(ctx, land2, hz - h * 0.1, h)
      // feux arrière du pick-up et lampe frontale lointaine sur la route
      ctx.globalCompositeOperation = 'lighter'
      const px = w * (land ? 0.66 : 0.6), py = h * (land ? 0.9 : 0.88), ps = m * 0.06
      ctx.globalAlpha = 0.8; dot(ctx, red, px + ps * 1.5, py - ps * 0.33, 7)
      ctx.globalAlpha = 0.15; dot(ctx, red, px + ps * 1.5, py - ps * 0.1, 30)
      const car = (t * 0.6) % 900
      if (car < 600) { const k = car / 600; ctx.globalAlpha = 0.6 * k; dot(ctx, white, w * 0.36 - k * w * 0.02, hz + 2 + k * 6, 3 + k * 5) }
      // poussière du désert dans la nuit
      for (const d of motes) {
        d.x += d.v; d.y += Math.sin(t * 0.02 + d.p) * 0.1
        if (d.x > w) d.x = 0
        ctx.globalAlpha = 0.15 + 0.1 * Math.sin(t * 0.05 + d.p); dot(ctx, dust, d.x, d.y, 2.5)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ 1917 : Écoust la nuit, les fusées éclairantes, l'église en flammes ═════════════
function drawRunner(g, x, y, s, ph) {
  // soldat britannique qui court (casque plat, fusil, paquetage)
  const a = Math.sin(ph), b = Math.sin(ph + Math.PI)
  g.save(); g.translate(x, y); g.scale(s, s)
  g.fillStyle = '#050302'; g.strokeStyle = '#050302'; g.lineCap = 'round'; g.lineJoin = 'round'
  // jambes
  g.lineWidth = 0.15
  for (const k of [a, b]) {
    g.beginPath(); g.moveTo(0, -0.95)
    g.lineTo(0.25 * k + 0.05, -0.5 + Math.max(0, -k) * 0.08)
    g.lineTo(0.38 * k - 0.05 + (k < 0 ? -0.18 : 0), 0 - Math.max(0, -k) * 0.18); g.stroke()
  }
  // torse penché en avant + paquetage
  poly(g, [[-0.12, -0.95], [0.1, -0.95], [0.26, -1.65], [0.02, -1.7]]); g.fill()
  poly(g, [[0.0, -1.62], [-0.2, -1.55], [-0.22, -1.2], [-0.04, -1.18]]); g.fill()
  // tête et casque Brodie
  g.beginPath(); g.arc(0.3, -1.82, 0.1, 0, TAU); g.fill()
  g.beginPath(); g.ellipse(0.3, -1.88, 0.22, 0.05, -0.15, 0, TAU); g.fill()
  g.beginPath(); g.arc(0.3, -1.88, 0.12, Math.PI, 0); g.fill()
  // bras et fusil
  g.lineWidth = 0.11
  g.beginPath(); g.moveTo(0.18, -1.6); g.lineTo(0.32 + a * 0.1, -1.3); g.lineTo(0.55, -1.38); g.stroke()
  g.lineWidth = 0.05
  g.beginPath(); g.moveTo(0.1 + a * 0.05, -1.22); g.lineTo(0.95, -1.5); g.stroke()
  g.restore()
}

// langue de feu : trois couches (rouge, orange, cœur jaune) qui ondulent
function flameTongue(ctx, x, y, H0, W0, t, seed) {
  for (const [col, sc] of [['rgba(255,80,20,0.36)', 1], ['rgba(255,150,50,0.42)', 0.68], ['rgba(255,230,170,0.5)', 0.36]]) {
    const H = H0 * sc * (0.75 + 0.25 * Math.sin(t * 0.31 + seed) * Math.sin(t * 0.17 + seed * 2)), W = W0 * sc
    const sway = Math.sin(t * 0.13 + seed) * W0 * 0.45
    ctx.fillStyle = col
    ctx.beginPath(); ctx.moveTo(x - W, y)
    ctx.bezierCurveTo(x - W * 1.1, y - H * 0.45, x + sway * 0.3 - W * 0.4, y - H * 0.7, x + sway, y - H)
    ctx.bezierCurveTo(x + sway * 0.3 + W * 0.4, y - H * 0.7, x + W * 1.1, y - H * 0.45, x + W, y)
    ctx.closePath(); ctx.fill()
  }
}

function war1917Setup(ctx, w, h) {
  const land = w > h, m = Math.min(w, h)
  const gy = h * (land ? 0.74 : 0.76)
  // ruines d'Écoust : immeubles éventrés, fenêtres vides
  const [ruins, rg] = cv(w, h), [rim, mg] = cv(w, h)
  const tops = []
  let x = -10
  while (x < w) {
    const bw = rnd(40, 110) * (m / 800 + 0.5), bh = h * rnd(0.12, 0.3)
    // toit cassé en dents de scie
    const pts = [[x, gy + 4], [x, gy - bh]]
    const n = Math.floor(rnd(3, 6))
    for (let i = 1; i <= n; i++) pts.push([x + (bw * i) / n, gy - bh * rnd(0.55, 1.05)])
    pts.push([x + bw, gy + 4])
    rg.fillStyle = '#080504'; poly(rg, pts); rg.fill()
    tops.push(pts.slice(1, -1))
    // fenêtres (trous qui laissent voir le ciel en feu)
    rg.globalCompositeOperation = 'destination-out'
    for (let yy = gy - bh * 0.85; yy < gy - h * 0.03; yy += h * 0.05) {
      for (let xx = x + bw * 0.12; xx < x + bw - 12; xx += bw / 3.5) if (Math.random() < 0.55) {
        rg.beginPath(); rg.moveTo(xx, yy + 14); rg.lineTo(xx, yy + 4); rg.arc(xx + 4, yy + 4, 4, Math.PI, 0); rg.lineTo(xx + 8, yy + 14); rg.fill()
      }
    }
    rg.globalCompositeOperation = 'source-over'
    x += bw + rnd(-8, 20)
  }
  // l'église : façade à pignon, rosace vide, clocher brisé (à droite)
  const chx = w * (land ? 0.8 : 0.74), chW = m * (land ? 0.24 : 0.3), chH = h * (land ? 0.5 : 0.4)
  const church = [[chx - chW / 2, gy + 4], [chx - chW / 2, gy - chH * 0.55], [chx, gy - chH * 0.82], [chx + chW / 2, gy - chH * 0.55], [chx + chW / 2, gy + 4]]
  rg.fillStyle = '#060403'; poly(rg, church); rg.fill()
  const tower = [[chx + chW * 0.32, gy - chH * 0.4], [chx + chW * 0.32, gy - chH * 0.95], [chx + chW * 0.4, gy - chH], [chx + chW * 0.46, gy - chH * 0.9], [chx + chW * 0.52, gy - chH * 1.04], [chx + chW * 0.6, gy - chH * 0.85], [chx + chW * 0.6, gy - chH * 0.4]]
  poly(rg, tower); rg.fill()
  rg.globalCompositeOperation = 'destination-out'
  rg.beginPath(); rg.arc(chx, gy - chH * 0.58, chW * 0.11, 0, TAU); rg.fill()
  for (const dx of [-0.28, 0, 0.28]) { rg.beginPath(); rg.moveTo(chx + chW * dx - chW * 0.06, gy - chH * 0.04); rg.lineTo(chx + chW * dx - chW * 0.06, gy - chH * 0.3); rg.arc(chx + chW * dx, gy - chH * 0.3, chW * 0.06, Math.PI, 0); rg.lineTo(chx + chW * dx + chW * 0.06, gy - chH * 0.04); rg.fill() }
  rg.globalCompositeOperation = 'source-over'
  // meneaux de la rosace
  rg.strokeStyle = '#060403'; rg.lineWidth = 2
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; rg.beginPath(); rg.moveTo(chx, gy - chH * 0.58); rg.lineTo(chx + Math.cos(a) * chW * 0.11, gy - chH * 0.58 + Math.sin(a) * chW * 0.11); rg.stroke() }
  tops.push(church.slice(1, -1), tower.slice(1, -1))
  // liseré éclairé (révélé par les fusées)
  mg.strokeStyle = 'rgba(255,200,150,0.55)'; mg.lineWidth = 1.2
  for (const tp of tops) { poly(mg, tp, false); mg.stroke() }
  // premier plan : boue, cratères, piquets et barbelés
  const [front, fg] = cv(w, h)
  const fgr = fg.createLinearGradient(0, gy, 0, h)
  fgr.addColorStop(0, '#120a06'); fgr.addColorStop(1, '#040302')
  fg.fillStyle = fgr
  fg.beginPath(); fg.moveTo(0, gy)
  for (let xx = 0; xx <= w; xx += 30) fg.lineTo(xx, gy + rnd(-3, 6))
  fg.lineTo(w, h); fg.lineTo(0, h); fg.fill()
  const puddles = []
  for (let i = 0; i < 4; i++) {
    const px = rnd(w * 0.1, w * 0.9), py = rnd(gy + h * 0.06, h * 0.95), pr = rnd(30, 80) * (m / 800 + 0.5)
    fg.fillStyle = 'rgba(40,24,16,0.9)'; fg.beginPath(); fg.ellipse(px, py, pr, pr * 0.18, 0, 0, TAU); fg.fill()
    puddles.push({ x: px, y: py, r: pr })
  }
  const wireY = h * (land ? 0.9 : 0.92)
  fg.strokeStyle = '#030201'; fg.lineWidth = 4 * (m / 800 + 0.4)
  const posts = []
  for (let px = -20; px < w + 40; px += w * 0.16) {
    const tilt = rnd(-0.25, 0.25), ph = h * rnd(0.08, 0.13)
    posts.push([px, wireY, px + Math.sin(tilt) * ph, wireY - ph])
    fg.beginPath(); fg.moveTo(px, wireY + 8); fg.lineTo(px + Math.sin(tilt) * ph, wireY - ph); fg.stroke()
  }
  fg.lineWidth = 1.1
  for (let row = 0; row < 3; row++) {
    fg.beginPath()
    for (let xx = -20; xx < w + 20; xx += 7) {
      const yy = wireY - h * 0.035 * (row + 0.5) + Math.sin(xx * 0.05 + row) * 4
      fg.lineTo(xx, yy)
      if (Math.random() < 0.25) { fg.moveTo(xx - 2, yy - 2); fg.lineTo(xx + 2, yy + 2); fg.moveTo(xx, yy) }
    }
    fg.stroke()
  }
  // spirale de barbelés en bas à gauche
  fg.beginPath()
  for (let i = 0; i < 260; i++) { const a = i * 0.32, xx = i * w * 0.0016, r = h * 0.035; fg.lineTo(xx + Math.cos(a) * r * 0.5, h * 0.97 + Math.sin(a) * r) }
  fg.stroke()
  const fire = glow('255,120,40'), flame = glow('255,130,40'), flameHot = glow('255,215,140'), white = glow('255,245,220'), smoke = glow('60,50,45'), pink = 'rgba(255,215,225,0.8)'
  const flames = Array.from({ length: 40 }, () => ({ x: 0, y: 0, l: 0, life: 1, r: 1 }))
  const embers = Array.from({ length: 70 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.5, 1.6), p: rnd(TAU) }))
  const petals = Array.from({ length: 18 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.3, 0.8), a: rnd(TAU), s: rnd(2, 3.5) }))
  const flareList = []
  // foyers d'incendie : clocher brisé, toit, ouvertures de l'église, quelques ruines
  const fs = m / 800 + 0.4
  const spots = [[chx + chW * 0.46, gy - chH * 0.88, 70], [chx + chW * 0.52, gy - chH * 0.82, 50], [chx - chW * 0.15, gy - chH * 0.64, 45], [chx + chW * 0.15, gy - chH * 0.7, 40],
    [chx - chW * 0.28, gy - chH * 0.04, 40], [chx, gy - chH * 0.04, 55], [chx + chW * 0.28, gy - chH * 0.04, 40]]
  for (let i = 0; i < 3; i++) { const tp = tops[Math.floor(rnd(tops.length - 2))]; const p = tp[Math.floor(rnd(tp.length))]; if (p[0] > w * 0.3) spots.push([p[0], p[1] + 3, rnd(25, 45)]) }
  const tongues = []
  for (const [x, y, s] of spots) for (let i = 0; i < 3; i++) tongues.push({ x: x + rnd(-s, s) * 0.35 * fs, y, h: s * rnd(0.6, 1.2) * fs, w: s * 0.22 * fs, seed: rnd(100) })
  const grain = grainLayer(0.08, true)
  let t = 0, nextFl = 40, runner = null, nextR = 200, arty = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // lueur d'incendie générale et éclairs d'artillerie lointains
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.4 + 0.08 * Math.sin(t * 0.07) + 0.05 * Math.sin(t * 0.23)
      dot(ctx, fire, chx, gy - chH * 0.3, chH * 1.1)
      if (Math.random() < 0.012) arty = 1
      if (arty > 0.02) { ctx.globalAlpha = arty * 0.35; dot(ctx, white, w * rnd(0.05, 0.6), gy - h * 0.06, h * 0.2); arty *= 0.75 }
      // fusées éclairantes
      if (--nextFl <= 0 && flareList.length < 2) {
        flareList.push({ x: w * rnd(0.3, 0.95), y: gy, vy: -h * 0.012, vx: rnd(-0.6, 0.6), up: true, l: 0, trail: [] })
        nextFl = Math.round(rnd(150, 280))
      }
      let light = 0, lx = w / 2, ly = h / 3
      for (let i = flareList.length - 1; i >= 0; i--) {
        const f = flareList[i]
        f.l++
        if (f.up) { f.x += f.vx; f.y += f.vy; f.vy *= 0.965; if (f.vy > -0.6) f.up = false }
        else { f.y += 0.35; f.x += Math.sin(f.l * 0.03) * 0.5 }
        if (f.l % 3 === 0) { f.trail.push([f.x, f.y]); if (f.trail.length > 40) f.trail.shift() }
        const life = 420, a = clamp((life - f.l) / 80, 0, 1) * (f.up ? 0.6 : 1) * (0.85 + 0.15 * Math.sin(t * 0.9 + i))
        light += a; lx = f.x; ly = f.y
        ctx.globalAlpha = 0.2 * a; dot(ctx, white, f.x, f.y, h * 0.4)
        ctx.globalAlpha = a; dot(ctx, white, f.x, f.y, 10)
        ctx.globalAlpha = 0.5 * a; dot(ctx, flame, f.x, f.y, 26)
        if (f.l > life) flareList.splice(i, 1)
      }
      // fumée des fusées
      ctx.globalCompositeOperation = 'source-over'
      for (const f of flareList) {
        ctx.strokeStyle = 'rgba(160,140,130,0.12)'; ctx.lineWidth = 3
        poly(ctx, f.trail, false); ctx.stroke()
      }
      light = Math.min(1, light)
      // ruines, puis leur liseré éclairé selon l'intensité des fusées
      ctx.globalAlpha = 1
      const ry0 = Math.min(gy - chH * 1.06, gy - h * 0.33)
      strip(ctx, ruins, ry0, gy + 6)
      ctx.globalAlpha = 0.1 + light * 0.6
      strip(ctx, rim, ry0, gy + 6)
      // flammes de l'église (dans les ouvertures et sur le toit)
      ctx.globalCompositeOperation = 'lighter'
      for (const f of flames) {
        if (f.l <= 0) {
          const spot = Math.random()
          f.x = chx + (spot < 0.5 ? rnd(-chW * 0.35, chW * 0.35) : rnd(chW * 0.3, chW * 0.6)); f.y = spot < 0.5 ? gy - rnd(0, chH * 0.2) : gy - chH * rnd(0.55, 0.9)
          f.life = f.l = rnd(25, 55); f.r = rnd(10, 28) * (m / 800 + 0.5)
        }
        f.l--; f.y -= 1.2; f.x += rnd(-0.6, 0.6)
        const k = f.l / f.life
        ctx.globalAlpha = 0.55 * k; dot(ctx, k > 0.6 ? flameHot : flame, f.x, f.y, f.r * (0.5 + k))
      }
      ctx.globalAlpha = 1
      for (const tg of tongues) flameTongue(ctx, tg.x, tg.y, tg.h, tg.w, t, tg.seed)
      ctx.globalAlpha = 1
      for (const e of embers) {
        e.y -= e.v; e.x += Math.sin(t * 0.04 + e.p) * 0.8 + 0.3
        if (e.y < h * 0.05) { e.y = gy + rnd(-20, 10); e.x = chx + rnd(-chW, chW) }
        ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 0.3 + e.p); dot(ctx, flame, e.x, e.y, 3)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      // le messager qui court à travers les ruines
      if (!runner && --nextR <= 0) runner = { x: -m * 0.1, ph: 0 }
      if (runner) {
        runner.x += w / 300; runner.ph += 0.42
        drawRunner(ctx, runner.x, gy + h * 0.035 - Math.abs(Math.sin(runner.ph)) * m * 0.006, m * (land ? 0.07 : 0.06), runner.ph)
        if (runner.x > w + m * 0.15) { runner = null; nextR = Math.round(rnd(420, 700)) }
      }
      strip(ctx, front, gy - 12, h)
      // reflets des fusées dans les flaques
      ctx.globalCompositeOperation = 'lighter'
      for (const p of puddles) {
        ctx.globalAlpha = 0.15 + light * 0.4
        ctx.drawImage(fire, p.x + (lx - w / 2) * 0.1 - p.r * 0.6, p.y - p.r * 0.08, p.r * 1.2, p.r * 0.16)
      }
      ctx.globalCompositeOperation = 'source-over'
      // fumée basse
      ctx.globalAlpha = 0.25
      for (let i = 0; i < 5; i++) dot(ctx, smoke, ((t * 0.3 + i * w * 0.25) % (w * 1.3)) - w * 0.15, gy + h * 0.02, h * 0.15)
      // pétales de cerisier
      ctx.fillStyle = pink
      for (const q of petals) {
        q.y += q.v; q.x += Math.sin(t * 0.02 + q.a) * 0.7 + 0.2; q.a += 0.04
        if (q.y > h) { q.y = -6; q.x = rnd(w) }
        ctx.globalAlpha = 0.55
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.beginPath(); ctx.ellipse(0, 0, q.s, q.s * 0.5, 0, 0, TAU); ctx.fill(); ctx.restore()
      }
      // éclat bref quand une fusée s'allume (≤ 6 %)
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ American Sniper : Ramadi, le tireur sur son toit, la tempête de sable qui arrive ═════════════
function sniperSetup(ctx, w, h) {
  const land = w > h, m = Math.min(w, h)
  const hz = h * (land ? 0.5 : 0.52)
  // la tempête de sable : mur de volutes ocre qui dévore la droite du ciel
  const SW = Math.round(w * (land ? 0.7 : 0.9)), SH = Math.round(hz + h * 0.04)
  const [storm, stg] = cv(SW, SH)
  const sLit = glow('214,160,104'), sMid = glow('96,62,34'), sDark = glow('44,28,16')
  for (let i = 0; i < 420; i++) {
    const x = SW * (0.12 + 0.88 * Math.pow(Math.random(), 0.7))
    const edge = SH * (1 - 0.92 * Math.min(1, (x / SW) * 1.6)) // bord supérieur incliné
    const y = edge + Math.pow(Math.random(), 0.8) * (SH - edge)
    const r = rnd(24, 80) * (m / 700 + 0.45)
    stg.globalAlpha = rnd(0.5, 0.8); dot(stg, (y - edge) / SH > 0.3 ? sDark : sMid, x, y, r)
    if (y - edge < r * 1.4) { stg.globalAlpha = 0.5; dot(stg, sLit, x - r * 0.3, y - r * 0.3, r * 0.7) }
    else if (Math.random() < 0.25) { stg.globalAlpha = 0.25; dot(stg, sLit, x - r * 0.3, y - r * 0.3, r * 0.5) }
  }
  // ville lointaine dans la brume : toits plats, dôme, minaret
  const [far, fg] = cv(w, h)
  let x = -10
  fg.fillStyle = '#5c4228'
  while (x < w) { const bw = rnd(16, 50), bh = h * rnd(0.015, 0.05); fg.fillRect(x, hz - bh, bw, bh + h); if (Math.random() < 0.3) fg.fillRect(x + bw * 0.2, hz - bh - 5, 6, 5); x += bw + rnd(0, 5) }
  const mx = w * (land ? 0.4 : 0.3)
  fg.fillStyle = '#4e3620'
  fg.fillRect(mx - m * 0.07, hz - h * 0.07, m * 0.14, h * 0.07)
  fg.beginPath(); fg.ellipse(mx, hz - h * 0.07, m * 0.058, m * 0.065, 0, Math.PI, 0); fg.fill()
  fg.fillRect(mx - 1, hz - h * 0.07 - m * 0.09, 2, m * 0.03)
  for (const [mnx, mh] of [[mx + m * 0.11, 0.26], [mx - m * 0.12, 0.18]]) {
    fg.fillRect(mnx - m * 0.009, hz - h * mh, m * 0.018, h * mh)
    fg.fillRect(mnx - m * 0.018, hz - h * mh * 0.78, m * 0.036, m * 0.012)
    fg.fillRect(mnx - m * 0.014, hz - h * mh * 0.95, m * 0.028, m * 0.009)
    fg.beginPath(); fg.moveTo(mnx - m * 0.01, hz - h * mh); fg.lineTo(mnx, hz - h * mh - m * 0.045); fg.lineTo(mnx + m * 0.01, hz - h * mh); fg.fill()
  }
  const hg = fg.createLinearGradient(0, hz - h * 0.1, 0, hz + h * 0.02)
  hg.addColorStop(0, 'rgba(170,125,78,0)'); hg.addColorStop(1, 'rgba(170,125,78,0.45)')
  fg.fillStyle = hg; fg.fillRect(0, hz - h * 0.1, w, h * 0.12)
  // ville proche, plus sombre
  x = -10
  while (x < w) {
    const bw = rnd(30, 80) * (m / 600 + 0.4), bh = h * rnd(0.02, 0.07), by = hz + h * 0.05
    fg.fillStyle = '#2e1f10'; fg.fillRect(x, by - bh, bw, h)
    fg.fillStyle = 'rgba(10,6,2,0.6)'
    for (let yy = by - bh + 5; yy < by + h * 0.1; yy += 12) for (let xx = x + 4; xx < x + bw - 6; xx += 14) if (Math.random() < 0.5) fg.fillRect(xx, yy, 5, 7)
    if (Math.random() < 0.4) { fg.fillStyle = '#2e1f10'; fg.fillRect(x + bw * 0.6, by - bh - 8, 10, 8) }
    x += bw
  }
  // le toit du tireur (à droite, en surplomb), il se découpe sur la tempête
  const roofY = h * (land ? 0.42 : 0.47), roofX = w * (land ? 0.66 : 0.5)
  const [roof, rg] = cv(w, h)
  rg.fillStyle = '#140c06'
  rg.fillRect(roofX, roofY, w - roofX, h - roofY)
  rg.fillStyle = '#1c1209'; rg.fillRect(roofX - 6, roofY - h * 0.012, w - roofX + 6, h * 0.014)
  rg.fillStyle = 'rgba(255,200,140,0.25)'; rg.fillRect(roofX - 6, roofY - h * 0.012, w - roofX + 6, 1.5)
  // façade : fenêtres vides, impacts, linge
  for (let yy = roofY + h * 0.04; yy < h; yy += h * 0.07) for (let xx = roofX + w * 0.03; xx < w - 10; xx += w * 0.07) {
    rg.fillStyle = '#060302'; rg.beginPath(); rg.moveTo(xx, yy + h * 0.04); rg.lineTo(xx, yy + 6); rg.arc(xx + 7, yy + 6, 7, Math.PI, 0); rg.lineTo(xx + 14, yy + h * 0.04); rg.fill()
  }
  for (let i = 0; i < 30; i++) { rg.fillStyle = 'rgba(60,40,22,0.8)'; rg.beginPath(); rg.arc(roofX + rnd(w - roofX), roofY + rnd(h * 0.3), rnd(1, 3), 0, TAU); rg.fill() }
  // réservoir d'eau et antenne sur le toit
  const tkx = w * 0.95
  rg.fillStyle = '#140c06'; rg.fillRect(tkx - m * 0.04, roofY - m * 0.08, m * 0.08, m * 0.06); rg.fillRect(tkx - m * 0.035, roofY - m * 0.02, 3, m * 0.02); rg.fillRect(tkx + m * 0.03, roofY - m * 0.02, 3, m * 0.02)
  rg.fillRect(tkx - m * 0.1, roofY - m * 0.16, 2, m * 0.16); rg.fillRect(tkx - m * 0.12, roofY - m * 0.14, m * 0.04, 2)
  // sacs de sable et le tireur couché, qui vise vers la gauche
  const S = m * (land ? 0.085 : 0.075), sx = roofX + S * 2.2, sy = roofY - h * 0.012
  for (let i = 0; i < 4; i++) { rg.fillStyle = i % 2 ? '#24170b' : '#1e1309'; rg.beginPath(); rg.ellipse(roofX + S * 0.3 + i * S * 0.6, sy - S * 0.1, S * 0.36, S * 0.15, 0, 0, TAU); rg.fill() }
  rg.fillStyle = '#0e0804'
  rg.beginPath(); rg.ellipse(sx + S * 0.75, sy - S * 0.3, S * 1.05, S * 0.22, -0.03, 0, TAU); rg.fill() // corps
  rg.beginPath(); rg.ellipse(sx + S * 1.95, sy - S * 0.2, S * 0.55, S * 0.12, 0.05, 0, TAU); rg.fill() // jambes
  rg.beginPath(); rg.ellipse(sx + S * 2.5, sy - S * 0.16, S * 0.12, S * 0.08, 0, 0, TAU); rg.fill() // bottes
  rg.beginPath(); rg.arc(sx - S * 0.3, sy - S * 0.55, S * 0.16, 0, TAU); rg.fill() // tête
  rg.beginPath(); rg.ellipse(sx - S * 0.28, sy - S * 0.65, S * 0.2, S * 0.1, -0.1, Math.PI, 0); rg.fill() // casquette
  rg.fillRect(sx - S * 0.5, sy - S * 0.68, S * 0.22, S * 0.04)
  rg.beginPath(); rg.ellipse(sx + S * 0.55, sy - S * 0.5, S * 0.4, S * 0.13, -0.05, 0, TAU); rg.fill() // gilet / paquetage
  rg.fillRect(sx - S * 0.2, sy - S * 0.46, S * 0.5, S * 0.14) // bras
  rg.fillRect(sx - S * 0.25, sy - S * 0.6, S * 0.55, S * 0.09) // crosse
  rg.fillRect(sx - S * 0.9, sy - S * 0.62, S * 0.68, S * 0.12) // boîtier
  rg.fillRect(sx - S * 0.86, sy - S * 0.79, S * 0.55, S * 0.08) // lunette
  rg.fillRect(sx - S * 0.9, sy - S * 0.82, S * 0.1, S * 0.13)
  rg.fillRect(sx - S * 2.3, sy - S * 0.59, S * 1.42, S * 0.045) // canon
  rg.fillRect(sx - S * 2.36, sy - S * 0.61, S * 0.15, S * 0.08) // frein de bouche
  rg.strokeStyle = '#0e0804'; rg.lineWidth = S * 0.035
  rg.beginPath(); rg.moveTo(sx - S * 1.5, sy - S * 0.57); rg.lineTo(sx - S * 1.66, sy - S * 0.15); rg.moveTo(sx - S * 1.5, sy - S * 0.57); rg.lineTo(sx - S * 1.34, sy - S * 0.15); rg.stroke()
  // liseré de lumière sur le dos et l'arme
  rg.strokeStyle = 'rgba(255,205,150,0.45)'; rg.lineWidth = 1.2
  rg.beginPath(); rg.ellipse(sx + S * 0.75, sy - S * 0.3, S * 1.05, S * 0.22, -0.03, Math.PI * 1.15, Math.PI * 1.85); rg.stroke()
  rg.beginPath(); rg.arc(sx - S * 0.28, sy - S * 0.65, S * 0.2, Math.PI * 1.1, Math.PI * 1.7); rg.stroke()
  rg.fillStyle = 'rgba(255,215,160,0.4)'; rg.fillRect(sx - S * 0.86, sy - S * 0.79, S * 0.55, 1.2); rg.fillRect(sx - S * 2.3, sy - S * 0.59, S * 1.42, 1)
  const muzzle = [sx - S * 2.36, sy - S * 0.57], lens = [sx - S * 0.86, sy - S * 0.75]
  const sunX = w * (land ? 0.52 : 0.4), sunY = h * (land ? 0.18 : 0.2)
  const sun = glow('255,226,180'), hot = glow('255,200,120'), dustG = glow('210,165,110'), smk = glow('26,20,16'), white = glow('255,250,235')
  const front = Array.from({ length: 16 }, (_, i) => ({ k: i / 16, p: rnd(TAU), r: rnd(40, 100) * (m / 700 + 0.45) }))
  const plume = Array.from({ length: 34 }, () => ({ age: rnd(300), life: 300 }))
  const px0 = w * (land ? 0.5 : 0.62), py0 = hz + h * 0.03
  const dust = Array.from({ length: 150 }, () => ({ x: rnd(w), y: rnd(h * 0.1, h), v: rnd(1.5, 4.5), r: rnd(1, 3), p: rnd(TAU) }))
  const grain = grainLayer(0.07, true)
  let t = 0, shot = 0, nextShot = 140, casing = null, impact = null, heli = null, nextH = 90
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // soleil voilé par la poussière
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.35; dot(ctx, sun, sunX, sunY, h * 0.16)
      ctx.globalAlpha = 0.75; dot(ctx, white, sunX, sunY, h * 0.035)
      ctx.globalCompositeOperation = 'source-over'
      // la tempête : le mur respire et avance par vagues
      const adv = Math.sin(t * 0.003) * w * 0.025
      const bx = w - SW + adv + w * 0.04, by = 0
      ctx.globalAlpha = 0.95; ctx.drawImage(storm, bx, by)
      // volutes du front qui roulent
      for (const f of front) {
        const y = SH * (0.08 + f.k * 0.92), edgeX = bx + SW * 0.12 + (1 - y / SH) * SW * 0.45
        ctx.globalAlpha = 0.3; dot(ctx, sMid, edgeX + Math.sin(t * 0.012 + f.p) * 16, y + Math.cos(t * 0.01 + f.p) * 10, f.r)
        ctx.globalAlpha = 0.18; dot(ctx, sLit, edgeX - f.r * 0.3 + Math.sin(t * 0.012 + f.p) * 16, y - f.r * 0.3, f.r * 0.6)
      }
      ctx.globalAlpha = 1
      // hélicoptères qui fuient la tempête
      if (!heli && --nextH <= 0) heli = { x: w + 80, y: h * rnd(0.2, 0.3), v: w / 650 }
      if (heli) {
        heli.x -= heli.v
        const s = m * 0.026
        for (const [ox, oy] of [[0, 0], [s * 5, s * 1.6]]) {
          const hx = heli.x + ox, hy = heli.y + oy + Math.sin(t * 0.05 + ox) * 2
          ctx.fillStyle = '#1a1009'
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(0.08)
          ctx.beginPath(); ctx.ellipse(0, 0, s * 1.1, s * 0.42, 0, 0, TAU); ctx.fill()
          ctx.fillRect(0, -s * 0.15, s * 2.3, s * 0.18)
          ctx.fillRect(s * 2.2, -s * 0.6, s * 0.12, s * 0.55)
          ctx.fillRect(-s * 0.6, s * 0.44, s * 1.4, s * 0.05)
          ctx.globalAlpha = 0.3 + 0.2 * Math.sin(t * 2.1)
          ctx.fillRect(-s * 2, -s * 0.56, s * 4, s * 0.06)
          ctx.restore(); ctx.globalAlpha = 1
        }
        if (heli.x < -m * 0.3) { heli = null; nextH = Math.round(rnd(600, 900)) }
      }
      strip(ctx, far, hz - h * 0.3, h)
      // colonne de fumée noire, couchée par le vent
      for (const p of plume) {
        p.age++
        if (p.age > p.life) p.age = 0
        const k = p.age / p.life
        ctx.globalAlpha = 0.55 * (1 - k)
        dot(ctx, smk, px0 - k * k * w * 0.2 + Math.sin(p.age * 0.05) * 6, py0 - k * h * 0.4, (8 + k * 60) * (m / 700 + 0.45))
      }
      ctx.globalAlpha = 1
      // poussière d'impact au loin
      if (impact) {
        impact.l++
        if (impact.l > 0) { ctx.globalAlpha = (1 - impact.l / 60) * 0.6; dot(ctx, dustG, impact.x, impact.y - impact.l * 0.3, 6 + impact.l * 0.5) }
        if (impact.l > 60) impact = null
        ctx.globalAlpha = 1
      }
      // le toit, le tireur (léger recul au tir)
      const rec = shot > 0 ? shot / 10 : 0
      if (rec) ctx.drawImage(roof, rec * 3, 0); else strip(ctx, roof, roofY - m * 0.2, h)
      if (--nextShot <= 0) {
        shot = 10; nextShot = Math.round(rnd(240, 420))
        casing = { x: muzzle[0] + S * 1.6, y: muzzle[1], vx: rnd(1, 2.5), vy: -rnd(3, 5) }
        impact = { x: w * rnd(0.25, 0.5), y: hz + h * rnd(0.0, 0.04), l: -10 }
      }
      ctx.globalCompositeOperation = 'lighter'
      if (shot > 0) {
        const k = shot / 10
        ctx.globalAlpha = k; dot(ctx, hot, muzzle[0] - S * 0.25, muzzle[1], S * 0.7 * k)
        ctx.globalAlpha = k * 0.9; dot(ctx, white, muzzle[0] - S * 0.05, muzzle[1], S * 0.2)
        ctx.globalAlpha = 0.4 * k; dot(ctx, dustG, muzzle[0] + S * 0.2, muzzle[1] + S * 0.4, S * (1.6 - k))
        if (shot === 10) { ctx.globalAlpha = 0.05; ctx.fillStyle = '#ffd9a0'; ctx.fillRect(0, 0, w, h) }
        shot--
      }
      // reflet de la lunette
      const gl = Math.pow(0.5 + 0.5 * Math.sin(t * 0.03), 8)
      ctx.globalAlpha = gl * 0.9; dot(ctx, white, lens[0], lens[1], S * 0.3)
      ctx.fillStyle = 'rgba(255,240,210,0.7)'
      ctx.fillRect(lens[0] - S * 0.7 * gl, lens[1] - 0.5, S * 1.4 * gl, 1)
      ctx.fillRect(lens[0] - 0.5, lens[1] - S * 0.4 * gl, 1, S * 0.8 * gl)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      if (casing) {
        casing.x += casing.vx; casing.y += casing.vy; casing.vy += 0.35
        ctx.fillStyle = '#e0b060'; ctx.fillRect(casing.x, casing.y, 3, 1.5)
        if (casing.y > h) casing = null
      }
      // sable soufflé par le vent de la tempête
      for (const d of dust) {
        d.x -= d.v; d.y += Math.sin(t * 0.03 + d.p) * 0.4
        if (d.x < -5) { d.x = w + 5; d.y = rnd(h * 0.1, h) }
        ctx.globalAlpha = 0.2; dot(ctx, dustG, d.x, d.y, d.r * 2)
      }
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Le Silence des agneaux : le sphinx tête-de-mort, la cellule de verre ═════════════
function mothWing(R) {
  // aile droite (antérieure + postérieure), charnière en (0, R)
  const [c, g] = cv(R * 1.1, R * 2)
  g.translate(0, R)
  // aile postérieure : orangé à bandes noires (plus petite, en partie cachée)
  g.save(); g.translate(0.02 * R, 0.02 * R); g.scale(0.8, 0.8)
  g.beginPath(); g.moveTo(0.04 * R, 0.02 * R)
  g.bezierCurveTo(0.3 * R, 0.02 * R, 0.62 * R, 0.08 * R, 0.66 * R, 0.24 * R)
  g.bezierCurveTo(0.68 * R, 0.4 * R, 0.4 * R, 0.5 * R, 0.08 * R, 0.36 * R)
  g.closePath()
  const hgr = g.createRadialGradient(0, 0.1 * R, 0, 0, 0.1 * R, 0.7 * R)
  hgr.addColorStop(0, '#1e1006'); hgr.addColorStop(0.35, '#8e5614'); hgr.addColorStop(0.7, '#c08424'); hgr.addColorStop(1, '#4a2c0a')
  g.fillStyle = hgr; g.fill()
  g.save(); g.clip()
  g.strokeStyle = 'rgba(18,8,2,0.9)'
  for (const [r, lw] of [[0.42, 0.05], [0.6, 0.04]]) { g.lineWidth = lw * R; g.beginPath(); g.arc(0, 0.06 * R, r * R, -0.2, 1.2); g.stroke() }
  g.restore()
  g.restore()
  // aile antérieure : brun marbré, longue et pointue
  g.beginPath(); g.moveTo(0.03 * R, -0.1 * R)
  g.bezierCurveTo(0.35 * R, -0.3 * R, 0.8 * R, -0.5 * R, 1.04 * R, -0.46 * R)
  g.bezierCurveTo(1.0 * R, -0.3 * R, 0.92 * R, -0.08 * R, 0.82 * R, 0.08 * R)
  g.bezierCurveTo(0.6 * R, 0.14 * R, 0.3 * R, 0.14 * R, 0.06 * R, 0.1 * R)
  g.closePath()
  const fgr = g.createLinearGradient(0, -0.4 * R, 0.9 * R, 0.1 * R)
  fgr.addColorStop(0, '#1a100a'); fgr.addColorStop(0.5, '#3e2a1c'); fgr.addColorStop(0.8, '#5a4232'); fgr.addColorStop(1, '#2a1c12')
  g.fillStyle = fgr; g.fill()
  g.save(); g.clip()
  for (let i = 0; i < 260; i++) {
    const x = rnd(1.05) * R, y = rnd(-0.5, 0.14) * R
    g.fillStyle = Math.random() < 0.5 ? `rgba(200,170,140,${rnd(0.05, 0.2)})` : `rgba(10,5,2,${rnd(0.1, 0.3)})`
    g.beginPath(); g.ellipse(x, y, rnd(2, 9) * (R / 200), rnd(0.8, 2.5) * (R / 200), -0.35, 0, TAU); g.fill()
  }
  // lignes ondulées claires et tache discale
  g.strokeStyle = 'rgba(220,200,170,0.35)'; g.lineWidth = R * 0.008
  for (const k of [0.35, 0.6]) { g.beginPath(); for (let i = 0; i <= 12; i++) { const yy = -0.45 * R + (i / 12) * 0.58 * R; g.lineTo(k * R + Math.sin(i * 1.3) * R * 0.02 + (yy / R) * -0.15 * R, yy) } g.stroke() }
  g.fillStyle = 'rgba(230,215,190,0.55)'; g.beginPath(); g.arc(0.5 * R, -0.2 * R, R * 0.02, 0, TAU); g.fill()
  g.restore()
  g.strokeStyle = 'rgba(240,220,190,0.25)'; g.lineWidth = 1
  g.beginPath(); g.moveTo(0.03 * R, -0.1 * R); g.bezierCurveTo(0.35 * R, -0.3 * R, 0.8 * R, -0.5 * R, 1.04 * R, -0.46 * R); g.stroke()
  return c
}

function mothBody(R) {
  const [c, g] = cv(R * 0.4, R * 1.2)
  const cx = R * 0.2, cy = R * 0.3
  // abdomen à anneaux jaunes et noirs
  g.save(); g.beginPath(); g.ellipse(cx, cy + R * 0.42, R * 0.085, R * 0.38, 0, 0, TAU); g.clip()
  g.fillStyle = '#1a1006'; g.fillRect(0, 0, R, R * 2)
  for (let i = 0; i < 6; i++) { g.fillStyle = '#a8761e'; g.fillRect(0, cy + R * (0.14 + i * 0.1), R, R * 0.035) }
  g.fillStyle = '#1a1006'; g.fillRect(cx - R * 0.025, cy, R * 0.05, R) // bande centrale
  g.restore()
  // thorax et motif de crâne
  g.fillStyle = '#20140c'; g.beginPath(); g.ellipse(cx, cy, R * 0.12, R * 0.16, 0, 0, TAU); g.fill()
  g.fillStyle = '#e8d8b0'
  g.beginPath(); g.ellipse(cx, cy - R * 0.02, R * 0.07, R * 0.075, 0, 0, TAU); g.fill()
  g.fillRect(cx - R * 0.035, cy + R * 0.04, R * 0.07, R * 0.04)
  g.fillStyle = '#1a0e06'
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * R * 0.03, cy - R * 0.03, R * 0.02, R * 0.024, 0, 0, TAU); g.fill() }
  g.beginPath(); g.moveTo(cx, cy + R * 0.005); g.lineTo(cx - R * 0.01, cy + R * 0.025); g.lineTo(cx + R * 0.01, cy + R * 0.025); g.fill()
  for (let i = -1; i <= 1; i++) g.fillRect(cx + i * R * 0.018 - R * 0.004, cy + R * 0.045, R * 0.008, R * 0.03)
  // tête, yeux, antennes
  g.fillStyle = '#1a1008'; g.beginPath(); g.ellipse(cx, cy - R * 0.19, R * 0.06, R * 0.05, 0, 0, TAU); g.fill()
  g.fillStyle = '#4a3020'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.04, cy - R * 0.2, R * 0.02, 0, TAU); g.fill() }
  g.strokeStyle = '#1a1008'; g.lineWidth = R * 0.008
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * R * 0.02, cy - R * 0.23); g.quadraticCurveTo(cx + s * R * 0.08, cy - R * 0.3, cx + s * R * 0.12, cy - R * 0.28); g.stroke() }
  return { c, cx, cy }
}

function lambsSetup(ctx, w, h) {
  const land = w > h, m = Math.min(w, h)
  const R = m * (land ? 0.3 : 0.4)
  const mx = w * (land ? 0.66 : 0.56), my = h * (land ? 0.36 : 0.46)
  const wing = mothWing(R), body = mothBody(R)
  // ombre portée des ailes sur la vitre
  const [shade, shg] = cv(wing.width, wing.height)
  shg.drawImage(wing, 0, 0); shg.globalCompositeOperation = 'source-in'; shg.fillStyle = '#000'; shg.fillRect(0, 0, wing.width, wing.height)
  // la paroi de verre de la cellule : grappes de trous de respiration
  const [glass, gg] = cv(w, h)
  const holes = (cx, cy, r) => {
    for (let ring = 0; ring < 3; ring++) {
      const n = ring === 0 ? 1 : ring * 6
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU, d = ring * r * 2.6
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d
        gg.strokeStyle = 'rgba(220,200,180,0.1)'; gg.lineWidth = 1.2
        gg.beginPath(); gg.arc(x, y, r, 0, TAU); gg.stroke()
        gg.fillStyle = 'rgba(0,0,0,0.14)'; gg.fill()
        gg.strokeStyle = 'rgba(255,240,220,0.14)'; gg.beginPath(); gg.arc(x, y, r, Math.PI * 1.1, Math.PI * 1.6); gg.stroke()
      }
    }
  }
  const hr = m * 0.012
  for (const [fx, fy] of land ? [[0.1, 0.72], [0.32, 0.86], [0.45, 0.62]] : [[0.15, 0.82], [0.85, 0.92]]) holes(w * fx, h * fy, hr)
  // montants de la vitre
  gg.fillStyle = 'rgba(10,6,6,0.6)'
  gg.fillStyle = 'rgba(255,230,210,0.06)'
  for (const fx of land ? [0.04, 0.52] : [0.03]) gg.fillRect(w * fx + m * 0.016, 0, 2, h)
  // cône de lumière de l'ampoule
  const lx = mx + R * 0.15, ly = -h * 0.02
  const [cone, cg] = cv(w, h)
  const cgr = cg.createLinearGradient(lx, ly, lx, h)
  cgr.addColorStop(0, 'rgba(255,220,170,0.22)'); cgr.addColorStop(0.7, 'rgba(255,200,150,0.06)'); cgr.addColorStop(1, 'rgba(255,200,150,0)')
  cg.fillStyle = cgr
  poly(cg, [[lx - 8, ly], [lx + 8, ly], [lx + w * 0.35, h], [lx - w * 0.35, h]]); cg.fill()
  const bulb = glow('255,214,160'), warm = glow('255,190,130'), red = glow('170,20,24'), mote = glow('255,230,200'), nv = glow('120,255,140')
  const motes = Array.from({ length: 80 }, () => ({ x: lx + rnd(-w * 0.25, w * 0.25), y: rnd(h), v: rnd(0.05, 0.3), p: rnd(TAU), r: rnd(0.8, 2) }))
  const flies = Array.from({ length: 6 }, () => ({ a: rnd(TAU), r: rnd(20, 70) * (m / 600), v: rnd(0.03, 0.07) * (Math.random() < 0.5 ? -1 : 1), y: rnd(0.05, 0.25), p: rnd(TAU) }))
  const grain = grainLayer(0.09, true)
  let t = 0, flutter = 0, nextFl = 200, nightv = 0, nextNv = 500, flick = 1, sweep = -1
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // lueur rouge sang derrière le papillon
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.25 + 0.06 * Math.sin(t * 0.02); dot(ctx, red, mx, my, R * 1.1)
      // ampoule qui grésille
      flick = Math.random() < 0.015 ? rnd(0.3, 0.7) : flick + (1 - flick) * 0.2
      ctx.globalAlpha = 0.9 * flick
      { const x0 = Math.max(0, lx - w * 0.36), x1 = Math.min(w, lx + w * 0.36); ctx.drawImage(cone, x0, 0, x1 - x0, h, x0, 0, x1 - x0, h) }
      ctx.globalAlpha = 0.6 * flick; dot(ctx, bulb, lx, ly + h * 0.03, m * 0.12)
      ctx.globalAlpha = flick; dot(ctx, bulb, lx, ly + h * 0.03, m * 0.025)
      // poussière dans le faisceau
      for (const d of motes) {
        d.y += d.v; d.x += Math.sin(t * 0.01 + d.p) * 0.2
        if (d.y > h) d.y = 0
        const inCone = 1 - Math.min(1, Math.abs(d.x - lx) / (w * 0.05 + (d.y / h) * w * 0.3))
        ctx.globalAlpha = 0.5 * inCone * flick; dot(ctx, mote, d.x, d.y, d.r * 2.5)
      }
      ctx.globalCompositeOperation = 'source-over'
      // paroi de verre et reflet qui glisse
      ctx.globalAlpha = 1
      strip(ctx, glass, h * 0.5, h)
      ctx.fillStyle = 'rgba(10,6,6,0.6)'
      for (const fx of land ? [0.04, 0.52] : [0.03]) ctx.fillRect(w * fx, 0, m * 0.018, h)
      if (sweep < 0 && Math.random() < 0.004) sweep = 0
      if (sweep >= 0) {
        sweep += 0.008
        const sx = -w * 0.3 + sweep * w * 1.6
        ctx.globalCompositeOperation = 'lighter'
        const sg = ctx.createLinearGradient(sx, 0, sx + w * 0.12, 0)
        sg.addColorStop(0, 'rgba(255,240,230,0)'); sg.addColorStop(0.5, 'rgba(255,240,230,0.05)'); sg.addColorStop(1, 'rgba(255,240,230,0)')
        ctx.fillStyle = sg
        ctx.save(); ctx.transform(1, 0, -0.4, 1, 0, 0); ctx.fillRect(sx, 0, w * 0.12, h); ctx.restore()
        ctx.globalCompositeOperation = 'source-over'
        if (sweep > 1) sweep = -1
      }
      // le sphinx tête-de-mort : ailes qui respirent, frémissement de temps en temps
      if (--nextFl <= 0) { flutter = 50; nextFl = Math.round(rnd(260, 480)) }
      const breath = 0.9 + 0.08 * Math.sin(t * 0.025)
      const fl = flutter > 0 ? Math.abs(Math.sin(flutter-- * 0.45)) * 0.55 * (flutter / 50) : 0
      const k = Math.max(0.2, breath - fl)
      ctx.save(); ctx.translate(mx, my + Math.sin(t * 0.02) * 3)
      ctx.rotate(Math.sin(t * 0.007) * 0.03)
      ctx.globalAlpha = 0.45
      for (const s of [1, -1]) { ctx.save(); ctx.translate(R * 0.06, R * 0.1); ctx.scale(s * k * 1.03, 1.03); ctx.drawImage(shade, R * 0.02, -R); ctx.restore() }
      ctx.globalAlpha = 1
      for (const s of [1, -1]) {
        ctx.save(); ctx.scale(s * k, 1)
        ctx.drawImage(wing, R * 0.02, -R)
        ctx.restore()
      }
      ctx.drawImage(body.c, -body.cx, -body.cy)
      ctx.restore()
      // éclairage chaud venu d'en haut sur le papillon
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.12 * flick; dot(ctx, warm, mx, my - R * 0.3, R * 1.1)
      // petits papillons de nuit autour de l'ampoule
      ctx.fillStyle = 'rgba(255,225,190,0.55)'
      for (const f of flies) {
        f.a += f.v
        const x = lx + Math.cos(f.a) * f.r + Math.sin(t * 0.3 + f.p) * 3, y = h * f.y + Math.sin(f.a * 2) * f.r * 0.4
        const flap = Math.abs(Math.sin(t * 0.8 + f.p)) * 4
        ctx.globalAlpha = 0.6 * flick
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - flap - 2, y - 3); ctx.lineTo(x - 1, y + 1); ctx.lineTo(x + flap + 2, y - 3); ctx.closePath(); ctx.fill()
      }
      // vision nocturne : bref basculement vert (cave de Buffalo Bill)
      if (--nextNv <= 0) { nightv = 70; nextNv = Math.round(rnd(600, 950)) }
      if (nightv > 0) {
        const a = Math.min(1, nightv / 10, (70 - nightv) / 6 + 0.2)
        ctx.globalAlpha = 0.07 * a; ctx.fillStyle = '#5cff7a'; ctx.fillRect(0, 0, w, h)
        ctx.globalAlpha = 0.12 * a
        for (let y = (t * 3) % 4; y < h; y += 4) { ctx.fillStyle = '#0a2a10'; ctx.fillRect(0, y, w, 1) }
        ctx.globalAlpha = 0.25 * a; dot(ctx, nv, mx, my, R)
        nightv--
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Prisoners : Pennsylvanie, pluie glacée, le camping-car dans les bois, le labyrinthe ═════════════
function bareTree(g, x, y, len, ang, lw, depth, col) {
  // arbre nu récursif
  g.strokeStyle = col; g.lineCap = 'round'
  const br = (x, y, len, ang, lw, d) => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len
    g.lineWidth = lw
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + rnd(-len, len) * 0.12, (y + y2) / 2, x2, y2); g.stroke()
    if (d <= 0 || lw < 0.5) return
    const n = d > depth - 2 ? 2 : Math.random() < 0.6 ? 2 : 3
    for (let i = 0; i < n; i++) br(x2, y2, len * rnd(0.62, 0.8), ang + rnd(-0.55, 0.55) + (i - (n - 1) / 2) * 0.35, lw * 0.68, d - 1)
  }
  br(x, y, len, ang, lw, depth)
}

function circleMaze(R) {
  // labyrinthe circulaire (comme celui du film), anneaux concentriques avec ouvertures et cloisons
  const [c, g] = cv(R * 2 + 8, R * 2 + 8)
  const cx = R + 4, cy = R + 4, rings = 9
  g.strokeStyle = 'rgba(200,215,225,1)'; g.lineWidth = Math.max(1.2, R * 0.012); g.lineCap = 'round'
  for (let i = 1; i <= rings; i++) {
    const r = (i / rings) * R
    const gaps = 1 + Math.floor(i / 3)
    const start = rnd(TAU)
    for (let k = 0; k < gaps; k++) {
      const a0 = start + (k / gaps) * TAU + 0.18, a1 = start + ((k + 1) / gaps) * TAU - 0.18
      g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke()
    }
    if (i < rings) {
      const walls = 2 + i
      for (let k = 0; k < walls; k++) {
        if (Math.random() < 0.35) continue
        const a = rnd(TAU)
        g.beginPath(); g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(a) * (r + R / rings), cy + Math.sin(a) * (r + R / rings)); g.stroke()
      }
    }
  }
  return c
}

function prisonersSetup(ctx, w, h) {
  const land = w > h, m = Math.min(w, h)
  const gy = h * (land ? 0.52 : 0.55)
  // forêt en couches de brouillard
  const [woods, wg] = cv(w, h)
  for (const [n, col, sc, fog] of [[14, 'rgba(70,82,92,0.55)', 0.5, 'rgba(60,70,80,0.25)'], [10, 'rgba(36,44,50,0.85)', 0.75, 'rgba(40,48,56,0.3)'], [6, '#0d1114', 1, null]]) {
    for (let i = 0; i < n; i++) {
      const x = rnd(-0.05, 1.05) * w, lw = rnd(4, 9) * sc * (m / 700 + 0.4)
      bareTree(wg, x, gy + rnd(0, 10), h * rnd(0.12, 0.22) * sc * 1.4, -Math.PI / 2 + rnd(-0.08, 0.08), lw, 6, col)
    }
    if (fog) { const fgr = wg.createLinearGradient(0, gy - h * 0.25, 0, gy); fgr.addColorStop(0, 'rgba(60,70,80,0)'); fgr.addColorStop(1, fog); wg.fillStyle = fgr; wg.fillRect(0, gy - h * 0.25, w, h * 0.25) }
  }
  // le camping-car délabré entre les arbres (à droite)
  const rv = { x: w * (land ? 0.74 : 0.66), y: gy + h * 0.01, s: m * (land ? 0.2 : 0.24) }
  const s = rv.s
  wg.fillStyle = '#121519'
  wg.beginPath(); wg.roundRect(rv.x - s, rv.y - s * 0.62, s * 1.75, s * 0.55, s * 0.05); wg.fill()
  wg.beginPath(); wg.moveTo(rv.x + s * 0.75, rv.y - s * 0.62); wg.lineTo(rv.x + s * 0.92, rv.y - s * 0.62); wg.quadraticCurveTo(rv.x + s * 1.0, rv.y - s * 0.4, rv.x + s * 1.0, rv.y - s * 0.07); wg.lineTo(rv.x + s * 0.75, rv.y - s * 0.07); wg.fill()
  wg.fillRect(rv.x - s * 0.95, rv.y - s * 0.72, s * 0.9, s * 0.1) // capucine au-dessus de la cabine
  wg.fillStyle = 'rgba(160,150,120,0.12)'; wg.fillRect(rv.x - s, rv.y - s * 0.4, s * 1.75, s * 0.04) // bande décorative délavée
  wg.fillStyle = '#05070a'
  for (const wx of [rv.x - s * 0.6, rv.x + s * 0.55]) { wg.beginPath(); wg.arc(wx, rv.y - s * 0.07, s * 0.11, 0, TAU); wg.fill() }
  wg.fillStyle = 'rgba(15,20,24,0.9)'; wg.fillRect(rv.x + s * 0.8, rv.y - s * 0.55, s * 0.16, s * 0.18) // pare-brise
  // le reste de la forêt devant, et sol détrempé
  for (let i = 0; i < 4; i++) bareTree(wg, rnd(w), gy + h * 0.02, h * rnd(0.2, 0.3), -Math.PI / 2 + rnd(-0.05, 0.05), rnd(10, 16) * (m / 700 + 0.4), 7, '#07090b')
  const ggr = wg.createLinearGradient(0, gy, 0, h)
  ggr.addColorStop(0, '#121619'); ggr.addColorStop(1, '#050607')
  wg.fillStyle = ggr; wg.fillRect(0, gy + h * 0.01, w, h)
  // route mouillée
  wg.fillStyle = 'rgba(30,36,42,0.9)'
  poly(wg, [[0, gy + h * 0.08], [w, gy + h * 0.04], [w, gy + h * 0.16], [0, gy + h * 0.24]]); wg.fill()
  wg.strokeStyle = 'rgba(200,190,140,0.18)'; wg.lineWidth = 2; wg.setLineDash([20, 26])
  wg.beginPath(); wg.moveTo(0, gy + h * 0.16); wg.lineTo(w, gy + h * 0.1); wg.stroke(); wg.setLineDash([])
  // voiture de police garée (gyrophare animé)
  const pc = { x: rv.x - rv.s * (land ? 1.7 : 1.4), y: gy + h * 0.06, s: m * 0.09 }
  wg.fillStyle = '#030405'
  wg.beginPath(); wg.moveTo(pc.x - pc.s, pc.y); wg.lineTo(pc.x - pc.s, pc.y - pc.s * 0.28); wg.lineTo(pc.x - pc.s * 0.45, pc.y - pc.s * 0.32); wg.lineTo(pc.x - pc.s * 0.25, pc.y - pc.s * 0.55); wg.lineTo(pc.x + pc.s * 0.35, pc.y - pc.s * 0.55); wg.lineTo(pc.x + pc.s * 0.55, pc.y - pc.s * 0.32); wg.lineTo(pc.x + pc.s, pc.y - pc.s * 0.26); wg.lineTo(pc.x + pc.s, pc.y); wg.fill()
  for (const wx of [pc.x - pc.s * 0.6, pc.x + pc.s * 0.6]) { wg.beginPath(); wg.arc(wx, pc.y, pc.s * 0.17, 0, TAU); wg.fill() }
  const maze = circleMaze(Math.round(m * (land ? 0.3 : 0.34)))
  const mzx = w * (land ? 0.72 : 0.62), mzy = h * (land ? 0.3 : 0.34)
  const redG = glow('255,40,50'), blueG = glow('60,120,255'), warm = glow('255,200,120'), white = glow('230,240,255')
  const rain = Array.from({ length: 200 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(14, 22), l: rnd(10, 22) }))
  const drops = Array.from({ length: 36 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(2, 5), v: 0, wait: rnd(200) }))
  const beams = [{ x: w * (land ? 0.6 : 0.5), p: 0, v: 0.011 }, { x: w * (land ? 0.88 : 0.86), p: 2, v: 0.008 }]
  const grain = grainLayer(0.08)
  let t = 0, reveal = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // le labyrinthe qui se dessine dans le brouillard, puis s'efface
      reveal = (reveal + 0.0025) % 1.6
      const a = reveal < 1 ? reveal * TAU : TAU
      const fade = reveal < 1.2 ? 1 : 1 - (reveal - 1.2) / 0.4
      ctx.save()
      ctx.translate(mzx, mzy); ctx.rotate(t * 0.0006)
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, maze.width, -Math.PI / 2, -Math.PI / 2 + a); ctx.closePath(); ctx.clip()
      ctx.globalAlpha = 0.14 * fade
      ctx.drawImage(maze, -maze.width / 2, -maze.height / 2)
      ctx.restore()
      ctx.globalAlpha = 1
      strip(ctx, woods, gy - h * 0.48, h)
      // fenêtre du camping-car : lueur jaunâtre vacillante
      ctx.globalCompositeOperation = 'lighter'
      const fl = 0.7 + 0.3 * Math.sin(t * 0.13) * Math.sin(t * 0.07)
      ctx.globalAlpha = 0.35 * fl; dot(ctx, warm, rv.x - rv.s * 0.3, rv.y - rv.s * 0.4, rv.s * 0.3)
      ctx.fillStyle = `rgba(255,190,110,${0.45 * fl})`; ctx.fillRect(rv.x - rv.s * 0.45, rv.y - rv.s * 0.5, rv.s * 0.28, rv.s * 0.14)
      // gyrophare : rouge et bleu en alternance qui baignent les arbres et la route
      const ph = Math.floor(t / 5) % 4
      const rOn = ph === 0 || ph === 1 ? 1 : 0.15, bOn = ph === 2 || ph === 3 ? 1 : 0.15
      ctx.globalAlpha = 0.3 * rOn; dot(ctx, redG, pc.x - pc.s * 0.15, pc.y - pc.s * 0.6, h * 0.3)
      ctx.globalAlpha = 0.34 * bOn; dot(ctx, blueG, pc.x + pc.s * 0.15, pc.y - pc.s * 0.6, h * 0.3)
      ctx.globalAlpha = 0.6 * rOn; dot(ctx, redG, pc.x - pc.s * 0.12, pc.y - pc.s * 0.6, 22)
      ctx.globalAlpha = 0.6 * bOn; dot(ctx, blueG, pc.x + pc.s * 0.12, pc.y - pc.s * 0.6, 22)
      ctx.globalAlpha = rOn; dot(ctx, redG, pc.x - pc.s * 0.12, pc.y - pc.s * 0.6, 7)
      ctx.globalAlpha = bOn; dot(ctx, blueG, pc.x + pc.s * 0.12, pc.y - pc.s * 0.6, 7)
      // reflets sur la route mouillée
      ctx.globalAlpha = 0.25 * rOn; ctx.drawImage(redG, pc.x - pc.s * 0.6, pc.y + 4, pc.s * 0.5, h * 0.12)
      ctx.globalAlpha = 0.25 * bOn; ctx.drawImage(blueG, pc.x + pc.s * 0.1, pc.y + 4, pc.s * 0.5, h * 0.12)
      // lampes torches qui fouillent les bois
      for (const b of beams) {
        const ang = -Math.PI / 2 + Math.sin(t * b.v + b.p) * 0.9 - 0.4
        const bx = b.x, by = gy + h * 0.02, L = h * 0.35
        const gr = ctx.createLinearGradient(bx, by, bx + Math.cos(ang) * L, by + Math.sin(ang) * L)
        gr.addColorStop(0, 'rgba(230,240,255,0.22)'); gr.addColorStop(1, 'rgba(230,240,255,0)')
        ctx.fillStyle = gr; ctx.globalAlpha = 1
        poly(ctx, [[bx, by], [bx + Math.cos(ang - 0.12) * L, by + Math.sin(ang - 0.12) * L], [bx + Math.cos(ang + 0.12) * L, by + Math.sin(ang + 0.12) * L]]); ctx.fill()
        ctx.globalAlpha = 0.8; dot(ctx, white, bx, by, 4)
      }
      ctx.globalCompositeOperation = 'source-over'
      // pluie
      ctx.strokeStyle = 'rgba(190,205,220,0.22)'; ctx.lineWidth = 1
      ctx.globalAlpha = 1
      ctx.beginPath()
      for (const r of rain) {
        r.y += r.v; r.x -= r.v * 0.18
        if (r.y > h) { r.y = -20; r.x = rnd(w * 1.2) }
        ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + r.l * 0.18, r.y - r.l)
      }
      ctx.stroke()
      // gouttes sur la vitre : elles s'accrochent puis glissent
      for (const d of drops) {
        if (d.wait > 0) d.wait--
        else { d.v = Math.min(d.v + 0.15, 6); d.y += d.v; d.x += rnd(-0.4, 0.4) }
        if (d.y > h + 10) { d.y = rnd(-20, h * 0.6); d.x = rnd(w); d.v = 0; d.wait = rnd(60, 300) }
        if (d.v > 0.5) { ctx.strokeStyle = 'rgba(200,215,230,0.12)'; ctx.lineWidth = d.r * 0.7; ctx.beginPath(); ctx.moveTo(d.x, d.y - d.v * 6); ctx.lineTo(d.x, d.y); ctx.stroke() }
        ctx.fillStyle = 'rgba(10,14,18,0.35)'; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, TAU); ctx.fill()
        ctx.fillStyle = 'rgba(220,230,240,0.45)'; ctx.beginPath(); ctx.arc(d.x - d.r * 0.3, d.y - d.r * 0.3, d.r * 0.35, 0, TAU); ctx.fill()
      }
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Creed : le ring sous les projecteurs, Adonis contre son adversaire ═════════════
function drawBoxer(g, x, y, s, dir, punch, hook, bob, trunks, hit) {
  g.save(); g.translate(x, y); g.scale(dir * s, s)
  const by = bob * 0.035
  const lean = hit ? -0.12 : 0.06 + punch * 0.08
  const hx = 0.08 + lean * 1.5 + (hit ? -0.08 : 0), hy = -1.9 + by
  const sb = [-0.13 + lean, -1.62 + by], sf = [0.2 + lean, -1.6 + by]
  const rearG = hook > 0 ? [sb[0] + 0.35 + hook * 0.6, sb[1] - 0.06 - Math.sin(hook * Math.PI) * 0.12] : [hx + 0.12, hy + 0.14]
  const ex = 0.36 + punch * 0.85, ey = -1.62 + by - punch * 0.04
  g.lineCap = 'round'; g.lineJoin = 'round'
  // silhouette complète (deux passes : liseré des projecteurs au-dessus, puis peau sombre)
  const body = (dx, dy, col) => {
    g.strokeStyle = col; g.fillStyle = col
    g.lineWidth = 0.21
    g.beginPath(); g.moveTo(-0.1 + dx, -1.0 + by + dy); g.lineTo(-0.3 + dx, -0.52 + dy); g.stroke()
    g.beginPath(); g.moveTo(0.12 + dx, -1.0 + by + dy); g.lineTo(0.3 + dx, -0.5 + dy); g.stroke()
    g.lineWidth = 0.15
    g.beginPath(); g.moveTo(-0.3 + dx, -0.52 + dy); g.lineTo(-0.44 + dx, -0.04 + dy); g.stroke()
    g.beginPath(); g.moveTo(0.3 + dx, -0.5 + dy); g.lineTo(0.38 + dx, -0.04 + dy); g.stroke()
    // torse en V, épaules rondes
    g.beginPath()
    g.moveTo(-0.16 + dx, -1.04 + by + dy)
    g.quadraticCurveTo(-0.3 + lean + dx, -1.35 + by + dy, sb[0] - 0.06 + dx, sb[1] + dy)
    g.lineTo(sf[0] + 0.06 + dx, sf[1] + dy)
    g.quadraticCurveTo(0.3 + lean + dx, -1.3 + by + dy, 0.18 + dx, -1.04 + by + dy)
    g.closePath(); g.fill()
    for (const [px, py] of [sb, sf]) { g.beginPath(); g.arc(px + dx, py + dy, 0.075, 0, TAU); g.fill() }
    g.lineWidth = 0.1; g.beginPath(); g.moveTo(0.04 + lean + dx, -1.62 + by + dy); g.lineTo(hx + dx, hy + 0.08 + dy); g.stroke() // cou
    g.beginPath(); g.ellipse(hx + dx, hy + dy, 0.115, 0.14, 0.15, 0, TAU); g.fill() // tête, menton rentré
    g.lineWidth = 0.11
    g.beginPath(); g.moveTo(sb[0] + dx, sb[1] + dy); g.lineTo(sb[0] + 0.06 + hook * 0.3 + dx, sb[1] + 0.3 - hook * 0.22 + dy); g.lineTo(rearG[0] + dx, rearG[1] + dy); g.stroke()
    g.beginPath(); g.moveTo(sf[0] + dx, sf[1] + dy); g.lineTo(sf[0] + 0.12 + punch * 0.3 + dx, sf[1] + 0.3 - punch * 0.3 + dy); g.lineTo(ex + dx, ey + dy); g.stroke()
  }
  body(0, -0.03, 'rgba(255,232,205,0.7)')
  body(0, 0, '#0b0706')
  // modelé : dorsaux et pectoraux à peine éclairés
  g.strokeStyle = 'rgba(255,220,190,0.12)'; g.lineWidth = 0.02
  g.beginPath(); g.moveTo(0.03 + lean, -1.5 + by); g.quadraticCurveTo(0.1 + lean, -1.3 + by, 0.02, -1.12 + by); g.stroke()
  // short et ceinture
  g.fillStyle = trunks
  poly(g, [[-0.19, -1.1 + by], [0.21, -1.1 + by], [0.27, -0.7 + by], [0.03, -0.68 + by], [-0.04, -0.78 + by], [-0.25, -0.7 + by]]); g.fill()
  g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(-0.19, -1.1 + by, 0.4, 0.045)
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0.12, -1.06 + by, 0.04, 0.34)
  // chaussures
  g.fillStyle = '#1e1818'; g.fillRect(-0.55, -0.06, 0.22, 0.07); g.fillRect(0.3, -0.06, 0.22, 0.07)
  // gants rouges, reflet des projecteurs
  for (const [gx, gy] of [rearG, [ex, ey]]) {
    g.fillStyle = '#7a0c10'; g.beginPath(); g.ellipse(gx, gy, 0.13, 0.11, 0, 0, TAU); g.fill()
    g.fillStyle = '#a8161a'; g.beginPath(); g.ellipse(gx + 0.01, gy - 0.02, 0.1, 0.07, 0, 0, TAU); g.fill()
    g.fillStyle = 'rgba(255,190,180,0.7)'; g.beginPath(); g.ellipse(gx - 0.02, gy - 0.06, 0.05, 0.02, 0, 0, TAU); g.fill()
  }
  g.restore()
}

function creedSetup(ctx, w, h) {
  const land = w > h, m = Math.min(w, h)
  const rx = w * (land ? 0.66 : 0.58), rTop = h * (land ? 0.44 : 0.48), rFront = h * (land ? 0.62 : 0.64)
  const halfB = w * (land ? 0.2 : 0.34), halfF = w * (land ? 0.3 : 0.48)
  // gradins et foule dans la pénombre
  const [crowd, cg] = cv(w, h)
  for (let row = 0; row < 12; row++) {
    const y = h * (0.2 + row * 0.03), r = 2 + row * 0.5
    cg.fillStyle = `rgba(${18 + row * 3},${10 + row * 2},${12 + row * 2},1)`
    for (let x = -r; x < w + r; x += r * rnd(2, 2.8)) {
      const yy = y + rnd(-r * 0.5, r * 0.5)
      cg.beginPath(); cg.arc(x, yy, r, 0, TAU); cg.fill()
      cg.beginPath(); cg.ellipse(x, yy + r * 2.2, r * 1.4, r * 1.5, 0, Math.PI, 0); cg.fill()
      if (Math.random() < 0.5) { cg.strokeStyle = 'rgba(255,215,190,0.12)'; cg.lineWidth = 1; cg.beginPath(); cg.arc(x, yy, r, Math.PI * 1.1, Math.PI * 1.9); cg.stroke() }
    }
  }
  const fadeC = cg.createLinearGradient(0, h * 0.15, 0, h * 0.35)
  fadeC.addColorStop(0, 'rgba(0,0,0,1)'); fadeC.addColorStop(1, 'rgba(0,0,0,0)')
  cg.globalCompositeOperation = 'destination-out'; cg.fillStyle = fadeC; cg.fillRect(0, h * 0.15, w, h * 0.2)
  cg.globalCompositeOperation = 'source-over'
  // le ring : tapis, poteaux, cordes du fond
  const [ringB, rb] = cv(w, h), [ringF, rf] = cv(w, h)
  const BL = [rx - halfB, rTop], BR = [rx + halfB, rTop], FL = [rx - halfF, rFront], FR = [rx + halfF, rFront]
  const mat = rb.createRadialGradient(rx, (rTop + rFront) / 2, 0, rx, (rTop + rFront) / 2, halfF)
  mat.addColorStop(0, '#a8a29a'); mat.addColorStop(0.45, '#5e5954'); mat.addColorStop(1, '#1c1918')
  rb.fillStyle = mat; poly(rb, [BL, BR, FR, FL]); rb.fill()
  // logo central évoqué : simple cercle rouge au sol
  rb.strokeStyle = 'rgba(160,20,24,0.55)'; rb.lineWidth = 3
  rb.beginPath(); rb.ellipse(rx, (rTop + rFront) / 2 + 4, halfB * 0.35, (rFront - rTop) * 0.2, 0, 0, TAU); rb.stroke()
  // tablier avant (jupe rouge sombre)
  rf.fillStyle = '#3a080a'
  poly(rf, [FL, FR, [FR[0] + 6, rFront + h * 0.06], [FL[0] - 6, rFront + h * 0.06]]); rf.fill()
  rf.fillStyle = 'rgba(255,200,190,0.15)'; rf.fillRect(FL[0], rFront, FR[0] - FL[0], 2)
  const post = (g, [x, y], H) => { g.fillStyle = '#16100f'; g.fillRect(x - 4, y - H, 8, H); g.fillStyle = '#8a0f12'; g.fillRect(x - 6, y - H, 12, H * 0.5) }
  const postH = h * 0.12
  const ropes = (g, A, B, HA, HB, cols) => {
    for (let i = 0; i < 3; i++) {
      const ya = A[1] - HA * (0.3 + i * 0.3), yb = B[1] - HB * (0.3 + i * 0.3)
      g.strokeStyle = cols[i]; g.lineWidth = 2 + (HA / postH) * 1.5
      g.beginPath(); g.moveTo(A[0], ya); g.quadraticCurveTo((A[0] + B[0]) / 2, (ya + yb) / 2 + 3, B[0], yb); g.stroke()
    }
  }
  const rc = ['#e8e2da', '#a8181c', '#e8e2da']
  const hB = postH * 0.75
  post(rb, BL, hB); post(rb, BR, hB)
  ropes(rb, BL, BR, hB, hB, rc)
  ropes(rb, BL, FL, hB, postH, rc); ropes(rb, BR, FR, hB, postH, rc)
  post(rf, FL, postH); post(rf, FR, postH)
  ropes(rf, FL, FR, postH, postH, rc)
  // portique d'éclairage au-dessus du ring
  const tY = h * (land ? 0.12 : 0.18)
  const lamps = []
  for (let i = 0; i < 6; i++) lamps.push([rx - halfB * 1.1 + (i / 5) * halfB * 2.2, tY])
  const [cones, kg] = cv(w, h)
  kg.globalCompositeOperation = 'lighter'
  for (const [lx, ly] of lamps) {
    const gr = kg.createLinearGradient(lx, ly, lx, rFront)
    gr.addColorStop(0, 'rgba(255,240,215,0.16)'); gr.addColorStop(1, 'rgba(255,240,215,0.02)')
    kg.fillStyle = gr
    poly(kg, [[lx - 6, ly], [lx + 6, ly], [rx + (lx - rx) * 0.3 + halfB * 0.5, rFront], [rx + (lx - rx) * 0.3 - halfB * 0.5, rFront]]); kg.fill()
  }
  const lamp = glow('255,240,215'), flashG = glow('255,255,255'), haze = glow('120,110,120'), sweatG = glow('255,245,230'), redG = glow('200,20,30')
  const smoke = Array.from({ length: 10 }, () => ({ x: rnd(w), y: rnd(tY, rTop), r: rnd(80, 180) * (m / 700 + 0.4), v: rnd(0.1, 0.3) }))
  const motes = Array.from({ length: 80 }, () => ({ x: rx + rnd(-halfB, halfB), y: rnd(tY, rFront), v: rnd(0.05, 0.25), p: rnd(TAU) }))
  const sweat = []
  const flashes = []
  const bs = (rFront - rTop) * (land ? 0.8 : 0.72)
  const A = { x: rx - halfB * 0.35, dir: 1, punch: 0, hook: 0, hit: 0 }, B = { x: rx + halfB * 0.35, dir: -1, punch: 0, hook: 0, hit: 0 }
  const grain = grainLayer(0.07)
  let t = 0, nextP = 60, action = null
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      strip(ctx, crowd, h * 0.15, h * 0.6)
      // flashs d'appareils photo dans le public
      ctx.globalCompositeOperation = 'lighter'
      if (Math.random() < 0.08) flashes.push({ x: rnd(w), y: h * rnd(0.22, 0.55), l: 4 })
      for (let i = flashes.length - 1; i >= 0; i--) { const f = flashes[i]; ctx.globalAlpha = f.l / 4; dot(ctx, flashG, f.x, f.y, 9); if (--f.l <= 0) flashes.splice(i, 1) }
      // brume et cônes de lumière
      for (const s of smoke) { s.x += s.v; if (s.x - s.r > w) s.x = -s.r; ctx.globalAlpha = 0.1; dot(ctx, haze, s.x, s.y, s.r) }
      ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 0.02); strip(ctx, cones, tY, rFront)
      ctx.globalCompositeOperation = 'source-over'
      // portique
      ctx.globalAlpha = 1
      ctx.fillStyle = '#0c0a0c'; ctx.fillRect(lamps[0][0] - 20, tY - 8, lamps[5][0] - lamps[0][0] + 40, 8)
      ctx.strokeStyle = 'rgba(40,36,40,1)'; ctx.lineWidth = 1
      ctx.beginPath(); for (let x = lamps[0][0] - 20; x < lamps[5][0] + 20; x += 10) { ctx.moveTo(x, tY - 8); ctx.lineTo(x + 10, tY) } ctx.stroke()
      ctx.globalCompositeOperation = 'lighter'
      for (const [lx, ly] of lamps) { ctx.globalAlpha = 0.9; dot(ctx, lamp, lx, ly + 2, 10); ctx.globalAlpha = 0.25; dot(ctx, lamp, lx, ly + 2, 40) }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      strip(ctx, ringB, rTop - postH - 6, rFront + 4)
      // l'échange : jab, crochet, l'adversaire encaisse
      if (--nextP <= 0 && !action) { action = { who: Math.random() < 0.7 ? A : B, type: Math.random() < 0.5 ? 'jab' : 'hook', l: 0 }; nextP = Math.round(rnd(40, 110)) }
      if (action) {
        action.l++
        const p = Math.sin(Math.min(1, action.l / 14) * Math.PI)
        if (action.type === 'jab') action.who.punch = p; else action.who.hook = p
        const other = action.who === A ? B : A
        if (action.l === 7) {
          other.hit = 10
          const hxp = action.who.x + action.who.dir * bs * 0.5, hyp = rFront - bs * 0.07 - bs * 1.85
          for (let i = 0; i < 22; i++) sweat.push({ x: hxp, y: hyp, vx: action.who.dir * rnd(0.5, 4), vy: rnd(-3, 1), l: rnd(20, 40) })
          for (let i = 0; i < 10; i++) flashes.push({ x: rnd(w), y: h * rnd(0.22, 0.55), l: 5 })
          if (action.type === 'hook') { ctx.globalAlpha = 0.05; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1 }
        }
        if (action.l > 14) { action.who.punch = 0; action.who.hook = 0; action = null }
      }
      // déplacement : ils tournent l'un autour de l'autre
      const sway = Math.sin(t * 0.02) * halfB * 0.12
      A.x = rx - halfB * 0.32 + sway; B.x = rx + halfB * 0.32 + sway * 0.6
      const fy = rFront - (rFront - rTop) * 0.35
      // ombres au sol
      ctx.fillStyle = 'rgba(0,0,0,0.35)'
      for (const b of [A, B]) { ctx.beginPath(); ctx.ellipse(b.x, fy, bs * 0.4, bs * 0.05, 0, 0, TAU); ctx.fill() }
      for (const b of [B, A]) {
        drawBoxer(ctx, b.x, fy, bs, b.dir, b.punch, b.hook, Math.sin(t * 0.18 + (b === A ? 0 : 1.7)), b === A ? '#8a0f12' : '#1a2a5a', b.hit > 0)
        if (b.hit > 0) b.hit--
      }
      // sueur qui gicle sous les projecteurs
      ctx.globalCompositeOperation = 'lighter'
      for (let i = sweat.length - 1; i >= 0; i--) {
        const d = sweat[i]
        d.x += d.vx; d.y += d.vy; d.vy += 0.15
        ctx.globalAlpha = d.l / 40; dot(ctx, sweatG, d.x, d.y, 3)
        if (--d.l <= 0) sweat.splice(i, 1)
      }
      for (const d of motes) {
        d.y += d.v; d.x += Math.sin(t * 0.01 + d.p) * 0.2
        if (d.y > rFront) d.y = tY
        ctx.globalAlpha = 0.35; dot(ctx, sweatG, d.x, d.y, 2)
      }
      // halo rouge au bas de l'écran (ambiance Creed)
      ctx.globalAlpha = 0.25 + 0.05 * Math.sin(t * 0.03); dot(ctx, redG, rx, h * 1.05, w * 0.5)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      strip(ctx, ringF, rFront - postH - 6, rFront + h * 0.07)
      grain(ctx, w, h)
    },
  }
}

// ═════════════ 28 jours plus tard : Londres déserte à l'aube, Westminster, les infectés ═════════════
function drawInfected(g, x, y, s, ph) {
  // silhouette qui sprinte, désarticulée
  const a = Math.sin(ph), b = Math.sin(ph + Math.PI)
  g.save(); g.translate(x, y); g.scale(-s, s)
  g.strokeStyle = '#060404'; g.fillStyle = '#060404'; g.lineCap = 'round'; g.lineJoin = 'round'
  g.lineWidth = 0.13
  for (const k of [a, b]) { g.beginPath(); g.moveTo(0, -0.95); g.lineTo(0.3 * k + 0.08, -0.5); g.lineTo(0.42 * k - 0.1 + (k < 0 ? -0.2 : 0), -0.02 - Math.max(0, -k) * 0.2); g.stroke() }
  poly(g, [[-0.1, -0.95], [0.1, -0.98], [0.42, -1.6], [0.2, -1.66]]); g.fill()
  g.beginPath(); g.arc(0.5, -1.72, 0.11, 0, TAU); g.fill()
  g.lineWidth = 0.09
  g.beginPath(); g.moveTo(0.34, -1.55); g.lineTo(0.5 - b * 0.25, -1.25); g.lineTo(0.7 - b * 0.3, -1.4 + a * 0.1); g.stroke()
  g.beginPath(); g.moveTo(0.3, -1.5); g.lineTo(0.2 + a * 0.3, -1.15); g.lineTo(0.35 + a * 0.4, -1.0); g.stroke()
  g.restore()
}

function londonSetup(ctx, w, h) {
  const land = w > h, m = Math.min(w, h)
  const hz = h * (land ? 0.56 : 0.56)
  const [city, cg] = cv(w, h)
  // rive lointaine : immeubles bas dans la brume
  cg.fillStyle = 'rgba(70,52,50,0.8)'
  for (let x = -10; x < w;) { const bw = rnd(20, 50), bh = h * rnd(0.02, 0.06); cg.fillRect(x, hz - bh, bw, bh + 4); x += bw }
  // le palais de Westminster : longue façade gothique hérissée de flèches
  const pal0 = w * (land ? 0.45 : 0.25), pal1 = w * (land ? 0.82 : 0.78), palH = h * 0.06
  cg.fillStyle = '#1a1212'
  cg.fillRect(pal0, hz - palH, pal1 - pal0, palH + 4)
  for (let x = pal0; x < pal1; x += 9) { cg.fillRect(x, hz - palH - 6, 3, 6); cg.beginPath(); cg.moveTo(x - 1, hz - palH - 6); cg.lineTo(x + 1.5, hz - palH - 14); cg.lineTo(x + 4, hz - palH - 6); cg.fill() }
  // tour Victoria (carrée, massive) à gauche du palais
  cg.fillRect(pal0 - m * 0.02, hz - palH - h * 0.1, m * 0.05, h * 0.1 + palH)
  for (let i = 0; i < 4; i++) cg.fillRect(pal0 - m * 0.02 + i * m * 0.015, hz - palH - h * 0.115, m * 0.006, h * 0.016)
  // fenêtres en ogive (alignements)
  cg.fillStyle = 'rgba(255,160,120,0.08)'
  for (let x = pal0 + 4; x < pal1 - 4; x += 7) cg.fillRect(x, hz - palH * 0.75, 2, palH * 0.5)
  // la tour de l'horloge (Big Ben)
  const bx = w * (land ? 0.86 : 0.84), bW = m * (land ? 0.05 : 0.07), bH = h * (land ? 0.42 : 0.36)
  const top = hz - bH
  cg.fillStyle = '#140d0d'
  cg.fillRect(bx - bW / 2, top + bH * 0.3, bW, bH * 0.7)
  cg.fillRect(bx - bW * 0.6, top + bH * 0.18, bW * 1.2, bH * 0.13) // chambre de l'horloge
  cg.fillRect(bx - bW * 0.5, top + bH * 0.1, bW, bH * 0.08) // beffroi
  poly(cg, [[bx - bW * 0.5, top + bH * 0.1], [bx - bW * 0.3, top + bH * 0.03], [bx, top - bH * 0.02], [bx + bW * 0.3, top + bH * 0.03], [bx + bW * 0.5, top + bH * 0.1]]); cg.fill()
  cg.fillRect(bx - 1, top - bH * 0.1, 2, bH * 0.09) // flèche
  for (const dx of [-0.6, 0.6]) { poly(cg, [[bx + bW * dx - 2, top + bH * 0.18], [bx + bW * dx, top + bH * 0.11], [bx + bW * dx + 2, top + bH * 0.18]]); cg.fill() }
  // cadran (éteint, ivoire sale)
  const clockY = top + bH * 0.245, clockR = bW * 0.38
  cg.fillStyle = 'rgba(200,180,150,0.32)'; cg.beginPath(); cg.arc(bx, clockY, clockR, 0, TAU); cg.fill()
  cg.strokeStyle = '#140d0d'; cg.lineWidth = 1.2
  cg.beginPath(); cg.moveTo(bx, clockY); cg.lineTo(bx + clockR * 0.5, clockY - clockR * 0.5); cg.moveTo(bx, clockY); cg.lineTo(bx, clockY - clockR * 0.8); cg.stroke()
  // nervures verticales de la tour
  cg.fillStyle = 'rgba(255,170,130,0.1)'
  for (let i = 1; i < 4; i++) cg.fillRect(bx - bW / 2 + (bW * i) / 4, top + bH * 0.32, 1, bH * 0.68)
  // la Tamise et ses reflets
  const rg = cg.createLinearGradient(0, hz, 0, hz + h * 0.1)
  rg.addColorStop(0, '#3a2626'); rg.addColorStop(1, '#120c0c')
  cg.fillStyle = rg; cg.fillRect(0, hz, w, h * 0.12)
  // le pont de Westminster : parapet et lampadaires en enfilade
  const deck = hz + h * 0.1
  cg.fillStyle = '#0b0808'; cg.fillRect(0, deck, w, h - deck)
  cg.fillStyle = '#100b0b'; cg.fillRect(0, deck - h * 0.03, w, h * 0.03)
  for (let x = 0; x < w; x += 12) { cg.fillStyle = 'rgba(0,0,0,0.6)'; cg.fillRect(x + 3, deck - h * 0.025, 5, h * 0.02) }
  const lampX = []
  for (let x = w * 0.08; x < w; x += w * 0.2) {
    lampX.push(x)
    cg.fillStyle = '#080505'
    cg.fillRect(x - 2, deck - h * 0.14, 4, h * 0.14)
    cg.fillRect(x - 12, deck - h * 0.12, 24, 2)
    for (const dx of [-12, 0, 12]) { cg.beginPath(); cg.arc(x + dx, deck - h * 0.125 - (dx ? 0 : 6), 4, 0, TAU); cg.fill() }
  }
  // le bus à impériale renversé sur le flanc (rouge éteint)
  const busX = w * (land ? 0.5 : 0.3), busY = deck + h * 0.02, busW = m * (land ? 0.32 : 0.38), busH = busW * 0.28
  cg.save(); cg.translate(busX, busY); cg.rotate(-0.05)
  const bgr = cg.createLinearGradient(0, -busH, 0, 0); bgr.addColorStop(0, '#5a1612'); bgr.addColorStop(1, '#2a0808')
  cg.fillStyle = bgr; cg.beginPath(); cg.roundRect(-busW / 2, -busH, busW, busH, busH * 0.12); cg.fill()
  cg.fillStyle = 'rgba(14,6,6,0.9)'
  for (let i = 0; i < 7; i++) cg.fillRect(-busW / 2 + busW * 0.05 + i * busW * 0.13, -busH * 0.92, busW * 0.1, busH * 0.34)
  for (let i = 0; i < 7; i++) cg.fillRect(-busW / 2 + busW * 0.05 + i * busW * 0.13, -busH * 0.48, busW * 0.1, busH * 0.32)
  cg.fillStyle = '#0a0404'; for (const dx of [-0.32, 0.3]) { cg.beginPath(); cg.arc(busW * dx, -busH - 2, busH * 0.16, Math.PI, 0); cg.fill() }
  cg.fillStyle = 'rgba(255,150,120,0.2)'; cg.fillRect(-busW / 2, -busH, busW, 2)
  cg.restore()
  // voiture abandonnée, portière ouverte
  cg.fillStyle = '#0a0707'
  const cx2 = w * (land ? 0.18 : 0.8), cy2 = deck + h * 0.05, cs = m * 0.08
  poly(cg, [[cx2 - cs, cy2], [cx2 - cs, cy2 - cs * 0.3], [cx2 - cs * 0.4, cy2 - cs * 0.35], [cx2 - cs * 0.2, cy2 - cs * 0.6], [cx2 + cs * 0.4, cy2 - cs * 0.6], [cx2 + cs * 0.6, cy2 - cs * 0.32], [cx2 + cs, cy2 - cs * 0.28], [cx2 + cs, cy2]]); cg.fill()
  poly(cg, [[cx2 - cs * 0.2, cy2 - cs * 0.55], [cx2 - cs * 0.6, cy2 - cs * 0.75], [cx2 - cs * 0.6, cy2 - cs * 0.15], [cx2 - cs * 0.2, cy2 - cs * 0.1]]); cg.fill()
  // la grande roue (rotation lente)
  const eyeR = m * (land ? 0.26 : 0.24), ex = w * (land ? 0.6 : 0.56), ey = hz - eyeR * 1.02
  const [eye, eg] = cv(eyeR * 2 + 20, eyeR * 2 + 20)
  const ec = eyeR + 10
  eg.strokeStyle = 'rgba(40,26,26,0.9)'; eg.lineWidth = 2.5
  eg.beginPath(); eg.arc(ec, ec, eyeR, 0, TAU); eg.stroke()
  eg.lineWidth = 1; eg.beginPath(); eg.arc(ec, ec, eyeR * 0.94, 0, TAU); eg.stroke()
  eg.lineWidth = 0.7
  for (let i = 0; i < 32; i++) { const a = (i / 32) * TAU; eg.beginPath(); eg.moveTo(ec, ec); eg.lineTo(ec + Math.cos(a) * eyeR, ec + Math.sin(a) * eyeR); eg.stroke() }
  eg.fillStyle = 'rgba(40,26,26,0.95)'
  for (let i = 0; i < 32; i++) { const a = (i / 32) * TAU; eg.beginPath(); eg.ellipse(ec + Math.cos(a) * eyeR * 1.04, ec + Math.sin(a) * eyeR * 1.04, 4, 2.5, a, 0, TAU); eg.fill() }
  eg.beginPath(); eg.arc(ec, ec, eyeR * 0.05, 0, TAU); eg.fill()
  const crows = Array.from({ length: 16 }, () => ({ a: rnd(TAU), r: rnd(0.4, 1) * m * 0.18, v: rnd(0.006, 0.012), p: rnd(TAU), dy: rnd(-0.05, 0.05) }))
  const papers = Array.from({ length: 22 }, () => ({ x: rnd(w), y: rnd(deck - h * 0.1, h), vx: rnd(0.6, 2), a: rnd(TAU), s: rnd(4, 9), p: rnd(TAU) }))
  const ash = Array.from({ length: 90 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.2, 0.6), p: rnd(TAU) }))
  const sunG = glow('255,140,90'), redG = glow('227,23,10'), lampG = glow('255,190,140')
  const grain = grainLayer(0.14, true)
  let t = 0, runner = null, nextR = 150, rage = 0, walker = { x: -m * 0.05 }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // soleil rouge voilé de l'aube
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.45 + 0.05 * Math.sin(t * 0.01); dot(ctx, sunG, w * 0.7, hz - h * 0.05, h * 0.45)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(t * 0.0005); ctx.drawImage(eye, -ec, -ec); ctx.restore()
      // pied de la roue
      ctx.strokeStyle = 'rgba(40,26,26,0.9)'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - eyeR * 0.35, hz); ctx.moveTo(ex, ey); ctx.lineTo(ex + eyeR * 0.1, hz); ctx.stroke()
      strip(ctx, city, top - bH * 0.12, h)
      // reflets du soleil sur la Tamise
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 6; i++) {
        ctx.globalAlpha = 0.12 + 0.08 * Math.sin(t * 0.05 + i)
        ctx.drawImage(sunG, w * 0.7 - w * 0.1 + Math.sin(t * 0.02 + i * 2) * 20, hz + h * (0.01 + i * 0.012), w * 0.2, 3)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      // corbeaux qui tournent autour de la tour
      ctx.fillStyle = '#0a0606'
      for (const c of crows) {
        c.a += c.v
        const x = bx + Math.cos(c.a) * c.r * 1.6, y = top + h * 0.05 + Math.sin(c.a) * c.r * 0.5 + h * c.dy
        const f = Math.sin(t * 0.4 + c.p) * 3
        ctx.beginPath(); ctx.moveTo(x - 6, y - f); ctx.quadraticCurveTo(x - 2, y - 2, x, y); ctx.quadraticCurveTo(x + 2, y - 2, x + 6, y - f); ctx.lineTo(x, y + 1.5); ctx.fill()
      }
      // Jim, seul sur le pont, en tenue d'hôpital
      const deck = hz + h * 0.1
      walker.x += w / 2400
      if (walker.x > w + 20) walker.x = -20
      const ws = m * 0.04, wp = t * 0.12
      ctx.fillStyle = '#d8d0c8'
      ctx.fillRect(walker.x - ws * 0.12, deck - ws * 1.55, ws * 0.24, ws * 0.7)
      ctx.fillStyle = '#0a0808'
      ctx.beginPath(); ctx.arc(walker.x, deck - ws * 1.7, ws * 0.12, 0, TAU); ctx.fill()
      ctx.strokeStyle = '#0a0808'; ctx.lineWidth = ws * 0.1; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(walker.x, deck - ws * 0.85); ctx.lineTo(walker.x + Math.sin(wp) * ws * 0.2, deck); ctx.moveTo(walker.x, deck - ws * 0.85); ctx.lineTo(walker.x - Math.sin(wp) * ws * 0.2, deck); ctx.stroke()
      // un infecté surgit et traverse en sprintant
      if (!runner && --nextR <= 0) runner = { x: w + m * 0.1, ph: 0 }
      if (runner) {
        runner.x -= w / 70; runner.ph += 0.9
        const jx = rnd(-2, 2)
        drawInfected(ctx, runner.x + jx, deck + h * 0.06, m * (land ? 0.11 : 0.1), runner.ph)
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9
        dot(ctx, redG, runner.x - m * 0.055 + jx, deck + h * 0.06 - m * 0.19, 5)
        ctx.globalCompositeOperation = 'source-over'
        if (runner.x < w * 0.6 && rage === 0) rage = 26
        if (runner.x < -m * 0.2) { runner = null; nextR = Math.round(rnd(380, 600)) }
      }
      // papiers et avis de recherche qui volent
      ctx.fillStyle = 'rgba(220,210,190,0.5)'
      for (const p of papers) {
        p.x += p.vx; p.y += Math.sin(t * 0.03 + p.p) * 0.8; p.a += 0.05
        if (p.x > w + 10) { p.x = -10; p.y = rnd(deck - h * 0.1, h) }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, Math.sin(p.a * 1.3)); ctx.fillRect(-p.s / 2, -p.s * 0.7, p.s, p.s * 1.4); ctx.restore()
      }
      ctx.fillStyle = 'rgba(160,140,130,0.45)'
      for (const a of ash) {
        a.y += a.v; a.x += 0.4 + Math.sin(t * 0.02 + a.p) * 0.3
        if (a.y > h) { a.y = -3; a.x = rnd(w) }
        if (a.x > w) a.x = 0
        ctx.fillRect(a.x, a.y, 1.6, 1.6)
      }
      // la rage : pulsation rouge et image qui saute (≤ 8 %)
      if (rage > 0) {
        rage--
        ctx.globalAlpha = 0.07 * (rage / 26); ctx.fillStyle = '#e3170a'; ctx.fillRect(0, 0, w, h)
        if (rage % 6 < 2) { ctx.globalAlpha = 0.5; ctx.drawImage(ctx.canvas, 0, 0, ctx.canvas.width, ctx.canvas.height, rnd(-6, 6), 0, w, h) }
        if (rage === 0) rage = -40
      } else if (rage < 0) rage++
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Heat : Los Angeles la nuit, l'autoroute, LAX et les feux d'approche ═════════════
function heatSetup(ctx, w, h) {
  const land = w > h, m = Math.min(w, h)
  const hz = h * (land ? 0.5 : 0.52)
  // downtown : tours vitrées, fenêtres froides et quelques chaudes
  const [city, cg] = cv(w, h)
  cg.fillStyle = '#0a1426'
  cg.beginPath(); cg.moveTo(0, hz)
  for (let x = 0; x <= w; x += 16) cg.lineTo(x, hz - h * 0.04 - Math.sin(x * 0.004) * h * 0.02)
  cg.lineTo(w, hz); cg.fill()
  const warn = []
  const tower = (x, bw, bh, crown) => {
    const g2 = cg.createLinearGradient(x, 0, x + bw, 0)
    const tone = rnd(0.7, 1.15)
    g2.addColorStop(0, '#081226'); g2.addColorStop(0.55, `rgba(${14 * tone | 0},${28 * tone | 0},${54 * tone | 0},1)`); g2.addColorStop(0.62, `rgba(${40 * tone | 0},${70 * tone | 0},${110 * tone | 0},1)`); g2.addColorStop(1, '#0a1630')
    cg.fillStyle = g2; cg.fillRect(x, hz - bh, bw, bh)
    const lit = rnd(0.12, 0.4)
    for (let yy = hz - bh + 5; yy < hz - 2; yy += 4) for (let xx = x + 2; xx < x + bw - 2; xx += 3) {
      const r = Math.random()
      if (r < lit) { cg.fillStyle = r < 0.05 ? 'rgba(255,210,150,0.7)' : `rgba(170,210,255,${rnd(0.25, 0.7)})`; cg.fillRect(xx, yy, 1.5, 1.5) }
    }
    cg.fillStyle = 'rgba(160,200,255,0.18)'; cg.fillRect(x, hz - bh, 1, bh)
    if (crown === 1) { cg.fillStyle = '#0c1a34'; cg.fillRect(x + bw * 0.12, hz - bh - bw * 0.35, bw * 0.76, bw * 0.35); for (let i = 0; i < 3; i++) { cg.fillStyle = `rgba(200,230,255,${0.75 - i * 0.2})`; cg.fillRect(x + bw * 0.12, hz - bh - bw * 0.35 + i * bw * 0.1, bw * 0.76, 1.5) } }
    if (crown === 2) { cg.fillStyle = '#0f1f3c'; poly(cg, [[x, hz - bh], [x + bw / 2, hz - bh - bw * 0.8], [x + bw, hz - bh]]); cg.fill() }
    warn.push([x + bw / 2, hz - bh - (crown ? bw * 0.4 : 2)])
  }
  const cx0 = w * (land ? 0.5 : 0.4), span = w * (land ? 0.42 : 0.6)
  for (let i = 0; i < 16; i++) {
    const x = cx0 + rnd(span), d = 1 - Math.abs((x - cx0 - span / 2) / (span / 2))
    tower(x, rnd(14, 30) * (m / 700 + 0.5), h * (0.06 + d * rnd(0.12, 0.26)), Math.random() < 0.3 ? (Math.random() < 0.5 ? 1 : 2) : 0)
  }
  tower(cx0 + span * 0.5, 34 * (m / 700 + 0.5), h * 0.36, 1) // la plus haute, couronne éclairée
  // nappe de lumières de la ville (grille orange sodium)
  for (let i = 0; i < 900; i++) {
    const y = hz + Math.pow(Math.random(), 1.5) * h * 0.08
    cg.fillStyle = Math.random() < 0.7 ? `rgba(255,170,90,${rnd(0.2, 0.7)})` : `rgba(180,220,255,${rnd(0.2, 0.6)})`
    cg.fillRect(rnd(w), y, 1.3, 1.3)
  }
  // l'autoroute surélevée
  const fwy = hz + h * 0.09
  cg.fillStyle = '#050a14'; cg.fillRect(0, fwy, w, h * 0.018)
  for (let x = 20; x < w; x += w * 0.08) cg.fillRect(x, fwy, 4, h * 0.03)
  // sol de l'aéroport et pistes
  const ground = fwy + h * 0.018
  const gg = cg.createLinearGradient(0, ground, 0, h)
  gg.addColorStop(0, '#040a16'); gg.addColorStop(1, '#01040a')
  cg.fillStyle = gg; cg.fillRect(0, ground, w, h - ground)
  // feux d'approche en perspective vers le seuil de piste (point de fuite à gauche)
  const vpx = w * (land ? 0.3 : 0.2), vpy = ground + h * 0.01
  const rowsL = []
  for (let i = 1; i <= 14; i++) {
    const k = Math.pow(i / 14, 1.8)
    const x = vpx + k * w * 0.85, y = vpy + k * (h - vpy) * 0.95
    rowsL.push([x, y, 1 + k * 10])
    cg.fillStyle = 'rgba(255,240,210,0.65)'
    for (let j = -3; j <= 3; j++) cg.fillRect(x + j * (1 + k * 10) - 1, y + j * k * 1.5, 1.5 + k * 2, 1.5 + k * 2)
  }
  // balisage bleu des voies de circulation
  cg.fillStyle = 'rgba(80,140,255,0.8)'
  for (let i = 0; i < 40; i++) { const k = i / 40; cg.fillRect(vpx - w * 0.25 + k * w * 0.9, vpy + h * 0.03 + k * h * 0.08, 2, 2) }
  // le grillage et l'homme au long manteau qui regarde les avions
  const fy = h * (land ? 0.92 : 0.9)
  cg.strokeStyle = 'rgba(20,30,50,0.9)'; cg.lineWidth = 1
  cg.beginPath()
  for (let x = w * 0.55; x < w; x += 8) { cg.moveTo(x, fy - h * 0.12); cg.lineTo(x + 8, fy); cg.moveTo(x + 8, fy - h * 0.12); cg.lineTo(x, fy) }
  cg.stroke()
  cg.fillStyle = '#01030a'
  for (let x = w * 0.55; x < w; x += w * 0.1) cg.fillRect(x, fy - h * 0.13, 3, h * 0.13)
  const mx = w * (land ? 0.82 : 0.78), ms = m * 0.09
  cg.beginPath(); cg.arc(mx, fy - ms * 1.85, ms * 0.12, 0, TAU); cg.fill()
  poly(cg, [[mx - ms * 0.22, fy - ms * 1.7], [mx + ms * 0.22, fy - ms * 1.7], [mx + ms * 0.3, fy - ms * 0.5], [mx + ms * 0.12, fy - ms * 0.45], [mx + ms * 0.1, fy], [mx - ms * 0.1, fy], [mx - ms * 0.12, fy - ms * 0.45], [mx - ms * 0.3, fy - ms * 0.5]]); cg.fill()
  cg.fillStyle = 'rgba(120,180,255,0.25)'; cg.fillRect(mx + ms * 0.2, fy - ms * 1.65, 1.5, ms * 1.1)
  const white = glow('235,245,255'), blue = glow('108,180,255'), red = glow('255,50,40'), green = glow('60,255,120'), amber = glow('255,180,100')
  const cars = Array.from({ length: 60 }, (_, i) => ({ x: rnd(w), dir: i % 2 ? 1 : -1, v: rnd(1.5, 3.5) }))
  let t = 0, plane = null, nextPl = 60, heli = { a: 0 }, rabbit = 0
  const grain = grainLayer(0.06)
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // halo sodium au-dessus de la ville
      ctx.globalCompositeOperation = 'lighter'
      // avions en file d'attente, au loin (points qui grossissent)
      for (let i = 0; i < 3; i++) {
        const k = ((t * 0.0012 + i / 3) % 1)
        ctx.globalAlpha = 0.3 + k * 0.5; dot(ctx, white, w * (0.97 - k * 0.12) , h * (0.18 + i * 0.03 - k * 0.04), 2 + k * 5)
      }
      // hélicoptère de police : projecteur qui balaie la ville
      heli.a += 0.01
      const hx = w * (land ? 0.55 : 0.6) + Math.sin(heli.a * 0.3) * w * 0.08, hy = h * (land ? 0.16 : 0.2)
      const tx = hx + Math.sin(heli.a) * w * 0.12, ty = hz - h * 0.02
      const gr = ctx.createLinearGradient(hx, hy, tx, ty)
      gr.addColorStop(0, 'rgba(210,230,255,0.18)'); gr.addColorStop(1, 'rgba(210,230,255,0.03)')
      ctx.fillStyle = gr; ctx.globalAlpha = 1
      poly(ctx, [[hx - 2, hy], [hx + 2, hy], [tx + w * 0.04, ty], [tx - w * 0.04, ty]]); ctx.fill()
      ctx.globalAlpha = 0.25; dot(ctx, white, tx, ty, w * 0.05)
      ctx.globalAlpha = t % 30 < 4 ? 1 : 0.2; dot(ctx, red, hx, hy - 3, 4)
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#02050c'; ctx.beginPath(); ctx.ellipse(hx, hy, 9, 4, 0, 0, TAU); ctx.fill(); ctx.fillRect(hx, hy - 1, 14, 2)
      ctx.globalAlpha = 1
      strip(ctx, city, hz - h * 0.42, h)
      // feux d'obstacle rouges qui clignotent sur les tours
      ctx.globalCompositeOperation = 'lighter'
      const blink = (t % 50) < 25 ? 1 : 0.15
      for (const [x, y] of warn) { ctx.globalAlpha = 0.8 * blink; dot(ctx, red, x, y, 3.5) }
      // l'autoroute : flots de phares blancs et de feux rouges
      const fwy = hz + h * 0.09
      for (const c of cars) {
        c.x += c.v * c.dir
        if (c.x > w + 10) c.x = -10
        if (c.x < -10) c.x = w + 10
        ctx.globalAlpha = 0.7
        if (c.dir > 0) dot(ctx, red, c.x, fwy - 3, 3)
        else dot(ctx, white, c.x, fwy - 6, 3)
      }
      // feux à éclats séquentiels (« le lapin ») qui courent vers la piste
      rabbit = (rabbit + 1) % 28
      if (rabbit < rowsL.length) {
        const [x, y, s] = rowsL[rowsL.length - 1 - rabbit]
        ctx.globalAlpha = 0.9; dot(ctx, white, x, y, 6 + s * 2)
      }
      // l'avion de ligne en approche : phares d'atterrissage qui grossissent
      if (!plane && --nextPl <= 0) plane = { k: 0 }
      if (plane) {
        plane.k += 0.0025
        const k = plane.k, e = k * k
        const px = w * (0.98 - k * 0.35), py = h * (0.32 - e * 0.42)
        const s = 2 + e * m * 0.09
        ctx.globalAlpha = Math.min(1, k * 3) * 0.6; dot(ctx, white, px, py, s * 3)
        ctx.globalAlpha = Math.min(1, k * 3); dot(ctx, white, px - s * 0.6, py, s * 0.7); dot(ctx, white, px + s * 0.6, py, s * 0.7)
        ctx.globalAlpha = t % 24 < 3 ? 1 : 0; dot(ctx, white, px - s * 2.2, py - s * 0.1, s * 0.4); dot(ctx, white, px + s * 2.2, py - s * 0.1, s * 0.4)
        ctx.globalAlpha = 0.8; dot(ctx, red, px - s * 2.3, py - s * 0.1, s * 0.25); dot(ctx, green, px + s * 2.3, py - s * 0.1, s * 0.25)
        // silhouette du jet devinée à contre-jour
        if (k > 0.4) {
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(0.9, (k - 0.4) * 3)
          ctx.fillStyle = '#01030a'
          ctx.beginPath(); ctx.ellipse(px, py - s * 0.2, s * 0.45, s * 0.4, 0, 0, TAU); ctx.fill()
          poly(ctx, [[px - s * 2.4, py - s * 0.05], [px, py - s * 0.35], [px + s * 2.4, py - s * 0.05], [px, py + s * 0.05]]); ctx.fill()
          ctx.fillRect(px - s * 0.06, py - s * 1.2, s * 0.12, s * 0.9)
          ctx.globalCompositeOperation = 'lighter'
          ctx.globalAlpha = 0.9; dot(ctx, white, px - s * 0.6, py, s * 0.5); dot(ctx, white, px + s * 0.6, py, s * 0.5)
        }
        if (k > 1) { plane = null; nextPl = Math.round(rnd(120, 300)) }
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

export function renderR5(theme, animations) {
  switch (theme) {
    case 'steel':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r5-steel-sky" />
          <CanvasLayer animate={animations} setup={steelSetup} />
          <div className="r5-steel-vignette" />
        </div>
      )
    case 'y2012':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r5-y2012-sky" />
          <CanvasLayer animate={animations} setup={y2012Setup} />
          <div className="r5-y2012-vignette" />
        </div>
      )
    case 'phoenix':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r5-phoenix-sky" />
          <CanvasLayer animate={animations} setup={phoenixSetup} />
          <div className="r5-phoenix-vignette" />
        </div>
      )
    case 'war1917':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r5-war1917-sky" />
          <CanvasLayer animate={animations} setup={war1917Setup} />
          <div className="r5-war1917-vignette" />
        </div>
      )
    case 'sniper':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r5-sniper-sky" />
          <CanvasLayer animate={animations} setup={sniperSetup} />
          <div className="r5-sniper-vignette" />
        </div>
      )
    case 'lambs':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r5-lambs-sky" />
          <CanvasLayer animate={animations} setup={lambsSetup} />
          <div className="r5-lambs-vignette" />
        </div>
      )
    case 'prisoners':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r5-prisoners-sky" />
          <CanvasLayer animate={animations} setup={prisonersSetup} />
          <div className="r5-prisoners-vignette" />
        </div>
      )
    case 'creed':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r5-creed-sky" />
          <CanvasLayer animate={animations} setup={creedSetup} />
          <div className="r5-creed-vignette" />
        </div>
      )
    case '28days':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r5-days28-sky" />
          <CanvasLayer animate={animations} setup={londonSetup} />
          <div className="r5-days28-vignette" />
        </div>
      )
    case 'heat':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r5-heat-sky" />
          <CanvasLayer animate={animations} setup={heatSetup} />
          <div className="r5-heat-vignette" />
        </div>
      )
    default:
      return null
  }
}
