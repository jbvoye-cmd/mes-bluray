import { getMeta, setMeta } from './db'

// Musique des thèmes : extrait officiel de 30 s (catalogue Deezer, sans compte), en boucle
// avec fondu enchaîné. Les morceaux ont été vérifiés un par un (identifiants Deezer).
// Les extraits écoutés sont gardés en local (10 au maximum, ~500 Ko chacun) pour le hors-ligne.

// thème → identifiant du morceau sur Deezer
export const TRACKS = {
  cinema: 135875764, // Cinema Paradiso Ennio Morricone
  matrix: 37211521, // Clubbed to Death Rob Dougan
  synthwave: 100992204, // Tech Noir Gunship
  nostromo: 119874564, // Alien Main Title Jerry Goldsmith
  thing: 579929252, // The Thing Humanity Ennio Morricone
  bladerunner: 691099, // Blade Runner Blues Vangelis
  odyssey: 4152514422, // The Odyssey Ludwig Göransson
  space2001: 66644254, // Also sprach Zarathustra Richard Strauss 2001
  "28days": 72691490, // In the House In a Heartbeat John Murphy
  heat: 1895195837, // God Moving Over the Face of the Waters Moby
  halloween: 555263792, // Halloween Theme John Carpenter
  hyperspace: 119874636, // Star Wars Main Title John Williams
  pandora: 4828156, // Becoming One of the People James Horner
  inception: 6524423, // Time Hans Zimmer Inception
  fury: 647296272, // Brothers in Arms Junkie XL Mad Max
  mars: 2173385477, // Starman David Bowie
  gotham: 904628, // Why So Serious Hans Zimmer
  shutter: 497150662, // On the Nature of Daylight Max Richter
  abyss: 944804432, // The Abyss Main Title Alan Silvestri
  ghostrider: 2637743052, // Ghost Rider Christopher Young
  vegas: 413733002, // 2049 Hans Zimmer Benjamin Wallfisch
  maze: 83740062, // The Maze Runner John Paesano
  stark: 92720046, // Back in Black AC/DC
  bond: 2593024102, // James Bond Theme Monty Norman
  silenthill: 621145452, // Promise Reprise Akira Yamaoka
  derry: 647378442, // Every 27 Years Benjamin Wallfisch
  killbill: 3093563, // Battle Without Honor or Humanity Tomoyasu Hotei
  panem: 90379179, // The Hanging Tree James Newton Howard
  titanic: 2850969152, // My Heart Will Go On Celine Dion
  twister: 3488595531, // Respect the Wind Van Halen
  apocalypse: 3614134, // The End The Doors
  encounters: 13143607, // Close Encounters of the Third Kind John Williams
  oasis: 647269582, // Ready Player One Alan Silvestri
  hogwarts: 2771985381, // Hedwig's Theme John Williams
  skynet: 142745594, // The Terminator Theme Brad Fiedel
  erebor: 647248372, // Misty Mountains Howard Shore
  godzilla: 647795932, // Godzilla Alexandre Desplat
  district9: 134798986, // District 9 Clinton Shorter
  jigsaw: 426966262, // Hello Zepp Charlie Clouser
  conjuring: 647289212, // The Conjuring Joseph Bishara
  scarface: 1851865187, // Push It to the Limit Paul Engemann
  dayafter: 118994932, // The Day After Tomorrow Harald Kloser
  exorcist: 99930580, // Tubular Bells Mike Oldfield
  getout: 854084372, // Sikiliza Kwa Wahenga Michael Abels
  overlord: 569772892, // Overlord Jed Kurzel
  transformers: 3583337, // Arrival to Earth Steve Jablonsky
  apes: 118583866, // Rise of the Planet of the Apes Patrick Doyle
  steel: 647235962, // Flight Hans Zimmer Man of Steel
  super8: 119873622, // Super 8 Michael Giacchino
  fast: 95813354, // See You Again Wiz Khalifa
  war1917: 823113682, // Sixteen Hundred Men Thomas Newman
  midway: 1397346542, // Midway Harald Kloser
  fury2014: 117728432, // Fury Steven Price
  lambs: 2523696, // The Silence of the Lambs Main Title Howard Shore
  prisoners: 647938462, // Prisoners Johann Johannsson
  contagion: 647574192, // Contagion Cliff Martinez
  surveillance: 887452332, // The Company You Keep Cliff Martinez
  macbeth: 107769108, // Macbeth Jed Kurzel
  creed: 647292552, // Creed Ludwig Goransson
  massacre: 1639712712, // Texas Chainsaw Massacre Colin Stetson
  interstellar: 1137370842, // Cornfield Chase Hans Zimmer
  topgun: 91018591, // Danger Zone Kenny Loggins
  goodfellas: 70594966, // Rags to Riches Tony Bennett
  legend: 530300641, // Three Little Birds Bob Marley
  wwz: 60946218, // Isolated System Muse
  percy: 2585564522, // Percy Jackson Christophe Beck
  thebatman: 13693508, // Something in the Way Nirvana
  drive: 62496771, // Nightcall Kavinsky
  dayearth: 123814368, // The Day the Earth Stood Still Tyler Bates
  jaws: 121590094, // Jaws Main Title John Williams
  et: 8146535, // Flying Theme E.T. John Williams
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

/** Infos fraîches du morceau (le lien de l'extrait expire au bout de ~15 min) */
export async function findTrack(theme) {
  const id = TRACKS[theme]
  if (!id) return null
  const hit = await getMeta(`music-blob:${theme}`)
  if (hit?.id === id && hit.blob) return { ...hit.info, id, blob: hit.blob } // déjà en local : pas besoin du réseau
  if (!navigator.onLine) return null
  let d
  try { d = await jsonp(`https://api.deezer.com/track/${id}?output=jsonp`) } catch (e) { throw new Error(`Deezer injoignable (${e.message})`) }
  if (!d?.preview) throw new Error(d?.error?.message || 'extrait indisponible')
  return { id, url: d.preview, title: d.title_short || d.title, artist: d.artist?.name, link: d.link }
}

// ── Copie locale des extraits (LRU de 10) ──
async function cachedAudio(theme, track) {
  if (track.blob) return track.blob
  const res = await fetch(track.url, { mode: 'cors' })
  if (!res.ok) throw new Error('extrait indisponible')
  const blob = await res.blob()
  const info = { title: track.title, artist: track.artist, link: track.link }
  await setMeta(`music-blob:${theme}`, { id: track.id, blob, info })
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
function playElement(theme, track, why) {
  const a = new Audio(track.url || URL.createObjectURL(track.blob))
  a.loop = true
  a.playsInline = true
  current = { theme, audio: a, stop: () => { a.pause(); a.removeAttribute('src'); a.load() } }
  a.play().then(() => emit({ status: 'playing', track: { ...track, theme }, mode: 'simple', detail: why }))
    .catch((e) => emit({ status: 'waiting', track, detail: `lecture bloquée (${e.name})` }))
  a.addEventListener('playing', () => emit({ status: 'playing', track: { ...track, theme }, mode: 'simple', detail: why }))
  a.addEventListener('error', () => emit({ status: 'error', track, detail: `extrait illisible (code ${a.error?.code})` }))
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
      const blob = await cachedAudio(theme, track)
      buffer = await new Promise((res, rej) => blob.arrayBuffer().then((ab) => ctx.decodeAudioData(ab, res, rej), rej))
    } catch { /* pas de copie possible (CORS) ou format non décodable : lecture simple */ }
    if (wanted !== theme || current) return
    if (!buffer) return playElement(theme, track)
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
    const out = ctx.createGain()
    out.gain.setValueAtTime(0, ctx.currentTime)
    out.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + 2.5)
    out.connect(ctx.destination)
    const an = ctx.createAnalyser()
    out.connect(an)
    current = { theme, out, stop: loop(ctx, buffer, out) }
    emit({ status: 'playing', track: { ...track, theme }, mode: 'webaudio', ctx: ctx.state })
    // Contrôle : si rien ne sort au bout de 4 s, on passe en lecture simple
    const mine = current
    setTimeout(() => {
      if (current !== mine) return
      const d = new Float32Array(an.fftSize)
      an.getFloatTimeDomainData(d)
      let peak = 0
      for (const v of d) peak = Math.max(peak, Math.abs(v))
      if (peak < 1e-4) {
        fadeOutCurrent()
        playElement(theme, track, `Web Audio muet (${ctx.state})`)
      }
    }, 4000)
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

/** Texte d'état lisible (affiché dans l'appli pour comprendre un souci de son) */
export function describeMusic(st = {}) {
  const t = st.track
  switch (st.status) {
    case 'search': return 'Recherche de l\'extrait…'
    case 'loading': return `Chargement de « ${t?.title} »…`
    case 'waiting': return `« ${t?.title} » prêt : touchez l'écran${st.detail ? ` (${st.detail})` : ''}`
    case 'playing': return `En lecture (${st.mode === 'simple' ? 'mode simple' : `Web Audio, ${ctx?.state}`})${st.detail ? ` · ${st.detail}` : ''}`
    case 'none': return 'Pas d\'extrait trouvé pour ce thème'
    case 'error': return `Problème : ${st.detail}`
    default: return 'Musique coupée'
  }
}
