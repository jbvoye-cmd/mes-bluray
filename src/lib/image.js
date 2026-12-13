// Traitement d'image 100 % côté client : redimensionnement (900 px de large max)
// + compression WebP (ou JPEG si le navigateur ne sait pas encoder le WebP, ex. anciens Safari).

const MAX_W = 900
const MAX_H = 1400

function loadImg(src, crossOrigin) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    if (crossOrigin) img.crossOrigin = 'anonymous'
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Impossible de lire l'image"))
    img.src = src
  })
}

const canvasToBlob = (canvas, type, q) =>
  new Promise((resolve) => canvas.toBlob((b) => resolve(b), type, q))

async function encode(img) {
  const w0 = img.naturalWidth || img.width
  const h0 = img.naturalHeight || img.height
  if (!w0 || !h0) throw new Error('Image vide')
  const scale = Math.min(1, MAX_W / w0, MAX_H / h0)
  const w = Math.round(w0 * scale)
  const h = Math.round(h0 * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(img, 0, 0, w, h) // lève une SecurityError si l'image est « tainted »
  let blob = await canvasToBlob(canvas, 'image/webp', 0.82)
  if (!blob || blob.type !== 'image/webp') blob = await canvasToBlob(canvas, 'image/jpeg', 0.84)
  if (!blob) throw new Error('Compression impossible')
  canvas.width = canvas.height = 0 // libère la mémoire tout de suite (important sur iPad)
  return blob
}

/** Fichier (galerie / appareil photo) → Blob compressé */
export async function compressFile(file) {
  const url = URL.createObjectURL(file)
  try {
    return await encode(await loadImg(url))
  } finally {
    URL.revokeObjectURL(url)
  }
}

/**
 * URL d'affiche → { blob } (copie locale compressée, dispo hors-ligne)
 * ou { url } si le site interdit la copie (CORS) : l'affiche reste liée à l'URL.
 */
export async function importFromUrl(rawUrl) {
  const url = rawUrl.trim()
  if (!/^https?:\/\//i.test(url) && !/^data:image\//i.test(url)) throw new Error('URL invalide')

  try {
    const res = await fetch(url, { mode: 'cors' })
    if (res.ok) {
      const b = await res.blob()
      if (b.type.startsWith('image/') || b.size > 0) return { blob: await compressFile(b) }
    }
  } catch { /* CORS ou réseau : on essaie autrement */ }

  try {
    return { blob: await encode(await loadImg(url, true)) }
  } catch { /* image protégée */ }

  await loadImg(url) // vérifie au moins que l'URL est bien une image
  return { url }
}

export const blobToDataURL = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = () => reject(r.error)
    r.readAsDataURL(blob)
  })

export function dataURLToBlob(dataUrl) {
  const m = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(dataUrl || '')
  if (!m) return null
  const type = m[1] || 'image/jpeg'
  if (!m[2]) return new Blob([decodeURIComponent(m[3])], { type })
  const bin = atob(m[3])
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new Blob([bytes], { type })
}
