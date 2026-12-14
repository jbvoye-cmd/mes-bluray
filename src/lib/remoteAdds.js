import { getMeta, setMeta } from './db'
import { importFromUrl } from './image'
import { FORMATS, genreById } from './formats'
import { todayISO, isValidISODate } from './date'

// Fichier publié avec le site : permet d'ajouter des films « à distance ».
// Chaque entrée n'est importée qu'une seule fois (même si vous la supprimez ensuite).
// Si l'affiche n'a pas pu être téléchargée (réseau, limite du serveur), elle est retentée
// aux ouvertures suivantes, tant que vous n'avez pas mis votre propre image.
const KEY = 'ajouts-appliques'
const KEY_MAJ = 'maj-appliquees'
let running = false

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

async function fetchPoster(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await importFromUrl(new URL(url, location.href).href) // accepte aussi ./coffrets/…
    } catch {
      await wait(2500)
    }
  }
  return null
}

/**
 * save(data, image) = enregistrement de la bibliothèque ; existing = Map id → fiche déjà présente.
 * Renvoie { added: [titres], posters: nombre d'affiches récupérées pour des fiches existantes }.
 */
export async function applyRemoteAdds(save, existing) {
  const result = { added: [], posters: 0, pending: 0 }
  if (running) return { ...result, busy: true }
  if (!navigator.onLine) return { ...result, offline: true }
  running = true
  try {
    const res = await fetch('./ajouts.json', { cache: 'no-store' })
    if (!res.ok) return { ...result, failed: true }
    const data = await res.json()
    const applied = new Set((await getMeta(KEY)) || [])
    const formatIds = new Set(FORMATS.map((f) => f.id))
    const addedNow = new Set()
    const tombs = (await getMeta('deleted')) ?? {}

    for (const x of data?.items ?? []) {
      if (!x?.id || !x.title) continue
      const current = existing.get(x.id)

      if (!current && tombs[x.id]) { applied.add(x.id); continue } // supprimé sur un autre appareil
      if (applied.has(x.id) || current) {
        // Affiche restée en attente : nouvelle tentative
        if (current?.posterPending && !current.hasImage && !current.imageUrl && x.posterUrl) {
          const r = await fetchPoster(x.posterUrl)
          if (r) {
            await save({ id: x.id, posterPending: false, ...(r.url ? { imageUrl: r.url } : {}) }, r.blob ?? undefined)
            result.posters++
          } else result.pending++
          await wait(250)
        }
        if (!applied.has(x.id)) {
          applied.add(x.id)
          await setMeta(KEY, [...applied])
        }
        continue
      }

      const r = x.posterUrl ? await fetchPoster(x.posterUrl) : null
      await save(
        {
          id: x.id,
          title: String(x.title).slice(0, 200),
          year: Number.isFinite(x.year) ? x.year : null,
          addedAt: isValidISODate(x.addedAt) ? x.addedAt : todayISO(),
          format: formatIds.has(x.format) ? x.format : 'bluray',
          genre: genreById(x.genre) ? x.genre : '',
          note: typeof x.note === 'string' ? x.note.slice(0, 500) : '',
          list: x.list === 'wishlist' ? 'wishlist' : 'collection',
          imageUrl: r?.url ?? null,
          posterPending: !!x.posterUrl && !r,
        },
        r?.blob ?? undefined,
      )
      if (x.posterUrl && !r) result.pending++
      result.added.push(x.title)
      applied.add(x.id)
      await setMeta(KEY, [...applied])
      if (x.posterUrl) await wait(250) // on reste poli avec le serveur d'images
      addedNow.add(x.id)
    }

    // Mises à jour de fiches existantes (format, genre, titre…), appliquées une seule fois
    const done = new Set((await getMeta(KEY_MAJ)) || [])
    for (const m of data?.maj ?? []) {
      if (!m?.id || done.has(m.id)) continue
      const cur = existing.get(m.target)
      // Image proposée seulement si la fiche n'en a pas encore (on ne remplace jamais la vôtre)
      if (cur && m.ifNoImage && (cur.hasImage || cur.imageUrl)) { done.add(m.id); await setMeta(KEY_MAJ, [...done]); continue }
      if (cur && !addedNow.has(m.target)) {
        const s = m.set || {}
        const patch = { id: m.target }
        if (typeof s.title === 'string' && s.title) patch.title = s.title.slice(0, 200)
        if (Number.isFinite(s.year)) patch.year = s.year
        if (formatIds.has(s.format)) patch.format = s.format
        if (genreById(s.genre)) patch.genre = s.genre
        if (typeof s.note === 'string') patch.note = s.note.slice(0, 500)
        let blob
        if (m.posterUrl) {
          const r = await fetchPoster(m.posterUrl)
          if (!r) { result.pending++; continue } // affiche indisponible : on réessaiera
          blob = r.blob ?? null // image distante seule : on retire l'ancienne copie locale
          if (r.url) patch.imageUrl = r.url
          await wait(250)
        }
        await save(patch, blob)
        result.updated = (result.updated || 0) + 1
      }
      done.add(m.id)
      await setMeta(KEY_MAJ, [...done])
    }
    return result
  } catch {
    return { ...result, failed: true }
  } finally {
    running = false
  }
}
