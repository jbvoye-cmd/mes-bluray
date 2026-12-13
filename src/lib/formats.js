export const FORMATS = [
  { id: 'bluray', label: 'Blu-ray', badge: 'Blu-ray', filter: 'Blu-ray', color: '#6f9cf5' },
  { id: 'uhd', label: 'Blu-ray 4K UHD', badge: '4K UHD', filter: '4K UHD', color: '#e8c36a' },
  { id: 'steelbook', label: 'SteelBook', badge: 'SteelBook', filter: 'SteelBook', color: '#cfd6de' },
  { id: 'collector', label: 'Coffret / Collector', badge: 'Collector', filter: 'Collector', color: '#e0906c' },
]

export const formatById = (id) => FORMATS.find((f) => f.id === id) ?? FORMATS[0]

export const SORTS = [
  { id: 'recent', label: 'Ajoutés récemment' },
  { id: 'oldest', label: 'Plus anciens' },
  { id: 'alpha', label: 'Ordre alphabétique (A-Z)' },
  { id: 'year', label: 'Année de sortie' },
]
