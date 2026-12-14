import { useState } from 'react'
import { X, Cloud, CloudOff, Loader2, RefreshCw, ShieldCheck, ExternalLink, Check } from 'lucide-react'
import { testCloud } from '../lib/cloud'

const field =
  'h-12 w-full rounded-xl bg-ink-900 px-4 text-[15px] text-neutral-100 ring-1 ring-white/10 placeholder:text-neutral-600 focus:ring-2 focus:ring-gold-400/70 focus:outline-none'

const ago = (t) => {
  if (!t) return 'jamais'
  const s = Math.round((Date.now() - t) / 1000)
  if (s < 60) return "à l'instant"
  if (s < 3600) return `il y a ${Math.round(s / 60)} min`
  if (s < 86400) return `il y a ${Math.round(s / 3600)} h`
  return new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
}

export default function CloudPanel({ cloud, onClose, notify }) {
  const [repo, setRepo] = useState(cloud.cfg?.repo ?? '')
  const [token, setToken] = useState('')
  const [testing, setTesting] = useState(false)
  const [err, setErr] = useState(null)
  const on = !!cloud.cfg

  async function connect(e) {
    e.preventDefault()
    setTesting(true)
    setErr(null)
    try {
      const cfg = { repo: repo.trim(), token: token.trim() }
      const r = await testCloud(cfg)
      if (!r.private) throw new Error('Ce dépôt est PUBLIC : rendez-le privé (Settings → Danger Zone) pour protéger votre collection.')
      cloud.connect(cfg)
      setToken('')
      notify('Synchronisation activée')
    } catch (e2) {
      setErr(e2.message)
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="animate-fade-in fixed inset-0 z-[60] flex items-end justify-center bg-black/75 backdrop-blur-md sm:items-center sm:p-6" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Synchronisation iPad ↔ iPhone" className="animate-pop-in flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-ink-850 ring-1 ring-white/10 sm:rounded-3xl">
        <div className="flex items-center gap-3 border-b border-white/5 px-5 py-4">
          <Cloud className="size-5 text-gold-400" />
          <h2 className="theme-title font-title text-xl font-medium text-neutral-50 italic">Synchro iPad ↔ iPhone</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="ml-auto grid size-10 place-items-center rounded-full text-neutral-400 hover:bg-white/5">
            <X className="size-5" />
          </button>
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto overscroll-contain p-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] text-[14.5px] text-neutral-300">
          {on ? (
            <>
              <div className="rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/8">
                <p className="flex items-center gap-2 font-semibold text-neutral-100">
                  <ShieldCheck className="size-5 text-emerald-400" /> Activée sur cet appareil
                </p>
                <p className="mt-1 text-[13px] text-neutral-500">Dépôt privé : <span className="text-neutral-300">{cloud.cfg.repo}</span></p>
                <p className="mt-3 text-[13.5px]">
                  {cloud.status === 'syncing' || (cloud.status === 'idle' && !cloud.last) ? (
                    <span className="inline-flex items-center gap-2 text-gold-300"><Loader2 className="size-4 animate-spin" /> {cloud.progress || 'Synchronisation…'}</span>
                  ) : cloud.status === 'error' ? (
                    <span className="text-red-400">{cloud.error}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-neutral-400"><Check className="size-4 text-emerald-400" /> Dernière synchro : {ago(cloud.last)}</span>
                  )}
                </p>
              </div>
              <p className="text-[13px] leading-relaxed text-neutral-500">
                Tout se synchronise tout seul : à l'ouverture de l'app, quand vous y revenez, et quelques secondes après chaque modification. Faites la même connexion sur l'autre appareil.
              </p>
              <div className="flex gap-2">
                <button type="button" disabled={cloud.status === 'syncing'} onClick={() => cloud.run().then((r) => r && notify('Synchronisé'), (e) => notify(e.message, 'error'))} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gold-400 font-semibold text-on-accent disabled:opacity-50">
                  <RefreshCw className="size-4" /> Synchroniser
                </button>
                <button type="button" onClick={() => { cloud.disconnect(); notify('Synchronisation désactivée') }} className="inline-flex h-12 items-center gap-2 rounded-xl px-4 font-medium text-red-400/90 ring-1 ring-white/10 hover:bg-red-500/10">
                  <CloudOff className="size-4" /> Déconnecter
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={connect} className="flex flex-col gap-4">
              <p className="leading-relaxed">
                Votre collection (fiches + affiches) est gardée dans un <b className="text-neutral-100">dépôt GitHub privé</b> à vous, et chaque appareil s'y synchronise. Gratuit, sans serveur.
              </p>
              <ol className="list-decimal space-y-2 pl-5 text-[13.5px] leading-relaxed text-neutral-400">
                <li>
                  Sur github.com, créez un dépôt <b className="text-neutral-200">privé</b> (ex. <i>mes-bluray-donnees</i>), en cochant « Add a README ».{' '}
                  <a href="https://github.com/new" target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-gold-300 underline">Créer <ExternalLink className="size-3" /></a>
                </li>
                <li>
                  Créez un jeton « fine-grained » limité à <b className="text-neutral-200">ce seul dépôt</b>, permission <b className="text-neutral-200">Contents : Read and write</b>.{' '}
                  <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-gold-300 underline">Créer le jeton <ExternalLink className="size-3" /></a>
                </li>
                <li>Collez-les ici, puis faites pareil sur l'autre appareil.</li>
              </ol>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold tracking-[0.12em] text-neutral-500 uppercase">Dépôt</span>
                <input value={repo} onChange={(e) => setRepo(e.target.value)} placeholder="votre-pseudo/mes-bluray-donnees" autoCapitalize="off" autoCorrect="off" spellCheck={false} className={field} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold tracking-[0.12em] text-neutral-500 uppercase">Jeton</span>
                <input value={token} onChange={(e) => setToken(e.target.value)} type="password" placeholder="github_pat_…" autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="off" className={field} />
              </label>
              <p className="text-[12px] leading-snug text-neutral-500">Le jeton reste uniquement sur cet appareil et n'est envoyé qu'à GitHub.</p>
              {err && <p className="text-[13px] text-red-400">{err}</p>}
              <button type="submit" disabled={!repo.trim() || token.trim().length < 20 || testing} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gold-400 font-semibold text-on-accent disabled:opacity-40">
                {testing ? <Loader2 className="size-5 animate-spin" /> : <Cloud className="size-5" />} Connecter et synchroniser
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
