import { useEffect, useState } from 'react'
import CanvasLayer from './CanvasLayer'

// Série 4 : thèmes tirés des Blu-ray de la collection.

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const pick = (arr) => arr[(Math.random() * arr.length) | 0]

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

function Typewriter({ lines, className, animate, speed = 60, pause = 2400 }) {
  const [i, setI] = useState(0)
  const [n, setN] = useState(animate ? 0 : lines[0].length)
  useEffect(() => {
    if (!animate) return
    const line = lines[i % lines.length]
    const id = setTimeout(() => {
      if (n < line.length) setN(n + 1)
      else { setI(i + 1); setN(0) }
    }, n < line.length ? speed + rnd(40) : pause)
    return () => clearTimeout(id)
  }, [animate, i, n, lines, speed, pause])
  return (
    <div className={className}>
      {lines[i % lines.length].slice(0, n)}
      <span className="tw-cursor">▌</span>
    </div>
  )
}

// ═════════ Stark : réseau holographique ═════════
function plexusSetup(ctx, w, h) {
  const n = Math.round(Math.min(70, (w * h) / 16000))
  const pts = Array.from({ length: n }, () => ({ x: rnd(w), y: rnd(h), vx: rnd(-0.25, 0.25), vy: rnd(-0.25, 0.25) }))
  const spr = glow('90,210,255')
  const R = Math.min(150, w / 6)
  let scan = 0
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1
      }
      ctx.lineWidth = 0.6
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y)
        if (d < R) {
          ctx.strokeStyle = `rgba(90,210,255,${(1 - d / R) * 0.28})`
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
        }
      }
      for (const p of pts) dot(ctx, spr, p.x, p.y, 4)
      scan = (scan + 2.2) % (h + 200)
      const g = ctx.createLinearGradient(0, scan - 120, 0, scan)
      g.addColorStop(0, 'rgba(90,210,255,0)')
      g.addColorStop(1, 'rgba(90,210,255,0.07)')
      ctx.fillStyle = g
      ctx.fillRect(0, scan - 120, w, 120)
    },
  }
}
const JARVIS = ['J.A.R.V.I.S. · Bonjour, monsieur.', 'Réacteur ARK : 400 % · stable', 'Armure Mark XLIII : prête au déploiement', 'Analyse de la collection terminée', 'Protocole « Fête de famille » activé']

// ═════════ 007 : fumée dorée ═════════
function goldSmokeSetup(ctx, w, h) {
  const spr = glow('212,175,55')
  const ps = Array.from({ length: 90 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(30, 110), vx: rnd(-0.2, 0.2), vy: rnd(-0.35, -0.08), a: rnd(0.02, 0.06) }))
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      for (const p of ps) {
        p.x += p.vx; p.y += p.vy
        if (p.y < -p.r) { p.y = h + p.r; p.x = rnd(w) }
        ctx.globalAlpha = p.a
        dot(ctx, spr, p.x, p.y, p.r)
      }
      ctx.globalAlpha = 1
    },
  }
}

// ═════════ Silent Hill : cendres ═════════
function ashSetup(ctx, w, h) {
  const n = Math.round(Math.min(260, (w * h) / 5000))
  const fl = Array.from({ length: n }, () => ({ x: rnd(w), y: rnd(h), s: rnd(1.2, 4), vy: rnd(0.25, 0.9), ph: rnd(6), rot: rnd(6), vr: rnd(-0.05, 0.05), c: pick([200, 175, 150, 225]) }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.01
      ctx.clearRect(0, 0, w, h)
      for (const f of fl) {
        f.y += f.vy
        f.x += Math.sin(t * 2 + f.ph) * 0.5 + 0.15
        f.rot += f.vr
        if (f.y > h + 5) { f.y = -5; f.x = rnd(w) }
        if (f.x > w + 5) f.x = -5
        ctx.save()
        ctx.translate(f.x, f.y)
        ctx.rotate(f.rot)
        ctx.fillStyle = `rgba(${f.c},${f.c - 6},${f.c - 12},${0.35 + (f.s / 4) * 0.45})`
        ctx.fillRect(-f.s / 2, -f.s / 3, f.s, f.s * 0.66)
        ctx.restore()
      }
    },
  }
}

// ═════════ Pluie fine (Derry) ═════════
function rainSetup(ctx, w, h) {
  const drops = Array.from({ length: Math.round(Math.min(380, (w * h) / 3600)) }, () => ({ x: rnd(w), y: rnd(h), l: rnd(10, 26), v: rnd(9, 16) }))
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(170,190,210,0.28)'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (const d of drops) {
        d.y += d.v; d.x -= d.v * 0.12
        if (d.y > h) { d.y = -d.l; d.x = rnd(w + 60) }
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.12, d.y - d.l)
      }
      ctx.stroke()
    },
  }
}

// ═════════ Kill Bill : pétales + coup de katana ═════════
function katanaSetup(ctx, w, h) {
  const petals = Array.from({ length: Math.round(Math.min(70, w / 14)) }, () => ({ x: rnd(w), y: rnd(h), s: rnd(4, 8), vy: rnd(0.5, 1.2), vx: rnd(0.2, 0.8), ph: rnd(6), rot: rnd(6) }))
  let drops = [], slash = null, t = 0, next = 90
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      for (const p of petals) {
        p.y += p.vy; p.x += p.vx + Math.sin(t * 0.03 + p.ph) * 0.6; p.rot += 0.03
        if (p.y > h + 10) { p.y = -10; p.x = rnd(-50, w) }
        if (p.x > w + 10) p.x = -10
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot)
        ctx.fillStyle = 'rgba(255,190,205,0.75)'
        ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.55 * Math.abs(Math.sin(t * 0.05 + p.ph)) + 1, 0, 0, Math.PI * 2); ctx.fill()
        ctx.restore()
      }
      if (--next <= 0) {
        const y0 = rnd(h * 0.15, h * 0.6), y1 = y0 + rnd(-h * 0.35, h * 0.35)
        slash = { y0, y1, k: 0 }
        next = 220 + rnd(120)
      }
      if (slash) {
        slash.k += 0.12
        const p = Math.min(1, slash.k), a = slash.k < 1 ? 1 : Math.max(0, 2.2 - slash.k)
        const x1 = -40 + (w + 80) * p, y = slash.y0 + (slash.y1 - slash.y0) * p
        ctx.strokeStyle = `rgba(255,255,255,${a})`
        ctx.shadowColor = '#fff'; ctx.shadowBlur = 18
        ctx.lineWidth = 2.5
        ctx.beginPath(); ctx.moveTo(-40, slash.y0); ctx.lineTo(x1, y); ctx.stroke()
        ctx.shadowBlur = 0
        if (slash.k < 1) for (let i = 0; i < 6; i++) drops.push({ x: x1 - rnd(60), y: y + rnd(-6, 6), vx: rnd(-1.5, 3), vy: rnd(-3.5, 0.5), r: rnd(1.5, 4.5), a: 1 })
        if (a <= 0) slash = null
      }
      drops = drops.filter((d) => d.a > 0.02 && d.y < h + 10)
      for (const d of drops) {
        d.vy += 0.18; d.x += d.vx; d.y += d.vy; d.a *= 0.985
        ctx.fillStyle = `rgba(200,10,20,${d.a})`
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill()
      }
    },
  }
}

// ═════════ Braises qui montent (Panem / Erebor) ═════════
const embersSetup = (rgb, count = 1) => (ctx, w, h) => {
  const spr = glow(rgb)
  const n = Math.round(Math.min(160, (w * h) / 9000) * count)
  const es = Array.from({ length: n }, () => ({ x: rnd(w), y: rnd(h), vy: rnd(0.5, 1.8), r: rnd(1.5, 4), ph: rnd(6), life: rnd(1) }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.02
      ctx.clearRect(0, 0, w, h)
      for (const e of es) {
        e.y -= e.vy; e.x += Math.sin(t * 2 + e.ph) * 0.7
        if (e.y < -10) { e.y = h + rnd(40); e.x = rnd(w) }
        const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 3 + e.ph)) * (e.y / h)
        ctx.globalAlpha = a
        dot(ctx, spr, e.x, e.y, e.r * 3)
      }
      ctx.globalAlpha = 1
    },
  }
}
const panemEmbers = embersSetup('255,140,40', 1)

// ═════════ Titanic : étoiles et mer gelée ═════════
function northSeaSetup(ctx, w, h) {
  const horizon = h * 0.68
  const stars = Array.from({ length: Math.round(Math.min(320, (w * h) / 4000)) }, () => ({ x: rnd(w), y: rnd(horizon), r: rnd(0.3, 1.3), ph: rnd(6) }))
  const spr = glow('220,235,255')
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.02
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) {
        ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t + s.ph))
        dot(ctx, spr, s.x, s.y, s.r * 3)
      }
      ctx.globalAlpha = 1
      for (let y = horizon; y < h; y += 4) {
        const k = (y - horizon) / (h - horizon)
        for (let x = (Math.sin(y) * 50) % 40; x < w; x += 40 + k * 60) {
          const a = 0.05 + 0.25 * Math.max(0, Math.sin(t * 2 + x * 0.02 + y * 0.3))
          ctx.fillStyle = `rgba(190,215,255,${a * (1 - k * 0.6)})`
          ctx.fillRect(x, y, 6 + k * 30, 1)
        }
      }
    },
  }
}

// ═════════ Twister : tornade de débris ═════════
function tornadoSetup(ctx, w, h) {
  const n = Math.round(Math.min(900, (w * h) / 1300))
  const ps = Array.from({ length: n }, () => ({ y: rnd(1), a: rnd(Math.PI * 2), v: rnd(0.03, 0.08), r: rnd(0.8, 2.6), dark: Math.random() < 0.12 }))
  const debris = Array.from({ length: 14 }, () => ({ y: rnd(1), a: rnd(6), v: rnd(0.02, 0.05), s: rnd(3, 9), rot: rnd(6) }))
  let t = 0, flash = 0
  return {
    draw(ctx, w, h) {
      t += 0.01
      ctx.clearRect(0, 0, w, h)
      const axis = (y) => w * 0.62 + Math.sin(t * 0.7 + y * 2.2) * w * 0.06 * (1 - y) + Math.sin(t * 0.3) * w * 0.08
      const rad = (y) => (12 + Math.pow(1 - y, 2.1) * Math.min(w, h) * 0.42)
      // corps de l'entonnoir
      for (let k = 0; k <= 1; k += 0.012) {
        const yy = k * h * 0.95 + h * 0.03, r = rad(k)
        ctx.fillStyle = `rgba(22,26,22,${0.05 + (1 - k) * 0.05})`
        ctx.beginPath(); ctx.ellipse(axis(k), yy, r, Math.max(4, r * 0.14), 0, 0, Math.PI * 2); ctx.fill()
      }
      const base = axis(1)
      ctx.globalAlpha = 0.35
      for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(70,60,45,0.3)'; ctx.beginPath(); ctx.ellipse(base + Math.sin(t * 3 + i) * 30, h * 0.97, 60 + i * 25, 18 + i * 4, 0, 0, Math.PI * 2); ctx.fill() }
      ctx.globalAlpha = 1
      for (const p of ps) {
        p.a += p.v * (1.4 - p.y * 0.5)
        p.y -= 0.0012
        if (p.y < 0) p.y = 1
        const yy = p.y * h * 0.95 + h * 0.03
        const r = rad(p.y)
        const x = axis(p.y) + Math.cos(p.a) * r
        const z = Math.sin(p.a)
        const front = z > 0
        ctx.fillStyle = p.dark ? `rgba(40,45,35,${front ? 0.8 : 0.35})` : `rgba(${front ? 205 : 130},${front ? 212 : 140},${front ? 195 : 128},${front ? 0.6 : 0.25})`
        ctx.fillRect(x, yy + z * r * 0.12, p.r, p.r)
      }
      for (const d of debris) {
        d.a += d.v; d.rot += 0.1; d.y -= 0.0015
        if (d.y < 0) d.y = 1
        const r = rad(d.y) * 1.15
        ctx.save()
        ctx.translate(axis(d.y) + Math.cos(d.a) * r, d.y * h * 0.95 + h * 0.03 + Math.sin(d.a) * r * 0.12)
        ctx.rotate(d.rot)
        ctx.fillStyle = 'rgba(30,28,24,0.85)'
        ctx.fillRect(-d.s / 2, -d.s / 5, d.s, d.s / 2.5)
        ctx.restore()
      }
      if (Math.random() < 0.004) flash = 1
      if (flash > 0) {
        ctx.fillStyle = `rgba(220,235,255,${flash * 0.18})`
        ctx.fillRect(0, 0, w, h)
        flash -= 0.08
      }
    },
  }
}

// ═════════ Apocalypse Now : fumée et brume ═════════
function napalmSetup(ctx, w, h) {
  const spr = glow('255,120,30')
  const smoke = glow('60,30,20')
  const fl = Array.from({ length: 60 }, () => ({ x: rnd(w), y: h * rnd(0.7, 0.95), r: rnd(30, 90), ph: rnd(6) }))
  const sm = Array.from({ length: 40 }, () => ({ x: rnd(w), y: rnd(h * 0.3, h), r: rnd(60, 160), v: rnd(0.2, 0.5) }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.03
      ctx.clearRect(0, 0, w, h)
      for (const f of fl) {
        ctx.globalAlpha = 0.08 + 0.08 * Math.sin(t * 2 + f.ph)
        dot(ctx, spr, f.x, f.y, f.r * (1 + 0.15 * Math.sin(t + f.ph)))
      }
      for (const s of sm) {
        s.y -= s.v; s.x += 0.15
        if (s.y < -s.r) { s.y = h + s.r; s.x = rnd(w) }
        ctx.globalAlpha = 0.12
        dot(ctx, smoke, s.x, s.y, s.r)
      }
      ctx.globalAlpha = 1
    },
  }
}
const Huey = ({ className }) => (
  <svg className={className} viewBox="0 0 120 40">
    <ellipse className="huey-rotor" cx="56" cy="6" rx="54" ry="1.6" />
    <rect x="54" y="6" width="3" height="6" />
    <path d="M30 14 q8-4 30-3 q12 1 16 8 q2 6-6 9 h-34 q-8 0-9-6 z M76 18 h36 l4-6 h3 l-1 10 h-40 z M38 30 v4 M64 30 v4 M30 35 h42" strokeWidth="1.5" stroke="currentColor" />
    <path d="M38 13 h18 v8 h-22 z" fill="rgba(255,170,90,.25)" />
  </svg>
)

// ═════════ Rencontres du troisième type : le vaisseau mère ═════════
function mothershipSetup(ctx, w, h) {
  const cols = ['255,90,90', '255,200,80', '120,220,255', '255,255,255', '150,255,150', '255,120,220']
  const lights = []
  for (let ring = 0; ring < 7; ring++) {
    const n = 18 + ring * 8
    for (let i = 0; i < n; i++) lights.push({ ring, a: (i / n) * Math.PI * 2, c: pick(cols), ph: rnd(6) })
  }
  const halo = glow('200,230,255')
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.015
      ctx.clearRect(0, 0, w, h)
      const cx = w * 0.5, cy = h * 0.2 + Math.sin(t * 0.5) * 8, R = Math.min(w * 0.42, 520)
      ctx.globalAlpha = 0.5 + 0.1 * Math.sin(t * 3)
      dot(ctx, halo, cx, cy, R * 1.25)
      ctx.globalAlpha = 1
      for (const l of lights) {
        const r = R * (0.12 + l.ring * 0.13)
        const a = l.a + t * (l.ring % 2 ? 0.15 : -0.1)
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.22 + l.ring * 3
        const b = 0.4 + 0.6 * Math.abs(Math.sin(t * 4 + l.ph))
        ctx.globalAlpha = b
        dot(ctx, glow(l.c), x, y, 3 + l.ring * 0.6)
      }
      ctx.globalAlpha = 1
    },
  }
}

// ═════════ Ready Player One : les Piles, en pixels ═════════
function stacksSetup(ctx, w, h) {
  const P = 4
  const lw = Math.ceil(w / P), lh = Math.ceil(h / P)
  const off = document.createElement('canvas')
  off.width = lw; off.height = lh
  const g = off.getContext('2d')
  const stars = Array.from({ length: 90 }, () => ({ x: (rnd(lw)) | 0, y: (rnd(lh * 0.6)) | 0, ph: rnd(6) }))
  const towers = []
  let x = 0
  while (x < lw * 2) {
    const tw = 10 + ((rnd(10)) | 0), n = 4 + ((rnd(14)) | 0)
    const tr = Array.from({ length: n }, () => ({ c: pick(['#2a1f3d', '#3a2550', '#24304a', '#3b2a2a', '#2e3b2c']), lit: Array.from({ length: 3 }, () => Math.random() < 0.45), off: ((rnd(4)) | 0) - 2 }))
    towers.push({ x, w: tw, tr })
    x += tw + 3 + ((rnd(6)) | 0)
  }
  const span = x
  let t = 0, scroll = 0
  ctx.imageSmoothingEnabled = false
  return {
    draw(ctx, w, h) {
      t += 0.05; scroll = (scroll + 0.15) % span
      g.fillStyle = '#0a0418'; g.fillRect(0, 0, lw, lh)
      for (const s of stars) { g.fillStyle = Math.sin(t + s.ph) > 0.3 ? '#ffffff' : '#5a4c8a'; g.fillRect(s.x, s.y, 1, 1) }
      const base = lh - 2
      for (const tw of towers) {
        let tx = tw.x - scroll
        if (tx < -tw.w - 4) tx += span
        if (tx > lw + 4) continue
        let y = base
        for (const c of tw.tr) {
          g.fillStyle = c.c
          g.fillRect((tx + c.off) | 0, y - 4, tw.w, 4)
          g.fillStyle = '#120a22'; g.fillRect((tx + c.off) | 0, y - 1, tw.w, 1)
          c.lit.forEach((on, i) => { if (on) { g.fillStyle = (i + ((t * 0.2) | 0)) % 7 === 0 ? '#36e0ff' : '#ffb84a'; g.fillRect(((tx + c.off + 2 + i * (tw.w / 3)) | 0), y - 3, 2, 1) } })
          y -= 5
        }
        g.fillStyle = '#4a3a2a'; g.fillRect(tx | 0, y + 1, 1, base - y)
        g.fillRect((tx + tw.w - 1) | 0, y + 1, 1, base - y)
      }
      g.fillStyle = '#1d0f33'; g.fillRect(0, base, lw, 2)
      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(off, 0, 0, lw * P, lh * P)
    },
  }
}

// ═════════ Poudlard : bougies flottantes + Vif d'or ═════════
function hallSetup(ctx, w, h) {
  const stars = Array.from({ length: Math.round(Math.min(220, (w * h) / 6000)) }, () => ({ x: rnd(w), y: rnd(h * 0.7), r: rnd(0.3, 1.2), ph: rnd(6) }))
  const candles = Array.from({ length: Math.round(Math.min(26, w / 45)) }, () => ({ x: rnd(w), y: rnd(h * 0.12, h * 0.75), s: rnd(0.6, 1.2), ph: rnd(6) }))
  candles.sort((a, b) => a.s - b.s)
  const flame = glow('255,190,90'), star = glow('220,225,255'), gold = glow('255,215,90')
  const sn = { x: w * 0.3, y: h * 0.4, tx: rnd(w), ty: rnd(h), trail: [] }
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.03
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) { ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t * 0.5 + s.ph)); dot(ctx, star, s.x, s.y, s.r * 3) }
      for (const c of candles) {
        const y = c.y + Math.sin(t * 0.6 + c.ph) * 8 * c.s
        const cw = 6 * c.s, ch = 34 * c.s
        ctx.globalAlpha = 0.75 * c.s
        ctx.fillStyle = '#efe6cf'
        ctx.fillRect(c.x - cw / 2, y, cw, ch)
        ctx.fillStyle = 'rgba(120,100,70,.35)'
        ctx.fillRect(c.x + cw / 6, y, cw / 3, ch)
        const fl = 1 + 0.15 * Math.sin(t * 9 + c.ph) + rnd(0.08)
        ctx.globalAlpha = 0.9
        dot(ctx, flame, c.x, y - 5 * c.s, 22 * c.s * fl)
        ctx.fillStyle = '#fff4d6'
        ctx.beginPath(); ctx.ellipse(c.x, y - 4 * c.s, 1.6 * c.s, 4 * c.s * fl, 0, 0, Math.PI * 2); ctx.fill()
      }
      // Vif d'or
      if (Math.hypot(sn.tx - sn.x, sn.ty - sn.y) < 30 || Math.random() < 0.01) { sn.tx = rnd(w * 0.05, w * 0.95); sn.ty = rnd(h * 0.1, h * 0.85) }
      sn.x += (sn.tx - sn.x) * 0.035 + Math.sin(t * 7) * 1.5
      sn.y += (sn.ty - sn.y) * 0.035 + Math.cos(t * 9) * 1.5
      sn.trail.push([sn.x, sn.y]); if (sn.trail.length > 18) sn.trail.shift()
      sn.trail.forEach(([x, y], i) => { ctx.globalAlpha = (i / sn.trail.length) * 0.35; dot(ctx, gold, x, y, 5) })
      ctx.globalAlpha = 1
      dot(ctx, gold, sn.x, sn.y, 16)
      const flap = Math.abs(Math.sin(t * 25)) * 9
      ctx.fillStyle = 'rgba(255,250,235,.75)'
      ctx.beginPath(); ctx.ellipse(sn.x - 7, sn.y - 2, 9, 1 + flap * 0.4, -0.4, 0, Math.PI * 2); ctx.fill()
      ctx.beginPath(); ctx.ellipse(sn.x + 7, sn.y - 2, 9, 1 + flap * 0.4, 0.4, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(sn.x, sn.y, 3.2, 0, Math.PI * 2); ctx.fill()
    },
  }
}

// ═════════ Skynet : vision du T-800 ═════════
function targetSetup(ctx, w, h) {
  let tx = w / 2, ty = h / 2, gx = rnd(w), gy = rnd(h), lock = 0, hold = 0
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      if (hold > 0) { hold--; if (!hold) { gx = rnd(w * 0.1, w * 0.9); gy = rnd(h * 0.15, h * 0.85); lock = 0 } }
      else {
        tx += (gx - tx) * 0.06; ty += (gy - ty) * 0.06
        if (Math.hypot(gx - tx, gy - ty) < 2) { hold = 110 }
      }
      lock = hold ? Math.min(1, lock + 0.05) : 0
      const s = 70 - lock * 26
      ctx.strokeStyle = `rgba(255,60,50,${0.55 + lock * 0.4})`
      ctx.lineWidth = 1.5
      const c = s * 0.35
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        ctx.beginPath()
        ctx.moveTo(tx + dx * s, ty + dy * (s - c)); ctx.lineTo(tx + dx * s, ty + dy * s); ctx.lineTo(tx + dx * (s - c), ty + dy * s)
        ctx.stroke()
      }
      ctx.beginPath(); ctx.moveTo(tx - 8, ty); ctx.lineTo(tx + 8, ty); ctx.moveTo(tx, ty - 8); ctx.lineTo(tx, ty + 8); ctx.stroke()
      ctx.fillStyle = 'rgba(255,80,70,0.85)'
      ctx.font = '600 11px ui-monospace, Menlo, monospace'
      ctx.fillText(lock > 0.9 ? 'CIBLE VERROUILLÉE' : 'ANALYSE…', tx + s + 8, ty - s + 10)
      ctx.fillText(`X ${tx.toFixed(0).padStart(4, '0')}  Y ${ty.toFixed(0).padStart(4, '0')}`, tx + s + 8, ty - s + 24)
      if (lock > 0.9) ctx.fillText(`CORRESP. ${(92 + (t % 70) / 10).toFixed(1)} %`, tx + s + 8, ty - s + 38)
      // barres de spectre à gauche
      for (let i = 0; i < 24; i++) {
        const v = Math.abs(Math.sin(t * 0.05 + i * 0.7)) * 40 + rnd(8)
        ctx.fillStyle = 'rgba(255,60,50,0.35)'
        ctx.fillRect(14, h * 0.62 + i * 6, v, 3)
      }
    },
  }
}
const SKYNET = ['ANALYSE EN COURS…', 'IDENTIFICATION : JOHN CONNOR', 'CORRESPONDANCE : NÉGATIVE', 'MISSION : PROTÉGER LA COLLECTION', 'JE REVIENDRAI.', 'ÉVALUATION DES MENACES : FAIBLE']

// ═════════ Erebor : trésor qui scintille ═════════
function treasureSetup(ctx, w, h) {
  const spark = glow('255,225,140'), warm = glow('255,170,60')
  const n = Math.round(Math.min(160, w / 5))
  const gl = Array.from({ length: n }, () => ({ x: rnd(w), y: h - Math.pow(Math.random(), 1.6) * h * 0.32, ph: rnd(6), sp: rnd(0.5, 2) }))
  const coins = []
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.03
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = 0.5
      dot(ctx, warm, w * 0.5, h * 1.05, Math.max(w, h) * 0.55)
      for (const g of gl) {
        const v = Math.pow(Math.max(0, Math.sin(t * g.sp + g.ph)), 8)
        if (v < 0.02) continue
        ctx.globalAlpha = v
        dot(ctx, spark, g.x, g.y, 9)
        ctx.strokeStyle = `rgba(255,240,200,${v * 0.8})`
        ctx.lineWidth = 1
        ctx.beginPath(); ctx.moveTo(g.x - 8 * v, g.y); ctx.lineTo(g.x + 8 * v, g.y); ctx.moveTo(g.x, g.y - 8 * v); ctx.lineTo(g.x, g.y + 8 * v); ctx.stroke()
      }
      ctx.globalAlpha = 1
      if (Math.random() < 0.06) coins.push({ x: rnd(w), y: h * rnd(0.62, 0.8), vx: rnd(-1, 1), vy: rnd(-1, 0), rot: rnd(6), life: 1 })
      for (const c of coins) {
        c.vy += 0.15; c.x += c.vx; c.y += c.vy; c.rot += 0.2; c.life -= 0.012
        ctx.fillStyle = `rgba(255,200,80,${Math.max(0, c.life)})`
        ctx.beginPath(); ctx.ellipse(c.x, c.y, 3.5, 3.5 * Math.abs(Math.cos(c.rot)) + 0.6, 0, 0, Math.PI * 2); ctx.fill()
      }
      while (coins.length && coins[0].life <= 0) coins.shift()
    },
  }
}
const ereborEmbers = embersSetup('255,120,40', 0.5)

export function renderCollectionThemes(theme, animations) {
  switch (theme) {
    case 'stark':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="stark-hex" />
          <CanvasLayer animate={animations} setup={plexusSetup} />
          <div className="stark-hud">
            <i className="r1" /><i className="r2" /><i className="r3" /><i className="r4" />
            <b className="stark-core" />
          </div>
          <Typewriter className="stark-term" lines={JARVIS} animate={animations} />
          <div className="stark-vignette" />
        </div>
      )
    case 'bond':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <CanvasLayer animate={animations} setup={goldSmokeSetup} />
          <div className="gb-dots"><i /><i /><i /><i /></div>
          <div className="gb-barrel"><div className="gb-rifling" /><div className="gb-hole"><span className="gb-man" /></div></div>
          <div className="gb-blood" />
          <div className="bond-mark">007</div>
        </div>
      )
    case 'silenthill':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="sh-rust" />
          <div className="sh-fog a" />
          <div className="sh-fog b" />
          <CanvasLayer animate={animations} setup={ashSetup} />
          <div className="sh-sign">Bienvenue à Silent Hill</div>
          <div className="sh-vignette" />
        </div>
      )
    case 'derry':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="derry-sky" />
          <CanvasLayer animate={animations} setup={rainSetup} />
          <svg className="derry-balloon" viewBox="0 0 60 160">
            <defs><radialGradient id="bl" cx="35%" cy="30%"><stop offset="0" stopColor="#ff8a80" /><stop offset=".35" stopColor="#e0242c" /><stop offset="1" stopColor="#6d0a0e" /></radialGradient></defs>
            <path d="M30 2 C50 2 58 20 56 36 C54 54 40 66 31 70 L33 75 L27 75 L29 70 C20 66 6 54 4 36 C2 20 10 2 30 2 Z" fill="url(#bl)" />
            <path d="M30 75 C24 95 36 112 28 130 C24 140 32 150 30 160" stroke="rgba(230,230,230,.6)" strokeWidth="1" fill="none" />
          </svg>
          <div className="derry-drain"><span className="eye l" /><span className="eye r" /></div>
          <svg className="derry-boat" viewBox="0 0 60 30"><path d="M2 18 L58 18 L48 28 L12 28 Z M30 2 L30 18 L16 18 Z M31 4 L44 18 L31 18 Z" /></svg>
          <div className="derry-gutter" />
          <div className="derry-msg">On flotte tous, ici en bas…</div>
        </div>
      )
    case 'killbill':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="kb-kanji">復讐</div>
          <div className="kb-stripe"><i /></div>
          <CanvasLayer animate={animations} setup={katanaSetup} />
          <div className="kb-list">
            <b>Liste de la mort</b>
            <s>O-Ren Ishii</s><s>Vernita Green</s><span>Budd</span><span>Elle Driver</span><span>Bill</span>
          </div>
        </div>
      )
    case 'panem':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="panem-fire" />
          <CanvasLayer animate={animations} setup={panemEmbers} />
          <svg className="panem-jay" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="92" fill="none" strokeWidth="6" />
            <circle cx="100" cy="100" r="80" fill="none" strokeWidth="1.5" />
            <path className="bird" d="M100 58 c6 0 10 4 11 9 l10 -2 -9 6 c4 10 2 22 -4 30 c18 -6 34 -22 46 -40 c-2 22 -16 42 -36 52 c16 0 30 -6 40 -14 c-8 16 -26 26 -46 26 l-6 22 -6 -8 -8 10 2 -24 c-20 -2 -38 -12 -46 -28 c10 8 24 12 40 12 c-20 -10 -34 -30 -36 -52 c12 18 28 34 46 40 c-6 -8 -8 -20 -4 -30 l-9 -6 10 2 c1 -5 5 -9 11 -9 z" />
            <path d="M30 128 L170 72" strokeWidth="3" className="arrow" />
            <path d="M170 72 l-14 -1 4 9 z" className="arrowhead" />
          </svg>
          <div className="panem-motto">Puisse le sort vous être favorable</div>
        </div>
      )
    case 'titanic':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="ti-sky" />
          <CanvasLayer animate={animations} setup={northSeaSetup} />
          <svg className="ti-berg" viewBox="0 0 400 200" preserveAspectRatio="none">
            <path d="M0 200 L40 140 L70 150 L110 60 L135 85 L160 20 L190 70 L215 55 L250 120 L285 110 L330 170 L400 200 Z" />
            <path className="shine" d="M160 20 L190 70 L175 72 L150 45 Z M110 60 L135 85 L118 95 Z" />
          </svg>
          <div className="ti-ship">
            <svg viewBox="0 0 320 70">
              <path d="M6 48 L314 48 L300 66 L22 66 Z M40 38 L280 38 L280 48 L40 48 Z M70 30 L250 30 L250 38 L70 38 Z" />
              <rect x="96" y="6" width="14" height="24" /><rect x="136" y="6" width="14" height="24" /><rect x="176" y="6" width="14" height="24" /><rect x="216" y="6" width="14" height="24" />
              <path d="M20 48 L28 2 M300 48 L292 2 M28 2 L292 2" stroke="currentColor" strokeWidth=".6" fill="none" />
              <g className="lights">
                {Array.from({ length: 34 }, (_, i) => <rect key={i} x={30 + i * 8} y="53" width="2.4" height="2" />)}
                {Array.from({ length: 28 }, (_, i) => <rect key={'b' + i} x={46 + i * 8} y="42" width="2.4" height="2" />)}
                {Array.from({ length: 20 }, (_, i) => <rect key={'c' + i} x={76 + i * 8.6} y="33" width="2.4" height="2" />)}
              </g>
            </svg>
          </div>
          <div className="ti-coord">RMS Titanic · 14 avril 1912 · 23 h 40 · 41°46′ N 50°14′ O</div>
        </div>
      )
    case 'twister':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="tw-sky" />
          <CanvasLayer animate={animations} setup={tornadoSetup} />
          <svg className="tw-field" viewBox="0 0 1600 120" preserveAspectRatio="none">
            <path d="M0 120 L0 92 L180 88 L188 70 L200 70 L206 86 L420 84 L520 80 L700 86 L1100 82 L1112 64 L1136 64 L1140 80 L1600 84 L1600 120 Z" />
            <path d="M1240 84 v-46 M1232 46 h16 M1310 84 v-40 M1302 52 h16" stroke="currentColor" strokeWidth="2" />
          </svg>
          <div className="tw-radar"><i /></div>
          <div className="tw-alert">⚠ Alerte tornade · EF5 · Oklahoma · Dorothy IV prête</div>
        </div>
      )
    case 'apocalypse':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="ap-sky" />
          <div className="ap-sun" />
          <CanvasLayer animate={animations} setup={napalmSetup} />
          <Huey className="ap-heli a" />
          <Huey className="ap-heli b" />
          <Huey className="ap-heli c" />
          <svg className="ap-jungle" viewBox="0 0 1600 260" preserveAspectRatio="none">
            <path d="M0 260 L0 190 Q60 170 120 185 Q180 160 260 180 Q330 150 420 178 Q520 165 600 185 Q700 150 820 176 Q900 160 1000 180 Q1100 150 1200 178 Q1300 165 1400 182 Q1500 160 1600 176 L1600 260 Z" />
            <g className="palms">
              <path d="M210 190 Q214 120 206 70 M206 70 q-40 -6 -70 20 M206 70 q30 -22 72 -12 M206 70 q-18 -30 -54 -36 M206 70 q24 -36 60 -40 M206 70 q-6 30 -36 56 M206 70 q14 26 44 50" />
              <path d="M1380 190 Q1376 110 1388 50 M1388 50 q-44 -4 -76 24 M1388 50 q34 -22 78 -10 M1388 50 q-16 -34 -56 -40 M1388 50 q22 -36 62 -40 M1388 50 q-4 32 -34 60 M1388 50 q16 26 46 52" />
              <path d="M1480 186 Q1486 140 1478 104 M1478 104 q-30 -4 -50 14 M1478 104 q22 -14 50 -6 M1478 104 q-10 -22 -36 -26 M1478 104 q14 -24 40 -26" />
            </g>
          </svg>
          <div className="ap-quote">« J'aime l'odeur du napalm au petit matin. »</div>
        </div>
      )
    case 'encounters':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="ce-sky" />
          <CanvasLayer animate={animations} setup={mothershipSetup} />
          <div className="ce-beam" />
          <svg className="ce-tower" viewBox="0 0 600 300" preserveAspectRatio="xMidYMax meet">
            <path d="M0 300 L0 270 Q120 250 170 240 L215 120 Q222 96 240 92 L360 92 Q378 96 385 120 L430 240 Q480 250 600 270 L600 300 Z" />
            <g className="ribs">{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${232 + i * 10} 96 L${222 + i * 11.5} 240`} />)}</g>
          </svg>
          <div className="ce-notes">
            <i style={{ '--c': '#ff5a5a', '--d': '0s' }}>Ré</i>
            <i style={{ '--c': '#ffc850', '--d': '.5s' }}>Mi</i>
            <i style={{ '--c': '#78dcff', '--d': '1s' }}>Do</i>
            <i style={{ '--c': '#96ff96', '--d': '1.5s' }}>Do</i>
            <i style={{ '--c': '#ff78dc', '--d': '2s' }}>Sol</i>
          </div>
        </div>
      )
    case 'oasis':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <CanvasLayer animate={animations} setup={stacksSetup} className="pixelated" />
          <div className="oasis-scan" />
          <div className="oasis-title">READY PLAYER ONE</div>
          <div className="oasis-coin">INSERT COIN · HIGH SCORE 999 999</div>
          <div className="oasis-key"><i /></div>
        </div>
      )
    case 'hogwarts':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="hw-ceiling" />
          <CanvasLayer animate={animations} setup={hallSetup} />
          <div className="hw-oath">Je jure solennellement que mes intentions sont mauvaises</div>
          <div className="hw-vignette" />
        </div>
      )
    case 'skynet':
      return (
        <>
          <div className="backdrop-layer" aria-hidden="true">
            <div className="sk-tint" />
            <CanvasLayer animate={animations} setup={targetSetup} />
            <Typewriter className="sk-term" lines={SKYNET} animate={animations} speed={55} pause={1800} />
            <div className="sk-model">T-800 · MODÈLE 101 · CYBERDYNE SYSTEMS</div>
            <div className="sk-eye" />
          </div>
          <div className="sk-lines" aria-hidden="true" />
        </>
      )
    case 'erebor':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="er-cave" />
          <div className="er-eye"><i /></div>
          <CanvasLayer animate={animations} setup={treasureSetup} />
          <CanvasLayer animate={animations} setup={ereborEmbers} />
          <div className="er-runes">ᚦᛖ ᛚᚩᚾᛖᛚᚤ ᛗᚩᚢᚾᛏᚪᛁᚾ · Le Royaume sous la Montagne</div>
        </div>
      )
    default:
      return null
  }
}
