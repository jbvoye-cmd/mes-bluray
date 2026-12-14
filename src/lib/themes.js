// Thèmes de l'app. Les couleurs/polices sont dans index.css ([data-theme=…]),
// les décors animés dans components/ThemeBackdrop.jsx.
export const THEMES = [
  {
    id: 'cinema', name: 'Cinéma', tagline: 'Rideaux de velours, faisceau du projecteur, grain de pellicule',
    meta: '#0a0a0c', preview: { bg: 'radial-gradient(120% 80% at 50% 0%, #2a2418, #0a0a0c 70%)', accent: '#e8c36a', text: '#f6f1e7', font: "'Fraunces Variable', serif", style: 'italic' },
  },
  {
    id: 'matrix', name: 'Matrix', tagline: 'Pluie de code en profondeur, messages qui s\'écrivent seuls',
    meta: '#000402', preview: { bg: 'linear-gradient(180deg, #021a0a, #000402)', accent: '#3dff7a', text: '#b9ffcb', font: 'ui-monospace, Menlo, monospace', style: 'normal' },
  },
  {
    id: 'synthwave', name: 'Synthwave', tagline: 'Soleil néon, montagnes laser, palmiers, étoiles filantes',
    meta: '#0b0220', preview: { bg: 'linear-gradient(180deg, #12042d 0%, #3a0a52 60%, #ff3ec8 140%)', accent: '#ff3ec8', text: '#ffd36b', font: "'Bebas Neue', sans-serif", style: 'italic' },
  },
  {
    id: 'nostromo', name: 'Nostromo', tagline: 'Alien · détecteur de mouvement, MU/TH/UR, autodestruction',
    meta: '#010302', preview: { bg: 'radial-gradient(100% 80% at 50% 40%, #0e2414, #010302 75%)', accent: '#8dfba6', text: '#b8ffc8', font: 'ui-monospace, Menlo, monospace', style: 'normal' },
  },
  {
    id: 'thing', name: 'Avant-poste 31', tagline: 'The Thing · blizzard, stalactites, lampe torche, −42 °C',
    meta: '#03070b', preview: { bg: 'radial-gradient(120% 80% at 50% 0%, #1d3a55, #03070b 70%)', accent: '#9bd8ff', text: '#eef9ff', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'streaming', name: 'Streaming', tagline: 'Façon Netflix · mur d\'affiches en 3D et ruban de lumière',
    meta: '#000000', preview: { bg: 'radial-gradient(120% 70% at 50% 0%, #4a0306, #000 65%)', accent: '#e50914', text: '#ffffff', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'bladerunner', name: 'Blade Runner', tagline: 'Pyramide, torchères, voitures volantes, néons sous la pluie',
    meta: '#07050a', preview: { bg: 'radial-gradient(90% 70% at 0% 0%, #5a2508, transparent 60%), radial-gradient(90% 70% at 100% 10%, #0b4a55, transparent 60%), #07050a', accent: '#ff8a3d', text: '#ffd2a8', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'odyssey', name: "L'Odyssée", tagline: "Nolan, 2026 · navire d'Ulysse, mer sombre, Poséidon, œil du Cyclope",
    meta: '#04050c', preview: { bg: 'radial-gradient(circle at 78% 22%, #fff3d6 0 6%, rgba(255,220,160,.25) 12%, transparent 24%), linear-gradient(0deg, #08040a 0 18%, #130813 18% 30%, #0c1024 30% 40%, transparent 40%), linear-gradient(180deg, #070a18, #1a0a16)', accent: '#d6aa5a', text: '#ecd6a6', font: "'Fraunces Variable', serif", style: 'normal', weight: 500, tracking: '0.12em' },
  },
  {
    id: 'space2001', name: '2001', tagline: "2001 : l'Odyssée de l'espace · étoiles, œil de HAL, Porte des étoiles",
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
  {
    id: 'hyperspace', name: 'Hyperespace', tagline: 'Star Wars · saut en vitesse lumière et texte déroulant',
    meta: '#01020a', preview: { bg: 'repeating-conic-gradient(from 0deg at 50% 45%, rgba(200,220,255,.5) 0 .6deg, transparent .6deg 9deg), radial-gradient(circle at 50% 45%, #fff 0, rgba(120,170,255,.4) 12%, #01020a 55%)', accent: '#ffe81f', text: '#ffe81f', font: "'Inter Variable', sans-serif", style: 'normal', weight: 800, tracking: '0.08em' },
  },
  {
    id: 'pandora', name: 'Pandora', tagline: 'Avatar · forêt bioluminescente, s\'illumine au toucher',
    meta: '#010812', preview: { bg: 'radial-gradient(circle at 20% 90%, rgba(54,226,255,.6) 0, transparent 30%), radial-gradient(circle at 75% 85%, rgba(210,90,255,.55) 0, transparent 28%), radial-gradient(circle at 50% 100%, rgba(120,255,210,.4), transparent 40%), linear-gradient(180deg, #010510, #03182a)', accent: '#36e2ff', text: '#d6fbff', font: "'Fraunces Variable', serif", style: 'normal' },
  },
  {
    id: 'inception', name: 'Inception', tagline: 'La ville qui se replie, la toupie qui tourne…',
    meta: '#07090c', preview: { bg: 'linear-gradient(180deg, rgba(60,70,85,.9), transparent 35%), repeating-linear-gradient(90deg, #1b2129 0 10px, #0b0f14 10px 13px), #07090c', accent: '#d9a55b', text: '#e9edf2', font: "'Inter Variable', sans-serif", style: 'normal', weight: 300, tracking: '0.2em' },
  },
  {
    id: 'fury', name: 'Fury Road', tagline: 'Mad Max · tempête de sable et éclairs',
    meta: '#120703', preview: { bg: 'radial-gradient(circle at 62% 55%, rgba(255,236,190,.8) 0, rgba(255,120,30,.3) 18%, transparent 40%), linear-gradient(180deg, #0e2a30, #3a2216 30%, #a2471a 62%, #d9722c 80%, #4a1d0a)', accent: '#ff6a13', text: '#ffcf8a', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'mars', name: 'Seul sur Mars', tagline: 'Dunes rouges, couchant bleu, tempête de poussière',
    meta: '#0d0503', preview: { bg: 'radial-gradient(circle at 30% 58%, #f2fbff 0 2%, rgba(140,200,255,.45) 7%, transparent 25%), linear-gradient(0deg, #240c05 0 22%, #5a2412 22% 34%, transparent 34%), linear-gradient(180deg, #120604, #6b2a14)', accent: '#ff7b39', text: '#ffe1cc', font: "'Bebas Neue', sans-serif", style: 'normal', tracking: '0.1em' },
  },
  {
    id: 'gotham', name: 'Gotham', tagline: 'The Dark Knight · pluie, éclairs et Bat-signal',
    meta: '#05070b', preview: { bg: 'radial-gradient(ellipse 40% 22% at 45% 25%, rgba(255,240,190,.5), transparent 70%), linear-gradient(0deg, #05070b 0 28%, transparent 28%), linear-gradient(180deg, #1a2330, #05070b)', accent: '#f5c518', text: '#e8edf4', font: "'Bebas Neue', sans-serif", style: 'normal', tracking: '0.18em' },
  },
  {
    id: 'shutter', name: 'Shutter Island', tagline: 'Tempête, phare et mer déchaînée',
    meta: '#030a0a', preview: { bg: 'linear-gradient(170deg, transparent 30%, rgba(255,236,170,.35) 31%, transparent 40%), linear-gradient(0deg, #041012 0 25%, transparent 25%), linear-gradient(180deg, #13302e, #030a0a)', accent: '#e0b354', text: '#e6efe9', font: "'Fraunces Variable', serif", style: 'normal', weight: 600 },
  },
  {
    id: 'abyss', name: 'Abyss', tagline: 'Les profondeurs · méduses lumineuses, bulles au toucher',
    meta: '#000810', preview: { bg: 'radial-gradient(circle at 70% 70%, rgba(62,240,255,.55) 0, transparent 18%), radial-gradient(circle at 30% 80%, rgba(170,120,255,.45) 0, transparent 14%), linear-gradient(180deg, #0a4467, #021325 60%, #000610)', accent: '#3ef0ff', text: '#dffcff', font: "'Inter Variable', sans-serif", style: 'normal', weight: 300, tracking: '0.3em' },
  },
  {
    id: 'ghostrider', name: 'Ghost Rider', tagline: 'Brasier infernal et braises qui montent',
    meta: '#070302', preview: { bg: 'radial-gradient(ellipse 90% 60% at 50% 110%, #fff3c4 0, #ffb000 15%, #ff5a00 32%, #a01800 52%, transparent 75%), #070302', accent: '#ff5a00', text: '#ffe7b3', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'vegas', name: 'Las Vegas 2049', tagline: 'Blade Runner 2049 · brume orange, ruines et abeilles',
    meta: '#120601', preview: { bg: 'linear-gradient(0deg, rgba(40,12,3,.9) 0 20%, transparent 20%), radial-gradient(circle at 60% 45%, #ffd9a0 0, #c45a1c 25%, #7a2f0b 55%, #2a0e03)', accent: '#ff8f3a', text: '#fff0e0', font: "'Inter Variable', sans-serif", style: 'normal', weight: 250, tracking: '0.22em' },
  },
  {
    id: 'maze', name: 'Le Labyrinthe', tagline: 'Les murs bougent, un coureur cherche la sortie',
    meta: '#070906', preview: { bg: 'radial-gradient(circle at 50% 50%, rgba(163,227,91,.35), transparent 30%), repeating-linear-gradient(90deg, #545a50 0 3px, transparent 3px 22px), repeating-linear-gradient(0deg, #545a50 0 3px, transparent 3px 26px), #0c0f0a', accent: '#a3e35b', text: '#eef6e2', font: "'Bebas Neue', sans-serif", style: 'normal', tracking: '0.12em' },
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
