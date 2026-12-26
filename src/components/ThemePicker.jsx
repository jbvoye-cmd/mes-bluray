import { useEffect } from 'react'
import { Check, X, Sparkles, Lock } from 'lucide-react'
import { THEMES, themeById } from '../lib/themes'

export default function ThemePicker({ owned, theme, animations, onTheme, onAnimations, random, onRandom, music, onMusic, musicState, onClose }) {
  const list = owned ? THEMES.filter((t) => owned.includes(t.id)) : THEMES
  const locked = THEMES.length - list.length
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="animate-fade-in fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Choisir un thème"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-in flex max-h-[90dvh] w-full max-w-6xl flex-col overflow-hidden rounded-t-3xl bg-ink-850 shadow-2xl ring-1 ring-white/10 sm:rounded-3xl"
      >
        <div className="flex items-center gap-3 border-b border-white/5 px-5 py-4 sm:px-6">
          <Sparkles className="size-5 text-gold-400" />
          <h2 className="font-title theme-title text-xl font-medium text-neutral-50 italic">Thème de l'app</h2>
          <button onClick={onClose} aria-label="Fermer" className="ml-auto grid size-10 place-items-center rounded-full text-neutral-400 hover:bg-white/5 hover:text-neutral-100">
            <X className="size-5" />
          </button>
        </div>

        <p className="border-b border-white/5 px-5 py-2.5 text-[13px] leading-snug text-neutral-400 sm:px-6">
          <span className="font-medium text-gold-300">{themeById(theme).name}</span> · {themeById(theme).tagline}
        </p>
        {locked > 0 && (
          <p className="flex items-center gap-2 border-b border-white/5 px-5 py-2 text-[12.5px] leading-snug text-neutral-500 sm:px-6">
            <Lock className="size-3.5 shrink-0 text-gold-400/70" />
            {list.length} thèmes débloqués · chaque nouveau Blu-ray de la collection débloque le thème de son film
          </p>
        )}

        <div className="grid min-h-0 auto-rows-max grid-cols-4 gap-2 overflow-y-auto overscroll-contain p-3 sm:grid-cols-5 sm:gap-3 sm:p-5 lg:grid-cols-8">
          {list.map((t) => {
            const on = t.id === theme
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onTheme(t.id)}
                aria-pressed={on}
                aria-label={t.name}
                title={t.tagline}
                className={`group relative overflow-hidden rounded-xl text-left ring-2 transition active:scale-[0.97] sm:rounded-2xl ${on ? 'ring-gold-400' : 'ring-white/10 hover:ring-white/25'}`}
              >
                <div className="relative flex aspect-[3/4] flex-col justify-end p-1.5 sm:p-2.5" style={{ background: t.preview.bg }}>
                  <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/70 to-transparent" />
                  <span
                    className="relative line-clamp-2 text-[11px] leading-[1.1] break-words sm:text-[15px]"
                    style={{ fontFamily: t.preview.font, fontStyle: t.preview.style, fontWeight: t.preview.weight, letterSpacing: t.preview.tracking ? '0.04em' : undefined, color: t.preview.text, textShadow: `0 0 10px ${t.preview.accent}aa` }}
                  >
                    {t.name}
                  </span>
                  <span className="relative mt-1 h-0.5 w-6 rounded-full sm:mt-1.5 sm:h-1 sm:w-8" style={{ background: t.preview.accent, boxShadow: `0 0 8px ${t.preview.accent}` }} />
                  {on && (
                    <span className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full bg-gold-400 text-on-accent sm:size-6">
                      <Check className="size-3 sm:size-3.5" strokeWidth={3} />
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-4 border-t border-white/5 px-5 py-3 sm:px-6">
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium text-neutral-100">Musique du film</span>
            <span className="block text-[12.5px] leading-snug text-neutral-500">
              <MusicStatus on={music} st={musicState} />
            </span>
          </span>
          <button
            type="button"
            role="switch"
            aria-label="Musique du film"
            aria-checked={music}
            onClick={() => onMusic(!music)}
            className={`relative h-8 w-14 shrink-0 rounded-full transition ${music ? 'bg-gold-400' : 'bg-ink-600'}`}
          >
            <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${music ? 'left-7' : 'left-1'}`} />
          </button>
        </div>
        <label className="flex items-center gap-4 border-t border-white/5 px-5 py-3 sm:px-6">
          <span className="flex-1">
            <span className="block text-[15px] font-medium text-neutral-100">Thème surprise</span>
            <span className="block text-[12.5px] text-neutral-500">Un thème au hasard à chaque ouverture de l'app</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-label="Thème surprise"
            aria-checked={random}
            onClick={() => onRandom(!random)}
            className={`relative h-8 w-14 shrink-0 rounded-full transition ${random ? 'bg-gold-400' : 'bg-ink-600'}`}
          >
            <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${random ? 'left-7' : 'left-1'}`} />
          </button>
        </label>
        <label className="flex items-center gap-4 border-t border-white/5 px-5 py-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] sm:px-6 sm:pb-3">
          <span className="flex-1">
            <span className="block text-[15px] font-medium text-neutral-100">Animations de fond</span>
            <span className="block text-[12.5px] text-neutral-500">Désactivez-les pour économiser la batterie</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-label="Animations de fond"
            aria-checked={animations}
            onClick={() => onAnimations(!animations)}
            className={`relative h-8 w-14 shrink-0 rounded-full transition ${animations ? 'bg-gold-400' : 'bg-ink-600'}`}
          >
            <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${animations ? 'left-7' : 'left-1'}`} />
          </button>
        </label>
      </div>
    </div>
  )
}

function MusicStatus({ on, st = {} }) {
  if (!on) return 'Extrait de 30 s en boucle (Deezer), dès le premier toucher'
  const t = st.track
  switch (st.status) {
    case 'search': return 'Recherche de l\'extrait…'
    case 'loading': return `Chargement de « ${t?.title} »…`
    case 'waiting': return <>♪ {t?.title} — touchez l'écran pour lancer{st.detail ? ` (${st.detail})` : ''}</>
    case 'playing': return <>♪ {t.title} — {t.artist}{t.link && <> · <a href={t.link} target="_blank" rel="noreferrer" className="text-gold-300 underline-offset-2 hover:underline">écouter en entier</a></>}</>
    case 'none': return 'Pas d\'extrait trouvé pour ce thème'
    case 'error': return <span className="text-rose-300">Problème : {st.detail}</span>
    default: return 'Extrait de 30 s en boucle (Deezer), dès le premier toucher'
  }
}
