import { blobToDataURL, dataURLToBlob } from './image'
import { FORMATS } from './formats'
import { todayISO, isValidISODate } from './date'
import { getImage, newId } from './db'

const MAGIC = 'mes-bluray-backup'

export async function buildBackup(items) {
  const out = []
  for (const it of items) {
    const blob = it.hasImage ? await getImage(it.id) : null
    out.push({ ...it, image: blob ? await blobToDataURL(blob) : null })
  }
  return {
    format: MAGIC,
    version: 1,
    exportedAt: new Date().toISOString(),
    counts: {
      collection: items.filter((i) => i.list === 'collection').length,
      wishlist: items.filter((i) => i.list === 'wishlist').length,
    },
    items: out,
  }
}

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/** Télécharge le fichier ; sur iPad, passe par la feuille de partage (« Enregistrer dans Fichiers »). */
export async function downloadJSON(data, filename) {
  const json = JSON.stringify(data)
  const file = new File([json], filename, { type: 'application/json' })
  if (isIOS() && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename })
      return 'shared'
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled'
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'downloaded'
}

/** Lit et valide une sauvegarde. Renvoie [{ item, image: Blob|null }] */
export async function parseBackup(file) {
  let data
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error("Ce fichier n'est pas un JSON valide.")
  }
  const list = Array.isArray(data) ? data : data?.items
  if (!Array.isArray(list) || (data?.format && data.format !== MAGIC))
    throw new Error("Ce fichier n'est pas une sauvegarde « Mes Blu-ray ».")

  const formatIds = new Set(FORMATS.map((f) => f.id))
  const seen = new Set()
  return list
    .filter((r) => r && typeof r.title === 'string' && r.title.trim())
    .map((r, i) => {
      let id = typeof r.id === 'string' && r.id ? r.id : newId()
      if (seen.has(id)) id = newId()
      seen.add(id)
      const image = typeof r.image === 'string' && r.image.startsWith('data:') ? dataURLToBlob(r.image) : null
      const year = Number.parseInt(r.year, 10)
      return {
        image,
        item: {
          id,
          title: r.title.trim().slice(0, 200),
          year: Number.isFinite(year) ? year : null,
          addedAt: isValidISODate(r.addedAt) ? r.addedAt : todayISO(),
          format: formatIds.has(r.format) ? r.format : 'bluray',
          note: typeof r.note === 'string' ? r.note.slice(0, 500) : '',
          genre: typeof r.genre === 'string' ? r.genre.slice(0, 40) : '',
          list: r.list === 'wishlist' ? 'wishlist' : 'collection',
          imageUrl: typeof r.imageUrl === 'string' && /^https?:/i.test(r.imageUrl) ? r.imageUrl : null,
          hasImage: !!image,
          imageRev: image ? Date.now() : 0,
          ...extraFields(r),
          createdAt: Number.isFinite(r.createdAt) ? r.createdAt : Date.now() - i,
          updatedAt: Date.now(),
        },
      }
    })
}

const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '')
const num = (v) => (Number.isFinite(v) && v >= 0 ? v : null)

/** Champs ajoutés plus tard (fiche technique, achat, prêt) */
function extraFields(r) {
  const out = {
    director: str(r.director, 120),
    cast: str(r.cast, 300),
    runtime: Number.isInteger(r.runtime) && r.runtime > 0 && r.runtime < 1000 ? r.runtime : null,
    rating: Number.isInteger(r.rating) && r.rating >= 0 && r.rating <= 5 ? r.rating : 0,
    price: num(r.price),
    place: str(r.place, 80),
    targetPrice: num(r.targetPrice),
    ean: /^\d{8,14}$/.test(r.ean || '') ? r.ean : '',
    loan: r.loan && typeof r.loan.to === 'string' && r.loan.to.trim() ? { to: str(r.loan.to, 60), since: isValidISODate(r.loan.since) ? r.loan.since : todayISO() } : null,
  }
  return out
}
