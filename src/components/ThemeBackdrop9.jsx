import CanvasLayer from './CanvasLayer'
import { glow, dot, grainLayer } from './ThemeBackdrop8'

// Série 9 (remaster cinéma) : Percy Jackson, The Batman, Drive, Le Jour où la Terre s'arrêta,
// Les Dents de la mer, E.T. — lumière, brume et profondeur plutôt que gros dessins.

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2

// Éclair fractal : liste de segments
function bolt(x1, y1, x2, y2, spread, depth, out) {
  if (depth === 0) { out.push([x1, y1, x2, y2]); return }
  const mx = (x1 + x2) / 2 + rnd(-spread, spread), my = (y1 + y2) / 2 + rnd(-spread * 0.3, spread * 0.3)
  bolt(x1, y1, mx, my, spread / 2, depth - 1, out)
  bolt(mx, my, x2, y2, spread / 2, depth - 1, out)
  if (depth > 2 && Math.random() < 0.3) bolt(mx, my, mx + rnd(-spread, spread), my + rnd(spread * 0.5, spread * 1.4), spread / 2, depth - 2, out)
}
function drawBolt(ctx, segs, a, color) {
  ctx.lineCap = 'round'
  for (const [wdt, al] of [[8, 0.12], [3, 0.45], [1.2, 1]]) {
    ctx.strokeStyle = `rgba(${color},${a * al})`
    ctx.lineWidth = wdt
    ctx.beginPath()
    for (const [x1, y1, x2, y2] of segs) { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2) }
    ctx.stroke()
  }
}
const offscreen = (w, h) => {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h))
  return [c, c.getContext('2d')]
}

// ═════════════ Percy Jackson : tempête sur l'océan, l'Empire State au loin ═════════════
function stormSeaSetup(ctx, w, h) {
  const hz = h * 0.62
  const grain = grainLayer(0.1)
  const cloudS = glow('150,170,215'), goldS = glow('255,214,140'), crownS = glow('150,225,255')
  const clouds = Array.from({ length: 24 }, () => ({ x: rnd(-0.1, 1.1) * w, y: rnd(-0.08, 0.38) * h, r: rnd(0.14, 0.32) * Math.max(w, h), v: rnd(0.05, 0.18) }))
  const rain = Array.from({ length: Math.round(Math.min(360, w * 0.32)) }, () => ({ x: rnd(w), y: rnd(h), v: rnd(15, 23), l: rnd(10, 24), a: rnd(0.08, 0.25) }))
  const esbX = w * (w > h ? 0.2 : 0.18)
  const u = h * 0.0021
  // Manhattan lointain + Empire State, peints une fois
  const [city, g] = offscreen(w, hz + 2)
  g.fillStyle = '#02060b'
  for (let x = esbX - w * 0.2; x < esbX + w * 0.24;) {
    const bw = rnd(5, 14), near = 1 - Math.abs(x - esbX) / (w * 0.24)
    const bh = rnd(4, 14) * u * (0.6 + near * 1.6)
    g.fillRect(x, hz - bh, bw, bh + 2)
    x += bw + rnd(0, 3)
  }
  const tiers = [[14, 0, 50], [10, 50, 70], [7, 70, 80], [4, 80, 87], [2, 87, 91], [0.6, 91, 104]]
  for (const [hw, y0, y1] of tiers) g.fillRect(esbX - hw * u, hz - y1 * u, hw * 2 * u, (y1 - y0) * u + 1)
  g.fillStyle = 'rgba(255,220,160,0.5)'
  for (let k = 0; k < 140; k++) { const x = esbX - w * 0.2 + rnd(w * 0.44), y = hz - rnd(2, 20) * u; if (Math.random() < 0.5) g.fillRect(x, y, 1, 1) }
  let t = 0, strike = null, nextStrike = 70, flash = 0, flashX = w / 2
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // éclair : rare, puissant
      if (--nextStrike <= 0) {
        nextStrike = rnd(140, 320)
        const x = rnd(w * 0.35, w * 0.95), segs = []
        bolt(x + rnd(-60, 60), h * 0.06, x + rnd(-40, 40), hz + 2, w * 0.1, 6, segs)
        strike = { segs, life: 1 }
        flash = 1; flashX = x
      }
      // nuages, éclairés par la foudre et par l'Olympe
      ctx.globalCompositeOperation = 'lighter'
      for (const c of clouds) {
        c.x += c.v
        if (c.x - c.r > w) c.x = -c.r
        const near = 1 - Math.min(1, Math.abs(c.x - flashX) / (w * 0.6))
        ctx.globalAlpha = 0.035 + flash * near * 0.22
        dot(ctx, cloudS, c.x, c.y, c.r)
      }
      const crownY = hz - 84 * u
      ctx.globalAlpha = 0.12 + 0.05 * Math.sin(t * 0.02)
      dot(ctx, goldS, esbX, crownY - h * 0.16, h * 0.24)
      ctx.globalAlpha = 1
      if (flash > 0) { ctx.fillStyle = `rgba(185,210,255,${flash * 0.16})`; ctx.fillRect(0, 0, w, h) }
      if (strike) {
        drawBolt(ctx, strike.segs, strike.life * (0.6 + 0.4 * Math.random()), '205,225,255')
        strike.life -= 0.07
        if (strike.life <= 0) strike = null
      }
      flash = Math.max(0, flash - 0.06)
      ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(city, 0, 0)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.85
      dot(ctx, crownS, esbX, crownY, 16 * u)
      ctx.globalAlpha = 0.9
      ctx.fillStyle = 'rgb(190,235,255)'
      ctx.fillRect(esbX - 3.4 * u, crownY - 1.2 * u, 6.8 * u, 1.2)
      ctx.fillRect(esbX - 0.5, hz - 104 * u, 1, 13 * u)
      ctx.globalAlpha = t % 50 < 6 ? 1 : 0.2
      dot(ctx, glow('255,60,40'), esbX, hz - 104 * u, 4)
      ctx.globalAlpha = 1
      // l'océan : rangées de houle en perspective
      const ROWS = 20
      for (let k = 0; k < ROWS; k++) {
        const s = (k + 1) / ROWS
        const y0 = hz + (h - hz) * Math.pow(s, 1.7)
        const amp = 0.6 + s * s * h * 0.03
        const wl = 30 + s * 240, sp = 0.025 + s * 0.02
        ctx.globalCompositeOperation = 'source-over'
        const shade = Math.round(18 - s * 12)
        ctx.fillStyle = `rgb(${shade * 0.3 | 0},${shade},${shade * 1.5 | 0})`
        ctx.beginPath(); ctx.moveTo(0, h)
        const pts = []
        for (let x = -10; x <= w + 12; x += 12) {
          const y = y0 + Math.sin(x / wl + t * sp + k * 1.7) * amp + Math.sin(x / (wl * 0.43) - t * sp * 1.3 + k) * amp * 0.35
          pts.push(x, y); ctx.lineTo(x, y)
        }
        ctx.lineTo(w, h); ctx.fill()
        ctx.globalCompositeOperation = 'lighter'
        ctx.strokeStyle = `rgba(160,195,230,${0.05 + s * 0.06 + flash * 0.35})`
        ctx.lineWidth = 0.6 + s * 1.2
        ctx.beginPath()
        for (let i = 0; i < pts.length; i += 2) i ? ctx.lineTo(pts[i], pts[i + 1]) : ctx.moveTo(pts[i], pts[i + 1])
        ctx.stroke()
      }
      // reflet de l'éclair sur l'eau
      if (flash > 0.1) {
        ctx.globalAlpha = flash * 0.5
        ctx.drawImage(cloudS, flashX - 30, hz, 60, (h - hz) * 0.8)
        ctx.globalAlpha = 1
      }
      // pluie
      ctx.strokeStyle = 'rgba(190,210,240,1)'
      ctx.lineWidth = 1
      for (const r of rain) {
        r.y += r.v; r.x -= r.v * 0.18
        if (r.y > h) { r.y = -r.l; r.x = rnd(w * 1.2) }
        ctx.globalAlpha = r.a
        ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + r.l * 0.18, r.y - r.l); ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
    destroy() { city.width = city.height = 0 },
  }
}

// ═════════════ The Batman : Gotham sous la pluie, gouttes sur l'objectif ═════════════
function gothamRainSetup(ctx, w, h) {
  const [sky, g] = offscreen(w, h)
  const layers = [
    { base: h * 0.6, hmin: 0.1, hmax: 0.34, color: '#3a0c08', win: 0.015 },
    { base: h * 0.74, hmin: 0.12, hmax: 0.46, color: '#1a0504', win: 0.035 },
    { base: h * 1.0, hmin: 0.16, hmax: 0.56, color: '#060101', win: 0.05 },
  ]
  layers.forEach((L, li) => {
    if (li > 0) { // brume rouge entre les plans
      const hg = g.createLinearGradient(0, L.base - h * 0.35, 0, L.base)
      hg.addColorStop(0, 'rgba(120,20,12,0)'); hg.addColorStop(1, 'rgba(120,20,12,0.28)')
      g.fillStyle = hg; g.fillRect(0, L.base - h * 0.35, w, h * 0.35)
    }
    let x = -20
    while (x < w + 20) {
      const bw = rnd(22, 62) * (1 + li * 0.35) * (w > h ? 1 : 0.7)
      const bh = rnd(L.hmin, L.hmax) * h
      const top = L.base - bh
      g.fillStyle = L.color
      g.fillRect(x, top, bw, bh)
      const kind = Math.random()
      g.beginPath()
      if (kind < 0.18) { g.moveTo(x + bw * 0.2, top); g.lineTo(x + bw * 0.5, top - bh * 0.28); g.lineTo(x + bw * 0.8, top) } // flèche gothique
      else if (kind < 0.36) { g.rect(x + bw * 0.15, top - bh * 0.08, bw * 0.7, bh * 0.08); g.rect(x + bw * 0.3, top - bh * 0.14, bw * 0.4, bh * 0.06); g.rect(x + bw * 0.48, top - bh * 0.24, bw * 0.04, bh * 0.1) }
      else if (kind < 0.5) { g.rect(x + bw * 0.1, top - 8, 3, 8); g.rect(x + bw * 0.85, top - 8, 3, 8); g.rect(x + bw * 0.45, top - 18, 2, 18) } // gargouilles, antenne
      else if (kind < 0.6) { g.moveTo(x, top); g.lineTo(x + bw / 2, top - bw * 0.35); g.lineTo(x + bw, top) }
      g.fill()
      for (let wy = top + 6; wy < L.base - 4; wy += 8 + li * 3) for (let wx = x + 4; wx < x + bw - 4; wx += 6 + li * 2) {
        if (Math.random() > L.win) continue
        g.fillStyle = Math.random() < 0.7 ? `rgba(255,${rnd(90, 150) | 0},70,${rnd(0.3, 0.75)})` : 'rgba(255,220,180,0.5)'
        g.fillRect(wx, wy, 2 + li, 2.5 + li)
      }
      x += bw + rnd(-4, 6)
    }
  })
  const rain = Array.from({ length: Math.round(Math.min(420, w * 0.4)) }, () => ({ x: rnd(w), y: rnd(h), l: rnd(12, 28), v: rnd(15, 24), a: rnd(0.1, 0.32) }))
  const drops = Array.from({ length: 12 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(4, 14), vy: 0, life: rnd(1) }))
  const flareS = glow('255,40,20'), mist = glow('170,30,20')
  const flares = [0.18, 0.55, 0.86].map((x) => ({ x: x * w, p: rnd(TAU) }))
  const grain = grainLayer(0.1)
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(sky, 0, 0, w, h)
      // fumigènes rouges au pied des immeubles
      ctx.globalCompositeOperation = 'lighter'
      for (const f of flares) {
        const k = 0.7 + 0.3 * Math.sin(t * 0.4 + f.p) * Math.sin(t * 0.13 + f.p)
        ctx.globalAlpha = 0.55 * k
        dot(ctx, flareS, f.x, h * 0.97, 22)
        for (let j = 0; j < 5; j++) {
          ctx.globalAlpha = 0.07 * (1 - j / 5)
          dot(ctx, mist, f.x + Math.sin(t * 0.01 + j + f.p) * 30 + j * 10, h * 0.95 - j * h * 0.06 - ((t * 0.4) % (h * 0.06)), 50 + j * 30)
        }
      }
      ctx.globalAlpha = 1
      // pluie
      ctx.strokeStyle = 'rgb(255,175,160)'
      ctx.lineWidth = 1
      for (const d of rain) {
        d.y += d.v; d.x -= d.v * 0.08
        if (d.y > h) { d.y = -d.l; d.x = rnd(w * 1.1) }
        ctx.globalAlpha = d.a
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.08, d.y - d.l); ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      // gouttes sur l'objectif
      for (const d of drops) {
        d.life += 0.002
        if (Math.random() < 0.01) d.vy = rnd(1, 4)
        d.y += d.vy; d.vy *= 0.92
        if (d.y - d.r > h || d.life > 1.6) { d.x = rnd(w); d.y = rnd(h * 0.8); d.r = rnd(4, 14); d.life = 0 }
        const a = Math.min(1, d.life * 4) * Math.min(1, (1.6 - d.life) * 3)
        const gr = ctx.createRadialGradient(d.x, d.y - d.r * 0.3, d.r * 0.1, d.x, d.y, d.r)
        gr.addColorStop(0, `rgba(255,150,120,${0.1 * a})`); gr.addColorStop(0.75, `rgba(20,0,0,${0.18 * a})`); gr.addColorStop(1, `rgba(255,170,150,${0.35 * a})`)
        ctx.fillStyle = gr
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, TAU); ctx.fill()
        ctx.fillStyle = `rgba(255,225,210,${0.5 * a})`
        ctx.beginPath(); ctx.arc(d.x - d.r * 0.35, d.y - d.r * 0.4, d.r * 0.16, 0, TAU); ctx.fill()
      }
      grain(ctx, w, h)
    },
    destroy() { sky.width = sky.height = 0 },
  }
}

// ═════════════ Drive : Los Angeles vue du ciel, la nuit ═════════════
function laNightSetup(ctx, w, h) {
  const hz = h * 0.32
  const vx = w * 0.5
  const Z0 = 1.12, Z1 = 90
  const proj = (gx, gz) => [vx + (gx * w * 0.9) / gz, hz + ((h - hz) * Z0) / gz]
  const [city, g] = offscreen(w, h)
  const sodium = glow('255,165,80'), white = glow('235,235,255'), red = glow('255,40,40'), pink = glow('255,80,170')
  // nappe de lumières : rues N-S et E-O, quartiers sombres (collines, parcs)
  const N = Math.round(Math.min(14000, w * 11))
  for (let i = 0; i < N; i++) {
    let gz = Z0 * Math.exp(Math.random() * Math.log(Z1 / Z0))
    let gx = rnd(-0.6, 0.6) * gz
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
  // autoroutes : traînées ambrées
  const fwys = [(z) => 0.25 + Math.sin(z * 0.09) * 1.1, (z) => -0.9 + z * 0.06, (z) => 1.6 - z * 0.03]
  g.globalCompositeOperation = 'lighter'
  for (const f of fwys) {
    g.strokeStyle = 'rgba(255,150,70,0.22)'
    g.lineWidth = 2
    g.beginPath()
    for (let z = Z0; z < Z1; z *= 1.02) { const [x, y] = proj(f(z), z); z === Z0 ? g.moveTo(x, y) : g.lineTo(x, y) }
    g.stroke()
  }
  g.globalCompositeOperation = 'source-over'
  // downtown : tours sombres et fenêtres
  const blinks = []
  const towers = Array.from({ length: 14 }, () => ({ gx: rnd(-1.4, 0.2), gz: rnd(12, 20), hw: rnd(0.25, 1.1), bw: rnd(0.08, 0.2) })).sort((a, b) => b.gz - a.gz)
  for (const T of towers) {
    const [x, y] = proj(T.gx, T.gz)
    const sc = ((h - hz) * Z0) / T.gz
    const th = T.hw * sc * 0.9, tw = (T.bw * w * 0.9) / T.gz
    g.fillStyle = '#07040c'
    g.fillRect(x - tw / 2, y - th, tw, th)
    g.fillStyle = 'rgba(200,215,255,0.35)'
    for (let wy = y - th + 3; wy < y - 2; wy += 3) for (let wx = x - tw / 2 + 1.5; wx < x + tw / 2 - 1; wx += 2.5) if (Math.random() < 0.18) g.fillRect(wx, wy, 1, 1.2)
    blinks.push({ x, y: y - th - 1, p: rnd(TAU) })
  }
  const cars = Array.from({ length: Math.round(Math.min(220, w * 0.2)) }, () => ({ f: (Math.random() * 3) | 0, z: Z0 * Math.exp(Math.random() * Math.log(40)), dir: Math.random() < 0.5 ? 1 : -1, v: rnd(0.8, 1.2) }))
  const heli = { x: -0.2, p: 0 }
  const grain = grainLayer(0.09)
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(city, 0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const c of cars) {
        c.z *= 1 + c.dir * 0.0035 * c.v
        if (c.z > 45) c.z = Z0 * 1.02
        if (c.z < Z0) c.z = 44
        const off = c.dir * 0.012
        const [x, y] = proj(fwys[c.f](c.z) + off, c.z)
        const r = Math.max(0.6, 3 / Math.sqrt(c.z))
        ctx.globalAlpha = 0.8
        dot(ctx, c.dir > 0 ? red : white, x, y, r * 2.4)
      }
      for (const b of blinks) {
        ctx.globalAlpha = Math.sin(t * 0.08 + b.p) > 0.6 ? 0.9 : 0.1
        dot(ctx, red, b.x, b.y, 3)
      }
      // hélicoptère de police : projecteur qui balaie la ville
      heli.x += 0.0009; heli.p += 0.02
      if (heli.x > 1.3) heli.x = -0.3
      const hx = heli.x * w, hy = h * 0.2 + Math.sin(heli.p * 0.5) * 6
      const gx = hx + Math.sin(heli.p) * w * 0.08, gy = h * 0.7 + Math.cos(heli.p * 0.7) * h * 0.06
      const beam = ctx.createLinearGradient(hx, hy, gx, gy)
      beam.addColorStop(0, 'rgba(220,230,255,0.22)'); beam.addColorStop(1, 'rgba(220,230,255,0.04)')
      ctx.globalAlpha = 1
      ctx.fillStyle = beam
      ctx.beginPath(); ctx.moveTo(hx - 1, hy); ctx.lineTo(gx - 34, gy); ctx.lineTo(gx + 34, gy); ctx.lineTo(hx + 1, hy); ctx.fill()
      ctx.save(); ctx.translate(gx, gy); ctx.scale(1, 0.35); ctx.globalAlpha = 0.25; dot(ctx, white, 0, 0, 44); ctx.restore()
      ctx.globalAlpha = 0.9
      dot(ctx, white, hx, hy, 3)
      ctx.globalAlpha = t % 24 < 3 ? 1 : 0.15
      dot(ctx, red, hx - 8, hy - 2, 4)
      // halo rose de la ville au-dessus de l'horizon
      ctx.globalAlpha = 0.16 + 0.03 * Math.sin(t * 0.01)
      ctx.drawImage(pink, -w * 0.2, hz - h * 0.16, w * 1.4, h * 0.3)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
    destroy() { city.width = city.height = 0 },
  }
}

// ═════════════ Le Jour où la Terre s'arrêta : la sphère opalescente ═════════════
function orbSetup(ctx, w, h) {
  const cx = w * 0.5, cy = h * (w > h ? 0.38 : 0.34)
  const R = Math.min(w, h) * (w > h ? 0.16 : 0.21)
  const halo = glow('150,195,255'), mistS = glow('200,220,255'), spark = glow('230,245,255')
  const blobs = ['120,200,255', '200,170,255', '140,255,230', '255,255,255', '90,140,255', '255,200,240'].map((c, i) => ({ s: glow(c), a: rnd(TAU), r: rnd(0.2, 0.55), sp: rnd(0.004, 0.009) * (i % 2 ? 1 : -1), size: rnd(0.55, 0.95) }))
  const mists = Array.from({ length: 14 }, () => ({ x: rnd(w), y: cy + R * rnd(0.7, 1.6), r: rnd(R * 0.8, R * 1.8), v: rnd(0.1, 0.3) }))
  const sparks = Array.from({ length: 40 }, () => ({ a: rnd(TAU), d: rnd(1.02, 1.5), p: rnd(TAU), v: rnd(0.002, 0.006) }))
  const grain = grainLayer(0.09)
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.28 + 0.04 * Math.sin(t * 0.02)
      dot(ctx, halo, cx, cy, R * 3.2)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      ctx.save()
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip()
      const base = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R)
      base.addColorStop(0, '#d8e8ff'); base.addColorStop(0.45, '#6c8cc0'); base.addColorStop(1, '#101a34')
      ctx.fillStyle = base
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2)
      ctx.globalCompositeOperation = 'lighter'
      for (const b of blobs) {
        b.a += b.sp
        ctx.globalAlpha = 0.28
        dot(ctx, b.s, cx + Math.cos(b.a) * R * b.r, cy + Math.sin(b.a * 1.3) * R * b.r, R * b.size)
      }
      ctx.lineWidth = R * 0.07
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = `rgba(235,245,255,${0.05 + 0.02 * Math.sin(t * 0.02 + i)})`
        ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.98, R * (0.12 + i * 0.16), t * 0.003 * (i % 2 ? 1 : -1) + i * 0.9, 0, TAU); ctx.stroke()
      }
      ctx.globalCompositeOperation = 'source-over'
      const sh = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.5, cx, cy, R * 1.05)
      sh.addColorStop(0, 'rgba(4,8,22,0)'); sh.addColorStop(1, 'rgba(4,8,22,0.65)')
      ctx.fillStyle = sh
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2)
      ctx.restore()
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = 'rgba(210,235,255,0.45)'
      ctx.lineWidth = 1.2
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke()
      // nanites qui scintillent autour
      for (const s of sparks) {
        s.a += s.v
        ctx.globalAlpha = Math.max(0, Math.sin(t * 0.05 + s.p)) * 0.6
        dot(ctx, spark, cx + Math.cos(s.a) * R * s.d, cy + Math.sin(s.a) * R * s.d, 2.5)
      }
      // brume au-dessus du parc
      for (const m of mists) {
        m.x += m.v
        if (m.x - m.r > w) m.x = -m.r
        ctx.globalAlpha = 0.05
        dot(ctx, mistS, m.x, m.y, m.r)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Les Dents de la mer : il remonte vers le nageur ═════════════
function jawsSetup(ctx, w, h) {
  const surf = h * 0.13
  const motes = Array.from({ length: 110 }, () => ({ x: rnd(w), y: rnd(surf, h), r: rnd(0.6, 1.8), v: rnd(0.05, 0.22) }))
  const bubbles = []
  const light = glow('170,230,220')
  const CYCLE = 900
  const grain = grainLayer(0.12)
  let t = 260
  // Le requin vu de dessous, gueule ouverte, qui monte à la verticale (comme l'affiche)
  const drawShark = (x, y, s, sway, open) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(sway * 0.05); ctx.scale(s, s)
    const body = ctx.createLinearGradient(-40, 0, 40, 0)
    body.addColorStop(0, '#0a1a1c'); body.addColorStop(0.5, '#1a2c2c'); body.addColorStop(1, '#081416')
    ctx.fillStyle = body
    ctx.beginPath()
    ctx.moveTo(0, -150)
    ctx.bezierCurveTo(28, -146, 44, -100, 46, -40)
    ctx.bezierCurveTo(48, 20, 34, 100, 10 + sway, 190)
    ctx.lineTo(-10 + sway, 190)
    ctx.bezierCurveTo(-34, 100, -48, 20, -46, -40)
    ctx.bezierCurveTo(-44, -100, -28, -146, 0, -150)
    ctx.fill()
    ctx.beginPath(); ctx.moveTo(40, -20); ctx.lineTo(120, 40 + sway); ctx.lineTo(118, 52 + sway); ctx.lineTo(36, 30); ctx.fill()
    ctx.beginPath(); ctx.moveTo(-40, -20); ctx.lineTo(-120, 40 - sway); ctx.lineTo(-118, 52 - sway); ctx.lineTo(-36, 30); ctx.fill()
    ctx.beginPath(); ctx.moveTo(8 + sway, 186); ctx.lineTo(40 + sway * 2, 250); ctx.lineTo(0 + sway, 214); ctx.lineTo(-40 + sway * 2, 250); ctx.lineTo(-8 + sway, 186); ctx.fill()
    // reflet clair sur le museau
    ctx.fillStyle = 'rgba(120,150,140,0.18)'
    ctx.beginPath(); ctx.ellipse(0, -118, 22, 26, 0, 0, TAU); ctx.fill()
    // gueule : ne s'ouvre qu'en fin de montée
    if (open > 0.05) {
      const mo = open * 26
      ctx.fillStyle = '#030606'
      ctx.beginPath(); ctx.ellipse(0, -104, 26, mo, 0, 0, TAU); ctx.fill()
      ctx.fillStyle = `rgba(215,220,205,${0.7 * open})`
      for (let k = -4; k <= 4; k++) {
        const tx = k * 5.2, e = Math.sqrt(Math.max(0, 1 - (tx / 26) ** 2)) * mo
        ctx.beginPath(); ctx.moveTo(tx - 2.2, -104 - e); ctx.lineTo(tx, -104 - e + 6 * open); ctx.lineTo(tx + 2.2, -104 - e); ctx.fill()
        ctx.beginPath(); ctx.moveTo(tx - 2.2, -104 + e); ctx.lineTo(tx, -104 + e - 6 * open); ctx.lineTo(tx + 2.2, -104 + e); ctx.fill()
      }
    }
    ctx.restore()
  }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // la surface : fenêtre de Snell ondulante
      ctx.globalCompositeOperation = 'lighter'
      for (let row = 0; row < 4; row++) {
        ctx.strokeStyle = `rgba(200,245,235,${0.2 - row * 0.04})`
        ctx.lineWidth = 1.6 - row * 0.3
        ctx.beginPath()
        for (let x = 0; x <= w; x += 8) {
          const y = surf * (0.35 + row * 0.22) + Math.sin(x * 0.018 + t * 0.05 + row) * 4 + Math.sin(x * 0.047 - t * 0.035) * 3
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
        }
        ctx.stroke()
      }
      ctx.globalCompositeOperation = 'source-over'
      // le nageur, vu d'en dessous, au centre
      const sx = w * 0.5 + Math.sin(t * 0.008) * w * 0.02, sy = surf * 0.62
      const ss = Math.max(0.7, Math.min(w, h) / 900)
      ctx.save(); ctx.translate(sx, sy); ctx.scale(ss, ss)
      ctx.fillStyle = 'rgba(6,18,22,0.92)'
      ctx.beginPath(); ctx.ellipse(0, 0, 36, 9, 0, 0, TAU); ctx.fill()
      ctx.beginPath(); ctx.arc(42, -1, 7, 0, TAU); ctx.fill()
      const kick = Math.sin(t * 0.22) * 7
      ctx.fillRect(-64, -4 + kick, 30, 4); ctx.fillRect(-64, 1 - kick, 30, 4)
      const st = Math.sin(t * 0.1)
      ctx.save(); ctx.translate(26, 3); ctx.rotate(0.3 + st * 0.6); ctx.fillRect(0, 0, 5, 26); ctx.restore()
      ctx.save(); ctx.translate(14, 3); ctx.rotate(-0.2 - st * 0.6); ctx.fillRect(0, 0, 5, 26); ctx.restore()
      ctx.restore()
      // le requin monte des profondeurs puis replonge
      const u = (t % CYCLE) / CYCLE
      const rise = u < 0.55 ? Math.sin((u / 0.55) * Math.PI / 2) : u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3
      const sc = Math.max(0.55, Math.min(w, h) / 760) * (0.55 + rise * 0.6)
      const yS = h + 200 * sc - rise * (h * 0.46 + 150 * sc)
      ctx.globalAlpha = 0.35 + rise * 0.55
      drawShark(w * 0.5, yS, sc, Math.sin(t * 0.06) * 6, rise > 0.75 ? (rise - 0.75) * 4 : 0)
      ctx.globalAlpha = 1
      // eau trouble par-dessus (le requin se perd dans le vert)
      const murk = ctx.createLinearGradient(0, h * 0.35, 0, h)
      murk.addColorStop(0, 'rgba(4,22,24,0)'); murk.addColorStop(1, 'rgba(2,10,12,0.65)')
      ctx.fillStyle = murk
      ctx.fillRect(0, h * 0.35, w, h * 0.65)
      if (t % 6 === 0) bubbles.push({ x: sx + rnd(-30, 30) * ss, y: sy + 12, r: rnd(1, 2.6), p: rnd(TAU) })
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = 'rgba(210,250,240,0.6)'
      ctx.lineWidth = 0.8
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]
        b.y -= 0.7; b.x += Math.sin(t * 0.1 + b.p) * 0.4
        if (b.y < surf * 0.4) { bubbles.splice(i, 1); continue }
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke()
      }
      for (const m of motes) {
        m.y -= m.v; m.x += Math.sin(t * 0.01 + m.y) * 0.1
        if (m.y < surf) { m.y = h; m.x = rnd(w) }
        ctx.globalAlpha = 0.3 * (1 - m.y / h) + 0.08
        dot(ctx, light, m.x, m.y, m.r * 2.5)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ E.T. : ciel étoilé, lucioles ═════════════
function etSkySetup(ctx, w, h) {
  const stars = Array.from({ length: Math.round(Math.min(300, (w * h) / 4000)) }, () => ({ x: rnd(w), y: rnd(h * 0.7), r: rnd(0.5, 1.5), p: rnd(TAU) }))
  const star = glow('220,235,255')
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const s of stars) {
        ctx.globalAlpha = Math.max(0, 0.3 + 0.4 * Math.sin(t * 0.04 + s.p))
        dot(ctx, star, s.x, s.y, s.r * 2.4)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
  }
}

// Les agents fouillent la forêt : faisceaux de lampes dans la brume
function etForestSetup(ctx, w, h) {
  const lamps = Array.from({ length: 4 }, (_, i) => ({ x: w * (0.1 + i * 0.27 + rnd(-0.05, 0.05)), y: h * rnd(0.86, 0.93), a: -Math.PI / 2 + rnd(-0.6, 0.6), p: rnd(TAU), v: rnd(0.15, 0.35) * (i % 2 ? 1 : -1), off: 0 }))
  const flies = Array.from({ length: 26 }, () => ({ x: rnd(w), y: rnd(h * 0.62, h), p: rnd(TAU), s: rnd(0.3, 0.7) }))
  const fly = glow('210,255,150'), src = glow('240,245,255'), fogS = glow('170,190,240')
  const fogs = Array.from({ length: 12 }, () => ({ x: rnd(w), y: h * rnd(0.72, 0.95), r: rnd(120, 260), v: rnd(0.08, 0.25) }))
  const grain = grainLayer(0.1)
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const f of fogs) {
        f.x += f.v
        if (f.x - f.r > w) f.x = -f.r
        ctx.globalAlpha = 0.06
        dot(ctx, fogS, f.x, f.y, f.r)
      }
      for (const L of lamps) {
        L.x += L.v
        if (L.x > w + 40) L.x = -40
        if (L.x < -40) L.x = w + 40
        if (Math.random() < 0.002) L.off = 40
        if (L.off > 0) { L.off--; continue }
        const a = L.a + Math.sin(t * 0.012 + L.p) * 0.45
        const len = h * 0.7, spread = 0.11
        const x2 = L.x + Math.cos(a - spread) * len, y2 = L.y + Math.sin(a - spread) * len
        const x3 = L.x + Math.cos(a + spread) * len, y3 = L.y + Math.sin(a + spread) * len
        const gr = ctx.createLinearGradient(L.x, L.y, L.x + Math.cos(a) * len, L.y + Math.sin(a) * len)
        gr.addColorStop(0, 'rgba(225,235,255,0.24)'); gr.addColorStop(0.5, 'rgba(225,235,255,0.07)'); gr.addColorStop(1, 'rgba(225,235,255,0)')
        ctx.globalAlpha = 1
        ctx.fillStyle = gr
        ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.fill()
        ctx.globalAlpha = 0.9
        dot(ctx, src, L.x, L.y, 6)
      }
      for (const f of flies) {
        f.p += 0.02
        f.x += Math.cos(f.p * 1.3) * f.s; f.y += Math.sin(f.p) * f.s * 0.6
        if (f.x < -10) f.x = w + 10
        if (f.x > w + 10) f.x = -10
        ctx.globalAlpha = Math.max(0, Math.sin(t * 0.05 + f.p * 4)) * 0.8
        dot(ctx, fly, f.x, f.y, 4)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

const Pines = ({ className, seed = 1, count = 26 }) => {
  const trees = Array.from({ length: count }, (_, i) => {
    const x = (i / count) * 1640 - 20 + ((i * 53 * seed) % 40)
    const hgt = 90 + ((i * 97 * seed) % 120)
    const tiers = 6
    let d = `M${x + 3} 300 L${x + 3} ${300 - hgt * 0.15}`
    for (let k = 0; k < tiers; k++) {
      const y = 300 - hgt * (0.15 + (k / tiers) * 0.85), wdt = 26 * (1 - k / tiers) + 4
      d += ` L${x - wdt} ${y} L${x} ${y - hgt * 0.16}`
    }
    d += ` L${x + 4} ${300 - hgt}`
    for (let k = tiers - 1; k >= 0; k--) {
      const y = 300 - hgt * (0.15 + (k / tiers) * 0.85), wdt = 26 * (1 - k / tiers) + 4
      d += ` L${x + 8} ${y - hgt * 0.16} L${x + 8 + wdt} ${y}`
    }
    return d + ` L${x + 5} ${300 - hgt * 0.15} L${x + 5} 300 Z`
  }).join(' ')
  return <svg className={className} viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice"><path d={`${trees} M0 300 V284 H1600 V300 Z`} /></svg>
}

export function renderSeries9(theme, animations) {
  const L = (setup) => <CanvasLayer animate={animations} setup={setup} />
  switch (theme) {
    case 'percy':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="pj-sky" />
          {L(stormSeaSetup)}
          <svg className="pj-claim" viewBox="0 0 120 220">
            <path d="M60 220 V70 M24 30 V64 C24 86 40 96 60 96 C80 96 96 86 96 64 V30 M60 96 V8 M24 30 L18 44 M24 30 L30 44 M96 30 L90 44 M96 30 L102 44 M60 8 L54 22 M60 8 L66 22" />
          </svg>
          <div className="pj-vignette" />
        </div>
      )
    case 'thebatman':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="tb-sky" />
          <div className="tb-beam" />
          <div className="tb-signal">
            <svg viewBox="0 0 100 50"><path d="M50 22 L47.5 13 L46 21 C42 24 38 25 34 24 C30 16 20 12 4 14 C14 20 16 28 12 36 C20 32 28 34 32 42 C36 36 42 34 46 38 L50 46 L54 38 C58 34 64 36 68 42 C72 34 80 32 88 36 C84 28 86 20 96 14 C80 12 70 16 66 24 C62 25 58 24 54 21 L52.5 13 Z" /></svg>
          </div>
          {L(gothamRainSetup)}
          <div className="tb-vignette" />
        </div>
      )
    case 'drive':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="dr-sky" />
          <svg className="dr-hills" viewBox="0 0 1600 200" preserveAspectRatio="none"><path d="M0 200 V130 C160 100 260 70 420 90 C560 106 640 50 820 60 C1000 70 1080 110 1240 80 C1380 56 1480 90 1600 80 V200 Z" /></svg>
          {L(laNightSetup)}
          <div className="dr-vignette" />
        </div>
      )
    case 'dayearth':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="de-sky" />
          <div className="de-search a" /><div className="de-search b" />
          <svg className="de-city" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice">
            <path d="M0 300 V222 h44 V242 h27 V167 h30 V146 h56 V93 h51 V92 h29 V229 h60 V99 h27 V249 h38 V186 h32 V230 h58 V154 h59 V212 h60 V244 h59 V133 h37 V180 h51 V168 h53 V138 h35 V134 h43 V187 h52 V230 h28 V173 h34 V93 h55 V180 h28 V133 h46 V243 h53 V139 h41 V245 h28 V146 h43 V112 h48 V170 h53 V74 h31 V227 h42 V160 h49 V240 h55 V189 h49 V189 h51 V300 Z" />
          </svg>
          {L(orbSetup)}
          <svg className="de-park" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice">
            {Array.from({ length: 44 }, (_, i) => <circle key={i} cx={i * 38 - 10} cy={232 + ((i * 37) % 26)} r={30 + ((i * 13) % 20)} />)}
            <path d="M0 262 H1600 V300 H0 Z" />
          </svg>
          <svg className="de-gort" viewBox="0 0 100 320">
            <path d="M36 320 L38 230 L30 150 C26 110 30 80 34 70 C36 50 40 34 50 30 C60 34 64 50 66 70 C70 80 74 110 70 150 L62 230 L64 320 Z M22 160 C18 130 22 96 30 80 L34 160 Z M78 160 C82 130 78 96 70 80 L66 160 Z" />
            <rect x="42" y="42" width="16" height="4" rx="2" className="visor" />
          </svg>
          <div className="de-vignette" />
        </div>
      )
    case 'jaws':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="jw-water" />
          <div className="jw-rays"><i /><i /><i /><i /><i /></div>
          {L(jawsSetup)}
          <div className="jw-deep" />
        </div>
      )
    case 'et':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="et-sky" />
          {L(etSkySetup)}
          <div className="et-moon">
            <svg className="et-bike" viewBox="0 0 140 90">
              <g className="spin"><circle cx="28" cy="70" r="16" className="wheel" /><path d="M28 54 V86 M12 70 H44 M17 59 L39 81 M39 59 L17 81" className="spoke" /></g>
              <g className="spin b"><circle cx="110" cy="70" r="16" className="wheel" /><path d="M110 54 V86 M94 70 H126 M99 59 L121 81 M121 59 L99 81" className="spoke" /></g>
              <path d="M28 70 L54 48 L94 48 L110 70 M54 48 L66 70 L94 48 M66 70 L28 70 M54 48 L50 40 M94 48 L98 32" className="frame" />
              <path d="M44 38 H56 L55 41 H45 Z M92 31 L104 29 L104 32 L92 34 Z" />
              <path d="M48 38 C50 30 60 22 74 20 C80 19 84 22 84 26 L80 30 C74 30 64 32 58 40 Z" />
              <path d="M78 10 C84 6 92 9 92 16 C92 21 88 24 83 24 C78 24 75 20 75 16 Z" />
              <path d="M80 28 L96 31 L95 34 L79 32 Z" />
              <path d="M54 40 L70 52 L66 68 L62 67 L65 54 L50 44 Z" />
              <path d="M100 34 H124 L121 48 H103 Z" />
              <path d="M104 34 C102 24 108 16 114 16 C121 16 124 23 122 30 L124 34 Z" />
              <path d="M101 33 C104 28 110 27 116 29 C120 30 123 33 124 35 L100 36 Z" className="blanket" />
            </svg>
          </div>
          <Pines className="et-pines back" seed={3} count={34} />
          {L(etForestSetup)}
          <div className="et-fog" />
          <Pines className="et-pines" seed={1} count={22} />
        </div>
      )
    default:
      return null
  }
}
