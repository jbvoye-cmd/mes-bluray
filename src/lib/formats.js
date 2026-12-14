export const FORMATS = [
  { id: 'bluray', label: 'Blu-ray', badge: 'Blu-ray', filter: 'Blu-ray', color: '#6f9cf5' },
  { id: 'uhd', label: 'Blu-ray 4K UHD', badge: '4K UHD', filter: '4K UHD', color: '#e8c36a' },
  { id: 'steelbook', label: 'SteelBook', badge: 'SteelBook', filter: 'SteelBook', color: '#cfd6de' },
  { id: 'collector', label: 'Coffret', badge: 'Coffret', filter: 'Coffret', color: '#e0906c' },
]

export const formatById = (id) => FORMATS.find((f) => f.id === id) ?? FORMATS[0]

export const SORTS = [
  { id: 'recent', label: 'Ajoutés récemment' },
  { id: 'oldest', label: 'Plus anciens' },
  { id: 'alpha', label: 'Ordre alphabétique (A-Z)' },
  { id: 'year', label: 'Année de sortie' },
  { id: 'genre', label: 'Par genre' },
]

// Genres (« styles ») pour classer la collection
export const GENRES = [
  { id: 'action', label: 'Action' },
  { id: 'sf', label: 'Science-fiction' },
  { id: 'superheros', label: 'Super-héros' },
  { id: 'fantastique', label: 'Fantasy & aventure' },
  { id: 'horreur', label: 'Horreur' },
  { id: 'thriller', label: 'Thriller' },
  { id: 'policier', label: 'Policier & gangsters' },
  { id: 'espionnage', label: 'Espionnage' },
  { id: 'guerre', label: 'Guerre' },
  { id: 'catastrophe', label: 'Catastrophe' },
  { id: 'drame', label: 'Drame' },
]
export const genreById = (id) => GENRES.find((g) => g.id === id)
export const genreLabel = (id) => genreById(id)?.label ?? 'Autres'
