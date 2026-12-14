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
    if (c && Date.now() - c.at < (c.none ? 86400e3 : 30 * 86400e3)) return c.none ? null : c
  } catch { /* cache illisible */ }
  if (!navigator.onLine) return null
  const [term, artist] = spec
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=15&country=FR`
  let data
  try {
    const res = await fetch(url) // l'API répond avec Access-Control-Allow-Origin: *
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    data = await res.json()
  } catch (e) {
    try { data = await jsonp(url) } catch { throw new Error(`recherche Apple impossible (${e.message})`) }
  }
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
// Sur iPhone, le son n'est autorisé qu'après un toucher : le contexte audio est créé
// et démarré pendant ce geste, puis la musique voulue est lancée.
let ctx = null
let unlocked = false
let current = null // { theme, out, stop }
let wanted = null
let starting = null
const listeners = new Set()
let state = { status: 'off' } // off | search | waiting | loading | playing | none | error

const emit = (patch) => { state = patch; listeners.forEach((f) => f(state)) }
export const onMusicState = (f) => { listeners.add(f); f(state); return () => listeners.delete(f) }
export const onNowPlaying = (f) => onMusicState((s) => f(s.status === 'playing' ? s.track : null))

let armed = false
function armUnlock() {
  if (armed) return
  armed = true
  const unlock = () => {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback' } catch { /* Safari < 17 */ }
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    if (!ctx) ctx = new AC()
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
    try { // son vide joué pendant le geste : déverrouille l'audio sur iOS
      const b = ctx.createBuffer(1, 1, 22050), src = ctx.createBufferSource()
      src.buffer = b; src.connect(ctx.destination); src.start(0)
    } catch { /* rien */ }
    if (current?.audio) current.audio.play().catch(() => {})
    unlocked = true
    if (wanted && !current) start(wanted)
  }
  for (const ev of ['touchend', 'pointerup', 'click', 'keydown']) document.addEventListener(ev, unlock, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) { ctx.suspend().catch(() => {}); current?.audio?.pause() }
    else if (wanted) { ctx.resume().catch(() => {}); current?.audio?.play().catch(() => {}) }
  })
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
  const c = current
  current = null
  if (c.audio) { c.stop(); return }
  const t = ctx.currentTime
  c.out.gain.cancelScheduledValues(t)
  c.out.gain.setValueAtTime(c.out.gain.value, t)
  c.out.gain.linearRampToValueAtTime(0, t + 1.2)
  setTimeout(() => { c.stop(); c.out.disconnect() }, 1400)
}

/** Secours : simple <audio> en boucle (pas de fondu) */
function playElement(theme, track) {
  const a = new Audio(track.url)
  a.loop = true
  a.playsInline = true
  current = { theme, audio: a, stop: () => { a.pause(); a.removeAttribute('src'); a.load() } }
  a.play().then(() => emit({ status: 'playing', track: { ...track, theme }, mode: 'simple' }))
    .catch((e) => emit({ status: 'waiting', track, detail: `lecture bloquée (${e.name})` }))
  a.addEventListener('playing', () => emit({ status: 'playing', track: { ...track, theme }, mode: 'simple' }))
}

async function start(theme) {
  if (starting === theme) return
  starting = theme
  try {
    emit({ status: 'search' })
    const track = await findTrack(theme)
    if (wanted !== theme) return
    if (!track) return emit({ status: 'none' })
    if (!unlocked) return emit({ status: 'waiting', track })
    emit({ status: 'loading', track })
    let buffer = null
    try {
      const blob = await cachedAudio(theme, track.url)
      buffer = await new Promise((res, rej) => blob.arrayBuffer().then((ab) => ctx.decodeAudioData(ab, res, rej), rej))
    } catch { /* pas de copie possible (CORS) ou format non décodable : lecture simple */ }
    if (wanted !== theme || current) return
    if (!buffer) return playElement(theme, track)
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
    const out = ctx.createGain()
    out.gain.setValueAtTime(0, ctx.currentTime)
    out.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + 2.5)
    out.connect(ctx.destination)
    current = { theme, out, stop: loop(ctx, buffer, out) }
    emit({ status: 'playing', track: { ...track, theme }, mode: 'webaudio', ctx: ctx.state })
  } catch (e) {
    if (wanted === theme) emit({ status: 'error', detail: e.message })
  } finally {
    if (starting === theme) starting = null
  }
}

/** Joue la musique du thème (ou coupe si theme est null) */
export function playTheme(theme) {
  armUnlock()
  if (wanted === theme && (current?.theme === theme || starting === theme)) return
  wanted = theme
  fadeOutCurrent()
  if (!theme) return emit({ status: 'off' })
  start(theme)
}

export const stopMusic = () => playTheme(null)
