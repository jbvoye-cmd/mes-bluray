import { memo } from 'react'
import { formatById } from '../lib/formats'

// Palettes « affiche de cinéma » : [lumière, ombre, accent]
const PALETTES = [
  ['#1f2747', '#07080f', '#e8c36a'],
  ['#4a1a1f', '#0e0506', '#f2dcb8'],
  ['#123433', '#040d0d', '#9fe3cf'],
  ['#33243f', '#0b070f', '#efbfdc'],
  ['#3b2f16', '#0c0904', '#f4cc7e'],
  ['#18293a', '#05090e', '#f39a6b'],
  ['#2d2d31', '#08080a', '#e9e4da'],
  ['#3a1630', '#0c040a', '#f7b267'],
]

function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return h >>> 0
}

function titleSize(len, condensed) {
  const steps = condensed ? [22, 17, 13.5, 11, 9] : [15, 12, 10, 8.4, 7]
  if (len <= 7) return steps[0]
  if (len <= 13) return steps[1]
  if (len <= 22) return steps[2]
  if (len <= 34) return steps[3]
  return steps[4]
}

/** Affiche générée automatiquement quand aucune image n'est fournie. */
function TypoPoster({ title, year, format, compact = false }) {
  const t = (title || 'Sans titre').trim()
  const h = hash(t)
  const [light, dark, accent] = PALETTES[h % PALETTES.length]
  const condensed = (h >> 4) % 3 === 0
  const fmt = formatById(format)
  // Taille du titre en fonction du mot le plus long (évite les césures disgracieuses)
  const longest = Math.max(...t.split(/\s+/).map((w) => w.length))
  const size = Math.min(titleSize(t.length, condensed), (condensed ? 150 : 118) / Math.max(longest, 4))

  return (
    <div
      className="@container relative isolate flex h-full w-full flex-col items-center overflow-hidden select-none"
      style={{ background: `radial-gradient(130% 75% at 50% 8%, ${light} 0%, ${dark} 72%)` }}
      aria-hidden="true"
    >
      <div className="grain pointer-events-none absolute inset-0 -z-10" />
      <div
        className="pointer-events-none absolute -z-10 rounded-full blur-2xl"
        style={{ width: '90cqw', height: '90cqw', top: '18cqw', background: accent, opacity: 0.09 }}
      />
      <div className="pointer-events-none absolute" style={{ inset: '4.5cqw', border: `1px solid ${accent}38` }} />

      <div
        className={`${compact ? 'mt-[19cqw]' : 'mt-[12cqw]'} font-sans font-semibold uppercase`}
        style={{ color: accent, fontSize: '3.6cqw', letterSpacing: '0.42em', paddingLeft: '0.42em' }}
      >
        {compact ? '\u00a0' : fmt.badge}
      </div>
      <div className="mt-[3cqw] h-px" style={{ width: '14cqw', background: compact ? 'transparent' : `${accent}80` }} />

      <div className="flex flex-1 items-center px-[10cqw]">
        <div
          lang="fr"
          className={
            condensed
              ? 'text-center font-display leading-[0.92] uppercase'
              : 'text-center font-serif leading-[1.02] font-medium italic'
          }
          style={{
            fontSize: `${size}cqw`,
            color: '#f6f1e7',
            letterSpacing: condensed ? '0.02em' : '-0.01em',
            textWrap: 'balance',
            overflowWrap: 'anywhere',
            textShadow: '0 2px 24px rgba(0,0,0,.45)',
          }}
        >
          {t}
        </div>
      </div>

      <div className={`${compact ? 'mb-[17cqw]' : 'mb-[11cqw]'} flex flex-col items-center gap-[2.5cqw]`}>
        <div className="flex items-center gap-[2.5cqw]" style={{ color: `${accent}aa` }}>
          <span className="h-px" style={{ width: '8cqw', background: 'currentColor' }} />
          <span style={{ fontSize: '2.4cqw' }}>✦</span>
          <span className="h-px" style={{ width: '8cqw', background: 'currentColor' }} />
        </div>
        {year ? (
          <div className="font-serif tabular-nums" style={{ color: '#e8e1d3', fontSize: '5.4cqw', letterSpacing: '0.18em' }}>
            {year}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default memo(TypoPoster)
