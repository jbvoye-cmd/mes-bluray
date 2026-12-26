// Génère src/data/themeTitles.json : titre normalisé → thème du film.
// Sert à débloquer un thème quand le Blu-ray est dans la collection (petit fichier, chargé au démarrage).
import { readFileSync, writeFileSync } from 'node:fs'
const fiches = JSON.parse(readFileSync(new URL('../src/data/fiches.json', import.meta.url)))
const map = {}
for (const f of fiches) if (f.th) for (const t of f.t) map[t] ??= f.th
writeFileSync(new URL('../src/data/themeTitles.json', import.meta.url), JSON.stringify(map))
console.log(`themeTitles.json : ${Object.keys(map).length} titres`)
