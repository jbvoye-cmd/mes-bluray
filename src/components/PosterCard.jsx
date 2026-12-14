import { memo } from 'react'
import { CalendarDays, Check, HandHelping } from 'lucide-react'
import Poster from './Poster'
import FormatBadge from './FormatBadge'
import { formatDate } from '../lib/date'

function PosterCard({ item, src, index, onOpen, onAcquire }) {
  const wish = item.list === 'wishlist'
  const steel = item.format === 'steelbook'
  const coffret = item.format === 'collector'
  return (
    <article className="animate-rise group flex flex-col" style={{ animationDelay: `${Math.min(index, 20) * 22}ms` }}>
      <div className={`relative ${coffret ? 'coffret-stack' : ''}`}>
      {coffret && (<><span className="coffret-layer two" aria-hidden="true" /><span className="coffret-layer one" aria-hidden="true" /></>)}
      <button
        type="button"
        onClick={() => onOpen(item.id)}
        aria-label={`Ouvrir ${item.title}`}
        className={`theme-card relative block aspect-[2/3] w-full overflow-hidden rounded-lg bg-ink-800 sm:rounded-xl shadow-[0_18px_40px_-18px_rgba(0,0,0,.9)] ring-1 ring-white/8 transition duration-300 ease-out select-none hover:-translate-y-1 hover:ring-white/20 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:outline-none${steel ? ' steel-card' : ''}`}
      >
        <Poster src={src} title={item.title} year={item.year} format={item.format} compact />
        {steel && (
          <div className="steel-fx" style={{ '--d': `${-(index % 9) * 0.9}s` }} aria-hidden="true">
            <i className="steel-sheen" />
            <i className="steel-ring"><b /></i>
          </div>
        )}
        {coffret && <div className="coffret-fx" aria-hidden="true"><span>Coffret</span></div>}
        {/* Reflet vitrine */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/0 to-white/[0.06]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
        <FormatBadge format={item.format} className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2" />
        {item.loan?.to && (
          <span className="loan-badge absolute top-1.5 right-1.5 inline-flex max-w-[70%] items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold sm:top-2 sm:right-2 sm:px-2 sm:text-[10.5px]" title={`Prêté à ${item.loan.to}`}>
            <HandHelping className="size-3 shrink-0" strokeWidth={2.4} />
            <span className="truncate">{item.loan.to}</span>
          </span>
        )}
        <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 text-[9px] font-medium text-white/75 sm:bottom-2 sm:left-2 sm:text-[10.5px]">
          <CalendarDays className="hidden size-3 sm:block" strokeWidth={2} />
          {formatDate(item.addedAt)}
        </span>
      </button>
      </div>

      <div className="mt-1.5 px-0.5 sm:mt-2.5">
        <h3 className="truncate text-[12px] leading-tight font-semibold text-neutral-100 sm:text-[14px]">{item.title}</h3>
        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-neutral-500 tabular-nums sm:text-[12.5px]">
          {item.year || '—'}
          {item.rating > 0 && <span className="text-gold-400/90" aria-label={`${item.rating} sur 5`}>{'★'.repeat(item.rating)}</span>}
          {wish && Number.isFinite(item.price) && Number.isFinite(item.targetPrice) && item.price <= item.targetPrice && <span className="font-semibold text-emerald-400">prix cible ✓</span>}
        </p>
      </div>

      {wish && (
        <button
          type="button"
          onClick={() => onAcquire(item.id)}
          title="Acquis — passer dans ma collection"
          aria-label={`Acquis : passer ${item.title} dans ma collection`}
          className="mt-1.5 inline-flex h-9 w-full items-center justify-center gap-1 rounded-lg border border-gold-400/35 bg-gold-400/[0.07] text-[12px] sm:mt-2 sm:h-10 sm:gap-1.5 sm:text-[13px] font-semibold text-gold-300 transition hover:bg-gold-400/15 active:scale-[0.97]"
        >
          <Check className="size-4" strokeWidth={2.5} />
          Acquis
          <span className="hidden font-normal text-gold-300/60 sm:inline">→ Collection</span>
        </button>
      )}
    </article>
  )
}

export default memo(PosterCard)
