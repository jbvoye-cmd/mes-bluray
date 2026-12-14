import { useEffect, useMemo, useState } from 'react'
import CanvasLayer from './CanvasLayer'

// Décors « remasterisés » : Cinéma, Matrix, Synthwave, Nostromo, Avant-poste 31,
// Streaming, Blade Runner — et L'Odyssée (Christopher Nolan, 2026).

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

/** Texte tapé lettre par lettre, en boucle sur plusieurs messages. */
function Typewriter({ lines, className, animate, speed = 70, pause = 2600 }) {
  const [i, setI] = useState(0)
  const [n, setN] = useState(animate ? 0 : lines[0].length)
  useEffect(() => {
    if (!animate) return
    const line = lines[i % lines.length]
    const id = setTimeout(() => {
      if (n < line.length) setN(n + 1)
      else { setI(i + 1); setN(0) }
    }, n < line.length ? speed + rnd(60) : pause)
    return () => clearTimeout(id)
  }, [animate, i, n, lines, speed, pause])
  return (
    <div className={className}>
      {lines[i % lines.length].slice(0, n)}
      <span className="mu-cursor">▌</span>
    </div>
  )
}

// ═════════ Cinéma : poussière dans le faisceau du projecteur ═════════
function projectorSetup(ctx, w, h) {
  const motes = Array.from({ length: Math.round(Math.min(220, (w * h) / 5000)) }, () => ({
    x: rnd(w), y: rnd(h), vx: rnd(-0.15, 0.15), vy: rnd(-0.12, 0.12), r: rnd(0.5, 1.8), ph: rnd(6),
  }))
  const spr = glow('255,236,200')
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.02
      ctx.clearRect(0, 0, w, h)
      const cx = w / 2
      for (const m of motes) {
        m.x += m.vx + Math.sin(t + m.ph) * 0.08
        m.y += m.vy + Math.cos(t * 0.7 + m.ph) * 0.06
        if (m.x < -5) m.x = w + 5; if (m.x > w + 5) m.x = -5
        if (m.y < -5) m.y = h + 5; if (m.y > h + 5) m.y = -5
        // visible seulement dans le cône de lumière
        const half = 30 + (m.y / h) * w * 0.38
        const d = Math.abs(m.x - cx) / half
        if (d > 1) continue
        ctx.globalAlpha = (1 - d) * (0.45 + 0.35 * Math.sin(t * 3 + m.ph))
        dot(ctx, spr, m.x, m.y, m.r * 3)
      }
      ctx.globalAlpha = 1
    },
  }
}

// ═════════ Matrix : colonnes avec tête blanche, deux profondeurs ═════════
const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789Z:・."=*+-<>¦日'
const glyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0]
function matrixSetup(ctx, w, h) {
  const layers = [
    { size: w < 640 ? 10 : 12, alpha: 0.32, speed: 0.55, density: 0.9 },
    { size: w < 640 ? 16 : 20, alpha: 0.85, speed: 1, density: 0.45 },
  ].map((L) => {
    const cols = []
    const n = Math.ceil(w / L.size)
    for (let i = 0; i < n; i++) if (Math.random() < L.density) cols.push({
      x: i * L.size, y: rnd(-h, h), v: rnd(0.25, 0.7) * L.speed * L.size * 0.5, len: (10 + rnd(24)) | 0, chars: Array.from({ length: 64 }, glyph),
    })
    return { ...L, cols }
  })
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      for (const L of layers) {
        ctx.font = `${L.size}px ui-monospace, Menlo, monospace`
        for (const c of L.cols) {
          c.y += c.v
          if (c.y - c.len * L.size > h) { c.y = rnd(-h * 0.4, 0); c.len = (10 + rnd(24)) | 0 }
          if (Math.random() < 0.08) c.chars[(Math.random() * 64) | 0] = glyph()
          const headRow = Math.floor(c.y / L.size)
          for (let k = 0; k < c.len; k++) {
            const row = headRow - k
            const y = row * L.size
            if (y < -L.size || y > h + L.size) continue
            const ch = c.chars[((row % 64) + 64) % 64]
            if (k === 0) { ctx.fillStyle = `rgba(230,255,236,${L.alpha})` }
            else ctx.fillStyle = `rgba(${k < 3 ? '140,255,170' : '40,220,100'},${L.alpha * (1 - k / c.len) * 0.9})`
            ctx.fillText(ch, c.x, y)
          }
        }
      }
    },
  }
}

// ═════════ Avant-poste 31 : blizzard en rafales ═════════
function snowSetup(ctx, w, h) {
  const n = Math.round(Math.min(320, (w * h) / 4000))
  const flakes = Array.from({ length: n }, () => ({
    x: rnd(w), y: rnd(h), r: rnd(0.6, 2.8), s: rnd(0.6, 2.4), o: rnd(0.25, 0.85),
  }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.01
      ctx.clearRect(0, 0, w, h)
      const gust = Math.sin(t * 3.7) > 0.85 ? 6 : 0
      const wind = 2.4 + Math.sin(t) * 1.8 + gust
      ctx.fillStyle = '#eef9ff'
      for (const f of flakes) {
        f.x += wind * f.s * 0.8
        f.y += f.s * 1.1 + Math.sin(t * 4 + f.r) * 0.4
        if (f.x > w + 10) f.x = -10
        if (f.y > h + 10) { f.y = -10; f.x = rnd(w) }
        ctx.globalAlpha = f.o
        ctx.beginPath()
        ctx.ellipse(f.x, f.y, f.r * (1 + wind * 0.18), f.r, 0.3, 0, Math.PI * 2)
        ctx.fill()
      }
      // voile de neige pendant les rafales
      if (gust) { ctx.globalAlpha = 0.06; ctx.fillRect(0, 0, w, h) }
      ctx.globalAlpha = 1
    },
  }
}

const Icicles = () => {
  const d = useMemo(() => {
    let p = 'M0 0 '
    let x = 0
    while (x < 1600) {
      const wdt = rnd(14, 40), len = rnd(10, Math.random() < 0.2 ? 90 : 40)
      p += `L${x.toFixed(0)} 4 L${(x + wdt / 2).toFixed(0)} ${len.toFixed(0)} L${(x + wdt).toFixed(0)} 4 `
      x += wdt
    }
    return p + 'L1600 0 Z'
  }, [])
  return (
    <svg className="icicles" viewBox="0 0 1600 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8f7ff" stopOpacity="0.55" /><stop offset="1" stopColor="#9bd8ff" stopOpacity="0.05" /></linearGradient>
      </defs>
      <path d={d} fill="url(#ice)" />
    </svg>
  )
}

// ═════════ Blade Runner : ville, pyramide, torchères, spinners ═════════
function brCitySetup(ctx, w, h) {
  const ground = h * 0.92
  const towers = []
  let x = -20
  while (x < w + 20) {
    const bw = rnd(18, 60), bh = h * rnd(0.1, 0.45)
    towers.push({ x, w: bw, h: bh, wins: Array.from({ length: (bw * bh) / 260 | 0 }, () => [rnd(bw - 3), rnd(bh - 4), Math.random() < 0.6 ? '255,170,90' : '120,220,255']) })
    x += bw + rnd(2, 14)
  }
  const pyr = { cx: w * 0.5, base: ground, hw: Math.min(w * 0.32, 340), hh: h * 0.42 }
  const flares = Array.from({ length: 5 }, (_, i) => ({ x: w * (0.08 + i * 0.21) + rnd(-30, 30), y: ground - h * rnd(0.08, 0.2), life: 0, next: rnd(40, 200) }))
  const spinners = Array.from({ length: 4 }, () => ({ x: rnd(w), y: rnd(h * 0.15, h * 0.5), v: (Math.random() < 0.5 ? -1 : 1) * rnd(0.8, 2.2) }))
  const fire = ['255,240,190', '255,170,60', '255,90,20'].map(glow)
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // pyramide (façon siège d'une mégacorporation)
      ctx.fillStyle = '#1a1220'
      ctx.beginPath(); ctx.moveTo(pyr.cx - pyr.hw, pyr.base); ctx.lineTo(pyr.cx, pyr.base - pyr.hh); ctx.lineTo(pyr.cx + pyr.hw, pyr.base); ctx.fill()
      ctx.fillStyle = '#251a2c'
      ctx.beginPath(); ctx.moveTo(pyr.cx, pyr.base - pyr.hh); ctx.lineTo(pyr.cx + pyr.hw, pyr.base); ctx.lineTo(pyr.cx, pyr.base); ctx.fill()
      ctx.strokeStyle = 'rgba(255,150,80,0.35)'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(pyr.cx - pyr.hw, pyr.base); ctx.lineTo(pyr.cx, pyr.base - pyr.hh); ctx.lineTo(pyr.cx + pyr.hw, pyr.base); ctx.stroke()
      ctx.fillStyle = 'rgba(255,190,120,0.5)'
      for (let k = 1; k < 18; k++) {
        const yy = pyr.base - (pyr.hh * k) / 18, half = pyr.hw * (1 - k / 18)
        for (let s = -half + 4; s < half - 4; s += 9) if (((s * 7 + k * 13 + (t >> 5)) | 0) % 5 === 0) ctx.fillRect(pyr.cx + s, yy, 2, 1.5)
      }
      for (const b of towers) {
        ctx.fillStyle = '#06040a'
        ctx.fillRect(b.x, ground - b.h, b.w, b.h + h)
        for (const [wx, wy, c] of b.wins) { ctx.fillStyle = `rgba(${c},0.45)`; ctx.fillRect(b.x + wx, ground - b.h + wy, 1.5, 2) }
      }
      // torchères de raffinerie
      ctx.globalCompositeOperation = 'lighter'
      for (const f of flares) {
        if (f.life <= 0 && --f.next <= 0) { f.life = 1; f.next = rnd(120, 360) }
        if (f.life > 0) {
          const hgt = 70 * Math.sin(f.life * Math.PI)
          for (let k = 0; k < 10; k++) {
            ctx.globalAlpha = f.life * 0.5
            dot(ctx, fire[Math.min(2, (k / 4) | 0)], f.x + rnd(-4, 4), f.y - (k / 10) * hgt, 18 - k)
          }
          dot(ctx, fire[2], f.x, f.y - hgt * 0.4, 80 * f.life)
          f.life -= 0.012
        }
      }
      // spinners
      for (const s of spinners) {
        s.x += s.v; s.y += Math.sin(t / 40 + s.x / 100) * 0.2
        if (s.x < -40) s.x = w + 40; if (s.x > w + 40) s.x = -40
        ctx.globalAlpha = 0.25
        dot(ctx, glow('120,220,255'), s.x - s.v * 8, s.y, 14)
        ctx.globalAlpha = (t >> 3) % 2 ? 1 : 0.4
        dot(ctx, glow('255,60,40'), s.x, s.y, 5)
        ctx.globalAlpha = 1
        dot(ctx, glow('255,255,255'), s.x + s.v * 2, s.y, 3)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
  }
}

function rainSetup(ctx, w, h) {
  const drops = Array.from({ length: Math.round(Math.min(340, (w * h) / 3800)) }, () => ({
    x: rnd(w), y: rnd(h), l: rnd(10, 36), v: rnd(10, 24), o: rnd(0.08, 0.36), c: Math.random() < 0.25 ? '255,150,80' : '120,220,255',
  }))
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      ctx.lineWidth = 1
      for (const d of drops) {
        d.y += d.v; d.x -= d.v * 0.12
        if (d.y > h) { d.y = -d.l; d.x = rnd(w + 100) }
        ctx.strokeStyle = `rgba(${d.c},${d.o})`
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.12, d.y - d.l); ctx.stroke()
      }
    },
  }
}

// ═════════ L'Odyssée (Nolan, 2026) : mer sombre, navire d'Ulysse ═════════
function homerSetup(ctx, w, h) {
  const stars = Array.from({ length: Math.round(Math.min(260, (w * h) / 5000)) }, () => ({ x: rnd(w), y: rnd(h * 0.55), r: rnd(0.4, 1.6), ph: rnd(6) }))
  // constellations dorées (Orion, la Grande Ourse) placées en haut
  const cons = [
    [[0.12, 0.1], [0.16, 0.16], [0.13, 0.22], [0.15, 0.23], [0.17, 0.24], [0.14, 0.3], [0.19, 0.31]],
    [[0.7, 0.08], [0.75, 0.1], [0.8, 0.09], [0.84, 0.12], [0.86, 0.18], [0.92, 0.17], [0.91, 0.11]],
  ]
  const layers = [
    { y: 0.66, a: 7, l: 180, s: 0.5, c: '#0c1024' },
    { y: 0.74, a: 12, l: 150, s: 0.75, c: '#0a0c1d', ship: true },
    { y: 0.84, a: 18, l: 120, s: 1.05, c: '#130813' },
    { y: 0.94, a: 22, l: 100, s: 1.4, c: '#080409' },
  ]
  const waveY = (L, x, t, h) => h * L.y + Math.sin(x / L.l + t * L.s) * L.a + Math.sin(x / (L.l * 0.37) - t * L.s * 1.6) * L.a * 0.4
  const ship = { x: w * 0.55 }
  const gold = glow('255,215,140')
  let t = 0, flash = 0, next = 200
  const drawShip = (x, y, ang, sc) => {
    ctx.save()
    ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc)
    ctx.fillStyle = '#050308'; ctx.strokeStyle = '#050308'
    // coque, poupe recourbée, éperon
    ctx.beginPath()
    ctx.moveTo(-70, -6); ctx.quadraticCurveTo(-82, -30, -66, -44); ctx.quadraticCurveTo(-74, -26, -60, -10)
    ctx.lineTo(56, -10); ctx.lineTo(74, -16); ctx.lineTo(66, -6); ctx.lineTo(78, 0); ctx.lineTo(60, 2)
    ctx.quadraticCurveTo(0, 14, -60, 4); ctx.closePath(); ctx.fill()
    // mât et voile carrée gonflée
    ctx.fillRect(-2, -86, 3, 78)
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-36, -80); ctx.lineTo(36, -80); ctx.stroke()
    const billow = 6 + Math.sin(t * 1.3) * 3
    ctx.fillStyle = '#2a0b10'
    ctx.beginPath(); ctx.moveTo(-34, -79); ctx.lineTo(34, -79); ctx.quadraticCurveTo(34 + billow, -50, 30, -24); ctx.lineTo(-30, -24); ctx.quadraticCurveTo(-34 + billow, -50, -34, -79); ctx.fill()
    ctx.strokeStyle = 'rgba(214,170,90,0.5)'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.arc(0 + billow * 0.3, -52, 9, 0, Math.PI * 2); ctx.stroke()
    // œil peint à la proue
    ctx.fillStyle = 'rgba(230,200,140,0.8)'; ctx.beginPath(); ctx.ellipse(58, -6, 3.2, 1.8, 0, 0, Math.PI * 2); ctx.fill()
    // rames
    ctx.strokeStyle = '#050308'; ctx.lineWidth = 1.6
    for (let k = 0; k < 9; k++) {
      const ox = -48 + k * 12, a = 0.5 + Math.sin(t * 2.4 + k * 0.15) * 0.35
      ctx.beginPath(); ctx.moveTo(ox, -4); ctx.lineTo(ox - Math.cos(a) * 26, -4 + Math.sin(a) * 26); ctx.stroke()
    }
    ctx.restore()
  }
  return {
    draw(ctx, w, h) {
      t += 0.03
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#fff6e0'
      for (const s of stars) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.5 + s.ph); ctx.fillRect(s.x, s.y, s.r, s.r) }
      ctx.globalAlpha = 0.35
      ctx.strokeStyle = 'rgba(214,170,90,0.6)'; ctx.lineWidth = 0.8
      for (const c of cons) {
        ctx.beginPath()
        c.forEach(([cx, cy], i) => (i ? ctx.lineTo(cx * w, cy * h) : ctx.moveTo(cx * w, cy * h)))
        ctx.stroke()
        ctx.globalAlpha = 0.8
        for (const [cx, cy] of c) dot(ctx, gold, cx * w, cy * h, 4)
        ctx.globalAlpha = 0.35
      }
      ctx.globalAlpha = 1
      // colère de Poséidon : éclairs sur l'horizon
      if (--next <= 0) { flash = 1; next = rnd(220, 480) }
      if (flash > 0.02) {
        ctx.fillStyle = `rgba(200,190,255,${flash * 0.16})`; ctx.fillRect(0, 0, w, h * 0.7)
        if (flash > 0.95) { ctx.strokeStyle = 'rgba(240,235,255,0.9)'; bolt(ctx, rnd(w * 0.5, w * 0.95), h * 0.12, h * 0.5, Math.PI / 2, 1.8) }
        flash *= 0.86
      }
      for (const L of layers) {
        ctx.fillStyle = L.c
        ctx.beginPath(); ctx.moveTo(0, h)
        for (let x = 0; x <= w + 10; x += 10) ctx.lineTo(x, waveY(L, x, t, h))
        ctx.lineTo(w, h); ctx.fill()
        ctx.strokeStyle = 'rgba(230,190,120,0.2)'; ctx.lineWidth = 1.2
        ctx.beginPath()
        for (let x = 0; x <= w + 10; x += 10) { const y = waveY(L, x, t, h); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y) }
        ctx.stroke()
        if (L.ship) {
          ship.x += 0.35
          if (ship.x > w + 120) ship.x = -120
          const y0 = waveY(L, ship.x, t, h), y1 = waveY(L, ship.x + 30, t, h)
          drawShip(ship.x, y0 + 4, Math.atan2(y1 - y0, 30) * 0.8, w < 640 ? 0.75 : 1.3)
        }
      }
      // reflet de lune
      const mx = w * 0.78
      ctx.fillStyle = 'rgba(255,226,170,0.5)'
      for (let k = 0; k < 40; k++) {
        const yy = h * 0.66 + k * (h * 0.3 / 40)
        const ww = (8 + k * 2.2) * (0.6 + 0.4 * Math.sin(t * 3 + k))
        ctx.globalAlpha = 0.45 * (1 - k / 44)
        ctx.fillRect(mx - ww / 2 + Math.sin(t * 2 + k * 0.7) * 6, yy, ww, 1.5)
      }
      ctx.globalAlpha = 1
    },
  }
}

// ═════════ Rendu ═════════
const MATRIX_LINES = ['Réveille-toi…', 'La Matrice te tient.', 'Suis le lapin blanc.', 'Toc, toc.']
const MU_LINES = ['INTERFACE 2037 PRÊTE', 'ORDRE SPÉCIAL 937', 'PRIORITÉ ABSOLUE : RAMENER L\'ORGANISME', 'ÉQUIPAGE : NON PRIORITAIRE', 'ANALYSE DU SIGNAL EN COURS…']

function TrackerReadout({ animate }) {
  const [d, setD] = useState(24)
  useEffect(() => {
    if (!animate) return
    const id = setInterval(() => setD((v) => (v <= 1 ? 24 : v - 1)), 900)
    return () => clearInterval(id)
  }, [animate])
  return <div className={`tracker-readout ${d < 6 ? 'close' : ''}`}>{String(d).padStart(2, '0')} M</div>
}

function StreamWall() {
  const tiles = useMemo(() => Array.from({ length: 126 }, () => {
    const hue = pick([0, 8, 20, 200, 220, 260, 30, 340, 180])
    return `linear-gradient(${rnd(140, 220)}deg, hsl(${hue} ${rnd(30, 70)}% ${rnd(14, 30)}%), hsl(${hue + rnd(-20, 20)} ${rnd(20, 50)}% ${rnd(4, 10)}%))`
  }), [])
  return (
    <div className="stream-wall">
      <div className="stream-wall-inner">
        {[...tiles, ...tiles].map((bg, i) => <span key={i} style={{ background: bg }} />)}
      </div>
    </div>
  )
}

const Palm = ({ className }) => (
  <svg className={className} viewBox="0 0 200 300">
    <path d="M98 300 C96 240 92 170 104 110 L110 112 C100 170 104 240 108 300 Z" />
    {[[-150, 0.9], [-120, 1], [-95, 0.8], [-60, 0.9], [-30, 0.8], [-170, 0.7], [-10, 0.6]].map(([a, s], i) => {
      const r = (a * Math.PI) / 180, L = 95 * s
      const x2 = 106 + Math.cos(r) * L, y2 = 110 + Math.sin(r) * L * 0.6 + 40 * s
      const cx = 106 + Math.cos(r) * L * 0.5, cy = 110 + Math.sin(r) * L * 0.7 - 10
      return <path key={i} d={`M106 110 Q${cx} ${cy - 12} ${x2} ${y2} Q${cx} ${cy + 6} 106 112 Z`} />
    })}
  </svg>
)

export function renderRemastered(theme, animations) {
  switch (theme) {
    case 'cinema':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="cine-beam" />
          <CanvasLayer animate={animations} setup={projectorSetup} />
          <div className="cine-curtain l" />
          <div className="cine-curtain r" />
          <div className="cine-grain grain" />
          <div className="cine-vignette" />
        </div>
      )
    case 'matrix':
      return (
        <div className="backdrop-layer matrix-glitch" aria-hidden="true">
          <CanvasLayer animate={animations} setup={matrixSetup} opacity={0.45} />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#000402_100%)]" />
          <Typewriter className="matrix-msg" lines={MATRIX_LINES} animate={animations} speed={110} pause={3200} />
        </div>
      )
    case 'synthwave':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="sw-stars" />
          <i className="sw-shoot" /><i className="sw-shoot b" /><i className="sw-shoot c" />
          <div className="sw-sun sw-sun-2" />
          <svg className="sw-mountains" viewBox="0 0 1600 200" preserveAspectRatio="none">
            <path className="far" d="M0 200 L0 150 L120 90 L220 140 L360 60 L480 130 L600 95 L700 150 L820 70 L960 140 L1080 85 L1200 135 L1340 50 L1460 120 L1600 80 L1600 200 Z" />
            <path className="near" d="M0 200 L0 170 L90 130 L180 165 L300 110 L420 170 L1180 170 L1290 115 L1400 160 L1500 120 L1600 150 L1600 200 Z" />
          </svg>
          <div className="sw-floor"><div className="sw-grid" /></div>
          <Palm className="sw-palm l" />
          <Palm className="sw-palm r" />
          <div className="vhs-band" />
        </div>
      )
    case 'nostromo':
      return (
        <>
          <div className="backdrop-layer" aria-hidden="true">
            <div className="crt-scan" />
            <div className="radar">
              <span className="radar-blip" style={{ left: '30%', top: '38%' }} />
              <span className="radar-blip" style={{ left: '22%', top: '24%', animationDelay: '0.35s' }} />
              <span className="radar-blip" style={{ left: '40%', top: '30%', animationDelay: '0.7s' }} />
            </div>
            <TrackerReadout animate={animations} />
            <div className="crt-vignette" />
            <Typewriter className="mu-term" lines={MU_LINES} animate={animations} />
            <div className="mu-label">MU/TH/UR 6000 · USCSS NOSTROMO · 180924609</div>
            <div className="self-destruct"><span>Autodestruction · T-moins 10:00</span></div>
          </div>
          <div className="crt-lines" aria-hidden="true" />
        </>
      )
    case 'thing':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="cold-flicker" />
          <div className="flashlight" />
          <CanvasLayer animate={animations} setup={snowSetup} opacity={0.85} />
          <Icicles />
          <div className="snowdrift" />
          <div className="frost" />
          <div className="thing-hud"><b>●</b> −42 °C · VENT 85 KM/H · AVANT-POSTE 31 · RADIO : AUCUN SIGNAL</div>
        </div>
      )
    case 'streaming':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <StreamWall />
          <div className="stream-shade" />
          <div className="stream-glow" />
          <div className="stream-ribbon" />
        </div>
      )
    case 'bladerunner':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="br-glow" />
          <CanvasLayer animate={animations} setup={brCitySetup} />
          <div className="br-neon a">ホテル</div>
          <div className="br-neon b">酒場</div>
          <div className="br-neon c">ネオン</div>
          <CanvasLayer animate={animations} setup={rainSetup} />
        </div>
      )
    case 'odyssey':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="homer-moon" />
          <div className="homer-clouds" />
          <div className="cyclops"><i /></div>
          <CanvasLayer animate={animations} setup={homerSetup} />
          <div className="homer-vignette" />
        </div>
      )
    default:
      return null
  }
}
