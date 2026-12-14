import { useEffect, useState } from 'react'
import { X, Play, Pause, Pencil, Loader2, Sparkles, Images, Star, ChevronLeft, ChevronRight, ExternalLink, Clapperboard, HandHelping } from 'lucide-react'
import Poster from './Poster'
import FormatBadge from './FormatBadge'
import { loadFiche } from '../lib/fiches'
import { playFilm, playTheme, stopMusic, onMusicState } from '../lib/themeMusic'
import { genreLabel } from '../lib/formats'

/** Cadre fixe autour de l'affiche, dans le style du film */
function Frame({ family, accent, children }) {
  return (
    <div className={`ff ff-${family}`} style={{ '--fa': accent }}>
      <div className="ff-inner">{children}</div>
      <i className="ff-c ff-tl" /><i className="ff-c ff-tr" /><i className="ff-c ff-bl" /><i className="ff-c ff-br" />
      {family === 'horror' && (
        <svg className="ff-drips" viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 H200 V4 C192 4 191 14 188 14 C185 14 186 5 178 5 C170 5 172 20 168 20 C164 20 165 6 150 6 C138 6 140 11 136 11 C132 11 133 5 118 5 C108 5 110 17 106 17 C102 17 103 6 90 6 C80 6 82 9 78 9 C74 9 74 5 60 5 C50 5 52 22 48 22 C44 22 45 6 34 6 C26 6 27 12 23 12 C19 12 20 4 0 4 Z" />
        </svg>
      )}
    </div>
  )
}

export default function FilmSheet({ item, src, theme, musicOn, onEdit, onAcquire, onClose }) {
  const [fiche, setFiche] = useState(null)
  const [music, setMusic] = useState({ status: 'off' })
  const [zoom, setZoom] = useState(null)
  const [broken, setBroken] = useState(() => new Set())

  useEffect(() => {
    let alive = true
    loadFiche(item).then((f) => alive && setFiche(f)).catch(() => alive && setFiche({ p: '', f: [], img: [], frame: { family: 'gold', accent: '#e8c36a' } }))
    return () => { alive = false }
  }, [item])

  useEffect(() => onMusicState(setMusic), [])

  // Échap + blocage du défilement derrière
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (zoom != null) setZoom(null)
      else onClose()
    }
    window.addEventListener('keydown', onKey)
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.style.overflow = prev }
  }, [zoom, onClose])

  const key = fiche?.music?.key
  const mine = key && music.track?.theme === key
  const playing = mine && music.status === 'playing'
  const busy = key && (music.status === 'search' || music.status === 'loading') && (music.track?.theme === key || !music.track)
  const failed = fiche?.pendingPlay && (music.status === 'none' || music.status === 'error')

  const restore = () => (musicOn ? playTheme(theme) : stopMusic())
  const toggleMusic = () => {
    if (!fiche) return
    if (playing) { if (key === theme && musicOn) stopMusic(); else restore(); return }
    setFiche((f) => ({ ...f, pendingPlay: true }))
    playFilm(key, fiche.music.spec)
  }
  const close = () => {
    if (key && key !== theme && (music.track?.theme === key || music.status === 'search' || music.status === 'loading')) restore()
    onClose()
  }

  const accent = fiche?.frame?.accent ?? '#e8c36a'
  const images = (fiche?.img ?? []).filter((u) => !broken.has(u))
  const meta = [item.year, item.director && `de ${item.director}`, item.runtime && `${Math.floor(item.runtime / 60)} h ${String(item.runtime % 60).padStart(2, '0')}`].filter(Boolean)

  return (
    <div className="fs-root fixed inset-0 z-50 overflow-y-auto overscroll-contain" style={{ '--fa': accent }} role="dialog" aria-modal="true" aria-label={item.title}>
      {/* fond : l'affiche floutée, teintée de la couleur du film */}
      <div className="fs-bg" aria-hidden="true">{src && <img src={src} alt="" />}</div>

      <div className="relative mx-auto max-w-5xl px-4 pt-0 pb-[max(env(safe-area-inset-bottom),28px)] sm:px-8">
        <div className="fs-bar sticky top-0 z-10 -mx-4 flex items-center justify-between gap-2 px-4 py-3 sm:-mx-8 sm:px-8">
          <button type="button" onClick={close} aria-label="Fermer la fiche" className="grid size-11 place-items-center rounded-full bg-black/45 text-white ring-1 ring-white/15 backdrop-blur-md active:scale-95">
            <X className="size-5" />
          </button>
          <div className="flex gap-2">
            {item.list === 'wishlist' && onAcquire && (
              <button type="button" onClick={() => onAcquire(item.id)} className="inline-flex h-11 items-center gap-2 rounded-full bg-black/45 px-4 text-[14px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-md active:scale-95">
                <HandHelping className="size-4" /> Je l'ai
              </button>
            )}
            <button type="button" onClick={onEdit} className="inline-flex h-11 items-center gap-2 rounded-full bg-black/45 px-4 text-[14px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-md active:scale-95">
              <Pencil className="size-4" /> Modifier
            </button>
          </div>
        </div>

        <div className="grid gap-7 sm:grid-cols-[minmax(0,330px)_1fr] sm:gap-10">
          <div className="mx-auto w-[66%] max-w-[330px] sm:w-full">
            <Frame family={fiche?.frame?.family ?? 'gold'} accent={accent}>
              <div className="aspect-[2/3] overflow-hidden">
                <Poster src={src} title={item.title} year={item.year} format={item.format} eager />
              </div>
            </Frame>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <FormatBadge format={item.format} className="!text-[11px]" />
              {item.genre && <span className="rounded-full bg-white/10 px-2.5 py-[3px] text-[11px] font-semibold text-white/80">{genreLabel(item.genre)}</span>}
              {item.list === 'wishlist' && <span className="rounded-full bg-white/10 px-2.5 py-[3px] text-[11px] font-semibold text-white/80">Wishlist</span>}
            </div>
            <h1 className="fs-title mt-3 text-[34px] leading-[1.05] font-bold text-white sm:text-[46px]">{item.title}</h1>
            {meta.length > 0 && <p className="mt-2 text-[15px] text-white/70">{meta.join(' · ')}</p>}
            {item.rating > 0 && (
              <div className="mt-2 flex gap-0.5" aria-label={`${item.rating} sur 5`}>
                {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`size-4 ${n <= item.rating ? 'fill-[var(--fa)] text-[var(--fa)]' : 'text-white/25'}`} />)}
              </div>
            )}

            <button type="button" onClick={toggleMusic} disabled={!fiche} className="fs-play mt-5 inline-flex min-h-12 max-w-full items-center gap-3 rounded-full py-1.5 pr-5 pl-1.5 text-left active:scale-[0.98] disabled:opacity-50">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--fa)] text-black">
                {busy && fiche?.pendingPlay ? <Loader2 className="size-5 animate-spin" /> : playing ? <Pause className="size-5 fill-current" /> : <Play className="ml-0.5 size-5 fill-current" />}
              </span>
              <span className="min-w-0">
                <span className="block text-[14.5px] font-semibold text-white">{playing ? 'En lecture' : failed ? 'Musique introuvable' : 'Écouter la musique du film'}</span>
                {mine && music.track?.title && <span className="block truncate text-[12.5px] text-white/65">♪ {music.track.title} — {music.track.artist}</span>}
              </span>
            </button>

            {fiche == null ? (
              <div className="mt-8 flex items-center gap-2 text-white/60"><Loader2 className="size-4 animate-spin" /> Préparation de la fiche…</div>
            ) : (
              <>
                {fiche.p && (
                  <section className="mt-7">
                    <h2 className="fs-h2"><Clapperboard className="size-4" /> L'histoire</h2>
                    <p className="mt-2 text-[15.5px] leading-relaxed text-white/85">{fiche.p}</p>
                  </section>
                )}
                {(item.cast || item.director) && (
                  <p className="mt-4 text-[14px] leading-relaxed text-white/65">
                    {item.director && <><span className="text-white/45">Réalisation · </span>{item.director}<br /></>}
                    {item.cast && <><span className="text-white/45">Avec · </span>{item.cast}</>}
                  </p>
                )}
                {fiche.f?.length > 0 && (
                  <section className="mt-7">
                    <h2 className="fs-h2"><Sparkles className="size-4" /> Le saviez-vous ?</h2>
                    <ul className="mt-3 space-y-3">
                      {fiche.f.map((t, i) => (
                        <li key={i} className="fs-fact flex gap-3 rounded-2xl p-3.5">
                          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--fa)] text-[13px] font-bold text-black">{i + 1}</span>
                          <span className="text-[14.5px] leading-relaxed text-white/85">{t}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {item.note && (
                  <section className="mt-7">
                    <h2 className="fs-h2">Ma note</h2>
                    <p className="mt-2 text-[14.5px] whitespace-pre-line text-white/80">{item.note}</p>
                  </section>
                )}
                {fiche.wiki && (
                  <a href={fiche.wiki} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--fa)]">
                    Lire la page Wikipédia <ExternalLink className="size-3.5" />
                  </a>
                )}
              </>
            )}
          </div>
        </div>

        {images.length > 0 && (
          <section className="mt-9">
            <h2 className="fs-h2"><Images className="size-4" /> Images & coulisses</h2>
            <div className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:-mx-8 sm:px-8">
              {images.map((u, i) => (
                <button key={u} type="button" onClick={() => setZoom(i)} className="fs-shot h-40 shrink-0 snap-start overflow-hidden rounded-xl sm:h-52">
                  <img src={u} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-full w-auto max-w-none object-cover"
                    onError={() => setBroken((b) => new Set(b).add(u))} />
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-white/40">Images : Wikipédia / Wikimedia Commons</p>
          </section>
        )}
      </div>

      {zoom != null && images[zoom] && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/92 p-3" onClick={() => setZoom(null)}>
          <img src={images[zoom]} alt="" referrerPolicy="no-referrer" className="max-h-full max-w-full rounded-lg object-contain" />
          {images.length > 1 && (
            <>
              <button type="button" aria-label="Image précédente" onClick={(e) => { e.stopPropagation(); setZoom((zoom + images.length - 1) % images.length) }} className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white"><ChevronLeft /></button>
              <button type="button" aria-label="Image suivante" onClick={(e) => { e.stopPropagation(); setZoom((zoom + 1) % images.length) }} className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white"><ChevronRight /></button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
