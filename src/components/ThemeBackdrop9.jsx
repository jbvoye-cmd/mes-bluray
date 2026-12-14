import CanvasLayer from './CanvasLayer'

// Série 9 : Percy Jackson, The Batman, Drive, Le Jour où la Terre s'arrêta,
// Les Dents de la mer, E.T.

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2

const spriteCache = new Map()
function glow(rgb) {
  if (spriteCache.has(rgb)) return spriteCache.get(rgb)
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  gr.addColorStop(0, `rgba(${rgb},1)`)
  gr.addColorStop(0.22, `rgba(${rgb},0.55)`)
  gr.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = gr
  g.fillRect(0, 0, 64, 64)
  spriteCache.set(rgb, c)
  return c
}
const dot = (ctx, s, x, y, r) => ctx.drawImage(s, x - r, y - r, r * 2, r * 2)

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
  for (const [wdt, al] of [[7, 0.15], [3, 0.5], [1.3, 1]]) {
    ctx.strokeStyle = `rgba(${color},${a * al})`
    ctx.lineWidth = wdt
    ctx.beginPath()
    for (const [x1, y1, x2, y2] of segs) { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2) }
    ctx.stroke()
  }
}

// ═════════════ Percy Jackson : mer de Poséidon, foudre de Zeus ═════════════
function poseidonSetup(ctx, w, h) {
  const sea = h * 0.62
  const layers = [0, 1, 2, 3, 4].map((i) => ({ y: sea + i * (h - sea) * 0.2, amp: 6 + i * 5, k: 0.006 + (4 - i) * 0.002, sp: 0.02 + i * 0.012, c: [12 + i * 3, 60 + i * 10, 80 + i * 8] }))
  const foam = glow('200,240,255')
  const spray = []
  let t = 0, strike = null, nextStrike = 60, flash = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // foudre de Zeus
      if (--nextStrike <= 0) {
        nextStrike = rnd(110, 260)
        const x = rnd(w * 0.1, w * 0.9), segs = []
        bolt(x + rnd(-80, 80), -10, x, sea + 4, w * 0.12, 6, segs)
        strike = { segs, life: 1, x }
        flash = 1
        for (let k = 0; k < 30; k++) spray.push({ x, y: sea, vx: rnd(-4, 4), vy: rnd(-7, -2), life: 1 })
      }
      if (flash > 0) { ctx.fillStyle = `rgba(190,215,255,${flash * 0.28})`; ctx.fillRect(0, 0, w, h); flash -= 0.08 }
      if (strike) {
        ctx.globalCompositeOperation = 'lighter'
        drawBolt(ctx, strike.segs, strike.life * (0.6 + 0.4 * Math.random()), '200,225,255')
        ctx.globalAlpha = strike.life * 0.8
        dot(ctx, glow('170,210,255'), strike.x, sea, 80)
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
        strike.life -= 0.06
        if (strike.life <= 0) strike = null
      }
      // vagues (de l'arrière vers l'avant)
      for (const L of layers) {
        ctx.fillStyle = `rgb(${L.c})`
        ctx.beginPath(); ctx.moveTo(0, h)
        for (let x = 0; x <= w + 10; x += 10) {
          const y = L.y + Math.sin(x * L.k + t * L.sp) * L.amp + Math.sin(x * L.k * 2.3 - t * L.sp * 1.4) * L.amp * 0.4
          ctx.lineTo(x, y)
        }
        ctx.lineTo(w, h); ctx.fill()
        // écume sur les crêtes
        ctx.globalCompositeOperation = 'lighter'
        ctx.strokeStyle = 'rgba(200,240,255,0.22)'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        for (let x = 0; x <= w; x += 6) {
          const crest = Math.sin(x * L.k + t * L.sp)
          const y = L.y + crest * L.amp + Math.sin(x * L.k * 2.3 - t * L.sp * 1.4) * L.amp * 0.4
          if (crest < -0.55) { ctx.moveTo(x, y + 1); ctx.lineTo(x + 6, y + 1) }
        }
        ctx.stroke()
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
      }
      ctx.globalCompositeOperation = 'lighter'
      for (let i = spray.length - 1; i >= 0; i--) {
        const p = spray[i]
        p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.life -= 0.025
        if (p.life <= 0) { spray.splice(i, 1); continue }
        ctx.globalAlpha = p.life * 0.7
        dot(ctx, foam, p.x, p.y, 4)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
  }
}

// ═════════════ The Batman : pluie rouge sur Gotham ═════════════
function rainRedSetup(ctx, w, h) {
  const drops = Array.from({ length: Math.round(Math.min(420, w * 0.4)) }, () => ({ x: rnd(w), y: rnd(h), l: rnd(10, 26), v: rnd(14, 22), a: rnd(0.15, 0.45) }))
  const smoke = glow('255,40,30')
  const flares = [w * 0.18, w * 0.72].map((x) => ({ x, y: h * 0.93, puffs: [] }))
  const fk = Math.min(1, w / 1000)
  let t = 0, flash = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // fumigènes rouges
      ctx.globalCompositeOperation = 'lighter'
      for (const f of flares) {
        if (t % 3 === 0) f.puffs.push({ x: f.x, y: f.y, r: 8, life: 1, vx: rnd(-0.3, 0.6) })
        for (let i = f.puffs.length - 1; i >= 0; i--) {
          const p = f.puffs[i]
          p.x += p.vx; p.y -= 0.7; p.r += 0.6 * fk; p.life -= 0.006
          if (p.life <= 0) { f.puffs.splice(i, 1); continue }
          ctx.globalAlpha = p.life * 0.09
          dot(ctx, smoke, p.x, p.y, p.r * 2)
        }
        ctx.globalAlpha = 0.85 + 0.15 * Math.random()
        dot(ctx, glow('255,90,60'), f.x, f.y, 26 * fk + 6)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      // pluie
      ctx.strokeStyle = 'rgba(255,160,150,1)'
      ctx.lineWidth = 1
      for (const d of drops) {
        d.y += d.v; d.x -= d.v * 0.18
        if (d.y > h) { d.y = -d.l; d.x = rnd(w + 100) }
        ctx.globalAlpha = d.a
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.18, d.y - d.l); ctx.stroke()
      }
      ctx.globalAlpha = 1
      // éclair lointain
      if (Math.random() < 0.004) flash = 1
      if (flash > 0) { ctx.fillStyle = `rgba(255,200,200,${flash * 0.18})`; ctx.fillRect(0, 0, w, h); flash -= 0.1 }
    },
  }
}

// ═════════════ Drive : Los Angeles vue du ciel, la nuit ═════════════
function laGridSetup(ctx, w, h) {
  const horizon = h * 0.36
  const N = 26
  const cars = Array.from({ length: Math.round(Math.min(260, w * 0.25)) }, () => ({
    street: (rnd(N) | 0) - N / 2, ax: Math.random() < 0.5, pos: rnd(), v: rnd(0.0008, 0.0024) * (Math.random() < 0.5 ? -1 : 1),
  }))
  const lamps = Array.from({ length: 900 }, (_, i) => ({ ...(i % 2 ? { u: ((rnd(N) | 0) - N / 2) / (N / 2), v: rnd() } : { u: rnd(-1, 1), v: (rnd(N) | 0) / N }), c: Math.random() < 0.75 ? '255,170,80' : Math.random() < 0.6 ? '255,240,210' : '120,200,255', p: rnd(TAU) }))
  const S = glow('255,255,255'), R = glow('255,40,60'), A = glow('255,160,70')
  let t = 0, drift = 0
  // plan incliné : u ∈ [-1,1] gauche-droite, v ∈ [0,1] près-loin
  const proj = (u, v) => {
    const z = 1 / (0.25 + v * 3.2)
    return [w / 2 + u * w * 0.55 * z, horizon + (h - horizon) * (z - 0.29) / (4 - 0.29), z]
  }
  return {
    draw(ctx, w, h) {
      t++
      drift = (drift + 0.0006) % (1 / N)
      ctx.clearRect(0, 0, w, h)
      // grille des rues (lignes orangées en perspective)
      ctx.strokeStyle = 'rgba(255,150,70,0.09)'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let k = -N / 2; k <= N / 2; k++) {
        const [x1, y1] = proj(k / (N / 2), 0), [x2, y2] = proj(k / (N / 2), 1)
        ctx.moveTo(x1, y1); ctx.lineTo(x2, y2)
      }
      for (let k = 0; k < N; k++) {
        const v = (k / N - drift * 2 + 1) % 1
        const [x1, y1] = proj(-1, v), [x2] = proj(1, v)
        ctx.moveTo(x1, y1); ctx.lineTo(x2, y1)
      }
      ctx.stroke()
      ctx.globalCompositeOperation = 'lighter'
      // lumières de la ville
      for (const l of lamps) {
        let v = (l.v - drift * 2 + 1) % 1
        const [x, y, z] = proj(l.u, v)
        if (y < horizon) continue
        ctx.globalAlpha = Math.min(1, z * 0.5) * (0.6 + 0.4 * Math.sin(t * 0.05 + l.p))
        dot(ctx, glow(l.c), x, y, 1.4 + z * 1.6)
      }
      // voitures sur la grille des rues
      for (const c of cars) {
        c.pos = (c.pos + c.v + 1) % 1
        const u = c.ax ? c.pos * 2 - 1 : (c.street / (N / 2))
        const v = c.ax ? ((c.street + N / 2) / N - drift * 2 + 1) % 1 : (c.pos - drift * 2 + 1) % 1
        const [x, y, z] = proj(u, v)
        if (y < horizon || x < -20 || x > w + 20) continue
        ctx.globalAlpha = Math.min(1, z * 0.7)
        dot(ctx, c.v > 0 ? S : R, x, y, 1.8 + z * 2.2)
        if (!c.ax && Math.random() < 0.01) dot(ctx, A, x, y, 6)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
  }
}

// ═════════════ Le Jour où la Terre s'arrêta : la sphère et l'essaim ═════════════
function sphereSetup(ctx, w, h) {
  const cx = w * 0.5, cy = h * 0.38, R = Math.min(w, h) * 0.2
  const bands = Array.from({ length: 22 }, () => ({ lat: rnd(-1, 1), sp: rnd(0.004, 0.012) * (Math.random() < 0.5 ? -1 : 1), ph: rnd(TAU), wdt: rnd(1, 4) }))
  const N = Math.round(Math.min(700, w * 0.6))
  const swarm = Array.from({ length: N }, () => ({ x: rnd(w), y: rnd(h * 0.55, h), vx: 0, vy: 0 }))
  const halo = glow('200,225,255')
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // halo
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.55 + 0.1 * Math.sin(t * 0.03)
      dot(ctx, halo, cx, cy, R * 3.2)
      ctx.globalAlpha = 1
      // sphère : surface laiteuse aux courants tourbillonnants
      ctx.globalCompositeOperation = 'source-over'
      const sg = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R)
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.5, '#cfe2f6'); sg.addColorStop(0.9, '#7a9ab8'); sg.addColorStop(1, '#5a7898')
      ctx.fillStyle = sg
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill()
      ctx.save()
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip()
      ctx.globalCompositeOperation = 'lighter'
      for (const b of bands) {
        b.ph += b.sp
        const yy = cy + b.lat * R
        const half = Math.sqrt(Math.max(0, 1 - b.lat * b.lat)) * R
        ctx.strokeStyle = `rgba(255,255,255,${0.12 + 0.1 * Math.sin(b.ph * 3)})`
        ctx.lineWidth = b.wdt
        ctx.beginPath()
        for (let k = 0; k <= 30; k++) {
          const u = k / 30, x = cx - half + u * half * 2
          const y = yy + Math.sin(u * 9 + b.ph) * R * 0.05 * (1 - Math.abs(b.lat))
          k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
        }
        ctx.stroke()
      }
      ctx.restore()
      // essaim de nanites : nuée qui tourbillonne
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'rgba(20,24,30,0.85)'
      const tx = w * (0.5 + 0.35 * Math.sin(t * 0.004)), ty = h * (0.78 + 0.06 * Math.sin(t * 0.007))
      for (const p of swarm) {
        const dx = tx - p.x, dy = ty - p.y
        const ang = Math.atan2(dy, dx) + 1.2
        p.vx = p.vx * 0.96 + Math.cos(ang) * 0.22 + Math.sin(p.y * 0.02 + t * 0.03) * 0.08
        p.vy = p.vy * 0.96 + Math.sin(ang) * 0.22 + Math.cos(p.x * 0.02 + t * 0.03) * 0.08
        p.x += p.vx; p.y += p.vy
        ctx.fillRect(p.x, p.y, 1.8, 1.8)
      }
    },
  }
}

// ═════════════ Les Dents de la mer : sous la surface ═════════════
function jawsSetup(ctx, w, h) {
  const surf = h * 0.16
  const motes = Array.from({ length: 90 }, () => ({ x: rnd(w), y: rnd(surf, h), r: rnd(0.6, 1.8), v: rnd(0.05, 0.25) }))
  const bubbles = []
  const light = glow('180,240,255')
  const shark = { x: 0.08, depth: 0.8, dir: 1 }
  let t = 0
  const drawShark = (x, y, s, dir, tail) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s)
    ctx.fillStyle = 'rgba(4,16,24,0.92)'
    ctx.beginPath()
    ctx.moveTo(120, 0)
    ctx.quadraticCurveTo(100, -22, 40, -24)
    ctx.lineTo(18, -60); ctx.lineTo(4, -24) // aileron dorsal
    ctx.quadraticCurveTo(-60, -20, -100, -6)
    ctx.lineTo(-140, -44 + tail); ctx.lineTo(-128, 0); ctx.lineTo(-146, 34 + tail * 0.6); ctx.lineTo(-100, 6) // queue
    ctx.quadraticCurveTo(-40, 22, 10, 20)
    ctx.lineTo(-10, 52); ctx.lineTo(34, 20) // pectorale
    ctx.quadraticCurveTo(100, 18, 120, 0)
    ctx.fill()
    ctx.restore()
  }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // surface : reflets ondulants (caustiques)
      ctx.globalCompositeOperation = 'lighter'
      for (let row = 0; row < 3; row++) {
        ctx.strokeStyle = `rgba(190,245,255,${0.22 - row * 0.06})`
        ctx.lineWidth = 2 - row * 0.5
        ctx.beginPath()
        for (let x = 0; x <= w; x += 8) {
          const y = surf * (0.55 + row * 0.25) + Math.sin(x * 0.02 + t * 0.06 + row) * 4 + Math.sin(x * 0.051 - t * 0.04) * 3
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
        }
        ctx.stroke()
      }
      // le nageur, à contre-jour
      const sx = w * 0.42 + Math.sin(t * 0.01) * w * 0.03, sy = surf * 0.75
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'rgba(8,24,34,0.9)'
      ctx.beginPath(); ctx.ellipse(sx, sy, 34, 9, 0, 0, TAU); ctx.fill()
      ctx.beginPath(); ctx.arc(sx + 40, sy - 2, 7, 0, TAU); ctx.fill()
      const kick = Math.sin(t * 0.25) * 8
      ctx.fillRect(sx - 60, sy - 3 + kick, 28, 4); ctx.fillRect(sx - 60, sy + 2 - kick, 28, 4)
      const stroke = Math.sin(t * 0.12)
      ctx.fillRect(sx + 22, sy + 4, 6, 18 + stroke * 12)
      ctx.fillRect(sx + 10, sy + 4, 6, 18 - stroke * 12)
      // le requin remonte des profondeurs, de plus en plus près
      shark.x += 0.0011 * shark.dir
      if (shark.x > 1.25 || shark.x < -0.25) { shark.dir *= -1; shark.depth = rnd(0.55, 1) }
      const close = 1 - Math.abs(shark.x - 0.45) * 1.4
      const s = Math.max(0.35, (0.5 + close * 0.9) * Math.min(w, h) / 900) * (1.3 - shark.depth * 0.3)
      const yS = h * (0.62 + shark.depth * 0.18) - Math.max(0, close) * h * 0.12
      ctx.globalAlpha = 0.45 + Math.max(0, close) * 0.55
      drawShark(shark.x * w, yS, s, shark.dir, Math.sin(t * 0.15) * 10)
      ctx.globalAlpha = 1
      // bulles et particules
      if (t % 6 === 0) bubbles.push({ x: sx + rnd(-30, 30), y: sy + 14, r: rnd(1, 3), w: rnd(TAU) })
      ctx.globalCompositeOperation = 'lighter'
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]
        b.y -= 0.8; b.x += Math.sin(t * 0.1 + b.w) * 0.4
        if (b.y < surf * 0.6) { bubbles.splice(i, 1); continue }
        ctx.globalAlpha = 0.6
        ctx.strokeStyle = 'rgba(210,250,255,0.8)'
        ctx.lineWidth = 0.8
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke()
      }
      for (const m of motes) {
        m.y -= m.v; m.x += Math.sin(t * 0.01 + m.y) * 0.1
        if (m.y < surf) { m.y = h; m.x = rnd(w) }
        ctx.globalAlpha = 0.35 * (1 - m.y / h) + 0.1
        dot(ctx, light, m.x, m.y, m.r * 2.5)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
  }
}

// ═════════════ E.T. : nuit étoilée et lucioles ═════════════
function etSetup(ctx, w, h) {
  const stars = Array.from({ length: Math.round(Math.min(300, (w * h) / 4000)) }, () => ({ x: rnd(w), y: rnd(h * 0.7), r: rnd(0.5, 1.6), p: rnd(TAU) }))
  const flies = Array.from({ length: 34 }, () => ({ x: rnd(w), y: rnd(h * 0.6, h), p: rnd(TAU), s: rnd(0.3, 0.8) }))
  const fly = glow('200,255,140')
  const star = glow('220,235,255')
  let t = 0, ship = null, nextShip = 400
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const s of stars) {
        ctx.globalAlpha = 0.35 + 0.45 * Math.sin(t * 0.04 + s.p)
        dot(ctx, star, s.x, s.y, s.r * 2.4)
      }
      // le vaisseau repart, traînée arc-en-ciel
      if (--nextShip <= 0 && !ship) { ship = { x: w * rnd(0.2, 0.8), y: h * 0.78, life: 0 }; nextShip = rnd(700, 1100) }
      if (ship) {
        ship.life++
        const k = ship.life / 160
        const x = ship.x + Math.sin(k * 3) * 40, y = ship.y - k * k * h * 0.9
        for (let i = 0; i < 7; i++) {
          ctx.globalAlpha = Math.max(0, 0.25 - k * 0.1)
          ctx.strokeStyle = `hsl(${i * 45}, 100%, 65%)`
          ctx.lineWidth = 3
          ctx.beginPath(); ctx.moveTo(x + (i - 3) * 3, y + 6); ctx.lineTo(ship.x + (i - 3) * 5, ship.y + 20); ctx.stroke()
        }
        ctx.globalAlpha = 1
        dot(ctx, glow('255,230,200'), x, y, 26)
        dot(ctx, glow('255,120,60'), x, y + 4, 10)
        if (y < -40) ship = null
      }
      for (const f of flies) {
        f.p += 0.02
        f.x += Math.cos(f.p * 1.3) * f.s; f.y += Math.sin(f.p) * f.s * 0.6
        if (f.x < -10) f.x = w + 10
        if (f.x > w + 10) f.x = -10
        ctx.globalAlpha = Math.max(0, Math.sin(t * 0.05 + f.p * 4)) * 0.9
        dot(ctx, fly, f.x, f.y, 5)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
  }
}

const Pines = ({ className, seed = 1, count = 26 }) => {
  const trees = Array.from({ length: count }, (_, i) => {
    const x = (i / count) * 1640 - 20 + ((i * 53 * seed) % 40)
    const hgt = 90 + ((i * 97 * seed) % 120)
    return `M${x} 300 L${x + 4} ${300 - hgt * 0.2} L${x - 22} ${300 - hgt * 0.2} L${x} ${300 - hgt * 0.55} L${x - 16} ${300 - hgt * 0.55} L${x + 6} ${300 - hgt} L${x + 28} ${300 - hgt * 0.55} L${x + 12} ${300 - hgt * 0.55} L${x + 34} ${300 - hgt * 0.2} L${x + 8} ${300 - hgt * 0.2} L${x + 12} 300 Z`
  }).join(' ')
  return <svg className={className} viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice"><path d={`${trees} M0 300 V280 H1600 V300 Z`} /></svg>
}

export function renderSeries9(theme, animations) {
  const L = (setup, props = {}) => <CanvasLayer animate={animations} setup={setup} {...props} />
  switch (theme) {
    case 'percy':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="pj-clouds a" /><div className="pj-clouds b" />
          <div className="pj-meander" />
          <svg className="pj-trident" viewBox="0 0 120 400">
            <defs><linearGradient id="pjg" x1="0" x2="1"><stop offset="0" stopColor="#8a6a1a" /><stop offset="0.5" stopColor="#ffe9a0" /><stop offset="1" stopColor="#8a6a1a" /></linearGradient></defs>
            <path d="M56 400 V110 H64 V400 Z" />
            <path d="M20 120 C20 150 40 160 60 160 C80 160 100 150 100 120 L100 60 L92 76 L92 120 C92 140 80 148 64 148 V40 L60 6 L56 40 V148 C40 148 28 140 28 120 L28 76 L20 60 Z" />
            <circle cx="60" cy="176" r="7" />
          </svg>
          {L(poseidonSetup)}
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
          <svg className="tb-city" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice">
            <path d="M0 400 V250 h60 v-60 h40 v40 h50 v-120 h20 v-30 h10 v30 h20 v120 h60 v-80 h70 v100 h40 v-180 l20 -40 l20 40 v180 h60 v-70 h50 v-40 h60 v110 h40 v-150 h30 v-20 h20 v20 h30 v150 h50 v-60 h70 v90 h40 v-200 l30 -30 l30 30 v200 h60 v-90 h80 v70 h50 v-120 h40 v120 h70 V400 Z" />
            <g className="tb-wins">{Array.from({ length: 70 }, (_, i) => <rect key={i} x={[90, 160, 250, 420, 470, 530, 640, 700, 760, 860, 990, 1060, 1180, 1250, 1340, 1420, 1500][i % 17] + ((i * 7) % 3) * 9} y={260 + ((i * 37) % 6) * 22} width="5" height="7" style={{ animationDelay: `${-(i % 9) * 1.1}s` }} />)}</g>
          </svg>
          {L(rainRedSetup)}
          <div className="tb-vignette" />
        </div>
      )
    case 'drive':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="dr-sky" />
          <svg className="dr-hills" viewBox="0 0 1600 200" preserveAspectRatio="none"><path d="M0 200 V120 C160 90 260 60 420 80 C560 96 640 40 820 50 C1000 60 1080 100 1240 70 C1380 46 1480 80 1600 70 V200 Z" /></svg>
          {L(laGridSetup)}
          <svg className="dr-scorpion" viewBox="0 0 200 240">
            <path d="M100 236 C92 220 92 206 100 196 C108 206 108 220 100 236 Z M100 196 C86 186 84 170 100 160 C116 170 114 186 100 196 Z M100 160 C84 152 82 136 100 126 C118 136 116 152 100 160 Z M100 126 C80 120 76 96 100 86 C124 96 120 120 100 126 Z" />
            <path d="M100 86 C70 84 56 60 60 34 C64 14 84 6 96 14 C88 18 80 30 84 44 C88 58 100 66 112 62 L118 70 C110 80 104 84 100 86 Z" className="tail" />
            <path d="M80 104 L48 92 L30 104 M80 112 L44 116 L28 132 M120 104 L152 92 L170 104 M120 112 L156 116 L172 132 M84 92 L56 64 L40 70 M116 92 L144 64 L160 70" className="legs" />
            <path d="M40 70 C24 64 18 74 26 82 C32 86 40 80 40 70 Z M160 70 C176 64 182 74 174 82 C168 86 160 80 160 70 Z" />
          </svg>
          <div className="dr-vignette" />
        </div>
      )
    case 'dayearth':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="de-sky" />
          <div className="de-search a" /><div className="de-search b" />
          {L(sphereSetup)}
          <svg className="de-park" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice">
            <path d="M0 300 V170 h40 v-80 h30 v80 h40 v-130 h24 v-20 h12 v20 h24 v130 h40 v-60 h50 v60 h1240 v-50 h40 v-110 h30 v110 h40 v-60 h40 V300 Z" />
            {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={300 + i * 38} cy={236 + ((i * 37) % 26)} r={28 + ((i * 13) % 18)} />)}
            <path d="M0 270 H1600 V300 H0 Z" />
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
          <div className="et-moon">
            <svg className="et-bike" viewBox="0 0 120 70">
              <circle cx="22" cy="52" r="15" className="wheel" /><circle cx="94" cy="52" r="15" className="wheel" />
              <path d="M22 52 L44 30 L80 30 L94 52 M44 30 L56 52 L80 30 M56 52 L22 52 M78 22 L84 22 M80 30 L80 22" className="frame" />
              <path d="M44 30 C42 18 50 10 56 12 C60 14 62 22 60 30 Z" />
              <circle cx="54" cy="6" r="5" />
              <path d="M60 18 L78 24 L80 20 L62 14 Z" />
              <path d="M70 16 C70 8 78 4 84 8 C88 12 86 18 80 20 C76 21 72 20 70 16 Z" />
            </svg>
          </div>
          {L(etSetup)}
          <div className="et-fog" />
          <Pines className="et-pines back" seed={3} count={34} />
          <Pines className="et-pines" seed={1} count={22} />
        </div>
      )
    default:
      return null
  }
}
