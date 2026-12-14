// Thèmes de l'app. Les couleurs/polices sont dans index.css ([data-theme=…]),
// les décors animés dans components/ThemeBackdrop.jsx.
export const THEMES = [
  {
    id: 'cinema', name: 'Cinéma', tagline: 'Vitrine noir & or, sobre et élégante',
    meta: '#0a0a0c', preview: { bg: 'radial-gradient(120% 80% at 50% 0%, #2a2418, #0a0a0c 70%)', accent: '#e8c36a', text: '#f6f1e7', font: "'Fraunces Variable', serif", style: 'italic' },
  },
  {
    id: 'matrix', name: 'Matrix', tagline: 'Pluie de code vert, terminal hacker',
    meta: '#000402', preview: { bg: 'linear-gradient(180deg, #021a0a, #000402)', accent: '#3dff7a', text: '#b9ffcb', font: 'ui-monospace, Menlo, monospace', style: 'normal' },
  },
  {
    id: 'synthwave', name: 'Synthwave', tagline: 'Soleil néon, grille rétro 80s',
    meta: '#0b0220', preview: { bg: 'linear-gradient(180deg, #12042d 0%, #3a0a52 60%, #ff3ec8 140%)', accent: '#ff3ec8', text: '#ffd36b', font: "'Bebas Neue', sans-serif", style: 'italic' },
  },
  {
    id: 'nostromo', name: 'Nostromo', tagline: 'Alien · écran MU/TH/UR et détecteur de mouvement',
    meta: '#010302', preview: { bg: 'radial-gradient(100% 80% at 50% 40%, #0e2414, #010302 75%)', accent: '#8dfba6', text: '#b8ffc8', font: 'ui-monospace, Menlo, monospace', style: 'normal' },
  },
  {
    id: 'thing', name: 'Avant-poste 31', tagline: 'The Thing · blizzard antarctique, froid glacial',
    meta: '#03070b', preview: { bg: 'radial-gradient(120% 80% at 50% 0%, #1d3a55, #03070b 70%)', accent: '#9bd8ff', text: '#eef9ff', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'streaming', name: 'Streaming', tagline: 'Façon Netflix · noir profond et rouge',
    meta: '#000000', preview: { bg: 'radial-gradient(120% 70% at 50% 0%, #4a0306, #000 65%)', accent: '#e50914', text: '#ffffff', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'bladerunner', name: 'Blade Runner', tagline: 'Pluie acide, néons orange et cyan',
    meta: '#07050a', preview: { bg: 'radial-gradient(90% 70% at 0% 0%, #5a2508, transparent 60%), radial-gradient(90% 70% at 100% 10%, #0b4a55, transparent 60%), #07050a', accent: '#ff8a3d', text: '#ffd2a8', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'odyssey', name: "L'Odyssée", tagline: '2001 · étoiles, lever de soleil, œil de HAL, Porte des étoiles',
    meta: '#000000', preview: { bg: 'radial-gradient(60% 40% at 50% 70%, #fff6e0 0, rgba(255,220,170,.25) 18%, transparent 45%), radial-gradient(160% 100% at 50% 170%, #000 55%, rgba(160,190,255,.5) 56%, transparent 58%), #000', accent: '#ff3b2f', text: '#f4f4f4', font: "'Inter Variable', sans-serif", style: 'normal', weight: 250, tracking: '0.25em' },
  },
  {
    id: '28days', name: '28 jours plus tard', tagline: 'Infection · sang, grain DV, rage, quarantaine',
    meta: '#070606', preview: { bg: 'radial-gradient(ellipse at center, transparent 35%, rgba(150,0,0,.7) 100%), linear-gradient(180deg, #5a0000 0 6%, transparent 18%), #0c0b0a', accent: '#e3170a', text: '#efe8df', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'heat', name: 'Heat', tagline: 'Los Angeles la nuit · buildings, autoroute, projecteurs',
    meta: '#03060c', preview: { bg: 'linear-gradient(0deg, #0b1830 0 18%, transparent 18%), linear-gradient(180deg, #02050a, #0d2445)', accent: '#6cb4ff', text: '#e9f3ff', font: "'Bebas Neue', sans-serif", style: 'normal', tracking: '0.35em' },
  },
  {
    id: 'halloween', name: 'Halloween', tagline: 'Haddonfield · citrouille, brume, feuilles mortes',
    meta: '#050302', preview: { bg: 'radial-gradient(circle at 82% 22%, #fff3d0 0 9%, rgba(255,220,150,.25) 14%, transparent 26%), radial-gradient(circle at 85% 105%, #ff7a1a 0 14%, rgba(255,100,0,.3) 24%, transparent 40%), #08050a', accent: '#ff7a1a', text: '#ff8a24', font: "'Fraunces Variable', serif", style: 'normal', weight: 700 },
  },
]

export const themeById = (id) => THEMES.find((t) => t.id === id) ?? THEMES[0]

export function applyTheme(id, animations) {
  const t = themeById(id)
  const root = document.documentElement
  if (t.id === 'cinema') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', t.id)
  root.setAttribute('data-anim', animations ? 'on' : 'off')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.meta)
}

export const loadThemePrefs = () => ({
  theme: localStorage.getItem('mb:theme') || 'cinema',
  animations: localStorage.getItem('mb:anim') !== 'off',
})
