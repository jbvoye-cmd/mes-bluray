import { openDB } from 'idb'

// Base IndexedDB 100 % locale.
//  - items  : fiches (sans image)
//  - images : { buf: ArrayBuffer, type } par id de fiche (ArrayBuffer = le plus robuste sur Safari iOS)
//  - meta   : petits drapeaux (ex. exemples déjà installés)
const dbPromise = openDB('mes-bluray', 1, {
  upgrade(db) {
    db.createObjectStore('items', { keyPath: 'id' })
    db.createObjectStore('images')
    db.createObjectStore('meta')
  },
})

export const newId = () =>
  (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`)

const toRecord = async (blob) => ({ buf: await blob.arrayBuffer(), type: blob.type || 'image/jpeg' })
const toBlob = (rec) => (rec ? new Blob([rec.buf], { type: rec.type }) : null)

export async function loadAll() {
  const db = await dbPromise
  const tx = db.transaction(['items', 'images'], 'readonly')
  const [items, keys, recs] = await Promise.all([
    tx.objectStore('items').getAll(),
    tx.objectStore('images').getAllKeys(),
    tx.objectStore('images').getAll(),
  ])
  await tx.done
  const images = {}
  keys.forEach((k, i) => (images[k] = toBlob(recs[i])))
  return { items, images }
}

export async function saveItem(item, image /* Blob | null | undefined */) {
  const db = await dbPromise
  const rec = image ? await toRecord(image) : null // conversion avant la transaction (sinon elle se ferme)
  const tx = db.transaction(['items', 'images'], 'readwrite')
  tx.objectStore('items').put(item)
  if (rec) tx.objectStore('images').put(rec, item.id)
  else if (image === null) tx.objectStore('images').delete(item.id)
  await tx.done
}

export async function getItem(id) {
  const db = await dbPromise
  return db.get('items', id)
}

export async function deleteItem(id) {
  const db = await dbPromise
  const tx = db.transaction(['items', 'images'], 'readwrite')
  tx.objectStore('items').delete(id)
  tx.objectStore('images').delete(id)
  await tx.done
}

export async function getImage(id) {
  const db = await dbPromise
  return toBlob(await db.get('images', id))
}

/** Remplace toute la base (import d'une sauvegarde). entries = [{ item, image: Blob|null }] */
export async function replaceAll(entries) {
  const db = await dbPromise
  const prepared = await Promise.all(
    entries.map(async (e) => ({ item: e.item, rec: e.image ? await toRecord(e.image) : null })),
  )
  const tx = db.transaction(['items', 'images'], 'readwrite')
  tx.objectStore('items').clear()
  tx.objectStore('images').clear()
  for (const { item, rec } of prepared) {
    tx.objectStore('items').put(item)
    if (rec) tx.objectStore('images').put(rec, item.id)
  }
  await tx.done
}

export async function getMeta(key) {
  return (await dbPromise).get('meta', key)
}
export async function setMeta(key, value) {
  return (await dbPromise).put('meta', value, key)
}
