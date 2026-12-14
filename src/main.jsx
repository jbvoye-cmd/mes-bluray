import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/fraunces'
import '@fontsource/bebas-neue'
import './index.css'
import App from './App'
import { applyTheme, loadThemePrefs } from './lib/themes'

// Thème appliqué avant le premier affichage (pas de flash)
{
  const p = loadThemePrefs()
  applyTheme(p.theme, p.animations)
}

// Taille de l'app verrouillée : iOS ignore parfois « user-scalable=no »,
// on bloque donc aussi les gestes de pincement et le double-tap pour zoomer.
{
  const stop = (e) => e.preventDefault()
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, stop, { passive: false })
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault() }, { passive: false })
  let last = 0
  document.addEventListener('touchend', (e) => {
    const now = Date.now()
    if (now - last < 300 && !e.target.closest('input, textarea, select')) e.preventDefault()
    last = now
  }, { passive: false })
}

// Quand une nouvelle version de l'app est installée par le service worker,
// on recharge une fois pour l'afficher tout de suite (sinon il faudrait rouvrir l'app).
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  let reloaded = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return
    reloaded = true
    window.location.reload()
  })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
