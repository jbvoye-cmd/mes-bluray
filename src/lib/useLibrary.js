import { useCallback, useEffect, useRef, useState } from 'react'
import * as db from './db'
import { todayISO } from './date'
import { applyRemoteAdds } from './remoteAdds'

// Anciennes fiches d'exemple (fictives) : supprimées une fois pour toutes
async function cleanSamples() {
  if (await db.getMeta('exemples-supprimes')) return
  const { items } = await db.loadAll()
  for (const it of items) if (String(it.note || '').startsWith('Exemple fictif')) await db.deleteItem(it.id)
  await db.setMeta('seeded', true)
  await db.setMeta('exemples-supprimes', true)
}

/** État de la bibliothèque + URLs objets des affiches, synchronisés avec IndexedDB. */
export function useLibrary() {
  const [items, setItems] = useState([])
  const [urls, setUrls] = useState({})
  const [ready, setReady] = useState(false)
  const urlsRef = useRef({})

  const setUrl = useCallback((id, blob) => {
    const prev = urlsRef.current[id]
    if (prev) URL.revokeObjectURL(prev)
    const next = { ...urlsRef.current }
    if (blob) next[id] = URL.createObjectURL(blob)
    else delete next[id]
    urlsRef.current = next
    setUrls(next)
  }, [])

  const hydrate = useCallback(async () => {
    const { items, images } = await db.loadAll()
    Object.values(urlsRef.current).forEach((u) => URL.revokeObjectURL(u))
    const map = {}
    for (const [id, blob] of Object.entries(images)) if (blob) map[id] = URL.createObjectURL(blob)
    urlsRef.current = map
    setUrls(map)
    setItems(items)
  }, [])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        navigator.storage?.persist?.() // demande à iPadOS de ne jamais purger les données
        await cleanSamples()
        if (alive) await hydrate()
      } finally {
        if (alive) setReady(true)
      }
    })()
    return () => { alive = false }
  }, [hydrate])

  /** image : Blob = nouvelle image ; null = retirer ; undefined = ne pas toucher */
  const save = useCallback(async (data, image) => {
    // Fiche en mémoire, sinon relue en base (évite d'écraser une fiche lors d'une synchro en cours)
    const existing = data.id ? (items.find((i) => i.id === data.id) ?? (await db.getItem(data.id))) : null
    const now = Date.now()
    const item = {
      ...(existing ?? { id: db.newId(), createdAt: now, hasImage: false, imageUrl: null }),
      ...data,
      id: existing?.id ?? data.id ?? db.newId(),
      updatedAt: now,
    }
    if (image instanceof Blob) { item.hasImage = true; item.imageUrl = null; item.posterPending = false }
    if (image === null) { item.hasImage = false; item.posterPending = false }
    await db.saveItem(item, image)
    if (image !== undefined) setUrl(item.id, image)
    setItems((list) =>
      list.some((i) => i.id === item.id) ? list.map((i) => (i.id === item.id ? item : i)) : [...list, item],
    )
    return item
  }, [items, setUrl])

  const remove = useCallback(async (id) => {
    await db.deleteItem(id)
    setUrl(id, null)
    setItems((list) => list.filter((i) => i.id !== id))
  }, [setUrl])

  const acquire = useCallback(async (id) => {
    const it = items.find((i) => i.id === id)
    if (!it) return null
    const item = { ...it, list: 'collection', addedAt: todayISO(), updatedAt: Date.now() }
    await db.saveItem(item)
    setItems((list) => list.map((i) => (i.id === id ? item : i)))
    return item
  }, [items])

  const restore = useCallback(async (entries) => {
    await db.replaceAll(entries)
    await db.setMeta('seeded', true)
    await hydrate()
  }, [hydrate])

  // Films ajoutés à distance (public/ajouts.json), une fois la bibliothèque chargée
  const [remoteAdded, setRemoteAdded] = useState(null)
  const saveRef = useRef(save)
  saveRef.current = save
  const sync = useCallback(async () => {
    const existing = new Map((await db.loadAll()).items.map((i) => [i.id, i]))
    const r = await applyRemoteAdds((d, img) => saveRef.current(d, img), existing)
    if (r.added.length) setRemoteAdded({ titles: r.added, key: Date.now() })
    return r
  }, [])

  useEffect(() => {
    if (!ready) return
    const run = () => sync()
    run()
    const onVisible = () => document.visibilityState === 'visible' && run()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [ready, sync])

  return { items, urls, ready, save, remove, acquire, restore, remoteAdded, sync }
}
