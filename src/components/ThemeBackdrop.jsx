import { useEffect, useRef } from 'react'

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
    default:
      return null
  }
}
