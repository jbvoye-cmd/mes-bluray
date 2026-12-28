import CanvasLayer from '../CanvasLayer'
import { glow, dot, grainLayer } from '../ThemeBackdrop8'
import './n1.css'

// Nouveaux thèmes 2026, lot N1 : Nosferatu (Robert Eggers, 2024).
// Wisborg, 1838 : la ville hanséatique endormie sous un clair de lune glacial, presque monochrome.
// L'ombre immense de la main d'Orlok glisse sur les façades et éteint les chandelles,
// sa silhouette apparaît à une fenêtre, les rats de la peste grouillent dans la rue,
// un corbillard noir passe, nuages devant la lune, brume, neige, pellicule qui tremble.

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2
const lerp = (a, b, k) => a + (b - a) * k
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const ease = (k) => k * k * (3 - 2 * k)

/** Canvas hors écran à la résolution de l'écran (dpr ≤ 1.5), coordonnées logiques W×H */
function off(W, H, dpr) {
  const d = dpr ?? Math.min(window.devicePixelRatio || 1, 1.5)
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(W * d))
  c.height = Math.max(1, Math.ceil(H * d))
  const g = c.getContext('2d')
  g.scale(d, d)
  c.W = W
  c.H = H
  return [c, g]
}
const put = (ctx, c, x, y) => ctx.drawImage(c, x, y, c.W, c.H)

// ═════════════ Nosferatu : Wisborg sous la lune, l'ombre d'Orlok ═════════════
const FOG = [38, 46, 60]

/** Contour d'une fenêtre : rectangle ou arc brisé gothique */
function winPath(g, x, y, ww, wh, arch) {
  g.beginPath()
  if (arch) {
    g.moveTo(x, y + wh)
    g.lineTo(x, y + ww * 0.62)
    g.quadraticCurveTo(x, y + ww * 0.12, x + ww / 2, y)
    g.quadraticCurveTo(x + ww, y + ww * 0.12, x + ww, y + ww * 0.62)
    g.lineTo(x + ww, y + wh)
  } else g.rect(x, y, ww, wh)
  g.closePath()
}

/** Fenêtre éteinte : châssis, vitre sombre, reflet de lune, meneaux */
function darkWindow(g, x, y, ww, wh, arch, haze, shutters) {
  const fr = Math.max(1, ww * 0.12)
  if (shutters) {
    g.fillStyle = `rgba(14,17,23,${0.9 - haze * 0.4})`
    g.fillRect(x - ww * 0.48, y, ww * 0.42, wh)
    g.fillRect(x + ww * 1.06, y, ww * 0.42, wh)
  }
  g.fillStyle = `rgba(8,10,14,${0.95 - haze * 0.4})`
  winPath(g, x - fr * 0.5, y - fr * 0.5, ww + fr, wh + fr, arch); g.fill()
  g.fillStyle = `rgb(${lerp(17, FOG[0], haze) | 0},${lerp(21, FOG[1], haze) | 0},${lerp(29, FOG[2], haze) | 0})`
  winPath(g, x, y, ww, wh, arch); g.fill()
  // reflet froid de la lune sur les carreaux du haut
  g.fillStyle = `rgba(150,168,196,${0.13 * (1 - haze)})`
  g.fillRect(x + ww * 0.55, y + wh * (arch ? 0.35 : 0.08), ww * 0.38, wh * 0.28)
  g.strokeStyle = `rgba(8,10,14,${0.9 - haze * 0.4})`; g.lineWidth = Math.max(0.6, ww * 0.08)
  g.beginPath(); g.moveTo(x + ww / 2, y + (arch ? ww * 0.1 : 0)); g.lineTo(x + ww / 2, y + wh)
  g.moveTo(x, y + wh * 0.5); g.lineTo(x + ww, y + wh * 0.5); g.stroke()
}

/** Petit corbeau perché (profil) */
function perchedCrow(g, x, y, s, dir = 1) {
  g.fillStyle = '#06080b'
  g.beginPath(); g.ellipse(x, y - s * 0.45, s * 0.55, s * 0.32, dir * -0.35, 0, TAU); g.fill()
  g.beginPath(); g.arc(x + dir * s * 0.42, y - s * 0.82, s * 0.2, 0, TAU); g.fill()
  g.beginPath(); g.moveTo(x + dir * s * 0.58, y - s * 0.86); g.lineTo(x + dir * s * 0.9, y - s * 0.78); g.lineTo(x + dir * s * 0.58, y - s * 0.74); g.fill()
  g.beginPath(); g.moveTo(x - dir * s * 0.4, y - s * 0.3); g.lineTo(x - dir * s * 1.0, y - s * 0.05); g.lineTo(x - dir * s * 0.35, y - s * 0.5); g.fill()
  g.strokeStyle = '#06080b'; g.lineWidth = Math.max(0.6, s * 0.06)
  g.beginPath(); g.moveTo(x, y - s * 0.2); g.lineTo(x, y); g.stroke()
}

/** Maison de Wisborg : pignon à redents (brique), pignon pointu à colombages ou toit en long */
function house(g, o, rec) {
  const { x, base, wd, fh, kind, haze, u, s } = o
  const top = base - fh
  const tone = rnd(0.85, 1.12)
  const col = (r, gg, b, k) => `rgb(${Math.round(lerp(r * k, FOG[0], haze))},${Math.round(lerp(gg * k, FOG[1], haze))},${Math.round(lerp(b * k, FOG[2], haze))})`
  const [r0, g0, b0] = kind === 'step' ? [62, 64, 76] : o.timber ? [92, 102, 120] : [74, 82, 100]
  let gh = 0
  const n = 4 + ((wd / u) > 0.9 ? 1 : 0)
  const sw = (wd * 0.43) / n
  // silhouette de la façade et du pignon
  const outline = () => {
    g.beginPath(); g.moveTo(x, base); g.lineTo(x, top)
    if (kind === 'step') {
      for (let i = 0; i < n; i++) { g.lineTo(x + i * sw, top - (i + 1) * (gh / n)); g.lineTo(x + (i + 1) * sw, top - (i + 1) * (gh / n)) }
      g.lineTo(x + wd - n * sw, top - gh)
      for (let i = n - 1; i >= 0; i--) { g.lineTo(x + wd - (i + 1) * sw, top - (i + 1) * (gh / n)); g.lineTo(x + wd - i * sw, top - (i + 1) * (gh / n)) }
    } else if (kind === 'gable') g.lineTo(x + wd / 2, top - gh)
    g.lineTo(x + wd, top); g.lineTo(x + wd, base); g.closePath()
  }
  if (kind === 'step') gh = wd * rnd(0.95, 1.2)
  else if (kind === 'gable') gh = wd * rnd(1.0, 1.3)
  outline()
  const gr = g.createLinearGradient(0, top - gh, 0, base)
  gr.addColorStop(0, col(r0, g0, b0, tone * 1.05))
  gr.addColorStop(0.5, col(r0, g0, b0, tone * 0.66))
  gr.addColorStop(1, col(r0, g0, b0, tone * 0.34))
  g.fillStyle = gr; g.fill()
  const lw = Math.max(0.8, u * 0.032 * s)
  const det = 1 - haze
  // toit en long : ardoises, arête éclairée, lucarne, cheminée
  if (kind === 'eaves') {
    const rh = wd * rnd(0.45, 0.62), ov = wd * 0.05
    g.beginPath(); g.moveTo(x - ov, top + lw); g.lineTo(x + wd * 0.1, top - rh); g.lineTo(x + wd * 0.9, top - rh); g.lineTo(x + wd + ov, top + lw); g.closePath()
    g.fillStyle = col(24, 28, 37, 1); g.fill()
    g.strokeStyle = `rgba(120,138,165,${0.08 * det})`; g.lineWidth = 0.7
    for (let k = 1; k < 7; k++) {
      const yy = top - rh * (k / 7), sh = (wd * 0.1 + ov) * (k / 7)
      g.beginPath(); g.moveTo(x - ov + sh, yy); g.lineTo(x + wd + ov - sh, yy); g.stroke()
    }
    g.strokeStyle = `rgba(175,190,215,${0.32 * det})`; g.lineWidth = 1.2
    g.beginPath(); g.moveTo(x + wd * 0.1, top - rh); g.lineTo(x + wd * 0.9, top - rh); g.lineTo(x + wd + ov, top + lw); g.stroke()
    if (det > 0.3 && wd > u * 0.75) { // lucarne à pignon
      const dx = x + wd * rnd(0.32, 0.5), dw = wd * 0.22, dy = top - rh * 0.25
      g.fillStyle = col(r0, g0, b0, tone * 0.75)
      g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx, dy - dw * 0.7); g.lineTo(dx + dw / 2, dy - dw * 1.25); g.lineTo(dx + dw, dy - dw * 0.7); g.lineTo(dx + dw, dy); g.closePath(); g.fill()
      g.strokeStyle = col(18, 22, 30, 1); g.lineWidth = lw * 0.8
      g.beginPath(); g.moveTo(dx - dw * 0.1, dy - dw * 0.62); g.lineTo(dx + dw / 2, dy - dw * 1.3); g.lineTo(dx + dw * 1.1, dy - dw * 0.62); g.stroke()
      const ww = dw * 0.46, wh = dw * 0.55
      darkWindow(g, dx + (dw - ww) / 2, dy - dw * 0.68, ww, wh, false, haze)
      rec.wins.push({ x: dx + (dw - ww) / 2, y: dy - dw * 0.68, w: ww, h: wh, arch: false, haze })
    }
    gh = rh
    if (Math.random() < 0.7) {
      const cx = x + wd * rnd(0.62, 0.8), cw = u * 0.09 * s, ch = rh * 0.55
      g.fillStyle = col(36, 38, 46, 1); g.fillRect(cx, top - rh - ch * 0.4, cw, ch)
      g.fillStyle = col(20, 22, 28, 1); g.fillRect(cx - cw * 0.15, top - rh - ch * 0.48, cw * 1.3, ch * 0.12)
      if (haze < 0.6) rec.chims.push({ x: cx + cw / 2, y: top - rh - ch * 0.48, s })
    }
  }
  // pignon à redents : niches gothiques aveugles, bandeaux, pinacles
  if (kind === 'step') {
    const nn = wd > u * 0.8 ? 3 : 2, nw = wd * 0.12
    for (let i = 0; i < nn; i++) {
      const cx = x + wd / 2 + (i - (nn - 1) / 2) * nw * 1.9
      const nh = gh * (i === (nn - 1) / 2 ? 0.75 : 0.5)
      g.fillStyle = `rgba(10,12,17,${0.55 * det + 0.15})`
      winPath(g, cx - nw / 2, top - nh, nw, nh * 0.95, true); g.fill()
    }
    g.strokeStyle = `rgba(150,160,180,${0.1 * det})`; g.lineWidth = 0.7 // joints de brique
    for (let yy = top - gh + 4; yy < base; yy += Math.max(3, u * 0.05 * s)) { g.beginPath(); g.moveTo(x + 1, yy); g.lineTo(x + wd - 1, yy); g.stroke() }
    g.fillStyle = col(30, 32, 40, 1) // pinacles sur chaque redent
    for (let i = 0; i < n; i++) {
      const yy = top - (i + 1) * (gh / n)
      g.fillRect(x + (i + 1) * sw - lw, yy - u * 0.06 * s, lw * 1.2, u * 0.06 * s)
      g.fillRect(x + wd - (i + 1) * sw, yy - u * 0.06 * s, lw * 1.2, u * 0.06 * s)
    }
    g.fillRect(x + wd / 2 - lw * 0.6, top - gh - u * 0.14 * s, lw * 1.2, u * 0.14 * s)
  }
  // découpage des étages
  const floors = Math.max(2, Math.round(fh / (u * 0.52 * s)))
  const fl = fh / floors
  const cols = Math.max(2, Math.round(wd / (u * 0.3 * s)))
  const cw = wd / cols
  // colombages : poutres, poteaux, croix de Saint-André, encorbellements
  if (o.timber) {
    g.strokeStyle = `rgba(16,19,25,${0.92 - haze * 0.4})`; g.lineWidth = lw
    g.beginPath()
    for (let i = 0; i <= floors; i++) { g.moveTo(x, top + i * fl); g.lineTo(x + wd, top + i * fl) }
    for (let j = 0; j <= cols; j++) { g.moveTo(x + j * cw, top); g.lineTo(x + j * cw, base) }
    for (let i = 0; i < floors - 1; i++) for (const j of [0, cols - 1]) {
      const x0 = x + j * cw, y0 = top + i * fl
      if (Math.random() < 0.5) { g.moveTo(x0, y0 + fl); g.lineTo(x0 + cw, y0); g.moveTo(x0, y0); g.lineTo(x0 + cw, y0 + fl) }
      else if (j === 0) { g.moveTo(x0, y0 + fl); g.lineTo(x0 + cw, y0 + fl * 0.35) } else { g.moveTo(x0 + cw, y0 + fl); g.lineTo(x0, y0 + fl * 0.35) }
    }
    if (kind === 'gable') { // poinçon et contrefiches du pignon
      g.moveTo(x + wd / 2, top); g.lineTo(x + wd / 2, top - gh)
      g.moveTo(x + wd * 0.2, top); g.lineTo(x + wd / 2, top - gh * 0.45); g.lineTo(x + wd * 0.8, top)
      g.moveTo(x + wd * 0.25, top - gh * 0.5); g.lineTo(x + wd * 0.75, top - gh * 0.5)
    }
    g.stroke()
    g.fillStyle = `rgba(0,0,0,${0.3 * det})` // ombre sous chaque encorbellement
    for (let i = 1; i < floors; i++) g.fillRect(x, top + i * fl + lw * 0.5, wd, lw * 1.4)
  }
  // rive du pignon : bordure sombre et liseré de lune à droite
  if (kind === 'gable') {
    g.strokeStyle = col(16, 19, 26, 1); g.lineWidth = lw * 1.6
    g.beginPath(); g.moveTo(x - lw, top + lw); g.lineTo(x + wd / 2, top - gh - lw); g.lineTo(x + wd + lw, top + lw); g.stroke()
    g.strokeStyle = `rgba(185,200,225,${0.34 * det})`; g.lineWidth = 1
    g.beginPath(); g.moveTo(x + wd / 2, top - gh - lw * 1.6); g.lineTo(x + wd + lw * 1.5, top); g.stroke()
    if (det > 0.3) { // épi de faîtage
      g.strokeStyle = col(16, 19, 26, 1); g.lineWidth = lw * 0.8
      g.beginPath(); g.moveTo(x + wd / 2, top - gh - lw); g.lineTo(x + wd / 2, top - gh - u * 0.12 * s); g.stroke()
    }
    // petite fenêtre de grenier dans le pignon
    if (!o.orlok) {
      const ww = wd * 0.13, wh = gh * 0.2
      darkWindow(g, x + wd / 2 - ww / 2, top - gh * 0.42, ww, wh, false, haze)
      rec.wins.push({ x: x + wd / 2 - ww / 2, y: top - gh * 0.42, w: ww, h: wh, arch: false, haze })
    }
  }
  // fenêtres
  const arch = kind === 'step'
  const ww = cw * (arch ? 0.4 : 0.46), wh = fl * (arch ? 0.58 : 0.48)
  const doorCol = Math.floor(rnd(cols))
  for (let i = 0; i < floors; i++) {
    const ground = i === floors - 1
    if (o.orlok && i === 0) { // la grande fenêtre de la maison abandonnée, face à celle d'Ellen
      const W2 = wd * 0.44, H2 = fl * 0.86
      const ox = x + wd / 2 - W2 / 2, oy = top + fl * 0.08
      darkWindow(g, ox, oy, W2, H2, true, haze)
      g.strokeStyle = `rgba(185,200,225,${0.22 * det})`; g.lineWidth = 1
      winPath(g, ox - 2, oy - 2, W2 + 4, H2 + 4, true); g.stroke()
      g.fillStyle = col(28, 31, 40, 1); g.fillRect(ox - W2 * 0.1, oy + H2, W2 * 1.2, lw * 1.6)
      rec.orlok = { x: ox, y: oy, w: W2, h: H2 }
      continue
    }
    for (let j = 0; j < cols; j++) {
      const wx = x + j * cw + (cw - ww) / 2, wy = top + i * fl + (fl - wh) * 0.42
      if (ground && j === doorCol) {
        // porte en arc, parfois marquée d'une croix à la craie (la peste)
        const dw = cw * 0.58, dh = fl * 0.8, dx = x + j * cw + (cw - dw) / 2
        g.fillStyle = col(12, 14, 19, 1)
        winPath(g, dx, base - dh, dw, dh, true); g.fill()
        g.strokeStyle = `rgba(0,0,0,0.5)`; g.lineWidth = lw * 0.6
        g.beginPath(); g.moveTo(dx + dw / 2, base - dh + dw * 0.1); g.lineTo(dx + dw / 2, base); g.stroke()
        if (Math.random() < 0.4 && det > 0.5) {
          g.strokeStyle = 'rgba(205,212,224,0.42)'; g.lineWidth = Math.max(1, dw * 0.07)
          const cx = dx + dw / 2, cy = base - dh * 0.55, r = dw * 0.28
          g.beginPath(); g.moveTo(cx - r, cy - r); g.lineTo(cx + r, cy + r); g.moveTo(cx + r, cy - r); g.lineTo(cx - r, cy + r); g.stroke()
        }
        continue
      }
      if (Math.random() < 0.12) continue // fenêtre murée
      darkWindow(g, wx, wy, ww, wh, arch, haze, o.timber && !ground && Math.random() < 0.3)
      if (haze < 0.6) rec.wins.push({ x: wx, y: wy, w: ww, h: wh, arch, haze })
    }
  }
  // soubassement et séparation entre les maisons
  g.fillStyle = `rgba(0,0,0,${0.28})`; g.fillRect(x, base - fl * 0.12, wd, fl * 0.12)
  g.strokeStyle = `rgba(4,5,8,0.55)`; g.lineWidth = Math.max(1, lw)
  g.beginPath(); g.moveTo(x, base); g.lineTo(x, top); g.stroke()
  g.strokeStyle = `rgba(175,190,215,${0.2 * det})`; g.lineWidth = 1
  g.beginPath(); g.moveTo(x + wd - 0.5, base); g.lineTo(x + wd - 0.5, top); g.stroke()
  return { top: top - gh, apex: x + wd / 2, x, wd, ft: top, gh, kind }
}

/** Clocher gothique de l'église Sainte-Marie : tour de brique et flèche effilée */
function steeple(g, sx, base, top, tip, tw, haze) {
  const col = (r, gg, b, k = 1) => `rgb(${Math.round(lerp(r * k, FOG[0], haze))},${Math.round(lerp(gg * k, FOG[1], haze))},${Math.round(lerp(b * k, FOG[2], haze))})`
  const gr = g.createLinearGradient(0, top, 0, base)
  gr.addColorStop(0, col(70, 74, 88)); gr.addColorStop(1, col(30, 33, 42))
  g.fillStyle = gr; g.fillRect(sx - tw / 2, top, tw, base - top)
  // contreforts d'angle
  g.fillStyle = col(36, 39, 49)
  g.fillRect(sx - tw / 2 - tw * 0.06, top + tw * 0.3, tw * 0.12, base - top); g.fillRect(sx + tw / 2 - tw * 0.06, top + tw * 0.3, tw * 0.12, base - top)
  g.fillStyle = `rgba(180,195,220,0.16)`; g.fillRect(sx + tw / 2 + tw * 0.04, top + tw * 0.3, 1.2, base - top)
  // bandeaux et abat-sons en arc brisé
  const lv = 4, lh = (base - top) / lv
  for (let i = 0; i < lv; i++) {
    const y0 = top + i * lh
    g.fillStyle = col(24, 26, 33); g.fillRect(sx - tw / 2, y0, tw, Math.max(1.5, tw * 0.04))
    const k = i === 0 ? 2 : i === 1 ? 1 : 2, aw = tw * (k === 1 ? 0.3 : 0.2), ah = lh * (i === 0 ? 0.68 : 0.55)
    for (let j = 0; j < k; j++) {
      const ax = sx - (k * aw * 1.5) / 2 + j * aw * 1.5 + aw * 0.25
      g.fillStyle = col(10, 12, 16); winPath(g, ax, y0 + lh * 0.2, aw, ah, true); g.fill()
      if (i === 0) { g.strokeStyle = col(30, 34, 44); g.lineWidth = 1; for (let q = 1; q < 6; q++) { g.beginPath(); g.moveTo(ax, y0 + lh * 0.2 + aw * 0.6 + q * ah * 0.13); g.lineTo(ax + aw, y0 + lh * 0.2 + aw * 0.6 + q * ah * 0.13); g.stroke() } }
    }
    if (i === 1) { // cadran d'horloge sans chiffres
      const cy = y0 + lh * 0.8, cr = tw * 0.16
      g.fillStyle = col(120, 130, 148); g.beginPath(); g.arc(sx, cy, cr, 0, TAU); g.fill()
      g.strokeStyle = col(20, 22, 28); g.lineWidth = Math.max(1, cr * 0.12)
      g.beginPath(); g.arc(sx, cy, cr, 0, TAU); g.moveTo(sx, cy); g.lineTo(sx, cy - cr * 0.8); g.moveTo(sx, cy); g.lineTo(sx + cr * 0.55, cy + cr * 0.2); g.stroke()
    }
  }
  // galerie et pinacles d'angle
  g.fillStyle = col(26, 29, 37); g.fillRect(sx - tw * 0.62, top - tw * 0.06, tw * 1.24, tw * 0.1)
  for (const px of [-0.6, 0.6]) {
    g.beginPath(); g.moveTo(sx + px * tw - tw * 0.07, top - tw * 0.04); g.lineTo(sx + px * tw, top - tw * 0.55); g.lineTo(sx + px * tw + tw * 0.07, top - tw * 0.04); g.fill()
  }
  // flèche octogonale : face sombre à gauche, face éclairée par la lune à droite
  g.fillStyle = col(22, 26, 34)
  g.beginPath(); g.moveTo(sx - tw * 0.46, top - tw * 0.04); g.lineTo(sx, tip); g.lineTo(sx + tw * 0.46, top - tw * 0.04); g.fill()
  g.fillStyle = col(64, 72, 90)
  g.beginPath(); g.moveTo(sx + tw * 0.05, top - tw * 0.04); g.lineTo(sx, tip); g.lineTo(sx + tw * 0.46, top - tw * 0.04); g.fill()
  g.strokeStyle = 'rgba(190,205,230,0.3)'; g.lineWidth = 1
  g.beginPath(); g.moveTo(sx, tip); g.lineTo(sx + tw * 0.46, top - tw * 0.04); g.stroke()
  // lucarnes de la flèche
  for (const k of [0.3, 0.55]) {
    const yy = lerp(top, tip, k), hw = tw * 0.46 * (1 - k)
    g.fillStyle = col(14, 16, 22); g.beginPath(); g.moveTo(sx - hw * 0.25, yy); g.lineTo(sx - hw * 0.05, yy - tw * 0.18); g.lineTo(sx + hw * 0.15, yy); g.fill()
  }
  // croix et boule de faîte
  g.strokeStyle = col(22, 26, 34); g.lineWidth = Math.max(1, tw * 0.035)
  g.beginPath(); g.moveTo(sx, tip); g.lineTo(sx, tip - tw * 0.5); g.moveTo(sx - tw * 0.12, tip - tw * 0.36); g.lineTo(sx + tw * 0.12, tip - tw * 0.36); g.stroke()
  g.fillStyle = col(22, 26, 34); g.beginPath(); g.arc(sx, tip - tw * 0.08, tw * 0.05, 0, TAU); g.fill()
}

/** Ville pré-rendue : brume lointaine, clocher, deux rangées de maisons, rue pavée */
function wisborgTown(w, h, L) {
  const [c, g] = off(w, h)
  const { land, gY, u } = L
  const rec = { wins: [], chims: [], orlok: null, perches: [] }
  // 1) rangée lointaine noyée dans la brume, quelques flèches
  {
    const base = gY - u * 0.75
    let x = -rnd(u * 0.4)
    while (x < w) {
      const wd = u * rnd(0.4, 0.7), hh = u * rnd(0.5, 1.1) * lerp(0.7, 1.15, x / w)
      g.fillStyle = 'rgba(44,52,68,0.9)'
      g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - hh)
      if (Math.random() < 0.6) g.lineTo(x + wd / 2, base - hh - wd * 0.9)
      g.lineTo(x + wd, base - hh); g.lineTo(x + wd, base); g.fill()
      x += wd * rnd(0.75, 0.95)
    }
    for (const fx of land ? [0.38, 0.86, 0.95] : [0.75, 0.92]) {
      const sx = w * fx, sh = u * rnd(1.6, 2.2)
      g.fillStyle = 'rgba(46,54,70,0.92)'
      g.fillRect(sx - u * 0.12, base - sh * 0.55, u * 0.24, sh * 0.55)
      g.beginPath(); g.moveTo(sx - u * 0.15, base - sh * 0.55); g.lineTo(sx, base - sh); g.lineTo(sx + u * 0.15, base - sh * 0.55); g.fill()
    }
    // voile de brume sur l'horizon
    const fg = g.createLinearGradient(0, base - u * 1.8, 0, base)
    fg.addColorStop(0, 'rgba(60,72,92,0)'); fg.addColorStop(1, 'rgba(60,72,92,0.35)')
    g.fillStyle = fg; g.fillRect(0, base - u * 1.8, w, u * 1.8)
  }
  // 2) mâts du navire de la peste au port (paysage)
  if (land) {
    const mx = w * 0.15, mb = gY - u * 0.7
    g.strokeStyle = 'rgba(30,36,48,0.95)'; g.lineWidth = Math.max(1, u * 0.025)
    for (const [ox, mh] of [[0, 2.7], [u * 0.75, 2.3]]) {
      g.beginPath(); g.moveTo(mx + ox, mb); g.lineTo(mx + ox, mb - u * mh)
      for (const k of [0.35, 0.6, 0.82]) { const yw = u * (1.1 - k * 0.6); g.moveTo(mx + ox - yw / 2, mb - u * mh * k); g.lineTo(mx + ox + yw / 2, mb - u * mh * k + u * 0.03) }
      g.stroke()
      g.fillStyle = 'rgba(28,34,46,0.8)' // voiles en lambeaux
      for (const k of [0.6, 0.82]) {
        const yw = u * (1.1 - k * 0.6), y0 = mb - u * mh * k
        g.beginPath(); g.moveTo(mx + ox - yw * 0.4, y0); g.lineTo(mx + ox + yw * 0.4, y0)
        for (let q = 0; q <= 5; q++) g.lineTo(mx + ox + yw * (0.4 - q * 0.16), y0 + u * (0.28 + (q % 2) * 0.08 + Math.random() * 0.06))
        g.fill()
      }
    }
    g.strokeStyle = 'rgba(30,36,48,0.7)'; g.lineWidth = 0.7 // haubans
    g.beginPath(); g.moveTo(mx, mb - u * 2.7); g.lineTo(mx - u * 0.7, mb); g.moveTo(mx, mb - u * 2.7); g.lineTo(mx + u * 0.75, mb - u * 2.3); g.lineTo(mx + u * 1.5, mb); g.stroke()
  }
  // 3) clocher de Sainte-Marie
  const sx = w * (land ? 0.55 : 0.36), tw = u * (land ? 0.72 : 0.62)
  const sTop = h * (land ? 0.3 : 0.36), sTip = h * (land ? 0.085 : 0.19)
  steeple(g, sx, gY - u * 0.5, sTop, sTip, tw, 0.18)
  rec.perches.push([sx + tw * 0.6, sTop - tw * 0.55])
  // ruelles sombres entre les rangées
  g.fillStyle = '#0d1118'; g.fillRect(0, gY - u * 0.8, w, u * 0.81)
  // 4) rangée arrière
  {
    let x = -rnd(u * 0.5)
    while (x < w) {
      const s = 0.74, wd = u * s * rnd(0.85, 1.25)
      const kinds = ['gable', 'step', 'eaves'], kind = kinds[Math.floor(rnd(3))]
      if (!(Math.abs(x + wd / 2 - sx) < tw * 0.8 && kind !== 'eaves')) {
        const hf = lerp(0.65, 1.1, clamp(x / w)) * (land ? 1 : 1.12)
        house(g, { x, base: gY - u * 0.5, wd, fh: u * s * rnd(1.4, 2.1) * hf, kind, timber: kind !== 'step' && Math.random() < 0.6, haze: 0.42, u, s }, rec)
      }
      x += wd + rnd(u * 0.02, u * 0.12)
    }
  }
  // 5) rangée principale, face à la rue
  const occ = []
  {
    let x = -rnd(u * 0.3), orlokDone = false
    const oRange = land ? [0.7, 0.86] : [0.58, 0.84]
    while (x < w) {
      let wd = u * rnd(0.78, 1.12)
      const kinds = ['gable', 'gable', 'step', 'step', 'eaves']
      let kind = kinds[Math.floor(rnd(kinds.length))], orlok = false
      let hf = lerp(0.6, 1.08, clamp(x / w)) * (land ? 1 : 1.1)
      if (!orlokDone && (x + wd / 2) / w > oRange[0] && (x + wd / 2) / w < oRange[1]) {
        orlok = true; orlokDone = true; kind = 'gable'; wd = u * 1.25; hf *= 1.12
      }
      const r = house(g, { x, base: gY, wd, fh: u * rnd(1.35, 1.85) * hf, kind, timber: orlok || (kind !== 'step' && Math.random() < 0.7), orlok, haze: 0, u, s: 1 }, rec)
      occ.push(r)
      if (kind === 'gable' && Math.random() < 0.3 && !orlok) rec.perches.push([r.apex + u * 0.02, r.top - u * 0.02])
      x += wd + (Math.random() < 0.3 ? rnd(u * 0.05, u * 0.14) : 0)
    }
  }
  // les fenêtres de la rangée arrière cachées par la rangée principale ne s'allument pas
  rec.wins = rec.wins.filter((q) => {
    if (!q.haze) return true
    const cx = q.x + q.w / 2, cy = q.y + q.h / 2
    return !occ.some((r) => cx > r.x - 2 && cx < r.x + r.wd + 2 && cy > r.ft - (r.kind === 'eaves' ? r.gh * 0.9 : r.gh * (1 - Math.abs(cx - r.x - r.wd / 2) / (r.wd / 2))) - 3)
  })
  // la lumière décroît loin de la lune : la gauche reste dans l'ombre
  g.globalCompositeOperation = 'source-atop'
  const lg = g.createRadialGradient(L.M.x, L.M.y, 0, L.M.x, L.M.y, Math.max(w, h) * 1.05)
  lg.addColorStop(0, 'rgba(3,4,8,0)'); lg.addColorStop(0.35, 'rgba(3,4,8,0.05)'); lg.addColorStop(1, 'rgba(3,4,8,0.62)')
  g.fillStyle = lg; g.fillRect(0, 0, w, h)
  g.globalCompositeOperation = 'source-over'
  // 6) la rue pavée qui descend vers le spectateur
  const sg = g.createLinearGradient(0, gY, 0, h)
  sg.addColorStop(0, '#1a1f29'); sg.addColorStop(0.35, '#12161e'); sg.addColorStop(1, '#07090c')
  g.fillStyle = sg; g.fillRect(0, gY, w, h - gY)
  for (let y = gY + 2; y < h;) {
    const k = (y - gY) / (h - gY), rh = lerp(u * 0.045, u * 0.17, k), sw2 = rh * 1.7
    for (let x = -rnd(sw2); x < w; x += sw2 * rnd(0.85, 1.15)) {
      g.strokeStyle = `rgba(140,156,182,${0.09 * (1 - k * 0.6)})`; g.lineWidth = 1
      g.beginPath(); g.ellipse(x + sw2 / 2, y + rh * 0.5, sw2 * 0.42, rh * 0.4, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke()
      g.strokeStyle = 'rgba(0,0,0,0.35)'
      g.beginPath(); g.ellipse(x + sw2 / 2, y + rh * 0.5, sw2 * 0.44, rh * 0.42, 0, Math.PI * 0.1, Math.PI * 0.9); g.stroke()
    }
    y += rh
  }
  // flaques qui reflètent la lune
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 4; i++) {
    g.globalAlpha = 0.18
    dot(g, glow('120,140,170'), w * (land ? rnd(0.55, 0.9) : rnd(0.4, 0.9)), lerp(gY, h, rnd(0.25, 0.7)), u * rnd(0.3, 0.6))
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'
  const bs = g.createLinearGradient(0, gY, 0, gY + u * 0.3)
  bs.addColorStop(0, 'rgba(0,0,0,0.55)'); bs.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = bs; g.fillRect(0, gY, w, u * 0.3)
  // corbeaux perchés
  for (const [px, py] of rec.perches.slice(0, 3)) perchedCrow(g, px, py, u * 0.11, Math.random() < 0.5 ? 1 : -1)
  return { c, ...rec }
}

/** Premier plan : coin de maison tout proche avec enseigne de fer, cercueils et tonneau */
function wisborgFront(w, h, L) {
  const [c, g] = off(w, h)
  const { land, gY, u } = L
  // coin de maison à droite
  const x0 = w - u * (land ? 0.55 : 0.34), y0 = h * (land ? 0.28 : 0.46)
  g.fillStyle = '#05070a'
  g.beginPath(); g.moveTo(x0, h); g.lineTo(x0, y0 + u * 0.3); g.lineTo(x0 - u * 0.12, y0 + u * 0.3); g.lineTo(x0 + u * 0.1, y0); g.lineTo(w, y0 - u * 0.4); g.lineTo(w, h); g.fill()
  g.strokeStyle = 'rgba(110,125,150,0.16)'; g.lineWidth = 1.5
  g.beginPath(); g.moveTo(x0 + 0.5, h); g.lineTo(x0 + 0.5, y0 + u * 0.3)
  for (const k of [0.35, 0.62]) { const yy = lerp(y0, h, k); g.moveTo(x0, yy); g.lineTo(w, yy - u * 0.05) }
  g.moveTo(x0, lerp(y0, h, 0.62)); g.lineTo(w, lerp(y0, h, 0.38))
  g.stroke()
  // bras de fer forgé et enseigne muette qui pend
  const by = lerp(y0, h, 0.2)
  g.strokeStyle = '#05070a'; g.lineWidth = Math.max(1.5, u * 0.03)
  g.beginPath(); g.moveTo(x0, by); g.lineTo(x0 - u * 0.62, by)
  g.moveTo(x0, by + u * 0.25); g.lineTo(x0 - u * 0.35, by)
  g.moveTo(x0 - u * 0.15, by); g.bezierCurveTo(x0 - u * 0.25, by - u * 0.15, x0 - u * 0.4, by - u * 0.12, x0 - u * 0.42, by - u * 0.02)
  g.stroke()
  g.lineWidth = 1
  g.beginPath(); g.moveTo(x0 - u * 0.55, by); g.lineTo(x0 - u * 0.55, by + u * 0.12); g.moveTo(x0 - u * 0.2, by); g.lineTo(x0 - u * 0.2, by + u * 0.12); g.stroke()
  g.fillStyle = '#06080b'; g.fillRect(x0 - u * 0.6, by + u * 0.12, u * 0.46, u * 0.3)
  g.strokeStyle = 'rgba(150,165,190,0.18)'; g.strokeRect(x0 - u * 0.6, by + u * 0.12, u * 0.46, u * 0.3)
  // cercueils adossés au mur et tonneau, en bas à gauche
  const coffin = (cx, cy, ch, a) => {
    g.save(); g.translate(cx, cy); g.rotate(a)
    const cw = ch * 0.34
    g.beginPath(); g.moveTo(-cw * 0.32, -ch); g.lineTo(cw * 0.32, -ch); g.lineTo(cw * 0.5, -ch * 0.74); g.lineTo(cw * 0.36, 0); g.lineTo(-cw * 0.36, 0); g.lineTo(-cw * 0.5, -ch * 0.74); g.closePath()
    g.fillStyle = '#07090d'; g.fill()
    g.strokeStyle = 'rgba(160,175,200,0.2)'; g.lineWidth = 1
    g.beginPath(); g.moveTo(cw * 0.32, -ch); g.lineTo(cw * 0.5, -ch * 0.74); g.lineTo(cw * 0.36, 0); g.stroke()
    g.strokeStyle = 'rgba(160,175,200,0.12)'
    g.beginPath(); g.moveTo(0, -ch * 0.86); g.lineTo(0, -ch * 0.6); g.moveTo(-cw * 0.12, -ch * 0.78); g.lineTo(cw * 0.12, -ch * 0.78); g.stroke()
    g.restore()
  }
  const cb = gY + (h - gY) * 0.32
  coffin(u * 0.35, cb, u * 1.05, -0.12)
  coffin(u * 0.78, cb + u * 0.04, u * 0.95, 0.06)
  if (land) coffin(u * 1.18, cb + u * 0.02, u * 0.88, 0.14)
  g.fillStyle = '#06080b' // tonneau
  const bx = land ? u * 1.65 : u * 1.2, bh = u * 0.42
  g.beginPath(); g.ellipse(bx, cb - bh, u * 0.17, u * 0.05, 0, 0, TAU); g.fill()
  g.fillRect(bx - u * 0.18, cb - bh, u * 0.36, bh)
  g.strokeStyle = 'rgba(150,165,190,0.14)'; g.lineWidth = 1
  for (const k of [0.25, 0.75]) { g.beginPath(); g.moveTo(bx - u * 0.18, cb - bh * k); g.lineTo(bx + u * 0.18, cb - bh * k); g.stroke() }
  return c
}

/** Ciel : étoiles rares, lune pleine et son halo glacé */
function wisborgSky(w, h, M) {
  const [c, g] = off(w, h)
  g.fillStyle = '#c8d4e6'
  for (let i = 0; i < 90; i++) {
    const x = rnd(w), y = rnd(h * 0.6)
    if (Math.hypot(x - M.x, y - M.y) < M.r * 5) continue
    g.globalAlpha = rnd(0.15, 0.6) * (x / w * 0.7 + 0.3); g.fillRect(x, y, rnd(0.6, 1.5), rnd(0.6, 1.5))
  }
  g.globalAlpha = 1
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = 0.22; dot(g, glow('120,142,180'), M.x, M.y, M.r * 9)
  g.globalAlpha = 0.45; dot(g, glow('170,188,220'), M.x, M.y, M.r * 3.6)
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'
  g.strokeStyle = 'rgba(180,196,225,0.035)'; g.lineWidth = M.r * 0.6 // couronne lunaire
  g.beginPath(); g.arc(M.x, M.y, M.r * 2.4, 0, TAU); g.stroke()
  const mg = g.createRadialGradient(M.x - M.r * 0.25, M.y - M.r * 0.25, 0, M.x, M.y, M.r)
  mg.addColorStop(0, '#f1f4f8'); mg.addColorStop(0.75, '#d3dbe6'); mg.addColorStop(1, '#a9b5c6')
  g.fillStyle = mg; g.beginPath(); g.arc(M.x, M.y, M.r, 0, TAU); g.fill()
  g.save(); g.beginPath(); g.arc(M.x, M.y, M.r, 0, TAU); g.clip()
  const mare = glow('84,98,124') // mers lunaires, taches douces et irrégulières
  for (const [dx, dy, r, a] of [[-0.28, -0.22, 0.34, 0.5], [-0.05, -0.32, 0.22, 0.4], [0.18, -0.12, 0.26, 0.45], [0.26, 0.16, 0.3, 0.42], [-0.12, 0.3, 0.2, 0.3], [-0.45, 0.08, 0.2, 0.35], [0.05, 0.05, 0.16, 0.25], [0.38, -0.3, 0.14, 0.25]]) {
    g.globalAlpha = a; dot(g, mare, M.x + dx * M.r, M.y + dy * M.r, r * M.r * 1.5)
  }
  g.globalAlpha = 0.5; g.fillStyle = '#e6ecf3' // cratère rayonnant
  g.beginPath(); g.arc(M.x - 0.1 * M.r, M.y + 0.62 * M.r, M.r * 0.05, 0, TAU); g.fill()
  g.globalAlpha = 1
  g.restore()
  return c
}

/** Nuage sombre à liseré argenté */
function cloudSprite(cw, ch) {
  const [c, g] = off(cw, ch, 1)
  const dark = glow('16,21,32'), rim = glow('150,168,200')
  for (let i = 0; i < 46; i++) {
    const k = rnd(0.12, 0.88), x = cw * k, sp = 1 - Math.abs(k - 0.5) * 1.5
    const y = ch * (0.58 + rnd(-0.16, 0.12) * sp), r = ch * rnd(0.16, 0.32) * (0.5 + sp * 0.6)
    g.globalAlpha = 0.55; dot(g, dark, x, y, r)
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.045; dot(g, rim, x, y - r * 0.45, r * 0.8)
    g.globalCompositeOperation = 'source-over'
  }
  g.globalAlpha = 1
  return c
}

/** Bande de brume douce */
function fogSprite(fw, fh, a) {
  const [c, g] = off(fw, fh, 1)
  const s = glow('140,156,182')
  for (let i = 0; i < 70; i++) { g.globalAlpha = a * rnd(0.5, 1); dot(g, s, rnd(fw), fh * rnd(0.35, 0.65), fh * rnd(0.25, 0.5)) }
  g.globalAlpha = 1
  return c
}

/** Ombre de la main d'Orlok : avant-bras décharné, paume, doigts interminables, ongles crochus */
function drawHand(g, wx, wy, L, ang, curl, t, ex) {
  const d = [Math.cos(ang), Math.sin(ang)], nn = [-d[1], d[0]]
  const P = (a, b) => [wx + d[0] * a * L + nn[0] * b * L, wy + d[1] * a * L + nn[1] * b * L]
  const poly = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill() }
  // avant-bras décharné qui sort d'une manche en lambeaux
  poly([P(-0.95, -0.15 - ex), P(0.02, -0.12 - ex), P(0.02, 0.13 + ex), P(-0.95, 0.17 + ex)])
  g.beginPath(); g.arc(...P(-0.02, -0.1), (0.055 + ex) * L, 0, TAU); g.fill()
  g.beginPath(); g.moveTo(...P(-0.85, -0.17 - ex))
  for (let k = 0; k <= 6; k++) { const b = lerp(-0.2, 0.23, k / 6) + (ex > 0 ? ex : 0) * Math.sign(k - 3); g.lineTo(...P(-0.85 - (k % 2) * 0.13 - Math.sin(t * 0.03 + k) * 0.02, b)) }
  g.lineTo(...P(-2.4, 0.3 + ex)); g.lineTo(...P(-2.4, -0.26 - ex)); g.closePath(); g.fill()
  // dos de la main, long et osseux
  g.beginPath(); g.moveTo(...P(0, -0.13 - ex))
  g.quadraticCurveTo(...P(0.3, -0.2 - ex), ...P(0.6, -0.22 - ex))
  g.lineTo(...P(0.67, -0.07)); g.lineTo(...P(0.66, 0.08))
  g.lineTo(...P(0.58, 0.2 + ex))
  g.quadraticCurveTo(...P(0.3, 0.24 + ex), ...P(0, 0.14 + ex))
  g.closePath(); g.fill()
  g.lineCap = 'round'; g.lineJoin = 'round'
  const tips = []
  const F = [[0.58, -0.17, -0.17, 0.95], [0.65, -0.06, -0.06, 1.15], [0.65, 0.05, 0.05, 1.1], [0.58, 0.15, 0.15, 0.88]]
  F.forEach(([a, b, sp, len], i) => {
    let [x, y] = P(a, b)
    const wig = Math.sin(t * 0.045 + i * 1.3) * 0.12
    let an = ang + sp - curl * 0.12 + wig * 0.3
    const segs = [[0.46, 0.074, curl * 0.1], [0.34, 0.06, curl * 0.42 + wig], [0.25, 0.046, curl * 0.62 + wig * 0.6]]
    for (const [sl, sw, bend] of segs) {
      an -= bend
      const nx = x + Math.cos(an) * sl * len * L, ny = y + Math.sin(an) * sl * len * L
      g.lineWidth = (sw + ex * 2) * L
      g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke()
      g.beginPath(); g.arc(nx, ny, (sw * 0.6 + ex) * L, 0, TAU); g.fill() // jointure noueuse
      x = nx; y = ny
    }
    // ongle long et recourbé
    const na = an - curl * 0.4, nl = 0.19 * L, pw = (0.02 + ex) * L
    const px = -Math.sin(an), py = Math.cos(an)
    g.beginPath(); g.moveTo(x + px * pw, y + py * pw)
    g.quadraticCurveTo(x + Math.cos(an) * nl * 0.7, y + Math.sin(an) * nl * 0.7, x + Math.cos(na) * nl, y + Math.sin(na) * nl)
    g.lineTo(x - px * pw, y - py * pw); g.closePath(); g.fill()
    tips.push([x + Math.cos(na) * nl, y + Math.sin(na) * nl])
  })
  // pouce
  let [x, y] = P(0.25, 0.19), an = ang + 0.5 - curl * 0.2
  for (const [sl, sw] of [[0.3, 0.085], [0.24, 0.065]]) {
    const nx = x + Math.cos(an) * sl * L, ny = y + Math.sin(an) * sl * L
    g.lineWidth = (sw + ex * 2) * L; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke()
    x = nx; y = ny; an -= 0.35 + curl * 0.3
  }
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * 0.14 * L, y + Math.sin(an) * 0.14 * L); g.lineWidth = (0.03 + ex) * L; g.stroke()
  return tips
}

/** Silhouette d'Orlok à contre-jour dans la fenêtre : crâne allongé, épaules voûtées, doigts sur l'appui */
function orlokWindow(g, W, a, t) {
  const { x, y, w: ww, h: wh } = W
  g.save(); winPath(g, x, y, ww, wh, true); g.clip()
  // lumière blafarde derrière lui
  const lg = g.createLinearGradient(0, y, 0, y + wh)
  lg.addColorStop(0, `rgba(150,166,196,${0.5 * a})`); lg.addColorStop(1, `rgba(200,212,232,${0.72 * a})`)
  g.fillStyle = lg; g.fillRect(x, y, ww, wh)
  const cx = x + ww * 0.5 + Math.sin(t * 0.01) * ww * 0.03, b = y + wh
  g.fillStyle = `rgba(3,4,6,${Math.min(1, a * 1.3)})`
  g.beginPath()
  g.moveTo(x - 2, b); g.lineTo(x - 2, b - wh * 0.16)
  g.quadraticCurveTo(cx - ww * 0.3, b - wh * 0.4, cx - ww * 0.1, b - wh * 0.42)
  g.lineTo(cx - ww * 0.08, b - wh * 0.47)
  g.bezierCurveTo(cx - ww * 0.22, b - wh * 0.52, cx - ww * 0.2, b - wh * 0.86, cx, b - wh * 0.88)
  g.bezierCurveTo(cx + ww * 0.2, b - wh * 0.86, cx + ww * 0.22, b - wh * 0.52, cx + ww * 0.08, b - wh * 0.47)
  g.lineTo(cx + ww * 0.1, b - wh * 0.42)
  g.quadraticCurveTo(cx + ww * 0.3, b - wh * 0.4, x + ww + 2, b - wh * 0.16)
  g.lineTo(x + ww + 2, b); g.closePath(); g.fill()
  // oreilles en pointe
  for (const sd of [-1, 1]) {
    g.beginPath(); g.moveTo(cx + sd * ww * 0.15, b - wh * 0.62); g.lineTo(cx + sd * ww * 0.27, b - wh * 0.74); g.lineTo(cx + sd * ww * 0.16, b - wh * 0.7); g.fill()
  }
  // longs doigts posés sur l'appui
  g.strokeStyle = g.fillStyle; g.lineWidth = Math.max(1, ww * 0.035); g.lineCap = 'round'
  for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) {
    const fx = cx + sd * ww * (0.2 + k * 0.06)
    g.beginPath(); g.moveTo(fx, b); g.quadraticCurveTo(fx + sd * ww * 0.02, b - wh * 0.16, fx - sd * ww * 0.03, b - wh * (0.2 + (k % 2) * 0.04)); g.stroke()
  }
  // deux yeux pâles
  g.fillStyle = `rgba(225,232,242,${0.8 * a})`
  g.fillRect(cx - ww * 0.07, b - wh * 0.66, Math.max(1, ww * 0.04), Math.max(1, ww * 0.025))
  g.fillRect(cx + ww * 0.03, b - wh * 0.66, Math.max(1, ww * 0.04), Math.max(1, ww * 0.025))
  g.restore()
}

/** Rat de profil, queue qui ondule */
function drawRat(g, r, t) {
  const s = r.s, d = r.dir, bob = r.run ? Math.abs(Math.sin(t * 0.6 + r.p)) * s * 0.12 : 0
  const x = r.x, y = r.y - bob
  g.beginPath(); g.ellipse(x, y - s * 0.4, s, s * 0.42, d * 0.08, 0, TAU); g.fill()
  g.beginPath(); g.moveTo(x + d * s * 0.6, y - s * 0.66); g.lineTo(x + d * s * 1.55, y - s * 0.22); g.lineTo(x + d * s * 0.7, y - s * 0.08); g.fill()
  g.beginPath(); g.arc(x + d * s * 0.8, y - s * 0.66, s * 0.15, 0, TAU); g.fill()
  g.beginPath(); g.moveTo(x - d * s * 0.9, y - s * 0.32)
  g.quadraticCurveTo(x - d * s * 1.7, y - s * 0.1 + Math.sin(t * 0.3 + r.p) * s * 0.35, x - d * s * 2.5, y - s * 0.2 + Math.sin(t * 0.3 + r.p + 1) * s * 0.4)
  g.stroke()
}

/** Corbillard noir à panaches tiré par deux chevaux (unités : 100 = hauteur de la caisse) */
function drawHearse(g, t, lamp) {
  const legs = (hx, ph) => {
    for (const [lx, o] of [[-26, 0], [-17, 2.4], [18, 1.2], [27, 3.6]]) {
      const a = Math.sin(t * 0.32 + ph + o) * 0.38
      const kx = hx + lx + Math.sin(a) * 30, ky = -62 + Math.cos(a) * 30
      const b = a * 1.5 + (lx < 0 ? 0.15 : -0.25) * Math.max(0, Math.cos(t * 0.32 + ph + o))
      g.beginPath(); g.moveTo(hx + lx, -66); g.lineTo(kx, ky); g.lineTo(kx + Math.sin(b) * 31, Math.min(0, ky + Math.cos(b) * 31)); g.stroke()
    }
  }
  const horse = (hx0, ph) => {
    g.save(); g.translate(hx0, 0); g.scale(1.3, 1.3)
    const hx = 0
    g.beginPath(); g.ellipse(hx, -74, 37, 17, -0.04, 0, TAU); g.fill() // corps massif
    g.beginPath(); g.moveTo(hx + 16, -88) // encolure arquée et tête au chanfrein baissé
    g.quadraticCurveTo(hx + 38, -118, hx + 52, -127); g.lineTo(hx + 60, -123)
    g.lineTo(hx + 81, -99); g.quadraticCurveTo(hx + 84, -92, hx + 77, -90); g.lineTo(hx + 61, -100)
    g.quadraticCurveTo(hx + 48, -84, hx + 34, -62); g.closePath(); g.fill()
    g.beginPath(); g.ellipse(hx + 51, -136, 3.2, 10, -0.2, 0, TAU); g.fill() // panache funéraire
    g.beginPath(); g.moveTo(hx - 34, -80); g.quadraticCurveTo(hx - 50, -62, hx - 44, -34); g.lineTo(hx - 37, -36); g.quadraticCurveTo(hx - 40, -60, hx - 30, -70); g.fill()
    legs(hx, ph)
    g.restore()
  }
  g.lineCap = 'round'; g.lineWidth = 4.2
  g.fillStyle = '#05070a'; g.strokeStyle = '#05070a'
  horse(150, 1.4)
  g.fillStyle = '#020305'; g.strokeStyle = '#020305'
  horse(166, 0)
  // brancards
  g.lineWidth = 3; g.beginPath(); g.moveTo(20, -52); g.lineTo(130, -86); g.stroke()
  // caisse à ventre arrondi, toit et panaches aux coins
  g.beginPath(); g.moveTo(-86, -112); g.lineTo(16, -112); g.lineTo(22, -60); g.quadraticCurveTo(10, -36, -32, -38); g.quadraticCurveTo(-82, -36, -90, -60); g.closePath(); g.fill()
  g.fillRect(-94, -120, 116, 9)
  for (const px of [-88, -34, 16]) { g.beginPath(); g.moveTo(px - 4, -120); g.quadraticCurveTo(px - 10, -142, px, -156); g.quadraticCurveTo(px + 9, -140, px + 4, -120); g.fill() }
  // vitre de la caisse : une lueur blême
  g.fillStyle = 'rgba(120,135,160,0.35)'; g.fillRect(-64, -100, 36, 30)
  g.fillStyle = '#020305'; g.fillRect(-48, -100, 3, 30)
  // cocher voûté au haut-de-forme, fouet
  g.beginPath(); g.moveTo(14, -112); g.lineTo(24, -138); g.quadraticCurveTo(36, -146, 40, -132); g.lineTo(42, -112); g.fill()
  g.fillRect(22, -168, 16, 26); g.fillRect(17, -144, 26, 4)
  g.lineWidth = 1.5; g.beginPath(); g.moveTo(40, -128); g.quadraticCurveTo(80, -176, 130, -150); g.stroke()
  // roues à rayons qui tournent
  for (const [cx, r] of [[-58, 26], [6, 19]]) {
    g.lineWidth = 3.2; g.beginPath(); g.arc(cx, -r, r, 0, TAU); g.stroke()
    g.lineWidth = 1.6; g.beginPath()
    for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + t * 0.12 * (26 / r); g.moveTo(cx, -r); g.lineTo(cx + Math.cos(a) * r, -r + Math.sin(a) * r) }
    g.stroke()
  }
  // lanterne
  g.fillStyle = '#020305'; g.fillRect(19, -106, 8, 12)
  if (lamp) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; dot(g, lamp, 23, -100, 26); g.globalAlpha = 0.9; dot(g, lamp, 23, -100, 7); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }
}

/** Corbeau en vol, ailes qui battent */
function drawCrow(g, x, y, s, ph, d) {
  const f = Math.sin(ph)
  g.beginPath(); g.ellipse(x, y, s * 0.6, s * 0.18, 0, 0, TAU); g.fill()
  g.beginPath(); g.moveTo(x + d * s * 0.55, y - s * 0.05); g.lineTo(x + d * s * 0.85, y); g.lineTo(x + d * s * 0.55, y + s * 0.08); g.fill()
  g.beginPath(); g.moveTo(x - d * s * 0.5, y); g.lineTo(x - d * s * 0.95, y - s * 0.12); g.lineTo(x - d * s * 0.95, y + s * 0.14); g.fill()
  for (const k of [1, 0.7]) {
    g.beginPath(); g.moveTo(x - s * 0.2, y); g.quadraticCurveTo(x - d * s * 0.1, y - f * s * 0.9 * k, x - d * s * 0.5, y - f * s * 1.25 * k)
    g.lineTo(x + d * s * 0.05, y - f * s * 0.4 * k); g.lineTo(x + s * 0.2, y); g.fill()
  }
}

function nosferatuSetup(ctx, w, h) {
  const land = w > h
  const u = Math.min(h * 0.145, w * 0.26)
  const gY = h * (land ? 0.83 : 0.86)
  const M = { x: w * (land ? 0.7 : 0.8), y: h * (land ? 0.2 : 0.24), r: Math.min(w, h) * (land ? 0.062 : 0.085) }
  const L0 = { land, gY, u, M }
  const sky = wisborgSky(w, h, M)
  const town = wisborgTown(w, h, L0)
  const front = wisborgFront(w, h, L0)
  // masque des façades (demi-résolution) pour que l'ombre ne tombe que sur la ville
  const SW = Math.ceil(w * 0.75), SH = Math.ceil(h * 0.75)
  const [mask, mg] = off(SW, SH, 1)
  mg.drawImage(town.c, 0, 0, SW, SH)
  const [sb, sbg] = off(SW, SH, 1)
  // nuages devant la lune
  const cw0 = Math.min(w, h) * 0.75
  const clouds = Array.from({ length: 4 }, (_, i) => {
    const s = rnd(0.7, 1.15)
    return { c: cloudSprite(cw0 * s, cw0 * s * 0.32), x: rnd(-0.2, 1.1) * w + i * w * 0.3, y: M.y + rnd(-0.1, 0.12) * h, v: rnd(0.1, 0.22) }
  })
  clouds[0].x = M.x - clouds[0].c.W * 0.9 // un nuage s'approche déjà de la lune
  // brume : une bande entre les rangées, une au ras des pavés
  const fogs = [
    { c: fogSprite(Math.max(w, 600), u * 1.4, 0.05), y: gY - u * 1.05, v: 0.12, x: 0 },
    { c: fogSprite(Math.max(w, 600), u * 1.6, 0.06), y: gY - u * 0.5, v: -0.2, x: 0 },
    { c: fogSprite(Math.max(w, 600), u * 1.8, 0.07), y: gY + (h - gY) * 0.4 - u * 0.9, v: 0.32, x: 0 },
  ]
  // chandelles aux fenêtres : une bonne part allumée au départ
  const warm = glow('226,168,96'), pale = glow('190,206,232'), snowG = glow('215,224,238'), smokeS = glow('96,108,128')
  const wins = town.wins.filter(() => Math.random() < 0.42).map((q) => ({ ...q, lv: 1, st: 1, die: 0, p: rnd(TAU) }))
  const nLit = wins.length
  // fumées des cheminées
  const smoke = town.chims.slice(0, 5).flatMap((c) => Array.from({ length: 9 }, (_, i) => ({ c, age: i * 16 + rnd(8) })))
  // rats de la peste
  const yR = () => lerp(gY + u * 0.12, h - u * 0.05, Math.random() ** 0.8)
  const mkRat = (sw) => ({ x: rnd(w), y: yR(), dir: Math.random() < 0.5 ? -1 : 1, v: rnd(1.2, 2.6), s: u * rnd(0.055, 0.085), run: true, k: rnd(60), p: rnd(TAU), sw })
  const rats = Array.from({ length: land ? 46 : 30 }, () => mkRat(false))
  const flakes = Array.from({ length: land ? 140 : 100 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.25, 0.85), r: rnd(0.6, 2.2), p: rnd(TAU) }))
  const grain = grainLayer(0.07, false)
  // la main : trajectoire du poignet et taille selon l'orientation
  const HL = land ? h * 0.3 : w * 0.42
  const hStart = land ? [w * 1.2, h * 1.25] : [w * 1.4, h * 1.05], hEnd = land ? [w * 0.8, h * 0.74] : [w * 0.98, h * 0.7]
  const hAng = Math.PI + (land ? 0.62 : 0.6)
  const P = 1320
  let t = 0, tH = Math.round(P * 0.46) - 90 // à l'image figée, l'ombre est déjà posée sur la ville
  let flock = null, nextFlock = 260, hearse = null, nextHearse = 520, swarm = 0, nextSwarm = 900
  let orl = 0, orlT = 40, nextKill = 120, flick = 0, scratch = null
  return {
    draw(ctx, w, h) {
      t++; tH++
      ctx.clearRect(0, 0, w, h)
      // tremblement de pellicule
      const jx = Math.sin(t * 0.9) * 0.35 + (Math.random() - 0.5) * 0.5, jy = (Math.random() - 0.5) * 0.6
      ctx.save(); ctx.translate(jx, jy)
      put(ctx, sky, 0, 0)
      // nuages qui défilent devant la lune
      let cov = 0
      for (const c of clouds) {
        c.x -= c.v
        if (c.x < -c.c.W) { c.x = w + rnd(w * 0.1, w * 0.4); c.y = M.y + rnd(-0.1, 0.12) * h; c.v = rnd(0.1, 0.22) }
        ctx.globalAlpha = 0.92; put(ctx, c.c, c.x, c.y - c.c.H / 2)
        const dx = c.x + c.c.W / 2 - M.x, dy = c.y - M.y
        cov = Math.max(cov, clamp(1 - Math.hypot(dx / (c.c.W * 0.48), dy / (c.c.H * 0.6))))
      }
      ctx.globalAlpha = 1
      // vol de corbeaux qui traverse le ciel
      if (!flock && --nextFlock <= 0) {
        const d = Math.random() < 0.65 ? -1 : 1, y0 = h * (land ? rnd(0.22, 0.38) : rnd(0.28, 0.42))
        flock = { d, b: Array.from({ length: Math.floor(rnd(6, 11)) }, (_, i) => ({ x: (d < 0 ? w + 30 : -30) - d * (i * u * 0.35 + rnd(u * 0.4)), y: y0 + rnd(-u, u) * 0.6, p: rnd(TAU), s: u * rnd(0.11, 0.16) })) }
      }
      if (flock) {
        ctx.fillStyle = '#05070a'
        let alive = false
        for (const b of flock.b) {
          b.x += flock.d * 2.4; b.y += Math.sin(t * 0.05 + b.p) * 0.3; b.p += 0.42
          drawCrow(ctx, b.x, b.y, b.s, b.p, flock.d)
          if (b.x > -60 && b.x < w + 60) alive = true
        }
        if (!alive && t > 5) { flock = null; nextFlock = Math.round(rnd(420, 700)) }
      }
      // la ville
      put(ctx, town.c, 0, 0)
      const dim = 0.06 + cov * 0.22 + flick * 0.5
      ctx.fillStyle = `rgba(3,5,9,${dim})`; ctx.fillRect(0, 0, w, h)
      // fumées qui montent et partent vers la gauche
      for (const s of smoke) {
        s.age += 0.6
        if (s.age > 140) s.age -= 140
        const k = s.age / 140
        ctx.globalAlpha = 0.16 * Math.sin(k * Math.PI)
        dot(ctx, smokeS, s.c.x - s.age * 0.28 * s.c.s + Math.sin(s.age * 0.06) * 3, s.c.y - s.age * 0.45 * s.c.s, u * s.c.s * (0.08 + k * 0.32))
      }
      ctx.globalAlpha = 1
      // chandelles : vacillent, s'éteignent une à une, d'autres se rallument
      const on = wins.filter((q) => q.st === 1)
      if (--nextKill <= 0 && on.length) {
        on[Math.floor(rnd(on.length))].st = 2
        nextKill = Math.round(rnd(70, 160))
      }
      if (on.length < nLit * 0.55 && Math.random() < 0.03) {
        const offW = wins.filter((q) => q.st === 0)
        if (offW.length) offW[Math.floor(rnd(offW.length))].st = 3
      }
      ctx.globalCompositeOperation = 'lighter'
      for (const q of wins) {
        if (q.st === 2) { q.lv -= 0.03 + (Math.random() < 0.3 ? 0.08 : 0); if (q.lv <= 0) { q.lv = 0; q.st = 0 } }
        else if (q.st === 3) { q.lv += 0.02; if (q.lv >= 1) { q.lv = 1; q.st = 1 } }
        if (q.lv <= 0) continue
        const fl = 0.78 + Math.sin(t * 0.21 + q.p) * 0.08 + Math.sin(t * 0.53 + q.p * 2) * 0.06 + (Math.random() - 0.5) * 0.08
        const a = q.lv * fl * (1 - q.haze * 0.5)
        ctx.globalAlpha = a * 0.75
        ctx.fillStyle = 'rgb(150,98,46)'
        winPath(ctx, q.x, q.y, q.w, q.h, q.arch); ctx.fill()
        ctx.globalAlpha = a * 0.5; dot(ctx, warm, q.x + q.w / 2, q.y + q.h * 0.62, q.h * 0.55)
        ctx.globalAlpha = a * 0.16; dot(ctx, warm, q.x + q.w / 2, q.y + q.h / 2, q.h * 2.4)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // Orlok apparaît à la fenêtre de la maison abandonnée
      if (town.orlok) {
        if (--orlT <= 0 && orl === 0) { orl = 1; orlT = 0 }
        if (orl) {
          orl++
          const a = orl < 70 ? orl / 70 : orl > 300 ? 1 - (orl - 300) / 80 : 1
          if (orl > 380) { orl = 0; orlT = Math.round(rnd(520, 900)) }
          else {
            orlokWindow(ctx, town.orlok, clamp(a) * (0.85 + Math.random() * 0.15), t)
            ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(a) * 0.22
            dot(ctx, pale, town.orlok.x + town.orlok.w / 2, town.orlok.y + town.orlok.h / 2, town.orlok.h * 1.4)
            ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
          }
        }
      }
      // l'ombre de la main d'Orlok glisse sur les façades
      const ph = (tH % P) / P
      let hA = 0, hk = 0, grasp = 0
      if (ph < 0.48) { hk = ease(ph / 0.48); hA = clamp(ph / 0.12) }
      else if (ph < 0.66) { hk = 1; hA = 1; grasp = ease((ph - 0.48) / 0.18) }
      else if (ph < 0.8) { const k = ease((ph - 0.66) / 0.14); hk = 1 - k * 0.5; hA = 1 - k; grasp = 1 - k }
      if (hA > 0.01) {
        const wx = lerp(hStart[0], hEnd[0], hk) + Math.sin(tH * 0.011) * u * 0.15
        const wy = lerp(hStart[1], hEnd[1], hk) + Math.sin(tH * 0.017) * u * 0.1
        const curl = 0.3 + grasp * 0.55 + Math.sin(tH * 0.03) * 0.08
        const an = hAng + Math.sin(tH * 0.008) * 0.05 - grasp * 0.06
        sbg.setTransform(0.75, 0, 0, 0.75, 0, 0)
        sbg.globalCompositeOperation = 'source-over'
        sbg.clearRect(0, 0, w, h)
        sbg.fillStyle = '#000'; sbg.strokeStyle = '#000'
        sbg.globalAlpha = 0.25; drawHand(sbg, wx + u * 0.03, wy + u * 0.02, HL * 1.01, an, curl, tH, 0.01)
        sbg.globalAlpha = 1
        const tips = drawHand(sbg, wx, wy, HL, an, curl, tH, 0)
        ctx.globalAlpha = hA * 0.4 // l'ombre se devine aussi dans la brume du ciel
        ctx.drawImage(sb, 0, 0, w, h)
        sbg.globalCompositeOperation = 'destination-in'
        sbg.setTransform(1, 0, 0, 1, 0, 0)
        sbg.drawImage(mask, 0, 0)
        ctx.globalAlpha = hA * 0.55
        ctx.drawImage(sb, 0, 0, w, h)
        ctx.globalAlpha = 1
        // les chandelles touchées par l'ombre s'éteignent
        if (hA > 0.6) {
          for (const q of wins) if (q.st === 1) {
            for (const [tx, ty] of tips) if (Math.abs(q.x - tx) < HL * 0.14 && Math.abs(q.y - ty) < HL * 0.14) { q.st = 2; break }
          }
        }
      }
      // brume
      for (const f of fogs.slice(0, 2)) {
        f.x = (f.x + f.v + f.c.W) % f.c.W
        put(ctx, f.c, f.x - f.c.W, f.y); put(ctx, f.c, f.x, f.y)
      }
      // rats qui grouillent dans la rue
      if (--nextSwarm <= 0 && !swarm) {
        swarm = 1; nextSwarm = Math.round(rnd(1000, 1500))
        const d = Math.random() < 0.5 ? -1 : 1
        for (let i = 0; i < (land ? 55 : 35); i++) rats.push({ ...mkRat(true), x: (d > 0 ? -20 : w + 20) - d * rnd(w * 0.5), dir: d, v: rnd(2.4, 3.8) })
      }
      ctx.fillStyle = '#040508'; ctx.strokeStyle = '#040508'; ctx.lineWidth = Math.max(0.8, u * 0.012); ctx.lineCap = 'round'
      for (let i = rats.length - 1; i >= 0; i--) {
        const r = rats[i]
        if (hearse) { // ils s'écartent du corbillard
          const dx = r.x - (hearse.x + hearse.d * hearse.s * 0.6)
          if (Math.abs(dx) < hearse.s * 2.2 && Math.abs(r.y - hearse.y) < hearse.s * 0.6) { r.dir = Math.sign(dx) || 1; r.run = true; r.k = 30; r.y += (r.y > hearse.y ? 1 : -1) * 0.8 }
        }
        if (--r.k <= 0) { r.run = r.sw || Math.random() < 0.7; r.k = r.run ? rnd(40, 160) : rnd(15, 60); if (!r.sw && Math.random() < 0.25) r.dir *= -1 }
        if (r.run) r.x += r.dir * r.v * (r.sw ? 1 : 0.8)
        if (r.x < -40 || r.x > w + 40) {
          if (r.sw) { rats.splice(i, 1); continue }
          r.x = r.dir > 0 ? -30 : w + 30; r.y = yR()
        }
        drawRat(ctx, r, t)
      }
      if (swarm && !rats.some((r) => r.sw)) swarm = 0
      // le corbillard noir traverse la rue
      if (!hearse && --nextHearse <= 0) {
        const d = Math.random() < 0.5 ? -1 : 1, s = u * (land ? 0.95 : 0.8)
        hearse = { d, s, x: d > 0 ? -s * 2 : w + s * 2, y: gY + (h - gY) * 0.5 }
      }
      if (hearse) {
        hearse.x += hearse.d * 1.9
        ctx.save(); ctx.translate(hearse.x, hearse.y + Math.abs(Math.sin(t * 0.32)) * 0.8); ctx.scale(hearse.d * hearse.s / 100, hearse.s / 100)
        drawHearse(ctx, t, warm)
        ctx.restore()
        if ((hearse.d > 0 && hearse.x > w + hearse.s * 2.2) || (hearse.d < 0 && hearse.x < -hearse.s * 2.2)) { hearse = null; nextHearse = Math.round(rnd(1300, 2000)) }
      }
      put(ctx, front, 0, 0)
      // brume au ras des pavés, devant tout
      const f2 = fogs[2]
      f2.x = (f2.x + f2.v + f2.c.W) % f2.c.W
      put(ctx, f2.c, f2.x - f2.c.W, f2.y); put(ctx, f2.c, f2.x, f2.y)
      // neige fine, presque de la cendre
      ctx.globalCompositeOperation = 'lighter'
      for (const f of flakes) {
        f.y += f.v; f.x += Math.sin(t * 0.012 + f.p) * 0.3 - 0.12
        if (f.y > h) { f.y = -4; f.x = rnd(w) }
        if (f.x < -4) f.x = w + 2
        ctx.globalAlpha = 0.42; dot(ctx, snowG, f.x, f.y, f.r * 2)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      ctx.restore()
      // pellicule : papillotement, rayures, poussières
      flick = flick * 0.7 + Math.random() * 0.3 * 0.06
      if (Math.random() < 0.006) { ctx.fillStyle = 'rgba(180,195,220,0.035)'; ctx.fillRect(0, 0, w, h) }
      if (!scratch && Math.random() < 0.012) scratch = { x: rnd(w * 0.2, w), l: Math.floor(rnd(3, 9)), a: rnd(0.08, 0.18), lt: Math.random() < 0.6 }
      if (scratch) {
        ctx.strokeStyle = scratch.lt ? `rgba(200,210,226,${scratch.a})` : `rgba(0,0,0,${scratch.a * 2})`; ctx.lineWidth = 1
        ctx.beginPath(); ctx.moveTo(scratch.x, 0); ctx.lineTo(scratch.x + rnd(-2, 2), h); ctx.stroke()
        scratch.x += rnd(-1.5, 1.5)
        if (--scratch.l <= 0) scratch = null
      }
      if (Math.random() < 0.3) {
        ctx.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.5)' : 'rgba(200,210,226,0.25)'
        const x = rnd(w), y = rnd(h), r = rnd(0.6, 2.2)
        ctx.beginPath(); ctx.ellipse(x, y, r, r * rnd(0.4, 1.4), rnd(TAU), 0, TAU); ctx.fill()
      }
      grain(ctx, w, h)
    },
  }
}

export function renderN1(theme, animations) {
  switch (theme) {
    case 'nosferatu':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="n1-nosferatu-sky" />
          <CanvasLayer animate={animations} setup={nosferatuSetup} />
          <div className="n1-nosferatu-vignette" />
        </div>
      )
    default:
      return null
  }
}
