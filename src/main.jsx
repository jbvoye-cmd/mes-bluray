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
