import { useEffect, useRef, useState } from 'react'
import { Settings2, Download, Upload, HardDrive, RefreshCw, Palette, BarChart3, Cloud } from 'lucide-react'

export default function SettingsMenu({ total, onExport, onImportFile, onSync, onThemes, themeName, busy, onStats, onCloud, cloud, lastBackup }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const fileRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Sauvegarde"
        aria-expanded={open}
        className={`grid size-11 place-items-center rounded-xl text-neutral-400 ring-1 ring-white/10 transition hover:bg-white/5 hover:text-neutral-100 ${open ? 'bg-white/8 text-neutral-100' : ''}`}
      >
        <Settings2 className="size-5" />
      </button>

      {open && (
        <div className="animate-pop-in fixed inset-x-3 top-[calc(env(safe-area-inset-top)+4.25rem)] z-50 overflow-hidden rounded-2xl bg-ink-800 p-2 sm:absolute sm:inset-x-auto sm:top-[calc(100%+10px)] sm:right-0 sm:w-80 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl">
          <button
            onClick={() => { setOpen(false); onThemes() }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/5"
          >
            <Palette className="size-5 text-gold-400" />
            <span>
              <span className="block text-[15px] font-medium text-neutral-100">Thème</span>
              <span className="block text-[12.5px] text-neutral-500">Actuel : {themeName}</span>
            </span>
          </button>
          <button
            onClick={() => { setOpen(false); onStats() }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/5"
          >
            <BarChart3 className="size-5 text-gold-400" />
            <span>
              <span className="block text-[15px] font-medium text-neutral-100">Statistiques</span>
              <span className="block text-[12.5px] text-neutral-500">Valeur, genres, décennies, prêts…</span>
            </span>
          </button>
          <button
            onClick={() => { setOpen(false); onCloud() }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/5"
          >
            <Cloud className="size-5 text-gold-400" />
            <span>
              <span className="block text-[15px] font-medium text-neutral-100">Synchro iPad ↔ iPhone</span>
              <span className={`block text-[12.5px] ${cloud?.status === 'error' ? 'text-red-400' : 'text-neutral-500'}`}>
                {!cloud?.cfg ? 'Désactivée · à configurer' : cloud.status === 'syncing' ? 'Synchronisation…' : cloud.status === 'error' ? cloud.error : 'Activée · automatique'}
              </span>
            </span>
          </button>
          <button
            disabled={busy}
            onClick={() => { setOpen(false); onSync() }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw className="size-5 text-gold-400" />
            <span>
              <span className="block text-[15px] font-medium text-neutral-100">Synchroniser maintenant</span>
              <span className="block text-[12.5px] text-neutral-500">Nouveaux films, affiches et mise à jour de l'app</span>
            </span>
          </button>
          <p className="mt-1 border-t border-white/5 px-3 pt-3 pb-1 text-[11px] font-semibold tracking-[0.14em] text-neutral-500 uppercase">Sauvegarde</p>
          <button
            disabled={busy}
            onClick={() => { setOpen(false); onExport() }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/5 disabled:opacity-50"
          >
            <Download className="size-5 text-gold-400" />
            <span>
              <span className="block text-[15px] font-medium text-neutral-100">Exporter ma collection (JSON)</span>
              <span className="block text-[12.5px] text-neutral-500">{lastBackup ? `Dernière : ${new Date(lastBackup).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}` : 'Collection + wishlist + affiches'}</span>
            </span>
          </button>
          <button
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/5 disabled:opacity-50"
          >
            <Upload className="size-5 text-gold-400" />
            <span>
              <span className="block text-[15px] font-medium text-neutral-100">Importer une sauvegarde (JSON)</span>
              <span className="block text-[12.5px] text-neutral-500">Remplace toute la base actuelle</span>
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) { setOpen(false); onImportFile(f) }
            }}
          />
          <div className="mt-1 flex items-center gap-2 border-t border-white/5 px-3 pt-3 pb-2 text-[12.5px] text-neutral-500">
            <HardDrive className="size-4" />
            {total} titre{total > 1 ? 's' : ''} stocké{total > 1 ? 's' : ''} sur cet appareil
          </div>
        </div>
      )}
    </div>
  )
}
