import SAGAS from '../data/sagas.json'

const STOP = new Set(['les', 'des', 'the', 'and', 'une', 'aux', 'par', 'pour', 'sur', 'dans', 'avec', 'film', 'films', 'partie', 'part', 'chapitre', 'chapter', 'edition', 'steelbook', 'coffret', 'ultra', 'blu', 'ray'])
export const normTitle = (s) =>
  (s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim()
const words = (s) => new Set(normTitle(s).split(' ').filter((w) => (w.length >= 3 || /\d/.test(w)) && !STOP.has(w)))

function score(item, film) {
  if (item.year != null && Math.abs(item.year - film.y) > 1) return 0
  const a = normTitle(item.title), b = normTitle(film.t)
  if (a === b) return 100
  if (item.year == null) return 0
  const wa = words(item.title), wb = film._w || (film._w = words(film.t))
  let shared = 0, alpha = 0
  for (const w of wa) if (wb.has(w)) { shared++; if (!/^\d+$/.test(w)) alpha++ }
  // Les numéros doivent concorder (Saw 3 ≠ Saw 4, Destination finale 4 ≠ Fast and Furious 4)
  const da = [...wa].filter((w) => /^\d+$/.test(w)), db = [...wb].filter((w) => /^\d+$/.test(w))
  if (db.length && !db.some((d) => da.includes(d))) return 0
  if (!alpha) return 0
  const jac = shared / (wa.size + wb.size - shared)
  const subset = shared === Math.min(wa.size, wb.size) // « Solo » ⊂ « Solo : A Star Wars Story »
  return jac >= 0.34 || subset ? Math.round(jac * 50) - Math.abs(item.year - film.y) : 0
}

/**
 * Pour chaque saga : état de chaque film (owned / wish / missing) + fiche correspondante.
 * Ne renvoie que les sagas dont au moins un film est en collection.
 */
export function computeSagas(items) {
  const out = []
  for (const s of SAGAS) {
    const films = s.films.map((f) => ({ ...f, state: 'missing', item: null }))
    const cands = []
    for (const it of items) {
      const nt = normTitle(it.title)
      let boxed = false
      if (it.format === 'collector') {
        for (const bx of s.boxes || []) {
          if (bx.k.every((k) => nt.includes(normTitle(k)))) {
            boxed = true
            for (const k of bx.f) cands.push({ k, it, sc: 200, box: true })
          }
        }
      }
      if (!boxed) s.films.forEach((f, k) => { const sc = score(it, f); if (sc > 0) cands.push({ k, it, sc }) })
    }
    // Attribution gloutonne : meilleur score d'abord, un film = une fiche, une fiche = un film (sauf coffrets)
    cands.sort((x, y) => (y.it.list === 'collection') - (x.it.list === 'collection') || y.sc - x.sc)
    const usedItems = new Set()
    for (const c of cands) {
      const f = films[c.k]
      if (f.item || (!c.box && usedItems.has(c.it.id))) continue
      f.item = c.it
      f.state = c.it.list === 'collection' ? 'owned' : 'wish'
      f.viaBox = !!c.box
      if (!c.box) usedItems.add(c.it.id)
    }
    const owned = films.filter((f) => f.state === 'owned').length
    if (!owned) continue
    out.push({ ...s, films, owned, wish: films.filter((f) => f.state === 'wish').length, total: films.length })
  }
  return out.sort((a, b) => b.owned / b.total - a.owned / a.total || b.owned - a.owned)
}
