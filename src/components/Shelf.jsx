import { memo, useState } from 'react'
import { ChevronDown } from 'lucide-react'

// Étagère : toute la collection vue par la tranche, comme sur un vrai meuble.
// Chaque tranche reprend l'affiche du film ; touchez-la pour ouvrir la fiche.

const PALETTES = ['#3b1f2b', '#1f2f3b', '#2f3b1f', '#3b2f1f', '#2b1f3b', '#1f3b35', '#3b1f1f', '#26303f']
const hash = (s) => [...(s || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)

const BAND = { bluray: 'Blu-ray', uhd: '4K', steelbook: '', collector: 'Coffret' }

const Spine = memo(function Spine({ item, src, onOpen }) {
  const f = item.format || 'bluray'
  const bg = src ? `url("${src}")` : 'none'
  return (
    <button
      type="button"
      onClick={() => onOpen(item.id)}
      title={item.title}
      aria-label={`Ouvrir ${item.title}`}
      className={`spine spine-${f}`}
      style={{ '--art': bg, '--tint': PALETTES[Math.abs(hash(item.title)) % PALETTES.length] }}
    >
      {BAND[f] && <span className="spine-band">{BAND[f]}</span>}
      <span className="spine-title">{item.title}</span>
      {item.year && <span className="spine-year">{String(item.year).slice(-2)}</span>}
    </button>
  )
})

function Shelf({ items, urls, onOpen }) {
  const [open, setOpen] = useState(() => localStorage.getItem('mb:shelf') !== 'off')
  const toggle = () => {
    localStorage.setItem('mb:shelf', open ? 'off' : 'on')
    setOpen(!open)
  }
  if (!items.length) return null
  const steel = items.filter((i) => i.format === 'steelbook').length
  const box = items.filter((i) => i.format === 'collector').length
  const uhd = items.filter((i) => i.format === 'uhd').length
  return (
    <section className="animate-rise" aria-label="Mon étagère">
      <button type="button" onClick={toggle} aria-expanded={open} className="mb-2.5 flex w-full items-center gap-2 text-left">
        <span className="theme-title font-title shrink-0 whitespace-nowrap text-[18px] font-medium text-neutral-100 sm:text-[21px]">Mon étagère</span>
        <span className="truncate text-[12.5px] text-neutral-500 tabular-nums sm:text-[13.5px]">
          {items.length} boîtiers{steel ? ` · ${steel} steelbooks` : ''}{box ? ` · ${box} coffrets` : ''}{uhd ? ` · ${uhd} en 4K` : ''}
        </span>
        <ChevronDown className={`ml-auto size-5 shrink-0 text-neutral-500 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="shelf">
          {items.map((it) => (
            <Spine key={it.id} item={it} src={urls[it.id] || it.imageUrl} onOpen={onOpen} />
          ))}
        </div>
      )}
    </section>
  )
}

export default memo(Shelf)
