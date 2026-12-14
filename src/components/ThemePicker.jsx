import { useEffect } from 'react'
import { Check, X, Sparkles } from 'lucide-react'
import { THEMES } from '../lib/themes'

export default function ThemePicker({ theme, animations, onTheme, onAnimations, onClose }) {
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
        className="animate-pop-in flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-ink-850 shadow-2xl ring-1 ring-white/10 sm:rounded-3xl"
      >
        <div className="flex items-center gap-3 border-b border-white/5 px-5 py-4 sm:px-6">
          <Sparkles className="size-5 text-gold-400" />
          <h2 className="font-title theme-title text-xl font-medium text-neutral-50 italic">Thème de l'app</h2>
          <button onClick={onClose} aria-label="Fermer" className="ml-auto grid size-10 place-items-center rounded-full text-neutral-400 hover:bg-white/5 hover:text-neutral-100">
            <X className="size-5" />
          </button>
        </div>

        <div className="grid min-h-0 auto-rows-max grid-cols-2 gap-3 overflow-y-auto overscroll-contain p-4 sm:grid-cols-3 sm:gap-4 sm:p-6">
          {THEMES.map((t) => {
            const on = t.id === theme
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onTheme(t.id)}
                aria-pressed={on}
                className={`group relative overflow-hidden rounded-2xl text-left ring-2 transition active:scale-[0.98] ${on ? 'ring-gold-400' : 'ring-white/10 hover:ring-white/25'}`}
              >
                <div className="relative flex aspect-[4/3] flex-col justify-end p-3" style={{ background: t.preview.bg }}>
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    {[0.9, 0.6, 0.35].map((o) => (
                      <span key={o} className="h-7 w-5 rounded-[3px] ring-1 ring-white/15" style={{ background: t.preview.accent, opacity: o }} />
                    ))}
                  </div>
                  <span
                    className="text-[22px] leading-none"
                    style={{ fontFamily: t.preview.font, fontStyle: t.preview.style, fontWeight: t.preview.weight, letterSpacing: t.preview.tracking, color: t.preview.text, textShadow: `0 0 14px ${t.preview.accent}88` }}
                  >
                    {t.name}
                  </span>
                  <span className="mt-2 h-1 w-10 rounded-full" style={{ background: t.preview.accent, boxShadow: `0 0 10px ${t.preview.accent}` }} />
                  {on && (
                    <span className="absolute top-2.5 right-2.5 grid size-7 place-items-center rounded-full bg-gold-400 text-on-accent">
                      <Check className="size-4" strokeWidth={3} />
                    </span>
                  )}
                </div>
                <p className="bg-ink-900 px-3 py-2.5 text-[12.5px] leading-snug text-neutral-400">{t.tagline}</p>
              </button>
            )
          })}
        </div>

        <label className="flex items-center gap-4 border-t border-white/5 px-5 py-4 pb-[max(env(safe-area-inset-bottom),1rem)] sm:px-6 sm:pb-4">
          <span className="flex-1">
            <span className="block text-[15px] font-medium text-neutral-100">Animations de fond</span>
            <span className="block text-[12.5px] text-neutral-500">Désactivez-les pour économiser la batterie</span>
          </span>
          <button
            type="button"
            role="switch"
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
