import { useCallback, useEffect, useRef, useState } from 'react'
import { loadCloud, saveCloud, syncCloud } from './cloud'

/** Synchro automatique : à l'ouverture, au retour dans l'app, et 4 s après chaque modification. */
export function useCloud(lib) {
  const [cfg, setCfg] = useState(loadCloud)
  const [state, setState] = useState({ status: cfg ? 'idle' : 'off', last: Number(localStorage.getItem('mb:cloudLast')) || null })
  const running = useRef(false)
  const again = useRef(false)
  const libRef = useRef(lib)
  libRef.current = lib

  const run = useCallback(async () => {
    const c = loadCloud()
    if (!c || !navigator.onLine) return null
    if (running.current) { again.current = true; return null }
    running.current = true
    setState((s) => ({ ...s, status: 'syncing', progress: null, error: null }))
    try {
      const r = await syncCloud(c, (progress) => setState((s) => ({ ...s, progress })))
      if (r.pulled) await libRef.current.hydrate()
      const last = Date.now()
      localStorage.setItem('mb:cloudLast', String(last))
      setState({ status: 'ok', last, progress: null, result: r })
      return r
    } catch (e) {
      const msg = e.status === 401 ? 'Jeton refusé ou expiré' : e.status === 403 || e.status === 429 ? 'Limite GitHub atteinte, nouvel essai plus tard' : e.status ? `Erreur GitHub ${e.status}` : 'Connexion impossible'
      setState((s) => ({ ...s, status: 'error', error: msg, progress: null }))
      throw Object.assign(new Error(msg), { cause: e })
    } finally {
      running.current = false
      if (again.current) { again.current = false; setTimeout(() => run().catch(() => {}), 500) }
    }
  }, [])

  // Ouverture + retour au premier plan
  useEffect(() => {
    if (!cfg || !lib.ready) return
    run().catch(() => {})
    const onVis = () => document.visibilityState === 'visible' && run().catch(() => {})
    const onOnline = () => run().catch(() => {})
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('online', onOnline)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('online', onOnline)
    }
  }, [cfg, lib.ready, run])

  // Après une modification locale
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (!cfg) return
    const t = setTimeout(() => run().catch(() => {}), 4000)
    return () => clearTimeout(t)
  }, [lib.changes, cfg, run])

  const connect = useCallback((c) => {
    saveCloud(c)
    setCfg(c)
    setState({ status: 'idle', last: null })
  }, [])
  const disconnect = useCallback(() => {
    saveCloud(null)
    localStorage.removeItem('mb:cloudLast')
    setCfg(null)
    setState({ status: 'off', last: null })
  }, [])

  return { cfg, ...state, run, connect, disconnect }
}
