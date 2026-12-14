import { useMemo } from 'react'
import CanvasLayer from './CanvasLayer'

// Décors animés de la série 3 : Hyperespace, Pandora, Inception, Fury Road, Mars,
// Gotham, Shutter Island, Abyss, Ghost Rider, Las Vegas 2049, Le Labyrinthe.

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const pick = (arr) => arr[(Math.random() * arr.length) | 0]

// Halo lumineux pré-rendu (bien plus rapide que shadowBlur)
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
const dot = (ctx, sprite, x, y, r) => ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2)

// Éclair ramifié
function bolt(ctx, x, y, len, angle, width, depth = 0) {
  let cx = x, cy = y
  const steps = 10 + ((Math.random() * 8) | 0)
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  for (let i = 0; i < steps; i++) {
    const a = angle + rnd(-0.7, 0.7)
    cx += Math.cos(a) * (len / steps)
    cy += Math.sin(a) * (len / steps)
    ctx.lineTo(cx, cy)
    if (depth < 2 && Math.random() < 0.16) {
      ctx.stroke()
      bolt(ctx, cx, cy, len * 0.45, angle + rnd(-0.9, 0.9), width * 0.55, depth + 1)
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(cx, cy)
    }
  }
  ctx.stroke()
}

// Écoute les touches à l'écran (le décor lui-même ne reçoit pas les clics)
function onTap(fn) {
  const h = (e) => fn(e.clientX, e.clientY)
  window.addEventListener('pointerdown', h, { passive: true })
  return () => window.removeEventListener('pointerdown', h)
}

// ═════════ Hyperespace : croisière puis saut en vitesse lumière ═════════
function hyperSetup(ctx, w, h) {
  const n = Math.round(Math.min(520, (w * h) / 2300))
  const mk = (far) => ({ x: rnd(-1, 1), y: rnd(-1, 1), z: far ? 1 : rnd(0.05, 1) })
  const stars = Array.from({ length: n }, () => mk(false))
  let f = 0
  return {
    draw(ctx, w, h) {
      f = (f + 1) % 540
      let v = 0.0018
      if (f > 380 && f <= 410) v += ((f - 380) / 30) ** 2 * 0.055
      else if (f > 410 && f <= 470) v = 0.057
      else if (f > 470 && f <= 500) v = 0.057 * (1 - (f - 470) / 30) + 0.0018
      const fast = v > 0.008
      ctx.fillStyle = fast ? 'rgba(1,2,10,0.45)' : '#01020a'
      ctx.fillRect(0, 0, w, h)
      const cx = w / 2, cy = h * 0.45, s = Math.max(w, h) * 0.16
      ctx.lineCap = 'round'
      for (const st of stars) {
        st.z -= v
        if (st.z <= 0.012) { Object.assign(st, mk(true)); continue }
        const x = cx + (st.x / st.z) * s, y = cy + (st.y / st.z) * s
        if (x < -80 || x > w + 80 || y < -80 || y > h + 80) { Object.assign(st, mk(true)); continue }
        const tz = st.z + v * (fast ? 7 : 1)
        const tx = cx + (st.x / tz) * s, ty = cy + (st.y / tz) * s
        const b = 1 - st.z
        ctx.strokeStyle = fast ? `rgba(${190 + b * 65},${215 + b * 40},255,${0.35 + b * 0.65})` : `rgba(235,240,255,${0.25 + b * 0.75})`
        ctx.lineWidth = 0.4 + b * (fast ? 2.4 : 1.8)
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x + 0.01, y); ctx.stroke()
      }
      // éclair blanc au moment du saut, puis halo bleu du tunnel
      if (f > 408 && f < 420) { ctx.fillStyle = `rgba(220,235,255,${(420 - f) / 14})`; ctx.fillRect(0, 0, w, h) }
      if (f > 410 && f < 475) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.6)
        g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.12, 'rgba(120,170,255,0.12)'); g.addColorStop(1, 'rgba(40,80,255,0)')
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
      }
    },
  }
}

// ═════════ Pandora : forêt bioluminescente, réagit au toucher ═════════
function pandoraSetup(ctx, w, h) {
  const cols = ['70,240,255', '120,255,210', '210,90,255', '255,80,200', '90,170,255']
  const plants = Array.from({ length: Math.round(w / 22) }, () => ({
    x: rnd(-20, w + 20), hg: h * rnd(0.07, 0.3), lean: rnd(-0.45, 0.45), ph: rnd(6), c: pick(cols), boost: 0, curl: rnd(-1, 1),
  })).sort((a, b) => b.hg - a.hg)
  const spores = Array.from({ length: Math.round(Math.min(90, w / 9)) }, () => ({
    x: rnd(w), y: rnd(h), vy: rnd(0.15, 0.6), r: rnd(3, 11), ph: rnd(6), c: pick(cols),
  }))
  const sprites = Array.from({ length: 5 }, () => ({ x: rnd(w), y: rnd(h * 0.6), ph: rnd(6), vy: rnd(0.12, 0.3) }))
  const ripples = []
  const off = onTap((x, y) => {
    ripples.push({ x, y, r: 0 })
    for (let i = 0; i < 10; i++) spores.push({ x: x + rnd(-20, 20), y: y + rnd(-20, 20), vy: rnd(0.4, 1.4), r: rnd(3, 9), ph: rnd(6), c: pick(cols), tmp: 160 })
  })
  let t = 0
  return {
    destroy: off,
    draw(ctx, w, h) {
      t += 0.033
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const r of ripples) {
        r.r += 7
        const a = Math.max(0, 1 - r.r / (w * 0.6))
        ctx.strokeStyle = `rgba(90,240,255,${a * 0.5})`; ctx.lineWidth = 2
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke()
        for (const p of plants) if (Math.abs(Math.hypot(p.x - r.x, h - p.hg / 2 - r.y) - r.r) < 14) p.boost = 1
      }
      while (ripples.length && ripples[0].r > w * 0.6) ripples.shift()
      for (const p of plants) {
        const sway = Math.sin(t * 0.9 + p.ph) * 0.09
        const L = 0.28 + 0.2 * Math.sin(t * 1.4 + p.ph) + p.boost * 0.9
        p.boost *= 0.965
        const bx = p.x, by = h + 4
        const tx = p.x + (p.lean + sway) * p.hg, ty = h - p.hg
        const qx = p.x + p.lean * p.hg * 0.15, qy = h - p.hg * 0.55
        ctx.strokeStyle = `rgba(${p.c},${Math.min(1, L * 0.55)})`; ctx.lineWidth = 1.6
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(qx, qy, tx, ty); ctx.stroke()
        const spr = glow(p.c)
        ctx.globalAlpha = Math.min(1, L)
        for (let k = 2; k <= 9; k++) {
          const s = k / 9, i = 1 - s
          const x = i * i * bx + 2 * i * s * qx + s * s * tx
          const y = i * i * by + 2 * i * s * qy + s * s * ty
          dot(ctx, spr, x, y, 2 + k * 0.7 * (1 + p.boost))
        }
        // crosse de fougère
        for (let k = 0; k < 6; k++) {
          const a = k * 0.9 * p.curl + p.ph
          dot(ctx, spr, tx + Math.cos(a) * (8 - k), ty + Math.sin(a) * (8 - k) - 4, 4 + (6 - k) * (1 + p.boost))
        }
        ctx.globalAlpha = 1
      }
      for (let i = spores.length - 1; i >= 0; i--) {
        const s = spores[i]
        s.y -= s.vy; s.x += Math.sin(t + s.ph) * 0.4
        if (s.tmp !== undefined && --s.tmp <= 0) { spores.splice(i, 1); continue }
        if (s.y < -20) { s.y = h + 20; s.x = rnd(w) }
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + s.ph)
        dot(ctx, glow(s.c), s.x, s.y, s.r)
      }
      // graines de l'Arbre des âmes : méduses blanches qui flottent
      const white = glow('235,250,255')
      for (const s of sprites) {
        s.y += s.vy * 0.5; s.x += Math.sin(t * 0.6 + s.ph) * 0.35
        if (s.y > h + 30) { s.y = -30; s.x = rnd(w) }
        const pul = 1 + 0.15 * Math.sin(t * 2.2 + s.ph)
        ctx.globalAlpha = 0.85
        dot(ctx, white, s.x, s.y, 10 * pul)
        ctx.strokeStyle = 'rgba(220,245,255,0.35)'; ctx.lineWidth = 1
        for (let k = 0; k < 7; k++) {
          const a = -Math.PI / 2 + (k - 3) * 0.32 + Math.sin(t + k) * 0.05
          ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(a) * 16 * pul, s.y + Math.sin(a) * 16 * pul); ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
  }
}

// ═════════ Inception : texture de ville vue du ciel ═════════
function cityTexture() {
  const S = 512, c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = '#0b0f14'; g.fillRect(0, 0, S, S)
  const B = 64, street = 9
  for (let bx = 0; bx < S; bx += B) for (let by = 0; by < S; by += B) {
    let y = by + street
    while (y < by + B - 6) {
      const hh = rnd(8, 22)
      let x = bx + street
      while (x < bx + B - 6) {
        const ww = rnd(8, 24)
        const shade = (34 + Math.random() * 40) | 0
        g.fillStyle = `rgb(${shade},${shade + 6},${shade + 14})`
        g.fillRect(x, y, Math.min(ww, bx + B - 4 - x), Math.min(hh, by + B - 4 - y))
        g.fillStyle = 'rgba(255,255,255,0.06)'
        g.fillRect(x, y, Math.min(ww, bx + B - 4 - x), 1.5)
        if (Math.random() < 0.45) { g.fillStyle = `rgba(255,${200 + rnd(40)},140,${rnd(0.3, 0.8)})`; g.fillRect(x + rnd(ww - 3), y + rnd(hh - 3), 2, 2) }
        x += ww + 2
      }
      y += hh + 2
    }
    // phares dans les rues
    for (let k = 0; k < 3; k++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(255,240,200,0.8)' : 'rgba(255,60,40,0.8)'
      g.fillRect(bx + rnd(B), by + 3, 2, 2)
      g.fillRect(bx + 3, by + rnd(B), 2, 2)
    }
  }
  return c.toDataURL('image/png')
}

function InceptionCity() {
  const tex = useMemo(cityTexture, [])
  const style = { backgroundImage: `url(${tex})` }
  return (
    <div className="inc-stage">
      <div className="inc-plane inc-floor" style={style} />
      <div className="inc-plane inc-fold" style={style} />
    </div>
  )
}

const SpinningTop = () => (
  <div className="toupie-wrap">
    <div className="toupie-shadow" />
    <svg className="toupie" viewBox="0 0 100 120">
      <defs>
        <linearGradient id="tp" x1="0" x2="1">
          <stop offset="0" stopColor="#3a3f46" /><stop offset="0.35" stopColor="#cfd5dc" /><stop offset="0.55" stopColor="#8d949c" /><stop offset="1" stopColor="#24282d" />
        </linearGradient>
      </defs>
      <rect x="46" y="2" width="8" height="26" rx="3" fill="url(#tp)" />
      <path d="M50 116 L12 52 Q50 22 88 52 Z" fill="url(#tp)" />
      <g className="toupie-lines" stroke="#1b1e22" strokeWidth="1.2" opacity="0.6">
        <path d="M50 116 L30 46" /><path d="M50 116 L50 36" /><path d="M50 116 L70 46" />
      </g>
      <ellipse cx="50" cy="52" rx="38" ry="7" fill="none" stroke="#e8edf2" strokeOpacity="0.35" />
    </svg>
  </div>
)

// ═════════ Fury Road : tempête de sable et éclairs ═════════
function stormSetup(ctx, w, h) {
  const grains = Array.from({ length: Math.round(Math.min(650, (w * h) / 1600)) }, () => ({
    x: rnd(w), y: rnd(h), v: rnd(3, 14), l: rnd(4, 26), o: rnd(0.08, 0.45), c: pick(['255,170,90', '230,120,50', '255,210,150', '160,80,40']),
  }))
  let flash = 0, next = 60, t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      const gust = 1 + Math.max(0, Math.sin(t / 70)) * 0.9
      ctx.lineCap = 'round'
      for (const g of grains) {
        g.x += g.v * gust
        g.y += Math.sin((g.x + t * 3) / 90) * 0.8 + 0.3
        if (g.x > w + 30) { g.x = -30; g.y = rnd(h) }
        if (g.y > h) g.y = 0
        ctx.strokeStyle = `rgba(${g.c},${g.o})`; ctx.lineWidth = g.l > 18 ? 2 : 1.2
        ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - g.l * gust, g.y); ctx.stroke()
      }
      if (--next <= 0) {
        flash = 1
        next = 90 + rnd(180)
        ctx.globalCompositeOperation = 'lighter'
        ctx.strokeStyle = 'rgba(150,200,255,0.35)'; bolt(ctx, rnd(w * 0.1, w * 0.9), rnd(h * 0.05, h * 0.2), h * rnd(0.35, 0.6), Math.PI / 2, 9)
        ctx.strokeStyle = 'rgba(255,255,255,0.95)'; bolt(ctx, rnd(w * 0.1, w * 0.9), rnd(h * 0.05, h * 0.2), h * rnd(0.35, 0.6), Math.PI / 2, 2.2)
        ctx.globalCompositeOperation = 'source-over'
      }
      if (flash > 0.02) {
        ctx.fillStyle = `rgba(255,220,180,${flash * 0.25})`; ctx.fillRect(0, 0, w, h)
        flash *= 0.8
      }
    },
  }
}

// ═════════ Poussière (Mars, Las Vegas 2049) ═════════
const dustSetup = (rgb, density = 1, speed = 1) => (ctx, w, h) => {
  const ps = Array.from({ length: Math.round(Math.min(320, (w * h) / 4500) * density) }, () => ({
    x: rnd(w), y: rnd(h), r: rnd(0.4, 1.7), v: rnd(0.3, 1.6), o: rnd(0.15, 0.6), ph: rnd(6),
  }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.01
      ctx.clearRect(0, 0, w, h)
      const gust = (1 + Math.max(0, Math.sin(t * 0.7)) * 2.5) * speed
      ctx.fillStyle = `rgb(${rgb})`
      for (const p of ps) {
        p.x += p.v * gust
        p.y += Math.sin(t * 3 + p.ph) * 0.25
        if (p.x > w + 10) { p.x = -10; p.y = rnd(h) }
        ctx.globalAlpha = p.o
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (1 + gust * 0.4), p.r, 0, 0, Math.PI * 2); ctx.fill()
      }
      ctx.globalAlpha = 1
    },
  }
}
const marsDust = dustSetup('235,150,100', 1.1, 1)
const vegasDust = dustSetup('255,190,120', 0.8, 0.6)

const Dunes = () => (
  <svg className="dunes" viewBox="0 0 1600 400" preserveAspectRatio="none">
    <path fill="#5a2412" d="M0 210 C180 150 330 170 470 200 S760 120 920 150 S1250 220 1400 170 S1560 150 1600 160 V400 H0Z" opacity="0.75" />
    <path fill="#3e170b" d="M0 260 C140 230 260 250 420 225 S700 270 860 240 S1150 190 1330 245 S1520 260 1600 240 V400 H0Z" />
    <path fill="#240c05" d="M0 320 C200 290 380 330 560 300 S900 280 1060 320 S1380 300 1600 310 V400 H0Z" />
  </svg>
)

function SolHud() {
  const sol = Math.floor(Date.now() / 88775244) % 687
  return (
    <div className="mars-hud">
      <span>● SOL {sol}</span><span>ACIDALIA PLANITIA</span><span>HAB · O₂ 21 %</span><span className="hide-sm">PRESSION 0,6 kPa · −63 °C</span>
    </div>
  )
}

// ═════════ Gotham : toits gothiques, pluie, éclairs ═════════
function gothamSetup(ctx, w, h) {
  const ground = h
  const sky = []
  let x = -20
  while (x < w + 20) {
    const bw = rnd(30, 90)
    const bh = h * rnd(0.12, 0.42)
    sky.push({ x, w: bw, h: bh, spire: Math.random() < 0.35, gable: Math.random() < 0.3, wins: Array.from({ length: 6 }, () => [rnd(bw - 6), rnd(bh - 10), Math.random() < 0.5]) })
    x += bw - rnd(4)
  }
  const drops = Array.from({ length: Math.round(Math.min(360, (w * h) / 3600)) }, () => ({ x: rnd(w), y: rnd(h), l: rnd(14, 34), v: rnd(14, 24), o: rnd(0.06, 0.25) }))
  let flash = 0, next = 120, t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      if (--next <= 0) { flash = 1; next = 150 + rnd(260) }
      if (flash > 0.02) {
        ctx.fillStyle = `rgba(170,190,230,${flash * 0.22})`; ctx.fillRect(0, 0, w, h)
        flash *= 0.85
      }
      for (const b of sky) {
        const top = ground - b.h
        ctx.fillStyle = flash > 0.3 ? '#111722' : '#05070b'
        ctx.beginPath()
        ctx.moveTo(b.x, ground); ctx.lineTo(b.x, top)
        if (b.gable) ctx.lineTo(b.x + b.w / 2, top - b.w * 0.45)
        else if (b.spire) { ctx.lineTo(b.x + b.w * 0.42, top); ctx.lineTo(b.x + b.w / 2, top - b.h * 0.35); ctx.lineTo(b.x + b.w * 0.58, top) }
        ctx.lineTo(b.x + b.w, top); ctx.lineTo(b.x + b.w, ground); ctx.fill()
        for (const [wx, wy, on] of b.wins) if (on) { ctx.fillStyle = 'rgba(255,200,110,0.55)'; ctx.fillRect(b.x + 3 + wx, top + 6 + wy, 2.5, 4) }
      }
      ctx.strokeStyle = 'rgba(170,190,220,1)'; ctx.lineWidth = 1
      for (const d of drops) {
        d.y += d.v; d.x -= d.v * 0.18
        if (d.y > h) { d.y = -d.l; d.x = rnd(w + 120) }
        ctx.globalAlpha = d.o
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.18, d.y - d.l); ctx.stroke()
      }
      ctx.globalAlpha = 1
    },
  }
}

const BatSignal = () => (
  <>
    <div className="bat-beam" />
    <div className="bat-spot">
      <svg viewBox="0 0 200 100" className="bat-shape">
        <path d="M100 30 L94 18 L91 30 C80 22 62 20 40 26 C52 32 56 40 54 50 C40 46 26 50 16 60 C40 58 58 64 66 78 C74 70 86 68 100 76 C114 68 126 70 134 78 C142 64 160 58 184 60 C174 50 160 46 146 50 C144 40 148 32 160 26 C138 20 120 22 109 30 L106 18 Z" />
      </svg>
    </div>
  </>
)

// ═════════ Shutter Island : mer démontée sous l'orage ═════════
function seaSetup(ctx, w, h) {
  const layers = [
    { y: 0.72, a: 14, l: 260, s: 0.6, c: '#0b1d1f' },
    { y: 0.8, a: 20, l: 190, s: 0.9, c: '#081719' },
    { y: 0.9, a: 26, l: 150, s: 1.3, c: '#041012' },
  ]
  const drops = Array.from({ length: Math.round(Math.min(420, (w * h) / 3000)) }, () => ({ x: rnd(w), y: rnd(h), l: rnd(18, 40), v: rnd(16, 26), o: rnd(0.06, 0.28) }))
  let t = 0, flash = 0, next = 90
  return {
    draw(ctx, w, h) {
      t += 0.03
      ctx.clearRect(0, 0, w, h)
      if (--next <= 0) { flash = 1; next = 120 + rnd(240) }
      if (flash > 0.02) {
        ctx.fillStyle = `rgba(190,230,225,${flash * 0.28})`; ctx.fillRect(0, 0, w, h)
        if (flash > 0.9) { ctx.strokeStyle = 'rgba(230,250,255,0.9)'; bolt(ctx, rnd(w * 0.1, w * 0.6), 0, h * 0.55, Math.PI / 2, 2) }
        flash *= 0.84
      }
      for (const L of layers) {
        const base = h * L.y
        ctx.fillStyle = L.c
        ctx.beginPath(); ctx.moveTo(0, h)
        for (let x = 0; x <= w + 10; x += 10) {
          const y = base + Math.sin(x / L.l + t * L.s) * L.a + Math.sin(x / (L.l * 0.43) - t * L.s * 1.7) * L.a * 0.45
          ctx.lineTo(x, y)
        }
        ctx.lineTo(w, h); ctx.fill()
        // écume sur les crêtes
        ctx.fillStyle = 'rgba(200,235,230,0.18)'
        for (let x = 0; x <= w; x += 7) {
          const ph = x / L.l + t * L.s
          if (Math.sin(ph) < -0.82) {
            const y = base + Math.sin(ph) * L.a + Math.sin(x / (L.l * 0.43) - t * L.s * 1.7) * L.a * 0.45
            ctx.fillRect(x, y - 1, 6, 2)
          }
        }
      }
      ctx.strokeStyle = 'rgb(190,220,215)'; ctx.lineWidth = 1
      for (const d of drops) {
        d.y += d.v; d.x -= d.v * 0.32
        if (d.y > h) { d.y = -d.l; d.x = rnd(w + 250) }
        ctx.globalAlpha = d.o
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.32, d.y - d.l); ctx.stroke()
      }
      ctx.globalAlpha = 1
    },
  }
}

const Lighthouse = () => (
  <div className="lighthouse">
    <div className="lh-beam" />
    <div className="lh-lamp" />
    <svg viewBox="0 0 160 300" className="lh-svg">
      <path d="M62 60 L98 60 L108 250 L52 250 Z" fill="#0b1314" />
      <path d="M62 60 L98 60 L100 92 L60 92 Z M57 150 L103 150 L105 180 L55 180 Z" fill="#162224" />
      <rect x="64" y="34" width="32" height="26" fill="#0e1a1c" />
      <path d="M60 34 L80 14 L100 34 Z" fill="#0b1314" />
      <rect x="58" y="58" width="44" height="4" fill="#0b1314" />
      <path d="M0 300 L0 262 C20 250 40 246 60 248 L100 246 C120 240 140 250 160 262 L160 300 Z" fill="#050b0c" />
    </svg>
  </div>
)

// ═════════ Abyss : profondeurs, méduses lumineuses, bulles ═════════
function abyssSetup(ctx, w, h) {
  const snow = Array.from({ length: Math.round(Math.min(200, (w * h) / 6000)) }, () => ({ x: rnd(w), y: rnd(h), r: rnd(0.5, 1.8), v: rnd(0.1, 0.45), o: rnd(0.15, 0.5), ph: rnd(6) }))
  const bubbles = []
  const jellies = Array.from({ length: w < 640 ? 4 : 7 }, () => ({
    x: rnd(w), y: rnd(h * 0.3, h * 1.1), s: rnd(14, 34), ph: rnd(6), c: pick(['80,240,255', '170,120,255', '120,255,220', '255,120,230']), v: rnd(0.2, 0.5),
  }))
  const burst = (x, y, n) => { for (let i = 0; i < n; i++) bubbles.push({ x: x + rnd(-12, 12), y: y + rnd(-8, 8), r: rnd(1.5, 6), v: rnd(0.8, 2.2), ph: rnd(6) }) }
  const off = onTap((x, y) => burst(x, y, 14))
  let t = 0
  return {
    destroy: off,
    draw(ctx, w, h) {
      t += 0.033
      ctx.clearRect(0, 0, w, h)
      if (Math.random() < 0.05) burst(rnd(w), h + 10, 1 + ((Math.random() * 4) | 0))
      ctx.fillStyle = '#cfefff'
      for (const p of snow) {
        p.y += p.v; p.x += Math.sin(t + p.ph) * 0.2
        if (p.y > h) { p.y = -4; p.x = rnd(w) }
        ctx.globalAlpha = p.o; ctx.fillRect(p.x, p.y, p.r, p.r)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'lighter'
      for (const j of jellies) {
        const pulse = Math.sin(t * 1.6 + j.ph)
        j.y -= j.v * (pulse > 0 ? 1.8 : 0.3)
        j.x += Math.sin(t * 0.3 + j.ph) * 0.3
        if (j.y < -j.s * 4) { j.y = h + j.s * 2; j.x = rnd(w) }
        const bw = j.s * (1 + pulse * 0.12), bh = j.s * (0.75 - pulse * 0.1)
        const spr = glow(j.c)
        ctx.globalAlpha = 0.55 + 0.25 * pulse
        dot(ctx, spr, j.x, j.y, j.s * 2.4)
        ctx.fillStyle = `rgba(${j.c},0.22)`
        ctx.beginPath(); ctx.ellipse(j.x, j.y, bw, bh, 0, Math.PI, 0); ctx.fill()
        ctx.strokeStyle = `rgba(${j.c},0.7)`; ctx.lineWidth = 1.2
        ctx.beginPath(); ctx.ellipse(j.x, j.y, bw, bh, 0, Math.PI, 0); ctx.stroke()
        ctx.lineWidth = 1
        for (let k = 0; k < 6; k++) {
          const sx = j.x - bw * 0.8 + (k / 5) * bw * 1.6
          ctx.strokeStyle = `rgba(${j.c},0.35)`
          ctx.beginPath(); ctx.moveTo(sx, j.y)
          for (let s = 1; s <= 6; s++) ctx.lineTo(sx + Math.sin(t * 2 + k + s * 0.8 + j.ph) * 4, j.y + s * j.s * 0.45)
          ctx.stroke()
        }
        for (let k = 0; k < 5; k++) dot(ctx, spr, j.x - bw * 0.7 + (k / 4) * bw * 1.4, j.y - 1, 2.5)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]
        b.y -= b.v; b.x += Math.sin(t * 3 + b.ph) * 0.5
        if (b.y < -10) { bubbles.splice(i, 1); continue }
        ctx.strokeStyle = 'rgba(190,240,255,0.55)'; ctx.lineWidth = 1
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke()
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(b.x - b.r * 0.4, b.y - b.r * 0.5, 1.4, 1.4)
      }
    },
  }
}

// ═════════ Ghost Rider : brasier et braises ═════════
function fireSetup(ctx, w, h) {
  const parts = []
  const embers = Array.from({ length: Math.round(Math.min(90, w / 8)) }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.6, 2.2), ph: rnd(6), r: rnd(1, 2.6) }))
  const cols = ['255,240,190', '255,190,60', '255,120,20', '230,60,10', '150,20,5']
  const sprites = cols.map(glow)
  const spawnPer = Math.round(Math.min(46, w / 18))
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.05
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < spawnPer; i++) {
        const x = rnd(-20, w + 20)
        // flammes plus hautes par endroits, qui ondulent
        const tall = 0.6 + 0.4 * Math.sin(x / 120 + t) * Math.sin(x / 47 - t * 1.3)
        parts.push({ x, y: h + 10, vx: rnd(-0.4, 0.4), vy: -rnd(2.2, 5.5) * (0.7 + tall * 0.6), life: 1, decay: rnd(0.014, 0.03), r: rnd(18, 40) })
      }
      ctx.globalCompositeOperation = 'lighter'
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]
        p.x += p.vx + Math.sin(t * 2 + p.y / 30) * 0.6
        p.y += p.vy
        p.life -= p.decay
        if (p.life <= 0) { parts.splice(i, 1); continue }
        const idx = Math.min(4, Math.floor((1 - p.life) * 5))
        ctx.globalAlpha = p.life * 0.2
        dot(ctx, sprites[idx], p.x, p.y, p.r * (0.4 + p.life * 0.8))
      }
      for (const e of embers) {
        e.y -= e.v; e.x += Math.sin(t + e.ph) * 0.9
        if (e.y < -10) { e.y = h + 10; e.x = rnd(w) }
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4 + e.ph)
        dot(ctx, sprites[1], e.x, e.y, e.r * 3)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
  }
}

// ═════════ Las Vegas 2049 : ruines dans la brume orange + abeilles ═════════
function vegasSetup(ctx, w, h) {
  const layers = [0.55, 0.68, 0.82].map((base, li) => {
    const blocks = []
    let x = -40
    while (x < w + 40) {
      const bw = rnd(40, 140) * (1 + li * 0.3)
      blocks.push({ x, w: bw, h: h * rnd(0.08, 0.3) * (1 - li * 0.15), notch: Math.random() < 0.4 })
      x += bw + rnd(10, 80)
    }
    return { base: h * base + h * 0.25, blocks, c: ['rgba(120,45,10,0.35)', 'rgba(80,28,6,0.6)', 'rgba(40,12,3,0.9)'][li] }
  })
  const bees = Array.from({ length: 9 }, () => ({ x: rnd(w * 0.55, w * 0.95), y: rnd(h * 0.45, h * 0.8), ph: rnd(6), vx: 0, vy: 0 }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.033
      ctx.clearRect(0, 0, w, h)
      for (const L of layers) {
        ctx.fillStyle = L.c
        for (const b of L.blocks) {
          const top = L.base - b.h - h * 0.25
          ctx.fillRect(b.x, top, b.w, h)
          if (b.notch) { ctx.clearRect(b.x + b.w * 0.3, top - 1, b.w * 0.2, b.h * 0.25) }
        }
      }
      // abeilles : petits points qui butinent en zigzag
      for (const b of bees) {
        b.vx += rnd(-0.5, 0.5); b.vy += rnd(-0.5, 0.5)
        b.vx *= 0.9; b.vy *= 0.9
        b.x += b.vx + Math.cos(t + b.ph) * 0.6; b.y += b.vy + Math.sin(t * 1.3 + b.ph) * 0.5
        ctx.fillStyle = '#1a0a02'
        ctx.beginPath(); ctx.ellipse(b.x, b.y, 2.6, 1.6, 0, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = 'rgba(255,240,210,0.5)'
        const fl = Math.sin(t * 40 + b.ph) * 1.5
        ctx.beginPath(); ctx.ellipse(b.x - 0.5, b.y - 2, 1.6, 1 + fl * 0.3, 0.4, 0, Math.PI * 2); ctx.fill()
      }
    },
  }
}

// ═════════ Le Labyrinthe : un coureur trouve la sortie, puis les murs bougent ═════════
function mazeSetup(ctx, w, h) {
  const cs = w < 640 ? 26 : 34
  const C = Math.ceil(w / cs) + 1, R = Math.ceil(h / cs) + 1
  const idx = (x, y) => y * C + x
  const gen = () => {
    // walls[i] : bit 1 = droite, bit 2 = bas
    const walls = new Uint8Array(C * R).fill(3)
    const seen = new Uint8Array(C * R)
    const stack = [[(C / 2) | 0, (R / 2) | 0]]
    seen[idx(...stack[0])] = 1
    while (stack.length) {
      const [x, y] = stack[stack.length - 1]
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy, dx, dy]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < C && ny < R && !seen[idx(nx, ny)])
      if (!nb.length) { stack.pop(); continue }
      const [nx, ny, dx, dy] = pick(nb)
      if (dx === 1) walls[idx(x, y)] &= ~1
      if (dx === -1) walls[idx(nx, ny)] &= ~1
      if (dy === 1) walls[idx(x, y)] &= ~2
      if (dy === -1) walls[idx(nx, ny)] &= ~2
      seen[idx(nx, ny)] = 1
      stack.push([nx, ny])
    }
    // quelques murs en moins pour un labyrinthe plus aéré
    for (let i = 0; i < C * R * 0.05; i++) walls[(Math.random() * C * R) | 0] &= ~(Math.random() < 0.5 ? 1 : 2)
    return walls
  }
  const render = (walls) => {
    const c = document.createElement('canvas')
    c.width = C * cs; c.height = R * cs
    const g = c.getContext('2d')
    g.lineCap = 'square'
    const pass = (dx, dy, color, lw) => {
      g.strokeStyle = color; g.lineWidth = lw
      g.beginPath()
      for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
        const v = walls[idx(x, y)], px = x * cs + dx, py = y * cs + dy
        if (v & 1) { g.moveTo(px + cs, py); g.lineTo(px + cs, py + cs) }
        if (v & 2) { g.moveTo(px, py + cs); g.lineTo(px + cs, py + cs) }
      }
      g.stroke()
    }
    pass(4, 5, 'rgba(0,0,0,0.55)', cs * 0.3)
    pass(0, 0, '#545a50', cs * 0.28)
    pass(-1, -1.5, '#7b8273', cs * 0.12)
    // lierre
    g.fillStyle = 'rgba(90,150,60,0.55)'
    for (let i = 0; i < C * R * 0.6; i++) {
      const x = (Math.random() * C) | 0, y = (Math.random() * R) | 0
      if (walls[idx(x, y)] & 1) g.fillRect(x * cs + cs - 3 + rnd(-2, 2), y * cs + rnd(cs), rnd(2, 5), rnd(3, 7))
    }
    return c
  }
  const solve = (walls, from, to) => {
    const prev = new Int32Array(C * R).fill(-1)
    const q = [from]; prev[from] = from
    while (q.length) {
      const i = q.shift()
      if (i === to) break
      const x = i % C, y = (i / C) | 0
      const tryGo = (j, open) => { if (open && prev[j] === -1) { prev[j] = i; q.push(j) } }
      if (x < C - 1) tryGo(i + 1, !(walls[i] & 1))
      if (x > 0) tryGo(i - 1, !(walls[i - 1] & 1))
      if (y < R - 1) tryGo(i + C, !(walls[i] & 2))
      if (y > 0) tryGo(i - C, !(walls[i - C] & 2))
    }
    const path = []
    for (let i = to; i !== from && i !== -1; i = prev[i]) path.push(i)
    path.push(from)
    return path.reverse()
  }
  let walls = gen(), img = render(walls), oldImg = null, fade = 0
  const cx = (C / 2) | 0, cy = (R / 2) | 0
  const newRun = () => {
    const corner = pick([[0, 0], [C - 1, 0], [0, R - 1], [C - 1, R - 1]])
    return { path: solve(walls, idx(cx, cy), idx(...corner)), k: 0 }
  }
  let run = newRun(), wait = 0
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      // le Bloc : clairière centrale
      const gx = cx * cs + cs / 2, gy = cy * cs + cs / 2
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, cs * 4)
      g.addColorStop(0, 'rgba(110,170,70,0.22)'); g.addColorStop(1, 'rgba(110,170,70,0)')
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
      if (oldImg && fade > 0) {
        ctx.globalAlpha = fade; ctx.drawImage(oldImg, rnd(-2, 2), rnd(-2, 2), oldImg.width, oldImg.height)
        ctx.globalAlpha = 1 - fade; ctx.drawImage(img, 0, 0, img.width, img.height)
        ctx.globalAlpha = 1
        fade -= 0.02
      } else ctx.drawImage(img, 0, 0, img.width, img.height)
      // coureur + traînée
      const { path } = run
      const k = Math.min(run.k, path.length - 1)
      ctx.globalCompositeOperation = 'lighter'
      const tr = glow('150,255,110')
      for (let i = Math.max(0, Math.floor(k) - 40); i <= k; i++) {
        const c = path[i], x = (c % C) * cs + cs / 2, y = ((c / C) | 0) * cs + cs / 2
        ctx.globalAlpha = 0.08 + (0.5 * (i - k + 40)) / 40
        dot(ctx, tr, x, y, cs * 0.35)
      }
      const c = path[Math.floor(k)], x = (c % C) * cs + cs / 2, y = ((c / C) | 0) * cs + cs / 2
      ctx.globalAlpha = 1
      dot(ctx, tr, x, y, cs * 0.9)
      dot(ctx, glow('255,255,255'), x, y, cs * 0.25)
      ctx.globalCompositeOperation = 'source-over'
      if (run.k < path.length - 1) run.k += 0.35
      else if (++wait > 45) {
        // les murs se déplacent
        wait = 0; oldImg = img; fade = 1
        walls = gen(); img = render(walls); run = newRun()
      }
    },
  }
}

// ═════════════════════════ Rendu ═════════════════════════
export function renderMoreBackdrops(theme, animations) {
  switch (theme) {
    case 'hyperspace':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <CanvasLayer animate={animations} setup={hyperSetup} />
          <div className="crawl-intro">Il y a bien longtemps, sur une étagère lointaine, très lointaine…</div>
          <div className="crawl">
            <div className="crawl-text">
              <p className="crawl-ep">Épisode ∞</p>
              <p className="crawl-title">La Collection contre-attaque</p>
              <p>C'est une période de grand désordre. Des boîtiers rebelles, cachés derrière des coffrets géants, ont remporté leur première victoire contre l'abominable Étagère Trop Petite.</p>
              <p>Pendant la bataille, des collectionneurs ont réussi à dérober les plans secrets de l'arme absolue : un steelbook en édition limitée, assez rare pour faire pâlir une galaxie entière.</p>
              <p>Poursuivi par les sinistres agents du Prix Barré, le collectionneur file vers son salon, gardien des précieux disques qui sauveront ses soirées cinéma…</p>
            </div>
          </div>
        </div>
      )
    case 'pandora':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="pandora-mist" />
          <div className="pandora-moon" />
          <CanvasLayer animate={animations} setup={pandoraSetup} />
        </div>
      )
    case 'inception':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <InceptionCity />
          <div className="inc-haze" />
          <SpinningTop />
        </div>
      )
    case 'fury':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="fury-sun" />
          <div className="fury-clouds" />
          <div className="fury-clouds b" />
          <CanvasLayer animate={animations} setup={stormSetup} />
          <div className="fury-ground" />
        </div>
      )
    case 'mars':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="mars-sun" />
          <div className="phobos" />
          <Dunes />
          <CanvasLayer animate={animations} setup={marsDust} />
          <SolHud />
        </div>
      )
    case 'gotham':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="gotham-clouds" />
          <BatSignal />
          <CanvasLayer animate={animations} setup={gothamSetup} />
        </div>
      )
    case 'shutter':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="shutter-sky" />
          <Lighthouse />
          <CanvasLayer animate={animations} setup={seaSetup} />
          <div className="shutter-vignette" />
        </div>
      )
    case 'abyss':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="abyss-rays"><i /><i /><i /><i /><i /></div>
          <div className="abyss-caustics" />
          <CanvasLayer animate={animations} setup={abyssSetup} />
        </div>
      )
    case 'ghostrider':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="gr-glow" />
          <CanvasLayer animate={animations} setup={fireSetup} />
          <div className="gr-char" />
        </div>
      )
    case 'vegas':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="vegas-sun" />
          <CanvasLayer animate={animations} setup={vegasSetup} />
          <div className="vegas-fog" />
          <div className="vegas-fog b" />
          <CanvasLayer animate={animations} setup={vegasDust} />
        </div>
      )
    case 'maze':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="maze-tilt">
            <CanvasLayer animate={animations} setup={mazeSetup} />
          </div>
          <div className="maze-vignette" />
          <div className="maze-label">WCKD · Secteur 7 · Fermeture des portes au crépuscule</div>
        </div>
      )
    default:
      return null
  }
}
