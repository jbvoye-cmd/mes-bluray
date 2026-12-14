import { useEffect, useState } from 'react'
import { describeMusic } from '../lib/themeMusic'
import { Plus, Film, Heart, Layers, Eye, EyeOff, Music, VolumeX } from 'lucide-react'

const TABS = [
  { id: 'collection', label: 'Ma Collection', short: 'Collection', icon: Film },
  { id: 'wishlist', label: 'Ma Wishlist', short: 'Wishlist', icon: Heart },
  { id: 'sagas', label: 'Sagas', short: 'Sagas', icon: Layers },
]

export default function Header({ tab, onTab, counts, onAdd, settings, peek, onPeek, music, onMusic, nowPlaying, musicState }) {
  // Titre en cours affiché quelques secondes sous le bouton
  const [chip, setChip] = useState(null)
  const showChip = (c) => setChip({ ...c, key: Date.now() })
  useEffect(() => {
    if (!chip) return
    const t = setTimeout(() => setChip(null), 6000)
    return () => clearTimeout(t)
  }, [chip])
  useEffect(() => {
    if (nowPlaying) showChip({ title: `♪ ${nowPlaying.title}`, sub: nowPlaying.artist })
  }, [nowPlaying])
  useEffect(() => { // souci de son : on l'affiche
    if (musicState?.status === 'error' || musicState?.status === 'none') showChip({ title: 'Musique du thème', sub: describeMusic(musicState) })
  }, [musicState])
  const tabs = (
    <nav className="flex rounded-2xl bg-ink-900/80 p-1 ring-1 ring-white/8" aria-label="Sections">
      {TABS.map(({ id, label, short, icon: Icon }) => {
        const on = tab === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => onTab(id)}
            aria-current={on ? 'page' : undefined}
            className={`relative flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-1.5 text-[13.5px] font-semibold sm:h-11 sm:gap-2 sm:px-4 lg:px-5 sm:text-[15px] transition-all duration-300 sm:flex-none ${
              on ? 'bg-ink-700 text-neutral-50 shadow-[0_6px_20px_-8px_rgba(0,0,0,.8)] ring-1 ring-white/10' : 'text-neutral-500 hover:text-neutral-200'
            }`}
          >
            <Icon className={`size-[17px] max-[380px]:hidden ${on ? 'text-gold-400' : ''}`} fill={on && id === 'wishlist' ? 'currentColor' : 'none'} />
            <span className="lg:hidden">{short}</span>
            <span className="hidden lg:inline">{label}</span>
            <span className={`min-w-6 rounded-full px-1.5 py-px text-[11.5px] tabular-nums ${on ? 'bg-gold-400/15 text-gold-300' : 'bg-white/5 text-neutral-500'}`}>
              {counts[id]}
            </span>
          </button>
        )
      })}
    </nav>
  )

  return (
    <header className={`pt-safe sticky top-0 z-40 border-b transition-colors duration-500 ${peek ? "peek-header border-transparent bg-transparent" : "border-white/5 bg-ink-950/75 backdrop-blur-xl backdrop-saturate-150"}`}>
      <div className="px-safe mx-auto flex max-w-[1500px] items-center gap-3 py-3 sm:gap-4 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <img src="./favicon.svg" alt="" className="size-9 rounded-[10px] ring-1 ring-white/10" />
          <span className="theme-title header-title hidden min-w-0 truncate font-title text-[19px] sm:text-[21px] leading-none font-medium tracking-tight text-neutral-50 italic min-[360px]:inline">
            Mes Blu-ray
          </span>
        </div>

        <div className="hidden flex-1 justify-center sm:flex">{tabs}</div>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:ml-0 sm:gap-2.5">
          <button
            type="button"
            onClick={onPeek}
            aria-pressed={peek}
            aria-label={peek ? 'Réafficher les Blu-ray' : 'Masquer les Blu-ray pour admirer le thème'}
            title={peek ? 'Réafficher' : 'Masquer'}
            className={`peek-keep grid size-11 shrink-0 place-items-center rounded-xl ring-1 transition active:scale-95 ${
              peek ? 'bg-gold-400 text-on-accent ring-gold-300/60 shadow-[0_8px_24px_-8px_var(--accent-glow)]' : 'bg-ink-900/80 text-neutral-300 ring-white/10 hover:text-neutral-50'
            }`}
          >
            {peek ? <EyeOff className="size-[19px]" /> : <Eye className="size-[19px]" />}
          </button>
          <div className="peek-keep relative">
            <button
              type="button"
              onClick={() => { if (music && !chip && musicState?.status !== 'off') showChip({ title: nowPlaying ? `♪ ${nowPlaying.title}` : 'Musique du thème', sub: describeMusic(musicState), info: true }); else onMusic() }}
              aria-pressed={music}
              aria-label={music ? 'Couper la musique du thème' : 'Activer la musique du thème'}
              title={nowPlaying ? `${nowPlaying.title} — ${nowPlaying.artist}` : music ? 'Couper la musique' : 'Musique du thème'}
              className={`grid size-11 shrink-0 place-items-center rounded-xl bg-ink-900/80 ring-1 ring-white/10 transition active:scale-95 hover:text-neutral-50 ${music ? 'text-gold-300' : 'text-neutral-500'}`}
            >
              {music ? <Music className={`size-[18px] ${nowPlaying ? 'music-pulse' : ''}`} /> : <VolumeX className="size-[19px]" />}
            </button>
            {chip && music && (
              <div className="music-chip animate-pop-in pointer-events-none fixed top-[calc(env(safe-area-inset-top)+4.25rem)] right-3 z-50 w-max max-w-[min(80vw,360px)] rounded-xl bg-ink-850/95 px-3 py-2 text-[12px] leading-tight shadow-xl ring-1 ring-white/10 backdrop-blur">
                <span className="block truncate font-semibold text-neutral-100">{chip.title}</span>
                <span className="block text-neutral-400">{chip.sub}</span>
                {chip.info && <span className="block pt-1 text-[11px] text-neutral-500">Touchez encore 🎵 pour couper</span>}
              </div>
            )}
          </div>
          {settings}
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-gold-300 to-gold-500 px-4 font-semibold text-on-accent shadow-[0_10px_30px_-12px_var(--accent-glow)] ring-1 ring-gold-300/50 transition hover:brightness-105 active:scale-[0.97]"
          >
            <Plus className="size-5" strokeWidth={2.5} />
            <span className="hidden min-[420px]:inline lg:hidden">Ajouter</span>
            <span className="hidden lg:inline">Ajouter un Blu-ray</span>
          </button>
        </div>
      </div>
      <div className="px-safe pb-3 sm:hidden">{tabs}</div>
    </header>
  )
}

