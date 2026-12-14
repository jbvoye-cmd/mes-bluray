import CanvasLayer from './CanvasLayer'

// Série 8 (remaster cinéma) : Massacre à la tronçonneuse, Interstellar, Top Gun,
// Les Affranchis, Je suis une légende, World War Z.
// Principe : l'ambiance avant tout — lumière, brume, profondeur, grain — et des silhouettes
// petites et crédibles plutôt que de gros objets dessinés.

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2

const spriteCache = new Map()
export function glow(rgb) {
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
export const dot = (ctx, s, x, y, r) => ctx.drawImage(s, x - r, y - r, r * 2, r * 2)

/** Grain de pellicule discret : tuile de bruit répétée à taille réelle */
export function grainLayer(alpha = 0.18, warm = false) {
  const N = 128
  const off = document.createElement('canvas')
  off.width = off.height = N
  const g = off.getContext('2d')
  const img = g.createImageData(N, N)
  let t = 0
  return (ctx, w, h) => {
    if (t++ % 2 === 0) {
      const d = img.data
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0
        d[i] = v; d[i + 1] = warm ? v * 0.88 : v; d[i + 2] = warm ? v * 0.7 : v; d[i + 3] = Math.random() < 0.5 ? 34 : 0
      }
      g.putImageData(img, 0, 0)
    }
    ctx.globalAlpha = alpha
    const ox = (t * 37) % N, oy = (t * 53) % N
    for (let x = -ox; x < w; x += N) for (let y = -oy; y < h; y += N) ctx.drawImage(off, x, y)
    ctx.globalAlpha = 1
  }
}

// ═════════════ Massacre à la tronçonneuse : l'aube sur la route du Texas ═════════════
function texasDawnSetup(ctx, w, h) {
  const yH = h * 0.7
  const vx = w * 0.5
  const grain = grainLayer(0.22, true)
  const dust = glow('255,180,110')
  const motes = Array.from({ length: Math.round(Math.min(110, w / 10)) }, () => ({ x: rnd(w), y: rnd(h * 0.35, h), r: rnd(0.8, 2.6), v: rnd(0.08, 0.35), p: rnd(TAU) }))
  const tufts = Array.from({ length: Math.round(w / 5) }, () => ({ x: rnd(w), hgt: rnd(2, 9), lean: rnd(-2, 2) }))
  let t = 0
  // Le danseur : petite silhouette à contre-jour au bout de la route
  const dancer = (x, y, s, sw, flip) => {
    ctx.save()
    ctx.translate(x, y); ctx.rotate(sw * 0.08); ctx.scale(s * flip, s)
    ctx.fillStyle = '#120504'
    ctx.beginPath()
    ctx.moveTo(-5, 0); ctx.lineTo(-3, -22); ctx.lineTo(3, -22); ctx.lineTo(5, 0); ctx.lineTo(2, 0); ctx.lineTo(0, -14); ctx.lineTo(-2, 0); ctx.closePath()
    ctx.moveTo(-7, -21); ctx.quadraticCurveTo(-8, -40, 0, -42); ctx.quadraticCurveTo(8, -40, 7, -21); ctx.closePath()
    ctx.moveTo(4.5, -46); ctx.arc(0, -46, 4.5, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = '#120504'; ctx.lineWidth = 3; ctx.lineCap = 'round'
    const a = sw * 0.6
    ctx.beginPath(); ctx.moveTo(-5, -38); ctx.lineTo(-6 + a * 4, -52); ctx.moveTo(5, -38); ctx.lineTo(4 + a * 4, -53); ctx.stroke()
    ctx.save(); ctx.translate(-1 + a * 4, -54); ctx.rotate(-0.25 + a * 0.5)
    ctx.fillRect(-8, -3, 12, 6)
    ctx.fillRect(4, -1.6, 20, 3.2)
    ctx.restore()
    ctx.restore()
  }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      const fg = ctx.createLinearGradient(0, yH, 0, h)
      fg.addColorStop(0, '#3a1408'); fg.addColorStop(0.15, '#1c0805'); fg.addColorStop(1, '#070202')
      ctx.fillStyle = fg
      ctx.fillRect(0, yH, w, h - yH)
      const rg = ctx.createLinearGradient(0, yH, 0, h)
      rg.addColorStop(0, 'rgba(160,70,30,0.9)'); rg.addColorStop(0.1, '#2a0e07'); rg.addColorStop(1, '#0c0403')
      ctx.fillStyle = rg
      ctx.beginPath(); ctx.moveTo(vx - 3, yH); ctx.lineTo(vx + 3, yH); ctx.lineTo(vx + w * 0.62, h); ctx.lineTo(vx - w * 0.62, h); ctx.fill()
      ctx.globalCompositeOperation = 'lighter'
      const sheen = ctx.createLinearGradient(0, yH, 0, yH + (h - yH) * 0.6)
      sheen.addColorStop(0, 'rgba(255,140,60,0.35)'); sheen.addColorStop(1, 'rgba(255,140,60,0)')
      ctx.fillStyle = sheen
      ctx.beginPath(); ctx.moveTo(vx - 2, yH); ctx.lineTo(vx + 2, yH); ctx.lineTo(vx + w * 0.08, h); ctx.lineTo(vx - w * 0.08, h); ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
      for (let k = 0; k < 16; k++) {
        const s0 = Math.pow(k / 16, 2.2), s1 = Math.pow((k + 0.45) / 16, 2.2)
        const y0 = yH + (h - yH) * s0, y1 = yH + (h - yH) * s1
        ctx.fillStyle = 'rgba(210,150,70,0.5)'
        ctx.beginPath(); ctx.moveTo(vx - 0.6 - s0 * 3, y0); ctx.lineTo(vx + 0.6 + s0 * 3, y0); ctx.lineTo(vx + 0.6 + s1 * 3, y1); ctx.lineTo(vx - 0.6 - s1 * 3, y1); ctx.fill()
      }
      ctx.strokeStyle = '#0c0302'
      for (let k = 1; k < 22; k++) {
        const s = Math.pow(k / 22, 2)
        const y = yH + (h - yH) * s, off = w * 0.66 * s + 6, ph = 3 + s * 70
        ctx.lineWidth = 1 + s * 4
        for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(vx + side * off, y); ctx.lineTo(vx + side * off, y - ph); ctx.stroke() }
      }
      ctx.lineWidth = 1
      ctx.beginPath()
      for (const side of [-1, 1]) { ctx.moveTo(vx + side * 8, yH - 2); ctx.lineTo(vx + side * (w * 0.66 + 6), h - 50) }
      ctx.stroke()
      ctx.strokeStyle = '#1a0704'
      ctx.beginPath()
      for (const g of tufts) { ctx.moveTo(g.x, yH + 1); ctx.lineTo(g.x + g.lean, yH - g.hgt) }
      ctx.stroke()
      const sw = Math.sin(t * 0.09) + Math.sin(t * 0.031) * 0.5
      const spin = Math.cos(t * 0.012)
      dancer(vx + Math.sin(t * 0.7) * 0.6, yH + 2, Math.max(0.7, h / 900) * (0.75 + 0.25 * Math.abs(spin)), sw, spin > 0 ? 1 : -1)
      ctx.globalCompositeOperation = 'lighter'
      for (const m of motes) {
        m.x += m.v + Math.sin(t * 0.02 + m.p) * 0.25
        m.y += Math.cos(t * 0.015 + m.p) * 0.2
        if (m.x > w + 10) { m.x = -10; m.y = rnd(h * 0.35, h) }
        ctx.globalAlpha = Math.max(0, (0.22 + 0.18 * Math.sin(t * 0.05 + m.p)) * (1 - Math.abs(m.x - vx) / w))
        dot(ctx, dust, m.x, m.y, m.r * 3)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
      if (Math.random() < 0.12) { ctx.globalAlpha = rnd(0.08, 0.2); ctx.fillStyle = Math.random() < 0.5 ? '#000' : '#ffe2b0'; ctx.fillRect(rnd(w), 0, 1, h); ctx.globalAlpha = 1 }
      if (Math.random() < 0.06) { ctx.globalAlpha = 0.45; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(rnd(w), rnd(h), rnd(1, 3), 0, TAU); ctx.fill(); ctx.globalAlpha = 1 }
    },
  }
}

// ═════════════ Interstellar : Gargantua ═════════════
function gargantuaSetup(ctx, w, h) {
  const cx = w * 0.5, cy = h * (w > h ? 0.42 : 0.38)
  const R = Math.min(w, h) * (w > h ? 0.13 : 0.17)
  const stars = Array.from({ length: Math.round(Math.min(520, (w * h) / 2600)) }, () => {
    const a = rnd(TAU), r = Math.sqrt(Math.random()) * Math.hypot(w, h) * 0.6
    return { a, r, s: rnd(0.4, 1.5), tw: rnd(TAU), c: Math.random() < 0.2 ? '#ffd9b0' : Math.random() < 0.3 ? '#bcd0ff' : '#ffffff' }
  })
  const N = Math.round(Math.min(1100, w * 1.1))
  const parts = Array.from({ length: N }, () => ({ rr: R * (1.35 + Math.pow(Math.random(), 1.6) * 2.4), a: rnd(TAU), s: rnd(0.6, 1.7), b: rnd(0.5, 1) }))
  const dustP = Array.from({ length: 40 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.08, 0.3), r: rnd(0.6, 1.8) }))
  const warm = glow('255,196,130'), hot = glow('255,240,215'), mote = glow('255,230,200')
  let rot = 0
  const tilt = -0.06, cosT = Math.cos(tilt), sinT = Math.sin(tilt)
  const place = (x, y) => [cx + x * cosT - y * sinT, cy + x * sinT + y * cosT]
  const grain = grainLayer(0.1)
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      rot += 0.00025
      for (const s of stars) {
        s.tw += 0.04
        if (s.r < R * 0.9) continue
        const a = s.a + rot, r = s.r + (R * R * 1.4) / s.r
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r
        if (x < 0 || x > w || y < 0 || y > h) continue
        ctx.globalAlpha = 0.4 + 0.35 * Math.sin(s.tw)
        ctx.fillStyle = s.c
        ctx.fillRect(x, y, s.s, s.s)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.32
      dot(ctx, warm, cx, cy, R * 4.2)
      ctx.save()
      ctx.translate(cx, cy); ctx.rotate(tilt); ctx.scale(1, 0.13)
      const dg = ctx.createRadialGradient(0, 0, R * 1.2, 0, 0, R * 4)
      dg.addColorStop(0, 'rgba(255,236,200,0.95)'); dg.addColorStop(0.25, 'rgba(255,170,90,0.55)'); dg.addColorStop(1, 'rgba(255,120,40,0)')
      ctx.globalAlpha = 0.8
      ctx.fillStyle = dg
      ctx.beginPath(); ctx.arc(0, 0, R * 4, Math.PI, TAU); ctx.fill()
      ctx.restore()
      for (const p of parts) {
        p.a += 0.011 * Math.pow((R * 1.35) / p.rr, 1.5)
        const sa = Math.sin(p.a)
        if (sa > 0) continue
        const ca = Math.cos(p.a)
        const [x, y] = place(ca * p.rr, sa * p.rr * 0.13)
        ctx.globalAlpha = p.b * (0.55 + 0.45 * -ca) * 0.7
        ctx.fillStyle = '#ffd8a8'
        ctx.fillRect(x, y, p.s, p.s * 0.7)
      }
      ctx.save()
      ctx.translate(cx, cy); ctx.rotate(tilt)
      for (const [scaleY, alpha] of [[1, 0.85], [-0.82, 0.38]]) {
        ctx.save(); ctx.scale(1, scaleY)
        const lg = ctx.createRadialGradient(0, 0, R * 1.02, 0, 0, R * 1.75)
        lg.addColorStop(0, `rgba(255,246,225,${alpha})`); lg.addColorStop(0.18, `rgba(255,190,110,${alpha * 0.7})`); lg.addColorStop(1, 'rgba(255,120,40,0)')
        ctx.fillStyle = lg
        ctx.beginPath(); ctx.arc(0, 0, R * 1.75, Math.PI * 1.02, Math.PI * 1.98); ctx.arc(0, 0, R * 1.02, Math.PI * 1.98, Math.PI * 1.02, true); ctx.fill()
        ctx.restore()
      }
      ctx.restore()
      for (const p of parts) {
        if (p.b < 0.75 && Math.sin(p.a) >= 0) continue
        const ca = Math.cos(p.a), up = Math.sin(p.a) < 0
        const rl = R * 1.06 + (p.rr - R * 1.35) * 0.2
        const ang = Math.PI + ((ca + 1) / 2) * Math.PI
        const [x, y] = place(-Math.cos(ang) * rl, (up ? 1 : -0.82) * Math.sin(ang) * rl)
        ctx.globalAlpha = p.b * (up ? 0.55 : 0.28) * (0.5 + 0.5 * -ca)
        ctx.fillStyle = '#fff0d8'
        ctx.fillRect(x, y, p.s * 0.8, p.s * 0.8)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      const sh = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.04)
      sh.addColorStop(0, '#000'); sh.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = sh
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.04, 0, TAU); ctx.fill()
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = 'rgba(255,240,215,0.75)'
      ctx.lineWidth = 1.2
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.035, 0, TAU); ctx.stroke()
      ctx.save()
      ctx.translate(cx, cy); ctx.rotate(tilt); ctx.scale(1, 0.13)
      ctx.globalAlpha = 0.85
      ctx.fillStyle = dg
      ctx.beginPath(); ctx.arc(0, 0, R * 4, 0, Math.PI); ctx.arc(0, 0, R * 1.25, Math.PI, 0, true); ctx.fill()
      ctx.restore()
      for (const p of parts) {
        const sa = Math.sin(p.a)
        if (sa <= 0) continue
        const ca = Math.cos(p.a)
        const [x, y] = place(ca * p.rr, sa * p.rr * 0.13)
        ctx.globalAlpha = p.b * (0.55 + 0.45 * -ca)
        ctx.fillStyle = ca < 0 ? '#fff4e0' : '#ffb070'
        ctx.fillRect(x, y, p.s, p.s * 0.7)
      }
      const [hx, hy] = place(-R * 1.6, 0)
      ctx.globalAlpha = 0.3
      dot(ctx, hot, hx, hy, R * 0.9)
      for (const d of dustP) {
        d.y += d.v; if (d.y > h) { d.y = -4; d.x = rnd(w) }
        ctx.globalAlpha = 0.16
        dot(ctx, mote, d.x, d.y, d.r * 3)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

function Endurance() {
  return (
    <div className="is-endurance">
      <svg viewBox="-50 -50 100 100" className="ring">
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 30})`}>
            <rect x="-5" y="-44" width="10" height="13" rx="1.5" className={i % 3 === 0 ? 'mod lit' : 'mod'} />
            <rect x="-1" y="-31" width="2" height="8" className="strut" />
          </g>
        ))}
        <circle r="31" className="hoop" />
        <circle r="6" className="core" />
      </svg>
    </div>
  )
}

// ═════════════ Top Gun : pont d'envol au crépuscule ═════════════
function drawJet(ctx, x, y, s, burner, t) {
  ctx.save()
  ctx.translate(x, y); ctx.scale(s, s)
  if (burner > 0) {
    ctx.globalCompositeOperation = 'lighter'
    const len = 26 + Math.sin(t * 0.9) * 4
    const fg = ctx.createLinearGradient(-30, 0, -30 - len, 0)
    fg.addColorStop(0, `rgba(255,240,200,${burner})`); fg.addColorStop(0.35, `rgba(255,150,60,${burner * 0.8})`); fg.addColorStop(1, 'rgba(255,90,20,0)')
    ctx.fillStyle = fg
    ctx.beginPath(); ctx.moveTo(-30, -3.5); ctx.lineTo(-30 - len, 0); ctx.lineTo(-30, 3.5); ctx.fill()
    ctx.globalCompositeOperation = 'source-over'
  }
  ctx.fillStyle = '#0e0603'
  ctx.beginPath()
  ctx.moveTo(40, 0)
  ctx.lineTo(26, -3.2); ctx.lineTo(14, -4.6); ctx.lineTo(8, -8); ctx.lineTo(0, -8.5)
  ctx.lineTo(-10, -6); ctx.lineTo(-22, -7); ctx.lineTo(-28, -20); ctx.lineTo(-34, -20); ctx.lineTo(-33, -6)
  ctx.lineTo(-31, -4); ctx.lineTo(-31, 4); ctx.lineTo(-18, 5); ctx.lineTo(10, 4.5); ctx.lineTo(28, 3)
  ctx.closePath(); ctx.fill()
  ctx.beginPath(); ctx.moveTo(6, 1); ctx.lineTo(-16, 15); ctx.lineTo(-22, 15); ctx.lineTo(-12, 1); ctx.fill()
  ctx.beginPath(); ctx.moveTo(-22, 3); ctx.lineTo(-34, 9); ctx.lineTo(-37, 9); ctx.lineTo(-30, 2); ctx.fill()
  ctx.restore()
}

function flightDeckSetup(ctx, w, h) {
  const sea = h * 0.62
  const deckTop = h * 0.74
  const vx = w * 0.62
  const sparkle = glow('255,210,140')
  const steamS = glow('255,220,200')
  const glints = Array.from({ length: 70 }, () => ({ x: rnd(-1, 1), y: rnd(0, 1), p: rnd(TAU) }))
  const steam = [], jets = []
  const crew = Array.from({ length: 6 }, (_, i) => ({ s: rnd(0.15, 0.9), side: i % 2 ? 1 : -1, ph: rnd(TAU), c: ['255,210,60', '255,60,40', '80,200,120'][i % 3] }))
  const grain = grainLayer(0.12, true)
  let t = 0, nextLaunch = 50, nextPass = 20
  const deckPt = (u, s) => [vx + u * (w * 0.08 + w * 1.1 * s * s), deckTop + (h - deckTop) * s * s]
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const g of glints) {
        const yy = sea + g.y * (deckTop - sea)
        const xx = vx + g.x * (20 + g.y * w * 0.12)
        ctx.globalAlpha = Math.max(0, Math.sin(t * 0.08 + g.p)) * 0.6
        ctx.drawImage(sparkle, xx - 8 - g.y * 12, yy - 1.5, 16 + g.y * 24, 3)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      const dg = ctx.createLinearGradient(0, deckTop, 0, h)
      dg.addColorStop(0, '#2a1208'); dg.addColorStop(0.3, '#140805'); dg.addColorStop(1, '#070302')
      ctx.fillStyle = dg
      const [a1x] = deckPt(-1, 0), [a2x] = deckPt(1, 0), [b1x] = deckPt(-1, 1), [b2x] = deckPt(1, 1)
      ctx.beginPath(); ctx.moveTo(a1x, deckTop); ctx.lineTo(a2x, deckTop); ctx.lineTo(b2x, h); ctx.lineTo(b1x, h); ctx.fill()
      ctx.strokeStyle = 'rgba(255,190,120,0.28)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      for (const u of [-0.55, 0, 0.45]) { const [x0, y0] = deckPt(u, 0), [x1, y1] = deckPt(u, 1); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1) }
      ctx.stroke()
      ctx.setLineDash([10, 14])
      ctx.strokeStyle = 'rgba(255,230,190,0.22)'
      ctx.beginPath(); { const [x0, y0] = deckPt(-0.2, 0), [x1, y1] = deckPt(-0.2, 1); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1) } ctx.stroke()
      ctx.setLineDash([])
      ctx.globalCompositeOperation = 'lighter'
      for (let k = 0; k < 14; k++) {
        const s = (k + 0.5) / 14
        for (const u of [-1, 1]) {
          const [x, y] = deckPt(u * 0.98, s)
          ctx.globalAlpha = 0.7
          dot(ctx, glow(u < 0 ? '255,170,60' : '90,150,255'), x, y, 2 + s * 5)
        }
      }
      for (const c of crew) {
        c.ph += 0.08
        const [x, y] = deckPt(c.side * 0.75, c.s)
        const sc = 0.4 + c.s * 1.6
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 1
        ctx.fillStyle = '#080302'
        ctx.fillRect(x - 2 * sc, y - 12 * sc, 4 * sc, 12 * sc)
        ctx.beginPath(); ctx.arc(x, y - 14 * sc, 2 * sc, 0, TAU); ctx.fill()
        ctx.globalCompositeOperation = 'lighter'
        const ax = Math.cos(c.ph) * 7 * sc, ay = -Math.abs(Math.sin(c.ph)) * 8 * sc
        ctx.globalAlpha = 0.9
        dot(ctx, glow(c.c), x + ax, y - 10 * sc + ay, 3 * sc + 2)
        dot(ctx, glow(c.c), x - ax, y - 10 * sc + ay * 0.6, 3 * sc + 2)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      if (--nextLaunch <= 0) { nextLaunch = rnd(220, 320); jets.push({ kind: 'launch', life: 0 }) }
      if (--nextPass <= 0) {
        nextPass = rnd(300, 460)
        const dir = Math.random() < 0.5 ? 1 : -1
        const y0 = rnd(h * 0.12, h * 0.3), sc = Math.max(0.45, w / 2200)
        for (let k = 0; k < 4; k++) jets.push({ kind: 'pass', x: dir > 0 ? -80 - k * 80 * sc : w + 80 + k * 80 * sc, y: y0 + k * 22 * sc * (k % 2 ? 1 : -0.4), v: dir * rnd(4.2, 4.6), s: sc, dir, life: 0 })
      }
      for (let i = steam.length - 1; i >= 0; i--) {
        const p = steam[i]
        p.x += p.vx; p.y += p.vy; p.r += 0.5; p.life -= 0.01
        if (p.life <= 0) { steam.splice(i, 1); continue }
        ctx.globalAlpha = p.life * 0.3
        dot(ctx, steamS, p.x, p.y, p.r)
      }
      ctx.globalAlpha = 1
      for (let i = jets.length - 1; i >= 0; i--) {
        const j = jets[i]
        j.life++
        if (j.kind === 'launch') {
          const k = j.life / 90
          const s = Math.max(0, 1 - k)
          const [x, y0] = deckPt(-0.2, s)
          const lift = k > 0.75 ? (k - 0.75) * h * 0.9 : 0
          const sc = (0.3 + s * s * 2.6) * Math.max(0.8, w / 1200)
          if (j.life % 2 === 0 && s > 0.2) steam.push({ x: x + rnd(-10, 10) * sc, y: y0, r: 6 * sc, vx: rnd(-0.5, 0.5), vy: -rnd(0.2, 0.8), life: 1 })
          const yy = y0 - lift - 6 * sc
          ctx.globalCompositeOperation = 'lighter'
          ctx.globalAlpha = 0.9
          for (const dx of [-6, 6]) { dot(ctx, glow('255,170,70'), x + dx * sc, yy, 9 * sc); dot(ctx, glow('255,240,210'), x + dx * sc, yy, 3.5 * sc) }
          ctx.globalCompositeOperation = 'source-over'
          ctx.globalAlpha = 1
          ctx.fillStyle = '#0a0402'
          ctx.save(); ctx.translate(x, yy); ctx.scale(sc, sc)
          ctx.beginPath(); ctx.moveTo(-26, 2); ctx.lineTo(-8, -2); ctx.lineTo(-4, -10); ctx.lineTo(-3, -18); ctx.lineTo(0, -6); ctx.lineTo(3, -18); ctx.lineTo(4, -10); ctx.lineTo(8, -2); ctx.lineTo(26, 2); ctx.lineTo(8, 4); ctx.lineTo(-8, 4); ctx.fill()
          ctx.restore()
          if (j.life > 120) jets.splice(i, 1)
        } else {
          j.x += j.v
          ctx.save()
          if (j.dir < 0) { ctx.translate(j.x, j.y); ctx.scale(-1, 1); ctx.translate(-j.x, -j.y) }
          ctx.strokeStyle = 'rgba(255,225,190,0.18)'
          ctx.lineWidth = 1.2
          ctx.beginPath(); ctx.moveTo(j.x - 32 * j.s, j.y); ctx.lineTo(j.x - 32 * j.s - Math.min(j.life * 4, 260), j.y); ctx.stroke()
          drawJet(ctx, j.x, j.y, j.s, 0.5, t)
          ctx.restore()
          if (j.x < -500 || j.x > w + 500) jets.splice(i, 1)
        }
      }
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Les Affranchis : le Copacabana, lampes de table et fumée ═════════════
function copaSetup(ctx, w, h) {
  const rows = [{ y: 0.5, s: 0.35, n: 9 }, { y: 0.58, s: 0.5, n: 7 }, { y: 0.69, s: 0.72, n: 5 }, { y: 0.86, s: 1.05, n: 4 }]
  const lamps = rows.flatMap((r, ri) => Array.from({ length: r.n }, (_, i) => ({ x: (i + 0.5 + (ri % 2) * 0.5) / r.n, y: r.y, s: r.s, p: rnd(TAU) })))
  const haze = Array.from({ length: 16 }, () => ({ x: rnd(w), y: rnd(h * 0.2, h * 0.8), r: rnd(120, 280), v: rnd(0.05, 0.18), p: rnd(TAU) }))
  const smoke = glow('200,180,170')
  const lampG = glow('255,150,80')
  const cloth = glow('255,225,190')
  const wisps = []
  const grain = grainLayer(0.14, true)
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      const sc = Math.max(0.7, Math.min(w, h) / 800)
      for (const L of lamps) {
        const x = L.x * w, y = L.y * h, s = L.s * sc
        const flick = 0.92 + 0.08 * Math.sin(t * 0.07 + L.p)
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 1
        ctx.fillStyle = 'rgb(60,24,20)'
        ctx.beginPath(); ctx.ellipse(x, y + 10 * s, 46 * s, 12 * s, 0, 0, TAU); ctx.fill()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.5 * flick
        ctx.save(); ctx.translate(x, y + 9 * s); ctx.scale(1, 0.28); dot(ctx, cloth, 0, 0, 44 * s); ctx.restore()
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 1
        ctx.fillStyle = '#1a0806'
        ctx.fillRect(x - 1.2 * s, y - 6 * s, 2.4 * s, 14 * s)
        const sg = ctx.createLinearGradient(0, y - 18 * s, 0, y - 6 * s)
        sg.addColorStop(0, '#ff8a5a'); sg.addColorStop(1, '#a8241a')
        ctx.fillStyle = sg
        ctx.beginPath(); ctx.moveTo(x - 5 * s, y - 18 * s); ctx.lineTo(x + 5 * s, y - 18 * s); ctx.lineTo(x + 9 * s, y - 6 * s); ctx.lineTo(x - 9 * s, y - 6 * s); ctx.fill()
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.55 * flick
        dot(ctx, lampG, x, y - 10 * s, 34 * s)
      }
      ctx.globalCompositeOperation = 'lighter'
      for (const z of haze) {
        z.x += z.v; z.p += 0.004
        if (z.x - z.r > w) z.x = -z.r
        ctx.globalAlpha = 0.035 + 0.015 * Math.sin(z.p)
        dot(ctx, smoke, z.x, z.y, z.r)
      }
      ctx.globalCompositeOperation = 'source-over'
      const sx = w * 0.86, sy = h * 0.95
      if (t % 2 === 0) wisps.push({ x: sx, y: sy, r: 2, life: 1, ph: t * 0.05, sway: rnd(0.6, 1.4) })
      for (let i = wisps.length - 1; i >= 0; i--) {
        const p = wisps[i]
        const age = 1 - p.life
        p.y -= 1 + age * 0.6
        p.x = sx + Math.sin(p.ph + age * 7) * age * 50 * p.sway - age * age * 60
        p.r += 0.1 + age * 0.2
        p.life -= 0.004
        if (p.life <= 0) { wisps.splice(i, 1); continue }
        ctx.globalAlpha = Math.min(0.06, p.life * 0.09) * (age < 0.05 ? age * 20 : 1)
        dot(ctx, smoke, p.x, p.y, p.r * 1.6)
      }
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 0.06)
      dot(ctx, glow('255,110,40'), sx, sy, 6)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Je suis une légende : Manhattan abandonnée, du jour à la nuit ═════════════
function legendSetup(ctx, w, h) {
  const PERIOD = 2700
  const horizon = h * 0.72
  const bld = new Path2D()
  const windows = [], boards = []
  let x = -10
  while (x < w + 10) {
    const bw = rnd(28, 70) * (w > h ? 1 : 0.7)
    const bh = rnd(0.18, 0.62) * horizon * (Math.random() < 0.15 ? 1.25 : 1)
    const top = horizon - bh
    bld.rect(x, top, bw, bh)
    if (Math.random() < 0.3) { bld.rect(x + bw * 0.3, top - bh * 0.12, bw * 0.4, bh * 0.12); bld.rect(x + bw * 0.48, top - bh * 0.2, 2, bh * 0.08) }
    for (let k = 0; k < bw / 7; k++) { const cx = x + rnd(bw), cy = top + rnd(-4, 6), r = rnd(3, 9); bld.moveTo(cx + r, cy); bld.arc(cx, cy, r, 0, TAU) }
    for (let k = 0; k < 3; k++) bld.rect(x + rnd(bw), top, rnd(1.5, 3), rnd(10, bh * 0.5))
    if (Math.random() < 0.35 && bh > horizon * 0.3) boards.push({ x: x + bw * 0.12, y: top + bh * rnd(0.25, 0.55), w: bw * 0.76, h: bh * 0.16, c: `${rnd(120, 200) | 0},${rnd(60, 120) | 0},${rnd(40, 90) | 0}` })
    for (let wy = top + 8; wy < horizon - 6; wy += 11) for (let wx = x + 5; wx < x + bw - 6; wx += 9) if (Math.random() < 0.05) windows.push({ x: wx, y: wy, p: rnd(TAU), on: rnd(0.25, 1) })
    x += bw + rnd(0, 6)
  }
  const cars = Array.from({ length: 5 }, () => ({ x: rnd(w), y: horizon + rnd(6, (h - horizon) * 0.5), s: rnd(0.8, 1.3) }))
  const mkSky = (color, signs) => {
    const c = document.createElement('canvas')
    c.width = Math.ceil(w); c.height = Math.ceil(horizon)
    const cg = c.getContext('2d')
    cg.fillStyle = color
    cg.fill(bld)
    if (signs) for (const b of boards) { cg.fillStyle = `rgba(${b.c},0.35)`; cg.fillRect(b.x, b.y, b.w, b.h); cg.fillStyle = 'rgba(0,0,0,0.3)'; cg.fillRect(b.x, b.y + b.h * 0.6, b.w, b.h * 0.1) }
    return c
  }
  const sky = mkSky('#2e2010', true), skyDark = mkSky('#04060a', false)
  const blades = Array.from({ length: Math.round(w / 3.2) }, () => ({ x: rnd(w), hgt: rnd(h * 0.06, h * 0.2), p: rnd(TAU), c: rnd(0.6, 1) }))
  const pollen = Array.from({ length: 60 }, () => ({ x: rnd(w), y: rnd(h * 0.3, h), p: rnd(TAU), r: rnd(1, 2.4) }))
  const birds = Array.from({ length: 7 }, (_, i) => ({ x: -40 - i * 18, y: h * 0.22 + (i % 3) * 10, p: rnd(TAU) }))
  const deer = []
  const mote = glow('255,225,160'), eye = glow('255,250,240')
  const grain = grainLayer(0.12, true)
  let t = rnd(PERIOD * 0.05, PERIOD * 0.3) | 0
  const lerp = (a, b, k) => a + (b - a) * k
  const mix = (c1, c2, k) => c1.map((v, i) => Math.round(lerp(v, c2[i], k)))
  const KEYS = [
    [0, [120, 88, 52], [210, 160, 96], 0],
    [0.3, [120, 58, 30], [220, 124, 60], 0.15],
    [0.45, [30, 30, 62], [100, 56, 76], 0.75],
    [0.55, [6, 9, 20], [20, 26, 48], 1],
    [0.82, [6, 9, 20], [20, 26, 48], 1],
    [0.92, [80, 70, 110], [200, 128, 100], 0.35],
    [1, [120, 88, 52], [210, 160, 96], 0],
  ]
  const phaseAt = (u) => {
    for (let i = 0; i < KEYS.length - 1; i++) {
      const [u0, a0, b0, n0] = KEYS[i], [u1, a1, b1, n1] = KEYS[i + 1]
      if (u >= u0 && u <= u1) { const k = (u - u0) / (u1 - u0); return { top: mix(a0, a1, k), low: mix(b0, b1, k), night: lerp(n0, n1, k) } }
    }
    return { top: KEYS[0][1], low: KEYS[0][2], night: 0 }
  }
  return {
    draw(ctx, w, h) {
      t++
      const u = (t % PERIOD) / PERIOD
      const { top, low, night } = phaseAt(u)
      const sg = ctx.createLinearGradient(0, 0, 0, horizon)
      sg.addColorStop(0, `rgb(${top})`); sg.addColorStop(1, `rgb(${low})`)
      ctx.fillStyle = sg
      ctx.fillRect(0, 0, w, h)
      const sunU = u < 0.5 ? u / 0.5 : u > 0.9 ? (u - 0.9) / 0.1 - 1 : 2
      if (sunU < 1.2) {
        const sy = lerp(h * 0.24, horizon + 40, Math.max(0, sunU))
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.7 * (1 - night)
        dot(ctx, glow('255,200,130'), w * 0.3, sy, Math.min(w, h) * 0.34)
        ctx.globalAlpha = 1 - night * 0.8
        dot(ctx, glow('255,240,210'), w * 0.3, sy, Math.min(w, h) * 0.06)
        ctx.globalCompositeOperation = 'source-over'
      }
      if (night > 0.3) {
        ctx.fillStyle = '#fff'
        for (let i = 0; i < 80; i++) { ctx.globalAlpha = Math.max(0, (night - 0.3) * (0.4 + 0.4 * Math.sin(i * 7.3 + t * 0.03))); ctx.fillRect((i * 97.3) % w, (i * 53.7) % (horizon * 0.7), 1.2, 1.2) }
        ctx.globalAlpha = 1
      }
      ctx.drawImage(sky, 0, 0)
      ctx.globalAlpha = night * 0.92
      ctx.drawImage(skyDark, 0, 0)
      ctx.globalAlpha = 1
      const mg = ctx.createLinearGradient(0, horizon - h * 0.14, 0, horizon)
      mg.addColorStop(0, `rgba(${low},0)`); mg.addColorStop(1, `rgba(${low},${0.5 * (1 - night) + 0.15})`)
      ctx.fillStyle = mg
      ctx.fillRect(0, horizon - h * 0.14, w, h * 0.14)
      const rg = ctx.createLinearGradient(0, horizon, 0, h)
      rg.addColorStop(0, `rgb(${mix([52, 44, 24], [6, 8, 12], night)})`); rg.addColorStop(1, `rgb(${mix([16, 14, 8], [2, 3, 6], night)})`)
      ctx.fillStyle = rg
      ctx.fillRect(0, horizon, w, h - horizon)
      ctx.fillStyle = `rgb(${mix([22, 16, 8], [2, 2, 4], night)})`
      for (const c of cars) {
        ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.s, c.s)
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-24, -9); ctx.lineTo(-12, -11); ctx.lineTo(-6, -18); ctx.lineTo(12, -18); ctx.lineTo(18, -11); ctx.lineTo(26, -9); ctx.lineTo(27, 0); ctx.fill()
        ctx.restore()
      }
      if (night > 0.6) {
        ctx.globalCompositeOperation = 'lighter'
        for (const wd of windows) {
          const a = (night - 0.6) * 2.5 * Math.max(0, Math.sin(t * 0.02 * wd.on + wd.p))
          if (a < 0.05) continue
          ctx.globalAlpha = a
          dot(ctx, eye, wd.x, wd.y, 3)
          dot(ctx, eye, wd.x + 4, wd.y, 3)
        }
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 1
      }
      if (night < 0.5) {
        ctx.strokeStyle = 'rgba(20,14,8,0.7)'; ctx.lineWidth = 1.3
        for (const b of birds) {
          b.x += 1.3; b.p += 0.25
          if (b.x > w + 40) b.x = -40 - rnd(300)
          const f = Math.sin(b.p) * 4
          ctx.beginPath(); ctx.moveTo(b.x - 6, b.y - f); ctx.lineTo(b.x, b.y); ctx.lineTo(b.x + 6, b.y - f); ctx.stroke()
        }
      }
      if (night < 0.4 && deer.length === 0 && Math.random() < 0.004) {
        const s = Math.max(0.7, w / 1100)
        for (let k = 0; k < 4; k++) deer.push({ x: -60 - k * rnd(40, 70) * s, y: horizon + rnd(8, 30) * s, s: s * rnd(0.85, 1.1), p: rnd(TAU) })
      }
      ctx.fillStyle = `rgb(${mix([26, 18, 8], [2, 2, 4], night)})`
      for (let i = deer.length - 1; i >= 0; i--) {
        const d = deer[i]
        d.x += 3.4 * d.s; d.p += 0.32
        const hop = Math.abs(Math.sin(d.p)) * 7 * d.s
        ctx.save(); ctx.translate(d.x, d.y - hop); ctx.scale(d.s, d.s)
        ctx.beginPath(); ctx.ellipse(0, -18, 16, 7, -0.05, 0, TAU); ctx.fill()
        ctx.beginPath(); ctx.moveTo(12, -22); ctx.lineTo(20, -36); ctx.lineTo(25, -36); ctx.lineTo(18, -20); ctx.fill()
        ctx.beginPath(); ctx.ellipse(24, -37, 5, 3, 0.3, 0, TAU); ctx.fill()
        ctx.fillRect(20, -46, 1.2, 8); ctx.fillRect(23, -47, 1.2, 8)
        const k = Math.sin(d.p) * 7
        ctx.fillRect(-12, -14, 2.4, 16 + k * 0.3); ctx.fillRect(-8, -14, 2.4, 16 - k * 0.3)
        ctx.fillRect(9, -14, 2.4, 16 - k * 0.3); ctx.fillRect(12, -14, 2.4, 16 + k * 0.3)
        ctx.restore()
        if (d.x > w + 80) deer.splice(i, 1)
      }
      ctx.strokeStyle = `rgb(${mix([48, 42, 16], [4, 6, 8], night)})`
      ctx.lineWidth = 1.6
      ctx.beginPath()
      for (const b of blades) {
        const sway = Math.sin(t * 0.03 + b.p + b.x * 0.004) * 10 * b.c
        ctx.moveTo(b.x, h)
        ctx.quadraticCurveTo(b.x + sway * 0.3, h - b.hgt * 0.5, b.x + sway, h - b.hgt)
      }
      ctx.stroke()
      if (night < 0.7) {
        ctx.globalCompositeOperation = 'lighter'
        for (const p of pollen) {
          p.x += 0.25 + Math.sin(t * 0.01 + p.p) * 0.3; p.y += Math.cos(t * 0.013 + p.p) * 0.2
          if (p.x > w) p.x = 0
          ctx.globalAlpha = (0.3 + 0.25 * Math.sin(t * 0.05 + p.p)) * (1 - night)
          dot(ctx, mote, p.x, p.y, p.r * 3)
        }
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 1
      }
      grain(ctx, w, h)
    },
    destroy() { sky.width = sky.height = skyDark.width = skyDark.height = 0 },
  }
}

// ═════════════ World War Z : la marée humaine franchit le mur ═════════════
function wwzSetup(ctx, w, h) {
  const ground = h * 0.86
  const wallX = w * (w > h ? 0.64 : 0.6)
  const wallW = Math.max(26, w * 0.045)
  const wallH = h * 0.42
  const CYCLE = 1500
  const N = Math.round(Math.min(900, w * 0.9))
  const spread = w * 0.28
  const mk = (cold) => ({ x: cold ? rnd(-w * 0.2, wallX) : rnd(-w * 0.25, -10), v: rnd(1.4, 3.2), ph: rnd(TAU), over: false, oy: 0, ovy: 0, ox: 0 })
  const zs = Array.from({ length: N }, () => mk(true))
  const ash = Array.from({ length: 70 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.3, 0.9), p: rnd(TAU) }))
  const lightS = glow('255,240,210'), fire = glow('255,120,40'), smokeS = glow('34,28,24')
  const helis = [0, 1].map((i) => ({ x: w * (0.25 + i * 0.45), y: h * (0.14 + i * 0.07), p: rnd(TAU), sp: rnd(0.004, 0.007) }))
  const grain = grainLayer(0.12)
  let t = rnd(500, 950) | 0
  const pileAt = (x, H) => {
    if (x > wallX) return 0
    const d = (wallX - x) / spread
    return H * Math.exp(-d * d * 2.2)
  }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      const u = (t % CYCLE) / CYCLE
      const H = Math.min(wallH * 1.06, wallH * 1.06 * Math.pow(Math.min(1, u / 0.7), 1.3))
      const spilling = H >= wallH * 0.98
      // colonnes de fumée des incendies
      for (let k = 0; k < 3; k++) {
        const fx = w * (0.1 + k * 0.18)
        for (let j = 0; j < 8; j++) {
          const yy = ground - 20 - j * h * 0.08 - ((t * 0.6 + j * 30) % (h * 0.08))
          ctx.globalAlpha = 0.3 * (1 - j / 8)
          dot(ctx, smokeS, fx + Math.sin(t * 0.01 + j) * 20 + j * 12, yy, 40 + j * 16)
        }
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'lighter'
      for (let k = 0; k < 5; k++) { ctx.globalAlpha = 0.16 + 0.08 * Math.sin(t * 0.05 + k * 2); dot(ctx, fire, w * (0.08 + k * 0.11), ground - 10, 90 + k * 12) }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      for (const hl of helis) {
        hl.p += hl.sp
        hl.x += Math.sin(hl.p) * 0.6
        hl.y += Math.cos(hl.p * 1.3) * 0.15
        const tx = wallX - spread * 0.4 + Math.sin(hl.p * 3) * spread * 0.6
        const beam = ctx.createLinearGradient(hl.x, hl.y, tx, ground)
        beam.addColorStop(0, 'rgba(230,240,255,0.28)'); beam.addColorStop(1, 'rgba(230,240,255,0.03)')
        ctx.fillStyle = beam
        ctx.beginPath(); ctx.moveTo(hl.x - 2, hl.y + 6); ctx.lineTo(tx - 60, ground); ctx.lineTo(tx + 60, ground); ctx.lineTo(hl.x + 2, hl.y + 6); ctx.fill()
      }
      const wallTop = ground - wallH
      const cw = w - wallX - wallW
      for (let k = 0; k < 9; k++) {
        const bx = wallX + wallW + (k * cw) / 9, bw = cw / 9 - 3, bt = wallTop + wallH * 0.25 - ((k * 53) % 70)
        ctx.fillStyle = '#121010'
        ctx.fillRect(bx, bt, bw, ground - bt)
        if (k === 4) { ctx.beginPath(); ctx.arc(bx + bw / 2, bt, bw / 2, Math.PI, 0); ctx.fill() }
        ctx.fillStyle = 'rgba(255,190,110,0.3)'
        for (let wy = bt + 8; wy < ground - 8; wy += 12) for (let wx = bx + 4; wx < bx + bw - 4; wx += 9) if (((wx * 7 + wy * 3) | 0) % 5 === 0) ctx.fillRect(wx, wy, 3, 4)
      }
      const wg = ctx.createLinearGradient(wallX, 0, wallX + wallW, 0)
      wg.addColorStop(0, '#4c4640'); wg.addColorStop(0.35, '#302c28'); wg.addColorStop(1, '#100e0c')
      ctx.fillStyle = wg
      ctx.fillRect(wallX, wallTop, wallW, wallH)
      ctx.fillStyle = 'rgba(0,0,0,0.35)'
      for (let y = wallTop + 14; y < ground; y += 14) ctx.fillRect(wallX, y, wallW, 1.5)
      for (let k = 0; k < wallW / 12; k++) ctx.fillRect(wallX + k * 12, wallTop - 7, 7, 7)
      ctx.fillStyle = '#0b0908'
      ctx.beginPath(); ctx.moveTo(wallX - spread * 1.6, ground)
      for (let x = wallX - spread * 1.6; x <= wallX; x += 6) ctx.lineTo(x, ground - pileAt(x, H) + Math.sin(x * 0.3 + t * 0.4) * 1.5)
      ctx.lineTo(wallX, ground); ctx.fill()
      ctx.fillStyle = '#26201c'
      for (let k = 0; k < 260; k++) {
        const x = wallX - Math.abs(rnd(-1, 1) * rnd()) * spread * 1.3
        ctx.fillRect(x, ground - rnd() * pileAt(x, H), 1.6, 2.6)
      }
      ctx.fillStyle = '#060504'
      for (const z of zs) {
        if (z.over) {
          z.ovy += 0.35; z.oy += z.ovy; z.ox += 1.2
          const y = wallTop + z.oy
          if (y > ground) Object.assign(z, mk(false))
          else ctx.fillRect(wallX + wallW + z.ox, y, 3, 6)
          continue
        }
        z.ph += 0.4
        const surf = pileAt(z.x, H)
        z.x += z.v * (1 - Math.min(0.6, (surf / wallH) * 0.6))
        if (z.x >= wallX - 2) {
          if (spilling && Math.random() < 0.5) { z.over = true; z.oy = 0; z.ovy = rnd(-2, 0); z.ox = rnd(0, 6); continue }
          z.x = wallX - rnd(4, spread * 0.6)
        }
        const y = ground - pileAt(z.x, H) - Math.abs(Math.sin(z.ph)) * 2
        const sway = Math.sin(z.ph) * 1.2
        ctx.fillRect(z.x, y - 7, 3, 7)
        ctx.fillRect(z.x + 0.4 + sway, y - 10, 2.2, 2.4)
        ctx.fillRect(z.x + 2.4, y - 7 + sway, 3, 1.4)
      }
      if (u > 0.94) { ctx.globalAlpha = (u - 0.94) / 0.06; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1 }
      if (u < 0.02) for (const z of zs) { z.over = false; if (z.x > wallX - spread) z.x = rnd(-w * 0.2, wallX - spread) }
      for (const hl of helis) {
        ctx.fillStyle = '#050403'
        ctx.beginPath(); ctx.ellipse(hl.x, hl.y, 16, 6, 0, 0, TAU); ctx.fill()
        ctx.fillRect(hl.x - 38, hl.y - 2, 26, 2.5)
        ctx.fillRect(hl.x - 40, hl.y - 7, 3, 8)
        ctx.fillRect(hl.x - 8, hl.y + 6, 18, 1.5)
        ctx.globalAlpha = 0.5
        ctx.fillRect(hl.x - 30 + Math.sin(t * 2.3) * 4, hl.y - 9, 60, 1.4)
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = t % 30 < 4 ? 1 : 0.15
        dot(ctx, glow('255,40,30'), hl.x - 38, hl.y - 6, 6)
        ctx.globalAlpha = 0.8
        dot(ctx, lightS, hl.x + 2, hl.y + 6, 7)
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 1
      }
      ctx.fillStyle = 'rgba(200,190,180,0.5)'
      for (const a of ash) {
        a.y += a.v; a.x += Math.sin(t * 0.02 + a.p) * 0.4 + 0.2
        if (a.y > h) { a.y = -4; a.x = rnd(w) }
        ctx.fillRect(a.x, a.y, 1.4, 1.4)
      }
      grain(ctx, w, h)
    },
  }
}

export function renderSeries8(theme, animations) {
  const L = (setup) => <CanvasLayer animate={animations} setup={setup} />
  switch (theme) {
    case 'massacre':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="tx-sky" />
          <div className="tx-sun" />
          <svg className="tx-far" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice">
            <path d="M1180 300 V250 L1218 226 L1256 250 V300 Z M1172 300 V262 H1270 V300 Z M1236 232 h6 v-14 h-6 Z" />
            <rect x="1206" y="270" width="8" height="8" className="win" />
            <path d="M1330 300 L1338 222 h3 l8 78 Z" />
            <g className="tx-mill"><g className="blades">{Array.from({ length: 12 }, (_, i) => <rect key={i} x="-1.4" y="-20" width="2.8" height="18" transform={`rotate(${i * 30})`} />)}<circle r="3" /></g></g>
            <path d="M260 300 C262 260 258 240 250 214 M250 214 C236 200 230 190 226 176 M252 230 C270 214 286 206 300 186 M262 250 C276 246 292 236 304 222 M248 222 C240 214 228 212 214 208 M286 206 C292 196 292 188 288 178" className="tree" />
          </svg>
          {L(texasDawnSetup)}
          <div className="tx-leak" />
          <div className="tx-flash" />
          <div className="tx-vignette" />
        </div>
      )
    case 'interstellar':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="is-nebula" />
          {L(gargantuaSetup)}
          <div className="is-flare" />
          <Endurance />
          <div className="is-vignette" />
        </div>
      )
    case 'topgun':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="tg-sun" />
          <div className="tg-flare" />
          <div className="tg-sea" />
          <svg className="tg-island" viewBox="0 0 400 300" preserveAspectRatio="xMaxYMax meet">
            <path d="M120 300 V150 h40 V110 h24 V70 h8 V40 h4 V70 h20 V110 h30 V150 h60 V300 Z" />
            <path d="M194 40 V8 M184 20 h22 M216 60 l34 -10 M150 120 h-40" className="mast" />
            <rect x="170" y="126" width="80" height="6" className="lit" />
            <circle cx="196" cy="8" r="3" className="beacon" />
          </svg>
          {L(flightDeckSetup)}
          <div className="tg-grade" />
        </div>
      )
    case 'goodfellas':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="gf-wall" />
          <div className="gf-sconces"><i /><i /><i /><i /><i /><i /></div>
          <div className="gf-sign">
            <span className="bulbs" />
            <span className="word">Copacabana</span>
          </div>
          {L(copaSetup)}
          <div className="gf-vignette" />
        </div>
      )
    case 'legend':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          {L(legendSetup)}
          <div className="lg-vignette" />
        </div>
      )
    case 'wwz':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="wz-sky" />
          {L(wwzSetup)}
          <div className="wz-alarm" />
          <div className="wz-vignette" />
        </div>
      )
    default:
      return null
  }
}
