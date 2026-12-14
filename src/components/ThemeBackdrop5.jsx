import { useEffect, useState } from 'react'
import CanvasLayer from './CanvasLayer'

// Série 5 : Godzilla, District 9, Saw, Conjuring, Scarface, Le Jour d'après.

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))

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

function Typewriter({ lines, className, animate, speed = 80, pause = 2600 }) {
  const [i, setI] = useState(0)
  const [n, setN] = useState(animate ? 0 : lines[0].length)
  useEffect(() => {
    if (!animate) return
    const line = lines[i % lines.length]
    const id = setTimeout(() => {
      if (n < line.length) setN(n + 1)
      else { setI(i + 1); setN(0) }
    }, n < line.length ? speed + rnd(50) : pause)
    return () => clearTimeout(id)
  }, [animate, i, n, lines, speed, pause])
  return (
    <div className={className}>
      {lines[i % lines.length].slice(0, n)}
      <span className="tw-cursor">▌</span>
    </div>
  )
}

// ═════════ Particules génériques (pluie de cendres, poussière, neige) ═════════
const driftSetup = ({ rgb, count, vx, vy, size, alpha, wobble = 0.5 }) => (ctx, w, h) => {
  const spr = glow(rgb)
  const n = Math.round(Math.min(count, (w * h) / 4000))
  const ps = Array.from({ length: n }, () => ({ x: rnd(w), y: rnd(h), s: rnd(size[0], size[1]), k: rnd(0.5, 1.5), ph: rnd(6) }))
  let t = 0
  return {
    draw(ctx, w, h) {
      t += 0.02
      ctx.clearRect(0, 0, w, h)
      for (const p of ps) {
        p.x += vx * p.k + Math.sin(t * 2 + p.ph) * wobble
        p.y += vy * p.k
        if (p.y > h + 10) { p.y = -10; p.x = rnd(w) }
        if (p.y < -10) { p.y = h + 10; p.x = rnd(w) }
        if (p.x > w + 10) p.x = -10
        if (p.x < -10) p.x = w + 10
        ctx.globalAlpha = alpha * (0.5 + p.k / 3)
        dot(ctx, spr, p.x, p.y, p.s)
      }
      ctx.globalAlpha = 1
    },
  }
}
const godzillaAsh = driftSetup({ rgb: '170,190,210', count: 220, vx: 0.4, vy: 1.1, size: [1.5, 3.5], alpha: 0.55 })
const d9Dust = driftSetup({ rgb: '230,170,110', count: 160, vx: 0.9, vy: -0.1, size: [2, 6], alpha: 0.35, wobble: 0.3 })
const motes = driftSetup({ rgb: '255,230,180', count: 90, vx: 0.05, vy: -0.08, size: [1.5, 3.5], alpha: 0.4, wobble: 0.25 })
const blizzard = driftSetup({ rgb: '255,255,255', count: 520, vx: 6, vy: 2.4, size: [1.5, 4.5], alpha: 0.8, wobble: 1 })

// ═════════ Scarface : globe néon ═════════
function Globe() {
  return (
    <div className="sf-globe">
      <div className="sf-sphere"><i /><i /><i /><i /></div>
      <svg className="sf-ring" viewBox="0 0 300 300">
        <defs><path id="sfr" d="M150 150 m-128 0 a128 128 0 1 1 256 0 a128 128 0 1 1 -256 0" /></defs>
        <text><textPath href="#sfr">THE WORLD IS YOURS · THE WORLD IS YOURS · </textPath></text>
      </svg>
    </div>
  )
}

const SAW = ['Bonjour.', 'Je veux jouer à un jeu.', 'Vivre ou mourir, à toi de choisir.', 'Le jeu est terminé.']

export function renderMoreCollectionThemes(theme, animations) {
  switch (theme) {
    case 'godzilla':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="gz-sky" />
          <div className="gz-search a" /><div className="gz-search b" />
          <svg className="gz-kaiju" viewBox="0 0 720 300" preserveAspectRatio="xMidYMax meet">
            <path className="body" d="M60 300 C90 230 160 190 250 175 C330 160 420 158 500 175 C580 190 640 230 670 300 Z" />
            <g className="plates"><path d="M124 210 L150 140 L176 210 Z" /><path d="M168 190 L200 80 L232 190 Z" /><path d="M217 175 L255 25 L293 175 Z" /><path d="M273 165 L315 -20 L357 165 Z" /><path d="M333 162 L375 -38 L417 162 Z" /><path d="M395 168 L435 -12 L475 168 Z" /><path d="M456 180 L490 40 L524 180 Z" /><path d="M512 195 L540 95 L568 195 Z" /><path d="M563 212 L585 146 L607 212 Z" /></g>
          </svg>
          <svg className="gz-city" viewBox="0 0 1600 260" preserveAspectRatio="none">
            <path d="M0 260 V170 h60 v-40 h40 v60 h50 v-110 h30 v-20 h20 v20 h20 v130 h40 v-70 h60 v90 h40 v-150 l20 -30 l20 30 v150 h50 v-60 h70 v80 h40 v-120 h50 v120 h60 v-90 h30 v-30 h30 v120 h50 v-160 h20 v-30 h10 v30 h20 v160 h60 v-70 h50 v100 h40 v-130 h60 v130 h50 v-80 h50 v-30 h30 v110 h60 V260 Z" />
          </svg>
          <CanvasLayer animate={animations} setup={godzillaAsh} />
          <div className="gz-alert">MONARCH · ALERTE TITAN · CATÉGORIE 5 · ÉVACUATION EN COURS</div>
        </div>
      )
    case 'district9':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="d9-sky" />
          <svg className="d9-ship" viewBox="0 0 800 260">
            <ellipse cx="400" cy="120" rx="390" ry="70" />
            <path d="M60 120 Q400 260 740 120 Q400 190 60 120 Z" className="under" />
            <g className="ribs">{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${60 + i * 32} 120 L${150 + i * 23} 170`} />)}</g>
            <circle cx="400" cy="170" r="16" className="core" />
            <g className="hang">{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${230 + i * 40} 158 v${12 + (i % 3) * 14}`} />)}</g>
          </svg>
          <CanvasLayer animate={animations} setup={d9Dust} />
          <svg className="d9-slum" viewBox="0 0 1600 140" preserveAspectRatio="none">
            <path d="M0 140 V100 l40 -12 l40 10 l10 -24 h50 l30 18 l40 -6 v-20 l60 8 l20 20 l50 -10 l40 14 l30 -26 h60 l20 22 l60 -8 l40 12 l20 -30 l70 10 l30 18 l50 -14 l40 6 l20 -22 h60 l30 26 l60 -12 l40 10 l20 -18 l60 8 l40 16 l50 -20 l50 14 l40 -6 l30 10 V140 Z" />
            <path d="M380 70 v-40 M1180 74 v-50 M1188 30 h-16" stroke="currentColor" strokeWidth="3" />
          </svg>
          <div className="d9-sign">
            <span className="d9-ban"><svg viewBox="0 0 40 40"><path d="M12 30 q-4 -10 2 -16 q4 -4 6 -10 q3 6 6 10 q6 6 2 16 M16 18 l-6 -6 M24 18 l6 -6" /></svg></span>
            <span>Réservé aux humains<small>Bus · Sanitaires · Collection de Blu-ray</small></span>
          </div>
          <div className="d9-mnu">MNU · DISTRICT 9 · ZONE D'EXCLUSION</div>
        </div>
      )
    case 'jigsaw':
      return (
        <>
          <div className="backdrop-layer saw-flicker" aria-hidden="true">
            <div className="saw-tiles" />
            <div className="saw-bulb" />
            <svg className="saw-billy" viewBox="0 0 120 160">
              <ellipse cx="60" cy="70" rx="44" ry="58" fill="#efeae0" />
              <path d="M18 40 Q20 6 60 8 Q100 6 102 40 Q90 22 60 22 Q30 22 18 40 Z" fill="#111" />
              <ellipse cx="42" cy="60" rx="9" ry="7" fill="#000" /><ellipse cx="78" cy="60" rx="9" ry="7" fill="#000" />
              <circle cx="42" cy="59" r="2.2" fill="#e01818" className="pupil" /><circle cx="78" cy="59" r="2.2" fill="#e01818" className="pupil" />
              <path d="M30 86 a8 8 0 1 1 1 0 M90 86 a8 8 0 1 0 -1 0" stroke="#c0101a" strokeWidth="3" fill="none" />
              <path d="M28 82 q2 -6 6 -2 q-4 6 -8 0 M92 82 q-2 -6 -6 -2 q4 6 8 0" stroke="#c0101a" strokeWidth="2" fill="none" />
              <path d="M44 100 Q60 108 76 100 L72 120 Q60 124 48 120 Z" fill="#c0101a" />
              <path d="M48 104 v16 M72 104 v16" stroke="#600" strokeWidth="2" />
              <path d="M30 128 Q60 150 90 128 L96 160 H24 Z" fill="#111" /><path d="M54 132 l6 10 l6 -10 z" fill="#c0101a" />
            </svg>
            <Typewriter className="saw-tape" lines={SAW} animate={animations} speed={95} pause={2800} />
            <div className="saw-timer"><span>00:59</span></div>
          </div>
          <div className="saw-grime" aria-hidden="true" />
        </>
      )
    case 'conjuring':
      return (
        <div className="backdrop-layer conj-flicker" aria-hidden="true">
          <div className="conj-wall" />
          <div className="conj-door" />
          <CanvasLayer animate={animations} setup={motes} />
          <div className="conj-box">
            <div className="conj-carousel"><i /><i /><i /><i /></div>
            <div className="conj-base" />
            <span className="note a">♪</span><span className="note b">♫</span><span className="note c">♪</span>
          </div>
          <div className="conj-clap"><span>👏</span><span>👏</span></div>
          <div className="conj-msg">Tu veux jouer à cache-cache ?</div>
          <div className="conj-vignette" />
        </div>
      )
    case 'scarface':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="sf-sky" />
          <div className="sf-sun" />
          <div className="sf-sea" />
          <Globe />
          <div className="sf-blimp"><span>THE WORLD IS YOURS</span></div>
          <div className="sf-neon">Miami · 1983</div>
        </div>
      )
    case 'dayafter':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="da-sky" />
          <svg className="da-liberty" viewBox="0 0 200 400" preserveAspectRatio="xMidYMax meet">
            <path d="M118 30 l4 -24 l6 2 l-4 26 z M120 34 q8 4 8 14 l-4 30 q8 10 4 24 l-8 4 q4 30 0 70 l18 140 h-90 l14 -110 q-8 -40 4 -80 q4 -16 18 -22 l-2 -12 q-14 -4 -14 -18 q0 -14 14 -16 l-12 -10 l16 4 l0 -14 l8 12 l6 -12 l2 14 l14 -6 l-10 12 q6 0 8 6 z" />
          </svg>
          <div className="da-snowbank" />
          <CanvasLayer animate={animations} setup={blizzard} />
          <div className="da-frost" />
          <div className="da-temp"><b>NEW YORK</b><span className="v">−72 °C</span><span>Œil de la tempête · ne sortez pas</span></div>
        </div>
      )
    default:
      return null
  }
}
