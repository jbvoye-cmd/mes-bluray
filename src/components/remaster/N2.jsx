import CanvasLayer from '../CanvasLayer'
import { glow, dot, grainLayer } from '../ThemeBackdrop8'
import './n2.css'

// Nouveaux thèmes, lot N2 : Terminator 2 : Le Jugement dernier (1991)

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)
const ease = (k) => k * k * (3 - 2 * k)

/** Canvas hors écran (taille CSS) + son contexte */
function mk(w, h) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d')]
}

// ═════════════ Terminator 2 : l'aciérie finale ═════════════
// Nuit bleu acier, poche de coulée qui verse la fonte orange dans la cuve, étincelles et vapeur,
// le T-1000 en gouttes de mercure qui se rejoignent sur la passerelle, les yeux rouges d'un
// endosquelette dans l'ombre, et de temps en temps la main qui s'enfonce dans la fonte, pouce levé.

/** Disposition selon l'orientation */
function t2Layout(w, h) {
  const land = w > h
  const S = Math.min(w, h)
  return land
    ? { land, S, poolY: h * 0.8, poolX0: w * 0.44, deckY: h * 0.85, lx: w * 0.8, ly: h * 0.25, L: h * 0.2, beamY: h * 0.075,
      handX: w * 0.8, handH: h * 0.22, eyeX: w * 0.93, eyeY: h * 0.5, chains: [[0.405, 0.42], [0.555, 0.3], [0.97, 0.5]],
      merc: [w * 0.31, h * 0.3, w * 0.32, h * 0.18], walkY: h * 0.47, walk: [w * 0.3, w * 0.64] }
    : { land, S, poolY: h * 0.84, poolX0: w * 0.36, deckY: h * 0.885, lx: w * 0.7, ly: h * 0.22, L: w * 0.24, beamY: h * 0.08,
      handX: w * 0.84, handH: h * 0.13, eyeX: w * 0.9, eyeY: h * 0.56, chains: [[0.13, 0.36], [0.95, 0.42]],
      merc: [w * 0.2, h * 0.4, w * 0.44, h * 0.11], walkY: h * 0.5, walk: [w * 0.22, w * 0.62] }
}

/** Grande poutre en I verticale, liseré orange côté cuve */
function iColumn(g, x, y0, y1, cw, col, rim, rimSide) {
  g.fillStyle = col
  g.fillRect(x - cw / 2, y0, cw, y1 - y0)
  g.fillStyle = 'rgba(0,0,0,0.35)' // âme en retrait
  g.fillRect(x - cw * 0.3, y0, cw * 0.6, y1 - y0)
  g.fillStyle = 'rgba(120,160,210,0.06)' // arête froide (lune)
  g.fillRect(x - cw / 2 * rimSide - (rimSide > 0 ? 0 : 0), y0, 1.2, y1 - y0)
  if (rim > 0) { // reflet de la fonte, plus fort en bas
    const gr = g.createLinearGradient(0, y0, 0, y1)
    gr.addColorStop(0, 'rgba(255,110,30,0)'); gr.addColorStop(0.55, `rgba(255,110,30,${rim * 0.35})`); gr.addColorStop(1, `rgba(255,150,60,${rim})`)
    g.fillStyle = gr
    g.fillRect(rimSide > 0 ? x + cw / 2 - 2 : x - cw / 2, y0, 2, y1 - y0)
  }
  g.fillStyle = 'rgba(150,175,205,0.12)' // rivets
  for (let y = y0 + 20; y < y1; y += 46) for (const dx of [-0.38, 0.38]) { g.beginPath(); g.arc(x + dx * cw, y, 1.3, 0, TAU); g.fill() }
  // goussets horizontaux
  g.fillStyle = 'rgba(0,0,0,0.4)'
  for (let y = y0 + 60; y < y1; y += 140) g.fillRect(x - cw * 0.6, y, cw * 1.2, 4)
}

/** Ferme de toit en treillis (Warren) */
function truss(g, x0, x1, y0, y1, step, col, lw) {
  g.strokeStyle = col; g.lineWidth = lw
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.moveTo(x0, y1); g.lineTo(x1, y1)
  let up = true
  for (let x = x0; x < x1; x += step) { g.moveTo(x, up ? y0 : y1); g.lineTo(x + step, up ? y1 : y0); up = !up }
  for (let x = x0; x < x1; x += step * 2) { g.moveTo(x, y0); g.lineTo(x, y1) }
  g.stroke()
}

/** Décor statique : murs, verrières, colonnes, ferme de toit, pont roulant, passerelle, tuyaux */
function t2Hall(w, h, P) {
  const [c, g] = mk(w, h)
  const { S, land } = P
  // bardage du mur du fond (tôle ondulée, à peine visible)
  g.fillStyle = 'rgba(110,150,200,0.035)'
  for (let x = 0; x < w; x += 9) g.fillRect(x, h * 0.14, 1, h * 0.7)
  // verrières hautes (à droite, la zone haut-gauche reste sombre)
  const wy0 = h * 0.16, wy1 = h * (land ? 0.36 : 0.32)
  const ww = S * 0.075
  for (let x = w * (land ? 0.42 : 0.3); x < w - ww * 0.5; x += ww * 1.35) {
    const a = 0.05 + 0.1 * clamp((x / w - 0.35) * 1.8)
    g.fillStyle = `rgba(80,140,210,${a})`
    g.fillRect(x, wy0, ww, wy1 - wy0)
    g.fillStyle = '#04080e' // meneaux
    for (let i = 1; i < 4; i++) g.fillRect(x, wy0 + ((wy1 - wy0) * i) / 4, ww, 2)
    g.fillRect(x + ww / 2 - 1, wy0, 2, wy1 - wy0)
    g.fillStyle = 'rgba(2,4,8,0.9)' // carreaux cassés / encrassés
    for (let i = 0; i < 3; i++) if (Math.random() < 0.6) g.fillRect(x + (Math.random() < 0.5 ? 0 : ww / 2 + 1), wy0 + ((wy1 - wy0) * ((rnd(4)) | 0)) / 4 + 2, ww / 2 - 1, (wy1 - wy0) / 4 - 2)
  }
  // rais de lumière lunaire qui descendent en diagonale
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < (land ? 4 : 3); i++) {
    const x = w * (land ? 0.5 + i * 0.13 : 0.4 + i * 0.2)
    const gr = g.createLinearGradient(x, wy0, x - h * 0.3, h * 0.85)
    gr.addColorStop(0, 'rgba(90,150,230,0.07)'); gr.addColorStop(1, 'rgba(90,150,230,0)')
    g.fillStyle = gr
    g.beginPath(); g.moveTo(x, wy0); g.lineTo(x + ww, wy0); g.lineTo(x + ww - h * 0.32, h * 0.85); g.lineTo(x - h * 0.4, h * 0.85); g.fill()
  }
  g.globalCompositeOperation = 'source-over'
  // colonnes lointaines (brume bleue)
  for (const fx of land ? [0.22, 0.6, 0.72, 0.88] : [0.18, 0.58, 0.82]) iColumn(g, w * fx, h * 0.1, h * 0.86, S * 0.03, '#0b1524', 0.35 * clamp(fx * 1.3), -1)
  // tuyauteries horizontales le long du mur
  for (const [y, r] of [[0.39, 0.012], [0.415, 0.007]]) {
    const py = h * y, pr = S * r
    g.fillStyle = '#08101b'; g.fillRect(w * 0.2, py - pr, w, pr * 2)
    g.fillStyle = 'rgba(140,180,230,0.1)'; g.fillRect(w * 0.2, py - pr, w, 1.2)
    g.fillStyle = 'rgba(255,120,40,0.18)'; g.fillRect(w * 0.4, py + pr - 1.5, w, 1.5)
    g.fillStyle = '#050a12'
    for (let x = w * 0.22; x < w; x += S * 0.16) g.fillRect(x, py - pr * 1.35, pr * 0.8, pr * 2.7) // brides
  }
  // ferme de toit (deux plans)
  truss(g, -20, w + 20, h * 0.035, h * 0.11, S * 0.07, '#0a1220', Math.max(1.5, S * 0.004))
  truss(g, -20, w + 20, h * 0.0, h * 0.05, S * 0.05, '#05090f', Math.max(2, S * 0.006))
  // poutre du pont roulant
  const by = P.beamY, bh = S * 0.035
  g.fillStyle = '#04070c'; g.fillRect(w * (land ? 0.4 : 0.25), by, w, bh)
  g.fillStyle = 'rgba(255,120,40,0.28)'; g.fillRect(w * (land ? 0.4 : 0.25), by + bh - 2, w, 2) // dessous éclairé par la fonte
  g.fillStyle = 'rgba(140,180,230,0.1)'; g.fillRect(w * (land ? 0.4 : 0.25), by, w, 1)
  g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 1
  for (let x = w * (land ? 0.4 : 0.25); x < w; x += bh * 1.2) { g.beginPath(); g.moveTo(x, by + 2); g.lineTo(x + bh * 0.6, by + bh - 2); g.lineTo(x + bh * 1.2, by + 2); g.stroke() }
  // chariot du pont roulant au-dessus de la poche
  const tw = P.L * 0.9
  g.fillStyle = '#060a11'; g.fillRect(P.lx - tw / 2, by + bh, tw, P.L * 0.22)
  g.fillStyle = 'rgba(255,130,50,0.25)'; g.fillRect(P.lx - tw / 2, by + bh + P.L * 0.22 - 2, tw, 2)
  g.fillStyle = '#0b121c'
  for (const dx of [-0.32, 0.32]) { g.beginPath(); g.arc(P.lx + dx * tw, by + bh * 0.5, bh * 0.45, 0, TAU); g.fill() } // galets
  // passerelle suspendue (caillebotis, garde-corps), éclairée par-dessous
  const [wx0, wx1] = P.walk, wy = P.walkY, th = S * 0.022
  g.fillStyle = '#05090f'; g.fillRect(wx0, wy, wx1 - wx0, th)
  g.fillStyle = 'rgba(255,120,40,0.35)'; g.fillRect(wx0, wy + th - 2, wx1 - wx0, 2)
  g.strokeStyle = '#05090f'; g.lineWidth = Math.max(1.5, S * 0.004)
  const rh = S * 0.06
  g.beginPath()
  g.moveTo(wx0, wy - rh); g.lineTo(wx1, wy - rh); g.moveTo(wx0, wy - rh * 0.5); g.lineTo(wx1, wy - rh * 0.5)
  for (let x = wx0; x <= wx1; x += S * 0.045) { g.moveTo(x, wy); g.lineTo(x, wy - rh) }
  // treillis sous la passerelle + suspentes vers le toit
  for (let x = wx0; x < wx1; x += S * 0.04) { g.moveTo(x, wy + th); g.lineTo(x + S * 0.02, wy + th * 2.2); g.lineTo(x + S * 0.04, wy + th) }
  g.moveTo(wx0, wy + th * 2.2); g.lineTo(wx1, wy + th * 2.2)
  for (const x of [wx0 + S * 0.02, wx1 - S * 0.02]) { g.moveTo(x, wy - rh); g.lineTo(x, h * 0.11) }
  g.stroke()
  g.strokeStyle = 'rgba(255,130,50,0.22)'; g.lineWidth = 1 // reflets de la fonte sur les lisses
  g.beginPath(); g.moveTo(wx0, wy - rh + 1.5); g.lineTo(wx1, wy - rh + 1.5); g.moveTo(wx0, wy - rh * 0.5 + 1.5); g.lineTo(wx1, wy - rh * 0.5 + 1.5); g.stroke()
  // escalier qui descend de la passerelle vers le caillebotis
  const sx0 = wx0, sy0 = wy + th, sx1 = wx0 - S * (land ? 0.16 : 0.12), sy1 = P.deckY
  g.strokeStyle = '#04070c'; g.lineWidth = Math.max(2, S * 0.006)
  g.beginPath(); g.moveTo(sx0, sy0); g.lineTo(sx1, sy1); g.moveTo(sx0 + S * 0.03, sy0); g.lineTo(sx1 + S * 0.03, sy1); g.stroke()
  g.lineWidth = Math.max(1.5, S * 0.004)
  const n = 14
  g.beginPath()
  for (let i = 1; i < n; i++) { const k = i / n; g.moveTo(sx0 + (sx1 - sx0) * k, sy0 + (sy1 - sy0) * k); g.lineTo(sx0 + (sx1 - sx0) * k + S * 0.03, sy0 + (sy1 - sy0) * k) }
  g.moveTo(sx0, sy0 - rh); g.lineTo(sx1, sy1 - rh) // main courante
  g.stroke()
  // grande colonne de premier plan à droite (cache l'endosquelette)
  iColumn(g, w * (land ? 0.985 : 0.985), 0, h, S * 0.07, '#03060a', 0.9, -1)
  return c
}

/** Poche de coulée (dessinée centrée sur ses tourillons) */
function ladleSprite(L) {
  const u = L / 100, W = L * 1.6, H = L * 1.4
  const [c, g] = mk(W, H)
  const ox = W / 2, oy = H * 0.42
  const P = (x, y) => [ox + x * u, oy + y * u]
  g.beginPath()
  g.moveTo(...P(-46, -38)); g.lineTo(...P(46, -38)); g.lineTo(...P(36, 40))
  g.quadraticCurveTo(...P(33, 52), ...P(20, 52)); g.lineTo(...P(-20, 52)); g.quadraticCurveTo(...P(-33, 52), ...P(-36, 40)); g.closePath()
  const gr = g.createLinearGradient(0, oy - 38 * u, 0, oy + 52 * u)
  gr.addColorStop(0, '#1a2638'); gr.addColorStop(0.5, '#121a26'); gr.addColorStop(0.85, '#2a1810'); gr.addColorStop(1, '#5a2408')
  g.fillStyle = gr; g.fill()
  g.save(); g.clip()
  // cerclages et renforts
  g.fillStyle = 'rgba(0,0,0,0.45)'
  for (const y of [-6, 22]) g.fillRect(ox - 50 * u, oy + y * u, 100 * u, 5 * u)
  g.fillStyle = 'rgba(255,140,60,0.3)'
  for (const y of [-1, 27]) g.fillRect(ox - 50 * u, oy + y * u, 100 * u, 1.2 * u)
  g.fillStyle = 'rgba(0,0,0,0.18)'
  for (const x of [-22, 0, 22]) g.fillRect(ox + (x - 2) * u, oy - 38 * u, 4 * u, 92 * u)
  // croûte de laitier coulée sur les flancs
  g.fillStyle = 'rgba(60,40,30,0.4)'
  for (let i = 0; i < 7; i++) { const x = rnd(-40, 30); g.beginPath(); g.ellipse(ox + x * u, oy + rnd(-36, -10) * u, rnd(2, 4) * u, rnd(8, 20) * u, 0, 0, TAU); g.fill() }
  // flanc droit éclairé par la cuve
  const rg = g.createLinearGradient(ox + 20 * u, 0, ox + 46 * u, 0)
  rg.addColorStop(0, 'rgba(255,120,40,0)'); rg.addColorStop(1, 'rgba(255,120,40,0.28)')
  g.fillStyle = rg; g.fillRect(ox, oy - 40 * u, 50 * u, 95 * u)
  g.restore()
  // lèvre et bec verseur
  g.fillStyle = '#0d141e'
  g.fillRect(ox - 50 * u, oy - 46 * u, 100 * u, 9 * u)
  g.beginPath(); g.moveTo(...P(-50, -46)); g.lineTo(...P(-66, -50)); g.lineTo(...P(-64, -45)); g.lineTo(...P(-50, -37)); g.fill()
  g.fillStyle = 'rgba(140,180,230,0.25)'; g.fillRect(ox - 50 * u, oy - 46 * u, 100 * u, 1.2 * u)
  // tourillons
  for (const sx of [-1, 1]) {
    g.fillStyle = '#0a1018'; g.beginPath(); g.arc(ox + sx * 50 * u, oy, 7 * u, 0, TAU); g.fill()
    g.fillStyle = 'rgba(255,140,60,0.35)'; g.beginPath(); g.arc(ox + sx * 50 * u, oy, 7 * u, 0.2, 1.6); g.lineTo(ox + sx * 50 * u, oy); g.fill()
  }
  return { c, ox, oy, u }
}

/** Avant-bras et poing levé, pouce dressé (silhouette carbonisée) */
function handSprite(H) {
  const u = H / 160, W = u * 70
  const [c, g] = mk(W, H)
  const x0 = W / 2
  const shape = () => {
    g.beginPath()
    g.moveTo(x0 - 11 * u, H); g.lineTo(x0 - 13 * u, 70 * u); g.lineTo(x0 + 13 * u, 70 * u); g.lineTo(x0 + 12 * u, H); g.closePath() // avant-bras
    g.roundRect(x0 - 17 * u, 34 * u, 34 * u, 40 * u, 9 * u) // poing
    g.roundRect(x0 - 17 * u, 6 * u, 11 * u, 40 * u, 5.5 * u) // pouce dressé
    g.fill()
  }
  g.fillStyle = 'rgba(255,150,60,0.9)'; g.save(); g.translate(1.6 * u, 1.2 * u); shape(); g.restore() // liseré de fonte
  g.fillStyle = '#140c08'; shape()
  // doigts repliés et articulations
  g.strokeStyle = 'rgba(255,120,50,0.35)'; g.lineWidth = Math.max(1, u * 1.2)
  g.beginPath()
  for (let i = 1; i < 4; i++) { g.moveTo(x0 - 4 * u, 34 * u + i * 9.5 * u); g.lineTo(x0 + 15 * u, 34 * u + i * 9.5 * u) }
  g.moveTo(x0 - 6 * u, 40 * u); g.lineTo(x0 - 6 * u, 70 * u)
  g.stroke()
  // éclats de chrome (l'endosquelette apparaît sous la peau)
  g.fillStyle = 'rgba(170,200,235,0.35)'
  g.fillRect(x0 + 3 * u, 90 * u, 2 * u, 40 * u); g.fillRect(x0 - 8 * u, 100 * u, 1.5 * u, 30 * u)
  return { c, W }
}

/** Crâne d'endosquelette à peine sorti de l'ombre */
function skullSprite(s) {
  const [c, g] = mk(s, s * 1.2)
  const cx = s / 2
  g.fillStyle = '#05080d'
  g.beginPath(); g.ellipse(cx, s * 0.42, s * 0.36, s * 0.4, 0, 0, TAU); g.fill()
  g.beginPath(); g.moveTo(cx - s * 0.3, s * 0.62); g.lineTo(cx + s * 0.3, s * 0.62); g.lineTo(cx + s * 0.2, s * 1.02); g.lineTo(cx - s * 0.2, s * 1.02); g.fill()
  g.strokeStyle = 'rgba(150,185,230,0.7)'; g.lineWidth = Math.max(1, s * 0.03)
  g.beginPath(); g.ellipse(cx, s * 0.42, s * 0.36, s * 0.4, 0, Math.PI * 1.05, Math.PI * 1.75); g.stroke() // reflet du dôme
  g.strokeStyle = 'rgba(255,130,60,0.45)' // reflet de la fonte sur la joue droite
  g.beginPath(); g.ellipse(cx, s * 0.42, s * 0.36, s * 0.4, 0, -0.2, 0.9); g.stroke()
  g.strokeStyle = 'rgba(140,175,220,0.45)'
  g.beginPath()
  g.moveTo(cx - s * 0.28, s * 0.42); g.quadraticCurveTo(cx, s * 0.36, cx + s * 0.28, s * 0.42) // arcade
  g.moveTo(cx - s * 0.03, s * 0.6); g.lineTo(cx, s * 0.7); g.lineTo(cx + s * 0.03, s * 0.6) // cavité nasale
  g.moveTo(cx - s * 0.3, s * 0.62); g.lineTo(cx - s * 0.22, s * 0.74) // pommettes
  g.moveTo(cx + s * 0.3, s * 0.62); g.lineTo(cx + s * 0.22, s * 0.74)
  for (let i = -3; i <= 3; i++) { g.moveTo(cx + i * s * 0.045, s * 0.84); g.lineTo(cx + i * s * 0.045, s * 0.96) } // dents
  g.moveTo(cx - s * 0.17, s * 0.84); g.lineTo(cx + s * 0.17, s * 0.84)
  g.stroke()
  g.fillStyle = '#000'
  for (const dx of [-1, 1]) { g.beginPath(); g.ellipse(cx + dx * s * 0.14, s * 0.52, s * 0.09, s * 0.07, dx * 0.2, 0, TAU); g.fill() } // orbites
  return c
}

/** Croûte de laitier qui dérive sur la fonte : nappes sombres floues, étirées par la perspective, et veines chaudes */
function crustSprite(W, H) {
  const [c, g] = mk(W, H)
  const dark = glow('40,8,0'), hot = glow('255,200,110')
  for (let i = 0; i < W * H / 260; i++) {
    const y = rnd(H) ** 1.15 / H ** 0.15, k = 0.35 + (y / H) * 1.1 // plus grand vers le premier plan
    const x = rnd(W), r = rnd(14, 46) * k
    g.globalAlpha = rnd(0.35, 0.8)
    g.drawImage(dark, x - r * 1.6, y - r * 0.32, r * 3.2, r * 0.64)
  }
  g.globalCompositeOperation = 'lighter' // veines de métal encore liquide entre les plaques
  g.lineCap = 'round'
  for (let i = 0; i < W / 22; i++) {
    const y = rnd(H), k = 0.35 + (y / H) * 1.1
    let x = rnd(W)
    g.strokeStyle = `rgba(255,${(rnd(150, 210)) | 0},90,${rnd(0.12, 0.3)})`; g.lineWidth = rnd(0.8, 2) * k
    g.beginPath(); g.moveTo(x, y)
    for (let j = 0; j < 4; j++) { x += rnd(12, 30) * k; g.lineTo(x, y + rnd(-3, 3) * k) }
    g.stroke()
    g.globalAlpha = 0.25; g.drawImage(hot, x - 10 * k, y - 3 * k, 20 * k, 6 * k); g.globalAlpha = 1
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1
  return c
}

/** Endosquelette en buste, tapi dans l'ombre : crâne, vérins du cou, épaules, haut de la cage thoracique (fondu vers le bas) */
function endoSprite(s) {
  const W = s * 2.4, H = s * 3
  const [c, g] = mk(W, H)
  const cx = W / 2
  g.fillStyle = '#04070b'; g.strokeStyle = '#04070b'; g.lineCap = 'round'
  g.lineWidth = s * 0.07
  g.beginPath(); g.moveTo(cx - s * 0.12, s * 0.95); g.lineTo(cx - s * 0.14, s * 1.12); g.moveTo(cx + s * 0.12, s * 0.95); g.lineTo(cx + s * 0.14, s * 1.12); g.stroke() // vérins du cou
  g.fillRect(cx - s * 0.05, s * 0.9, s * 0.1, s * 0.3)
  g.beginPath() // épaules et cage thoracique
  g.moveTo(cx - s * 0.9, s * 1.38); g.quadraticCurveTo(cx - s * 0.78, s * 1.1, cx - s * 0.45, s * 1.1); g.lineTo(cx + s * 0.45, s * 1.1)
  g.quadraticCurveTo(cx + s * 0.78, s * 1.1, cx + s * 0.9, s * 1.38); g.lineTo(cx + s * 0.8, H); g.lineTo(cx - s * 0.8, H); g.closePath(); g.fill()
  g.strokeStyle = 'rgba(140,175,220,0.35)'; g.lineWidth = Math.max(1, s * 0.025)
  g.beginPath()
  for (let i = 0; i < 5; i++) { const y = s * (1.4 + i * 0.22), hw = s * (0.62 - i * 0.04); g.moveTo(cx - hw, y); g.quadraticCurveTo(cx, y + s * 0.12, cx + hw, y) } // côtes
  g.moveTo(cx - s * 0.45, s * 1.11); g.quadraticCurveTo(cx - s * 0.78, s * 1.11, cx - s * 0.89, s * 1.38) // arête de l'épaule
  g.moveTo(cx - s * 0.14, s * 0.98); g.lineTo(cx - s * 0.15, s * 1.08)
  g.stroke()
  g.strokeStyle = 'rgba(255,130,60,0.4)' // reflet de la fonte sur l'épaule droite
  g.beginPath(); g.moveTo(cx + s * 0.45, s * 1.11); g.quadraticCurveTo(cx + s * 0.78, s * 1.11, cx + s * 0.89, s * 1.38); g.stroke()
  g.drawImage(skullSprite(s), cx - s / 2, 0)
  g.globalCompositeOperation = 'destination-out' // le buste se perd dans l'ombre
  const gr = g.createLinearGradient(0, s * 1.2, 0, H)
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)')
  g.fillStyle = gr; g.fillRect(0, s * 1.2, W, H)
  g.globalCompositeOperation = 'source-over'
  return c
}

function t2Setup(ctx, w, h) {
  const P = t2Layout(w, h)
  const { S, land, poolY, poolX0 } = P
  const hall = t2Hall(w, h, P)
  const ladle = ladleSprite(P.L)
  const hand = handSprite(P.handH)
  const endo = endoSprite(S * 0.09)
  const orange = glow('255,120,30'), yellow = glow('255,210,120'), red = glow('255,30,20'), steam = glow('120,140,165'),
    steamHot = glow('255,120,50'), white = glow('255,245,220'), blue = glow('90,160,255')
  const grain = grainLayer(0.05, false)

  // ─── cuve de fonte (pré-rendue) ───
  const poolEdge = (y) => poolX0 - (y - poolY) * 0.35 // bord gauche de la fosse, en biais
  const [pool, pg] = mk(w, h - poolY + 2)
  const PH = h - poolY
  pg.beginPath(); pg.moveTo(poolX0 - w * 0.02, 0); pg.lineTo(w, 0); pg.lineTo(w, PH + 2); pg.lineTo(poolEdge(h) , PH + 2); pg.closePath()
  let gr = pg.createLinearGradient(0, 0, 0, PH)
  gr.addColorStop(0, '#ff9a3a'); gr.addColorStop(0.1, '#e0560e'); gr.addColorStop(0.5, '#8a2606'); gr.addColorStop(1, '#2e0903')
  pg.fillStyle = gr; pg.fill()
  pg.globalCompositeOperation = 'source-atop' // éclat jaune près du point de chute, s'assombrit vers les bords
  gr = pg.createRadialGradient(P.lx - P.L * 0.6, 0, 0, P.lx - P.L * 0.6, 0, w * 0.45)
  gr.addColorStop(0, 'rgba(255,230,150,0.7)'); gr.addColorStop(0.3, 'rgba(255,150,50,0.2)'); gr.addColorStop(1, 'rgba(60,10,0,0.55)')
  pg.fillStyle = gr; pg.fillRect(0, 0, w, PH + 2)
  pg.globalCompositeOperation = 'source-over'
  const crust = crustSprite(w * 1.2, PH + 2)
  // ─── premier plan : caillebotis d'acier à gauche, garde-corps, rebord de la fosse ───
  const [fg, fgg] = mk(w, h)
  const dY = P.deckY
  fgg.beginPath(); fgg.moveTo(-2, dY); fgg.lineTo(poolEdge(dY) - w * 0.01, dY); fgg.lineTo(poolEdge(h) - w * 0.01, h + 2); fgg.lineTo(-2, h + 2); fgg.closePath()
  gr = fgg.createLinearGradient(0, dY, 0, h)
  gr.addColorStop(0, '#0d1520'); gr.addColorStop(1, '#04070b')
  fgg.fillStyle = gr; fgg.fill()
  fgg.save(); fgg.clip()
  fgg.strokeStyle = 'rgba(130,170,220,0.07)'; fgg.lineWidth = 1 // tôle larmée en perspective
  for (let y = dY + 4, k = 0; y < h; y += 4 + k * 0.6, k++) for (let x = (k % 2) * 6; x < w * 0.6; x += 12) { fgg.beginPath(); fgg.moveTo(x, y); fgg.lineTo(x + 4, y - 1.5); fgg.stroke() }
  gr = fgg.createLinearGradient(poolEdge(dY), 0, 0, 0) // la fonte éclaire le sol jusqu'au milieu
  gr.addColorStop(0, 'rgba(255,110,30,0.28)'); gr.addColorStop(0.5, 'rgba(255,110,30,0.06)'); gr.addColorStop(1, 'rgba(255,110,30,0)')
  fgg.fillStyle = gr; fgg.fillRect(0, dY, w, h - dY)
  fgg.restore()
  fgg.strokeStyle = 'rgba(255,150,70,0.6)'; fgg.lineWidth = 2 // arête de la fosse
  fgg.beginPath(); fgg.moveTo(0, dY); fgg.lineTo(poolEdge(dY) - w * 0.01, dY); fgg.lineTo(poolEdge(h) - w * 0.01, h); fgg.stroke()
  // garde-corps au bord de la fosse
  const rx0 = poolEdge(dY) - S * 0.18, rx1 = poolEdge(dY) - w * 0.01, rh = S * 0.075
  fgg.strokeStyle = '#020407'; fgg.lineWidth = Math.max(2, S * 0.006)
  fgg.beginPath()
  fgg.moveTo(rx0, dY - rh); fgg.lineTo(rx1, dY - rh); fgg.moveTo(rx0, dY - rh * 0.5); fgg.lineTo(rx1, dY - rh * 0.5)
  for (let x = rx0; x <= rx1 + 1; x += (rx1 - rx0) / 3) { fgg.moveTo(x, dY); fgg.lineTo(x, dY - rh) }
  fgg.stroke()
  fgg.strokeStyle = 'rgba(255,140,60,0.5)'; fgg.lineWidth = 1
  fgg.beginPath(); fgg.moveTo(rx0, dY - rh + 1.5); fgg.lineTo(rx1, dY - rh + 1.5); fgg.stroke()

  // ─── T-1000 : gouttes de mercure (champ de métaballes basse résolution) ───
  const [mx, my, mw, mh] = P.merc
  const CELL = 2
  const MW = Math.max(8, Math.round(mw / CELL)), MH = Math.max(8, Math.round(mh / CELL))
  const [mc, mg] = mk(MW, MH)
  const img = mg.createImageData(MW, MH), field = new Float32Array(MW * MH)
  const SY = 2.4 // gouttes aplaties (vues en perspective sur le sol)
  const floorRow = MH * ((P.walkY - my) / mh) // plancher de la passerelle : là où se rassemblent les gouttes
  const home = { x: MW * 0.5, y: floorRow - 2 }
  // silhouette humaine en métaballes : [x, hauteur, rayon] en fractions de la taille
  // silhouette humaine en capsules de métal liquide : [x1, h1, x2, h2, rayon] en fractions de la taille
  const BODY = [
    [-0.06, 0.02, -0.065, 0.42, 0.052], [0.06, 0.02, 0.065, 0.42, 0.052], // jambes
    [0, 0.4, 0, 0.5, 0.08], [0, 0.54, 0, 0.65, 0.1], [-0.13, 0.685, 0.13, 0.685, 0.055], // bassin, torse, épaules
    [-0.15, 0.67, -0.18, 0.42, 0.04], [0.15, 0.67, 0.18, 0.42, 0.04], // bras le long du corps
    [0, 0.7, 0, 0.8, 0.036], [0, 0.845, 0, 0.885, 0.058], // cou, tête
  ]
  let blobs = [], mode = 'gather', modeT = 0, rise = 0
  const shatter = (cx, cy, R) => {
    blobs = []
    const n = 11
    for (let i = 0; i < n; i++) {
      const a = rnd(TAU), v = rnd(0.6, 2.2)
      blobs.push({ x: cx + rnd(-2, 2), y: cy + rnd(-1, 1), r: (R / Math.sqrt(n)) * rnd(0.7, 1.25), vx: Math.cos(a) * v * 2.4, vy: Math.sin(a) * v * 0.5, p: rnd(TAU) })
    }
  }
  // au départ, le T-1000 est déjà debout sur la passerelle (belle image figée)
  blobs = [{ x: home.x, y: home.y, r: MH * 0.24, vx: 0, vy: 0, p: 0 }]; mode = 'rise'; modeT = 95

  function stepMercury(t) {
    modeT++
    if (mode === 'gather') {
      for (const b of blobs) {
        const dx = home.x - b.x, dy = home.y - b.y
        b.vx += dx * 0.0011 + Math.sin(t * 0.05 + b.p) * 0.012
        b.vy += dy * 0.002
        b.vx *= 0.95; b.vy *= 0.92
        b.x += b.vx; b.y += b.vy
        if (b.x < 3) { b.x = 3; b.vx = Math.abs(b.vx) } else if (b.x > MW - 3) { b.x = MW - 3; b.vx = -Math.abs(b.vx) }
      }
      for (let i = 0; i < blobs.length; i++) for (let j = i + 1; j < blobs.length; j++) { // fusion des gouttes
        const a = blobs[i], b = blobs[j], d = Math.hypot(a.x - b.x, (a.y - b.y) * SY)
        if (d < (a.r + b.r) * 0.5) {
          const A = a.r * a.r, B = b.r * b.r
          a.x = (a.x * A + b.x * B) / (A + B); a.y = (a.y * A + b.y * B) / (A + B)
          a.vx = (a.vx * A + b.vx * B) / (A + B); a.vy = (a.vy * A + b.vy * B) / (A + B)
          a.r = Math.sqrt(A + B); blobs.splice(j, 1); j--
        }
      }
      if (blobs.length === 1) { mode = 'rise'; modeT = 0 }
    } else if (mode === 'rise') {
      // la flaque se dresse en silhouette humaine (le T-1000 se reforme), se fige, puis fond et éclate
      rise = modeT < 90 ? ease(modeT / 90) : modeT < 230 ? 1 : 1 - ease(clamp((modeT - 230) / 90))
      blobs[0].x += (home.x - blobs[0].x) * 0.05
      if (modeT > 320) { mode = 'gather'; rise = 0; shatter(blobs[0].x, blobs[0].y, blobs[0].r); modeT = 0 }
    }
    for (const b of blobs) if (mode !== 'rise') { b.vx *= 0.985 }
  }

  function renderMercury() {
    field.fill(0)
    const add = (bx, by, br, sy, sharp) => {
      const rr = br * br, ext = br * (sharp ? 2 : 2.6)
      const x0 = Math.max(0, (bx - ext) | 0), x1 = Math.min(MW - 1, (bx + ext) | 0)
      const y0 = Math.max(0, (by - ext / sy) | 0), y1 = Math.min(MH - 1, (by + ext / sy) | 0)
      for (let y = y0; y <= y1; y++) {
        const dy = (y - by) * sy, dy2 = dy * dy, row = y * MW
        for (let x = x0; x <= x1; x++) { const dx = x - bx, v = rr / (dx * dx + dy2 + 0.5); field[row + x] += sharp ? v * v : v }
      }
    }
    const seg = (ax, ay, bx, by, br) => { // capsule : distance au segment, décroissance raide
      const rr = br * br, ext = br * 2
      const x0 = Math.max(0, (Math.min(ax, bx) - ext) | 0), x1 = Math.min(MW - 1, (Math.max(ax, bx) + ext) | 0)
      const y0 = Math.max(0, (Math.min(ay, by) - ext) | 0), y1 = Math.min(MH - 1, (Math.max(ay, by) + ext) | 0)
      const vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy + 1e-6
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const k = clamp(((x - ax) * vx + (y - ay) * vy) / L2), dx = x - ax - vx * k, dy = y - ay - vy * k
        const v = rr / (dx * dx + dy * dy + 0.3); field[y * MW + x] += v * v
      }
    }
    for (const b of blobs) add(b.x, b.y, rise > 0 ? b.r * (1 - rise * 0.35) : b.r, SY)
    if (rise > 0.01 && blobs.length) { // silhouette de métal liquide qui monte du sol
      const b = blobs[0], H = MH * 0.92, fy = home.y + 2, sw = Math.sin(modeT * 0.05) * 0.03
      for (const [x1, h1, x2, h2, pr] of BODY) seg(b.x + (x1 + sw * h1) * H, fy - h1 * H * rise, b.x + (x2 + sw * h2) * H, fy - h2 * H * rise, pr * H * (0.35 + 0.65 * rise))
    }
    const d = img.data
    for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
      const i = y * MW + x, f = field[i], o = i * 4
      if (f < 0.8) { d[o + 3] = 0; continue }
      const gx = field[i + 1] - field[i - 1], gy = field[i + MW] - field[i - MW]
      const gl = Math.hypot(gx, gy) + 1e-4, nx = -gx / gl, ny = -gy / gl
      const e = 1 - clamp((Math.sqrt(f) - 1) / 0.9) // près du bord = surface inclinée
      const q = gl < 0.02 ? 0 : 1 // au cœur, la normale n'est pas définie : face au spectateur
      const hl = Math.exp(-(((nx + 0.5) / 0.2) ** 2)) * q // reflet vertical éclatant (comme sur un cylindre chromé)
      const sky = clamp(-ny - 0.35) * 1.6 * q * (0.4 + e) // faces tournées vers le haut : la verrière bleue
      const fire = clamp((nx - 0.45) / 0.45) * q * (0.25 + e * 0.75) * 0.85 // faces tournées vers la cuve : reflet orange
      const rim = clamp(1 - Math.abs(e - 0.85) * 6) * 0.5 // liseré clair sur le contour
      let r = 16 + hl * 190 + sky * 70 + fire * 235 + rim * 70
      let g = 24 + hl * 210 + sky * 110 + fire * 110 + rim * 95
      let b = 36 + hl * 235 + sky * 170 + fire * 35 + rim * 130
      d[o] = r > 255 ? 255 : r; d[o + 1] = g > 255 ? 255 : g; d[o + 2] = b > 255 ? 255 : b
      d[o + 3] = clamp((f - 0.8) / 0.35) * 255
    }
    mg.putImageData(img, 0, 0)
  }

  // ─── chaînes suspendues ───
  const chains = P.chains.map(([fx, fl]) => ({ x: w * fx, len: h * fl, p: rnd(TAU), a: rnd(0.008, 0.016), sp: rnd(0.012, 0.02) }))
  const drawChain = (ch, t) => {
    const ang = Math.sin(t * ch.sp + ch.p) * ch.a
    const link = Math.max(5, S * 0.014), n = Math.floor(ch.len / (link * 0.8))
    const sx = Math.sin(ang), cy = Math.cos(ang)
    const heat = clamp((ch.x / w - 0.35) * 1.6)
    for (let i = 0; i < n; i++) {
      const d = i * link * 0.8, x = ch.x + sx * d, y = h * 0.1 + cy * d
      ctx.strokeStyle = '#05080d'; ctx.lineWidth = Math.max(1.5, link * 0.22)
      ctx.beginPath()
      if (i % 2) ctx.ellipse(x, y, link * 0.12, link * 0.5, ang, 0, TAU)
      else ctx.ellipse(x, y, link * 0.32, link * 0.5, ang, 0, TAU)
      ctx.stroke()
      if (i % 2 === 0) { ctx.fillStyle = `rgba(255,140,60,${0.12 + heat * 0.3 * (i / n)})`; ctx.fillRect(x + link * 0.25, y - link * 0.2, 1.2, link * 0.4) }
    }
    // crochet
    const ex = ch.x + sx * n * link * 0.8, ey = h * 0.1 + cy * n * link * 0.8
    ctx.strokeStyle = '#05080d'; ctx.lineWidth = link * 0.45
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex, ey + link * 1.2); ctx.arc(ex - link * 0.6, ey + link * 1.2, link * 0.6, 0, Math.PI * 0.85); ctx.stroke()
    ctx.strokeStyle = `rgba(255,140,60,${0.25 + heat * 0.4})`; ctx.lineWidth = 1
    ctx.beginPath(); ctx.arc(ex - link * 0.6, ey + link * 1.2, link * 0.6 + link * 0.2, 0.1, Math.PI * 0.6); ctx.stroke()
  }

  // ─── particules ───
  const sparks = [] // {x,y,px,py,vx,vy,l,L}
  const embers = Array.from({ length: land ? 55 : 40 }, () => ({ x: rnd(poolX0 - w * 0.1, w), y: rnd(h * 0.2, poolY), v: rnd(0.3, 1), r: rnd(0.8, 2), p: rnd(TAU) }))
  const puffs = Array.from({ length: 16 }, () => ({ x: rnd(poolX0, w), y: rnd(h * 0.35, poolY), r: rnd(S * 0.06, S * 0.14), v: rnd(0.25, 0.6), p: rnd(TAU) }))
  const bubbles = []
  const spark = (x, y, vx, vy, L) => { if (sparks.length < 170) sparks.push({ x, y, px: x, py: y, vx, vy, l: L, L }) }

  let t = 0, nextShower = 140, eyePh = 20
  const HAND_CYCLE = 1500, HAND_OFF = 120

  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      const flick = 0.85 + Math.sin(t * 0.13) * 0.06 + Math.sin(t * 0.37) * 0.04 + rnd(0.05)

      // lueur de la fonte sur toute la halle (derrière le décor)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.32 * flick; dot(ctx, orange, w * (land ? 0.7 : 0.68), poolY, S * 0.75)
      ctx.globalAlpha = 0.12; dot(ctx, blue, w * 0.72, h * 0.22, S * 0.45) // lune derrière les verrières
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(hall, 0, 0)

      // yeux rouges de l'endosquelette, tapi derrière la colonne
      const ep = (t + eyePh) % 720
      const eyeOn = ep < 300 ? clamp(ep / 30) * clamp((300 - ep) / 40) * (ep < 40 && ep % 6 < 3 ? 0.3 : 1) : 0
      const sk = S * 0.09
      ctx.globalAlpha = 0.35 + eyeOn * 0.5
      ctx.drawImage(endo, P.eyeX - endo.width / 2, P.eyeY - sk * 0.5)
      if (eyeOn > 0) {
        ctx.globalCompositeOperation = 'lighter'
        for (const dx of [-1, 1]) {
          const ex = P.eyeX + dx * sk * 0.14, ey = P.eyeY + sk * 0.02
          ctx.globalAlpha = eyeOn * 0.4; dot(ctx, red, ex, ey, sk * 0.28)
          ctx.globalAlpha = eyeOn; dot(ctx, red, ex, ey, sk * 0.08)
          ctx.globalAlpha = eyeOn * 0.6; dot(ctx, white, ex, ey, sk * 0.025)
        }
        ctx.globalCompositeOperation = 'source-over'
      }
      ctx.globalAlpha = 1
      ctx.fillStyle = '#03060a' // la colonne de premier plan recouvre la moitié droite du crâne
      ctx.fillRect(w * 0.985 - S * 0.035, 0, S * 0.07, h)

      // chaînes
      for (const ch of chains) drawChain(ch, t)

      // ─── poche de coulée qui oscille doucement sur son pont ───
      const ang = -0.62 + Math.sin(t * 0.011) * 0.04
      const hookY = P.beamY + S * 0.035 + P.L * 0.22
      const ca = Math.cos(ang), sa = Math.sin(ang), u = ladle.u
      const W2 = (x, y) => [P.lx + (x * ca - y * sa) * u, P.ly + (x * sa + y * ca) * u]
      ctx.strokeStyle = '#04070c'; ctx.lineWidth = Math.max(2, P.L * 0.035) // anses (câbles)
      const [t1x, t1y] = W2(-50, 0), [t2x, t2y] = W2(50, 0)
      ctx.beginPath(); ctx.moveTo(P.lx - P.L * 0.12, hookY); ctx.lineTo(t1x, t1y); ctx.moveTo(P.lx + P.L * 0.12, hookY); ctx.lineTo(t2x, t2y); ctx.stroke()
      // chaleur qui s'échappe de la gueule de la poche
      const [m1x, m1y] = W2(-46, -40), [m2x, m2y] = W2(46, -40)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.45 * flick; dot(ctx, orange, (m1x + m2x) / 2, (m1y + m2y) / 2 - P.L * 0.1, P.L * 0.9)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.save(); ctx.translate(P.lx, P.ly); ctx.rotate(ang); ctx.drawImage(ladle.c, -ladle.ox, -ladle.oy); ctx.restore()
      // bain de fonte visible à la lèvre
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = 'rgba(255,170,80,0.5)'; ctx.lineWidth = Math.max(1.5, P.L * 0.02)
      ctx.beginPath(); ctx.moveTo(m1x, m1y); ctx.lineTo(m2x, m2y); ctx.stroke()
      for (let i = 0; i <= 4; i++) { ctx.globalAlpha = 0.35; dot(ctx, yellow, m1x + (m2x - m1x) * (i / 4), m1y + (m2y - m1y) * (i / 4), P.L * 0.08) }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'

      // ─── coulée de fonte : du bec jusqu'à la cuve ───
      const [s0x, s0y] = W2(-65, -48)
      const fall = poolY - s0y
      const pts = []
      for (let i = 0; i <= 26; i++) {
        const k = i / 26
        pts.push([s0x - Math.sqrt(k) * fall * 0.09 - k * k * fall * 0.02 + Math.sin(k * 9 - t * 0.35) * S * 0.003 * k, s0y + k * fall])
      }
      const ix = pts[26][0], iy = poolY
      const ribbon = (wa, wb) => {
        ctx.beginPath()
        for (let i = 0; i <= 26; i++) { const k = i / 26, hw = (wa + (wb - wa) * k) / 2; ctx.lineTo(pts[i][0] - hw, pts[i][1]) }
        for (let i = 26; i >= 0; i--) { const k = i / 26, hw = (wa + (wb - wa) * k) / 2; ctx.lineTo(pts[i][0] + hw, pts[i][1]) }
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = 'rgba(255,90,20,0.12)'; ribbon(S * 0.07, S * 0.05)
      ctx.fillStyle = 'rgba(255,110,25,0.75)'; ribbon(S * 0.024, S * 0.016)
      ctx.fillStyle = 'rgba(255,215,140,0.85)'; ribbon(S * 0.01, S * 0.007)
      for (let i = 0; i < 9; i++) { // grumeaux lumineux qui tombent
        const k = ((t * 0.022 + i / 9) % 1), kk = k * k
        const j = Math.min(25, (kk * 26) | 0), p = pts[j]
        ctx.globalAlpha = 0.5; dot(ctx, yellow, p[0], p[1], S * 0.02)
      }
      ctx.globalAlpha = 0.7 * flick; dot(ctx, yellow, s0x, s0y, S * 0.05)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'

      // ─── cuve : fonte, croûte qui dérive, bulles ───
      ctx.drawImage(pool, 0, poolY)
      ctx.save()
      ctx.beginPath(); ctx.moveTo(poolX0 - w * 0.02, poolY); ctx.lineTo(w, poolY); ctx.lineTo(w, h); ctx.lineTo(poolEdge(h), h); ctx.closePath(); ctx.clip()
      const off = (Math.sin(t * 0.0025) * 0.5 + 0.5) * (crust.width - w)
      ctx.globalAlpha = 0.95; ctx.drawImage(crust, -off, poolY); ctx.globalAlpha = 1
      // bulles qui gonflent et éclatent
      if (bubbles.length < 10 && Math.random() < 0.12) bubbles.push({ x: rnd(poolX0, w), y: rnd(poolY + 4, h), r: 0, R: rnd(3, 10) * (S / 800), l: 0 })
      ctx.globalCompositeOperation = 'lighter'
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]
        b.l++; b.r = b.R * Math.min(1, b.l / 30) * (1 + (b.y - poolY) / (h - poolY))
        ctx.strokeStyle = 'rgba(255,200,120,0.3)'; ctx.lineWidth = 1
        ctx.globalAlpha = 0.45; dot(ctx, orange, b.x, b.y, b.r * 1.6); ctx.globalAlpha = 1
        ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r, b.r * 0.45, 0, 0, TAU); ctx.stroke()
        if (b.l > 40) {
          ctx.globalAlpha = 0.6; dot(ctx, yellow, b.x, b.y, b.r * 3); ctx.globalAlpha = 1
          for (let k = 0; k < 4; k++) spark(b.x, b.y, rnd(-1.2, 1.2), rnd(-3.5, -1.5), rnd(14, 26))
          bubbles.splice(i, 1)
        }
      }
      // point de chute : bouillonnement éblouissant
      ctx.globalAlpha = 0.55 * flick; dot(ctx, yellow, ix, iy + S * 0.01, S * 0.09)
      ctx.globalAlpha = 0.35 * flick; dot(ctx, orange, ix, iy, S * 0.22)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'

      ctx.restore()
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, poolY + 1); ctx.clip()
      // ─── la main qui s'enfonce, pouce levé ───
      const hp = (t + HAND_OFF) % HAND_CYCLE
      if (hp < 760) {
        let sink
        if (hp < 70) sink = 1 - ease(hp / 70) * 0.85
        else if (hp < 200) sink = 0.15
        else sink = 0.15 + ease(clamp((hp - 200) / 520)) * 0.95
        const hx = P.handX, top = poolY - P.handH * (1 - sink)
        if (sink < 1.05) {
          ctx.drawImage(hand.c, hx - hand.W / 2, top)
          ctx.globalCompositeOperation = 'lighter' // la fonte qui lèche le poignet
          ctx.globalAlpha = 0.5; dot(ctx, yellow, hx, poolY + 2, hand.W * 0.9)
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        }
        if (hp > 690) { // dernier remous
          const k = (hp - 690) / 70
          ctx.globalCompositeOperation = 'lighter'
          ctx.strokeStyle = `rgba(255,220,140,${(1 - k) * 0.7})`; ctx.lineWidth = 1.5
          ctx.beginPath(); ctx.ellipse(hx, poolY + 6, hand.W * (0.4 + k * 2), hand.W * (0.12 + k * 0.5), 0, 0, TAU); ctx.stroke()
          ctx.globalAlpha = (1 - k) * 0.35; dot(ctx, yellow, hx, poolY + 4, hand.W * 2.5)
          ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        }
      }
      ctx.restore()
      // ourlet incandescent à la surface de la cuve
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = 'rgba(255,190,100,0.35)'; ctx.fillRect(poolX0 - w * 0.02, poolY - 1, w, 2)
      ctx.globalCompositeOperation = 'source-over'

      // ─── vapeur qui monte de la cuve ───
      for (const p of puffs) {
        p.y -= p.v; p.x += Math.sin(t * 0.01 + p.p) * 0.3 - 0.1; p.r += 0.12
        if (p.y < h * 0.25) { p.y = poolY + rnd(-10, 10); p.x = rnd(poolX0, w); p.r = rnd(S * 0.05, S * 0.1) }
        const life = clamp((poolY - p.y) / (poolY - h * 0.25))
        const a = Math.sin(life * Math.PI) * 0.09
        ctx.globalAlpha = a; dot(ctx, steam, p.x, p.y, p.r)
        if (life < 0.4) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.4 - life) * 0.18; dot(ctx, steamHot, p.x, p.y, p.r * 0.9); ctx.globalCompositeOperation = 'source-over' }
      }
      ctx.globalAlpha = 1

      // ─── étincelles : éclaboussures au point de chute + gerbes du pont roulant ───
      for (let k = 0; k < 3; k++) spark(ix + rnd(-S * 0.01, S * 0.01), iy, rnd(-2.6, 2.6), rnd(-6, -2), rnd(16, 34))
      if (--nextShower <= 0) {
        nextShower = (rnd(170, 320)) | 0
        const sx = rnd(w * (land ? 0.5 : 0.35), w * 0.92), sy = P.beamY + S * 0.035
        for (let k = 0; k < 40; k++) spark(sx, sy, rnd(-1.6, 1.6), rnd(-1.5, 1), rnd(40, 80))
      }
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass ? 'rgba(255,230,160,0.95)' : 'rgba(255,120,30,0.8)'
        ctx.lineWidth = pass ? 1.2 : 2.4
        ctx.beginPath()
        for (const s of sparks) {
          if ((s.l / s.L > 0.5) !== !!pass) continue
          ctx.moveTo(s.px, s.py); ctx.lineTo(s.x, s.y)
        }
        ctx.stroke()
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.px = s.x - s.vx * 1.4; s.py = s.y - s.vy * 1.4
        s.vy += 0.22; s.vx *= 0.99; s.x += s.vx; s.y += s.vy
        if (--s.l <= 0 || s.y > h) sparks.splice(i, 1)
      }
      // braises qui montent
      for (const e of embers) {
        e.y -= e.v; e.x += Math.sin(t * 0.03 + e.p) * 0.5
        if (e.y < h * 0.12) { e.y = poolY; e.x = rnd(poolX0 - w * 0.05, w) }
        ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.1 + e.p)); dot(ctx, orange, e.x, e.y, e.r * 2.4)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'

      // ─── sol d'acier et T-1000 en mercure ───
      ctx.drawImage(fg, 0, 0)
      stepMercury(t)
      renderMercury()
      ctx.imageSmoothingEnabled = true
      ctx.drawImage(mc, mx, my, mw, mh)

      grain(ctx, w, h)
    },
  }
}

export function renderN2(theme, animations) {
  switch (theme) {
    case 't2':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="n2-t2-sky" />
          <CanvasLayer animate={animations} setup={t2Setup} />
          <div className="n2-t2-heat" />
          <div className="n2-t2-vignette" />
        </div>
      )
    default:
      return null
  }
}
