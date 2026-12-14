// Recherche d'affiches (Wikipédia) et fiches techniques (Wikidata), sans clé ni compte.
// Toutes les requêtes sont anonymes (origin=*), seuls le titre / l'année du film sont envoyés.

const WP = (lang) => `https://${lang}.wikipedia.org/w/api.php`
const WD = 'https://www.wikidata.org/w/api.php'

async function getJSON(base, params) {
  const url = `${base}?${new URLSearchParams({ format: 'json', origin: '*', ...params })}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

const pagesOf = (data) => Object.values(data?.query?.pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
const isFilmDesc = (d) => /film|movie|long métrage/i.test(d || '')

/** Cherche un film → [{ title, thumb, qid, desc }] (affiches trouvées sur Wikipédia) */
export async function searchFilms(query, year) {
  const q = `${query.trim()}${year ? ` ${year}` : ''} film`
  const common = { action: 'query', generator: 'search', gsrsearch: q, gsrnamespace: '0' }
  const [en, fr] = await Promise.allSettled([
    getJSON(WP('en'), { ...common, gsrlimit: '10', prop: 'pageimages|pageprops|description', piprop: 'thumbnail', pithumbsize: '500', ppprop: 'wikibase_item' }),
    getJSON(WP('fr'), { ...common, gsrlimit: '6', prop: 'langlinks|pageprops|description', lllang: 'en', ppprop: 'wikibase_item' }),
  ])

  const out = new Map()
  // Résultats français : on récupère l'affiche sur la page anglaise correspondante (Wikipédia FR n'héberge pas les affiches)
  if (fr.status === 'fulfilled') {
    const frPages = pagesOf(fr.value).filter((p) => p.langlinks?.[0]?.['*'])
    if (frPages.length) {
      try {
        const titles = frPages.map((p) => p.langlinks[0]['*'])
        const d = await getJSON(WP('en'), { action: 'query', titles: titles.join('|'), prop: 'pageimages|pageprops|description', piprop: 'thumbnail', pithumbsize: '500', ppprop: 'wikibase_item', redirects: '1' })
        const byTitle = new Map(pagesOf(d).map((p) => [p.title, p]))
        for (const p of frPages) {
          const enP = byTitle.get(p.langlinks[0]['*'])
          const qid = p.pageprops?.wikibase_item ?? enP?.pageprops?.wikibase_item
          if (enP?.thumbnail?.source && qid && !out.has(qid))
            out.set(qid, { title: p.title, thumb: enP.thumbnail.source, qid, desc: p.description || enP.description || '', film: isFilmDesc(p.description || enP.description) })
        }
      } catch { /* on garde les résultats anglais */ }
    }
  }
  if (en.status === 'fulfilled') {
    for (const p of pagesOf(en.value)) {
      const qid = p.pageprops?.wikibase_item
      if (p.thumbnail?.source && qid && !out.has(qid))
        out.set(qid, { title: p.title, thumb: p.thumbnail.source, qid, desc: p.description || '', film: isFilmDesc(p.description) })
    }
  }
  if (en.status === 'rejected' && fr.status === 'rejected') throw new Error('offline')
  // Les vrais films d'abord
  return [...out.values()].sort((a, b) => Number(b.film) - Number(a.film)).slice(0, 9)
}

const claimIds = (claims, p) =>
  (claims?.[p] ?? []).map((c) => c.mainsnak?.datavalue?.value?.id).filter(Boolean)

/** Fiche technique Wikidata → { director, runtime, cast, year } */
export async function filmDetails(qid) {
  const d = await getJSON(WD, { action: 'wbgetentities', ids: qid, props: 'claims' })
  const claims = d.entities?.[qid]?.claims ?? {}
  const directors = claimIds(claims, 'P57').slice(0, 2)
  const cast = claimIds(claims, 'P161').slice(0, 5)
  const dur = claims.P2047?.[0]?.mainsnak?.datavalue?.value
  let runtime = dur ? Math.round(Math.abs(Number.parseFloat(dur.amount))) : null
  if (runtime && /Q11574$/.test(dur.unit || '')) runtime = Math.round(runtime / 60) // secondes
  if (runtime && /Q25235$/.test(dur.unit || '')) runtime = runtime * 60 // heures
  const dates = (claims.P577 ?? []).map((c) => c.mainsnak?.datavalue?.value?.time).filter(Boolean)
  const years = dates.map((t) => Number.parseInt(t.slice(1, 5), 10)).filter(Number.isFinite)
  const year = years.length ? Math.min(...years) : null

  const ids = [...directors, ...cast]
  const labels = {}
  if (ids.length) {
    const l = await getJSON(WD, { action: 'wbgetentities', ids: ids.join('|'), props: 'labels', languages: 'fr|en' })
    for (const [id, e] of Object.entries(l.entities ?? {})) labels[id] = e.labels?.fr?.value ?? e.labels?.en?.value
  }
  return {
    director: directors.map((id) => labels[id]).filter(Boolean).join(', '),
    cast: cast.map((id) => labels[id]).filter(Boolean).join(', '),
    runtime: runtime && runtime < 1000 ? runtime : null,
    year,
  }
}

/** Recherche + fiche du meilleur résultat (pour compléter une fiche existante) */
export async function autoDetails(title, year) {
  const res = await searchFilms(title, year)
  const best = res.find((r) => r.film) ?? res[0]
  if (!best) return null
  return { ...(await filmDetails(best.qid)), thumb: best.thumb, qid: best.qid }
}

// ---------- Code-barres ----------

const FORMAT_HINTS = [
  [/steel\s?book/i, 'steelbook'],
  [/\b(4k|uhd|ultra hd)\b/i, 'uhd'],
  [/coffret|box\s?set|collection|trilog|int[ée]grale|saga/i, 'collector'],
]

/** Nettoie un libellé commercial (« Gladiator [Blu-ray] Édition 4K… ») */
export function cleanProductTitle(raw) {
  let t = String(raw || '')
  t = t.replace(/\[[^\]]*\]|\([^)]*\)/g, ' ')
  t = t.replace(/(?<![\p{L}\d])(blu-?ray|blu ray|dvd|4k|uhd|ultra hd|steel\s?book|[ée]dition|limit[ée]e?|collector|sp[ée]ciale?|import|region|r[ée]gion|disc|disque|combo|digital|hd)(?![\p{L}\d])/giu, ' ').replace(/\+/g, ' ')
  t = t.replace(/\s*[-–:|/]\s*$/g, '').replace(/\s{2,}/g, ' ').trim()
  return t.replace(/[-–:|/,\s]+$/g, '').trim()
}

/** EAN → { title, format } via la base publique UPCitemdb (peut échouer : on retombe sur la saisie manuelle) */
export async function lookupBarcode(ean) {
  const res = await fetch(`https://api.upcitemdb.com/prod/trial/lookup?upc=${encodeURIComponent(ean)}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  const it = data?.items?.[0]
  if (!it?.title) return null
  const format = FORMAT_HINTS.find(([re]) => re.test(it.title))?.[1] ?? 'bluray'
  return { title: cleanProductTitle(it.title) || it.title, raw: it.title, format }
}
