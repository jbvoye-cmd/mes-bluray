import CanvasLayer from './CanvasLayer'

// Série 6 : le reste de la collection.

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
const dot = (ctx, s, x, y, r) => ctx.drawImage(s, x - r, y - r, r * 2, r * 2)

// ─── Outils génériques ───
const drift = ({ rgb, count, vx = 0, vy = 0, size, alpha, wobble = 0.4 }) => (ctx, w, h) => {
  const spr = glow(rgb)
  const n = Math.round(Math.min(count, (w * h) / 4500))
  const ps = Array.from({ length: n }, () => ({ x: rnd(w), y: rnd(h), s: rnd(size[0], size[1]), k: rnd(0.5, 1.5), ph: rnd(6) }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.02
      ctx.clearRect(0, 0, w, h)
      for (const p of ps) {
        p.x += vx * p.k + Math.sin(t * 2 + p.ph) * wobble
        p.y += vy * p.k
        if (p.y > h + 10) { p.y = -10; p.x = rnd(w) } else if (p.y < -10) { p.y = h + 10; p.x = rnd(w) }
        if (p.x > w + 10) p.x = -10; else if (p.x < -10) p.x = w + 10
        ctx.globalAlpha = alpha * (0.4 + p.k / 2.5)
        dot(ctx, spr, p.x, p.y, p.s)
      }
      ctx.globalAlpha = 1
    },
  }
}

// Bruit vidéo (vision nocturne, pellicule)
const noise = (rgb, alpha) => (ctx, w, h) => {
  const c = document.createElement('canvas')
  c.width = 160; c.height = 100
  const g = c.getContext('2d')
  const img = g.createImageData(160, 100)
  const [r, gg, b] = rgb.split(',').map(Number)
  return {
    draw(ctx, w, h) {
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random()
        img.data[i] = r * v; img.data[i + 1] = gg * v; img.data[i + 2] = b * v; img.data[i + 3] = 255 * alpha * v
      }
      g.putImageData(img, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(c, 0, 0, w, h)
    },
  }
}

// Gouttes sur une vitre
function glassRainSetup(ctx, w, h) {
  const drops = Array.from({ length: Math.round(Math.min(140, (w * h) / 9000)) }, () => ({ x: rnd(w), y: rnd(h), r: rnd(1.5, 4.5), v: 0, stuck: rnd(200) }))
  const streaks = Array.from({ length: Math.round(w / 6) }, () => ({ x: rnd(w), y: rnd(h), l: rnd(10, 22), v: rnd(10, 16) }))
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(190,200,210,0.12)'
      ctx.beginPath()
      for (const s of streaks) { s.y += s.v; if (s.y > h) { s.y = -20; s.x = rnd(w) } ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - 1, s.y - s.l) }
      ctx.stroke()
      for (const d of drops) {
        if (d.stuck > 0) d.stuck--
        else { d.v = Math.min(d.v + 0.08, 3 + d.r * 0.5); d.y += d.v; d.x += rnd(-0.3, 0.3) }
        if (d.y > h + 10) { d.y = rnd(-20, h * 0.6); d.x = rnd(w); d.v = 0; d.stuck = rnd(300) }
        const g = ctx.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.3, 0, d.x, d.y, d.r)
        g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(160,175,190,0.12)')
        ctx.fillStyle = g
        ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 0.85, d.r, 0, 0, Math.PI * 2); ctx.fill()
        if (d.v > 1) { ctx.fillStyle = 'rgba(200,210,220,0.08)'; ctx.fillRect(d.x - d.r * 0.3, d.y - 30, d.r * 0.6, 30) }
      }
    },
  }
}

// Balles traçantes
const tracers = (cols, dir = 'up') => (ctx, w, h) => {
  let bs = []
  const flak = glow('255,190,110')
  let flashes = []
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      if (Math.random() < 0.18) {
        if (dir === 'up') { const x = rnd(w); bs.push({ x, y: h, vx: rnd(-3, 3), vy: rnd(-16, -10), c: pick(cols), life: 1 }) }
        else { const ltr = Math.random() < 0.5; bs.push({ x: ltr ? -20 : w + 20, y: rnd(h * 0.3, h * 0.85), vx: (ltr ? 1 : -1) * rnd(18, 26), vy: rnd(-1, 1), c: pick(cols), life: 1 }) }
      }
      if (dir === 'up' && Math.random() < 0.02) flashes.push({ x: rnd(w), y: rnd(h * 0.1, h * 0.5), a: 1, r: rnd(30, 70) })
      ctx.lineWidth = 2
      for (const b of bs) {
        b.x += b.vx; b.y += b.vy; b.life -= 0.012
        ctx.strokeStyle = `rgba(${b.c},${Math.max(0, b.life)})`
        ctx.shadowColor = `rgb(${b.c})`; ctx.shadowBlur = 8
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 2.2, b.y - b.vy * 2.2); ctx.stroke()
      }
      ctx.shadowBlur = 0
      bs = bs.filter((b) => b.life > 0 && b.x > -60 && b.x < w + 60 && b.y > -60)
      for (const f of flashes) { ctx.globalAlpha = f.a * 0.8; dot(ctx, flak, f.x, f.y, f.r * (1.6 - f.a)); f.a -= 0.05 }
      ctx.globalAlpha = 1
      flashes = flashes.filter((f) => f.a > 0)
    },
  }
}

// ═════════ Evil Dead : course de la caméra entre les arbres ═════════
function treeRushSetup(ctx, w, h) {
  const trees = Array.from({ length: 40 }, () => ({ x: rnd(-1, 1), z: rnd(0.05, 1), wd: rnd(0.6, 1.4) }))
  const fog = glow('120,140,90')
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.01
      ctx.clearRect(0, 0, w, h)
      const cx = w / 2 + Math.sin(t * 1.3) * w * 0.08, hy = h * 0.55 + Math.sin(t * 3.1) * 8
      trees.sort((a, b) => b.z - a.z)
      for (const tr of trees) {
        tr.z -= 0.006
        if (tr.z < 0.03) { tr.z = 1; tr.x = rnd(-1, 1) }
        const s = 1 / tr.z
        const x = cx + tr.x * w * 0.25 * s, tw = 8 * s * tr.wd
        if (x < -tw * 2 || x > w + tw * 2) continue
        const a = Math.min(1, (1 - tr.z) * 1.4)
        ctx.fillStyle = `rgba(8,10,6,${a})`
        ctx.fillRect(x - tw / 2, hy - h * 2 * s, tw, h * 4 * s)
        if (s > 3) { ctx.strokeStyle = `rgba(8,10,6,${a})`; ctx.lineWidth = tw * 0.25; ctx.beginPath(); ctx.moveTo(x, hy - 40 * s); ctx.lineTo(x + 50 * s * (tr.x > 0 ? 1 : -1), hy - 80 * s); ctx.stroke() }
      }
      ctx.globalAlpha = 0.35
      dot(ctx, fog, cx, hy, Math.max(w, h) * 0.45)
      ctx.globalAlpha = 1
    },
  }
}

// ═════════ Destination finale : dominos qui tombent ═════════
function Dominoes() {
  return (
    <div className="fd-dominoes">
      {Array.from({ length: 28 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.16}s` }} />)}
    </div>
  )
}

// ═════════ Transformers : plaques mécaniques ═════════
function Plates() {
  return (
    <div className="tf-plates">
      {Array.from({ length: 48 }, (_, i) => <i key={i} style={{ animationDelay: `${(i * 37) % 23 / 3}s` }} />)}
    </div>
  )
}

// ═════════ 2012 : débris et secousses ═════════
function quakeSetup(ctx, w, h) {
  let rocks = []
  const dust = glow('180,140,100')
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      if (Math.random() < 0.25) rocks.push({ x: rnd(w), y: -20, vx: rnd(-1, 1), vy: rnd(2, 5), s: rnd(2, 9), rot: rnd(6), vr: rnd(-0.1, 0.1) })
      for (const r of rocks) {
        r.vy += 0.12; r.x += r.vx; r.y += r.vy; r.rot += r.vr
        ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.rot)
        ctx.fillStyle = 'rgba(40,28,20,0.85)'
        ctx.beginPath(); ctx.moveTo(-r.s, -r.s * 0.6); ctx.lineTo(r.s * 0.8, -r.s); ctx.lineTo(r.s, r.s * 0.7); ctx.lineTo(-r.s * 0.5, r.s); ctx.closePath(); ctx.fill()
        ctx.restore()
      }
      rocks = rocks.filter((r) => r.y < h + 30)
      ctx.globalAlpha = 0.12
      for (let i = 0; i < 5; i++) dot(ctx, dust, (i / 4) * w + Math.sin(t * 0.01 + i) * 60, h * 0.9, w * 0.25)
      ctx.globalAlpha = 1
    },
  }
}

// ═════════ Fast & Furious : traînées de lumière ═════════
function speedSetup(ctx, w, h) {
  const n = 120
  const ls = Array.from({ length: n }, () => ({ a: rnd(Math.PI * 2), d: rnd(0.02, 1), v: rnd(0.012, 0.03), c: pick(['255,90,40', '255,180,60', '80,160,255', '255,255,255']) }))
  return {
    draw(ctx, w, h) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)'
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'source-over'
      const cx = w / 2, cy = h * 0.55, R = Math.hypot(w, h) * 0.6
      ctx.lineCap = 'round'
      for (const l of ls) {
        const d0 = l.d * l.d, d1 = Math.min(1.2, (l.d + l.v * 4) ** 2)
        l.d += l.v * (0.4 + l.d)
        if (l.d > 1.1) { l.d = rnd(0.02, 0.1); l.a = rnd(Math.PI * 2) }
        ctx.strokeStyle = `rgba(${l.c},${0.25 + l.d * 0.6})`
        ctx.lineWidth = 0.5 + l.d * 3
        const ca = Math.cos(l.a), sa = Math.sin(l.a) * 0.55
        ctx.beginPath(); ctx.moveTo(cx + ca * R * d0, cy + sa * R * d0); ctx.lineTo(cx + ca * R * d1, cy + sa * R * d1); ctx.stroke()
      }
    },
  }
}

// ═════════ Phoenix Lights ═════════
function phoenixSetup(ctx, w, h) {
  const spr = glow('255,190,110')
  const stars = Array.from({ length: 160 }, () => ({ x: rnd(w), y: rnd(h * 0.7), r: rnd(0.3, 1.1), ph: rnd(6) }))
  const star = glow('230,230,255')
  let t = 0, x = 0.25
  return {
    draw(ctx, w, h) {
      t += 0.02; x += 0.0007
      if (x > 1.3) x = -0.3
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) { ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t + s.ph)); dot(ctx, star, s.x, s.y, s.r * 3) }
      const cx = x * w, cy = h * 0.3 + Math.sin(t * 0.4) * 10, sp = Math.min(w, 900) * 0.05
      for (let i = -3; i <= 3; i++) {
        const lx = cx + i * sp, ly = cy + Math.abs(i) * sp * 0.45
        ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 2 + i)
        dot(ctx, spr, lx, ly, 16)
      }
      ctx.globalAlpha = 1
    },
  }
}

// ═════════ 1917 : fusées éclairantes ═════════
function flareSetup(ctx, w, h) {
  let fl = []
  const spr = glow('255,170,80')
  const ash = Array.from({ length: 90 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.3, 1), s: rnd(1, 2.5) }))
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      if (fl.length < 2 && Math.random() < 0.01) fl.push({ x: rnd(w * 0.15, w * 0.85), y: h * 0.75, vy: -7, life: 1 })
      for (const f of fl) {
        f.vy = Math.min(f.vy + 0.15, 0.6); f.y += f.vy; f.x += Math.sin(f.life * 20) * 0.6; f.life -= 0.003
        const a = Math.max(0, f.life)
        ctx.globalAlpha = a * 0.5
        dot(ctx, spr, f.x, f.y, Math.max(w, h) * 0.45)
        ctx.globalAlpha = a
        dot(ctx, spr, f.x, f.y, 12)
        ctx.fillStyle = `rgba(255,255,230,${a})`; ctx.beginPath(); ctx.arc(f.x, f.y, 2.5, 0, Math.PI * 2); ctx.fill()
      }
      fl = fl.filter((f) => f.life > 0)
      ctx.globalAlpha = 1
      ctx.fillStyle = 'rgba(200,190,180,0.4)'
      for (const a of ash) { a.y += a.v; a.x += 0.3; if (a.y > h) { a.y = -5; a.x = rnd(w) } ctx.fillRect(a.x, a.y, a.s, a.s) }
    },
  }
}

// ═════════ Contagion : réseau qui s'infecte ═════════
function contagionSetup(ctx, w, h) {
  const n = Math.round(Math.min(60, (w * h) / 18000))
  const nodes = Array.from({ length: n }, () => ({ x: rnd(w * 0.05, w * 0.95), y: rnd(h * 0.1, h * 0.9), inf: 0 }))
  const links = []
  nodes.forEach((a, i) => {
    const near = nodes.map((b, j) => [j, Math.hypot(a.x - b.x, a.y - b.y)]).filter(([j]) => j !== i).sort((p, q) => p[1] - q[1]).slice(0, 3)
    for (const [j] of near) links.push([i, j])
  })
  const red = glow('255,60,60'), teal = glow('90,220,210')
  let t = 0
  const reset = () => { nodes.forEach((nd) => (nd.inf = 0)); nodes[(rnd(n)) | 0].inf = 0.01 }
  reset()
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.lineWidth = 0.7
      for (const [i, j] of links) {
        const a = nodes[i], b = nodes[j]
        const hot = a.inf > 0.6 || b.inf > 0.6
        ctx.strokeStyle = hot ? 'rgba(255,70,70,0.35)' : 'rgba(90,220,210,0.12)'
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
        if (a.inf > 0.6 && b.inf === 0 && Math.random() < 0.01) b.inf = 0.01
        if (b.inf > 0.6 && a.inf === 0 && Math.random() < 0.01) a.inf = 0.01
      }
      let all = true
      for (const nd of nodes) {
        if (nd.inf > 0) nd.inf = Math.min(1, nd.inf + 0.01); else all = false
        const pulse = nd.inf > 0 ? 1 + 0.3 * Math.sin(t * 0.15) : 1
        dot(ctx, nd.inf > 0 ? red : teal, nd.x, nd.y, (nd.inf > 0 ? 10 : 6) * pulse)
        if (nd.inf > 0 && nd.inf < 1) { ctx.strokeStyle = `rgba(255,70,70,${1 - nd.inf})`; ctx.beginPath(); ctx.arc(nd.x, nd.y, nd.inf * 60, 0, Math.PI * 2); ctx.stroke() }
      }
      if (all && t % 600 === 0) reset()
    },
  }
}

// ═════════ Creed : flashs des photographes ═════════
function flashesSetup(ctx, w, h) {
  let fs = []
  const spr = glow('255,255,255')
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      if (Math.random() < 0.3) fs.push({ x: rnd(w), y: rnd(h * 0.55, h), a: 1, r: rnd(8, 22) })
      for (const f of fs) { ctx.globalAlpha = f.a; dot(ctx, spr, f.x, f.y, f.r); f.a -= 0.15 }
      ctx.globalAlpha = 1
      fs = fs.filter((f) => f.a > 0)
    },
  }
}

// ═════════ Midway : avions en piqué ═════════
const Plane = ({ className, style }) => (
  <svg className={className} style={style} viewBox="0 0 60 30"><path d="M2 14 L22 12 L26 2 L30 2 L30 12 L52 13 L58 10 L58 18 L52 16 L30 17 L30 27 L26 27 L22 17 L2 15 Z" /></svg>
)

const Moth = () => (
  <svg className="lambs-moth" viewBox="0 0 200 140">
    <g className="wing l"><path d="M100 60 C70 10 20 0 6 30 C0 48 30 62 60 64 C30 72 14 96 26 112 C40 128 80 100 98 76 Z" /></g>
    <g className="wing r"><path d="M100 60 C130 10 180 0 194 30 C200 48 170 62 140 64 C170 72 186 96 174 112 C160 128 120 100 102 76 Z" /></g>
    <ellipse cx="100" cy="74" rx="9" ry="34" className="body" />
    <circle cx="100" cy="56" r="7" className="skull" /><circle cx="97.5" cy="55" r="1.6" className="hole" /><circle cx="102.5" cy="55" r="1.6" className="hole" />
  </svg>
)

const Witch = ({ x }) => <path d={`M${x} 300 L${x + 14} 210 Q${x + 20} 190 ${x + 30} 205 L${x + 46} 300 Z M${x + 22} 196 l-8 -26 l18 22 z`} />

export function renderSeries6(theme, animations) {
  const L = (setup, props = {}) => <CanvasLayer animate={animations} setup={setup} {...props} />
  switch (theme) {
    case 'evildead':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="ed-moon" />
          {L(treeRushSetup)}
          <div className="ed-cabin"><i /></div>
          <div className="ed-vignette" />
        </div>
      )
    case 'exorcist':
      return (
        <div className="backdrop-layer ex-shake" aria-hidden="true">
          <div className="ex-fog" />
          <svg className="ex-house" viewBox="0 0 300 300" preserveAspectRatio="xMidYMax meet"><path d="M20 300 V120 L150 40 L280 120 V300 Z" /><rect className="win" x="190" y="130" width="40" height="52" /></svg>
          <div className="ex-beam" />
          <svg className="ex-lamp" viewBox="0 0 40 400" preserveAspectRatio="xMidYMax meet"><path d="M18 400 V60 h4 V400 Z M8 60 h24 l-4 -22 h-16 z" /><circle cx="20" cy="66" r="7" className="bulb" /></svg>
          {L(drift({ rgb: '220,225,230', count: 120, vx: 0.1, vy: -0.15, size: [2, 6], alpha: 0.2 }))}
        </div>
      )
    case 'rec':
      return (
        <>
          <div className="backdrop-layer rec-cam" aria-hidden="true">
            <div className="rec-dark" />
            {L(noise('120,255,120', 0.35), { opacity: 0.22, className: 'pixelated' })}
            <div className="rec-frame"><i /><i /><i /><i /></div>
            <div className="rec-dot">● REC</div>
            <div className="rec-batt"><i /></div>
          </div>
          <div className="rec-lines" aria-hidden="true" />
        </>
      )
    case 'finaldest':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="fd-shadow" />
          {L(drift({ rgb: '230,200,120', count: 60, vx: 2.5, vy: 0.3, size: [1, 2.5], alpha: 0.5, wobble: 1.2 }))}
          <div className="fd-glass" />
          <Dominoes />
        </div>
      )
    case 'getout':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="go-screen" />
          <div className="go-fall"><i /></div>
          <div className="go-cup"><div className="spoon" /></div>
        </div>
      )
    case 'overlord':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="ov-sky" />
          {L(tracers(['255,90,60', '120,255,120', '255,200,90']))}
          <div className="ov-chutes">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ left: `${8 + i * 13}%`, animationDelay: `${-i * 2.7}s`, animationDuration: `${16 + (i % 3) * 4}s` }} />)}</div>
          <div className="ov-serum" />
        </div>
      )
    case 'transformers':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <Plates />
          <div className="tf-cube"><i /><i /></div>
          {L(drift({ rgb: '90,170,255', count: 80, vx: 0, vy: -0.5, size: [1.5, 3.5], alpha: 0.5 }))}
        </div>
      )
    case 'apes':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="ap2-rays" />
          <div className="ap2-trees">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ left: `${i * 12 - 4}%`, width: `${3 + (i % 3) * 2.2}%`, opacity: 0.4 + (i % 4) * 0.18 }} />)}</div>
          <svg className="ap2-bridge" viewBox="0 0 800 200" preserveAspectRatio="xMidYMax meet"><path d="M0 150 H800 V158 H0 Z M180 158 V20 h14 V158 Z M600 158 V20 h14 V158 Z M0 120 Q90 150 187 30 Q400 160 607 30 Q700 150 800 120" strokeWidth="2.5" stroke="currentColor" fill="none" /><path d="M180 158 V20 h14 V158 Z M600 158 V20 h14 V158 Z M0 150 H800 V158 H0 Z" /></svg>
          {L(drift({ rgb: '230,170,90', count: 50, vx: 0.6, vy: 0.8, size: [2, 4], alpha: 0.5, wobble: 1 }))}
        </div>
      )
    case 'steel':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="ms-rays" />
          <div className="ms-clouds" />
          <div className="ms-shield" />
          {L(drift({ rgb: '255,240,210', count: 140, vx: -5, vy: -0.6, size: [1, 2.5], alpha: 0.5, wobble: 0.2 }))}
        </div>
      )
    case 'y2012':
      return (
        <div className="backdrop-layer quake" aria-hidden="true">
          <div className="y12-wave" />
          <svg className="y12-city" viewBox="0 0 1600 300" preserveAspectRatio="none"><path d="M0 300 V200 h70 v-60 h50 v80 h60 v-140 h40 v140 h70 v-90 l30 -20 l30 20 v90 h60 v-170 h50 v170 h80 v-110 h40 v110 h70 v-60 h50 v60 h60 v-150 h40 v150 h70 v-80 h60 v80 h60 v-120 h40 v120 h80 v-70 h60 v70 h100 V300 Z" /></svg>
          <svg className="y12-crack" viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="M0 220 L120 200 L180 240 L300 190 L380 230 L460 180 L560 235 L640 195 L760 250 L860 200 L1000 230" /><path d="M300 190 L320 140 M560 235 L590 290 M760 250 L740 300" /></svg>
          {L(quakeSetup)}
        </div>
      )
    case 'super8':
      return (
        <div className="backdrop-layer s8-flicker" aria-hidden="true">
          <div className="s8-leak" />
          {L(noise('255,230,190', 0.25), { opacity: 0.12 })}
          <div className="s8-perf l" /><div className="s8-perf r" />
          <div className="s8-train" />
          <div className="s8-torch" />
        </div>
      )
    case 'fast':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="ff-glow" />
          {L(speedSetup)}
          <div className="ff-road" />
        </div>
      )
    case 'phoenix':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          {L(phoenixSetup)}
          <svg className="ph-mesa" viewBox="0 0 1600 200" preserveAspectRatio="none"><path d="M0 200 V140 L120 120 L160 80 L320 80 L360 120 L600 130 L700 100 L760 70 L900 70 L940 110 L1200 120 L1260 90 L1420 90 L1460 130 L1600 140 V200 Z" /><path d="M240 80 v-30 M236 60 h-10 v-12 M244 66 h10 v-14" stroke="currentColor" strokeWidth="5" /></svg>
          <div className="ph-cam">CAMÉSCOPE · 13/03/1997 · 22:14</div>
        </div>
      )
    case 'war1917':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="w17-fire" />
          <svg className="w17-ruins" viewBox="0 0 1600 260" preserveAspectRatio="none"><path d="M0 260 V190 l60 -20 v-30 l20 -10 v40 h50 v-70 l12 -30 l12 30 v70 h60 l20 -40 l30 40 h70 v-90 h20 l10 -40 l10 40 v90 h80 l40 -30 h60 v-50 l30 -20 l20 30 v70 h90 v-40 h40 v40 h80 l30 -60 l30 60 h100 v-110 l14 -10 v120 h80 l40 -30 l40 30 h120 v-60 h30 v60 h100 V260 Z" /></svg>
          {L(flareSetup)}
          <div className="w17-trench" />
        </div>
      )
    case 'midway':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="mw-sun" />
          <div className="mw-clouds" />
          {[0, 1, 2, 3].map((i) => <Plane key={i} className="mw-plane" style={{ top: `${12 + i * 9}%`, animationDelay: `${-i * 3.5}s`, width: `${44 - i * 6}px` }} />)}
          <div className="mw-puffs">{Array.from({ length: 8 }, (_, i) => <i key={i} style={{ left: `${10 + (i * 37) % 80}%`, top: `${15 + (i * 23) % 40}%`, animationDelay: `${i * 0.9}s` }} />)}</div>
          <div className="mw-sea" />
          <svg className="mw-carrier" viewBox="0 0 400 60"><path d="M10 34 H390 L370 56 H40 Z M0 30 H400 V34 H0 Z M260 30 V12 h22 v6 h10 v12 Z" /></svg>
        </div>
      )
    case 'fury2014':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="fy-sky" />
          {L(tracers(['255,60,40', '80,255,90'], 'side'))}
          <svg className="fy-tank" viewBox="0 0 300 120"><path d="M30 80 H270 L290 100 Q290 112 278 112 H22 Q10 112 10 100 Z M70 60 H230 L250 80 H50 Z M110 40 H200 V60 H110 Z M200 48 H300 V54 H200 Z" /><g className="wheels">{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={40 + i * 31} cy="98" r="9" />)}</g></svg>
          <div className="fy-mud" />
          {L(drift({ rgb: '150,140,120', count: 120, vx: 0.8, vy: 0.6, size: [1, 3], alpha: 0.4 }))}
        </div>
      )
    case 'sniper':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="sn-desert" />
          {L(drift({ rgb: '240,210,160', count: 120, vx: 1.6, vy: 0, size: [2, 5], alpha: 0.3 }))}
          <div className="sn-scope"><i className="h" /><i className="v" /><b /></div>
        </div>
      )
    case 'lambs':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="lambs-glow" />
          <Moth />
          {L(drift({ rgb: '220,200,170', count: 70, vx: 0.1, vy: -0.2, size: [1.5, 3], alpha: 0.35 }))}
          <div className="lambs-vignette" />
        </div>
      )
    case 'prisoners':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="pr-light" />
          <svg className="pr-maze" viewBox="0 0 200 200"><path pathLength="1" d="M100 100 h10 v-20 h-30 v40 h50 v-60 h-70 v80 h90 v-100 h-110 v120 h130 v-140 h-150 v160 h170" /></svg>
          {L(glassRainSetup)}
        </div>
      )
    case 'contagion':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="ct-grid" />
          {L(contagionSetup)}
          <div className="ct-count">CAS CONFIRMÉS · <b>R0 = 4</b> · JOUR 12</div>
        </div>
      )
    case 'insideman':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="im-floor" />
          <div className="im-vault"><div className="wheel"><i /><i /><i /></div><div className="bolts" /></div>
          <div className="im-laser" />
        </div>
      )
    case 'surveillance':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="sv-wall">{Array.from({ length: 12 }, (_, i) => <div key={i} className="sv-cam" style={{ animationDelay: `${-i * 1.3}s` }}><i style={{ animationDelay: `${-i * 0.7}s` }} /><span>CAM {String(i + 1).padStart(2, '0')}</span></div>)}</div>
          <div className="sv-shade" />
        </div>
      )
    case 'hours12':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="h12-clock">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ transform: `rotate(${i * 30}deg)` }} />)}<b className="hh" /><b className="mm" /><b className="ss" /></div>
          {L(glassRainSetup, { opacity: 0.6 })}
        </div>
      )
    case 'macbeth':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="mb-sky" />
          <div className="mb-mist" />
          <svg className="mb-witches" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet"><Witch x={110} /><Witch x={180} /><Witch x={250} /></svg>
          {L(drift({ rgb: '255,110,40', count: 120, vx: 0.8, vy: -0.9, size: [1.5, 3.5], alpha: 0.6 }))}
          <svg className="mb-crown" viewBox="0 0 100 60"><path d="M5 55 L10 15 L30 35 L50 5 L70 35 L90 15 L95 55 Z" /></svg>
        </div>
      )
    case 'creed':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="cr-spot" />
          <div className="cr-smoke" />
          <div className="cr-ring"><i /><i /><i /></div>
          {L(flashesSetup)}
        </div>
      )
    default:
      return null
  }
}
