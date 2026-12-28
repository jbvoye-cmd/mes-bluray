// Fiches détaillées des films : résumé, anecdotes, images, musique et cadre de l'affiche.
// Les films connus ont une fiche rédigée (src/data/fiches.json, chargée à la demande).
// Pour les autres : résumé et images récupérés sur Wikipédia, gardés en local (quelques Ko).
import { getMeta, setMeta } from './db'
import { searchFilms } from './filmInfo'
import { TRACKS } from './themeMusic'
import { themeById } from './themes'

export const normTitle = (s) =>
  String(s || '').replace(/²/g, '2').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

let data = null
const loadData = () => (data ??= import('../data/fiches.json').then((m) => m.default))

/** Fiche rédigée pour ce titre (ou null) */
export async function curatedFiche(item) {
  const all = await loadData()
  const n = normTitle(item.title)
  const byTitle = (k) => all.find((e) => e.t.includes(k))
  return byTitle(n) ?? (n.includes(' ') && item.title.includes(':') ? byTitle(normTitle(item.title.split(':')[0])) : null) ?? null
}

// ── Cadre de l'affiche : famille de style + couleur du thème du film ──
const FAMILY = {
  gold: ['gladiator', 'kong', 'cinema', 'titanic', 'goodfellas', 'scarface', 'bond', 'heat', 'prisoners', 'macbeth', 'hogwarts', 'erebor', 'percy', 'creed', 'panem', 'legend', 'et', 'killbill', 'topgun', 'sunshine', 'lambs'],
  neon: ['queen', 'synthwave', 'drive', 'bladerunner', 'vegas', 'oasis', 'streaming'],
  tech: ['t2', 'firstman', 'nostromo', 'matrix', 'space2001', 'interstellar', 'mars', 'skynet', 'district9', 'stark', 'encounters', 'dayearth', 'phoenix', 'abyss', 'contagion', 'surveillance', 'hyperspace', 'pandora', 'super8', 'inception'],
  horror: ['nosferatu', 'wotw', 'thing', 'halloween', '28days', 'silenthill', 'derry', 'jigsaw', 'conjuring', 'evildead', 'exorcist', 'rec', 'finaldest', 'getout', 'overlord', 'massacre', 'wwz', 'jaws', 'shutter'],
  military: ['war1917', 'midway', 'fury2014', 'sniper', 'apocalypse'],
  steel: ['twisters', 'wolverine', 'steel', 'gotham', 'thebatman', 'ghostrider', 'fast', 'godzilla', 'twister', 'y2012', 'dayafter', 'apes', 'maze', 'transformers', 'fury'],
}
const GENRE_FAMILY = { horreur: 'horror', sf: 'tech', action: 'steel', superheros: 'steel', guerre: 'military', catastrophe: 'steel' }
const GENRE_ACCENT = { horror: '#d8332a', tech: '#7fd8ff', steel: '#c9d2dc', military: '#b8a46a', neon: '#ff4fa0', gold: '#e8c36a' }

export function frameFor(themeId, genre) {
  if (themeId) {
    const fam = Object.keys(FAMILY).find((k) => FAMILY[k].includes(themeId)) ?? 'gold'
    return { family: fam, accent: themeById(themeId).preview.accent }
  }
  const fam = GENRE_FAMILY[genre] ?? 'gold'
  return { family: fam, accent: GENRE_ACCENT[fam] }
}

// ── Secours Wikipédia (films sans fiche rédigée) ──
async function getJSON(url) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}
const BAD_IMG = /poster|logo|\.svg|signature|icon|openclipart|\.ogg|\.webm|\.gif|\.tif|wordmark|flag_of/i

async function mediaList(enTitle) {
  const d = await getJSON(`https://en.wikipedia.org/api/rest_v1/page/media-list/${encodeURIComponent(enTitle.replace(/ /g, '_'))}`)
  const items = (d.items || []).filter((it) => it.type === 'image')
  const out = []
  items.forEach((it, i) => {
    if (i === 0 || BAD_IMG.test(it.title) || !it.srcset?.length || out.length >= 6) return
    const ss = [...it.srcset].sort((a, b) => parseFloat(a.scale) - parseFloat(b.scale))
    const src = ss[Math.min(1, ss.length - 1)].src
    out.push(src.startsWith('//') ? `https:${src}` : src)
  })
  return out
}

async function wikiFiche(item) {
  const key = `fiche:${normTitle(item.title)}:${item.year || ''}`
  const hit = await getMeta(key)
  if (hit) return hit
  if (!navigator.onLine) return null
  let qid = item.qid
  if (!qid) {
    const res = await searchFilms(item.title, item.year)
    qid = (res.find((r) => r.film) ?? res[0])?.qid
  }
  if (!qid) return null
  const wd = await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${qid}&props=sitelinks&sitefilter=frwiki|enwiki&format=json&origin=*`)
  const links = wd.entities?.[qid]?.sitelinks ?? {}
  const fr = links.frwiki?.title, en = links.enwiki?.title
  const [sum, img] = await Promise.allSettled([
    fr ? getJSON(`https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(fr.replace(/ /g, '_'))}`) : Promise.reject(),
    en ? mediaList(en) : Promise.reject(),
  ])
  let p = sum.status === 'fulfilled' ? sum.value.extract || '' : ''
  if (p.length > 520) p = p.slice(0, p.lastIndexOf('.', 520) + 1) || `${p.slice(0, 500)}…`
  const fiche = { p, f: [], img: img.status === 'fulfilled' ? img.value : [], wiki: fr ? `https://fr.wikipedia.org/wiki/${encodeURIComponent(fr.replace(/ /g, '_'))}` : null, en }
  await setMeta(key, fiche)
  return fiche
}

// Images des fiches rédigées : chargées sur l'appareil au premier affichage, puis gardées (liste de liens)
async function curatedImages(en) {
  const key = `fiche-img:${en}`
  const hit = await getMeta(key)
  if (hit) return hit
  if (!navigator.onLine) return []
  const img = await mediaList(en)
  await setMeta(key, img)
  return img
}

/** Fiche complète : { p, f, img, th, music: { key, spec }, frame } */
export async function loadFiche(item) {
  let cur = await curatedFiche(item).catch(() => null)
  if (cur && !cur.img?.length && cur.en) cur = { ...cur, img: await curatedImages(cur.en).catch(() => []) }
  let base = cur
  if (!base) base = (await wikiFiche(item).catch(() => null)) ?? { p: '', f: [], img: [] }
  const th = cur?.th ?? null
  let music
  if (cur?.m) music = { key: `film:${normTitle(item.title)}`, spec: cur.m }
  else if (th && TRACKS[th]) music = { key: th, spec: null }
  else music = { key: `film:${normTitle(item.title)}`, spec: { ids: [], q: `${base.en || item.title} soundtrack` } }
  return { ...base, th, music, frame: frameFor(th, item.genre), curated: !!cur }
}
