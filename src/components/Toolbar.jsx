import { Search, X, ArrowUpDown, Tags } from 'lucide-react'
import { FORMATS, SORTS, GENRES } from '../lib/formats'

export default function Toolbar({ query, onQuery, filter, onFilter, sort, onSort, genre, onGenre, genreCounts = {} }) {
  const chips = [{ id: 'all', filter: 'Tous', color: null }, ...FORMATS]
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="relative lg:w-80">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-neutral-500" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Rechercher un titre…"
          enterKeyHint="search"
          autoCorrect="off"
          className="h-11 w-full rounded-xl bg-ink-900 pr-10 pl-11 text-neutral-100 ring-1 ring-white/10 transition placeholder:text-neutral-600 focus:ring-2 focus:ring-gold-400/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button type="button" onClick={() => onQuery('')} aria-label="Effacer" className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-neutral-500 hover:text-neutral-200">
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
        <div className="no-scrollbar -mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 py-0.5">
          {chips.map((c) => {
            const on = filter === c.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onFilter(c.id)}
                aria-pressed={on}
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-medium ring-1 transition active:scale-[0.97] ${
                  on ? 'bg-neutral-100 text-ink-950 ring-neutral-100' : 'bg-ink-900 text-neutral-400 ring-white/10 hover:text-neutral-100'
                }`}
              >
                {c.color && <span className="size-2 rounded-full" style={{ background: c.color }} />}
                {c.filter}
              </button>
            )
          })}
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0">
        <label className="relative min-w-0 sm:shrink-0">
          <span className="sr-only">Genre</span>
          <Tags className={`pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 ${genre !== 'all' ? 'text-gold-400' : 'text-neutral-500'}`} />
          <select
            value={genre}
            onChange={(e) => onGenre(e.target.value)}
            className={`h-10 w-full appearance-none truncate rounded-full sm:max-w-[12rem] pr-4 pl-9 text-base font-medium ring-1 focus:ring-2 focus:ring-gold-400/60 focus:outline-none ${genre !== 'all' ? 'bg-gold-400/10 text-gold-300 ring-gold-400/40' : 'bg-ink-900 text-neutral-300 ring-white/10'}`}
          >
            <option value="all">Tous les genres</option>
            {GENRES.filter((g) => genreCounts[g.id]).map((g) => (
              <option key={g.id} value={g.id}>{g.label} ({genreCounts[g.id]})</option>
            ))}
            {genreCounts.none ? <option value="none">Non classés ({genreCounts.none})</option> : null}
          </select>
        </label>
        <label className="relative min-w-0 sm:shrink-0">
          <span className="sr-only">Trier</span>
          <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />
          <select
            value={sort}
            onChange={(e) => onSort(e.target.value)}
            className="h-10 w-full appearance-none truncate rounded-full bg-ink-900 pr-4 pl-9 text-base font-medium text-neutral-300 ring-1 ring-white/10 focus:ring-2 focus:ring-gold-400/60 focus:outline-none"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </label>
        </div>
      </div>
    </div>
  )
}
