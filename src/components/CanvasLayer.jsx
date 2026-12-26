import { useEffect, useRef } from 'react'

export const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Canvas plein écran animé, ~30 i/s, en pause quand l'app est en arrière-plan. */
function useCanvas(ref, setup, animate) {
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let w = 0, h = 0, raf = 0, last = 0, state
    // Qualité adaptative : si l'appareil peine, on baisse la résolution puis la cadence
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5), ema = 0, frames = 0, gap = 33, prev = 0, slow = 0
    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      state?.destroy?.()
      state = setup(ctx, w, h)
    }
    const loop = (t) => {
      raf = requestAnimationFrame(loop)
      // fluidité réelle de l'écran (rendu compris) : intervalle entre deux images du navigateur
      if (prev && t - prev < 500) slow = slow * 0.95 + (t - prev) * 0.05
      prev = t
      if (t - last < gap) return
      last = t
      const t0 = performance.now()
      state.draw(ctx, w, h)
      ema = ema * 0.92 + (performance.now() - t0) * 0.08
      const lag = ema > 18 || slow > 40
      if (++frames === 45 && lag && dpr > 1) { dpr = 1; ema = 0; slow = 0; frames = 0; resize() }
      else if (frames > 45) gap = ema > 24 || slow > 45 ? 50 : 33
    }
    resize()
    const still = !animate || reduced()
    if (still) { for (let i = 0; i < 90; i++) state.draw(ctx, w, h) }
    else raf = requestAnimationFrame(loop)
    const onVis = () => {
      cancelAnimationFrame(raf)
      prev = 0
      if (document.visibilityState === 'visible' && !still) raf = requestAnimationFrame(loop)
    }
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVis)
      state?.destroy?.()
    }
  }, [ref, setup, animate])
}


export default function CanvasLayer({ setup, animate, opacity = 1, className = "" }) {
  const ref = useRef(null)
  useCanvas(ref, setup, animate)
  return <canvas ref={ref} className={`absolute inset-0 ${className}`} style={{ opacity }} />
}

