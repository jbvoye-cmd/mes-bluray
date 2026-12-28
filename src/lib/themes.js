import TITLE_THEME from '../data/themeTitles.json'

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
  {
    id: 'stark', name: 'Stark', tagline: 'Iron Man · HUD de J.A.R.V.I.S., réacteur ARK, réseau holographique',
    meta: '#02060c', preview: { bg: 'radial-gradient(circle at 75% 72%, #fff 0 4%, #4fd1ff 8%, rgba(79,209,255,.2) 16%, transparent 30%), repeating-radial-gradient(circle at 75% 72%, transparent 0 18%, rgba(79,209,255,.35) 18.5% 19%), #02060c', accent: '#4fd1ff', text: '#e6f8ff', font: "'Inter Variable', sans-serif", style: 'normal', weight: 300, tracking: '0.2em' },
  },
  {
    id: 'bond', name: '007', tagline: 'Skyfall · le canon du pistolet, fumée dorée, rideau de sang',
    meta: '#050505', preview: { bg: 'radial-gradient(circle, #f6ecd0 0 9%, transparent 10%), repeating-conic-gradient(#2a2620 0 6deg, #0c0b09 6deg 22.5deg), #050505', accent: '#d4af37', text: '#f6ecd0', font: "'Inter Variable', sans-serif", style: 'normal', weight: 300, tracking: '0.3em' },
  },
  {
    id: 'silenthill', name: 'Silent Hill', tagline: 'Brouillard, cendres qui tombent… et l\'Autre Monde rouillé',
    meta: '#121211', preview: { bg: 'radial-gradient(60% 40% at 40% 60%, rgba(220,218,210,.6), transparent), linear-gradient(180deg, #5a5853, #121211)', accent: '#c0563a', text: '#ecebe6', font: "'Fraunces Variable', serif", style: 'normal', tracking: '0.14em' },
  },
  {
    id: 'derry', name: 'Derry', tagline: 'Ça · pluie, ballon rouge, bateau en papier, yeux dans l\'égout',
    meta: '#0b0f12', preview: { bg: 'radial-gradient(10% 7% at 70% 35%, #e0242c 0 80%, transparent 90%), linear-gradient(transparent 46%, rgba(230,230,230,.5) 46.5% 47%, transparent 47.5%) 70% 0 / 2px 100% no-repeat, linear-gradient(180deg, #1a2228, #0b0f12)', accent: '#e0242c', text: '#f1eee6', font: "'Fraunces Variable', serif", style: 'italic' },
  },
  {
    id: 'killbill', name: 'Kill Bill', tagline: 'Combinaison jaune, coup de katana, pétales de cerisier',
    meta: '#0a0906', preview: { bg: 'linear-gradient(100deg, transparent 72%, #ffd400 72% 76%, #000 76% 78%, #ffd400 78% 82%, transparent 82%), radial-gradient(40% 30% at 30% 40%, rgba(200,10,20,.35), transparent), #0a0906', accent: '#ffd400', text: '#ffd400', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'panem', name: 'Panem', tagline: 'Hunger Games · geai moqueur, braises, la fille du feu',
    meta: '#080605', preview: { bg: 'radial-gradient(circle, transparent 38%, rgba(227,164,59,.6) 39% 41%, transparent 42%), radial-gradient(70% 40% at 50% 110%, rgba(255,110,20,.7), transparent), #080605', accent: '#e3a43b', text: '#ffe9c4', font: "'Fraunces Variable', serif", style: 'normal', tracking: '0.2em' },
  },
  {
    id: 'titanic', name: 'Titanic', tagline: 'Atlantique Nord, 1912 · nuit étoilée, iceberg, paquebot illuminé',
    meta: '#02050b', preview: { bg: 'linear-gradient(170deg, transparent 52%, rgba(185,203,226,.5) 52% 60%, transparent 60%) 0 0 / 50% 68% no-repeat, linear-gradient(180deg, #01030a 0%, #0a1a33 66%, #02050b 68%, #040a16)', accent: '#c9a96e', text: '#f3ead6', font: "'Fraunces Variable', serif", style: 'italic' },
  },
  {
    id: 'twister', name: 'Twister', tagline: 'Tornade EF5, débris, éclairs et radar Doppler',
    meta: '#0d100e', preview: { bg: 'linear-gradient(80deg, transparent 52%, rgba(160,170,150,.6) 55% 60%, transparent 63%), linear-gradient(180deg, #2c3a33, #3b4a3d 45%, #0d100e)', accent: '#f2b134', text: '#f3f5ee', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'apocalypse', name: 'Apocalypse Now', tagline: 'Soleil de napalm, hélicoptères, jungle en ombres chinoises',
    meta: '#0d0502', preview: { bg: 'linear-gradient(transparent 78%, #0d0502 78%), radial-gradient(circle at 50% 58%, #fff1c8 0, #ffb347 14%, #ff6a10 26%, transparent 32%), linear-gradient(180deg, #2a0e05, #8a3010 45%, #d9691e 70%)', accent: '#ff7a1a', text: '#ffe6c8', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'encounters', name: 'Rencontres', tagline: 'Rencontres du 3e type · vaisseau mère, Devils Tower, les cinq notes',
    meta: '#02040c', preview: { bg: 'radial-gradient(50% 14% at 50% 22%, #fff 0, rgba(200,230,255,.6) 30%, transparent 70%), linear-gradient(transparent 70%, #01020a 70%), linear-gradient(180deg, #050a1f, #0b1838)', accent: '#7fd8ff', text: '#f0faff', font: "'Inter Variable', sans-serif", style: 'normal', weight: 300, tracking: '0.24em' },
  },
  {
    id: 'oasis', name: 'OASIS', tagline: 'Ready Player One · les Piles en pixel art, clé de cristal',
    meta: '#0a0418', preview: { bg: 'linear-gradient(transparent 62%, #2e1860 62% 66%, #3a2550 66% 70%, #24304a 70% 74%, #0a0418 74%), radial-gradient(1px 1px at 30% 20%, #fff, transparent), #0a0418', accent: '#36e0ff', text: '#ffffff', font: 'ui-monospace, Menlo, monospace', style: 'normal', weight: 800 },
  },
  {
    id: 'hogwarts', name: 'Poudlard', tagline: 'Harry Potter · plafond enchanté, bougies flottantes, Vif d\'or',
    meta: '#07060b', preview: { bg: 'radial-gradient(4% 4% at 30% 30%, #ffd890, transparent), radial-gradient(4% 4% at 65% 45%, #ffd890, transparent), radial-gradient(5% 5% at 50% 70%, #ffd34d, transparent), linear-gradient(180deg, #0b0a1e, #15102a 50%, #07060b)', accent: '#d3a625', text: '#f6e7b6', font: "'Fraunces Variable', serif", style: 'italic' },
  },
  {
    id: 'skynet', name: 'Skynet', tagline: 'Terminator · vision du T-800, verrouillage de cible',
    meta: '#080202', preview: { bg: 'linear-gradient(#ff3b30, #ff3b30) 30% 30% / 14% 2px no-repeat, linear-gradient(#ff3b30, #ff3b30) 30% 30% / 2px 14% no-repeat, radial-gradient(circle at 50% 50%, #3a0808, #080202 75%)', accent: '#ff3b30', text: '#ffd6d2', font: 'ui-monospace, Menlo, monospace', style: 'normal', tracking: '0.14em' },
  },
  {
    id: 'erebor', name: 'Erebor', tagline: 'Le Hobbit · l\'œil de Smaug, trésor scintillant, braises',
    meta: '#070402', preview: { bg: 'radial-gradient(22% 9% at 50% 32%, #fff3b0 0, #ffb21a 30%, #d45a00 60%, transparent 70%), radial-gradient(90% 40% at 50% 110%, #8a5010, transparent), #070402', accent: '#ffb547', text: '#ffe6b0', font: "'Fraunces Variable', serif", style: 'normal', tracking: '0.18em' },
  },
  {
    id: 'godzilla', name: 'Godzilla', tagline: 'Plaques dorsales qui s\'illuminent, ville en ruines, projecteurs, cendres',
    meta: '#03060a', preview: { bg: 'linear-gradient(transparent 74%, #020407 74%), radial-gradient(18% 22% at 55% 55%, rgba(155,230,255,.7), transparent 70%), linear-gradient(180deg, #0a1520, #1b2b3a)', accent: '#4cc9ff', text: '#e4f7ff', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'district9', name: 'District 9', tagline: 'Vaisseau immobile au-dessus de Johannesburg, poussière, panneau « Réservé aux humains »',
    meta: '#0d0905', preview: { bg: 'radial-gradient(48% 12% at 50% 22%, #1d1712 0 90%, transparent 100%), linear-gradient(transparent 84%, #0b0805 84%), linear-gradient(180deg, #6b4a2c, #3c2a18 45%, #0d0905)', accent: '#5ad1a0', text: '#fbf2e4', font: "'Inter Variable', sans-serif", style: 'normal', weight: 800, tracking: '0.14em' },
  },
  {
    id: 'jigsaw', name: 'Saw', tagline: 'Salle de bain crasseuse, ampoule qui grésille, Billy, « Je veux jouer à un jeu »',
    meta: '#0c0f09', preview: { bg: 'radial-gradient(12% 14% at 70% 65%, #efeae0 0 70%, transparent 75%), linear-gradient(90deg, rgba(0,0,0,.5) 2px, transparent 2px) 0 0 / 18px 18px, linear-gradient(0deg, rgba(0,0,0,.5) 2px, transparent 2px) 0 0 / 18px 18px, #4a5638', accent: '#d8202a', text: '#e8f0d0', font: 'ui-monospace, monospace', style: 'normal' },
  },
  {
    id: 'conjuring', name: 'Conjuring', tagline: 'Maison hantée des années 70, boîte à musique, cache-cache…',
    meta: '#070605', preview: { bg: 'linear-gradient(90deg, rgba(255,220,160,.35) 0 6%, transparent 14%) 10% 20% / 30% 60% no-repeat, radial-gradient(ellipse at center, #2a2219, #070605 75%)', accent: '#c8b48a', text: '#efe6d2', font: "'Fraunces Variable', serif", style: 'normal', weight: 300 },
  },
  {
    id: 'scarface', name: 'Scarface', tagline: 'Miami 1983 · « The World Is Yours », globe néon, coucher de soleil rose',
    meta: '#0d0510', preview: { bg: 'radial-gradient(circle at 72% 35%, transparent 15%, #36e6dc 16% 17.5%, transparent 18.5%), linear-gradient(180deg, #1a0a2a, #6a1a5a 45%, #ff7a6a 66%, #10303a 67%, #0d0510)', accent: '#ff4fa0', text: '#ffffff', font: "'Fraunces Variable', serif", style: 'italic', weight: 700 },
  },
  {
    id: 'dayafter', name: "Le Jour d'après", tagline: 'New York gelée · blizzard, statue de la Liberté sous la neige, −72 °C',
    meta: '#0a0e12', preview: { bg: 'radial-gradient(ellipse at center, transparent 50%, rgba(255,255,255,.55)), linear-gradient(transparent 78%, #d8e6ef 78%), linear-gradient(180deg, #8794a0, #4e5c69 40%, #1b232c)', accent: '#bfe8ff', text: '#ffffff', font: "'Inter Variable', sans-serif", style: 'normal', weight: 800, tracking: '0.12em' },
  },
  {
    id: 'evildead', name: 'Evil Dead', tagline: 'Course folle de la caméra entre les arbres, cabane éclairée, brume',
    meta: '#050604', preview: { bg: 'radial-gradient(8% 6% at 50% 22%, #f2f0d8, transparent), repeating-linear-gradient(90deg, transparent 0 14%, #0a0c08 14% 18%), radial-gradient(circle at 50% 60%, #2a3a20, #050604 75%)', accent: '#c4161c', text: '#efe9dc', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'exorcist', name: 'L\'Exorciste', tagline: 'Lampadaire dans le brouillard, fenêtre éclairée, maison qui tremble',
    meta: '#05070a', preview: { bg: 'linear-gradient(transparent, transparent) , radial-gradient(10% 50% at 30% 70%, rgba(255,245,210,.4), transparent 70%), linear-gradient(transparent 45%, #030406 45%) 80% 100% / 30% 55% no-repeat, radial-gradient(circle at 30% 40%, #2a3036, #05070a 75%)', accent: '#d9d2b0', text: '#f3eedf', font: "'Fraunces Variable', serif", style: 'normal' },
  },
  {
    id: 'rec', name: '[REC]', tagline: 'Caméra en vision nocturne, voyant REC, image qui saute',
    meta: '#020502', preview: { bg: 'radial-gradient(circle, rgba(120,255,120,.25), transparent 60%), repeating-linear-gradient(0deg, rgba(120,255,120,.08) 0 1px, transparent 1px 3px), #020502', accent: '#ff2d2d', text: '#d6ffd0', font: "ui-monospace, Menlo, monospace", style: 'normal' },
  },
  {
    id: 'finaldest', name: 'Destination finale', tagline: 'La Mort dessine son crâne, camion de rondins, flash de prémonition',
    meta: '#060505', preview: { bg: 'linear-gradient(transparent 80%, rgba(239,230,207,.7) 80% 90%, transparent 90%) 0 0 / 12% 100%, radial-gradient(circle at 50% 30%, #2a2116, #060505 75%)', accent: '#e6c35c', text: '#f7efd9', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'getout', name: 'Get Out', tagline: 'Chute dans le « Sunken Place », tasse et cuillère qui tourne',
    meta: '#000000', preview: { bg: 'radial-gradient(16% 10% at 50% 18%, rgba(160,120,80,.6), transparent 70%), #000', accent: '#c9a26b', text: '#ffffff', font: "'Inter Variable', sans-serif", style: 'normal', weight: 300 },
  },
  {
    id: 'overlord', name: 'Overlord', tagline: 'Nuit du Jour J · C-47, parachutistes, projecteurs, flak',
    meta: '#04060a', preview: { bg: 'linear-gradient(60deg, transparent 48%, rgba(255,90,60,.7) 49% 50%, transparent 51%), linear-gradient(110deg, transparent 58%, rgba(120,255,120,.6) 59% 60%, transparent 61%), linear-gradient(180deg, #0a1018, #1a2230)', accent: '#b5ff4a', text: '#eaf2ff', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'transformers', name: 'Transformers', tagline: 'Plaques de métal qui bougent, cube d\'énergie bleu',
    meta: '#04070c', preview: { bg: 'radial-gradient(12% 12% at 70% 68%, #bfe2ff, rgba(58,160,255,.5) 50%, transparent 70%), repeating-linear-gradient(90deg, #1a2230 0 22%, #0c131e 22% 25%), #04070c', accent: '#3aa0ff', text: '#e8f3ff', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'apes', name: 'La Planète des singes', tagline: 'Forêt de séquoias, rayons de lumière, Golden Gate dans la brume',
    meta: '#060604', preview: { bg: 'repeating-linear-gradient(90deg, transparent 0 16%, #0a0906 16% 22%), repeating-linear-gradient(100deg, transparent 0 8%, rgba(255,210,140,.15) 8% 12%), linear-gradient(180deg, #4a4030, #060604)', accent: '#e0a050', text: '#f6efe0', font: "'Fraunces Variable', serif", style: 'normal' },
  },
  {
    id: 'steel', name: 'Man of Steel', tagline: 'Rayons de soleil divins, nuages, écusson de Krypton',
    meta: '#04070d', preview: { bg: 'conic-gradient(from 160deg at 50% 0%, transparent, rgba(255,230,180,.3), transparent 40deg), linear-gradient(180deg, #5a7090, #1f2c44 50%, #04070d)', accent: '#d22f2f', text: '#ffffff', font: "'Inter Variable', sans-serif", style: 'normal', weight: 300 },
  },
  {
    id: 'y2012', name: '2012', tagline: 'La terre se fend, la ville penche, le raz-de-marée monte',
    meta: '#0a0604', preview: { bg: 'linear-gradient(170deg, transparent 72%, #ff6a20 73%, transparent 74%), linear-gradient(transparent 60%, #120a06 60%), linear-gradient(180deg, #3a2a20, #6a3a1e 45%, #0a0604)', accent: '#ff8a3d', text: '#fff1e0', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'super8', name: 'Super 8', tagline: 'Pellicule rayée, château d\'eau, train qui déraille',
    meta: '#0a0806', preview: { bg: 'repeating-linear-gradient(180deg, #000 0 6px, rgba(255,230,190,.25) 6px 11px) 0 0 / 8% 100% no-repeat, radial-gradient(40% 50% at 10% 30%, rgba(255,120,40,.45), transparent 70%), #1a140c', accent: '#ffcc66', text: '#fff3d6', font: "'Inter Variable', sans-serif", style: 'normal' },
  },
  {
    id: 'fast', name: 'Fast & Furious', tagline: 'Course de nuit, lampadaires qui défilent, nitro',
    meta: '#040406', preview: { bg: 'conic-gradient(from 0deg at 50% 55%, rgba(255,106,26,.5), transparent 8deg, rgba(80,160,255,.4) 60deg, transparent 70deg, rgba(255,180,60,.5) 200deg, transparent 210deg, rgba(255,255,255,.3) 290deg, transparent 300deg), #040406', accent: '#ff6a1a', text: '#ffffff', font: "'Bebas Neue', sans-serif", style: 'italic' },
  },
  {
    id: 'phoenix', name: 'Phoenix Lights', tagline: 'The Phoenix Incident · lumières en V au-dessus du désert d\'Arizona',
    meta: '#03040a', preview: { bg: 'radial-gradient(2% 3% at 35% 30%, #ffb347, transparent), radial-gradient(2% 3% at 45% 36%, #ffb347, transparent), radial-gradient(2% 3% at 55% 30%, #ffb347, transparent), linear-gradient(transparent 80%, #05060c 80%), linear-gradient(180deg, #03040a, #121a3a)', accent: '#ffb347', text: '#ffe9cf', font: "ui-monospace, Menlo, monospace", style: 'normal' },
  },
  {
    id: 'war1917', name: '1917', tagline: 'Fusées éclairantes au-dessus d\'une ville en ruines, tranchées',
    meta: '#070504', preview: { bg: 'radial-gradient(8% 8% at 60% 30%, #fff, rgba(255,170,80,.6) 40%, transparent 70%), linear-gradient(transparent 70%, #080504 70%), linear-gradient(180deg, #0a0806, #2a160c)', accent: '#e8a050', text: '#f7ead6', font: "'Fraunces Variable', serif", style: 'normal' },
  },
  {
    id: 'midway', name: 'Midway', tagline: 'Bombardiers en piqué, DCA, porte-avions au couchant',
    meta: '#04080d', preview: { bg: 'linear-gradient(200deg, transparent 40%, #0e1a28 40% 42%, transparent 42%) 30% 30% / 20% 10% no-repeat, linear-gradient(180deg, #2a4a6a, #6a8aa0 45%, #e8c890 62%, #14304a 63%)', accent: '#f2c94c', text: '#ffffff', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'fury2014', name: 'Fury', tagline: 'Le char Fury fait feu, traçantes, incendies, fumée',
    meta: '#070706', preview: { bg: 'linear-gradient(transparent 46%, rgba(255,60,40,.8) 46.5% 47%, transparent 47.5%), linear-gradient(transparent 56%, rgba(80,255,90,.7) 56.5% 57%, transparent 57.5%), linear-gradient(transparent 76%, #0c0c0a 76%), linear-gradient(180deg, #4a4a42, #2a2a24)', accent: '#c94a2a', text: '#ecebe2', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'sniper', name: 'American Sniper', tagline: 'Vue à travers la lunette, désert brûlant, poussière',
    meta: '#0a0806', preview: { bg: 'radial-gradient(circle, transparent 34%, #050403 35%), linear-gradient(#000, #000) 50% 50% / 1px 70% no-repeat, linear-gradient(#000, #000) 50% 50% / 70% 1px no-repeat, linear-gradient(180deg, #c8a070, #6a5032)', accent: '#d8b46a', text: '#fbf3e2', font: "'Inter Variable', sans-serif", style: 'normal', weight: 300 },
  },
  {
    id: 'lambs', name: 'Le Silence des agneaux', tagline: 'Le papillon tête de mort qui bat des ailes',
    meta: '#060303', preview: { bg: 'radial-gradient(10% 6% at 50% 46%, rgba(230,210,170,.6), transparent 70%), radial-gradient(34% 20% at 32% 44%, rgba(80,50,30,.8), transparent 70%), radial-gradient(34% 20% at 68% 44%, rgba(80,50,30,.8), transparent 70%), radial-gradient(circle, #2a0c0c, #060303 75%)', accent: '#b3202a', text: '#f6ebe0', font: "'Fraunces Variable', serif", style: 'normal' },
  },
  {
    id: 'prisoners', name: 'Prisoners', tagline: 'Pluie sur la vitre, labyrinthe qui se dessine',
    meta: '#06080a', preview: { bg: 'radial-gradient(3% 3% at 30% 30%, rgba(255,255,255,.4), transparent), radial-gradient(2% 3% at 60% 50%, rgba(255,255,255,.35), transparent), repeating-linear-gradient(0deg, transparent 0 10%, rgba(220,220,210,.15) 10% 11%), linear-gradient(180deg, #2a3138, #06080a)', accent: '#c0392b', text: '#eef1f3', font: "'Fraunces Variable', serif", style: 'normal' },
  },
  {
    id: 'contagion', name: 'Contagion', tagline: 'Carte du monde qui s\'infecte, vols, compteur de cas',
    meta: '#03070a', preview: { bg: 'radial-gradient(4% 4% at 30% 40%, #ff3b3b, transparent), radial-gradient(4% 4% at 60% 60%, #ff3b3b, transparent), radial-gradient(3% 3% at 70% 30%, #5adcd2, transparent), radial-gradient(3% 3% at 40% 70%, #5adcd2, transparent), radial-gradient(circle, #0c242c, #03070a 75%)', accent: '#ff3b3b', text: '#e6faff', font: "'Inter Variable', sans-serif", style: 'normal', weight: 300 },
  },
  {
    id: 'surveillance', name: 'Sous surveillance', tagline: 'Mur de caméras vivantes, passants suivis à la trace',
    meta: '#020508', preview: { bg: 'linear-gradient(90deg, #020508 2px, transparent 2px) 0 0 / 25% 33.3%, linear-gradient(0deg, #020508 2px, transparent 2px) 0 0 / 25% 33.3%, radial-gradient(circle, #2a3a48, #0a1218 80%)', accent: '#4ad3ff', text: '#dff7ff', font: "ui-monospace, Menlo, monospace", style: 'normal' },
  },
  {
    id: 'macbeth', name: 'Macbeth', tagline: 'Soleil de sang, armée sur la crête, sorcières, corbeaux',
    meta: '#0a0402', preview: { bg: 'linear-gradient(transparent 70%, #120402 70%), radial-gradient(circle at 50% 50%, rgba(255,160,80,.5), transparent 50%), linear-gradient(180deg, #5a1a08, #a8340c 40%, #3a0e04)', accent: '#ff5a1f', text: '#ffe6d6', font: "'Fraunces Variable', serif", style: 'normal' },
  },
  {
    id: 'creed', name: 'Creed', tagline: 'Ring sous les projecteurs, flashs des photographes',
    meta: '#050505', preview: { bg: 'linear-gradient(transparent 62%, #d42a2a 62% 63%, transparent 63% 72%, #d42a2a 72% 73%, transparent 73%), linear-gradient(180deg, rgba(255,255,255,.25), transparent 70%) 50% 0 / 40% 100% no-repeat, #050505', accent: '#d42a2a', text: '#ffffff', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'massacre', name: 'Massacre à la tronçonneuse', tagline: 'Texas, 1974 · l\'aube sur la route, silhouette à contre-jour, grain 16 mm',
    meta: '#0e0503', preview: { bg: 'linear-gradient(transparent 70%, #160604 70%), radial-gradient(circle at 50% 70%, #fff0c0 0, #ff8a2a 9%, rgba(200,60,10,.4) 22%, transparent 40%), linear-gradient(180deg, #0e0503, #6a2208 60%, #b04812)', accent: '#ffb02a', text: '#fff1d6', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'interstellar', name: 'Interstellar', tagline: 'Gargantua · disque d\'accrétion courbé par la gravité, l\'Endurance en orbite',
    meta: '#020203', preview: { bg: 'radial-gradient(circle at 50% 45%, #000 0 13%, #fff3dc 14%, transparent 18%), radial-gradient(ellipse 60% 5% at 50% 46%, #ffd9a0, transparent 70%), radial-gradient(circle at 50% 45%, rgba(255,170,90,.35), transparent 45%), #020203', accent: '#ffc98a', text: '#f4efe6', font: "'Inter Variable', sans-serif", style: 'normal' },
  },
  {
    id: 'topgun', name: 'Top Gun', tagline: 'Danger zone · pont d\'envol au crépuscule, catapultes, patrouille en vol',
    meta: '#0c0503', preview: { bg: 'linear-gradient(transparent 70%, #120602 70%), radial-gradient(circle at 62% 58%, #fff3c8 0, #ffb040 10%, transparent 34%), linear-gradient(180deg, #f2a446, #d8641a 50%, #5a2008)', accent: '#ff9a1f', text: '#fff2de', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'goodfellas', name: 'Les Affranchis', tagline: 'Copacabana · lampes rouges sur les tables, néon, fumée de cigarette',
    meta: '#0a0303', preview: { bg: 'radial-gradient(circle, #ff9a6a 0 2px, rgba(255,120,60,.35) 3px, transparent 7px) 0 60% / 24px 18px, radial-gradient(circle at 50% 22%, rgba(255,70,90,.45), transparent 35%), linear-gradient(180deg, #160404, #2a0808 45%, #0a0303)', accent: '#e8b04a', text: '#fbe9d0', font: "'Fraunces Variable', serif", style: 'italic' },
  },
  {
    id: 'legend', name: 'Je suis une légende', tagline: 'Manhattan déserte · herbes folles, cerfs, et la nuit qui tombe…',
    meta: '#120d06', preview: { bg: 'linear-gradient(transparent 72%, #2a2410 72%), linear-gradient(0deg, transparent 28%, #120c06 28% 60%, transparent 60%) 0 0 / 18% 100%, radial-gradient(circle at 30% 30%, #fff4d8 0, #ffcf80 10%, transparent 40%), linear-gradient(180deg, #e8c482, #ffecbe)', accent: '#e8b850', text: '#fff6e0', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'wwz', name: 'World War Z', tagline: 'La marée humaine franchit le mur, fumée, cendres et hélicoptères',
    meta: '#080706', preview: { bg: 'linear-gradient(90deg, transparent 62%, #3a3028 62% 67%, #0a0806 67%) 0 100% / 100% 50% no-repeat, radial-gradient(ellipse 40% 30% at 52% 100%, #0d0a08 60%, transparent 62%), linear-gradient(180deg, #2a2420, #6a3a20 70%, #1a1008)', accent: '#ff3a2a', text: '#efe6dc', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'percy', name: 'Percy Jackson', tagline: 'Tempête sur l\'océan, l\'Empire State au loin, foudre de Zeus',
    meta: '#03070c', preview: { bg: 'linear-gradient(transparent 62%, #06121c 62%, #020507), radial-gradient(circle at 22% 30%, rgba(255,210,140,.3), transparent 25%), radial-gradient(circle at 60% 25%, rgba(150,170,215,.35), transparent 35%), linear-gradient(180deg, #05080f, #142034)', accent: '#e8c25a', text: '#eef6ff', font: "'Fraunces Variable', serif", style: 'normal' },
  },
  {
    id: 'thebatman', name: 'The Batman', tagline: 'Gotham sous la pluie, bat-signal dans les nuages, gouttes sur l\'objectif',
    meta: '#070202', preview: { bg: 'linear-gradient(transparent 60%, #0a0202 60%), radial-gradient(ellipse 22% 10% at 50% 22%, rgba(255,90,70,.7), transparent 70%), linear-gradient(180deg, #3a0606, #120303)', accent: '#e0281e', text: '#f6e6e4', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'drive', name: 'Drive', tagline: 'Los Angeles vue du ciel la nuit, autoroutes et hélicoptère',
    meta: '#05030a', preview: { bg: 'radial-gradient(circle, rgba(255,170,80,.9) 0 1px, transparent 1.6px) 0 100% / 9px 7px, linear-gradient(180deg, #05030a, #3a1438 30%, #1a0a1c 34%, #08050c)', accent: '#ff4fa0', text: '#ffe6f2', font: "'Fraunces Variable', serif", style: 'italic' },
  },
  {
    id: 'dayearth', name: "Le Jour où la Terre s'arrêta", tagline: 'La sphère opalescente au-dessus de Central Park, Gort, nanites',
    meta: '#03060b', preview: { bg: 'linear-gradient(transparent 72%, #020306 72%), radial-gradient(circle at 50% 38%, #fff 0, #cfe2f6 12%, #7a9ab8 19%, rgba(200,225,255,.3) 21%, transparent 40%), linear-gradient(180deg, #0a1422, #1a2a3e)', accent: '#9cc8ff', text: '#eaf3ff', font: "'Inter Variable', sans-serif", style: 'normal' },
  },
  {
    id: 'jaws', name: 'Les Dents de la mer', tagline: 'Sous la surface · le nageur, et le requin qui remonte des profondeurs',
    meta: '#020a0b', preview: { bg: 'radial-gradient(ellipse 18% 30% at 50% 90%, rgba(20,40,40,.95), transparent 70%), linear-gradient(180deg, #5a9a94, #1e5a5a 12%, #0c3236 40%, #020a0b)', accent: '#ff3b2a', text: '#e6fbff', font: "'Bebas Neue', sans-serif", style: 'normal' },
  },
  {
    id: 'et', name: 'E.T.', tagline: 'Le vélo devant la pleine lune, brouillard et lampes torches dans la forêt',
    meta: '#02060e', preview: { bg: 'linear-gradient(transparent 76%, #01040a 76%), radial-gradient(circle at 60% 38%, #fff8e6 0, #f2e6c8 18%, rgba(200,210,255,.2) 21%, transparent 34%), linear-gradient(180deg, #0a1838, #1a2c5a)', accent: '#ffcf6a', text: '#f2f6ff', font: "'Fraunces Variable', serif", style: 'normal' },
  },
  {
    id: 'sunshine', name: 'Sunshine', tagline: 'Le Soleil remplit l\'écran, l\'Icarus II à contre-jour derrière son bouclier d\'or',
    meta: '#0a0401', preview: { bg: 'radial-gradient(circle at 66% 34%, #fffbe6 0, #ffd070 14%, #ff9a24 26%, #c84a08 31%, rgba(255,140,40,.35) 33%, transparent 52%), linear-gradient(200deg, #3a1404, #0a0401 70%)', accent: '#ffb648', text: '#fff4dc', font: "'Inter Variable', sans-serif", style: 'normal', weight: 300, tracking: '0.3em' },
  },
  {
    id: 'kong', name: 'King Kong', tagline: 'L\'aube sur Manhattan, Kong au sommet de l\'Empire State, les biplans qui l\'encerclent',
    meta: '#140c18', preview: { bg: 'linear-gradient(transparent 74%, #140e1c 74%), linear-gradient(90deg, transparent 66%, #0e0a14 66% 74%, transparent 74%) 0 30% / 100% 70% no-repeat, radial-gradient(circle at 22% 68%, #ffe0a8 0, rgba(255,170,130,.5) 18%, transparent 45%), linear-gradient(180deg, #2a2a52, #a8607a 60%, #f0a888)', accent: '#ffb48a', text: '#fff0e6', font: "'Fraunces Variable', serif", style: 'normal', weight: 700 },
  },
  {
    id: 'queen', name: 'Bohemian Rhapsody', tagline: 'Live Aid, Wembley 1985 · projecteurs, et 72 000 mains qui frappent ensemble',
    meta: '#07040a', preview: { bg: 'linear-gradient(transparent 70%, #0e0a14 70%), conic-gradient(from 160deg at 30% 6%, transparent 0 8deg, rgba(255,210,90,.45) 8deg 14deg, transparent 14deg), conic-gradient(from 170deg at 70% 6%, transparent 0 8deg, rgba(255,90,160,.45) 8deg 14deg, transparent 14deg), radial-gradient(ellipse 40% 18% at 50% 66%, rgba(255,220,170,.4), transparent 70%), #07040a', accent: '#ffd23a', text: '#fff6e0', font: "'Fraunces Variable', serif", style: 'italic', weight: 700 },
  },
  {
    id: 'wotw', name: 'La Guerre des mondes', tagline: 'Les tripodes sortent de terre · rayon ardent, fumée et cendres',
    meta: '#0b0809', preview: { bg: 'linear-gradient(transparent 82%, #0b0809 82%), linear-gradient(100deg, transparent 47%, #0b0809 47% 49%, transparent 49%) 0 28% / 100% 60% no-repeat, linear-gradient(80deg, transparent 55%, #0b0809 55% 57%, transparent 57%) 0 28% / 100% 60% no-repeat, radial-gradient(ellipse 22% 7% at 52% 26%, #0b0809 98%, transparent), radial-gradient(ellipse 80% 30% at 50% 85%, rgba(255,110,40,.55), transparent 70%), linear-gradient(180deg, #1c1718, #6a4438 75%, #a2502a)', accent: '#ff5a3c', text: '#f4ece8', font: "'Bebas Neue', sans-serif", style: 'normal', tracking: true },
  },
  {
    id: 'wolverine', name: 'Wolverine', tagline: "Le combat de l'immortel · nuit d'hiver au Japon, soleil rouge, griffes d'adamantium",
    meta: '#05050b', preview: { bg: 'linear-gradient(transparent 84%, #04040a 84%), radial-gradient(circle at 64% 34%, #b01e26 0 22%, rgba(176,30,38,.3) 24%, transparent 40%), linear-gradient(180deg, #070716, #14143a 60%, #2a2448)', accent: '#e8343c', text: '#eef2fa', font: "'Bebas Neue', sans-serif", style: 'normal', tracking: true },
  },
  {
    id: 'gladiator', name: 'Gladiator', tagline: "Le Colisée dans la lumière d'or, les blés d'Élysée sous la main de Maximus, pétales de rose",
    meta: '#120a05', preview: { bg: 'linear-gradient(transparent 70%, #3a220c 70%), repeating-linear-gradient(90deg, #5a3416 0 6%, rgba(255,200,120,.45) 6% 9%) 0 46% / 70% 18% no-repeat, radial-gradient(circle at 40% 55%, #ffe0a0 0, rgba(255,180,90,.5) 18%, transparent 45%), linear-gradient(180deg, #2a1a10, #b86a2a 60%, #e8a456)', accent: '#e8b05a', text: '#fff1da', font: "'Fraunces Variable', serif", style: 'normal', weight: 600, tracking: true },
  },
  {
    id: 'firstman', name: 'First Man', tagline: 'Mer de la Tranquillité, juillet 1969 · le module Eagle, la Terre dans le noir',
    meta: '#050506', preview: { bg: 'radial-gradient(circle at 70% 28%, #4a7ad0 0 7%, rgba(90,150,255,.3) 9%, transparent 12%), linear-gradient(180deg, #000 60%, #8a8884 61%, #2a2a28)', accent: '#e2bc5a', text: '#f4f2ea', font: "'Inter Variable', sans-serif", style: 'normal', weight: 300, tracking: true },
  },
  {
    id: 'nosferatu', name: 'Nosferatu', tagline: "Wisborg, 1838 · l'ombre d'Orlok s'étend sur la ville endormie",
    meta: '#050608', preview: { bg: 'linear-gradient(transparent 76%, #050608 76%), radial-gradient(circle at 72% 22%, #dfe5ee 0 6%, rgba(200,215,235,.25) 9%, transparent 22%), linear-gradient(180deg, #0a0c10, #1e2633 70%, #0a0c10)', accent: '#b8c4d4', text: '#eef1f6', font: "'Fraunces Variable', serif", style: 'italic', weight: 500 },
  },
  {
    id: 't2', name: 'Terminator 2', tagline: 'Le Jugement dernier · acier liquide, métal en fusion et yeux rouges',
    meta: '#03060a', preview: { bg: 'radial-gradient(circle at 66% 40%, #ff2a2a 0 2%, transparent 4%), radial-gradient(circle at 74% 40%, #ff2a2a 0 2%, transparent 4%), linear-gradient(180deg, transparent 70%, rgba(255,120,30,.55) 85%, #1a0602), linear-gradient(180deg, #03060a, #12243a 60%, #03060a)', accent: '#4aa8ff', text: '#e6f2ff', font: "'Bebas Neue', sans-serif", style: 'normal', tracking: true },
  },
  {
    id: 'twisters', name: 'Twisters', tagline: "Oklahoma · les chasseurs de tornades foncent droit sur l'entonnoir",
    meta: '#0c0906', preview: { bg: 'linear-gradient(transparent 80%, #1c140c 80%), linear-gradient(90deg, transparent 54%, rgba(60,50,45,.9) 57% 61%, transparent 66%) 0 30% / 100% 52% no-repeat, linear-gradient(180deg, #2a2a2e, #5a4a3a 55%, #ff9a4a 78%)', accent: '#ff8a3a', text: '#fff2e4', font: "'Bebas Neue', sans-serif", style: 'normal', tracking: true },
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

export const randomThemeOn = () => localStorage.getItem('mb:themeRandom') !== 'off'

// ── Thèmes à débloquer : un thème de film n'apparaît que si son Blu-ray est dans la collection ──
export const BASE_THEMES = ['cinema', 'synthwave', 'streaming'] // thèmes d'ambiance, toujours là
const norm = (s) => String(s || '').replace(/²/g, '2').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** Ensemble des thèmes débloqués par les films de la collection */
export function ownedThemeIds(items) {
  const ids = new Set(BASE_THEMES)
  for (const i of items) {
    if (i.list !== 'collection') continue
    const th = TITLE_THEME[norm(i.title)] ?? (String(i.title).includes(':') ? TITLE_THEME[norm(i.title.split(':')[0])] : undefined)
    if (th) ids.add(th)
  }
  return ids
}

let owned = null
try { owned = JSON.parse(localStorage.getItem('mb:owned') || 'null') } catch { /* rien */ }
/** Mémorise les thèmes débloqués (pour tirer le thème du lancement avant le chargement de la collection) */
export function setOwnedThemes(ids) {
  owned = [...ids]
  localStorage.setItem('mb:owned', JSON.stringify(owned))
}
export const availableThemes = () => (owned ? THEMES.filter((t) => owned.includes(t.id)) : THEMES)
export const lockedCount = () => THEMES.length - availableThemes().length

/** Un thème au hasard parmi ceux débloqués, différent de l'actuel */
export function randomTheme(current) {
  const all = availableThemes()
  const pool = all.length > 1 ? all.filter((t) => t.id !== current) : all.length ? all : THEMES
  return pool[Math.floor(Math.random() * pool.length)].id
}

/** ?theme=id dans l'adresse : force un thème (aperçu), sans verrouillage */
export const forcedTheme = () => { try { const t = new URLSearchParams(location.search).get('theme'); return THEMES.some((x) => x.id === t) ? t : null } catch { return null } }

// Au lancement de l'app : nouveau thème tiré au sort (si l'option est active)
let launchTheme
export const loadThemePrefs = () => {
  if (!launchTheme) {
    const forced = forcedTheme()
    if (forced) { launchTheme = forced; return { theme: forced, animations: localStorage.getItem('mb:anim') !== 'off' } }
    const saved = localStorage.getItem('mb:theme') || 'cinema'
    launchTheme = randomThemeOn() ? randomTheme(saved) : saved
  }
  return { theme: launchTheme, animations: localStorage.getItem('mb:anim') !== 'off' }
}
