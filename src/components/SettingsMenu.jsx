import { useEffect, useRef, useState } from 'react'
import { Settings2, Download, Upload, HardDrive } from 'lucide-react'

export default function SettingsMenu({ total, onExport, onImportFile, busy }) {
  const [open, setOpen] = useState(false)
  const [usage, setUsage] = useState(null)
  const ref = useRef(null)
  const fileRef = useRef(null)

  useEffect(() => {
    if (!open) return
    navigator.storage?.estimate?.().then((e) => setUsage(e?.usage ?? null)).catch(() => {})
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  const mb = usage != null ? (usage / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) : null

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
        <div className="animate-pop-in absolute top-[calc(100%+10px)] right-0 z-50 w-80 overflow-hidden rounded-2xl bg-ink-800/95 p-2 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl">
          <p className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-[0.14em] text-neutral-500 uppercase">Sauvegarde</p>
          <button
            disabled={busy}
            onClick={() => { setOpen(false); onExport() }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-white/5 disabled:opacity-50"
          >
            <Download className="size-5 text-gold-400" />
            <span>
              <span className="block text-[15px] font-medium text-neutral-100">Exporter ma collection (JSON)</span>
              <span className="block text-[12.5px] text-neutral-500">Collection + wishlist + affiches</span>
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
            {mb ? ` · ${mb} Mo` : ''}
          </div>
        </div>
      )}
    </div>
  )
}
