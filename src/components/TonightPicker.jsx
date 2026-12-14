import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { X, Dices, RotateCcw, Eye, Clock, Clapperboard } from 'lucide-react'
import Poster from './Poster'
import { GENRES } from '../lib/formats'

const CARD = 132 // largeur d'une affiche + marge (px)
const LEN = 34
const STOP = 28

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

/** « Qu'est-ce que je regarde ce soir ? » : une machine à sous d'affiches */
export default function TonightPicker({ items, urls, onOpen, onClose }) {
  const [genre, setGenre] = useState('all')
  const pool = useMemo(
    () => items.filter((i) => i.list === 'collection' && !i.loan?.to && (genre === 'all' || i.genre === genre)),
    [items, genre],
  )
  const genres = useMemo(() => GENRES.filter((g) => items.some((i) => i.list === 'collection' && i.genre === g.id)), [items])
  const [reel, setReel] = useState(null) // { strip, spin }
  const [done, setDone] = useState(false)
  const boxRef = useRef(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const spin = useCallback(() => {
    if (!pool.length) return
    const winner = pick(pool)
    const strip = Array.from({ length: LEN }, (_, i) => (i === STOP ? winner : pick(pool)))
    setDone(false)
    setReel({ strip, spin: 0, key: Date.now() })
    // Deux images plus tard : on lance la rotation (la transition CSS fait le reste)
    requestAnimationFrame(() => requestAnimationFrame(() => setReel((r) => r && { ...r, spin: 1 })))
  }, [pool])

  useEffect(() => { spin() }, [spin])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const winner = reel?.strip[STOP]
  const jitter = useMemo(() => (Math.random() - 0.5) * 50, [reel?.key]) // eslint-disable-line react-hooks/exhaustive-deps
  const x = reel?.spin ? width / 2 - (STOP * CARD + CARD / 2) : width / 2 - CARD / 2 + jitter

  return (
    <div className="animate-fade-in fixed inset-0 z-[60] flex items-center justify-center bg-black/85 backdrop-blur-md" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Que regarder ce soir ?" className="animate-pop-in relative w-full max-w-3xl px-3 pb-[max(env(safe-area-inset-bottom),1rem)]">
        <button type="button" onClick={onClose} aria-label="Fermer" className="absolute -top-14 right-4 grid size-11 place-items-center rounded-full bg-white/10 text-neutral-200 hover:bg-white/15">
          <X className="size-5" />
        </button>
        <h2 className="theme-title font-title flex items-center justify-center gap-2.5 text-center text-[26px] text-neutral-50 italic sm:text-[32px]">
          <Dices className="size-7 text-gold-400" /> Ce soir, on regarde…
        </h2>

        <div className="no-scrollbar mt-4 flex overflow-x-auto px-1">
          <div className="mx-auto flex gap-1.5">
          {[{ id: 'all', label: 'Tout' }, ...genres].map((g) => (
            <button key={g.id} type="button" onClick={() => setGenre(g.id)} className={`h-8 shrink-0 rounded-full px-3 text-[12.5px] font-medium ring-1 transition ${genre === g.id ? 'bg-gold-400 text-on-accent ring-gold-400' : 'text-neutral-400 ring-white/15 hover:text-neutral-100'}`}>
              {g.label}
            </button>
          ))}
          </div>
        </div>

        <div ref={boxRef} className="tonight-reel relative mt-5 h-[200px] overflow-hidden">
          {reel && width > 0 && (
            <div
              key={reel.key}
              className="absolute top-2 left-0 flex"
              style={{
                transform: `translateX(${x}px)`,
                transition: reel.spin ? 'transform 3.6s cubic-bezier(0.12, 0.72, 0.1, 1)' : 'none',
              }}
              onTransitionEnd={() => { setDone(true); navigator.vibrate?.(30) }}
            >
              {reel.strip.map((it, i) => (
                <div key={i} className={`mx-[6px] h-[180px] w-[120px] shrink-0 overflow-hidden rounded-lg ring-1 ring-white/10 transition duration-500 ${done && i === STOP ? 'tonight-win' : done ? 'opacity-30' : ''}`}>
                  <Poster src={urls[it.id] || it.imageUrl} title={it.title} year={it.year} format={it.format} compact />
                </div>
              ))}
            </div>
          )}
          <div className="tonight-pointer pointer-events-none absolute inset-y-0 left-1/2 w-[132px] -translate-x-1/2" />
        </div>

        {!pool.length ? (
          <p className="mt-6 text-center text-neutral-400">Aucun film disponible dans ce genre.</p>
        ) : (
          <div className={`mt-5 text-center transition duration-500 ${done ? 'opacity-100' : 'translate-y-2 opacity-0'}`}>
            <p className="theme-title font-title text-[24px] leading-tight text-neutral-50">{winner?.title}</p>
            <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[13.5px] text-neutral-400">
              {winner?.year && <span>{winner.year}</span>}
              {winner?.runtime > 0 && <span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{Math.floor(winner.runtime / 60)} h {String(winner.runtime % 60).padStart(2, '0')}</span>}
              {winner?.director && <span className="inline-flex items-center gap-1"><Clapperboard className="size-3.5" />{winner.director}</span>}
              {winner?.rating > 0 && <span className="text-gold-300">{'★'.repeat(winner.rating)}</span>}
            </p>
            <div className="mt-5 flex justify-center gap-2.5">
              <button type="button" onClick={spin} disabled={!done} className="inline-flex h-12 items-center gap-2 rounded-xl px-5 font-semibold text-neutral-100 ring-1 ring-white/15 hover:bg-white/5 disabled:opacity-40">
                <RotateCcw className="size-4" /> Relancer
              </button>
              <button type="button" onClick={() => winner && onOpen(winner.id)} disabled={!done} className="inline-flex h-12 items-center gap-2 rounded-xl bg-gold-400 px-5 font-semibold text-on-accent disabled:opacity-40">
                <Eye className="size-4" /> Voir la fiche
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
