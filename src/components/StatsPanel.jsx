import { useMemo } from 'react'
import { X, BarChart3, HandHelping, Star, Wand2, Loader2 } from 'lucide-react'
import { FORMATS, genreLabel } from '../lib/formats'
import { formatDateLong } from '../lib/date'

// Valeur estimée quand le prix payé n'est pas renseigné
const DEFAULT_PRICE = { bluray: 12, uhd: 25, steelbook: 30, collector: 45 }
const euro = (n) => `${Math.round(n).toLocaleString('fr-FR')} €`

function count(list, key) {
  const m = new Map()
  for (const it of list) {
    const k = key(it)
    if (k == null || k === '') continue
    for (const one of Array.isArray(k) ? k : [k]) m.set(one, (m.get(one) ?? 0) + 1)
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1])
}

export default function StatsPanel({ items, sagas, onClose, onOpen, onFill, filling }) {
  const s = useMemo(() => {
    const col = items.filter((i) => i.list === 'collection')
    const wish = items.filter((i) => i.list === 'wishlist')
    const paid = col.filter((i) => Number.isFinite(i.price))
    const value = col.reduce((a, i) => a + (Number.isFinite(i.price) ? i.price : DEFAULT_PRICE[i.format] ?? 12), 0)
    const wishCost = wish.reduce((a, i) => a + (Number.isFinite(i.price) ? i.price : Number.isFinite(i.targetPrice) ? i.targetPrice : 0), 0)
    const rated = col.filter((i) => i.rating > 0)
    const runtime = col.reduce((a, i) => a + (i.runtime || 0), 0)
    const withInfo = col.filter((i) => i.director).length
    const timed = col.filter((i) => i.runtime > 0).length
    return {
      col, wish, value, timed, paidCount: paid.length, wishCost, runtime, withInfo,
      formats: FORMATS.map((f) => [f.label, col.filter((i) => i.format === f.id).length, f.color]).filter((x) => x[1]),
      genres: count(col, (i) => i.genre || 'none').map(([g, n]) => [genreLabel(g === 'none' ? '' : g), n]),
      decades: count(col, (i) => (i.year ? Math.floor(i.year / 10) * 10 : null)).sort((a, b) => a[0] - b[0]).map(([d, n]) => [`Années ${d < 2000 ? String(d).slice(2) : d}`, n]),
      directors: count(col, (i) => (i.director ? i.director.split(/\s*,\s*/) : null)).slice(0, 6),
      places: count(col, (i) => i.place?.trim() || null).slice(0, 5),
      avgRating: rated.length ? rated.reduce((a, i) => a + i.rating, 0) / rated.length : null,
      top: [...rated].sort((a, b) => b.rating - a.rating || (b.year ?? 0) - (a.year ?? 0)).slice(0, 5),
      loans: col.filter((i) => i.loan?.to).sort((a, b) => (a.loan.since || '').localeCompare(b.loan.since || '')),
      sagasDone: sagas.filter((x) => x.owned === x.total).length,
    }
  }, [items, sagas])

  return (
    <div className="animate-fade-in fixed inset-0 z-[60] flex items-end justify-center bg-black/75 backdrop-blur-md sm:items-center sm:p-6" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Statistiques" className="animate-pop-in flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-ink-850 ring-1 ring-white/10 sm:rounded-3xl">
        <div className="flex items-center gap-3 border-b border-white/5 px-5 py-4 sm:px-6">
          <BarChart3 className="size-5 text-gold-400" />
          <h2 className="theme-title font-title text-xl font-medium text-neutral-50 italic">Statistiques</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="ml-auto grid size-10 place-items-center rounded-full text-neutral-400 hover:bg-white/5">
            <X className="size-5" />
          </button>
        </div>

        <div className="flex flex-col gap-6 overflow-y-auto overscroll-contain p-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] sm:p-6">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <Tile label="Blu-ray" value={s.col.length} sub={`${s.wish.length} en wishlist`} />
            <Tile label="Valeur estimée" value={euro(s.value)} sub={s.paidCount ? `${s.paidCount} prix réels` : 'prix moyens du marché'} />
            <Tile label="Sagas complètes" value={s.sagasDone} sub={`sur ${sagas.length} entamées`} />
            {s.timed >= s.col.length * 0.6 ? (
              <Tile label="Heures de film" value={Math.round(s.runtime / 60)} sub={`≈ ${Math.round(s.runtime / 60 / 24)} jours non-stop`} />
            ) : (
              <Tile label="Note moyenne" value={s.avgRating ? `${s.avgRating.toFixed(1)}★` : '—'} sub={s.avgRating ? 'sur 5' : 'notez vos films ★'} />
            )}
          </div>

          {s.withInfo < s.col.length && (
            <button type="button" disabled={filling} onClick={onFill} className="flex items-center gap-3 rounded-2xl bg-gold-400/[0.07] p-4 text-left ring-1 ring-gold-400/25 transition hover:bg-gold-400/12 disabled:opacity-70">
              {filling ? <Loader2 className="size-5 shrink-0 animate-spin text-gold-300" /> : <Wand2 className="size-5 shrink-0 text-gold-300" />}
              <span>
                <span className="block text-[14.5px] font-semibold text-gold-200">{filling ? filling : 'Compléter les fiches automatiquement'}</span>
                <span className="block text-[12.5px] text-neutral-400">Réalisateur, durée et acteurs de {s.col.length - s.withInfo} film(s), depuis Wikipédia</span>
              </span>
            </button>
          )}

          <div className="grid gap-6 sm:grid-cols-2">
            <Bars title="Formats" rows={s.formats} />
            <Bars title="Décennies" rows={s.decades} />
            <Bars title="Genres" rows={s.genres} />
            {s.directors.length > 0 ? <Bars title="Réalisateurs favoris" rows={s.directors} /> : s.places.length > 0 && <Bars title="Achetés chez" rows={s.places} />}
          </div>

          {s.top.length > 0 && (
            <Section icon={Star} title={`Mes mieux notés${s.avgRating ? ` · moyenne ${s.avgRating.toFixed(1)}/5` : ''}`}>
              {s.top.map((it) => (
                <Row key={it.id} onClick={() => onOpen(it.id)} title={it.title} right={<span className="text-gold-300">{'★'.repeat(it.rating)}<span className="text-neutral-700">{'★'.repeat(5 - it.rating)}</span></span>} />
              ))}
            </Section>
          )}

          <Section icon={HandHelping} title={`Prêts en cours · ${s.loans.length}`}>
            {s.loans.length ? (
              s.loans.map((it) => (
                <Row key={it.id} onClick={() => onOpen(it.id)} title={it.title} right={<span className="text-neutral-400">{it.loan.to}{it.loan.since ? ` · depuis le ${formatDateLong(it.loan.since)}` : ''}</span>} />
              ))
            ) : (
              <p className="px-1 text-[13.5px] text-neutral-500">Aucun Blu-ray prêté. Indiquez un prêt depuis la fiche d'un film.</p>
            )}
          </Section>

          {s.wishCost > 0 && (
            <p className="text-center text-[13px] text-neutral-500">Wishlist complète : environ <b className="text-neutral-300">{euro(s.wishCost)}</b> (prix renseignés)</p>
          )}
        </div>
      </div>
    </div>
  )
}

function Tile({ label, value, sub }) {
  return (
    <div className="rounded-2xl bg-white/[0.04] p-3.5 ring-1 ring-white/8">
      <p className="text-[11px] font-semibold tracking-[0.12em] text-neutral-500 uppercase">{label}</p>
      <p className="theme-title font-title mt-1 text-[26px] leading-none text-neutral-50 tabular-nums">{value}</p>
      <p className="mt-1.5 truncate text-[12px] text-neutral-500">{sub}</p>
    </div>
  )
}

function Bars({ title, rows }) {
  const max = Math.max(1, ...rows.map((r) => r[1]))
  return (
    <section>
      <h3 className="mb-2.5 text-[12px] font-semibold tracking-[0.12em] text-neutral-500 uppercase">{title}</h3>
      <ul className="flex flex-col gap-1.5">
        {rows.map(([label, n, color]) => (
          <li key={label} className="grid grid-cols-[minmax(0,7.5rem)_1fr_2rem] items-center gap-2.5 text-[13px]" title={`${label} : ${n}`}>
            <span className="truncate text-neutral-300">{label}</span>
            <span className="h-2.5 overflow-hidden rounded-full bg-white/[0.05]">
              <span className="stat-bar block h-full rounded-full" style={{ width: `${(n / max) * 100}%`, background: color || 'var(--color-gold-400)' }} />
            </span>
            <span className="text-right text-neutral-400 tabular-nums">{n}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Section({ icon: Icon, title, children }) {
  return (
    <section>
      <h3 className="mb-2 flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-neutral-500 uppercase">
        <Icon className="size-4 text-gold-400" /> {title}
      </h3>
      <div className="flex flex-col gap-1">{children}</div>
    </section>
  )
}

function Row({ title, right, onClick }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] ring-1 ring-white/5 hover:bg-white/5">
      <span className="min-w-0 flex-1 truncate font-medium text-neutral-100">{title}</span>
      <span className="shrink-0 text-[12.5px]">{right}</span>
    </button>
  )
}

