import CanvasLayer from './CanvasLayer'

// Série 8 : Massacre à la tronçonneuse, Interstellar, Top Gun, Les Affranchis,
// Je suis une légende, World War Z.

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

// Grain de pellicule : petite texture de bruit régénérée, étirée sur l'écran
function makeGrain(N = 128) {
  const off = document.createElement('canvas')
  off.width = off.height = N
  const g = off.getContext('2d')
  const img = g.createImageData(N, N)
  return {
    canvas: off,
    refresh(warm) {
      const d = img.data
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0
        d[i] = v; d[i + 1] = warm ? v * 0.85 : v; d[i + 2] = warm ? v * 0.6 : v; d[i + 3] = Math.random() < 0.5 ? 40 : 0
      }
      g.putImageData(img, 0, 0)
    },
  }
}

// ═════════════ Massacre à la tronçonneuse : chaleur, mouches, grain 16 mm ═════════════
function texasSetup(ctx, w, h) {
  const grain = makeGrain()
  const dust = glow('255,190,110')
  const motes = Array.from({ length: Math.round(Math.min(90, w / 12)) }, () => ({ x: rnd(w), y: rnd(h * 0.3, h), r: rnd(1, 3.2), v: rnd(0.1, 0.45), p: rnd(TAU) }))
  const flies = Array.from({ length: 9 }, () => ({ x: rnd(w), y: rnd(h * 0.45, h * 0.9), vx: 0, vy: 0 }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const m of motes) {
        m.x += m.v + Math.sin(t * 0.02 + m.p) * 0.3
        m.y += Math.cos(t * 0.015 + m.p) * 0.25
        if (m.x > w + 10) { m.x = -10; m.y = rnd(h * 0.3, h) }
        ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 0.05 + m.p)
        dot(ctx, dust, m.x, m.y, m.r * 3)
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      ctx.fillStyle = '#120804'
      for (const f of flies) {
        f.vx = f.vx * 0.86 + rnd(-1.6, 1.6)
        f.vy = f.vy * 0.86 + rnd(-1.6, 1.6)
        f.x += f.vx; f.y += f.vy
        if (f.x < 0 || f.x > w) f.vx *= -1
        if (f.y < h * 0.35 || f.y > h) f.vy *= -1
        ctx.fillRect(f.x, f.y, 2.2, 2.2)
        ctx.fillStyle = 'rgba(40,30,20,0.35)'
        ctx.fillRect(f.x - 1.5, f.y - 1.2, 1.6, 1)
        ctx.fillRect(f.x + 2, f.y - 1.2, 1.6, 1)
        ctx.fillStyle = '#120804'
      }
      // Grain 16 mm
      if (t % 2 === 0) grain.refresh(true)
      ctx.globalAlpha = 0.32
      const ox = (t * 37) % 128, oy = (t * 53) % 128
      for (let gx = -ox; gx < w; gx += 128) for (let gy = -oy; gy < h; gy += 128) ctx.drawImage(grain.canvas, gx, gy)
      // Rayures et poussières de pellicule
      if (Math.random() < 0.18) {
        ctx.globalAlpha = rnd(0.12, 0.3)
        ctx.fillStyle = Math.random() < 0.5 ? '#000' : '#fff3d0'
        ctx.fillRect(rnd(w), 0, 1, h)
      }
      if (Math.random() < 0.12) {
        ctx.globalAlpha = 0.5
        ctx.fillStyle = '#000'
        ctx.beginPath(); ctx.arc(rnd(w), rnd(h), rnd(1, 4), 0, TAU); ctx.fill()
      }
      ctx.globalAlpha = 1
    },
  }
}

function Leatherface() {
  return (
    <svg className="tx-dancer" viewBox="0 0 200 260" aria-hidden="true">
      <g className="tx-spin">
        {/* jambes */}
        <path d="M86 258 L92 186 L102 186 L98 258 Z M118 258 L112 186 L102 186 L108 258 Z" />
        {/* tablier + corps massif */}
        <path d="M76 120 C74 100 84 88 100 88 C116 88 128 100 126 120 L132 192 C120 198 84 198 70 192 Z" />
        <path d="M84 126 L118 126 L122 196 L80 196 Z" className="apron" />
        {/* tête, cheveux */}
        <path d="M88 70 C86 54 94 44 102 44 C112 44 118 54 116 70 C116 82 110 90 102 90 C94 90 88 82 88 70 Z" />
        <path d="M86 62 C84 46 96 36 104 38 C116 40 120 52 118 64 L114 58 L110 64 L106 56 L100 64 L96 56 L92 64 Z" className="hair" />
        {/* bras levés + tronçonneuse */}
        <g className="tx-arms">
          <path d="M80 104 C68 90 62 70 66 48 L74 46 C74 66 80 84 90 96 Z" />
          <path d="M122 104 C132 90 138 72 136 52 L128 50 C128 68 122 84 112 96 Z" />
          <g className="tx-saw">
            <rect x="58" y="22" width="86" height="26" rx="5" />
            <path d="M144 28 H196 C200 28 200 42 196 42 H144 Z" className="bar" />
            <path d="M146 26 h50 M146 44 h50" className="chain" />
            <circle cx="70" cy="35" r="5" className="pull" />
          </g>
          <g className="tx-smoke">{[0, 1, 2].map((i) => <circle key={i} cx="62" cy="40" r="6" style={{ animationDelay: `${-i * 0.5}s` }} />)}</g>
        </g>
      </g>
    </svg>
  )
}

// ═════════════ Interstellar : Gargantua ═════════════
function gargantuaSetup(ctx, w, h) {
  const cx = w * 0.5, cy = h * (w > h ? 0.44 : 0.4)
  const R = Math.min(w, h) * (w > h ? 0.14 : 0.18)
  const stars = Array.from({ length: Math.round(Math.min(520, (w * h) / 2600)) }, () => {
    const a = rnd(TAU), r = Math.sqrt(Math.random()) * Math.hypot(w, h) * 0.6
    return { a, r, s: rnd(0.4, 1.6), tw: rnd(TAU), c: Math.random() < 0.2 ? '#ffd9b0' : Math.random() < 0.3 ? '#bcd0ff' : '#ffffff' }
  })
  const N = Math.round(Math.min(1100, w * 1.1))
  const parts = Array.from({ length: N }, () => {
    const rr = R * (1.35 + Math.pow(Math.random(), 1.6) * 2.4)
    return { rr, a: rnd(TAU), s: rnd(0.6, 1.8), b: rnd(0.5, 1) }
  })
  const warm = glow('255,196,130')
  const hot = glow('255,240,215')
  let rot = 0
  const tilt = -0.06
  const cosT = Math.cos(tilt), sinT = Math.sin(tilt)
  const place = (x, y) => [cx + x * cosT - y * sinT, cy + x * sinT + y * cosT]
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      rot += 0.00025
      // étoiles déviées par la gravité (anneau d'Einstein)
      for (const s of stars) {
        s.tw += 0.04
        const a = s.a + rot
        let r = s.r
        if (r < R * 0.9) continue
        r = r + (R * R * 1.4) / r
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r
        if (x < 0 || x > w || y < 0 || y > h) continue
        ctx.globalAlpha = 0.45 + 0.4 * Math.sin(s.tw)
        ctx.fillStyle = s.c
        ctx.fillRect(x, y, s.s, s.s)
      }
      ctx.globalAlpha = 1
      // halo
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.5
      dot(ctx, warm, cx, cy, R * 4.2)
      // disque : moitié arrière (derrière le trou)
      ctx.save()
      ctx.translate(cx, cy); ctx.rotate(tilt); ctx.scale(1, 0.13)
      const dg = ctx.createRadialGradient(0, 0, R * 1.2, 0, 0, R * 4)
      dg.addColorStop(0, 'rgba(255,236,200,0.95)'); dg.addColorStop(0.25, 'rgba(255,170,90,0.6)'); dg.addColorStop(1, 'rgba(255,120,40,0)')
      ctx.globalAlpha = 0.9
      ctx.fillStyle = dg
      ctx.beginPath(); ctx.arc(0, 0, R * 4, Math.PI, TAU); ctx.fill()
      ctx.restore()
      for (const p of parts) {
        p.a += (0.011 * Math.pow(R * 1.35 / p.rr, 1.5))
        const sa = Math.sin(p.a)
        if (sa > 0) continue
        const ca = Math.cos(p.a)
        const [x, y] = place(ca * p.rr, sa * p.rr * 0.13)
        ctx.globalAlpha = p.b * (0.55 + 0.45 * -ca) * 0.8
        ctx.fillStyle = '#ffd8a8'
        ctx.fillRect(x, y, p.s, p.s * 0.7)
      }
      // image lentillée du disque arrière : l'arc au-dessus et en dessous du trou
      ctx.save()
      ctx.translate(cx, cy); ctx.rotate(tilt)
      for (const [scaleY, alpha] of [[1, 0.95], [-0.82, 0.45]]) {
        ctx.save(); ctx.scale(1, scaleY)
        const lg = ctx.createRadialGradient(0, 0, R * 1.02, 0, 0, R * 1.75)
        lg.addColorStop(0, `rgba(255,246,225,${alpha})`); lg.addColorStop(0.18, `rgba(255,190,110,${alpha * 0.75})`); lg.addColorStop(1, 'rgba(255,120,40,0)')
        ctx.fillStyle = lg
        ctx.beginPath(); ctx.arc(0, 0, R * 1.75, Math.PI * 1.02, Math.PI * 1.98); ctx.arc(0, 0, R * 1.02, Math.PI * 1.98, Math.PI * 1.02, true); ctx.fill()
        ctx.restore()
      }
      ctx.restore()
      for (const p of parts) {
        const ca = Math.cos(p.a)
        const rl = R * 1.06 + (p.rr - R * 1.35) * 0.2
        const up = Math.sin(p.a) < 0
        const ang = Math.PI + ((ca + 1) / 2) * Math.PI
        const [x, y] = place(-Math.cos(ang) * rl, (up ? 1 : -0.82) * Math.sin(ang) * rl)
        if (!up && p.b < 0.75) continue
        ctx.globalAlpha = p.b * (up ? 0.6 : 0.3) * (0.5 + 0.5 * -ca)
        ctx.fillStyle = '#fff0d8'
        ctx.fillRect(x, y, p.s * 0.8, p.s * 0.8)
      }
      // l'ombre du trou noir
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      const sh = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.04)
      sh.addColorStop(0, '#000'); sh.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = sh
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.04, 0, TAU); ctx.fill()
      // anneau de photons
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = 'rgba(255,240,215,0.85)'
      ctx.lineWidth = 1.4
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.035, 0, TAU); ctx.stroke()
      // disque : moitié avant (devant le trou)
      ctx.save()
      ctx.translate(cx, cy); ctx.rotate(tilt); ctx.scale(1, 0.13)
      ctx.globalAlpha = 0.95
      ctx.fillStyle = dg
      ctx.beginPath(); ctx.arc(0, 0, R * 4, 0, Math.PI); ctx.arc(0, 0, R * 1.25, Math.PI, 0, true); ctx.fill()
      ctx.restore()
      for (const p of parts) {
        const sa = Math.sin(p.a)
        if (sa <= 0) continue
        const ca = Math.cos(p.a)
        const [x, y] = place(ca * p.rr, sa * p.rr * 0.13)
        // effet Doppler : le côté qui s'approche est plus brillant
        ctx.globalAlpha = p.b * (0.55 + 0.45 * -ca)
        ctx.fillStyle = ca < 0 ? '#fff4e0' : '#ffb070'
        ctx.fillRect(x, y, p.s, p.s * 0.7)
      }
      ctx.globalAlpha = 0.35
      dot(ctx, hot, place(-R * 1.6, 0)[0], place(-R * 1.6, 0)[1], R * 0.9)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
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

// ═════════════ Top Gun : décollages au coucher du soleil ═════════════
function drawJet(ctx, x, y, s, ang, burner, t) {
  ctx.save()
  ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s)
  if (burner > 0) {
    ctx.globalCompositeOperation = 'lighter'
    const len = 26 + Math.sin(t * 0.9) * 4
    const fg = ctx.createLinearGradient(-30, 0, -30 - len, 0)
    fg.addColorStop(0, `rgba(255,240,200,${burner})`); fg.addColorStop(0.35, `rgba(255,150,60,${burner * 0.8})`); fg.addColorStop(1, 'rgba(255,90,20,0)')
    ctx.fillStyle = fg
    ctx.beginPath(); ctx.moveTo(-30, -3.5); ctx.lineTo(-30 - len, 0); ctx.lineTo(-30, 3.5); ctx.fill()
    ctx.globalCompositeOperation = 'source-over'
  }
  ctx.fillStyle = '#140904'
  ctx.beginPath()
  ctx.moveTo(40, 0)
  ctx.lineTo(26, -3.2); ctx.lineTo(14, -4.6); ctx.lineTo(8, -8); ctx.lineTo(0, -8.5); // verrière
  ctx.lineTo(-10, -6); ctx.lineTo(-22, -7); ctx.lineTo(-28, -20); ctx.lineTo(-34, -20); ctx.lineTo(-33, -6) // dérive
  ctx.lineTo(-31, -4); ctx.lineTo(-31, 4); ctx.lineTo(-18, 5); ctx.lineTo(10, 4.5); ctx.lineTo(28, 3)
  ctx.closePath(); ctx.fill()
  // aile en flèche
  ctx.beginPath(); ctx.moveTo(6, 1); ctx.lineTo(-16, 15); ctx.lineTo(-22, 15); ctx.lineTo(-12, 1); ctx.fill()
  // stabilisateur
  ctx.beginPath(); ctx.moveTo(-22, 3); ctx.lineTo(-34, 9); ctx.lineTo(-37, 9); ctx.lineTo(-30, 2); ctx.fill()
  ctx.restore()
}

function topgunSetup(ctx, w, h) {
  const deckY = h - 80 * Math.max(w / 1000, (h * 0.3) / 220) // pont du porte-avions (SVG en bas)
  const sea = h * 0.66
  const sparkle = glow('255,220,150')
  const steamS = glow('255,225,200')
  const glints = Array.from({ length: 70 }, () => ({ x: rnd(-0.12, 0.12), y: rnd(0, 1), p: rnd(TAU) }))
  const steam = []
  const jets = []
  let t = 0, nextLaunch = 60, nextPass = 10
  const sunX = w * 0.62
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // reflets du soleil sur la mer
      ctx.globalCompositeOperation = 'lighter'
      for (const g of glints) {
        const yy = sea + g.y * (h - sea)
        const spread = 0.04 + g.y * 0.22
        const xx = sunX + g.x / 0.12 * spread * w
        ctx.globalAlpha = Math.max(0, Math.sin(t * 0.08 + g.p)) * (0.7 - g.y * 0.4)
        ctx.drawImage(sparkle, xx - 10 - g.y * 14, yy - 2, 20 + g.y * 28, 4)
      }
      ctx.globalAlpha = 1
      // catapulte : décollage
      if (--nextLaunch <= 0) {
        nextLaunch = rnd(200, 300)
        jets.push({ kind: 'launch', x: w * 0.04, y: deckY - 6, v: 0.6, a: 0, s: Math.max(0.9, w / 900), life: 0 })
        for (let k = 0; k < 26; k++) steam.push({ x: w * 0.04 + rnd(0, w * 0.22), y: deckY - rnd(0, 6), r: rnd(6, 18), vx: rnd(-0.2, 0.4), vy: rnd(-0.6, -0.2), life: 1 })
      }
      // patrouille qui passe au loin
      if (--nextPass <= 0) {
        nextPass = rnd(260, 400)
        const dir = Math.random() < 0.5 ? 1 : -1
        const y0 = rnd(h * 0.14, h * 0.34), s = Math.max(0.45, w / 2200)
        for (let k = 0; k < 4; k++) jets.push({ kind: 'pass', x: dir > 0 ? -80 - k * 40 * s * 2 : w + 80 + k * 40 * s * 2, y: y0 + k * 12 * s * 2 * (k % 2 ? 1 : -0.4), v: dir * rnd(4.2, 4.6), a: 0, s, dir, life: 0 })
      }
      // vapeur
      ctx.globalCompositeOperation = 'source-over'
      for (let i = steam.length - 1; i >= 0; i--) {
        const p = steam[i]
        p.x += p.vx; p.y += p.vy; p.r += 0.35; p.life -= 0.008
        if (p.life <= 0) { steam.splice(i, 1); continue }
        ctx.globalAlpha = p.life * 0.4
        dot(ctx, steamS, p.x, p.y, p.r)
      }
      ctx.globalAlpha = 1
      for (let i = jets.length - 1; i >= 0; i--) {
        const j = jets[i]
        j.life++
        if (j.kind === 'launch') {
          if (j.x < w * 0.3) { j.v = Math.min(14, j.v * 1.11 + 0.25) } else { j.a = Math.max(-0.42, j.a - 0.012); j.v = Math.min(16, j.v + 0.08) }
          j.x += Math.cos(j.a) * j.v; j.y += Math.sin(j.a) * j.v
          drawJet(ctx, j.x, j.y, j.s, j.a, 1, t)
          // traînée de chaleur
          ctx.globalCompositeOperation = 'lighter'
          ctx.globalAlpha = 0.25
          dot(ctx, sparkle, j.x - Math.cos(j.a) * 50 * j.s, j.y - Math.sin(j.a) * 50 * j.s, 20 * j.s)
          ctx.globalCompositeOperation = 'source-over'
          ctx.globalAlpha = 1
        } else {
          j.x += j.v
          ctx.save()
          if (j.dir < 0) { ctx.translate(j.x, j.y); ctx.scale(-1, 1); ctx.translate(-j.x, -j.y) }
          // traînées de condensation
          ctx.strokeStyle = 'rgba(255,230,200,0.22)'
          ctx.lineWidth = 1.2
          ctx.beginPath(); ctx.moveTo(j.x - 32 * j.s, j.y); ctx.lineTo(j.x - 32 * j.s - Math.min(j.life * 4, 260), j.y); ctx.stroke()
          drawJet(ctx, j.x, j.y, j.s, 0, 0.5, t)
          ctx.restore()
        }
        if (j.x < -400 || j.x > w + 400 || j.y < -200) jets.splice(i, 1)
      }
    },
  }
}

// ═════════════ Les Affranchis : fumée de cigarette et lumières floues ═════════════
function smokeSetup(ctx, w, h) {
  const bokeh = Array.from({ length: Math.round(Math.min(26, w / 50)) }, () => ({
    x: rnd(w), y: rnd(h * 0.05, h * 0.6), r: rnd(12, 42), v: rnd(0.05, 0.2) * (Math.random() < 0.5 ? -1 : 1), p: rnd(TAU),
    c: Math.random() < 0.6 ? '255,170,80' : Math.random() < 0.5 ? '255,60,50' : '255,230,170',
  }))
  const puff = glow('210,205,200')
  const wisps = []
  const src = () => [w * (w > h ? 0.78 : 0.74), h * (w > h ? 0.74 : 0.8)]
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const b of bokeh) {
        b.x += b.v; b.p += 0.02
        if (b.x < -60) b.x = w + 60
        if (b.x > w + 60) b.x = -60
        ctx.globalAlpha = 0.16 + 0.08 * Math.sin(b.p)
        dot(ctx, glow(b.c), b.x, b.y, b.r)
      }
      ctx.globalCompositeOperation = 'source-over'
      // fumée qui ondule
      const [sx, sy] = src()
      if (t % 2 === 0) wisps.push({ x: sx, y: sy, r: 3, life: 1, ph: t * 0.05, sway: rnd(0.6, 1.4) })
      for (let i = wisps.length - 1; i >= 0; i--) {
        const p = wisps[i]
        const age = 1 - p.life
        p.y -= 0.9 + age * 0.6
        p.x = sx + Math.sin(p.ph + age * 7) * age * 60 * p.sway + age * age * 40
        p.r += 0.12 + age * 0.22
        p.life -= 0.0045
        if (p.life <= 0) { wisps.splice(i, 1); continue }
        ctx.globalAlpha = Math.min(0.07, p.life * 0.1) * (age < 0.05 ? age * 20 : 1)
        dot(ctx, puff, p.x, p.y, p.r * 1.6)
      }
      // braise de la cigarette
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 0.07)
      dot(ctx, glow('255,110,40'), sx, sy + 3, 7)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    },
  }
}

// ═════════════ Je suis une légende : Manhattan abandonnée, du jour à la nuit ═════════════
function legendSetup(ctx, w, h) {
  const PERIOD = 2700 // ≈ 90 s à 30 i/s
  const horizon = h * 0.72
  // Skyline dessinée une fois (silhouette + végétation)
  const bld = new Path2D()
  const g = {
    set fillStyle(_) {},
    fillRect: (x, y, a, b) => bld.rect(x, y, a, b),
    beginPath() {},
    arc: (x, y, r) => { bld.moveTo(x + r, y); bld.arc(x, y, r, 0, TAU) },
    fill() {},
  }
  const windows = []
  let x = -10
  while (x < w + 10) {
    const bw = rnd(28, 70) * (w > h ? 1 : 0.7)
    const bh = rnd(0.18, 0.62) * horizon * (Math.random() < 0.15 ? 1.25 : 1)
    const top = horizon - bh
    g.fillStyle = '#000'
    g.fillRect(x, top, bw, bh)
    if (Math.random() < 0.3) { g.fillRect(x + bw * 0.3, top - bh * 0.12, bw * 0.4, bh * 0.12); g.fillRect(x + bw * 0.48, top - bh * 0.2, 2, bh * 0.08) }
    // lierre et arbres sur les toits
    g.fillStyle = '#000'
    for (let k = 0; k < bw / 7; k++) { g.beginPath(); g.arc(x + rnd(bw), top + rnd(-4, 6), rnd(3, 9), 0, TAU); g.fill() }
    for (let k = 0; k < 3; k++) { const vx = x + rnd(bw); g.fillRect(vx, top, rnd(1.5, 3), rnd(10, bh * 0.5)) }
    for (let wy = top + 8; wy < horizon - 6; wy += 11) for (let wx = x + 5; wx < x + bw - 6; wx += 9) if (Math.random() < 0.05) windows.push({ x: wx, y: wy, p: rnd(TAU), on: rnd(0.25, 1) })
    x += bw + rnd(0, 6)
  }
  const mkSky = (color) => {
    const c = document.createElement('canvas')
    c.width = Math.ceil(w); c.height = Math.ceil(horizon)
    const cg = c.getContext('2d')
    cg.fillStyle = color
    cg.fill(bld)
    return c
  }
  const sky = mkSky('#3a2814'), skyDark = mkSky('#04060a')
  const blades = Array.from({ length: Math.round(w / 3.2) }, () => ({ x: rnd(w), hgt: rnd(h * 0.06, h * 0.2), p: rnd(TAU), c: rnd(0.6, 1) }))
  const pollen = Array.from({ length: 60 }, () => ({ x: rnd(w), y: rnd(h * 0.3, h), p: rnd(TAU), r: rnd(1, 2.4) }))
  const birds = Array.from({ length: 7 }, (_, i) => ({ x: -40 - i * 18, y: h * 0.22 + (i % 3) * 10, p: rnd(TAU) }))
  const deer = []
  const mote = glow('255,225,160')
  const eye = glow('255,250,240')
  let t = rnd(PERIOD * 0.05, PERIOD * 0.3) | 0
  const lerp = (a, b, k) => a + (b - a) * k
  const mix = (c1, c2, k) => c1.map((v, i) => Math.round(lerp(v, c2[i], k)))
  // jour → couchant → nuit → aube
  const KEYS = [
    [0, [232, 196, 130], [255, 236, 190], 0],
    [0.3, [214, 120, 60], [255, 190, 120], 0.15],
    [0.45, [40, 40, 80], [120, 70, 90], 0.75],
    [0.55, [8, 12, 26], [24, 30, 56], 1],
    [0.82, [8, 12, 26], [24, 30, 56], 1],
    [0.92, [120, 110, 150], [255, 170, 130], 0.35],
    [1, [232, 196, 130], [255, 236, 190], 0],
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
      // soleil qui descend puis remonte
      const sunU = u < 0.5 ? u / 0.5 : u > 0.9 ? (u - 0.9) / 0.1 - 1 : 2
      if (sunU < 1.2) {
        const sy = lerp(h * 0.2, horizon + 40, Math.max(0, sunU))
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.9 * (1 - night)
        dot(ctx, glow('255,210,140'), w * 0.3, sy, Math.min(w, h) * 0.32)
        ctx.globalAlpha = 1 - night * 0.8
        dot(ctx, glow('255,245,220'), w * 0.3, sy, Math.min(w, h) * 0.07)
        ctx.globalCompositeOperation = 'source-over'
      }
      // étoiles la nuit
      if (night > 0.3) {
        ctx.fillStyle = '#fff'
        for (let i = 0; i < 80; i++) { ctx.globalAlpha = (night - 0.3) * (0.4 + 0.4 * Math.sin(i * 7.3 + t * 0.03)); ctx.fillRect((i * 97.3) % w, (i * 53.7) % (horizon * 0.7), 1.2, 1.2) }
        ctx.globalAlpha = 1
      }
      // skyline teintée selon l'heure
      ctx.drawImage(sky, 0, 0)
      ctx.globalAlpha = night * 0.92
      ctx.drawImage(skyDark, 0, 0)
      ctx.globalAlpha = 1
      // rue : asphalte envahi d'herbe
      const rg = ctx.createLinearGradient(0, horizon, 0, h)
      rg.addColorStop(0, `rgba(${mix([60, 52, 30], [6, 8, 12], night)},1)`); rg.addColorStop(1, `rgba(${mix([22, 20, 10], [2, 3, 6], night)},1)`)
      ctx.fillStyle = rg
      ctx.fillRect(0, horizon, w, h - horizon)
      // yeux des infectés aux fenêtres, la nuit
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
      // oiseaux (le jour)
      if (night < 0.5) {
        ctx.strokeStyle = 'rgba(20,14,8,0.75)'; ctx.lineWidth = 1.3
        for (const b of birds) {
          b.x += 1.3; b.p += 0.25
          if (b.x > w + 40) b.x = -40 - rnd(300)
          const f = Math.sin(b.p) * 4
          ctx.beginPath(); ctx.moveTo(b.x - 6, b.y - f); ctx.lineTo(b.x, b.y); ctx.lineTo(b.x + 6, b.y - f); ctx.stroke()
        }
      }
      // cerfs qui traversent Times Square
      if (night < 0.4 && deer.length === 0 && Math.random() < 0.004) {
        const s = Math.max(0.7, w / 1100)
        for (let k = 0; k < 4; k++) deer.push({ x: -60 - k * rnd(40, 70) * s, y: horizon + rnd(8, 30) * s, s: s * rnd(0.85, 1.1), p: rnd(TAU) })
      }
      ctx.fillStyle = `rgba(${mix([30, 20, 10], [2, 2, 4], night)},1)`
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
      // herbes hautes au premier plan
      ctx.strokeStyle = `rgba(${mix([58, 50, 18], [4, 6, 8], night)},1)`
      ctx.lineWidth = 1.6
      ctx.beginPath()
      for (const b of blades) {
        const sway = Math.sin(t * 0.03 + b.p + b.x * 0.004) * 10 * b.c
        ctx.moveTo(b.x, h)
        ctx.quadraticCurveTo(b.x + sway * 0.3, h - b.hgt * 0.5, b.x + sway, h - b.hgt)
      }
      ctx.stroke()
      // pollen dans la lumière
      if (night < 0.7) {
        ctx.globalCompositeOperation = 'lighter'
        for (const p of pollen) {
          p.x += 0.25 + Math.sin(t * 0.01 + p.p) * 0.3; p.y += Math.cos(t * 0.013 + p.p) * 0.2
          if (p.x > w) p.x = 0
          ctx.globalAlpha = (0.35 + 0.3 * Math.sin(t * 0.05 + p.p)) * (1 - night)
          dot(ctx, mote, p.x, p.y, p.r * 3)
        }
        ctx.globalCompositeOperation = 'source-over'
        ctx.globalAlpha = 1
      }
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
  const CYCLE = 1500 // ≈ 50 s
  const N = Math.round(Math.min(900, w * 0.9))
  const spread = w * 0.28
  const mk = (cold) => ({ x: cold ? rnd(-w * 0.2, wallX) : rnd(-w * 0.25, -10), v: rnd(1.4, 3.2), ph: rnd(TAU), over: false, oy: 0, ovy: 0, ox: 0 })
  const zs = Array.from({ length: N }, () => mk(true))
  const lightS = glow('255,240,210')
  const fire = glow('255,120,40')
  const helis = [0, 1].map((i) => ({ x: w * (0.25 + i * 0.45), y: h * (0.14 + i * 0.07), p: rnd(TAU), sp: rnd(0.004, 0.007) }))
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
      // lueurs d'incendies à l'horizon
      ctx.globalCompositeOperation = 'lighter'
      for (let k = 0; k < 5; k++) { ctx.globalAlpha = 0.18 + 0.08 * Math.sin(t * 0.05 + k * 2); dot(ctx, fire, w * (0.08 + k * 0.11), ground - 10, 90 + k * 12) }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      // projecteurs des hélicoptères
      for (const hl of helis) {
        hl.p += hl.sp
        hl.x += Math.sin(hl.p) * 0.6
        hl.y += Math.cos(hl.p * 1.3) * 0.15
        const tx = wallX - spread * 0.4 + Math.sin(hl.p * 3) * spread * 0.6
        const beam = ctx.createLinearGradient(hl.x, hl.y, tx, ground)
        beam.addColorStop(0, 'rgba(255,245,220,0.32)'); beam.addColorStop(1, 'rgba(255,245,220,0.04)')
        ctx.fillStyle = beam
        ctx.beginPath(); ctx.moveTo(hl.x - 2, hl.y + 6); ctx.lineTo(tx - 60, ground); ctx.lineTo(tx + 60, ground); ctx.lineTo(hl.x + 2, hl.y + 6); ctx.fill()
      }
      // le mur
      const wallTop = ground - wallH
      const wg = ctx.createLinearGradient(wallX, 0, wallX + wallW, 0)
      wg.addColorStop(0, '#5a4c3e'); wg.addColorStop(0.35, '#3a3028'); wg.addColorStop(1, '#14100c')
      ctx.fillStyle = wg
      ctx.fillRect(wallX, wallTop, wallW, wallH)
      ctx.fillStyle = 'rgba(0,0,0,0.35)'
      for (let y = wallTop + 14; y < ground; y += 14) ctx.fillRect(wallX, y, wallW, 1.5)
      for (let k = 0; k < wallW / 12; k++) ctx.fillRect(wallX + k * 12, wallTop - 7, 7, 7) // créneaux
      // Jérusalem derrière le mur
      const cw = w - wallX - wallW
      for (let k = 0; k < 9; k++) {
        const bx = wallX + wallW + (k * cw) / 9, bw = cw / 9 - 3, bt = wallTop + wallH * 0.25 - ((k * 53) % 70)
        ctx.fillStyle = '#16110d'
        ctx.fillRect(bx, bt, bw, ground - bt)
        if (k === 4) { ctx.beginPath(); ctx.arc(bx + bw / 2, bt, bw / 2, Math.PI, 0); ctx.fill() }
        ctx.fillStyle = 'rgba(255,190,110,0.35)'
        for (let wy = bt + 8; wy < ground - 8; wy += 12) for (let wx = bx + 4; wx < bx + bw - 4; wx += 9) if (((wx * 7 + wy * 3) | 0) % 5 === 0) ctx.fillRect(wx, wy, 3, 4)
      }
      // la pile
      ctx.fillStyle = '#0d0a08'
      ctx.beginPath(); ctx.moveTo(wallX - spread * 1.6, ground)
      for (let x = wallX - spread * 1.6; x <= wallX; x += 6) ctx.lineTo(x, ground - pileAt(x, H) + Math.sin(x * 0.3 + t * 0.4) * 1.5)
      ctx.lineTo(wallX, ground); ctx.fill()
      // texture grouillante de la pile
      ctx.fillStyle = '#2a2018'
      for (let k = 0; k < 260; k++) {
        const x = wallX - Math.abs(rnd(-1, 1) * rnd()) * spread * 1.3
        const y = ground - rnd() * pileAt(x, H)
        ctx.fillRect(x, y, 1.6, 2.6)
      }
      // la foule qui court
      ctx.fillStyle = '#070504'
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
        z.x += z.v * (1 - Math.min(0.6, surf / wallH * 0.6))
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
      // fin de cycle : le mur cède à la marée, fondu
      if (u > 0.94) { ctx.globalAlpha = (u - 0.94) / 0.06; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1 }
      if (u < 0.02) for (const z of zs) { z.over = false; if (z.x > wallX - spread) z.x = rnd(-w * 0.2, wallX - spread) }
      // hélicoptères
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
    },
  }
}

export function renderSeries8(theme, animations) {
  const L = (setup, props = {}) => <CanvasLayer animate={animations} setup={setup} {...props} />
  switch (theme) {
    case 'massacre':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="tx-sun" />
          <div className="tx-haze" />
          <svg className="tx-farm" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice">
            <path d="M0 300 V262 C200 256 400 266 600 258 C800 252 1000 262 1200 256 C1400 252 1500 258 1600 254 V300 Z" />
            <g className="house">
              <path d="M1020 262 V176 L1110 120 L1200 176 V262 Z" />
              <path d="M1000 262 V206 H1220 V262 Z" />
              <path d="M996 206 L1110 186 L1224 206 Z" />
              <rect x="1150" y="132" width="14" height="40" />
              {[1040, 1080, 1140, 1180].map((x) => <rect key={x} x={x} y="216" width="2" height="46" className="post" />)}
              <rect x="1096" y="150" width="26" height="22" className="win" />
            </g>
            <path d="M1330 262 L1350 110 h6 l20 152 Z M1338 200 h32 M1342 160 h22" stroke="currentColor" strokeWidth="3" />
            <g className="tx-mill"><g className="blades">{Array.from({ length: 12 }, (_, i) => <rect key={i} x="-3" y="-48" width="6" height="44" transform={`rotate(${i * 30})`} />)}<circle r="6" /></g></g>
            <path d="M200 262 h4 v-30 h-4 Z M420 262 h3 v-24 h-3 Z M120 236 h340" stroke="currentColor" strokeWidth="2" />
          </svg>
          <Leatherface />
          <div className="tx-hooks">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ animationDelay: `${-i * 0.7}s` }} />)}</div>
          {L(texasSetup)}
          <div className="tx-flash" />
          <div className="tx-vignette" />
        </div>
      )
    case 'interstellar':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="is-nebula" />
          {L(gargantuaSetup)}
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
          {L(topgunSetup)}
          <svg className="tg-carrier" viewBox="0 0 1000 220" preserveAspectRatio="xMinYMax slice">
            <path d="M0 150 H1000 V160 L960 220 H0 Z" />
            <path d="M0 140 H1000 V150 H0 Z" className="deck" />
            <path d="M640 140 V70 h30 V50 h12 V30 h4 V50 h16 V70 h26 V140 Z" />
            <path d="M684 30 V6 M676 14 h18 M698 40 l20 -6" stroke="currentColor" strokeWidth="2.5" />
            {[30, 220, 520, 860].map((x, i) => (
              <g key={x} className="crew" style={{ animationDelay: `${-i * 0.45}s` }} transform={`translate(${x} 140)`}>
                <rect x="-3" y="-22" width="6" height="14" /><circle cy="-26" r="3.5" /><rect x="-3" y="-8" width="2.4" height="8" /><rect x="0.6" y="-8" width="2.4" height="8" />
                <g className="arm"><rect x="2" y="-21" width="12" height="2.4" /><circle cx="15" cy="-20" r="2.2" className="wand" /></g>
              </g>
            ))}
            <path d="M0 146 H300" className="cat" />
          </svg>
          <div className="tg-grade" />
        </div>
      )
    case 'goodfellas':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="gf-wall" />
          {L(smokeSetup)}
          <div className="gf-sign">
            <span className="bulbs" />
            <span className="word">Copacabana</span>
          </div>
          <div className="gf-table" />
          <svg className="gf-props" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax meet">
            <g className="bottle">
              <path d="M70 250 C40 250 34 214 40 190 C46 168 60 160 64 140 V96 H82 V140 C86 160 100 168 106 190 C112 214 106 250 76 250 Z" className="glass" />
              <path d="M38 196 C48 236 60 248 74 250 C92 248 104 236 108 196 Z" className="straw" />
              <path d="M62 84 H84 V100 H62 Z" className="wax" /><path d="M62 98 C58 110 60 118 64 122 M84 96 C90 108 86 116 82 120" className="drip" />
              <rect x="69" y="52" width="8" height="34" rx="2" className="candle" />
              <path d="M73 50 C66 42 68 30 73 20 C78 30 80 42 73 50 Z" className="flame" />
            </g>
            <g className="wine">
              <path d="M190 250 H230 M210 250 V196 M188 140 C188 172 198 196 210 196 C222 196 232 172 232 140 Z" className="glass" />
              <path d="M190 160 C192 180 200 192 210 192 C220 192 228 180 230 160 Z" className="red" />
            </g>
            <ellipse cx="320" cy="244" rx="40" ry="10" className="tray" />
            <path d="M296 240 L338 222" className="cig" />
          </svg>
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
