import { useMemo, useState } from 'react'
import { Check, Heart, Plus, Layers, Trophy } from 'lucide-react'
import { computeSagas } from '../lib/sagas'
import TypoPoster from './TypoPoster'

const FILTERS = [
  { id: 'all', label: 'Toutes' },
  { id: 'progress', label: 'En cours' },
  { id: 'done', label: 'Complètes' },
]

export function useSagas(items) {
  return useMemo(() => computeSagas(items), [items])
}

export default function SagasView({ sagas, urls, onOpen, onWish }) {
  const [filter, setFilter] = useState('all')
  const shown = sagas.filter((s) => filter === 'all' || (filter === 'done' ? s.owned === s.total : s.owned < s.total))
  const done = sagas.filter((s) => s.owned === s.total).length

  if (!sagas.length) {
    return (
      <div className="animate-rise flex flex-col items-center py-24 text-center">
        <div className="grid size-20 place-items-center rounded-full bg-ink-800 ring-1 ring-white/8">
          <Layers className="size-8 text-gold-400/80" strokeWidth={1.5} />
        </div>
        <h2 className="theme-title mt-6 font-title text-2xl font-medium text-neutral-100 italic">Aucune saga pour l’instant</h2>
        <p className="mt-2 max-w-sm text-[15px] text-neutral-500">Dès qu’un film de votre collection fait partie d’une saga, elle apparaît ici.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => {
          const n = f.id === 'all' ? sagas.length : f.id === 'done' ? done : sagas.length - done
          const on = filter === f.id
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`h-9 rounded-full px-3.5 text-[13.5px] font-medium ring-1 transition ${
                on ? 'bg-gold-400/15 text-gold-300 ring-gold-400/40' : 'bg-ink-900/70 text-neutral-400 ring-white/8 hover:text-neutral-200'
              }`}
            >
              {f.label} <span className="tabular-nums opacity-70">{n}</span>
            </button>
          )
        })}
        <span className="ml-auto flex items-center gap-3 text-[12px] text-neutral-500">
          <Legend className="bg-neutral-100" label="Possédé" />
          <Legend className="bg-rose-400" label="Wishlist" />
          <Legend className="bg-neutral-600" label="Manquant" />
        </span>
      </div>

      {shown.map((s, i) => (
        <SagaCard key={s.id} saga={s} urls={urls} onOpen={onOpen} onWish={onWish} index={i} />
      ))}
      {!shown.length && <p className="py-16 text-center text-neutral-500">Aucune saga dans cette catégorie… pour l’instant !</p>}
    </div>
  )
}

function Legend({ className, label }) {
  return (
    <span className="hidden items-center gap-1.5 sm:flex">
      <span className={`size-2 rounded-full ${className}`} />
      {label}
    </span>
  )
}

function SagaCard({ saga: s, urls, onOpen, onWish, index }) {
  const pct = Math.round((s.owned / s.total) * 100)
  const complete = s.owned === s.total
  return (
    <section
      className="saga-card animate-rise relative overflow-hidden rounded-2xl bg-ink-900/70 ring-1 ring-white/8 backdrop-blur-sm"
      style={{ '--saga': s.color, animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      <div className="flex items-start gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="min-w-0 flex-1">
          <h2 className="theme-title flex flex-wrap items-center gap-x-2 gap-y-1 font-title text-[20px] leading-tight font-medium text-neutral-50 sm:text-[24px]">
            <span className="min-w-0 pr-1 [overflow-wrap:anywhere]">{s.name}</span>
            {complete && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold-400/15 px-2 py-0.5 font-sans text-[11px] font-semibold tracking-normal text-gold-300 not-italic ring-1 ring-gold-400/30">
                <Trophy className="size-3" /> Complète
              </span>
            )}
          </h2>
          <p className="mt-0.5 truncate text-[13px] text-neutral-500">{s.sub}</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-[22px] leading-none font-semibold text-neutral-50 tabular-nums sm:text-[26px]">
            {s.owned}
            <span className="text-[15px] font-normal text-neutral-500">/{s.total}</span>
          </div>
          {s.wish > 0 && (
            <div className="mt-1 flex items-center justify-end gap-1 text-[11.5px] text-rose-300/90">
              <Heart className="size-3" fill="currentColor" /> {s.wish} en wishlist
            </div>
          )}
        </div>
      </div>
      <div className="mx-4 mt-3 h-1.5 overflow-hidden rounded-full bg-white/6 sm:mx-5">
        <div className="saga-bar h-full rounded-full" style={{ width: `${pct}%` }} />
      </div>

      <div className="saga-row flex snap-x gap-2.5 overflow-x-auto px-4 pt-3.5 pb-4 sm:gap-3.5 sm:px-5 sm:pb-5">
        {s.films.map((f, k) => (
          <SagaFilm key={k} film={f} n={k + 1} src={f.item && !f.viaBox ? urls[f.item.id] || f.item.imageUrl || f.p : f.p} onOpen={onOpen} onWish={onWish} />
        ))}
      </div>
    </section>
  )
}

function SagaFilm({ film: f, n, src, onOpen, onWish }) {
  const [failed, setFailed] = useState(false)
  const label = f.state === 'owned' ? 'possédé' : f.state === 'wish' ? 'dans la wishlist' : 'manquant — toucher pour l’ajouter à la wishlist'
  return (
    <button
      type="button"
      onClick={() => (f.item ? onOpen(f.item.id) : onWish(f))}
      title={`${f.t} (${f.y}) · ${label}`}
      className={`saga-film saga-${f.state} group w-[84px] shrink-0 snap-start text-left sm:w-[112px] lg:w-[124px]`}
    >
      <div className="saga-poster relative aspect-[2/3] overflow-hidden rounded-lg bg-ink-800">
        {src && !failed ? (
          <img src={src} alt={f.t} loading="lazy" decoding="async" draggable={false} onError={() => setFailed(true)} className="h-full w-full object-cover" />
        ) : (
          <TypoPoster title={f.t} year={f.y} format="bluray" compact />
        )}
        <span className="absolute top-1 left-1 rounded bg-black/60 px-1 text-[10px] font-semibold text-white/80 tabular-nums backdrop-blur-sm">{n}</span>
        {f.state === 'owned' && (
          <span className="saga-badge absolute right-1 bottom-1 grid size-5 place-items-center rounded-full text-white shadow-md">
            <Check className="size-3" strokeWidth={3.5} />
          </span>
        )}
        {f.state === 'wish' && (
          <span className="absolute right-1 bottom-1 grid size-5 place-items-center rounded-full bg-rose-500 text-white shadow-md">
            <Heart className="size-3" fill="currentColor" />
          </span>
        )}
        {f.state === 'missing' && (
          <span className="saga-plus absolute inset-0 grid place-items-center">
            <span className="grid size-8 place-items-center rounded-full bg-black/55 text-white ring-1 ring-white/25 backdrop-blur-sm">
              <Plus className="size-4" strokeWidth={2.5} />
            </span>
          </span>
        )}
      </div>
      <div className="mt-1.5 line-clamp-2 text-[11.5px] leading-tight font-medium sm:text-[12.5px]">{f.t}</div>
      <div className="text-[10.5px] text-neutral-500 tabular-nums sm:text-[11px]">{f.y}</div>
    </button>
  )
}
