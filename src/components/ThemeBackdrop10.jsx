import CanvasLayer from './CanvasLayer'
import { glow, dot, grainLayer } from './ThemeBackdrop8'

// Série 10 : Sunshine (Danny Boyle, 2007) — le Soleil qui remplit l'écran,
// l'Icarus II à contre-jour derrière son immense bouclier doré.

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
    default:
      return null
  }
}
