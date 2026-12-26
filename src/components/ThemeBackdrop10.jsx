import CanvasLayer from './CanvasLayer'
import { glow, dot, grainLayer } from './ThemeBackdrop8'

// Série 10 : Sunshine (2007), King Kong (2005), Bohemian Rhapsody (2018), La Guerre des mondes (2005), Wolverine (2013)

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2

// Surface du Soleil pré-calculée (granulation), deux versions pour le « bouillonnement »
function sunTexture(S) {
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  const r = S / 2
  const base = g.createRadialGradient(r, r, 0, r, r, r)
  base.addColorStop(0, '#fffbe6')
  base.addColorStop(0.35, '#ffe08a')
  base.addColorStop(0.7, '#ffae34')
  base.addColorStop(0.9, '#f07a12')
  base.addColorStop(1, '#b84406')
  g.fillStyle = base
  g.beginPath(); g.arc(r, r, r, 0, TAU); g.fill()
  g.globalCompositeOperation = 'source-atop'
  const n = Math.round(S * S / 90)
  for (let i = 0; i < n; i++) {
    const a = rnd(TAU), d = Math.sqrt(Math.random()) * r
    const x = r + Math.cos(a) * d, y = r + Math.sin(a) * d
    const s = rnd(0.8, 2.4) * (S / 700) * (1 - (d / r) * 0.5)
    g.fillStyle = Math.random() < 0.5 ? `rgba(255,250,215,${rnd(0.05, 0.14)})` : `rgba(150,50,0,${rnd(0.04, 0.11)})`
    g.beginPath(); g.ellipse(x, y, s * rnd(1, 1.8), s, a, 0, TAU); g.fill()
  }
  // taches solaires
  for (let i = 0; i < 2; i++) {
    const a = rnd(TAU), d = rnd(0.15, 0.7) * r
    const x = r + Math.cos(a) * d, y = r + Math.sin(a) * d, s = rnd(4, 11) * (S / 700)
    const sp = g.createRadialGradient(x, y, 0, x, y, s * 2.4)
    sp.addColorStop(0, 'rgba(60,14,0,0.75)'); sp.addColorStop(0.4, 'rgba(120,40,0,0.45)'); sp.addColorStop(1, 'rgba(160,60,0,0)')
    g.fillStyle = sp
    g.beginPath(); g.arc(x, y, s * 2.4, 0, TAU); g.fill()
  }
  return c
}

// Icarus II : bouclier fait de tuiles dorées, tour centrale et charge utile à l'arrière
function icarusSprite(W) {
  const H = W * 0.9
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  const cx = W * 0.62, cy = H * 0.36, rx = W * 0.34, ry = W * 0.16, rot = -0.6
  // tour (vers le bas-gauche, à l'opposé du Soleil)
  g.save()
  g.translate(cx, cy); g.rotate(rot)
  g.fillStyle = '#07040a'
  g.fillRect(-W * 0.018, 0, W * 0.036, W * 0.62)
  for (let i = 0; i < 6; i++) g.fillRect(-W * 0.04, W * (0.08 + i * 0.07), W * 0.08, W * 0.03)
  g.fillRect(-W * 0.075, W * 0.52, W * 0.15, W * 0.16) // charge utile
  g.fillStyle = 'rgba(255,170,60,0.35)'
  g.fillRect(W * 0.016, 0, W * 0.004, W * 0.62)
  g.fillRect(W * 0.073, W * 0.52, W * 0.004, W * 0.16)
  // bouclier
  g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU)
  const sh = g.createLinearGradient(0, -ry, 0, ry)
  sh.addColorStop(0, '#5a3208'); sh.addColorStop(0.25, '#2a1404'); sh.addColorStop(1, '#0a0503')
  g.fillStyle = sh
  g.fill()
  g.save(); g.clip()
  g.strokeStyle = 'rgba(255,190,90,0.22)'; g.lineWidth = 1
  const step = W * 0.022
  for (let x = -rx; x < rx; x += step) { g.beginPath(); g.moveTo(x, -ry); g.lineTo(x + ry * 0.6, ry); g.stroke() }
  for (let y = -ry; y < ry; y += step * 0.45) { g.beginPath(); g.moveTo(-rx, y); g.lineTo(rx, y); g.stroke() }
  g.restore()
  // liseré éclairé côté Soleil
  g.lineWidth = W * 0.006
  const rim = g.createLinearGradient(-rx, 0, rx, 0)
  rim.addColorStop(0, 'rgba(255,150,40,0.15)'); rim.addColorStop(0.6, 'rgba(255,200,110,0.9)'); rim.addColorStop(1, 'rgba(255,240,190,1)')
  g.strokeStyle = rim
  g.beginPath(); g.ellipse(0, 0, rx, ry, 0, Math.PI * 1.02, Math.PI * 2.05); g.stroke()
  g.restore()
  return { c, W, H }
}

function sunshineSetup(ctx, w, h) {
  const big = Math.max(w, h)
  const R = big * (w > h ? 0.34 : 0.4)
  const sx = w * (w > h ? 0.78 : 0.92), sy = h * (w > h ? 0.12 : 0.06)
  const S = Math.min(900, Math.round(R * 2))
  const texA = sunTexture(S), texB = sunTexture(S)
  const ship = icarusSprite(Math.round(Math.min(w * 0.55, h * 0.5)))
  const corona = glow('255,150,40'), hot = glow('255,235,180'), spark = glow('255,200,120')
  const proms = Array.from({ length: 6 }, () => ({ a: rnd(TAU), span: rnd(0.06, 0.14), hgt: rnd(0.06, 0.16), p: rnd(TAU), v: rnd(0.004, 0.01) }))
  const dust = Array.from({ length: 60 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(0.6, 2), vx: rnd(-0.25, -0.05), vy: rnd(0.02, 0.18), p: rnd(TAU) }))
  const grain = grainLayer(0.08, true)
  let t = 0, flash = 0, nextFlash = 400
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // couronne
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.42 + 0.05 * Math.sin(t * 0.01)
      dot(ctx, corona, sx, sy, R * 2.1)
      ctx.globalAlpha = 0.2
      dot(ctx, hot, sx, sy, R * 1.35)
      // protubérances
      ctx.lineCap = 'round'
      for (const p of proms) {
        p.p += p.v
        const a = p.a + t * 0.0004, k = 0.6 + 0.4 * Math.sin(p.p)
        const a1 = a - p.span, a2 = a + p.span, out = R * (1 + p.hgt * k * 1.6)
        ctx.beginPath()
        ctx.moveTo(sx + Math.cos(a1) * R * 0.99, sy + Math.sin(a1) * R * 0.99)
        ctx.quadraticCurveTo(sx + Math.cos(a) * out, sy + Math.sin(a) * out, sx + Math.cos(a2) * R * 0.99, sy + Math.sin(a2) * R * 0.99)
        for (const [lw, al] of [[R * 0.05, 0.06], [R * 0.02, 0.14], [R * 0.007, 0.4]]) {
          ctx.lineWidth = lw; ctx.strokeStyle = `rgba(255,140,40,${al * k})`; ctx.stroke()
        }
      }
      // disque (deux granulations qui tournent en sens inverse)
      ctx.globalCompositeOperation = 'source-over'
      const m = 0.5 + 0.5 * Math.sin(t * 0.008)
      for (const [tex, dir, al] of [[texA, 1, 0.62], [texB, -1, 0.62 * m]]) {
        ctx.save()
        ctx.translate(sx, sy); ctx.rotate(t * 0.00025 * dir)
        ctx.globalAlpha = al
        ctx.drawImage(tex, -R, -R, R * 2, R * 2)
        ctx.restore()
      }
      // bord brûlant
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.25
      ctx.lineWidth = R * 0.03
      ctx.strokeStyle = 'rgb(255,190,90)'
      ctx.beginPath(); ctx.arc(sx, sy, R * 1.005, 0, TAU); ctx.stroke()
      // poussières dorées
      for (const d of dust) {
        d.x += d.vx; d.y += d.vy
        if (d.x < -5) d.x = w + 5
        if (d.y > h + 5) d.y = -5
        ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 0.05 + d.p)
        dot(ctx, spark, d.x, d.y, d.r * 3)
      }
      // l'Icarus II à contre-jour
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      const bx = w * (w > h ? 0.02 : -0.08) + Math.sin(t * 0.004) * 6
      const by = h - ship.H * 0.92 + Math.cos(t * 0.003) * 4
      ctx.drawImage(ship.c, bx, by)
      // reflet sur le bord du bouclier
      ctx.globalCompositeOperation = 'lighter'
      const gl = 0.5 + 0.5 * Math.sin(t * 0.02)
      ctx.globalAlpha = 0.35 + 0.35 * gl
      dot(ctx, hot, bx + ship.W * 0.9, by + ship.H * 0.17, ship.W * 0.05)
      // éclair d'exposition (éruption solaire), de temps en temps
      if (--nextFlash <= 0) { flash = 1; nextFlash = rnd(600, 1100) }
      if (flash > 0.01) {
        ctx.globalAlpha = flash * 0.3
        ctx.fillStyle = 'rgb(255,215,150)'
        ctx.fillRect(0, 0, w, h)
        flash *= 0.93
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}


// ── King Kong (2005) : l'aube sur Manhattan, Kong au sommet de l'Empire State, les biplans ──
function skylineSprite(w, h) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')
  const base = h
  for (const [layer, col, hMin, hMax, win] of [[0, '#4a3a52', 0.12, 0.3, 0.05], [1, '#2a2034', 0.18, 0.42, 0.1], [2, '#140e1c', 0.1, 0.34, 0.16]]) {
    let x = -10
    g.fillStyle = col
    while (x < w) {
      const bw = rnd(18, 46) * (1 + layer * 0.3), bh = h * rnd(hMin, hMax)
      g.fillRect(x, base - bh, bw, bh)
      if (Math.random() < 0.35) g.fillRect(x + bw * 0.2, base - bh - bh * 0.12, bw * 0.6, bh * 0.12) // gradin art déco
      if (Math.random() < 0.15) { g.beginPath(); g.moveTo(x + bw * 0.4, base - bh - bh * 0.12); g.lineTo(x + bw * 0.5, base - bh - bh * 0.3); g.lineTo(x + bw * 0.6, base - bh - bh * 0.12); g.fill() }
      g.fillStyle = `rgba(255,200,120,${win})`
      for (let i = 0; i < bh / 9; i++) if (Math.random() < 0.25) g.fillRect(x + rnd(2, bw - 4), base - rnd(4, bh - 4), 2, 2)
      g.fillStyle = col
      x += bw + rnd(0, 6)
    }
  }
  return c
}

function empireSprite(H) {
  const W = H * 0.36
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  const cx = W / 2
  const tiers = [[0.62, 1.0, 0.98], [0.46, 0.62, 0.8], [0.34, 0.46, 0.62], [0.27, 0.34, 0.48], [0.2, 0.27, 0.36], [0.155, 0.2, 0.26]]
  const grd = g.createLinearGradient(0, 0, W, 0)
  grd.addColorStop(0, '#0a0610'); grd.addColorStop(0.5, '#15101c'); grd.addColorStop(0.78, '#2a1e2a'); grd.addColorStop(1, '#0c0812')
  g.fillStyle = grd
  for (const [top, bot, wd] of tiers) g.fillRect(cx - (W * wd) / 2, H * top, W * wd, H * (bot - top) + 1)
  // mât
  g.beginPath(); g.moveTo(cx - W * 0.09, H * 0.156); g.lineTo(cx - W * 0.05, H * 0.08); g.lineTo(cx - W * 0.02, H * 0.02); g.lineTo(cx, 0); g.lineTo(cx + W * 0.02, H * 0.02); g.lineTo(cx + W * 0.05, H * 0.08); g.lineTo(cx + W * 0.09, H * 0.156); g.fill()
  // nervures verticales éclairées par l'aube (côté droit)
  g.fillStyle = 'rgba(255,170,130,0.12)'
  for (const [top, bot, wd] of tiers) for (let i = 1; i < 6; i++) g.fillRect(cx - (W * wd) / 2 + (W * wd * i) / 6, H * top, 1.2, H * (bot - top))
  g.fillStyle = 'rgba(255,190,150,0.35)'
  for (const [top, bot, wd] of tiers) g.fillRect(cx + (W * wd) / 2 - 2, H * top, 2, H * (bot - top))
  return { c, W, H }
}

// Kong : silhouette de gorille debout (contour sur 100×100), poing levé vers les avions
const KONG = [[52, 6], [58, 9], [61, 15], [64, 21], [61, 26], [56, 27], [62, 29], [70, 28], [78, 33], [84, 45], [86, 62], [87, 72], [88, 77], [83, 80], [78, 78], [77, 70], [76, 56], [72, 46], [68, 52], [65, 63], [68, 72], [72, 86], [77, 96], [77, 100], [62, 100], [61, 94], [58, 84], [55, 77], [50, 75], [45, 77], [42, 84], [39, 94], [38, 100], [23, 100], [23, 96], [28, 86], [32, 72], [35, 63], [32, 52], [30, 44], [20, 30], [11, 16], [7, 10], [8, 4], [13, 1], [18, 3], [21, 9], [28, 19], [35, 28], [42, 25], [44, 18], [46, 10]]
function drawKong(g, x, y, s, breath) {
  const k = (s * 2) / 100
  g.save()
  g.translate(x - 50 * k, y - 100 * k)
  g.beginPath()
  KONG.forEach(([px, py], i) => {
    const yy = py < 60 ? py - breath * (60 - py) * 0.02 : py
    i ? g.lineTo(px * k, yy * k) : g.moveTo(px * k, yy * k)
  })
  g.closePath()
  g.fillStyle = '#07040a'
  g.fill()
  // liseré de l'aube sur le dos et le bras levé
  g.save(); g.clip()
  g.strokeStyle = 'rgba(255,175,130,0.45)'; g.lineWidth = 1.6 * k
  g.stroke()
  g.restore()
  g.restore()
}

function drawBiplane(g, x, y, s, dir, tilt) {
  g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate(tilt)
  g.fillStyle = '#0d0810'
  g.fillRect(-s, -s * 0.12, s * 2, s * 0.24) // fuselage
  g.fillRect(-s * 0.15, -s * 0.55, s * 0.5, s * 0.12) // aile haute
  g.fillRect(-s * 0.15, s * 0.1, s * 0.5, s * 0.12) // aile basse
  g.beginPath(); g.moveTo(-s, -s * 0.1); g.lineTo(-s * 1.15, -s * 0.5); g.lineTo(-s * 0.8, -s * 0.1); g.fill() // dérive
  g.restore()
}

function kongSetup(ctx, w, h) {
  const sky = skylineSprite(w, Math.round(h * 0.42))
  const tower = empireSprite(Math.round(h * (w > h ? 0.78 : 0.68)))
  const tx = w * (w > h ? 0.74 : 0.7) - tower.W / 2, ty = h - tower.H
  const cloud = glow('255,170,150'), gold = glow('255,215,160'), flash = glow('255,240,200')
  const clouds = Array.from({ length: 16 }, () => ({ x: rnd(w), y: h * rnd(0.08, 0.5), r: rnd(90, 220), v: rnd(0.05, 0.18), a: rnd(0.05, 0.12) }))
  const planes = Array.from({ length: 4 }, (_, i) => ({ ph: (i / 4) * TAU, r: rnd(0.8, 1.3), dy: rnd(-0.08, 0.06), v: rnd(0.006, 0.01) }))
  const grain = grainLayer(0.06, true)
  let t = 0, swing = 0, flashes = []
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.55
      dot(ctx, gold, w * 0.22, h * 0.66, h * 0.5) // soleil levant derrière la ville
      for (const c of clouds) {
        c.x += c.v
        if (c.x - c.r > w) c.x = -c.r
        ctx.globalAlpha = c.a
        dot(ctx, cloud, c.x, c.y, c.r)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      ctx.drawImage(sky, 0, h - sky.height)
      // brume au pied des tours
      const hz = ctx.createLinearGradient(0, h * 0.75, 0, h)
      hz.addColorStop(0, 'rgba(200,130,140,0)'); hz.addColorStop(1, 'rgba(120,70,90,0.35)')
      ctx.fillStyle = hz; ctx.fillRect(0, h * 0.75, w, h * 0.25)
      const topX = tx + tower.W / 2, topY = ty + tower.H * 0.16
      const R = tower.W * 2.2
      // avions derrière la tour
      const plane = (p, front) => {
        const a = p.ph + t * p.v
        const z = Math.sin(a)
        if ((z > 0) !== front) return
        const px = topX + Math.cos(a) * R * p.r, py = topY + h * p.dy + z * 18
        const sc = (6 + 4 * (z + 1)) * (h / 900) * 1.6
        drawBiplane(ctx, px, py, sc, Math.sin(a + Math.PI / 2) > 0 ? -1 : 1, Math.cos(a) * 0.15)
        if (Math.random() < 0.02) flashes.push({ x: px, y: py, l: 6 })
      }
      for (const p of planes) plane(p, false)
      ctx.drawImage(tower.c, tx, ty)
      swing = 0.5 + 0.5 * Math.sin(t * 0.05)
      drawKong(ctx, topX - tower.W * 0.04, ty + tower.H * 0.158, tower.W * 0.34, swing)
      for (const p of planes) plane(p, true)
      ctx.globalCompositeOperation = 'lighter'
      flashes = flashes.filter((f) => f.l-- > 0)
      for (const f of flashes) { ctx.globalAlpha = f.l / 6; dot(ctx, flash, f.x, f.y, 10) }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ── Bohemian Rhapsody : Live Aid, Wembley 1985 ──
function crowdSprite(w, h) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')
  for (let row = 0; row < 9; row++) {
    const y = h * (0.12 + row * 0.11), r = 3 + row * 1.6
    g.fillStyle = `rgb(${8 + row * 2},${5 + row},${12 + row * 2})`
    for (let x = -r; x < w + r; x += r * rnd(1.6, 2.1)) {
      const yy = y + rnd(-r * 0.4, r * 0.4)
      g.beginPath(); g.arc(x, yy, r, 0, TAU); g.fill()
      g.fillRect(x - r * 1.3, yy + r * 0.6, r * 2.6, h)
    }
  }
  return c
}

function liveAidSetup(ctx, w, h) {
  const crowdH = Math.round(h * 0.34)
  const crowd = crowdSprite(w, crowdH)
  const cy = h - crowdH
  const hands = Array.from({ length: Math.round(w / 9) }, () => ({ x: rnd(w), row: Math.floor(rnd(9)), p: rnd(TAU) }))
  const colors = ['255,210,90', '255,90,160', '120,160,255', '255,255,255']
  const beams = Array.from({ length: 6 }, (_, i) => ({ x: w * (0.1 + i * 0.16), c: colors[i % colors.length], p: rnd(TAU), v: rnd(0.008, 0.016) }))
  const spark = glow('255,250,235'), haze = glow('255,200,150'), stageG = glow('255,220,170')
  const stageY = cy - h * 0.06
  const grain = grainLayer(0.07)
  let t = 0, clap = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // structure de la scène
      ctx.strokeStyle = 'rgba(60,50,70,0.9)'; ctx.lineWidth = 2
      const trussY = h * 0.08
      ctx.beginPath(); ctx.moveTo(0, trussY); ctx.lineTo(w, trussY); ctx.moveTo(0, trussY + 14); ctx.lineTo(w, trussY + 14); ctx.stroke()
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let x = 0; x < w; x += 14) { ctx.moveTo(x, trussY); ctx.lineTo(x + 14, trussY + 14) }
      ctx.stroke()
      // faisceaux
      ctx.globalCompositeOperation = 'lighter'
      for (const b of beams) {
        const a = Math.PI / 2 + Math.sin(t * b.v + b.p) * 0.55
        const len = h * 1.1, spread = 0.07
        const g = ctx.createLinearGradient(b.x, trussY, b.x + Math.cos(a) * len, trussY + Math.sin(a) * len)
        g.addColorStop(0, `rgba(${b.c},0.35)`); g.addColorStop(1, `rgba(${b.c},0)`)
        ctx.fillStyle = g
        ctx.beginPath(); ctx.moveTo(b.x, trussY + 14)
        ctx.lineTo(b.x + Math.cos(a - spread) * len, trussY + Math.sin(a - spread) * len)
        ctx.lineTo(b.x + Math.cos(a + spread) * len, trussY + Math.sin(a + spread) * len)
        ctx.fill()
        ctx.globalAlpha = 0.9; dot(ctx, spark, b.x, trussY + 16, 14); ctx.globalAlpha = 1
      }
      ctx.globalAlpha = 0.2
      dot(ctx, haze, w * 0.5, stageY, w * 0.45)
      ctx.globalAlpha = 0.5
      dot(ctx, stageG, w * 0.5, stageY - h * 0.05, h * 0.16)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      // bord de scène éclairé
      ctx.fillStyle = '#0c0810'; ctx.fillRect(w * 0.2, stageY, w * 0.6, h * 0.025)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 9; i++) { ctx.globalAlpha = 0.6; dot(ctx, spark, w * (0.22 + i * 0.07), stageY + h * 0.012, 6) }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // le chanteur, poing levé, demi pied de micro
      const fx = w * 0.5, fy = stageY, s = h * 0.045
      const up = 0.5 + 0.5 * Math.sin(t * 0.03)
      ctx.fillStyle = '#08050c'
      ctx.beginPath() // jambes écartées (jean)
      ctx.moveTo(fx - s * 0.3, fy - s * 1.0); ctx.lineTo(fx - s * 0.62, fy); ctx.lineTo(fx - s * 0.42, fy); ctx.lineTo(fx, fy - s * 0.7)
      ctx.lineTo(fx + s * 0.42, fy); ctx.lineTo(fx + s * 0.62, fy); ctx.lineTo(fx + s * 0.3, fy - s * 1.0); ctx.fill()
      ctx.fillStyle = '#d8d2c8' // débardeur blanc
      ctx.beginPath(); ctx.moveTo(fx - s * 0.32, fy - s * 1.0); ctx.lineTo(fx - s * 0.36, fy - s * 1.75); ctx.lineTo(fx + s * 0.36, fy - s * 1.75); ctx.lineTo(fx + s * 0.32, fy - s * 1.0); ctx.fill()
      ctx.fillStyle = '#08050c'
      ctx.beginPath(); ctx.arc(fx, fy - s * 2.02, s * 0.22, 0, TAU); ctx.fill() // tête
      ctx.fillRect(fx - s * 0.08, fy - s * 1.85, s * 0.16, s * 0.12) // cou
      ctx.strokeStyle = '#08050c'; ctx.lineCap = 'round'; ctx.lineWidth = s * 0.15
      const hx = fx + s * 0.55, hy = fy - s * (2.6 + up * 0.3)
      ctx.beginPath(); ctx.moveTo(fx + s * 0.3, fy - s * 1.7); ctx.lineTo(fx + s * 0.5, fy - s * 2.15); ctx.lineTo(hx, hy); ctx.stroke() // bras levé
      ctx.beginPath(); ctx.moveTo(fx - s * 0.3, fy - s * 1.7); ctx.lineTo(fx - s * 0.6, fy - s * 1.35); ctx.lineTo(fx - s * 0.5, fy - s * 1.05); ctx.stroke() // main sur la hanche
      ctx.lineWidth = s * 0.07; ctx.strokeStyle = '#2a2530'
      ctx.beginPath(); ctx.moveTo(hx - s * 0.25, hy + s * 0.75); ctx.lineTo(hx + s * 0.1, hy - s * 0.5); ctx.stroke() // demi pied de micro
      // foule
      ctx.drawImage(crowd, 0, cy)
      // mains levées, qui frappent ensemble (« Radio Ga Ga »)
      const ph = (t % 90) / 90
      clap = ph < 0.06 || (ph > 0.12 && ph < 0.18) ? 1 : 0
      ctx.strokeStyle = 'rgba(14,10,18,1)'
      for (const hd of hands) {
        const ry = cy + crowdH * (0.12 + hd.row * 0.11), r = 3 + hd.row * 1.6
        const lift = r * (2.6 + Math.sin(t * 0.06 + hd.p) * 0.4)
        ctx.lineWidth = Math.max(1.5, r * 0.45)
        const sp = clap ? r * 0.15 : r * 0.9
        ctx.beginPath()
        ctx.moveTo(hd.x - r * 0.8, ry); ctx.lineTo(hd.x - sp, ry - lift)
        ctx.moveTo(hd.x + r * 0.8, ry); ctx.lineTo(hd.x + sp, ry - lift)
        ctx.stroke()
      }
      // flashs d'appareils photo
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 2; i++) if (Math.random() < 0.25) { ctx.globalAlpha = rnd(0.4, 0.9); dot(ctx, spark, rnd(w), cy + rnd(crowdH * 0.1, crowdH), rnd(4, 9)) }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ── La Guerre des mondes (2005) : tripodes dans la fumée, rayon ardent, cendres ──
function ruinsSprite(w, h) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')
  g.fillStyle = '#0b0809'
  let x = -10
  while (x < w) {
    const bw = rnd(30, 70), bh = h * rnd(0.25, 0.55), roof = bh * rnd(0.25, 0.45)
    if (Math.random() < 0.18) { // arbre mort
      g.strokeStyle = '#0b0809'; g.lineWidth = 3; g.lineCap = 'round'
      const tx = x + bw / 2
      g.beginPath(); g.moveTo(tx, h); g.lineTo(tx, h - bh * 1.3)
      for (let i = 0; i < 5; i++) { const yy = h - bh * rnd(0.6, 1.25); g.moveTo(tx, yy); g.lineTo(tx + rnd(-22, 22), yy - rnd(8, 26)) }
      g.stroke()
    } else if (Math.random() < 0.1) { // clocher
      g.fillRect(x, h - bh * 1.2, bw * 0.5, bh * 1.2)
      g.beginPath(); g.moveTo(x, h - bh * 1.2); g.lineTo(x + bw * 0.25, h - bh * 2.1); g.lineTo(x + bw * 0.5, h - bh * 1.2); g.fill()
    } else { // maison au toit pointu, parfois éventrée
      g.fillRect(x, h - bh, bw, bh)
      g.beginPath(); g.moveTo(x - 3, h - bh); g.lineTo(x + bw / 2, h - bh - roof); g.lineTo(x + bw + 3, h - bh)
      if (Math.random() < 0.4) { g.lineTo(x + bw * 0.7, h - bh - roof * 0.2); g.lineTo(x + bw * 0.55, h - bh - roof * 0.6) }
      g.fill()
      g.fillStyle = 'rgba(255,120,40,0.35)'
      if (Math.random() < 0.3) g.fillRect(x + bw * 0.25, h - bh * 0.6, 4, 5)
      g.fillStyle = '#0b0809'
    }
    if (Math.random() < 0.2) { g.fillRect(x + bw + 4, h - bh * 1.5, 3, bh * 1.5); g.fillRect(x + bw - 4, h - bh * 1.45, 18, 2) } // poteau électrique
    x += bw + rnd(4, 26)
  }
  return c
}

function drawTripod(g, T, t, col, ray) {
  const { x, y, s } = T
  // jambes : trois appuis qui avancent à tour de rôle
  g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'
  for (let i = 0; i < 3; i++) {
    const ph = t * T.v + (i * TAU) / 3
    const lift = Math.max(0, Math.sin(ph))
    const fx = x + (i - 1) * s * 0.9 + Math.cos(ph) * s * 0.35, fy = T.ground - lift * s * 0.15
    const hx = x + (i - 1) * s * 0.18, hy = y + s * 0.2
    const kx = (hx + fx) / 2 + (i - 1) * s * 0.35, ky = hy + (fy - hy) * 0.32 - s * 0.25
    g.lineWidth = s * 0.07
    g.beginPath(); g.moveTo(hx, hy); g.lineTo(kx, ky); g.stroke()
    g.lineWidth = s * 0.05
    g.beginPath(); g.moveTo(kx, ky); g.lineTo(fx, fy); g.stroke()
    g.beginPath(); g.arc(kx, ky, s * 0.05, 0, TAU); g.fill()
  }
  // tentacules qui pendent sous la tête
  g.lineWidth = s * 0.012
  for (let i = 0; i < 5; i++) {
    const ox = x + (i - 2) * s * 0.08
    g.beginPath(); g.moveTo(ox, y + s * 0.18)
    g.bezierCurveTo(ox + Math.sin(t * 0.04 + i) * s * 0.12, y + s * 0.45, ox + Math.sin(t * 0.03 + i * 2) * s * 0.2, y + s * 0.6, ox + Math.sin(t * 0.05 + i) * s * 0.1, y + s * (0.7 + i * 0.04))
    g.stroke()
  }
  // tête : carapace aplatie, mufle vers l'avant
  const d = T.dir
  g.beginPath()
  g.moveTo(x - d * s * 0.55, y + s * 0.05)
  g.bezierCurveTo(x - d * s * 0.5, y - s * 0.22, x + d * s * 0.2, y - s * 0.3, x + d * s * 0.62, y - s * 0.02)
  g.lineTo(x + d * s * 0.5, y + s * 0.12)
  g.bezierCurveTo(x + d * s * 0.2, y + s * 0.24, x - d * s * 0.3, y + s * 0.24, x - d * s * 0.55, y + s * 0.05)
  g.fill()
  // l'œil du rayon
  const ex = x + d * s * 0.5, ey = y + s * 0.03
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = 0.35 + (ray ? 0.65 : 0.25 * Math.sin(t * 0.08) ** 2)
  dot(g, T.eye, ex, ey, s * (ray ? 0.25 : 0.1))
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'
  return { ex, ey }
}

function wotwSetup(ctx, w, h) {
  const ground = h * 0.86
  const ruins = ruinsSprite(w, Math.round(h * 0.16))
  const fire = glow('255,110,30'), smoke = glow('70,60,60'), ash = glow('220,200,190'), white = glow('235,245,255'), red = glow('255,60,40')
  const land = w > h
  const tripods = [
    { x: w * (land ? 0.78 : 0.7), s: h * (land ? 0.34 : 0.26), lift: 0.62, v: 0.018, dx: -0.06, col: '#090607', far: false },
    { x: w * 0.22, s: h * 0.16, lift: 0.4, v: 0.024, dx: 0.04, col: '#3a2f30', far: true },
    { x: w * 0.5, s: h * 0.1, lift: 0.3, v: 0.03, dx: -0.03, col: '#5a4644', far: true },
  ].map((T) => ({ ...T, ground: T.far ? ground - h * 0.02 : ground + h * 0.02, dir: T.dx < 0 ? -1 : 1, eye: T.far ? red : white }))
  const fires = Array.from({ length: 14 }, () => ({ x: rnd(w), r: rnd(40, 110), p: rnd(TAU) }))
  const puffs = Array.from({ length: 22 }, () => ({ x: rnd(w), y: rnd(h * 0.2, ground), r: rnd(100, 240), v: rnd(0.1, 0.3), a: rnd(0.15, 0.3) }))
  const flakes = Array.from({ length: 90 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.3, 1), r: rnd(0.8, 2.2), p: rnd(TAU) }))
  const grain = grainLayer(0.07, true)
  let t = 0, ray = null, blasts = [], next = 90
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const f of fires) { ctx.globalAlpha = 0.25 + 0.12 * Math.sin(t * 0.07 + f.p); dot(ctx, fire, f.x, ground, f.r) }
      ctx.globalCompositeOperation = 'source-over'
      for (const p of puffs) {
        p.x += p.v; if (p.x - p.r > w) { p.x = -p.r; p.y = rnd(h * 0.2, ground) }
        ctx.globalAlpha = p.a; dot(ctx, smoke, p.x, p.y, p.r)
      }
      ctx.globalAlpha = 1
      // tripodes du plus lointain au plus proche
      let eyePos = null
      for (const T of [tripods[2], tripods[1], tripods[0]]) {
        T.x += T.dx * 0.25
        if (T.x < -T.s * 2) T.x = w + T.s * 1.5
        if (T.x > w + T.s * 2) T.x = -T.s * 1.5
        T.y = T.ground - T.s * 2.2 * T.lift * 1.4 + Math.sin(t * T.v * 2) * T.s * 0.03
        const on = ray && !T.far
        const e = drawTripod(ctx, T, t, T.col, on)
        if (!T.far) eyePos = e
        if (T.far) { // voile de brume sur les lointains
          ctx.globalAlpha = 0.18; dot(ctx, smoke, T.x, T.y + T.s * 0.6, T.s * 1.4); ctx.globalAlpha = 1
        }
      }
      ctx.drawImage(ruins, 0, ground - ruins.height + h * 0.02)
      ctx.fillStyle = '#0b0809'; ctx.fillRect(0, ground + h * 0.02 - 1, w, h)
      // rayon ardent
      if (!ray && --next <= 0) ray = { tx: rnd(w * 0.05, w * 0.6), life: 34 }
      if (ray && eyePos) {
        const k = ray.life / 34
        ray.tx += 2.2
        const ty = ground + h * 0.01
        ctx.globalCompositeOperation = 'lighter'
        for (const [lw, a] of [[18, 0.12], [8, 0.3], [2.5, 0.95]]) {
          ctx.strokeStyle = `rgba(220,235,255,${a * Math.min(1, k * 3)})`; ctx.lineWidth = lw * (h / 900)
          ctx.beginPath(); ctx.moveTo(eyePos.ex, eyePos.ey); ctx.lineTo(ray.tx, ty); ctx.stroke()
        }
        ctx.globalAlpha = 0.8; dot(ctx, white, ray.tx, ty, 50 + Math.random() * 30)
        ctx.globalAlpha = 0.7; dot(ctx, fire, ray.tx, ty, 120)
        ctx.globalAlpha = 0.05 * k; ctx.fillStyle = '#ffe8d0'; ctx.fillRect(0, 0, w, h) // éclair sur la scène
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        if (t % 5 === 0) blasts.push({ x: ray.tx, l: 70 })
        if (--ray.life <= 0) { ray = null; next = Math.round(rnd(150, 260)) }
      }
      ctx.globalCompositeOperation = 'lighter'
      blasts = blasts.filter((b) => b.l-- > 0)
      for (const b of blasts) { ctx.globalAlpha = (b.l / 70) * 0.5; dot(ctx, fire, b.x, ground, 60 + (70 - b.l)) }
      // cendres
      for (const f of flakes) {
        f.y += f.v; f.x += Math.sin(t * 0.02 + f.p) * 0.4 + 0.2
        if (f.y > h) { f.y = -5; f.x = rnd(w) }
        ctx.globalAlpha = 0.5; dot(ctx, ash, f.x, f.y, f.r * 2)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ── Wolverine : le combat de l'immortel (2013) : Japon de nuit, neige, soleil rouge, griffes ──
const LOGAN = [[47, 16], [38, 19], [33, 22], [30, 32], [27, 44], [25, 52], [29, 54], [32, 45], [36, 34], [39, 30], [41, 50], [38, 74], [35, 98], [43, 98], [47, 74], [50, 58], [53, 74], [57, 98], [65, 98], [62, 74], [59, 50], [61, 30], [64, 34], [68, 45], [71, 54], [75, 52], [73, 44], [70, 32], [67, 22], [62, 19], [53, 16]]
const CLAWS = [[[27, 53], [[15, 77], [18.5, 78.5], [22, 79.5]]], [[73, 53], [[78, 79.5], [81.5, 78.5], [85, 77]]]]

function pagodaSprite(W) {
  const H = Math.round(W * 1.5)
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  g.fillStyle = '#05050b'
  const tiers = 5
  for (let i = 0; i < tiers; i++) {
    const y = H - (i + 1) * H * 0.16, bw = W * (0.92 - i * 0.13), cx = W / 2
    g.fillRect(cx - bw * 0.34, y, bw * 0.68, H * 0.16) // corps de l'étage
    g.beginPath() // toit aux bords relevés
    g.moveTo(cx - bw / 2 - W * 0.04, y - H * 0.015)
    g.quadraticCurveTo(cx - bw * 0.35, y + H * 0.02, cx - bw * 0.25, y + H * 0.012)
    g.lineTo(cx + bw * 0.25, y + H * 0.012)
    g.quadraticCurveTo(cx + bw * 0.35, y + H * 0.02, cx + bw / 2 + W * 0.04, y - H * 0.015)
    g.lineTo(cx + bw * 0.2, y - H * 0.05); g.lineTo(cx - bw * 0.2, y - H * 0.05)
    g.fill()
    g.fillStyle = 'rgba(255,190,120,0.25)' // lanternes
    g.fillRect(cx - bw * 0.2, y + H * 0.07, 3, 4); g.fillRect(cx + bw * 0.18, y + H * 0.07, 3, 4)
    g.fillStyle = '#05050b'
  }
  g.fillRect(W / 2 - 1.5, H * 0.04, 3, H * 0.18) // flèche
  return { c, W, H }
}

function wolverineSetup(ctx, w, h) {
  const land = w > h
  const pag = pagodaSprite(Math.round(h * (land ? 0.32 : 0.26)))
  const snowG = glow('235,240,255'), red = glow('220,40,46'), steelG = glow('220,235,255')
  const flakes = Array.from({ length: 140 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.4, 1.4), r: rnd(0.8, 2.6), p: rnd(TAU) }))
  const petals = Array.from({ length: 10 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.5, 1), a: rnd(TAU), s: rnd(3, 5) }))
  const grain = grainLayer(0.05, false)
  const roofY = h * 0.9
  const fs = h * (land ? 0.36 : 0.28), fx = w * (land ? 0.74 : 0.68)
  let t = 0, slash = null, next = 150
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // soleil rouge façon estampe
      const sx = w * (land ? 0.7 : 0.62), sy = h * 0.34, sr = Math.min(w, h) * 0.2
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.35; dot(ctx, red, sx, sy, sr * 2.4)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 0.6; ctx.fillStyle = '#a01c26'
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill()
      ctx.globalAlpha = 0.22; ctx.fillStyle = '#0a0a18' // nuages d'encre qui barrent le soleil
      for (let i = 0; i < 3; i++) ctx.fillRect(sx - sr * 1.4 + ((t * 0.15 + i * 90) % (sr * 2.8)), sy - sr * 0.4 + i * sr * 0.38, sr * 0.9, sr * 0.03)
      ctx.globalAlpha = 1
      // pagode et toit de tuiles
      ctx.drawImage(pag.c, w * (land ? 0.1 : 0.02), roofY - pag.H + h * 0.02)
      ctx.fillStyle = '#04040a'
      ctx.beginPath(); ctx.moveTo(0, roofY + h * 0.03); ctx.quadraticCurveTo(w * 0.5, roofY - h * 0.01, w, roofY - h * 0.03); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill()
      ctx.strokeStyle = 'rgba(200,210,240,0.18)'; ctx.lineWidth = 2 // neige sur l'arête du toit
      ctx.beginPath(); ctx.moveTo(0, roofY + h * 0.03); ctx.quadraticCurveTo(w * 0.5, roofY - h * 0.01, w, roofY - h * 0.03); ctx.stroke()
      // Logan, griffes sorties
      const k = fs / 100, ox = fx - 50 * k, oy = roofY - 98 * k + Math.sin(t * 0.04) * 0.6
      ctx.fillStyle = '#030308'
      ctx.beginPath(); LOGAN.forEach(([x, y], i) => (i ? ctx.lineTo(ox + x * k, oy + y * k) : ctx.moveTo(ox + x * k, oy + y * k))); ctx.closePath(); ctx.fill()
      ctx.beginPath(); ctx.ellipse(ox + 50 * k, oy + 10 * k, 5 * k, 6 * k, 0, 0, TAU); ctx.fill()
      ctx.beginPath() // la coiffure en pointes
      for (const [x, y] of [[44, 10], [39, 2], [46, 5], [50, 3], [54, 5], [61, 2], [56, 10]]) ctx.lineTo(ox + x * k, oy + y * k)
      ctx.fill()
      // griffes d'adamantium et reflet qui court
      const gl = (t % 120) / 60
      ctx.lineCap = 'round'
      for (const [[hx, hy], tips] of CLAWS) for (const [tx, ty] of tips) {
        ctx.strokeStyle = '#9aa6b8'; ctx.lineWidth = 1.1 * k
        ctx.beginPath(); ctx.moveTo(ox + hx * k, oy + hy * k); ctx.lineTo(ox + tx * k, oy + ty * k); ctx.stroke()
        if (gl < 1) {
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(gl * Math.PI) * 0.9
          dot(ctx, steelG, ox + (hx + (tx - hx) * gl) * k, oy + (hy + (ty - hy) * gl) * k, 4 * k)
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        }
      }
      // coup de griffes : trois entailles rouges qui s'effacent
      if (!slash && --next <= 0) slash = { x: rnd(w * 0.1, w * 0.5), y: rnd(h * 0.2, h * 0.55), l: 40 }
      if (slash) {
        const p = Math.min(1, (40 - slash.l) / 6), a = Math.min(1, slash.l / 25) * 0.4
        ctx.strokeStyle = `rgba(210,40,46,${a})`; ctx.lineCap = 'round'
        for (let i = 0; i < 3; i++) {
          ctx.lineWidth = (5 - Math.abs(i - 1) * 1.5) * (h / 900)
          const x0 = slash.x + i * h * 0.03, y0 = slash.y
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + h * 0.12 * p, y0 + h * 0.16 * p); ctx.stroke()
        }
        if (--slash.l <= 0) { slash = null; next = Math.round(rnd(160, 260)) }
      }
      // neige et quelques pétales
      ctx.globalCompositeOperation = 'lighter'
      for (const f of flakes) {
        f.y += f.v; f.x += Math.sin(t * 0.015 + f.p) * 0.35
        if (f.y > h) { f.y = -4; f.x = rnd(w) }
        ctx.globalAlpha = 0.55; dot(ctx, snowG, f.x, f.y, f.r * 2)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'rgba(240,150,170,0.6)'
      for (const q of petals) {
        q.y += q.v; q.x += Math.sin(t * 0.02 + q.a) * 0.8; q.a += 0.03
        if (q.y > h) { q.y = -6; q.x = rnd(w) }
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.beginPath(); ctx.ellipse(0, 0, q.s, q.s * 0.5, 0, 0, TAU); ctx.fill(); ctx.restore()
      }
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

export function renderSeries10(theme, animations) {
  switch (theme) {
    case 'sunshine':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="sun-sky" />
          <CanvasLayer animate={animations} setup={sunshineSetup} />
          <div className="sun-flare" />
          <div className="sun-vignette" />
        </div>
      )
    case 'kong':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="kk-sky" />
          <CanvasLayer animate={animations} setup={kongSetup} />
          <div className="kk-vignette" />
        </div>
      )
    case 'queen':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="qn-sky" />
          <CanvasLayer animate={animations} setup={liveAidSetup} />
          <div className="qn-vignette" />
        </div>
      )
    case 'wotw':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="wotw-sky" />
          <CanvasLayer animate={animations} setup={wotwSetup} />
          <div className="wotw-vignette" />
        </div>
      )
    case 'wolverine':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="wlv-sky" />
          <CanvasLayer animate={animations} setup={wolverineSetup} />
          <div className="wlv-vignette" />
        </div>
      )
    default:
      return null
  }
}
