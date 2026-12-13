import { getMeta, setMeta } from './db'
import { importFromUrl } from './image'
import { FORMATS } from './formats'
import { todayISO, isValidISODate } from './date'

// Fichier publié avec le site : permet d'ajouter des films « à distance ».
// Chaque entrée n'est importée qu'une seule fois (même si vous la supprimez ensuite).
const KEY = 'ajouts-appliques'
let running = false

/**
 * Importe les nouvelles entrées de ajouts.json.
 * save(data, image) = fonction d'enregistrement de la bibliothèque ; existingIds = ids déjà présents.
 * Renvoie la liste des titres ajoutés.
 */
export async function applyRemoteAdds(save, existingIds) {
  if (running || !navigator.onLine) return []
  running = true
  try {
    const res = await fetch('./ajouts.json', { cache: 'no-store' })
    if (!res.ok) return []
    const data = await res.json()
    const applied = new Set((await getMeta(KEY)) || [])
    const formatIds = new Set(FORMATS.map((f) => f.id))
    const added = []

    for (const x of data?.items ?? []) {
      if (!x?.id || !x.title || applied.has(x.id)) continue
      if (!existingIds.has(x.id)) {
        let image
        let imageUrl = null
        if (x.posterUrl) {
          try {
            const r = await importFromUrl(x.posterUrl)
            if (r.blob) image = r.blob
            else imageUrl = r.url
          } catch {
            /* affiche indisponible : affiche typographique */
          }
        }
        await save(
          {
            id: x.id,
            title: String(x.title).slice(0, 200),
            year: Number.isFinite(x.year) ? x.year : null,
            addedAt: isValidISODate(x.addedAt) ? x.addedAt : todayISO(),
            format: formatIds.has(x.format) ? x.format : 'bluray',
            note: typeof x.note === 'string' ? x.note.slice(0, 500) : '',
            list: x.list === 'wishlist' ? 'wishlist' : 'collection',
            imageUrl,
          },
          image,
        )
        added.push(x.title)
      }
      applied.add(x.id)
      await setMeta(KEY, [...applied])
    }
    return added
  } catch {
    return []
  } finally {
    running = false
  }
}
