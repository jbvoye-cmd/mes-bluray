import { getMeta, setMeta } from './db'

// Musique des thèmes : extrait officiel de 30 s (catalogue Deezer, sans compte), en boucle
// avec fondu enchaîné. Les morceaux ont été vérifiés un par un (identifiants Deezer).
// Les extraits écoutés sont gardés en local (10 au maximum, ~500 Ko chacun) pour le hors-ligne.

// thème → morceaux Deezer (le 1er, puis des versions de secours) + recherche de dernier recours
export const TRACKS = {
  kong: { ids: [2295972, 2295968, 2295973], q: 'King Kong Central Park James Newton Howard' },
  queen: { ids: [4091936671, 4091936771, 4091937401], q: 'Bohemian Rhapsody Queen' },
  sunshine: { ids: [74263678, 944805362, 71693447, 2044048387], q: 'Adagio in D Minor John Murphy Sunshine' },
  cinema: { ids: [135875764], q: 'Morricone: Nuovo Cinema Paradiso Ennio Morricone' },
  matrix: { ids: [37211521, 37211611], q: 'Clubbed to Death Rob Dougan' },
  synthwave: { ids: [100992204, 100992220, 3445331681], q: 'Tech Noir Gunship' },
  nostromo: { ids: [119874564], q: 'Alien Main Title Jerry Goldsmith' },
  thing: { ids: [579929252, 579929322], q: 'The Thing Humanity Ennio Morricone' },
  bladerunner: { ids: [691099, 691115], q: 'Blade Runner Blues Vangelis' },
  odyssey: { ids: [4152514422], q: 'The Odyssey Ludwig Göransson' },
  space2001: { ids: [66644254, 4166263872, 78296431], q: 'Also sprach Zarathustra Strauss' },
  '28days': { ids: [72691490], q: 'In the House - In a Heartbeat John Murphy' },
  heat: { ids: [1895195837, 1379126392, 1372128892], q: 'God Moving Over the Face of the Waters Moby' },
  halloween: { ids: [555263792, 755157732, 755158012], q: 'Halloween Theme John Carpenter' },
  hyperspace: { ids: [119874636], q: 'Star Wars Main Title John Williams' },
  pandora: { ids: [4828156, 5794104], q: 'Avatar Becoming one of the People James Horner' },
  inception: { ids: [6524423], q: 'Time Hans Zimmer Inception' },
  fury: { ids: [647296272, 647841602], q: 'Brothers In Arms Junkie XL' },
  mars: { ids: [2173385477, 107471926, 481113662], q: 'Starman David Bowie' },
  gotham: { ids: [904628, 4091744, 4091768], q: 'Why so Serious? Hans Zimmer' },
  shutter: { ids: [497150662, 3069014731, 493883952], q: 'Richter: On the Nature of Daylight Max Richter' },
  abyss: { ids: [944804552, 944804522, 944804512], q: 'The Abyss Finale Alan Silvestri' },
  ghostrider: { ids: [2637743052], q: 'Ghost Rider Christopher Young' },
  vegas: { ids: [413733002], q: '2049 Hans Zimmer Blade Runner' },
  maze: { ids: [83740062], q: 'The Maze Runner John Paesano' },
  stark: { ids: [92720046, 92720188, 92722924], q: 'Back In Black AC/DC' },
  bond: { ids: [2593024102], q: 'James Bond Theme Monty Norman' },
  silenthill: { ids: [621145452], q: 'Silent Hill Promise Akira Yamaoka' },
  derry: { ids: [647378442, 647378082], q: 'Every 27 Years Benjamin Wallfisch' },
  killbill: { ids: [3093563, 127105945, 128100529], q: 'Battle Without Honor Or Humanity Hotei' },
  panem: { ids: [90379179, 92877608, 91543116], q: 'The Hanging Tree James Newton Howard' },
  titanic: { ids: [2850969152, 14552280, 17000055], q: 'My Heart Will Go On Céline Dion' },
  twister: { ids: [3488595531], q: 'Respect the Wind Van Halen' },
  apocalypse: { ids: [3614134, 145423980, 3613551], q: 'The End The Doors' },
  encounters: { ids: [13143607, 13183926, 8146547], q: 'Close Encounters of the Third Kind John Williams' },
  oasis: { ids: [647269582], q: 'Ready Player One (Main Title) Alan Silvestri' },
  hogwarts: { ids: [2771985381, 661779, 1701003367], q: 'Hedwig\'s Theme John Williams' },
  skynet: { ids: [142745594], q: 'Terminator 2 Main Title Brad Fiedel' },
  erebor: { ids: [647248372, 647856972], q: 'Misty Mountains Richard Armitage' },
  godzilla: { ids: [647795932], q: 'Godzilla Alexandre Desplat' },
  district9: { ids: [134798986], q: 'District 9 Clinton Shorter' },
  jigsaw: { ids: [426966262], q: 'Hello Zepp + Overture Charlie Clouser' },
  conjuring: { ids: [647289212], q: 'the Conjuring joseph bishara' },
  scarface: { ids: [1851865187, 1851865287, 2499468441], q: 'Scarface (Push It To The Limit) Paul Engemann' },
  dayafter: { ids: [118994932], q: 'The Day After Tomorrow Harald Kloser' },
  exorcist: { ids: [99930580, 2290917465, 4108830], q: 'Mike Oldfield\'s Single Mike Oldfield' },
  getout: { ids: [854084372], q: 'Get Out Sikiliza Kwa Wahenga Michael Abels' },
  overlord: { ids: [569772892], q: 'Overlord Jed Kurzel' },
  transformers: { ids: [3583337], q: 'Transformers Arrival to Earth Steve Jablonsky' },
  apes: { ids: [118583866], q: 'Rise of the Planet of the Apes Patrick Doyle' },
  steel: { ids: [647235962, 647343082, 413733022], q: 'Man of Steel Flight Hans Zimmer' },
  super8: { ids: [119873622, 119873730, 2865898942], q: 'Super 8 Michael Giacchino' },
  fast: { ids: [95813354, 96461836, 1342268642], q: 'See You Again (feat. Charlie Puth) Wiz Khalifa' },
  war1917: { ids: [823113682], q: 'Sixteen Hundred Men (From "1917" Soundtrack) Thomas Newman' },
  midway: { ids: [1397346542], q: 'This Is For The Pearl Thomas Wander' },
  fury2014: { ids: [117728432], q: 'Norman Steven Price' },
  lambs: { ids: [2523696, 123345548], q: 'Silence of the Lambs Howard Shore' },
  prisoners: { ids: [647938462], q: 'Prisoners Jóhann Jóhannsson' },
  contagion: { ids: [647574192, 1282448362], q: 'Contagion Cliff Martinez' },
  surveillance: { ids: [887452332], q: 'Who\'s Your Best Reporter Cliff Martinez' },
  macbeth: { ids: [107769108], q: 'Macbeth Jed Kurzel' },
  creed: { ids: [647292552], q: 'If I Fight, You Fight Ludwig Göransson' },
  massacre: { ids: [1639712712], q: 'Welcome to Harlow Colin Stetson' },
  interstellar: { ids: [1137370842], q: 'Cornfield Chase Hans Zimmer' },
  topgun: { ids: [91018591, 7675051, 4208400], q: 'Danger Zone Kenny Loggins' },
  goodfellas: { ids: [70594966], q: 'Rags to Riches (with Percy Faith & His Orchestra) Tony Bennett' },
  legend: { ids: [530300641, 1768222527, 538655212], q: 'Three Little Birds Bob Marley & The Wailers' },
  wotw: { ids: [4181102, 4181116, 4181107], q: 'War of the Worlds Prologue John Williams' },
  wolverine: { ids: [68963900, 68963902, 68963894], q: 'The Wolverine Marco Beltrami' },
  gladiator: { ids: [3055975, 949343342, 3086351961], q: 'Now We Are Free Gladiator Lisa Gerrard' },
  firstman: { ids: [882820012, 882819972, 882820042], q: 'First Man The Landing Justin Hurwitz' },
  nosferatu: { ids: [3012398021, 3012398361, 3012398421], q: 'Nosferatu Robin Carolan' },
  t2: { ids: [142745594, 142745620, 142745600], q: 'Terminator 2 Main Title Brad Fiedel' },
  twisters: { ids: [2873694852, 2786135332, 2893254471], q: "Ain't No Love In Oklahoma Luke Combs Twisters" },
  wwz: { ids: [60946218, 60946217], q: 'The 2nd Law: Isolated System Muse' },
  percy: { ids: [2585564522], q: 'Percy Jackson Lightning Thief Bear McCreary' },
  thebatman: { ids: [13693508, 13693495, 1105741], q: 'Something In The Way Nirvana' },
  drive: { ids: [62496771, 2992806421, 62496775], q: 'Nightcall Kavinsky' },
  dayearth: { ids: [123814368], q: 'The Day the Earth Stood Still Tyler Bates' },
  jaws: { ids: [121590094, 493886882, 93631710], q: 'Jaws Main Title John Williams' },
  et: { ids: [8146535, 13143577, 110953366], q: 'E.T. Flying Theme John Williams' },
  evildead: { ids: [2222441107], q: 'Incantation Stephen McKeon' },
  finaldest: { ids: [120736560, 119875766, 123340748], q: 'Final Destination 5 Main Title Brian Tyler' },
  sniper: { ids: [96067108, 72993013], q: 'American Sniper The Funeral' },
  y2012: { ids: [1621104982, 1621105162, 1621104962], q: 'Rising Tide Harald Kloser Moonfall' }, // BO de 2012 absente de Deezer : mêmes compositeurs (Kloser & Wander, Emmerich)
  phoenix: { ids: [115198540], q: 'X Files Main Theme' },
  streaming: { ids: [130871168, 130447114], q: 'Stranger Things Kyle Dixon Michael Stein' },
  rec: { ids: [5416678], q: 'Lux Aeterna Clint Mansell' },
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
const EXTRA = new Map() // clé « film:… » → { ids, q }

export async function findTrack(theme) {
  const t = TRACKS[theme] ?? EXTRA.get(theme)
  if (!t) return null
  const hit = await getMeta(`music-blob:${theme}`)
  if (hit?.blob && (t.ids.includes(hit.id) || hit.q === t.q)) return { ...hit.info, id: hit.id, blob: hit.blob } // déjà en local : pas besoin du réseau
  if (!navigator.onLine) return null
  let lastErr = null
  for (const id of t.ids) {
    try {
      const d = await jsonp(`https://api.deezer.com/track/${id}?output=jsonp`)
      if (d?.preview && d.readable !== false) return pack(d, t.q)
      lastErr = new Error(d?.error?.message || 'extrait indisponible')
    } catch (e) { lastErr = new Error(`Deezer injoignable (${e.message})`) }
  }
  // dernier recours : recherche du titre sur Deezer
  try {
    const r = await jsonp(`https://api.deezer.com/search?q=${encodeURIComponent(t.q)}&limit=10&output=jsonp`)
    const d = (r?.data || []).find((x) => x.preview && x.readable !== false)
    if (d) return pack(d, t.q)
  } catch (e) { lastErr = lastErr || new Error(`Deezer injoignable (${e.message})`) }
  throw lastErr || new Error('extrait indisponible')
}
const pack = (d, q) => ({ id: d.id, q, url: d.preview, title: d.title_short || d.title, artist: d.artist?.name, link: d.link })

// ── Copie locale des extraits (LRU de 10) ──
async function cachedAudio(theme, track) {
  if (track.blob) return track.blob
  const res = await fetch(track.url, { mode: 'cors' })
  if (!res.ok) throw new Error('extrait indisponible')
  const blob = await res.blob()
  const info = { title: track.title, artist: track.artist, link: track.link }
  await setMeta(`music-blob:${theme}`, { id: track.id, q: track.q, blob, info })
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

function unlock() {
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

let armed = false
function armUnlock() {
  if (armed) return
  armed = true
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

/** Joue la BO d'un film (bouton « play » d'une fiche) — à appeler pendant le toucher */
export function playFilm(key, spec) {
  if (spec && !TRACKS[key]) EXTRA.set(key, spec)
  armUnlock()
  unlock()
  playTheme(key)
}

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
