import { useEffect, useRef } from 'react'

export const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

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
      state?.destroy?.()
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
      state?.destroy?.()
    }
  }, [ref, setup, animate])
}


export default function CanvasLayer({ setup, animate, opacity = 1, className = "" }) {
  const ref = useRef(null)
  useCanvas(ref, setup, animate)
  return <canvas ref={ref} className={`absolute inset-0 ${className}`} style={{ opacity }} />
}

