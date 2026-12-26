import { Suspense, lazy, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Film, Heart, Plus, SearchX, Dices, BarChart3, ShieldAlert, X } from 'lucide-react'
import Header from './components/Header'
import Toolbar from './components/Toolbar'
import Shelf from './components/Shelf'
import SagasView, { useSagas } from './components/SagasView'
import { importFromUrl } from './lib/image'
import { GENRES, genreLabel } from './lib/formats'
import PosterCard from './components/PosterCard'
import ItemModal from './components/ItemModal'
import SettingsMenu from './components/SettingsMenu'
import ConfirmDialog from './components/ConfirmDialog'
import Toast from './components/Toast'
import InstallHint from './components/InstallHint'
import ThemePicker from './components/ThemePicker'
import { applyTheme, loadThemePrefs, themeById, randomTheme, randomThemeOn, ownedThemeIds, setOwnedThemes, BASE_THEMES, forcedTheme } from './lib/themes'
import { playTheme, stopMusic, onMusicState } from './lib/themeMusic'
import { useLibrary } from './lib/useLibrary'
import { buildBackup, downloadJSON, parseBackup } from './lib/backup'
import { todayISO } from './lib/date'
import { useCloud } from './lib/useCloud'
import { autoDetails } from './lib/filmInfo'

const StatsPanel = lazy(() => import('./components/StatsPanel'))
const TonightPicker = lazy(() => import('./components/TonightPicker'))
const CloudPanel = lazy(() => import('./components/CloudPanel'))
const FilmSheet = lazy(() => import('./components/FilmSheet'))
const DAY = 864e5

// Décors animés chargés à part : l'app s'affiche sans attendre le code des 67 thèmes
const ThemeBackdrop = lazy(() => import('./components/ThemeBackdrop'))

const norm = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
const collator = new Intl.Collator('fr', { sensitivity: 'base', numeric: true })

function usePref(key, initial) {
  const [v, setV] = useState(() => localStorage.getItem(`mb:${key}`) ?? initial)
  useEffect(() => localStorage.setItem(`mb:${key}`, v), [key, v])
  return [v, setV]
}

const plural = (n, one, many) => (n > 1 ? many : one)

export default function App() {
  const lib = useLibrary()
  const [tab, setTab] = usePref('tab', 'collection')
  const [sort, setSort] = usePref('sort', 'recent')
  const [filter, setFilter] = useState('all')
  const [genre, setGenre] = useState('all')
  const [query, setQuery] = useState('')
  const q = useDeferredValue(query)
  const [modal, setModal] = useState(null)
  const [sheet, setSheet] = useState(null) // id du film affiché en fiche détaillée
  const [toast, setToast] = useState(null)
  const [pendingImport, setPendingImport] = useState(null)
  const [busy, setBusy] = useState(false)
  const toastTimer = useRef()
  const [theme, setTheme] = useState(() => loadThemePrefs().theme)
  const [animations, setAnimations] = useState(() => loadThemePrefs().animations)
  const [themesOpen, setThemesOpen] = useState(false)
  const [randomOn, setRandomOn] = useState(randomThemeOn)
  const [musicOn, setMusicOn] = useState(() => localStorage.getItem('mb:music') !== 'off')
  const [musicState, setMusicState] = useState({ status: 'off' })
  const nowPlaying = musicState.status === 'playing' ? musicState.track : null
  const [peek, setPeek] = useState(false)
  const cloud = useCloud(lib)
  const [panel, setPanel] = useState(null) // 'stats' | 'tonight' | 'cloud'
  const [filling, setFilling] = useState(null)
  const [lastBackup, setLastBackup] = useState(() => Number(localStorage.getItem('mb:lastBackup')) || null)
  const [snooze, setSnooze] = useState(() => Number(localStorage.getItem('mb:backupSnooze')) || 0)

  useEffect(() => {
    applyTheme(theme, animations)
    localStorage.setItem('mb:theme', theme)
    localStorage.setItem('mb:anim', animations ? 'on' : 'off')
  }, [theme, animations])

  useEffect(() => localStorage.setItem('mb:themeRandom', randomOn ? 'on' : 'off'), [randomOn])

  // Musique du film (extrait Apple de 30 s en boucle), démarre au premier toucher
  useEffect(() => onMusicState(setMusicState), [])
  useEffect(() => {
    localStorage.setItem('mb:music', musicOn ? 'on' : 'off')
    if (musicOn) playTheme(theme)
    else stopMusic()
  }, [theme, musicOn])

  // iOS garde souvent l'app en mémoire : si on y revient après 10 min, c'est un « nouveau lancement »
  useEffect(() => {
    if (!randomOn) return
    let hiddenAt = 0
    const onVis = () => {
      if (document.hidden) hiddenAt = Date.now()
      else if (hiddenAt && Date.now() - hiddenAt > 10 * 60 * 1000) setTheme((cur) => randomTheme(cur))
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [randomOn])

  const notify = useCallback((message, tone = 'ok') => {
    clearTimeout(toastTimer.current)
    setToast({ message, tone, key: Date.now() })
    toastTimer.current = setTimeout(() => setToast(null), 2800)
  }, [])

  // Thèmes débloqués par la collection : chaque nouveau Blu-ray offre son thème
  const ownedKey = useMemo(() => [...ownedThemeIds(lib.items)].sort().join(','), [lib.items])
  const [owned, setOwned] = useState(null)
  useEffect(() => {
    if (!lib.ready || forcedTheme()) return
    const ids = ownedKey.split(',')
    let before = null
    try { before = JSON.parse(localStorage.getItem('mb:owned') || 'null') } catch { /* rien */ }
    setOwnedThemes(ids)
    setOwned(ids)
    // pas de fête au tout premier chargement (collection encore vide puis importée d'un coup)
    const fresh = before && before.length > BASE_THEMES.length ? ids.filter((id) => !before.includes(id)) : []
    if (fresh.length) {
      setTheme(fresh[fresh.length - 1])
      notify(fresh.length === 1 ? `Nouveau thème débloqué : ${themeById(fresh[0]).name}` : fresh.length <= 3 ? `Nouveaux thèmes débloqués : ${fresh.map((id) => themeById(id).name).join(', ')}` : `${fresh.length} nouveaux thèmes débloqués`)
    } else setTheme((cur) => (ids.includes(cur) ? cur : randomTheme(cur)))
  }, [lib.ready, ownedKey, notify])

  useEffect(() => {
    const r = lib.remoteAdded
    if (!r) return
    const n = r.titles.length
    notify(n === 1 ? `« ${r.titles[0]} » ajouté à votre bibliothèque` : n <= 4 ? `${n} films ajoutés : ${r.titles.join(', ')}` : `${n} films ajoutés à votre collection`)
  }, [lib.remoteAdded, notify])

  const sagas = useSagas(lib.items)
  const [wishFilm, setWishFilm] = useState(null)

  const counts = useMemo(() => {
    const c = { collection: 0, wishlist: 0, sagas: sagas.length }
    for (const i of lib.items) c[i.list] = (c[i.list] ?? 0) + 1
    return c
  }, [lib.items, sagas])

  const cmp = useMemo(() => {
    const byDate = (a, b) => a.addedAt.localeCompare(b.addedAt) || a.createdAt - b.createdAt
    const gIndex = (g) => { const k = GENRES.findIndex((x) => x.id === g); return k < 0 ? 99 : k }
    return {
      recent: (a, b) => byDate(b, a),
      oldest: byDate,
      alpha: (a, b) => collator.compare(a.title, b.title),
      year: (a, b) => (b.year ?? -1) - (a.year ?? -1) || collator.compare(a.title, b.title),
      genre: (a, b) => gIndex(a.genre) - gIndex(b.genre) || collator.compare(a.title, b.title),
    }[sort] ?? ((a, b) => byDate(b, a))
  }, [sort])

  const tabItems = useMemo(() => lib.items.filter((i) => i.list === tab).sort(cmp), [lib.items, tab, cmp])

  const genreCounts = useMemo(() => {
    const c = {}
    for (const i of tabItems) c[i.genre || 'none'] = (c[i.genre || 'none'] ?? 0) + 1
    return c
  }, [tabItems])

  const visible = useMemo(() => {
    const nq = norm(q)
    return tabItems.filter(
      (i) => (filter === 'all' || i.format === filter) && (genre === 'all' || (i.genre || 'none') === genre) && (!nq || norm(i.title).includes(nq)),
    )
  }, [tabItems, filter, genre, q])

  const groups = useMemo(() => {
    if (sort !== 'genre') return null
    const out = []
    for (const it of visible) {
      const g = it.genre || 'none'
      if (out.at(-1)?.id !== g) out.push({ id: g, label: genreLabel(it.genre), items: [] })
      out.at(-1).items.push(it)
    }
    return out
  }, [visible, sort])


  const switchTab = (t) => {
    setTab(t)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openItem = useCallback((id) => setSheet(id), [])
  const closeSheet = useCallback(() => setSheet(null), [])
  const closeModal = useCallback(() => setModal(null), [])

  const acquire = useCallback(async (id) => {
    const it = await lib.acquire(id)
    setModal(null)
    setSheet(null)
    if (it) notify(`« ${it.title} » rejoint votre collection`)
  }, [lib, notify])

  async function handleSave(data, image) {
    try {
      const saved = await lib.save(data, image)
      const created = modal?.mode === 'create'
      setModal(null)
      if (created) {
        if (saved.list !== tab && tab !== 'sagas') setTab(saved.list)
        notify(`« ${saved.title} » ajouté à ${saved.list === 'wishlist' ? 'votre wishlist' : 'votre collection'}`)
      } else notify('Modifications enregistrées')
    } catch (e) {
      notify(e?.name === 'QuotaExceededError' ? "Stockage de l'iPad plein" : "Échec de l'enregistrement", 'error')
      throw e
    }
  }

  async function addFilmToWish() {
    const { film, saga } = wishFilm
    setWishFilm(null)
    // Genre le plus fréquent parmi les films possédés de la saga
    const freq = {}
    for (const f of saga.films) if (f.item?.genre) freq[f.item.genre] = (freq[f.item.genre] || 0) + 1
    const genre = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''
    let img
    try { if (film.p) img = await importFromUrl(film.p) } catch { /* sans affiche */ }
    try {
      await lib.save({ title: film.t, year: film.y, format: 'bluray', genre, list: 'wishlist', addedAt: todayISO(), note: '', imageUrl: img?.url ?? null }, img?.blob ?? undefined)
      notify(`« ${film.t} » ajouté à votre wishlist`)
    } catch {
      notify("Échec de l'enregistrement", 'error')
    }
  }

  async function handleDelete(id) {
    const it = lib.items.find((i) => i.id === id)
    await lib.remove(id)
    setModal(null)
    notify(`« ${it?.title} » supprimé`)
  }

  async function handleExport() {
    setBusy(true)
    try {
      const data = await buildBackup(lib.items)
      const r = await downloadJSON(data, `mes-bluray-sauvegarde-${todayISO()}.json`)
      if (r !== 'cancelled') {
        notify(`Sauvegarde exportée · ${lib.items.length} titres`)
        const now = Date.now()
        localStorage.setItem('mb:lastBackup', String(now))
        setLastBackup(now)
      }
    } catch {
      notify("L'export a échoué", 'error')
    } finally {
      setBusy(false)
    }
  }

  async function handleSync() {
    setBusy(true)
    notify('Synchronisation…')
    try {
      // Met aussi à jour l'app elle-même si une nouvelle version est publiée (rechargement automatique)
      navigator.serviceWorker?.getRegistration?.().then((r) => r?.update()).catch(() => {})
      const r = await lib.sync()
      if (r.busy) notify('Synchronisation déjà en cours…')
      else if (r.offline) notify('Pas de connexion internet', 'error')
      else if (r.failed) notify('Synchronisation impossible pour le moment', 'error')
      else if (r.added.length) notify(`${r.added.length} ${plural(r.added.length, 'film ajouté', 'films ajoutés')}${r.pending ? ` · ${r.pending} affiche(s) en attente` : ''}`)
      else if (r.updated) notify(`${r.updated} ${plural(r.updated, 'fiche mise à jour', 'fiches mises à jour')}`)
      else if (r.posters) notify(`${r.posters} ${plural(r.posters, 'affiche récupérée', 'affiches récupérées')}`)
      else if (r.pending) notify(`${r.pending} affiche(s) encore indisponible(s), nouvel essai plus tard`, 'error')
      else notify('Tout est à jour')
    } finally {
      setBusy(false)
    }
  }

  // Complète réalisateur / durée / acteurs de toutes les fiches qui n'en ont pas
  async function fillAll() {
    const todo = lib.items.filter((i) => i.list === 'collection' && !i.director)
    let ok = 0
    for (let k = 0; k < todo.length; k++) {
      const it = todo[k]
      setFilling(`Fiche ${k + 1}/${todo.length} · ${it.title}`)
      try {
        const d = await autoDetails(it.title, it.year)
        if (d && (d.director || d.runtime || d.cast)) {
          await lib.save({ id: it.id, director: d.director || '', runtime: it.runtime || d.runtime || null, cast: it.cast || d.cast || '', ...(it.year ? {} : { year: d.year }) })
          ok++
        }
      } catch {
        if (!navigator.onLine) break
      }
      await new Promise((r) => setTimeout(r, 350))
    }
    setFilling(null)
    notify(`${ok} ${plural(ok, 'fiche complétée', 'fiches complétées')}`)
  }

  async function handleImportFile(file) {
    try {
      const entries = await parseBackup(file)
      setPendingImport(entries)
    } catch (e) {
      notify(e.message || 'Fichier illisible', 'error')
    }
  }

  async function confirmImport() {
    const entries = pendingImport
    setPendingImport(null)
    setBusy(true)
    try {
      await lib.restore(entries)
      setFilter('all')
      setGenre('all')
      setQuery('')
      notify(`Sauvegarde restaurée · ${entries.length} titres`)
    } catch {
      notify("La restauration a échoué", 'error')
    } finally {
      setBusy(false)
    }
  }

  const editing = modal?.mode === 'edit' ? lib.items.find((i) => i.id === modal.id) : null
  const sheetItem = sheet ? lib.items.find((i) => i.id === sheet) : null
  const n = counts[tab]
  const isWish = tab === 'wishlist'
  const isSagas = tab === 'sagas'
  const sagaOwned = sagas.reduce((a, s) => a + s.owned, 0)
  const sagaTotal = sagas.reduce((a, s) => a + s.total, 0)
  const counter = isSagas
    ? `${n} ${plural(n, 'saga entamée', 'sagas entamées')} · ${sagaOwned} films sur ${sagaTotal}`
    : isWish
    ? `${n} ${plural(n, 'titre', 'titres')} en wishlist`
    : `${n} Blu-ray dans la collection`

  const lastChange = Number(localStorage.getItem('mb:lastChange')) || 0
  const needBackup =
    lib.ready && !cloud.cfg && lib.items.length > 0 && Date.now() > snooze &&
    (!lastBackup ? true : Date.now() - lastBackup > 7 * DAY && lastChange > lastBackup)
  const backupDays = lastBackup ? Math.floor((Date.now() - lastBackup) / DAY) : null

  return (
    <>
      <Suspense fallback={null}>
        <ThemeBackdrop key={`${theme}-${animations}`} theme={theme} animations={animations} />
      </Suspense>

      <Header
        peek={peek}
        onPeek={() => setPeek((p) => !p)}
        music={musicOn}
        onMusic={() => setMusicOn((m) => !m)}
        nowPlaying={nowPlaying}
        musicState={musicState}
        tab={tab}
        onTab={switchTab}
        counts={counts}
        onAdd={() => setModal({ mode: 'create' })}
        settings={<SettingsMenu total={lib.items.length} busy={busy} onExport={handleExport} onImportFile={handleImportFile} onSync={handleSync} onThemes={() => setThemesOpen(true)} themeName={themeById(theme).name} onStats={() => setPanel('stats')} onCloud={() => setPanel('cloud')} cloud={cloud} lastBackup={lastBackup} />}
      />

      {!peek && <InstallHint />}

      <main className={`px-safe pb-safe mx-auto max-w-[1500px] pt-5 transition-opacity duration-500 sm:pt-7 lg:px-8 ${peek ? "pointer-events-none opacity-0" : ""}`} aria-hidden={peek || undefined}>
        {needBackup && !peek && (
          <div className="animate-rise mb-4 flex items-center gap-3 rounded-2xl bg-amber-400/[0.08] p-3 pl-4 ring-1 ring-amber-300/25 sm:mb-5">
            <ShieldAlert className="size-5 shrink-0 text-amber-300" />
            <p className="min-w-0 flex-1 text-[13.5px] leading-snug text-neutral-300">
              {backupDays == null ? 'Aucune sauvegarde de votre collection pour l’instant.' : `Dernière sauvegarde il y a ${backupDays} jours.`}
              <span className="hidden text-neutral-500 sm:inline"> Ou activez la synchro iPad ↔ iPhone pour ne plus y penser.</span>
            </p>
            <button type="button" onClick={handleExport} disabled={busy} className="h-10 shrink-0 rounded-xl bg-amber-300 px-3.5 text-[13.5px] font-semibold text-black disabled:opacity-50">Sauvegarder</button>
            <button type="button" aria-label="Plus tard" onClick={() => { const t = Date.now() + 3 * DAY; localStorage.setItem('mb:backupSnooze', String(t)); setSnooze(t) }} className="grid size-9 shrink-0 place-items-center rounded-lg text-neutral-500 hover:text-neutral-200">
              <X className="size-4" />
            </button>
          </div>
        )}
        <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:gap-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="theme-title font-title text-[30px] leading-none font-medium tracking-tight text-neutral-50 italic sm:text-[40px]">
                {isSagas ? 'Mes Sagas' : isWish ? 'Ma Wishlist' : 'Ma Collection'}
              </h1>
              <p className="mt-2 text-[14px] text-neutral-500 tabular-nums">
                {counter}
                {!isSagas && (filter !== 'all' || genre !== 'all' || q) && n > 0 && (
                  <span className="text-neutral-600"> · {visible.length} {plural(visible.length, 'affiché', 'affichés')}</span>
                )}
              </p>
            </div>
            {tab === 'collection' && counts.collection > 0 && (
              <div className="flex shrink-0 items-center gap-2">
                <button type="button" onClick={() => setPanel('tonight')} className="tonight-btn inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-[13.5px] font-semibold text-gold-200 ring-1 ring-gold-400/35 transition hover:bg-gold-400/10 active:scale-[0.97] sm:h-11 sm:px-4">
                  <Dices className="size-[18px]" /> Ce soir ?
                </button>
                <button type="button" onClick={() => setPanel('stats')} aria-label="Statistiques" className="grid size-10 place-items-center rounded-xl text-neutral-300 ring-1 ring-white/10 transition hover:bg-white/5 sm:size-11">
                  <BarChart3 className="size-[18px]" />
                </button>
              </div>
            )}
          </div>
          {lib.ready && tab === 'collection' && <Shelf items={tabItems} urls={lib.urls} onOpen={openItem} />}
          {!isSagas && <Toolbar query={query} onQuery={setQuery} filter={filter} onFilter={setFilter} sort={sort} onSort={setSort} genre={genre} onGenre={setGenre} genreCounts={genreCounts} />}
        </div>

        {!lib.ready ? (
          <Grid>
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-ink-800/70" />
            ))}
          </Grid>
        ) : isSagas ? (
          <SagasView sagas={sagas} urls={lib.urls} onOpen={openItem} onWish={(film) => setWishFilm({ film, saga: sagas.find((s) => s.films.includes(film)) })} />
        ) : visible.length > 0 && groups ? (
          <div key={`${tab}-${filter}-${genre}-g`} className="flex flex-col gap-8 sm:gap-10">
            {groups.map((g) => (
              <section key={g.id}>
                <h2 className="theme-title font-title mb-3 flex items-baseline gap-2 text-[20px] font-medium text-neutral-100 sm:mb-4 sm:text-[24px]">
                  {g.label}
                  <span className="font-sans text-[13px] font-normal tracking-normal text-neutral-500 normal-case not-italic">{g.items.length}</span>
                </h2>
                <Grid>
                  {g.items.map((it, i) => (
                    <PosterCard key={it.id} item={it} src={lib.urls[it.id] || it.imageUrl} index={i} onOpen={openItem} onAcquire={acquire} />
                  ))}
                </Grid>
              </section>
            ))}
          </div>
        ) : visible.length > 0 ? (
          <Grid key={`${tab}-${filter}-${genre}-${sort}`}>
            {visible.map((it, i) => (
              <PosterCard key={it.id} item={it} src={lib.urls[it.id] || it.imageUrl} index={i} onOpen={openItem} onAcquire={acquire} />
            ))}
          </Grid>
        ) : n === 0 ? (
          <Empty
            icon={isWish ? Heart : Film}
            title={isWish ? 'Votre wishlist est vide' : 'Votre vitrine est vide'}
            text={isWish ? 'Notez ici les Blu-ray que vous rêvez d’ajouter à votre étagère.' : 'Ajoutez votre premier Blu-ray pour commencer la collection.'}
            action={
              <button onClick={() => setModal({ mode: 'create' })} className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-gold-400 px-6 font-semibold text-on-accent hover:bg-gold-300 active:scale-[0.97]">
                <Plus className="size-5" strokeWidth={2.5} /> Ajouter un Blu-ray
              </button>
            }
          />
        ) : (
          <Empty
            icon={SearchX}
            title="Aucun titre ne correspond"
            text="Essayez un autre mot-clé ou un autre format."
            action={
              <button onClick={() => { setQuery(''); setFilter('all'); setGenre('all') }} className="mt-5 h-11 rounded-xl px-5 font-medium text-gold-300 ring-1 ring-gold-400/30 hover:bg-gold-400/10">
                Réinitialiser les filtres
              </button>
            }
          />
        )}
      </main>

      {sheetItem && (
        <Suspense fallback={null}>
          <FilmSheet
            key={sheetItem.id}
            item={sheetItem}
            src={lib.urls[sheetItem.id] || sheetItem.imageUrl}
            theme={theme}
            musicOn={musicOn}
            onEdit={() => setModal({ mode: 'edit', id: sheetItem.id })}
            onAcquire={acquire}
            onClose={closeSheet}
          />
        </Suspense>
      )}

      {modal && (
        <ItemModal
          key={modal.id ?? 'new'}
          mode={modal.mode}
          item={editing}
          currentSrc={editing ? lib.urls[editing.id] || editing.imageUrl : null}
          defaultList={isSagas ? 'collection' : tab}
          onSave={handleSave}
          onDelete={handleDelete}
          onAcquire={acquire}
          onClose={closeModal}
        />
      )}

      <ConfirmDialog
        open={!!pendingImport}
        title="Restaurer cette sauvegarde ?"
        message={
          pendingImport &&
          `Elle contient ${pendingImport.length} ${plural(pendingImport.length, 'titre', 'titres')} (${pendingImport.filter((e) => e.item.list === 'collection').length} en collection, ${pendingImport.filter((e) => e.item.list === 'wishlist').length} en wishlist). Les ${lib.items.length} titres actuels seront remplacés.`
        }
        confirmLabel="Restaurer"
        onCancel={() => setPendingImport(null)}
        onConfirm={confirmImport}
      />

      <ConfirmDialog
        open={!!wishFilm}
        title="Ajouter à la wishlist ?"
        message={wishFilm && `« ${wishFilm.film.t} » (${wishFilm.film.y}) rejoindra votre wishlist, avec son affiche.`}
        confirmLabel="Ajouter"
        onCancel={() => setWishFilm(null)}
        onConfirm={addFilmToWish}
      />

      {themesOpen && (
        <ThemePicker owned={owned} theme={theme} animations={animations} onTheme={setTheme} onAnimations={setAnimations} random={randomOn} onRandom={setRandomOn} music={musicOn} onMusic={setMusicOn} musicState={musicState} onClose={() => setThemesOpen(false)} />
      )}

      <Suspense fallback={null}>
        {panel === 'stats' && (
          <StatsPanel items={lib.items} sagas={sagas} filling={filling} onFill={fillAll} onClose={() => setPanel(null)} onOpen={(id) => { setPanel(null); openItem(id) }} />
        )}
        {panel === 'tonight' && (
          <TonightPicker items={lib.items} urls={lib.urls} onClose={() => setPanel(null)} onOpen={(id) => { setPanel(null); openItem(id) }} />
        )}
        {panel === 'cloud' && <CloudPanel cloud={cloud} notify={notify} onClose={() => setPanel(null)} />}
      </Suspense>

      {peek && <button type="button" aria-label="Réafficher la collection" onClick={() => setPeek(false)} className="fixed inset-0 z-30 cursor-default" />}

      <Toast toast={toast} />
    </>
  )
}

function Grid({ children }) {
  return (
    <div className="grid grid-cols-3 gap-x-2.5 gap-y-5 sm:gap-x-5 sm:gap-y-7 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-6 2xl:grid-cols-6">
      {children}
    </div>
  )
}

function Empty({ icon: Icon, title, text, action }) {
  return (
    <div className="animate-rise flex flex-col items-center py-24 text-center">
      <div className="grid size-20 place-items-center rounded-full bg-ink-800 ring-1 ring-white/8">
        <Icon className="size-8 text-gold-400/80" strokeWidth={1.5} />
      </div>
      <h2 className="theme-title mt-6 font-title text-2xl font-medium text-neutral-100 italic">{title}</h2>
      <p className="mt-2 max-w-sm text-[15px] text-neutral-500">{text}</p>
      {action}
    </div>
  )
}
