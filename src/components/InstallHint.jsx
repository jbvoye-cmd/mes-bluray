import { useState } from 'react'
import { Share, SquarePlus, X } from 'lucide-react'

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const isStandalone = () =>
  window.navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches

/** Guide « Sur l'écran d'accueil », affiché uniquement dans Safari sur iPad/iPhone. */
export default function InstallHint() {
  const [show, setShow] = useState(() => isIOS() && !isStandalone() && !localStorage.getItem('mb:install-hint'))
  if (!show) return null
  const close = () => {
    localStorage.setItem('mb:install-hint', '1')
    setShow(false)
  }
  return (
    <div className="animate-rise px-safe mx-auto mt-5 max-w-[1500px] lg:px-8">
      <div className="relative flex items-start gap-4 rounded-2xl bg-gradient-to-r from-gold-400/12 to-transparent p-4 pr-12 ring-1 ring-gold-400/25">
        <img src="./icons/icon-192.png" alt="" className="size-12 shrink-0 rounded-xl ring-1 ring-white/10" />
        <div className="text-[14.5px] leading-relaxed text-neutral-300">
          <p className="font-semibold text-neutral-50">Installez « Mes Blu-ray » sur l'écran d'accueil</p>
          <p className="mt-1">
            Touchez <Share className="mx-0.5 inline size-4 -translate-y-px text-gold-300" /> <b>Partager</b> (en haut à droite de Safari),
            puis <SquarePlus className="mx-0.5 inline size-4 -translate-y-px text-gold-300" /> <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b>.
            L'app s'ouvrira ensuite en plein écran, même sans connexion.
          </p>
        </div>
        <button onClick={close} aria-label="Masquer" className="absolute top-2 right-2 grid size-10 place-items-center rounded-full text-neutral-500 hover:text-neutral-200">
          <X className="size-5" />
        </button>
      </div>
    </div>
  )
}
