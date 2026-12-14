import { useEffect, useRef, useState } from 'react'

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Canvas plein écran animé, ~30 i/s, en pause quand l'app est en arrière-plan. */
function useCanvas(ref, setup, animate) {
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let w = 0, h = 0, raf = 0, last = 0, state
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      state = setup(ctx, w, h)
    }
    const loop = (t) => {
      raf = requestAnimationFrame(loop)
      if (t - last < 33) return
      last = t
      state.draw(ctx, w, h)
    }
    resize()
    const still = !animate || reduced()
    if (still) { for (let i = 0; i < 90; i++) state.draw(ctx, w, h) }
    else raf = requestAnimationFrame(loop)
    const onVis = () => {
      cancelAnimationFrame(raf)
      if (document.visibilityState === 'visible' && !still) raf = requestAnimationFrame(loop)
    }
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [ref, setup, animate])
}

// ── Matrix : pluie de caractères ──
const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワ0123456789Z:・."=*+-<>¦'
function matrixSetup(ctx, w, h) {
  const size = w < 640 ? 14 : 18
  const cols = Math.ceil(w / size)
  const drops = Array.from({ length: cols }, () => Math.random() * -h / size)
  const speed = Array.from({ length: cols }, () => 0.35 + Math.random() * 0.65)
  ctx.fillStyle = '#000402'
  ctx.fillRect(0, 0, w, h)
  return {
    draw(ctx, w, h) {
      ctx.fillStyle = 'rgba(0, 4, 2, 0.11)'
      ctx.fillRect(0, 0, w, h)
      ctx.font = `${size}px ui-monospace, Menlo, monospace`
      for (let i = 0; i < cols; i++) {
        const y = drops[i] * size
        const ch = GLYPHS[(Math.random() * GLYPHS.length) | 0]
        ctx.fillStyle = Math.random() < 0.06 ? '#e6ffec' : '#2bd862'
        ctx.globalAlpha = 0.85
        ctx.fillText(ch, i * size, y)
        drops[i] += speed[i]
        if (y > h && Math.random() > 0.975) drops[i] = Math.random() * -20
      }
      ctx.globalAlpha = 1
    },
  }
}

// ── Avant-poste 31 : blizzard ──
function snowSetup(ctx, w, h) {
  const n = Math.round(Math.min(260, (w * h) / 5000))
  const flakes = Array.from({ length: n }, () => ({
    x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 2.2, s: 0.6 + Math.random() * 1.8, o: 0.25 + Math.random() * 0.6,
  }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.01
      ctx.clearRect(0, 0, w, h)
      const wind = 2.2 + Math.sin(t) * 1.6 + (Math.sin(t * 3.7) > 0.92 ? 4 : 0) // rafales
      for (const f of flakes) {
        f.x += wind * f.s * 0.8
        f.y += f.s * 1.1 + Math.sin(t * 4 + f.r) * 0.3
        if (f.x > w + 10) f.x = -10
        if (f.y > h + 10) { f.y = -10; f.x = Math.random() * w }
        ctx.globalAlpha = f.o
        ctx.fillStyle = '#eaf7ff'
        ctx.beginPath()
        ctx.ellipse(f.x, f.y, f.r * (1 + wind * 0.15), f.r, 0.35, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    },
  }
}

// ── Blade Runner : pluie + néons ──
function rainSetup(ctx, w, h) {
  const n = Math.round(Math.min(320, (w * h) / 4000))
  const drops = Array.from({ length: n }, () => ({
    x: Math.random() * w, y: Math.random() * h, l: 10 + Math.random() * 26, v: 10 + Math.random() * 14, o: 0.08 + Math.random() * 0.3,
    c: Math.random() < 0.25 ? '255,150,80' : '120,220,255',
  }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // halos néon qui grésillent
      const flick = Math.random() < 0.04 ? 0.4 : 1
      let g = ctx.createRadialGradient(w * 0.12, h * 0.18, 0, w * 0.12, h * 0.18, w * 0.5)
      g.addColorStop(0, `rgba(255,110,40,${0.16 * flick})`)
      g.addColorStop(1, 'rgba(255,110,40,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      g = ctx.createRadialGradient(w * 0.88, h * 0.3, 0, w * 0.88, h * 0.3, w * 0.45)
      g.addColorStop(0, `rgba(30,200,230,${0.12 + 0.03 * Math.sin(t / 20)})`)
      g.addColorStop(1, 'rgba(30,200,230,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      ctx.lineWidth = 1
      for (const d of drops) {
        d.y += d.v
        d.x -= d.v * 0.12
        if (d.y > h) { d.y = -d.l; d.x = Math.random() * (w + 100) }
        ctx.strokeStyle = `rgba(${d.c},${d.o})`
        ctx.beginPath()
        ctx.moveTo(d.x, d.y)
        ctx.lineTo(d.x + d.l * 0.12, d.y - d.l)
        ctx.stroke()
      }
    },
  }
}

// ── L'Odyssée : voyage lent dans les étoiles ──
function starsSetup(ctx, w, h) {
  const n = Math.round(Math.min(420, (w * h) / 3000))
  const mk = () => ({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: 0.05 + Math.random() * 0.95, t: Math.random() * 6 })
  const stars = Array.from({ length: n }, mk)
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      const cx = w / 2, cy = h * 0.42, s = Math.max(w, h) * 0.6
      for (const st of stars) {
        st.z -= 0.0009
        st.t += 0.05
        if (st.z <= 0.02) Object.assign(st, mk(), { z: 1 })
        const x = cx + (st.x / st.z) * s * 0.25
        const y = cy + (st.y / st.z) * s * 0.25
        if (x < 0 || x > w || y < 0 || y > h) { Object.assign(st, mk(), { z: 1 }); continue }
        const r = Math.max(0.3, (1 - st.z) * 1.8)
        ctx.globalAlpha = Math.min(1, (1 - st.z) * 1.4) * (0.75 + 0.25 * Math.sin(st.t))
        ctx.fillStyle = st.z < 0.3 ? '#fff' : '#cfd8ff'
        ctx.fillRect(x, y, r, r)
      }
      ctx.globalAlpha = 1
    },
  }
}

// ── 28 jours plus tard : grain de caméscope + parasites ──
function dvNoiseSetup(ctx) {
  const N = 120
  const off = document.createElement('canvas')
  off.width = N; off.height = N
  const octx = off.getContext('2d')
  const img = octx.createImageData(N, N)
  return {
    draw(ctx, w, h) {
      const d = img.data
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0
        d[i] = v; d[i + 1] = v * 0.92; d[i + 2] = v * 0.88; d[i + 3] = 255
      }
      octx.putImageData(img, 0, 0)
      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(off, 0, 0, w, h)
      if (Math.random() < 0.05) {
        // bandes de parasites horizontales
        for (let k = 0; k < 1 + Math.random() * 3; k++) {
          const y = Math.random() * h, bh = 2 + Math.random() * 14
          ctx.fillStyle = 'rgba(255,40,40,0.5)'; ctx.fillRect(-6, y, w, bh)
          ctx.fillStyle = 'rgba(0,230,255,0.35)'; ctx.fillRect(6, y + 2, w, bh * 0.6)
        }
      }
    },
  }
}

// ── 28 jours plus tard : coulures de sang depuis le haut de l'écran ──
function bloodSetup(ctx, w, h) {
  const n = Math.max(8, Math.round(w / 55))
  const mkDrip = (i) => ({
    x: (i + 0.2 + Math.random() * 0.6) * (w / n), len: Math.random() * 20, max: 30 + Math.random() * h * 0.28,
    v: 0.06 + Math.random() * 0.22, wd: 3 + Math.random() * 7, drop: null, wait: 0,
  })
  const drips = Array.from({ length: n }, (_, i) => mkDrip(i))
  const edge = Array.from({ length: Math.ceil(w / 12) + 2 }, () => 6 + Math.random() * 12)
  const red = (a) => `rgba(120,0,0,${a})`
  return {
    draw(ctx, w, h) {
      ctx.clearRect(0, 0, w, h)
      // liseré de sang en haut
      ctx.fillStyle = red(0.92)
      ctx.beginPath(); ctx.moveTo(0, 0)
      edge.forEach((e, i) => ctx.quadraticCurveTo(i * 12 - 6, e + 4, i * 12, e))
      ctx.lineTo(w, 0); ctx.closePath(); ctx.fill()
      for (const d of drips) {
        if (d.len < d.max) d.len += d.v * (1 + Math.random() * 0.4)
        else if (!d.drop) { d.drop = { y: d.len, v: 0.5 }; d.len = d.max * (0.4 + Math.random() * 0.3) }
        const g = ctx.createLinearGradient(0, 0, 0, d.len)
        g.addColorStop(0, '#4a0000'); g.addColorStop(1, '#8e0606')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.moveTo(d.x - d.wd / 2, 0)
        ctx.lineTo(d.x - d.wd * 0.35, d.len)
        ctx.lineTo(d.x + d.wd * 0.35, d.len)
        ctx.lineTo(d.x + d.wd / 2, 0)
        ctx.fill()
        ctx.beginPath(); ctx.arc(d.x, d.len, d.wd * 0.55, 0, Math.PI * 2); ctx.fillStyle = '#8e0606'; ctx.fill()
        ctx.beginPath(); ctx.arc(d.x - d.wd * 0.15, d.len - d.wd * 0.15, d.wd * 0.15, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,120,120,0.35)'; ctx.fill()
        if (d.drop) {
          d.drop.v += 0.35; d.drop.y += d.drop.v
          ctx.beginPath(); ctx.ellipse(d.x, d.drop.y, d.wd * 0.4, d.wd * 0.7, 0, 0, Math.PI * 2); ctx.fillStyle = '#9b0a0a'; ctx.fill()
          if (d.drop.y > h + 20) { d.drop = null; d.max = d.len + 20 + Math.random() * h * 0.2 }
        }
      }
    },
  }
}

// ── Heat : Los Angeles la nuit, fenêtres et autoroute ──
function heatSetup(ctx, w, h) {
  const ground = h * 0.86
  const buildings = []
  const windows = []
  let x = -10
  while (x < w + 10) {
    const bw = 26 + Math.random() * 64
    const tall = Math.random() < 0.12 ? 2 : 1
    const bh = h * (0.06 + Math.random() * 0.2) * tall
    buildings.push({ x, y: ground - bh, w: bw, h: bh, antenna: tall === 2 && Math.random() < 0.6 })
    for (let wy = ground - bh + 7; wy < ground - 6; wy += 8)
      for (let wx = x + 5; wx < x + bw - 5; wx += 7)
        if (Math.random() < 0.3) windows.push({ x: wx, y: wy, warm: Math.random() < 0.65, on: Math.random() < 0.9 })
    x += bw + 1 + Math.random() * 3
  }
  const lanes = [ground + (h - ground) * 0.3, ground + (h - ground) * 0.48, ground + (h - ground) * 0.68, ground + (h - ground) * 0.86]
  const mkCar = (lane, init) => ({ lane, x: init ? Math.random() * w : lane % 2 ? -40 : w + 40, v: (lane % 2 ? 1 : -1) * (2.2 + Math.random() * 3.4) })
  const cars = Array.from({ length: Math.round(w / 22) }, (_, i) => mkCar(i % 4, true))
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // halo de la ville
      const glow = ctx.createLinearGradient(0, ground - h * 0.35, 0, ground)
      glow.addColorStop(0, 'rgba(40,110,200,0)'); glow.addColorStop(1, 'rgba(70,140,230,0.22)')
      ctx.fillStyle = glow; ctx.fillRect(0, ground - h * 0.35, w, h * 0.35)
      for (const b of buildings) {
        ctx.fillStyle = '#040912'; ctx.fillRect(b.x, b.y, b.w, b.h)
        ctx.fillStyle = 'rgba(120,170,255,0.08)'; ctx.fillRect(b.x, b.y, 1, b.h)
        if (b.antenna) {
          ctx.fillStyle = '#040912'; ctx.fillRect(b.x + b.w / 2 - 1, b.y - 26, 2, 26)
          if ((t >> 4) % 2) { ctx.fillStyle = '#ff3030'; ctx.fillRect(b.x + b.w / 2 - 2, b.y - 28, 4, 4) }
        }
      }
      if (Math.random() < 0.3) { const wnd = windows[(Math.random() * windows.length) | 0]; if (wnd) wnd.on = !wnd.on }
      for (const wnd of windows) {
        if (!wnd.on) continue
        ctx.fillStyle = wnd.warm ? 'rgba(255,205,130,0.75)' : 'rgba(170,215,255,0.7)'
        ctx.fillRect(wnd.x, wnd.y, 3, 4)
      }
      // autoroute
      ctx.fillStyle = 'rgba(2,5,10,0.9)'; ctx.fillRect(0, ground, w, h - ground)
      ctx.lineCap = 'round'
      for (const c of cars) {
        c.x += c.v
        if (c.v > 0 ? c.x > w + 60 : c.x < -60) Object.assign(c, mkCar(c.lane, false))
        const y = lanes[c.lane]
        const col = c.v < 0 ? '255,250,235' : '255,40,30'
        const tail = c.v * 9
        ctx.strokeStyle = `rgba(${col},0.18)`; ctx.lineWidth = 7
        ctx.beginPath(); ctx.moveTo(c.x, y); ctx.lineTo(c.x - tail, y); ctx.stroke()
        ctx.strokeStyle = `rgba(${col},0.9)`; ctx.lineWidth = 2
        ctx.beginPath(); ctx.moveTo(c.x, y); ctx.lineTo(c.x - tail * 0.5, y); ctx.stroke()
      }
    },
  }
}

// ── Halloween : feuilles mortes ──
function leavesSetup(ctx, w, h) {
  const colors = ['#d2691e', '#b5470b', '#8b2c0b', '#e0a030', '#6b3a1a', '#c2410c']
  const n = Math.round(Math.min(60, (w * h) / 22000))
  const mk = (init) => ({
    x: Math.random() * w, y: init ? Math.random() * h : -20, r: 6 + Math.random() * 10, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.08,
    vy: 0.5 + Math.random() * 1.1, sway: Math.random() * 6, c: colors[(Math.random() * colors.length) | 0],
  })
  const leaves = Array.from({ length: n }, () => mk(true))
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.02
      ctx.clearRect(0, 0, w, h)
      for (const l of leaves) {
        l.y += l.vy
        l.x += Math.sin(t + l.sway) * 1.1 + 0.4
        l.rot += l.vr
        if (l.y > h + 30 || l.x > w + 30) Object.assign(l, mk(false))
        ctx.save()
        ctx.translate(l.x, l.y); ctx.rotate(l.rot); ctx.scale(1, Math.abs(Math.cos(t * 1.5 + l.sway)) * 0.6 + 0.4)
        ctx.globalAlpha = 0.85
        ctx.fillStyle = l.c
        ctx.beginPath()
        ctx.moveTo(-l.r, 0)
        ctx.quadraticCurveTo(-l.r * 0.2, -l.r * 0.65, l.r, 0)
        ctx.quadraticCurveTo(-l.r * 0.2, l.r * 0.65, -l.r, 0)
        ctx.fill()
        ctx.strokeStyle = 'rgba(40,15,5,0.6)'; ctx.lineWidth = 0.8
        ctx.beginPath(); ctx.moveTo(-l.r * 1.25, 0); ctx.lineTo(l.r * 0.9, 0); ctx.stroke()
        ctx.restore()
      }
      ctx.globalAlpha = 1
    },
  }
}

// Compteur façon caméscope : « ● REC  JOUR 28  00:00:00 »
function DvCounter({ animate }) {
  const [s, setS] = useState(() => Math.floor(Math.random() * 3600))
  useEffect(() => {
    if (!animate) return
    const id = setInterval(() => setS((v) => v + 1), 1000)
    return () => clearInterval(id)
  }, [animate])
  const p = (n) => String(n).padStart(2, '0')
  return (
    <div className="dv-rec"><b>●</b> REC &nbsp; JOUR 28 &nbsp; {p(Math.floor(s / 3600) % 24)}:{p(Math.floor(s / 60) % 60)}:{p(s % 60)}</div>
  )
}

const Biohazard = () => (
  <svg className="biohazard" viewBox="0 0 200 200" fill="#e3170a">
    {[0, 120, 240].map((a) => (
      <g key={a} transform={`rotate(${a} 100 100)`}>
        <path d="M100 100 m0 -30 a40 40 0 1 1 -1 0 z" fill="none" />
        <path fillRule="evenodd" d="M100 20 a46 46 0 0 1 40 69 a34 34 0 0 0 -40 -54 a34 34 0 0 0 -40 54 a46 46 0 0 1 40 -69 z M100 52 a20 20 0 1 0 0.1 0 z" />
      </g>
    ))}
    <circle cx="100" cy="100" r="12" fill="none" stroke="#e3170a" strokeWidth="6" />
    <circle cx="100" cy="100" r="56" fill="none" stroke="#e3170a" strokeWidth="9" strokeDasharray="30 20" />
  </svg>
)

const Pumpkin = () => (
  <svg className="pumpkin" viewBox="0 0 220 200">
    <defs>
      <radialGradient id="pk" cx="45%" cy="40%" r="65%"><stop offset="0" stopColor="#ff9a2e" /><stop offset="0.6" stopColor="#e2620a" /><stop offset="1" stopColor="#8a3204" /></radialGradient>
      <radialGradient id="fire" cx="50%" cy="55%" r="60%"><stop offset="0" stopColor="#fff7c2" /><stop offset="0.45" stopColor="#ffcc33" /><stop offset="1" stopColor="#ff6a00" /></radialGradient>
    </defs>
    <path d="M104 38 C100 22 108 10 122 6 L126 14 C116 18 112 26 114 38 Z" fill="#4a3a1a" />
    <ellipse cx="60" cy="118" rx="52" ry="70" fill="url(#pk)" />
    <ellipse cx="160" cy="118" rx="52" ry="70" fill="url(#pk)" />
    <ellipse cx="110" cy="116" rx="58" ry="76" fill="url(#pk)" />
    <path d="M110 42 C96 80 96 150 110 192 M70 52 C52 90 54 150 72 186 M150 52 C168 90 166 150 148 186" stroke="#9a3e05" strokeWidth="2.5" fill="none" opacity="0.7" />
    <g className="glow" fill="url(#fire)">
      <path d="M62 96 L86 70 L96 102 Z" />
      <path d="M158 96 L134 70 L124 102 Z" />
      <path d="M102 108 L110 94 L118 108 Z" />
      <path d="M50 128 Q110 180 170 128 L160 134 L152 124 L142 140 L132 128 L120 146 L110 132 L100 146 L88 128 L78 140 L68 124 L60 134 Z" />
    </g>
  </svg>
)

function CanvasLayer({ setup, animate, opacity = 1 }) {
  const ref = useRef(null)
  useCanvas(ref, setup, animate)
  return <canvas ref={ref} className="absolute inset-0" style={{ opacity }} />
}

export default function ThemeBackdrop({ theme, animations }) {
  switch (theme) {
    case 'matrix':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <CanvasLayer setup={matrixSetup} animate={animations} opacity={0.42} />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#000402_100%)]" />
        </div>
      )
    case 'synthwave':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="sw-stars" />
          <div className="sw-sun" />
          <div className="sw-floor"><div className="sw-grid" /></div>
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
            </div>
            <div className="crt-vignette" />
            <div className="mu-label">MU/TH/UR 6000 · INTERFACE 2037 · USCSS NOSTROMO<span className="mu-cursor"> ▌</span></div>
          </div>
          <div className="crt-lines" aria-hidden="true" />
        </>
      )
    case 'thing':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="cold-flicker" />
          <CanvasLayer setup={snowSetup} animate={animations} opacity={0.8} />
          <div className="frost" />
        </div>
      )
    case 'streaming':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="stream-glow" />
          <div className="stream-bars">
            {Array.from({ length: 9 }, (_, i) => <span key={i} style={{ animationDelay: `${i * 0.18}s` }} />)}
          </div>
        </div>
      )
    case 'bladerunner':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <CanvasLayer setup={rainSetup} animate={animations} />
        </div>
      )
    case 'odyssey':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <CanvasLayer setup={starsSetup} animate={animations} />
          <div className="ody-sun" />
          <div className="ody-flare" />
          <div className="ody-planet" />
          <div className="stargate"><i /><i /></div>
          <div className="hal" />
        </div>
      )
    case '28days':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="rage-shake">
            <Biohazard />
            <div className="quarantine">
              <span>{'QUARANTAINE · ZONE INFECTÉE · ÉVACUATION IMMÉDIATE · NE PAS APPROCHER · VIRUS DE LA RAGE · '.repeat(6)}</span>
            </div>
            <CanvasLayer setup={bloodSetup} animate={animations} />
          </div>
          <CanvasLayer setup={dvNoiseSetup} animate={animations} opacity={0.07} />
          <div className="rage-heart" />
          <div className="rage-flash" />
          <DvCounter animate={animations} />
        </div>
      )
    case 'heat':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="searchlight a" />
          <div className="searchlight b" />
          <div className="heat-haze" />
          <CanvasLayer setup={heatSetup} animate={animations} />
        </div>
      )
    case 'halloween':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="moon" />
          <div className="clouds" />
          <CanvasLayer setup={leavesSetup} animate={animations} />
          <div className="fog" />
          <div className="fog b" />
          <Pumpkin />
          <div className="pov-breath" />
          <div className="haddon">Haddonfield · 31 octobre</div>
        </div>
      )
    default:
      return null
  }
}
