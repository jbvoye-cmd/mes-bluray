// Synchronisation iPad ↔ iPhone via un dépôt GitHub PRIVÉ (API « Contents »).
//  - collection.json : { version, updatedAt, items, deleted: { id: timestamp } }
//  - images/<id>-<rev>.<ext> : affiches
// Le jeton reste sur l'appareil (localStorage) et n'est envoyé qu'à api.github.com.

import * as db from './db'

const KEY = 'mb:cloud'
const API = 'https://api.github.com'
const FILE = 'collection.json'

export function loadCloud() {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || 'null')
    return c?.repo && c?.token ? c : null
  } catch {
    return null
  }
}
export function saveCloud(cfg) {
  if (cfg) localStorage.setItem(KEY, JSON.stringify(cfg))
  else localStorage.removeItem(KEY)
}

export const imageRev = (it) => (it.hasImage ? it.imageRev ?? 1 : 0)

class GH {
  constructor({ repo, token }) {
    this.repo = repo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/, '').replace(/\/+$/, '')
    this.token = token.trim()
  }
  async req(path, { method = 'GET', body, raw } = {}) {
    const res = await fetch(`${API}${path}`, {
      method,
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (res.status === 404) return null
    if (!res.ok) {
      const err = new Error(`GitHub ${res.status}`)
      err.status = res.status
      throw err
    }
    if (raw) return res.blob()
    return res.status === 204 ? {} : res.json()
  }
  contents(p) {
    return `/repos/${this.repo}/contents/${p.split('/').map(encodeURIComponent).join('/')}`
  }
}

const b64encode = async (blob) => {
  const buf = new Uint8Array(await blob.arrayBuffer())
  let s = ''
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000))
  return btoa(s)
}
const b64text = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)))
const textB64 = (txt) => {
  const bytes = new TextEncoder().encode(txt)
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const extOf = (type) => (/webp/.test(type) ? 'webp' : /png/.test(type) ? 'png' : 'jpg')

/** Vérifie le dépôt et le jeton → { ok, private } ou lève une erreur parlante */
export async function testCloud(cfg) {
  const gh = new GH(cfg)
  if (!/^[\w.-]+\/[\w.-]+$/.test(gh.repo)) throw new Error('Format attendu : utilisateur/nom-du-depot')
  let r
  try {
    r = await gh.req(`/repos/${gh.repo}`)
  } catch (e) {
    if (e.status === 401) throw new Error('Jeton refusé (expiré ou mal copié)')
    if (e.status === 403) throw new Error("Jeton sans accès à ce dépôt")
    throw new Error('GitHub injoignable')
  }
  if (!r) throw new Error('Dépôt introuvable (ou le jeton n’y a pas accès)')
  if (r.permissions && !r.permissions.push) throw new Error('Le jeton doit avoir « Contents : Read and write »')
  return { ok: true, private: !!r.private }
}

async function readRemote(gh) {
  const meta = await gh.req(gh.contents(FILE))
  if (!meta) return { data: { items: [], deleted: {} }, sha: null }
  let text
  if (meta.content) text = b64text(meta.content)
  else {
    // > 1 Mo : passage par l'API « blobs »
    const blob = await gh.req(`/repos/${gh.repo}/git/blobs/${meta.sha}`)
    text = b64text(blob.content)
  }
  const data = JSON.parse(text)
  return { data: { items: Array.isArray(data.items) ? data.items : [], deleted: data.deleted ?? {} }, sha: meta.sha }
}

async function listImages(gh) {
  try {
    const list = await gh.req(gh.contents('images'))
    return Array.isArray(list) ? list : []
  } catch (e) {
    if (e.status === 404) return []
    throw e
  }
}

const strip = ({ image: _i, ...it }) => it // jamais d'image dans le JSON

/**
 * Une synchro complète. onProgress(texte) pour l'affichage.
 * Renvoie { pulled, pushed, images } (nombres de changements).
 */
export async function syncCloud(cfg, onProgress = () => {}) {
  const gh = new GH(cfg)
  for (let attempt = 0; attempt < 2; attempt++) {
    onProgress('Lecture du cloud…')
    const [{ data: remote, sha }, files] = await Promise.all([readRemote(gh), listImages(gh)])
    const { items: localItems } = await db.loadAll().then((r) => ({ items: r.items }))
    const localDeleted = (await db.getMeta('deleted')) ?? {}

    // 1) Fusion : la version la plus récente gagne, les suppressions aussi
    const deleted = { ...remote.deleted }
    for (const [id, ts] of Object.entries(localDeleted)) deleted[id] = Math.max(deleted[id] ?? 0, ts)
    const L = new Map(localItems.map((i) => [i.id, i]))
    const R = new Map(remote.items.map((i) => [i.id, i]))
    const merged = new Map()
    for (const id of new Set([...L.keys(), ...R.keys()])) {
      const l = L.get(id)
      const r = R.get(id)
      const win = !l ? r : !r ? l : (r.updatedAt ?? 0) > (l.updatedAt ?? 0) ? r : l
      if ((deleted[id] ?? 0) >= (win.updatedAt ?? 0)) continue
      merged.set(id, win)
    }
    // Les tombes de plus de 6 mois sont oubliées
    const old = Date.now() - 180 * 864e5
    for (const [id, ts] of Object.entries(deleted)) if (ts < old || merged.has(id)) delete deleted[id]

    const fileByName = new Map(files.map((f) => [f.name, f]))
    const fileFor = (it) => [...fileByName.keys()].find((n) => n.startsWith(`${it.id}-${imageRev(it)}.`))

    // 2) Appliquer en local (dbState = ce qui est réellement stocké sur l'appareil)
    let pulled = 0
    const dbState = new Map(L)
    for (const [id] of L) if (!merged.has(id)) { await db.deleteItem(id); dbState.delete(id); pulled++ }
    for (const [id, it] of merged) {
      const l = L.get(id)
      if (l === it) continue
      // Version distante plus récente
      let next = { ...it }
      let image
      const rev = imageRev(it)
      if (!l || rev !== imageRev(l)) {
        if (rev === 0) image = null
        else {
          const name = fileFor(it)
          if (name) {
            onProgress(`Affiche de « ${it.title} »…`)
            const blob = await gh.req(gh.contents(`images/${name}`), { raw: true }).catch(() => null)
            const ext = name.split('.').pop()
            if (blob) image = new Blob([blob], { type: `image/${ext === 'jpg' ? 'jpeg' : ext}` })
          }
          if (!image) {
            // Affiche pas encore envoyée par l'autre appareil : on garde la nôtre,
            // et la fiche reste « plus ancienne » pour réessayer à la prochaine synchro
            next = { ...next, hasImage: !!l?.hasImage, imageRev: l?.imageRev, updatedAt: (it.updatedAt ?? 1) - 1 }
          }
        }
      }
      // Modifiée sur l'appareil pendant la synchro ? On ne l'écrase pas.
      const now = await db.getItem(id)
      if (now && (now.updatedAt ?? 0) > (l?.updatedAt ?? 0)) continue
      await db.saveItem(next, image)
      dbState.set(id, next)
      pulled++
    }
    await db.setMeta('deleted', deleted)

    // 3) Envoyer les affiches manquantes (au rythme permis par GitHub)
    let images = 0
    const wanted = new Set()
    const toUpload = []
    for (const it of merged.values()) {
      if (!it.hasImage) continue
      const name = fileFor(it)
      if (name) { wanted.add(name); continue }
      const mine = dbState.get(it.id)
      if (mine?.hasImage && imageRev(mine) === imageRev(it)) toUpload.push(it)
    }
    for (const it of toUpload) {
      const blob = await db.getImage(it.id)
      if (!blob) continue
      const name = `${it.id}-${imageRev(it)}.${extOf(blob.type)}`
      onProgress(`Envoi des affiches… ${images + 1}/${toUpload.length}`)
      await gh.req(gh.contents(`images/${name}`), {
        method: 'PUT',
        body: { message: `Affiche : ${it.title}`, content: await b64encode(blob) },
      }).catch(async (e) => {
        if (e.status === 422) return // déjà là
        throw e
      })
      wanted.add(name)
      images++
      if (toUpload.length > 40) await sleep(800) // limite GitHub : ~80 envois / minute
    }
    // Ménage : anciennes versions d'affiches
    for (const f of files) {
      if (wanted.has(f.name)) continue
      const id = f.name.replace(/-\d+\.\w+$/, '')
      const it = merged.get(id)
      if (it && it.hasImage && !fileFor(it)) continue
      await gh.req(gh.contents(`images/${f.name}`), { method: 'DELETE', body: { message: 'Ménage', sha: f.sha } }).catch(() => {})
    }

    // 4) Écrire collection.json si quelque chose a changé
    const out = [...merged.values()].map(strip).sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0))
    const sameItems =
      out.length === remote.items.length &&
      out.every((it) => {
        const r = R.get(it.id)
        return r && r.updatedAt === it.updatedAt && imageRev(r) === imageRev(it)
      }) &&
      Object.keys(deleted).length === Object.keys(remote.deleted).length
    let pushed = 0
    if (!sameItems) {
      onProgress('Envoi de la collection…')
      const json = JSON.stringify({ version: 1, updatedAt: Date.now(), items: out, deleted }, null, 0)
      try {
        await gh.req(gh.contents(FILE), {
          method: 'PUT',
          body: { message: `Synchro (${out.length} titres)`, content: textB64(json), ...(sha ? { sha } : {}) },
        })
        pushed = out.length
      } catch (e) {
        // L'autre appareil a écrit entre-temps : on recommence une fois
        if ((e.status === 409 || e.status === 422) && attempt === 0) continue
        throw e
      }
    }
    return { pulled, pushed, images }
  }
  return { pulled: 0, pushed: 0, images: 0 }
}
