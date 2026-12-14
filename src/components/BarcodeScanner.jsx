import { useEffect, useRef, useState } from 'react'
import { X, Camera, Loader2, ScanBarcode } from 'lucide-react'
import { BrowserMultiFormatReader } from '@zxing/browser'
import { BarcodeFormat, DecodeHintType } from '@zxing/library'

// Chargé à la demande (bouton « Scanner ») : le lecteur de code-barres ne pèse rien au démarrage
const hints = new Map([
  [DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E]],
  [DecodeHintType.TRY_HARDER, true],
])

export default function BarcodeScanner({ onCode, onClose }) {
  const videoRef = useRef(null)
  const photoRef = useRef(null)
  const [error, setError] = useState(null)
  const [manual, setManual] = useState('')
  const [busy, setBusy] = useState(false)
  const done = useRef(false)

  useEffect(() => {
    const reader = new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: 150 })
    let controls
    let alive = true
    reader
      .decodeFromConstraints({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } } }, videoRef.current, (res) => {
        if (res && !done.current) {
          done.current = true
          navigator.vibrate?.(60)
          onCode(res.getText())
        }
      })
      .then((c) => { controls = c; if (!alive) c.stop() })
      .catch(() => alive && setError("Caméra indisponible : autorisez-la, ou prenez le code-barres en photo."))
    return () => { alive = false; controls?.stop() }
  }, [onCode])

  async function fromPhoto(e) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setBusy(true)
    const url = URL.createObjectURL(f)
    try {
      const res = await new BrowserMultiFormatReader(hints).decodeFromImageUrl(url)
      onCode(res.getText())
    } catch {
      setError('Aucun code-barres lisible sur cette photo. Rapprochez-vous et évitez les reflets.')
    } finally {
      URL.revokeObjectURL(url)
      setBusy(false)
    }
  }

  const ok = /^\d{8,14}$/.test(manual)

  return (
    <div className="animate-fade-in fixed inset-0 z-[90] flex flex-col bg-black" role="dialog" aria-label="Scanner un code-barres">
      <div className="relative flex-1 overflow-hidden">
        <video ref={videoRef} className="absolute inset-0 size-full object-cover" playsInline muted />
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="scan-frame relative h-[30vw] max-h-48 w-[78vw] max-w-md rounded-2xl">
            <span className="scan-line" />
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Fermer" className="absolute top-[max(env(safe-area-inset-top),1rem)] right-4 grid size-11 place-items-center rounded-full bg-black/60 text-white backdrop-blur">
          <X className="size-6" />
        </button>
        <p className="absolute inset-x-0 top-[max(env(safe-area-inset-top),1.1rem)] flex items-center justify-center gap-2 text-[15px] font-semibold text-white drop-shadow">
          <ScanBarcode className="size-5" /> Visez le code-barres au dos du boîtier
        </p>
      </div>
      <div className="flex flex-col gap-3 bg-ink-900 p-4 pb-[max(env(safe-area-inset-bottom),1rem)]">
        {error && <p className="text-[13px] text-amber-300">{error}</p>}
        <div className="flex gap-2">
          <input
            value={manual}
            onChange={(e) => setManual(e.target.value.replace(/\D/g, '').slice(0, 14))}
            inputMode="numeric"
            placeholder="…ou tapez les chiffres (EAN)"
            className="h-12 min-w-0 flex-1 rounded-xl bg-ink-800 px-4 text-neutral-100 tabular-nums ring-1 ring-white/10 focus:ring-2 focus:ring-gold-400/70 focus:outline-none"
          />
          <button type="button" disabled={!ok} onClick={() => onCode(manual)} className="h-12 rounded-xl bg-gold-400 px-4 font-semibold text-on-accent disabled:opacity-40">OK</button>
          <button type="button" onClick={() => photoRef.current?.click()} aria-label="Photo du code-barres" className="grid h-12 w-12 place-items-center rounded-xl bg-white/10 text-neutral-100">
            {busy ? <Loader2 className="size-5 animate-spin" /> : <Camera className="size-5" />}
          </button>
          <input ref={photoRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={fromPhoto} />
        </div>
      </div>
    </div>
  )
}
