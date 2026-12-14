# Mes Blu-ray

Vitrine personnelle de ma collection de Blu-ray et de ma wishlist, pensée pour l'iPad.
PWA 100 % hors-ligne : React + Vite + Tailwind CSS, données stockées uniquement sur l'appareil (IndexedDB).

## Fonctionnalités

- **Deux onglets** : *Ma Collection* et *Ma Wishlist*, avec compteur.
- **Ajout / édition** dans une modale : titre, année, date d'ajout (date du jour par défaut), format
  (Blu-ray, 4K UHD, SteelBook, Coffret), note personnelle.
- **Affiches** : galerie photo, appareil photo ou URL. Les images sont redimensionnées (900 px de large max)
  et compressées en WebP (JPEG en secours) avant d'être enregistrées.
  Sans image, une **affiche typographique** est générée (titre, année, format).
- **Wishlist → Collection** en un geste (« Acquis ») : la date d'ajout passe à la date du jour.
- **Recherche** instantanée (insensible aux accents), **filtre** par format, **tri** (récents, anciens, A-Z, année).
- **Sauvegarde** (icône réglages en haut à droite) : export JSON complet (fiches + affiches encodées)
  et import qui restaure toute la base.
- **Thèmes** (réglages → Thème) : Cinéma, Matrix, Synthwave, Nostromo (Alien), Avant-poste 31 (The Thing),
  Streaming (façon Netflix), Blade Runner — avec décors animés (désactivables pour économiser la batterie).
- 3 exemples fictifs au premier lancement (supprimables, ils ne reviennent pas).

## Développement

```bash
npm install
npm run dev
```

Build de production (dossier `dist/`) :

```bash
npm run build
npm run preview
```

## Déploiement

Le build utilise des chemins relatifs (`base: './'`), il fonctionne donc à la racine d'un domaine
comme dans un sous-dossier.

- **Vercel** : importer le dépôt, rien à configurer (`vercel.json` inclus).
- **Netlify** : importer le dépôt, rien à configurer (`netlify.toml` inclus).
- **GitHub Pages** : pousser sur `main`, puis dans *Settings → Pages* choisir *Source : GitHub Actions*.
  Le workflow `.github/workflows/deploy.yml` construit et publie le site.

## Installation sur l'iPad

1. Ouvrir l'URL du site dans **Safari**.
2. Bouton Partager → **Sur l'écran d'accueil**.
3. Lancer l'app depuis l'icône : elle s'ouvre en plein écran et fonctionne sans connexion.

> Les données vivent dans l'app installée sur l'écran d'accueil (iPadOS sépare son stockage de celui de Safari).
> Pensez à exporter régulièrement une sauvegarde JSON dans Fichiers / iCloud Drive.

## Notes techniques

- `src/lib/db.js` : IndexedDB (fiches et images séparées ; images stockées en `ArrayBuffer`, le format le plus fiable sur Safari iOS).
- `src/lib/image.js` : redimensionnement / compression via `<canvas>`. Si un site interdit la copie de l'image (CORS),
  l'affiche est conservée par URL et mise en cache par le service worker.
- `vite-plugin-pwa` génère `manifest.json` et le service worker (pré-cache de tous les fichiers, polices comprises).
- Icônes : `scripts/icon.svg`, PNG régénérables avec `node scripts/make-icons.mjs` (nécessite Playwright).

## Ajouter des films à distance (`public/ajouts.json`)

À chaque ouverture (avec connexion), l'app lit `ajouts.json` et importe les entrées qu'elle n'a pas encore vues :
affiche téléchargée depuis `posterUrl` puis compressée et stockée sur l'iPad. Chaque `id` n'est importé qu'une fois :
un film supprimé dans l'app ne revient pas.

```json
{ "id": "ajout-alien-1979", "title": "Alien", "year": 1979, "format": "bluray", "list": "collection",
  "posterUrl": "https://upload.wikimedia.org/…" }
```

`format` : `bluray`, `uhd`, `steelbook` ou `collector` (affiché « Coffret ») · `list` : `collection` ou `wishlist` · `addedAt` et `note` optionnels.
