import CanvasLayer from './CanvasLayer'

// Série 7 : remasters de Sous surveillance, Contagion, Fury, Midway, Overlord,
// Macbeth, Fast & Furious, Super 8, Destination finale et Get Out.

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const pick = (arr) => arr[(Math.random() * arr.length) | 0]
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))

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
const pad = (n) => String(n).padStart(2, '0')

// ═════════════ Sous surveillance : mur de caméras vivant ═════════════
function cctvSetup(ctx, w, h) {
  const land = w > h
  const cols = land ? 4 : 2, rows = land ? 3 : 5, gap = 4
  const tw = (w - gap * (cols + 1)) / cols, th = (h - gap * (rows + 1)) / rows
  const kinds = ['street', 'parking', 'corridor', 'plaza']
  const tiles = Array.from({ length: cols * rows }, (_, i) => ({
    i, kind: kinds[i % 4], x: gap + (i % cols) * (tw + gap), y: gap + ((i / cols) | 0) * (th + gap),
    people: Array.from({ length: 2 + ((rnd(3)) | 0) }, () => ({ x: rnd(), d: rnd(0.35, 1), v: rnd(0.0008, 0.0025) * (Math.random() < 0.5 ? -1 : 1) })),
    cars: Array.from({ length: i % 4 === 0 ? 2 : 0 }, () => ({ x: rnd(), v: rnd(0.004, 0.008) * (Math.random() < 0.5 ? -1 : 1), lane: Math.random() < 0.5 })),
    glitch: 0,
  }))
  let track = 0, trackT = 0, t = 0
  const head = glow('255,240,200')
  const person = (x, y, s, a) => {
    ctx.fillStyle = `rgba(190,215,230,${a})`
    ctx.beginPath(); ctx.arc(x, y - s * 1.9, s * 0.32, 0, Math.PI * 2); ctx.fill()
    ctx.fillRect(x - s * 0.28, y - s * 1.55, s * 0.56, s * 0.95)
    const k = Math.sin(t * 0.25 + x) * s * 0.18
    ctx.fillRect(x - s * 0.22 + k, y - s * 0.62, s * 0.18, s * 0.62)
    ctx.fillRect(x + s * 0.05 - k, y - s * 0.62, s * 0.18, s * 0.62)
  }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      if (++trackT > 260) { trackT = 0; track = (rnd(tiles.length)) | 0 }
      const now = new Date()
      const stamp = `${pad(now.getDate())}/${pad(now.getMonth() + 1)} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
      for (const tl of tiles) {
        ctx.save()
        ctx.beginPath(); ctx.rect(tl.x, tl.y, tw, th); ctx.clip()
        const g = ctx.createLinearGradient(0, tl.y, 0, tl.y + th)
        g.addColorStop(0, '#0d1a24'); g.addColorStop(1, '#04090d')
        ctx.fillStyle = g; ctx.fillRect(tl.x, tl.y, tw, th)
        const hy = tl.y + th * (tl.kind === 'corridor' ? 0.42 : 0.38), vx = tl.x + tw * (0.35 + (tl.i % 3) * 0.15)
        ctx.strokeStyle = 'rgba(120,170,200,0.22)'; ctx.lineWidth = 1
        ctx.beginPath()
        if (tl.kind === 'corridor') {
          for (const fx of [0, 1]) { ctx.moveTo(vx, hy); ctx.lineTo(tl.x + fx * tw, tl.y + th) ; ctx.moveTo(vx, hy); ctx.lineTo(tl.x + fx * tw, tl.y) }
          for (let k = 1; k < 6; k++) { const s = k / 6, yy = hy + (th - (hy - tl.y)) * s * s; ctx.moveTo(vx - (vx - tl.x) * s * s, yy); ctx.lineTo(vx + (tl.x + tw - vx) * s * s, yy) }
        } else {
          ctx.moveTo(tl.x, hy); ctx.lineTo(tl.x + tw, hy)
          for (let k = -4; k <= 4; k++) { ctx.moveTo(vx, hy); ctx.lineTo(vx + k * tw * 0.35, tl.y + th) }
          // bâtiments au fond
          ctx.fillStyle = 'rgba(40,60,75,0.9)'
          for (let k = 0; k < 7; k++) {
            const bx = tl.x + (k / 7) * tw, bh = th * (0.12 + ((k * 37 + tl.i * 11) % 9) / 40)
            ctx.fillRect(bx, hy - bh, tw / 7 - 2, bh)
            ctx.fillStyle = 'rgba(255,230,160,0.35)'
            for (let wy = hy - bh + 4; wy < hy - 4; wy += 7) if ((wy + k + tl.i) % 3 < 1.5) ctx.fillRect(bx + 3, wy, 2, 2)
            ctx.fillStyle = 'rgba(40,60,75,0.9)'
          }
        }
        ctx.stroke()
        if (tl.kind === 'parking') for (let k = 0; k < 5; k++) { ctx.fillStyle = 'rgba(30,45,55,0.9)'; ctx.fillRect(tl.x + tw * (0.08 + k * 0.19), tl.y + th * 0.62, tw * 0.13, th * 0.12) }
        for (const c of tl.cars) {
          c.x += c.v; if (c.x > 1.2) c.x = -0.2; if (c.x < -0.2) c.x = 1.2
          const cy = tl.y + th * (c.lane ? 0.62 : 0.78), cx = tl.x + c.x * tw, cw = tw * 0.18
          ctx.fillStyle = 'rgba(25,35,45,1)'; ctx.fillRect(cx - cw / 2, cy - th * 0.06, cw, th * 0.07)
          ctx.globalAlpha = 0.9; dot(ctx, head, cx + (c.v > 0 ? cw / 2 : -cw / 2), cy - th * 0.03, th * 0.07); ctx.globalAlpha = 1
        }
        let tracked = null
        tl.people.sort((a, b) => a.d - b.d)
        for (const [k, p] of tl.people.entries()) {
          p.x += p.v; if (p.x > 1.1 || p.x < -0.1) p.v *= -1
          const py = hy + (tl.y + th - hy) * p.d * 0.95, s = th * 0.09 * (0.4 + p.d)
          person(tl.x + p.x * tw, py, s, 0.55 + p.d * 0.4)
          if (tl.i === track && k === tl.people.length - 1) tracked = [tl.x + p.x * tw, py, s]
        }
        // grain et lignes
        ctx.fillStyle = 'rgba(160,210,230,0.04)'
        for (let yy = tl.y + ((t * 2) % 4); yy < tl.y + th; yy += 4) ctx.fillRect(tl.x, yy, tw, 1)
        const band = tl.y + ((t * 1.5 + tl.i * 40) % (th + 60)) - 30
        ctx.fillStyle = 'rgba(180,230,255,0.05)'; ctx.fillRect(tl.x, band, tw, 26)
        if (tl.glitch > 0 || Math.random() < 0.0015) {
          tl.glitch = tl.glitch > 0 ? tl.glitch - 1 : 12
          for (let k = 0; k < 8; k++) { ctx.fillStyle = `rgba(200,230,240,${rnd(0.05, 0.3)})`; ctx.fillRect(tl.x, tl.y + rnd(th), tw, rnd(1, 6)) }
        }
        if (tracked) {
          const [px, py, s] = tracked, bw = s * 1.6, bh = s * 2.6, pulse = 0.6 + 0.4 * Math.sin(t * 0.3)
          ctx.strokeStyle = `rgba(74,211,255,${pulse})`; ctx.lineWidth = 1.5
          ctx.strokeRect(px - bw / 2, py - bh, bw, bh)
          ctx.fillStyle = 'rgba(74,211,255,0.9)'; ctx.font = '600 9px ui-monospace, Menlo, monospace'
          ctx.fillText(`SUJET 07 · ${(90 + (t % 90) / 10).toFixed(1)} %`, px - bw / 2, py - bh - 4)
        }
        ctx.fillStyle = 'rgba(220,240,255,0.85)'; ctx.font = '600 9px ui-monospace, Menlo, monospace'
        ctx.fillText(`CAM ${pad(tl.i + 1)}`, tl.x + 6, tl.y + 12)
        ctx.fillText(stamp, tl.x + tw - 84, tl.y + th - 6)
        if ((t >> 4) % 2) { ctx.fillStyle = '#ff3b3b'; ctx.beginPath(); ctx.arc(tl.x + tw - 10, tl.y + 9, 3, 0, Math.PI * 2); ctx.fill() }
        const vg = ctx.createRadialGradient(tl.x + tw / 2, tl.y + th / 2, th * 0.2, tl.x + tw / 2, tl.y + th / 2, tw * 0.75)
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)')
        ctx.fillStyle = vg; ctx.fillRect(tl.x, tl.y, tw, th)
        ctx.restore()
      }
    },
  }
}

// ═════════════ Contagion : carte du monde qui s'infecte ═════════════
const WORLD = [
  '                                                                        ',
  '                 ###     ######                                         ',
  '          ######### #  ########          #       ####  #####            ',
  '     ############## ##  #######        ####  ##################  ###    ',
  '   #################    ######        ## ########################## ##  ',
  '  ####################   ####       ### ############################    ',
  '     ##################            #### #############################   ',
  '      ##################           ##  ############################     ',
  '       ################            ###################################  ',
  '        ##############             ###############################  #   ',
  '         ###########               ############################    #    ',
  '          #########               ##  ##########################        ',
  '           #####  #               ######  ### ################          ',
  '            ####                 ##########  #  ###########             ',
  '             ###                 ############    ##  ####   #           ',
  '              ##                 #############    #   ##     #          ',
  '               ####               ###########         # ##              ',
  '                ######              ########           ######           ',
  '                #########           ########            ####  ##        ',
  '                 ########           #######               #  ###        ',
  '                  #######            ######                   ####      ',
  '                   #####             #####                 ########     ',
  '                   ####              ####                 ##########    ',
  '                   ###                ##                  ##########    ',
  '                   ##                                       #####   #   ',
  '                   ##                                                #  ',
  '                    #                                                   ',
]
function contagionMapSetup(ctx, w, h) {
  const R = WORLD.length, C = 72
  const cell = Math.min(w / (C + 2), (h * 0.78) / R)
  const ox = (w - C * cell) / 2, oy = (h - R * cell) / 2 + h * 0.02
  const land = []
  WORLD.forEach((row, r) => { for (let c = 0; c < C; c++) if (row[c] === '#') land.push({ x: ox + c * cell + cell / 2, y: oy + r * cell + cell / 2, inf: 0 }) })
  const cities = []
  while (cities.length < 16) {
    const p = pick(land)
    if (cities.every((c) => Math.hypot(c.x - p.x, c.y - p.y) > cell * 7)) cities.push({ x: p.x, y: p.y, t: -1 })
    if (cities.length && land.length < 20) break
  }
  const dist = land.map((p) => cities.map((c) => Math.hypot(c.x - p.x, c.y - p.y)))
  const red = glow('255,50,50'), teal = glow('90,220,210')
  let flights = [], t = 0, cases = 0
  const start = () => { cities.forEach((c) => (c.t = -1)); pick(cities).t = 0; t = 0; cases = 1; flights = [] }
  start()
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      const inf = cities.filter((c) => c.t >= 0), healthy = cities.filter((c) => c.t < 0)
      if (healthy.length && Math.random() < 0.025 && flights.length < 4) {
        const a = pick(inf), b = pick(healthy)
        flights.push({ a, b, k: 0 })
      }
      // points de la carte
      land.forEach((p, i) => {
        let v = 0
        for (let j = 0; j < cities.length; j++) { const c = cities[j]; if (c.t >= 0) v = Math.max(v, clamp((c.t * 0.35 - dist[i][j]) / (cell * 4))) }
        p.inf = v
        if (v > 0.02) { ctx.globalAlpha = 0.35 + v * 0.65; dot(ctx, red, p.x, p.y, cell * (0.55 + v * 0.5)) }
        else { ctx.globalAlpha = 0.5; ctx.fillStyle = 'rgba(90,220,210,0.55)'; ctx.fillRect(p.x - cell * 0.18, p.y - cell * 0.18, cell * 0.36, cell * 0.36) }
      })
      ctx.globalAlpha = 1
      // vols
      ctx.lineWidth = 1
      for (const f of flights) {
        f.k += 0.008
        const mx = (f.a.x + f.b.x) / 2, my = Math.min(f.a.y, f.b.y) - Math.abs(f.a.x - f.b.x) * 0.25
        ctx.strokeStyle = 'rgba(255,120,120,0.35)'; ctx.setLineDash([3, 4])
        ctx.beginPath(); ctx.moveTo(f.a.x, f.a.y); ctx.quadraticCurveTo(mx, my, f.b.x, f.b.y); ctx.stroke()
        ctx.setLineDash([])
        const k = f.k, x = (1 - k) * (1 - k) * f.a.x + 2 * (1 - k) * k * mx + k * k * f.b.x, y = (1 - k) * (1 - k) * f.a.y + 2 * (1 - k) * k * my + k * k * f.b.y
        dot(ctx, red, x, y, 6)
        if (f.k >= 1 && f.b.t < 0) f.b.t = 0
      }
      flights = flights.filter((f) => f.k < 1)
      for (const c of cities) {
        if (c.t >= 0) {
          c.t++
          const ring = (c.t % 90) / 90
          ctx.strokeStyle = `rgba(255,80,80,${1 - ring})`; ctx.beginPath(); ctx.arc(c.x, c.y, 4 + ring * cell * 3, 0, Math.PI * 2); ctx.stroke()
          dot(ctx, red, c.x, c.y, 9)
        } else dot(ctx, teal, c.x, c.y, 6)
      }
      cases = Math.floor(cases * 1.012 + inf.length * 3)
      ctx.font = '600 11px Inter, system-ui, sans-serif'
      ctx.fillStyle = 'rgba(200,240,240,0.65)'
      ctx.fillText(`JOUR ${1 + ((t / 30) | 0)}`, ox, oy - 12)
      ctx.fillStyle = 'rgba(255,90,90,0.85)'
      const txt = `${cases.toLocaleString('fr-FR')} CAS · ${inf.length}/${cities.length} VILLES`
      ctx.fillText(txt, ox + C * cell - ctx.measureText(txt).width, oy - 12)
      if (!healthy.length && t > 2400) start()
    },
  }
}

// ═════════════ Fury : champ de bataille ═════════════
function battlefieldSetup(ctx, w, h) {
  const hz = h * 0.66
  const fires = Array.from({ length: 6 }, () => ({ x: rnd(w), s: rnd(30, 70), ph: rnd(6) }))
  const plumes = fires.slice(0, 4).map((f) => ({ x: f.x, ps: [] }))
  const fire = glow('255,120,40'), smoke = glow('30,28,24'), flash = glow('255,210,140')
  let tr = [], booms = [], ash = Array.from({ length: 120 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.3, 1), s: rnd(1, 2.4) }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      for (const f of fires) { ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 0.2 + f.ph); dot(ctx, fire, f.x, hz, f.s * (1 + 0.1 * Math.sin(t * 0.3 + f.ph))) }
      for (const p of plumes) {
        if (t % 6 === 0) p.ps.push({ x: p.x + rnd(-6, 6), y: hz - 10, r: rnd(14, 24), a: 0.55 })
        for (const s of p.ps) { s.y -= 0.6; s.x += 0.35 + (hz - s.y) * 0.002; s.r += 0.25; s.a *= 0.994; ctx.globalAlpha = s.a; dot(ctx, smoke, s.x, s.y, s.r) }
        p.ps = p.ps.filter((s) => s.a > 0.03 && s.y > -80)
      }
      if (Math.random() < 0.006) booms.push({ x: rnd(w * 0.1, w * 0.9), a: 1, deb: Array.from({ length: 14 }, () => ({ x: 0, y: 0, vx: rnd(-3, 3), vy: rnd(-6, -2) })) })
      for (const b of booms) {
        ctx.globalAlpha = b.a * 0.8; dot(ctx, flash, b.x, hz, 120 * (1.4 - b.a))
        ctx.globalAlpha = b.a; ctx.fillStyle = '#140c06'
        for (const d of b.deb) { d.vy += 0.18; d.x += d.vx; d.y += d.vy; ctx.fillRect(b.x + d.x, hz + d.y, 3, 3) }
        b.a -= 0.02
      }
      booms = booms.filter((b) => b.a > 0)
      ctx.globalAlpha = 1
      if (Math.random() < 0.14) {
        const ltr = Math.random() < 0.5, y = rnd(hz - h * 0.25, hz + h * 0.1)
        tr.push({ x: ltr ? -20 : w + 20, y, vx: (ltr ? 1 : -1) * rnd(20, 30), vy: rnd(-0.6, 0.6), c: Math.random() < 0.55 ? '255,70,40' : '90,255,100' })
      }
      ctx.lineWidth = 2.2
      for (const b of tr) {
        b.x += b.vx; b.y += b.vy
        ctx.strokeStyle = `rgba(${b.c},0.95)`; ctx.shadowColor = `rgb(${b.c})`; ctx.shadowBlur = 10
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 2.5, b.y - b.vy * 2.5); ctx.stroke()
      }
      ctx.shadowBlur = 0
      tr = tr.filter((b) => b.x > -80 && b.x < w + 80)
      ctx.fillStyle = 'rgba(200,190,175,0.45)'
      for (const a of ash) { a.y += a.v; a.x += 0.5; if (a.y > h) { a.y = -5; a.x = rnd(w) } ctx.fillRect(a.x, a.y, a.s, a.s) }
    },
  }
}
const TankSvg = () => (
  <svg className="fy2-tank" viewBox="0 0 420 170">
    <g className="hull">
      <path d="M30 112 L60 84 H350 L388 112 Z" />
      <path d="M20 112 H400 Q412 112 412 124 V138 Q412 156 394 156 H36 Q18 156 14 138 L10 124 Q10 112 20 112 Z" className="track" />
      <path d="M24 134 H396" className="tread" />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={52 + i * 39} cy="136" r="13" className="wheel" />)}
      <rect x="300" y="72" width="40" height="14" />
      <path d="M90 84 v-10 h26 v10" />
    </g>
    <g className="turret">
      <path d="M130 84 L148 48 H262 L282 84 Z" />
      <rect x="196" y="34" width="34" height="16" rx="4" />
      <g className="gun"><rect x="270" y="58" width="140" height="9" /><rect x="400" y="55" width="16" height="15" /></g>
      <circle className="muzzle" cx="430" cy="62" r="18" />
      <text x="158" y="76" className="name">FURY</text>
    </g>
  </svg>
)

// ═════════════ Midway : bombardiers en piqué ═════════════
function midwaySetup(ctx, w, h) {
  const sea = h * 0.63
  let planes = [], puffs = [], tr = [], splash = []
  const flash = glow('255,190,90'), sun = glow('255,230,170')
  const carrierX = () => w * 0.18
  let t = 0
  const plane = (x, y, a, s) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s)
    ctx.fillStyle = '#0c1622'
    ctx.beginPath(); ctx.moveTo(-22, -2); ctx.lineTo(18, -3); ctx.lineTo(24, 0); ctx.lineTo(18, 3); ctx.lineTo(-22, 2); ctx.closePath(); ctx.fill()
    ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(-8, -26); ctx.lineTo(2, -26); ctx.lineTo(8, -2); ctx.moveTo(-2, 2); ctx.lineTo(-8, 26); ctx.lineTo(2, 26); ctx.lineTo(8, 2); ctx.fill()
    ctx.beginPath(); ctx.moveTo(-20, -1); ctx.lineTo(-26, -9); ctx.lineTo(-22, -9); ctx.lineTo(-16, -1); ctx.moveTo(-20, 1); ctx.lineTo(-26, 9); ctx.lineTo(-22, 9); ctx.lineTo(-16, 1); ctx.fill()
    ctx.restore()
  }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = 0.25
      for (let y = sea + 4; y < h; y += 5) { const k = (y - sea) / (h - sea); const ww = 30 + k * 160; ctx.globalAlpha = 0.35 * (1 - k * 0.5) * (0.6 + 0.4 * Math.sin(t * 0.08 + y)); dot(ctx, sun, w * 0.7 + Math.sin(y * 0.7 + t * 0.03) * ww, y, 6 + k * 10) }
      ctx.globalAlpha = 1
      if (planes.length < 3 && Math.random() < 0.012) planes.push({ x: rnd(w * 0.3, w * 1.1), y: -40, vx: -rnd(2.5, 4), vy: rnd(5, 7), s: rnd(0.7, 1.15), trail: [] })
      for (const p of planes) {
        p.x += p.vx; p.y += p.vy
        p.trail.push([p.x, p.y]); if (p.trail.length > 40) p.trail.shift()
        ctx.lineWidth = 2
        for (let i = 1; i < p.trail.length; i++) { ctx.strokeStyle = `rgba(240,240,240,${(i / p.trail.length) * 0.35})`; ctx.beginPath(); ctx.moveTo(...p.trail[i - 1]); ctx.lineTo(...p.trail[i]); ctx.stroke() }
        plane(p.x, p.y, Math.atan2(p.vy, p.vx), p.s)
        if (p.y > sea - 40 && !p.pulled) { p.pulled = true; splash.push({ x: p.x - 20, a: 1 }) }
        if (p.pulled) { p.vy -= 0.45; p.vx -= 0.2 }
      }
      planes = planes.filter((p) => p.y > -80 && p.x > -80)
      if (Math.random() < 0.05) puffs.push({ x: rnd(w * 0.2, w), y: rnd(h * 0.08, sea * 0.75), r: 2, a: 1 })
      for (const f of puffs) {
        f.r += 0.6; f.a -= 0.008
        if (f.a > 0.93) { ctx.globalAlpha = (f.a - 0.93) * 14; dot(ctx, flash, f.x, f.y, 26) }
        ctx.globalAlpha = Math.max(0, f.a) * 0.75; ctx.fillStyle = '#16120f'
        ctx.beginPath(); ctx.arc(f.x, f.y, Math.min(f.r, 14), 0, Math.PI * 2); ctx.arc(f.x + 6, f.y - 3, Math.min(f.r, 14) * 0.7, 0, Math.PI * 2); ctx.fill()
      }
      puffs = puffs.filter((f) => f.a > 0)
      ctx.globalAlpha = 1
      if (Math.random() < 0.3) tr.push({ x: carrierX() + rnd(-30, 50), y: sea - 18, vx: rnd(1, 4), vy: rnd(-13, -9), life: 1 })
      ctx.lineWidth = 1.6
      for (const b of tr) { b.x += b.vx; b.y += b.vy; b.life -= 0.02; ctx.strokeStyle = `rgba(255,200,90,${b.life})`; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 2, b.y - b.vy * 2); ctx.stroke() }
      tr = tr.filter((b) => b.life > 0)
      for (const s of splash) {
        s.a -= 0.012
        ctx.fillStyle = `rgba(230,240,245,${s.a * 0.7})`
        ctx.beginPath(); ctx.ellipse(s.x, sea - 30 * (1 - s.a) * 2 + 10, 14 * (1.5 - s.a), 40 * (1 - s.a) + 4, 0, 0, Math.PI * 2); ctx.fill()
      }
      splash = splash.filter((s) => s.a > 0)
    },
  }
}

// ═════════════ Overlord : nuit du Débarquement ═════════════
function dropSetup(ctx, w, h) {
  let planes = [{ x: w * 0.25, y: h * 0.16, v: 1.8, s: 1.2 }, { x: w * 0.6, y: h * 0.28, v: 1.5, s: 0.9 }], troopers = [], tr = [], flak = []
  const fl = glow('255,180,100')
  let t = 0
  const c47 = (x, y, s) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.fillStyle = '#05080c'
    ctx.beginPath(); ctx.ellipse(0, 0, 46, 6, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillRect(-12, -2, 24, 4)
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-30, -2); ctx.lineTo(30, -2); ctx.lineTo(8, 0); ctx.fill()
    ctx.fillRect(-56, -1.5, 112, 3)
    ctx.beginPath(); ctx.moveTo(-44, -2); ctx.lineTo(-52, -14); ctx.lineTo(-46, -14); ctx.lineTo(-38, -3); ctx.fill()
    ctx.fillStyle = 'rgba(255,220,150,0.8)'; ctx.fillRect(-4, 1, 3, 2)
    ctx.restore()
  }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      if (planes.length < 3 && Math.random() < 0.008) planes.push({ x: -120, y: rnd(h * 0.1, h * 0.32), v: rnd(1.4, 2.2), s: rnd(0.8, 1.3) })
      for (const p of planes) {
        p.x += p.v
        c47(p.x, p.y, p.s)
        if (p.x > w * 0.1 && p.x < w * 0.9 && Math.random() < 0.06) troopers.push({ x: p.x - 6 * p.s, y: p.y + 6, vy: 2, vx: p.v * 0.5, open: 0, s: p.s * rnd(0.85, 1.1), sw: rnd(6) })
      }
      planes = planes.filter((p) => p.x < w + 140)
      for (const o of troopers) {
        if (o.open < 1 && o.y > 0) { o.open = clamp(o.open + 0.025) }
        o.vy = o.open > 0.6 ? 1.1 : o.vy + 0.15; o.vx *= 0.98
        o.x += o.vx + Math.sin(t * 0.04 + o.sw) * 0.4; o.y += o.vy
        const s = o.s, a = Math.sin(t * 0.04 + o.sw) * 0.15
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(a)
        ctx.fillStyle = 'rgba(8,10,14,0.92)'; ctx.strokeStyle = 'rgba(8,10,14,0.7)'; ctx.lineWidth = 0.8
        if (o.open > 0) {
          const cw = 16 * s * o.open
          ctx.beginPath(); ctx.ellipse(0, -18 * s, cw, 9 * s * o.open, 0, Math.PI, 0); ctx.fill()
          ctx.beginPath(); ctx.moveTo(-cw, -18 * s); ctx.lineTo(0, 0); ctx.lineTo(cw, -18 * s); ctx.moveTo(-cw * 0.4, -18 * s); ctx.lineTo(0, 0); ctx.lineTo(cw * 0.4, -18 * s); ctx.stroke()
        }
        ctx.fillRect(-1.6 * s, 0, 3.2 * s, 7 * s); ctx.beginPath(); ctx.arc(0, -1 * s, 1.8 * s, 0, Math.PI * 2); ctx.fill()
        ctx.restore()
      }
      troopers = troopers.filter((o) => o.y < h + 30)
      if (Math.random() < 0.2) tr.push({ x: rnd(w), y: h, vx: rnd(-2, 2), vy: rnd(-17, -11), c: pick(['255,90,60', '255,200,90', '120,255,120']), life: 1 })
      ctx.lineWidth = 2
      for (const b of tr) { b.x += b.vx; b.y += b.vy; b.vy += 0.08; b.life -= 0.011; ctx.strokeStyle = `rgba(${b.c},${b.life})`; ctx.shadowColor = `rgb(${b.c})`; ctx.shadowBlur = 8; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 2, b.y - b.vy * 2); ctx.stroke() }
      ctx.shadowBlur = 0
      tr = tr.filter((b) => b.life > 0)
      if (Math.random() < 0.025) flak.push({ x: rnd(w), y: rnd(h * 0.08, h * 0.45), a: 1 })
      for (const f of flak) { ctx.globalAlpha = f.a; dot(ctx, fl, f.x, f.y, 90 * (1.3 - f.a)); f.a -= 0.05 }
      flak = flak.filter((f) => f.a > 0)
      ctx.globalAlpha = 1
    },
  }
}

// ═════════════ Macbeth : corbeaux, braises, brume ═════════════
function moorSetup(ctx, w, h) {
  const birds = Array.from({ length: 9 }, () => ({ x: rnd(w), y: rnd(h * 0.08, h * 0.45), v: rnd(0.8, 1.8), s: rnd(0.6, 1.2), ph: rnd(6) }))
  const embers = Array.from({ length: Math.round(Math.min(160, w / 6)) }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.6, 1.6), ph: rnd(6), r: rnd(1, 2.8) }))
  const mist = Array.from({ length: 14 }, () => ({ x: rnd(w), y: rnd(h * 0.55, h), r: rnd(120, 260), v: rnd(0.15, 0.4) }))
  const ember = glow('255,120,40'), fog = glow('190,70,40')
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.03
      ctx.clearRect(0, 0, w, h)
      for (const m of mist) { m.x += m.v; if (m.x - m.r > w) m.x = -m.r; ctx.globalAlpha = 0.18; dot(ctx, fog, m.x, m.y, m.r) }
      for (const e of embers) {
        e.y -= e.v; e.x += Math.sin(t * 2 + e.ph) * 0.8 + 0.4
        if (e.y < -10) { e.y = h + 10; e.x = rnd(w) }
        ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + e.ph)); dot(ctx, ember, e.x, e.y, e.r * 3)
      }
      ctx.globalAlpha = 1
      ctx.fillStyle = '#120402'
      for (const b of birds) {
        b.x += b.v; if (b.x > w + 40) { b.x = -40; b.y = rnd(h * 0.08, h * 0.45) }
        const f = Math.sin(t * 6 + b.ph) * 10 * b.s, s = 14 * b.s, y = b.y + Math.sin(t + b.ph) * 6
        ctx.beginPath(); ctx.moveTo(b.x - s, y - f); ctx.quadraticCurveTo(b.x - s * 0.4, y - f * 0.3 - 2, b.x, y); ctx.quadraticCurveTo(b.x + s * 0.4, y - f * 0.3 - 2, b.x + s, y - f)
        ctx.quadraticCurveTo(b.x + s * 0.4, y - f * 0.2 + 2, b.x, y + 3); ctx.quadraticCurveTo(b.x - s * 0.4, y - f * 0.2 + 2, b.x - s, y - f); ctx.fill()
      }
    },
  }
}
const Army = () => {
  const spears = []
  for (let i = 0; i < 70; i++) { const x = i * 23 + ((i * 7) % 11); const hh = 40 + ((i * 13) % 30); spears.push(<path key={i} d={`M${x} 200 V${200 - hh} l-2 6 h4 z M${x - 5} 200 v-${hh * 0.45} h10 v${hh * 0.45} z`} />) }
  return <svg className="mb2-army" viewBox="0 0 1620 220" preserveAspectRatio="none">{spears}<path d="M0 220 V196 Q400 180 810 192 Q1200 204 1620 188 V220 Z" /></svg>
}

// ═════════════ Fast & Furious : course de nuit ═════════════
function raceSetup(ctx, w, h) {
  const lamps = Array.from({ length: 10 }, (_, i) => ({ z: i / 10, side: i % 2 ? 1 : -1 }))
  const stripes = Array.from({ length: 14 }, (_, i) => ({ z: i / 14 }))
  const streaks = Array.from({ length: 80 }, () => ({ a: rnd(Math.PI * 2), d: rnd(), v: rnd(0.01, 0.03) }))
  const sky = Array.from({ length: 40 }, (_, i) => ({ x: i / 40, hgt: rnd(0.04, 0.16), lit: Array.from({ length: 6 }, () => Math.random() < 0.4) }))
  const lamp = glow('255,170,80'), tail = glow('255,40,30'), nitro = glow('80,170,255')
  let t = 0, boost = 0, car = 0
  return {
    draw(ctx, w, h) {
      t++
      if (t % 330 === 0) boost = 1
      boost = Math.max(0, boost - 0.006)
      const sp = 0.012 + boost * 0.03, hy = h * 0.5, vx = w / 2 + Math.sin(t * 0.01) * w * 0.04
      ctx.clearRect(0, 0, w, h)
      // ville au loin
      for (const b of sky) {
        const x = ((b.x * w * 1.4 - t * 0.2) % (w * 1.4) + w * 1.4) % (w * 1.4) - w * 0.2, bh = b.hgt * h
        ctx.fillStyle = '#0b0b12'; ctx.fillRect(x, hy - bh, w / 30, bh)
        ctx.fillStyle = 'rgba(255,200,120,0.5)'
        b.lit.forEach((on, i) => { if (on) ctx.fillRect(x + 3 + (i % 2) * (w / 60), hy - bh + 6 + ((i / 2) | 0) * 9, 2, 3) })
      }
      // route
      ctx.fillStyle = 'rgba(10,10,14,0.92)'
      ctx.beginPath(); ctx.moveTo(vx - 6, hy); ctx.lineTo(vx + 6, hy); ctx.lineTo(w * 1.1, h); ctx.lineTo(-w * 0.1, h); ctx.closePath(); ctx.fill()
      const P = (z) => hy + (h - hy) * Math.pow(z, 2.2)
      for (const s of stripes) {
        s.z += sp * (0.3 + s.z); if (s.z > 1) s.z = 0.02
        const y0 = P(s.z), y1 = P(Math.min(1, s.z + 0.035)), k0 = Math.pow(s.z, 2.2), k1 = Math.pow(Math.min(1, s.z + 0.035), 2.2)
        ctx.fillStyle = 'rgba(255,255,255,0.75)'
        for (const lx of [-0.33, 0.33]) { ctx.beginPath(); ctx.moveTo(vx + lx * w * k0 - 2 * k0 * 6, y0); ctx.lineTo(vx + lx * w * k0 + 2 * k0 * 6, y0); ctx.lineTo(vx + lx * w * k1 + 2 * k1 * 6, y1); ctx.lineTo(vx + lx * w * k1 - 2 * k1 * 6, y1); ctx.fill() }
      }
      for (const l of lamps) {
        l.z += sp * (0.3 + l.z); if (l.z > 1.05) l.z = 0.02
        const k = Math.pow(l.z, 2.2), x = vx + l.side * w * 0.75 * k, y = P(l.z), ph = h * 0.5 * k
        ctx.strokeStyle = 'rgba(30,30,40,0.9)'; ctx.lineWidth = 1 + k * 6
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - ph); ctx.lineTo(x - l.side * ph * 0.25, y - ph); ctx.stroke()
        ctx.globalAlpha = 0.9; dot(ctx, lamp, x - l.side * ph * 0.25, y - ph, 10 + k * 70); ctx.globalAlpha = 1
      }
      // voiture devant
      car += 0.02
      const cx = vx + Math.sin(car) * w * 0.12, cy = h * 0.72, cw = w * 0.16
      ctx.fillStyle = '#050508'
      ctx.beginPath(); ctx.moveTo(cx - cw / 2, cy); ctx.lineTo(cx - cw * 0.42, cy - cw * 0.16); ctx.lineTo(cx - cw * 0.26, cy - cw * 0.28); ctx.lineTo(cx + cw * 0.26, cy - cw * 0.28); ctx.lineTo(cx + cw * 0.42, cy - cw * 0.16); ctx.lineTo(cx + cw / 2, cy); ctx.lineTo(cx + cw / 2, cy + cw * 0.08); ctx.lineTo(cx - cw / 2, cy + cw * 0.08); ctx.fill()
      ctx.globalAlpha = 0.95
      dot(ctx, tail, cx - cw * 0.38, cy - cw * 0.08, cw * 0.14); dot(ctx, tail, cx + cw * 0.38, cy - cw * 0.08, cw * 0.14)
      if (boost > 0.2) { dot(ctx, nitro, cx - cw * 0.12, cy + cw * 0.05, cw * 0.2 * boost); dot(ctx, nitro, cx + cw * 0.12, cy + cw * 0.05, cw * 0.2 * boost) }
      ctx.globalAlpha = 1
      // traînées de vitesse
      for (const s of streaks) {
        s.d += s.v * (1 + boost * 3); if (s.d > 1) { s.d = rnd(0.05, 0.2); s.a = rnd(Math.PI * 2) }
        const R = Math.hypot(w, h) * 0.6, d0 = s.d * s.d, d1 = Math.min(1.3, (s.d + 0.08) ** 2)
        ctx.strokeStyle = boost > 0.1 ? `rgba(120,190,255,${0.15 + boost * 0.5})` : 'rgba(255,255,255,0.12)'
        ctx.lineWidth = 1 + s.d * 2
        ctx.beginPath(); ctx.moveTo(vx + Math.cos(s.a) * R * d0, hy + Math.sin(s.a) * R * d0 * 0.6); ctx.lineTo(vx + Math.cos(s.a) * R * d1, hy + Math.sin(s.a) * R * d1 * 0.6); ctx.stroke()
      }
      if (boost > 0) { ctx.fillStyle = `rgba(60,140,255,${boost * 0.12})`; ctx.fillRect(0, 0, w, h) }
    },
  }
}

// ═════════════ Super 8 : pellicule abîmée ═════════════
function filmSetup(ctx, w, h) {
  let scratches = [], specks = [], sparks = []
  const flash = glow('255,210,140')
  let t = 0, boom = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      if (Math.random() < 0.08) scratches.push({ x: rnd(w), life: (rnd(6, 30)) | 0, a: rnd(0.15, 0.45) })
      for (const s of scratches) { ctx.fillStyle = `rgba(255,245,220,${s.a})`; ctx.fillRect(s.x + rnd(-1, 1), 0, 1, h); s.life-- }
      scratches = scratches.filter((s) => s.life > 0)
      if (Math.random() < 0.5) specks.push({ x: rnd(w), y: rnd(h), r: rnd(0.6, 2.4), life: 2, hair: Math.random() < 0.08 })
      for (const s of specks) {
        ctx.fillStyle = 'rgba(20,12,6,0.65)'; ctx.strokeStyle = 'rgba(20,12,6,0.6)'
        if (s.hair) { ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.bezierCurveTo(s.x + 20, s.y - 10, s.x + 10, s.y + 30, s.x + 34, s.y + 24); ctx.stroke() }
        else { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill() }
        s.life--
      }
      specks = specks.filter((s) => s.life > 0)
      // déraillement
      if (t % 720 === 600) { boom = 1; for (let i = 0; i < 70; i++) sparks.push({ x: w * 0.55, y: h * 0.8, vx: rnd(-9, 9), vy: rnd(-12, -2), a: 1 }) }
      if (boom > 0) { ctx.globalAlpha = boom; dot(ctx, flash, w * 0.55, h * 0.78, Math.max(w, h) * 0.6 * (1.3 - boom)); ctx.globalAlpha = 1; boom -= 0.015 }
      for (const s of sparks) { s.vy += 0.25; s.x += s.vx; s.y += s.vy; s.a -= 0.012; ctx.fillStyle = `rgba(255,200,110,${s.a})`; ctx.fillRect(s.x, s.y, 2.5, 2.5) }
      sparks = sparks.filter((s) => s.a > 0)
      ctx.fillStyle = `rgba(255,230,190,${0.02 + Math.random() * 0.04})`; ctx.fillRect(0, 0, w, h)
    },
  }
}

// ═════════════ Destination finale : la mort dessine son crâne ═════════════
function skullPoints(w, h, n) {
  const c = document.createElement('canvas'), S = 120
  c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.beginPath(); g.ellipse(60, 48, 40, 42, 0, 0, Math.PI * 2); g.fill()
  g.fillRect(36, 70, 48, 26)
  g.globalCompositeOperation = 'destination-out'
  g.beginPath(); g.ellipse(44, 54, 11, 13, 0.2, 0, Math.PI * 2); g.ellipse(76, 54, 11, 13, -0.2, 0, Math.PI * 2); g.fill()
  g.beginPath(); g.moveTo(60, 66); g.lineTo(54, 78); g.lineTo(66, 78); g.fill()
  for (let i = 0; i < 5; i++) g.fillRect(40 + i * 9, 86, 3, 12)
  const d = g.getImageData(0, 0, S, S).data, pts = []
  for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) if (d[(y * S + x) * 4 + 3] > 128) pts.push([x / S, y / S])
  const size = Math.min(w, h) * 0.55, ox = w / 2 - size / 2, oy = h * 0.42 - size / 2
  return Array.from({ length: n }, () => { const p = pick(pts); return [ox + p[0] * size, oy + p[1] * size] })
}
function omenSetup(ctx, w, h) {
  const n = Math.round(Math.min(900, (w * h) / 900))
  const target = skullPoints(w, h, n)
  const ps = Array.from({ length: n }, (_, i) => ({ x: rnd(w), y: rnd(h), vx: rnd(1, 3), vy: rnd(-0.5, 0.5), tx: target[i][0], ty: target[i][1], r: rnd(0.8, 2.2) }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      const cyc = t % 600, form = cyc > 300 && cyc < 470 ? clamp((cyc - 300) / 60) : cyc >= 470 ? clamp(1 - (cyc - 470) / 40) : 0
      ctx.clearRect(0, 0, w, h)
      for (const p of ps) {
        if (form > 0) { p.x += (p.tx - p.x) * 0.06 * form + p.vx * (1 - form); p.y += (p.ty - p.y) * 0.06 * form }
        else { p.x += p.vx; p.y += p.vy + Math.sin(t * 0.02 + p.tx) * 0.4 }
        if (p.x > w + 5) { p.x = -5; p.y = rnd(h) }
        if (p.y < -5) p.y = h + 5; if (p.y > h + 5) p.y = -5
        ctx.fillStyle = `rgba(${form > 0.5 ? '235,225,200' : '200,175,110'},${0.35 + form * 0.5})`
        ctx.fillRect(p.x, p.y, p.r, p.r)
      }
      if (cyc === 300 || cyc === 304) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, 0, w, h) }
    },
  }
}

// ═════════════ Get Out : chute dans le Sunken Place ═════════════
function sunkenSetup(ctx, w, h) {
  const ps = Array.from({ length: 140 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(1, 4), l: rnd(8, 40), a: rnd(0.05, 0.25) }))
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      ctx.lineWidth = 1
      for (const p of ps) {
        p.y -= p.v; if (p.y + p.l < 0) { p.y = h + p.l; p.x = rnd(w) }
        ctx.strokeStyle = `rgba(255,255,255,${p.a})`
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y + p.l); ctx.stroke()
      }
    },
  }
}

export function renderSeries7(theme, animations) {
  const L = (setup, props = {}) => <CanvasLayer animate={animations} setup={setup} {...props} />
  switch (theme) {
    case 'surveillance':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          {L(cctvSetup, { opacity: 0.85 })}
          <div className="sv2-shade" />
        </div>
      )
    case 'contagion':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="ct2-glow" />
          {L(contagionMapSetup)}
          <div className="ct2-scan" />
        </div>
      )
    case 'fury2014':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="fy2-sun" />
          <svg className="fy2-ridge" viewBox="0 0 1600 200" preserveAspectRatio="none"><path d="M0 200 V120 l40 -6 l10 -30 l8 30 l60 8 l40 -14 h30 l6 -40 l6 40 l90 10 l60 -20 l40 10 l20 -26 l10 26 l100 12 l80 -18 l12 -36 l12 36 l90 10 l70 -14 l60 8 l40 -22 l14 22 l120 10 l90 -12 l30 -30 l30 30 l120 6 V200 Z" /></svg>
          {L(battlefieldSetup)}
          <div className="fy2-mud"><i /><i /><i /></div>
          <TankSvg />
        </div>
      )
    case 'midway':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="mw2-sun" />
          <div className="mw2-clouds a" /><div className="mw2-clouds b" />
          <div className="mw2-sea" />
          <svg className="mw2-carrier" viewBox="0 0 520 90">
            <path d="M14 52 H506 L486 82 H54 Z" /><path d="M0 46 H520 V52 H0 Z" className="deck" />
            <path d="M330 46 V22 h18 v-10 h8 v10 h14 v24 Z" /><path d="M352 12 v-10 M344 6 h16" stroke="currentColor" strokeWidth="2" />
            {Array.from({ length: 10 }, (_, i) => <rect key={i} x={30 + i * 26} y="40" width="12" height="6" className="parked" />)}
          </svg>
          <div className="mw2-smoke" />
          {L(midwaySetup)}
        </div>
      )
    case 'overlord':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="ov2-clouds" />
          <div className="ov2-search a" /><div className="ov2-search b" />
          {L(dropSetup)}
          <div className="ov2-fire" />
          <svg className="ov2-village" viewBox="0 0 1600 220" preserveAspectRatio="none"><path d="M0 220 V170 h50 l30 -24 l30 24 h40 v-30 h60 v30 h30 l40 -30 l40 30 h50 v-20 h40 v20 h60 l14 -20 v-90 l10 -30 l10 30 v90 l14 20 h70 l40 -36 l40 36 h60 v-24 h50 v24 h80 l30 -20 l30 20 h70 v-30 h40 v30 h90 l40 -30 l40 30 h60 v-16 h80 v16 h120 V220 Z" /></svg>
        </div>
      )
    case 'macbeth':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="mb2-sun" />
          <div className="mb2-haze" />
          <Army />
          {L(moorSetup)}
          <svg className="mb2-witches" viewBox="0 0 300 200" preserveAspectRatio="xMidYMax meet">
            {[60, 130, 200].map((x, i) => (
              <g key={i} className="witch" style={{ animationDelay: `${-i * 1.3}s` }}>
                <path d={`M${x} 200 C${x + 2} 160 ${x + 6} 120 ${x + 14} 96 C${x + 18} 84 ${x + 30} 84 ${x + 34} 96 C${x + 42} 120 ${x + 48} 160 ${x + 52} 200 Z`} />
                <path d={`M${x + 34} 120 C${x + 50} 130 ${x + 62} 150 ${x + 66} 176 L${x + 56} 178 C${x + 52} 158 ${x + 44} 142 ${x + 36} 136 Z`} className="cloak" />
              </g>
            ))}
          </svg>
          <div className="mb2-vignette" />
        </div>
      )
    case 'fast':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="ff2-sky" />
          {L(raceSetup)}
          <div className="ff2-vignette" />
        </div>
      )
    case 'super8':
      return (
        <div className="backdrop-layer s8-weave" aria-hidden="true">
          <div className="s82-sky" />
          <div className="s8-torch" />
          <svg className="s82-town" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice">
            <path d="M0 300 V230 h60 l40 -30 l40 30 h40 v-20 l30 -24 l30 24 v20 h80 l50 -36 l50 36 h40 v-40 h20 v40 h70 l40 -28 l40 28 h60 l50 -34 l50 34 h80 V300 Z" />
            <g className="tower"><path d="M1180 230 l14 -110 h4 l-10 110 Z M1250 230 l-14 -110 h-4 l10 110 Z M1200 160 h28 M1192 200 h44" stroke="currentColor" strokeWidth="3" /><ellipse cx="1215" cy="112" rx="44" ry="10" /><rect x="1171" y="80" width="88" height="34" /><path d="M1171 80 Q1215 56 1259 80 Z" /></g>
            <path d="M1300 300 V240 h300 V300 Z" />
            <g className="wins">{[120, 300, 420, 610, 760, 900].map((x) => <rect key={x} x={x} y="244" width="8" height="8" />)}</g>
          </svg>
          <div className="s82-train"><i /></div>
          {L(filmSetup)}
          <div className="s8-perf l" /><div className="s8-perf r" />
          <div className="s82-frame" />
        </div>
      )
    case 'finaldest':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="fd2-road" />
          <svg className="fd2-truck" viewBox="0 0 300 160">
            <rect x="20" y="40" width="260" height="80" rx="6" className="logs-bg" />
            {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={52 + (i % 5) * 50 + (i > 4 ? 25 : 0)} cy={i > 4 ? 62 : 98} r="22" className="log" />)}
            <path d="M20 70 H280 M20 104 H280" className="chain" />
            <rect x="10" y="120" width="280" height="14" />
            <rect x="24" y="126" width="22" height="8" className="tail" /><rect x="254" y="126" width="22" height="8" className="tail" />
          </svg>
          {L(omenSetup)}
          <div className="fd2-flash" />
        </div>
      )
    case 'getout':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="go2-rings"><i /><i /><i /></div>
          {L(sunkenSetup)}
          <div className="go-screen" />
          <div className="go-fall"><i /></div>
          <div className="go2-cup"><div className="go-cup"><div className="spoon" /></div><span /><span /></div>
        </div>
      )
    default:
      return null
  }
}
