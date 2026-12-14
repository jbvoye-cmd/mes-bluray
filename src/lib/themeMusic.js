import { getMeta, setMeta } from './db'

// Musique des thèmes : extrait officiel de 30 s (catalogue iTunes / Apple Music), en boucle
// avec fondu enchaîné. Aucun compte requis. Les extraits écoutés sont gardés en local
// (10 au maximum, ~1 Mo chacun) pour marcher hors ligne.

// thème → [recherche, mot-clé obligatoire dans le nom de l'artiste]
export const TRACKS = {
  cinema: ['Cinema Paradiso Ennio Morricone', 'morricone'],
  matrix: ['Clubbed to Death Rob Dougan', 'dougan'],
  synthwave: ['Tech Noir Gunship', 'gunship'],
  nostromo: ['Alien Main Title Jerry Goldsmith', 'goldsmith'],
  thing: ['The Thing Humanity Ennio Morricone', 'morricone'],
  bladerunner: ['Blade Runner Blues Vangelis', 'vangelis'],
  odyssey: ['The Odyssey Ludwig Göransson', 'goransson'],
  space2001: ['Also sprach Zarathustra Richard Strauss 2001', 'strauss'],
  '28days': ['In the House In a Heartbeat John Murphy', 'murphy'],
  heat: ['God Moving Over the Face of the Waters Moby', 'moby'],
  halloween: ['Halloween Theme John Carpenter', 'carpenter'],
  hyperspace: ['Star Wars Main Title John Williams', 'williams'],
  pandora: ['Becoming One of the People James Horner', 'horner'],
  inception: ['Time Hans Zimmer Inception', 'zimmer'],
  fury: ['Brothers in Arms Junkie XL Mad Max', 'junkie'],
  mars: ['Starman David Bowie', 'bowie'],
  gotham: ['Why So Serious Hans Zimmer', 'zimmer'],
  shutter: ['On the Nature of Daylight Max Richter', 'richter'],
  abyss: ['The Abyss Main Title Alan Silvestri', 'silvestri'],
  ghostrider: ['Ghost Rider Christopher Young', 'young'],
  vegas: ['2049 Hans Zimmer Benjamin Wallfisch', 'wallfisch'],
  maze: ['The Maze Runner John Paesano', 'paesano'],
  stark: ['Back in Black AC/DC', 'ac/dc'],
  bond: ['James Bond Theme Monty Norman', 'norman'],
  silenthill: ['Promise Reprise Akira Yamaoka', 'yamaoka'],
  derry: ['Every 27 Years Benjamin Wallfisch', 'wallfisch'],
  killbill: ['Battle Without Honor or Humanity Tomoyasu Hotei', 'hotei'],
  panem: ['The Hanging Tree James Newton Howard', 'howard'],
  titanic: ['My Heart Will Go On Celine Dion', 'dion'],
  twister: ['Respect the Wind Van Halen', 'van halen'],
  apocalypse: ['The End The Doors', 'doors'],
  encounters: ['Close Encounters of the Third Kind John Williams', 'williams'],
  oasis: ['Ready Player One Alan Silvestri', 'silvestri'],
  hogwarts: ["Hedwig's Theme John Williams", 'williams'],
  skynet: ['The Terminator Theme Brad Fiedel', 'fiedel'],
  erebor: ['Misty Mountains Howard Shore', 'shore'],
  godzilla: ['Godzilla Alexandre Desplat', 'desplat'],
  district9: ['District 9 Clinton Shorter', 'shorter'],
  jigsaw: ['Hello Zepp Charlie Clouser', 'clouser'],
  conjuring: ['The Conjuring Joseph Bishara', 'bishara'],
  scarface: ['Push It to the Limit Paul Engemann', 'engemann'],
  dayafter: ['The Day After Tomorrow Harald Kloser', 'kloser'],
  evildead: ['Evil Dead Roque Baños', 'banos'],
  exorcist: ['Tubular Bells Mike Oldfield', 'oldfield'],
  finaldest: ['Final Destination Shirley Walker', 'walker'],
  getout: ['Sikiliza Kwa Wahenga Michael Abels', 'abels'],
  overlord: ['Overlord Jed Kurzel', 'kurzel'],
  transformers: ['Arrival to Earth Steve Jablonsky', 'jablonsky'],
  apes: ['Rise of the Planet of the Apes Patrick Doyle', 'doyle'],
  steel: ['Flight Hans Zimmer Man of Steel', 'zimmer'],
  y2012: ['2012 Harald Kloser', 'kloser'],
  super8: ['Super 8 Michael Giacchino', 'giacchino'],
  fast: ['See You Again Wiz Khalifa', 'khalifa'],
  war1917: ['Sixteen Hundred Men Thomas Newman', 'newman'],
  midway: ['Midway Harald Kloser', 'kloser'],
  fury2014: ['Fury Steven Price', 'price'],
  sniper: ['The Funeral Ennio Morricone', 'morricone'],
  lambs: ['The Silence of the Lambs Main Title Howard Shore', 'shore'],
  prisoners: ['Prisoners Johann Johannsson', 'johannsson'],
  contagion: ['Contagion Cliff Martinez', 'martinez'],
  surveillance: ['The Company You Keep Cliff Martinez', 'martinez'],
  macbeth: ['Macbeth Jed Kurzel', 'kurzel'],
  creed: ['Creed Ludwig Goransson', 'goransson'],
  massacre: ['Texas Chainsaw Massacre Colin Stetson', 'stetson'],
  interstellar: ['Cornfield Chase Hans Zimmer', 'zimmer'],
  topgun: ['Danger Zone Kenny Loggins', 'loggins'],
  goodfellas: ['Rags to Riches Tony Bennett', 'bennett'],
  legend: ['Three Little Birds Bob Marley', 'marley'],
  wwz: ['Isolated System Muse', 'muse'],
  percy: ['Percy Jackson Christophe Beck', 'beck'],
  thebatman: ['Something in the Way Nirvana', 'nirvana'],
  drive: ['Nightcall Kavinsky', 'kavinsky'],
  dayearth: ['The Day the Earth Stood Still Tyler Bates', 'bates'],
  jaws: ['Jaws Main Title John Williams', 'williams'],
  et: ['Flying Theme E.T. John Williams', 'williams'],
}

const VOLUME = 0.55
const MAX_CACHED = 10
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// ── Recherche de l'extrait (JSONP : marche même sans en-têtes CORS) ──
let jsonpN = 0
function jsonp(url, timeout = 8000) {
  return new Promise((resolve, reject) => {
    const cb = `__mbItunes${Date.now()}${jsonpN++}`
    const s = document.createElement('script')
    const done = () => { delete window[cb]; s.remove(); clearTimeout(timer) }
    const timer = setTimeout(() => { done(); reject(new Error('timeout')) }, timeout)
    window[cb] = (data) => { done(); resolve(data) }
    s.onerror = () => { done(); reject(new Error('réseau')) }
    s.src = `${url}&callback=${cb}`
    document.head.appendChild(s)
  })
}

export async function findTrack(theme) {
  const spec = TRACKS[theme]
  if (!spec) return null
  const key = `mb:music:${theme}`
  try {
    const c = JSON.parse(localStorage.getItem(key) || 'null')
    if (c && Date.now() - c.at < 30 * 86400e3) return c.none ? null : c
  } catch { /* cache illisible */ }
  if (!navigator.onLine) return null
  const [term, artist] = spec
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=15&country=FR`
  const data = await jsonp(url)
  const words = norm(term).split(/\s+/).filter((w) => w.length > 3)
  const ok = (data?.results ?? []).filter((r) => r.previewUrl && norm(r.artistName).includes(artist))
  ok.sort((a, b) => score(b) - score(a))
  function score(r) { const n = norm(`${r.trackName} ${r.collectionName}`); return words.filter((w) => n.includes(w)).length }
  const r = ok[0]
  const rec = r
    ? { url: r.previewUrl, title: r.trackName, artist: r.artistName, link: r.trackViewUrl, at: Date.now() }
    : { none: true, at: Date.now() }
  localStorage.setItem(key, JSON.stringify(rec))
  return r ? rec : null
}

// ── Copie locale des extraits (LRU de 10) ──
async function cachedAudio(theme, url) {
  const k = `music-blob:${theme}`
  const hit = await getMeta(k)
  if (hit?.url === url && hit.blob) return hit.blob
  const res = await fetch(url, { mode: 'cors' })
  if (!res.ok) throw new Error('extrait indisponible')
  const blob = await res.blob()
  await setMeta(k, { url, blob })
  const lru = ((await getMeta('music-lru')) || []).filter((t) => t !== theme)
  lru.unshift(theme)
  for (const old of lru.splice(MAX_CACHED)) await setMeta(`music-blob:${old}`, null)
  await setMeta('music-lru', lru)
  return blob
}

// ── Lecture ──
let ctx = null
let current = null // { theme, out, stop }
let wanted = null
let listeners = new Set()
let nowPlaying = null

const emit = () => listeners.forEach((f) => f(nowPlaying))
export const onNowPlaying = (f) => { listeners.add(f); f(nowPlaying); return () => listeners.delete(f) }

function audioCtx() {
  if (ctx) return ctx
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch { /* Safari < 17 */ }
  ctx = new AC()
  const unlock = () => {
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
    // Safari iOS : un son vide joué pendant le geste déverrouille l'audio
    const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource()
    s.buffer = b; s.connect(ctx.destination); s.start(0)
  }
  for (const ev of ['touchend', 'click', 'keydown']) document.addEventListener(ev, unlock, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) ctx.suspend().catch(() => {})
    else if (wanted) ctx.resume().catch(() => {})
  })
  return ctx
}

/** Boucle d'un AudioBuffer avec fondu enchaîné entre chaque tour */
function loop(ac, buffer, out) {
  const D = buffer.duration, X = Math.min(3, D / 5)
  let next = ac.currentTime + 0.05, timer, alive = true
  const srcs = new Set()
  const schedule = () => {
    if (!alive) return
    while (next < ac.currentTime + X + 2) {
      const s = ac.createBufferSource(), g = ac.createGain()
      s.buffer = buffer
      g.gain.setValueAtTime(0, next)
      g.gain.linearRampToValueAtTime(1, next + X)
      g.gain.setValueAtTime(1, next + D - X)
      g.gain.linearRampToValueAtTime(0, next + D)
      s.connect(g).connect(out)
      s.start(next)
      s.onended = () => { srcs.delete(s); g.disconnect() }
      srcs.add(s)
      next += D - X
    }
    timer = setTimeout(schedule, 1000)
  }
  schedule()
  return () => { alive = false; clearTimeout(timer); for (const s of srcs) try { s.stop() } catch { /* déjà arrêtée */ } }
}

function fadeOutCurrent() {
  if (!current) return
  const { out, stop } = current
  current = null
  const t = ctx.currentTime
  out.gain.cancelScheduledValues(t)
  out.gain.setValueAtTime(out.gain.value, t)
  out.gain.linearRampToValueAtTime(0, t + 1.2)
  setTimeout(() => { stop(); out.disconnect() }, 1400)
}

/** Secours sans Web Audio : simple <audio> en boucle (pas de fondu) */
function playElement(theme, track) {
  if (wanted !== theme || current) return
  const a = new Audio(track.url)
  a.loop = true
  a.volume = VOLUME
  const tryPlay = () => a.play().catch(() => {})
  tryPlay()
  const unlock = () => { if (current?.audio === a) tryPlay() }
  document.addEventListener('touchend', unlock, { capture: true, passive: true })
  document.addEventListener('click', unlock, { capture: true, passive: true })
  const onVis = () => (document.hidden ? a.pause() : wanted === theme && tryPlay())
  document.addEventListener('visibilitychange', onVis)
  const out = ctx.createGain()
  current = { theme, out, audio: a, stop: () => {
    a.pause(); a.src = ''
    document.removeEventListener('touchend', unlock, true); document.removeEventListener('click', unlock, true)
    document.removeEventListener('visibilitychange', onVis)
  } }
  nowPlaying = { theme, title: track.title, artist: track.artist, link: track.link }
  emit()
}

/** Joue la musique du thème (ou coupe si theme est null) */
export async function playTheme(theme) {
  wanted = theme
  if (current?.theme === theme) return
  const ac = audioCtx()
  if (!ac) return
  if (theme && ac.state === 'suspended' && !document.hidden) ac.resume().catch(() => {})
  fadeOutCurrent()
  nowPlaying = null
  emit()
  if (!theme) return
  try {
    const track = await findTrack(theme)
    if (!track || wanted !== theme) return
    let blob
    try { blob = await cachedAudio(theme, track.url) } catch { return playElement(theme, track) } // pas de CORS : lecture simple
    const buffer = await new Promise((res, rej) => blob.arrayBuffer().then((ab) => ac.decodeAudioData(ab, res, rej), rej))
    if (wanted !== theme || current) return
    const out = ac.createGain()
    out.gain.setValueAtTime(0, ac.currentTime)
    out.gain.linearRampToValueAtTime(VOLUME, ac.currentTime + 2.5)
    out.connect(ac.destination)
    current = { theme, out, stop: loop(ac, buffer, out) }
    nowPlaying = { theme, title: track.title, artist: track.artist, link: track.link }
    emit()
  } catch {
    /* hors ligne ou extrait introuvable : pas de musique pour ce thème */
  }
}

export const stopMusic = () => playTheme(null)
