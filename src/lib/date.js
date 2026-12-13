const pad = (n) => String(n).padStart(2, '0')

/** Date locale du jour au format AAAA-MM-JJ (pas d'UTC : évite le décalage après minuit). */
export function todayISO(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function daysAgoISO(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return todayISO(d)
}

const fmtShort = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
const fmtLong = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

function parse(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '')
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null
}

export const formatDate = (iso) => (parse(iso) ? fmtShort.format(parse(iso)) : '')
export const formatDateLong = (iso) => (parse(iso) ? fmtLong.format(parse(iso)) : '')
export const isValidISODate = (iso) => !!parse(iso)
