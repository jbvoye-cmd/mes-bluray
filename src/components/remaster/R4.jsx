import CanvasLayer from '../CanvasLayer'
import { glow, grainLayer } from '../ThemeBackdrop8'
import './r4.css'

// Remaster 2026, lot 4 : Saw V, Conjuring, Scarface, Le Jour d'après, Evil Dead (2013), L'Exorciste,
// [REC], Transformers, La Planète des singes : Les Origines

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))

// Halo : comme dot() du fichier de référence, mais les grands halos utilisent une copie pré-agrandie du sprite
// (agrandir un sprite 64 px à plusieurs centaines de pixels coûte très cher au rendu logiciel)
const sized = new WeakMap()
function dot(ctx, s, x, y, r) {
  const d = r * 2
  if (d > 160) {
    const n = Math.min(1024, 2 ** Math.ceil(Math.log2(d)))
    let m = sized.get(s)
    if (!m) sized.set(s, (m = new Map()))
    let c = m.get(n)
    if (!c) { c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').drawImage(s, 0, 0, n, n); m.set(n, c) }
    s = c
  }
  ctx.drawImage(s, x - r, y - r, d, d)
}

// Canvas hors écran (décor pré-rendu)
function layer(w, h) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d')]
}
// Calque figé : CanvasLayer (animate=false) redemande 90 images, on ne peint que la première
const once = (paint) => () => {
  let done = false
  return { draw(ctx, w, h) { if (done) return; done = true; ctx.clearRect(0, 0, w, h); paint(ctx, w, h) } }
}
// Décor partagé entre les calques d'une même scène (même tirage pour un même w×h) ; une seule scène gardée en mémoire
let shared = { k: '', v: null }
const memo = (id, fn) => (w, h) => {
  const k = `${id}:${w}x${h}`
  if (shared.k !== k) shared = { k, v: fn(w, h) }
  return shared.v
}
// Bruit lissé 1D (pour les tremblements de caméra, le vent…)
const wob = (t, s = 1) => Math.sin(t * 0.9 * s) * 0.5 + Math.sin(t * 2.3 * s + 1.3) * 0.3 + Math.sin(t * 5.1 * s + 0.7) * 0.2

// ═════════ Saw V : salle de bains carrelée, ampoule qui se balance, pendule tranchant, Billy ═════════
function sawWall(w, h) {
  const [c, g] = layer(w, h)
  const u = Math.min(w, h), ts = Math.max(22, Math.round(u * 0.07)), floorY = h * 0.84
  g.fillStyle = '#10140c'; g.fillRect(0, 0, w, h)
  // carreaux un par un (teinte, usure, fêlures, carreaux manquants)
  for (let y = 0; y < floorY; y += ts) for (let x = 0; x < w; x += ts) {
    const v = rnd(-8, 8)
    if (Math.random() < 0.025) { g.fillStyle = '#0a0c07'; g.fillRect(x + 2, y + 2, ts - 3, ts - 3); continue }
    g.fillStyle = `rgb(${34 + v},${42 + v},${27 + v * 0.6})`
    g.fillRect(x + 1.5, y + 1.5, ts - 2, ts - 2)
    g.fillStyle = 'rgba(255,255,230,0.05)'; g.fillRect(x + 2, y + 2, ts - 4, ts * 0.18) // reflet émaillé
    if (Math.random() < 0.08) { // fêlure
      g.strokeStyle = 'rgba(10,12,6,0.7)'; g.lineWidth = 1
      g.beginPath(); let px = x + rnd(ts), py = y + 2; g.moveTo(px, py)
      for (let i = 0; i < 4; i++) { px += rnd(-ts * 0.3, ts * 0.3); py += ts * 0.25; g.lineTo(px, py) }
      g.stroke()
    }
  }
  // crasse : taches sombres, rouille
  for (let i = 0; i < 70; i++) {
    const x = rnd(w), y = rnd(floorY), r = rnd(20, 160) * (u / 800)
    const gr = g.createRadialGradient(x, y, 0, x, y, r)
    const col = Math.random() < 0.3 ? '70,40,14' : '8,10,4'
    gr.addColorStop(0, `rgba(${col},${rnd(0.15, 0.4)})`); gr.addColorStop(1, `rgba(${col},0)`)
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  // coulures de rouille sous le tuyau
  const pipeY = h * 0.2
  for (let i = 0; i < 26; i++) {
    const x = rnd(w * 0.45, w), len = rnd(h * 0.05, h * 0.4)
    const gr = g.createLinearGradient(0, pipeY, 0, pipeY + len)
    gr.addColorStop(0, 'rgba(110,55,15,0.45)'); gr.addColorStop(1, 'rgba(110,55,15,0)')
    g.fillStyle = gr; g.fillRect(x, pipeY, rnd(1.5, 4), len)
  }
  // sol en perspective, bonde
  const fg = g.createLinearGradient(0, floorY, 0, h)
  fg.addColorStop(0, '#191d12'); fg.addColorStop(1, '#060704')
  g.fillStyle = fg; g.fillRect(0, floorY, w, h - floorY)
  g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 1.5
  for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(w * 0.6 + i * ts * 0.9, floorY); g.lineTo(w * 0.6 + i * ts * 3.2, h); g.stroke() }
  for (let k = 1; k < 6; k++) { const y = floorY + (h - floorY) * (k / 6) ** 1.5; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
  g.fillStyle = '#030302'; g.beginPath(); g.ellipse(w * 0.55, floorY + (h - floorY) * 0.55, u * 0.03, u * 0.009, 0, 0, TAU); g.fill()
  // flaque sombre sous la bonde
  g.fillStyle = 'rgba(70,6,8,0.55)'; g.beginPath(); g.ellipse(w * 0.6, floorY + (h - floorY) * 0.6, u * 0.12, u * 0.018, 0, 0, TAU); g.fill()
  // plinthe
  g.fillStyle = '#080a05'; g.fillRect(0, floorY - 3, w, 5)
  // tuyaux rouillés : horizontal + descente à droite + vanne
  const pr = Math.max(5, u * 0.012)
  g.fillStyle = '#2b2214'; g.fillRect(w * 0.42, pipeY - pr, w, pr * 2)
  g.fillStyle = 'rgba(200,150,90,0.18)'; g.fillRect(w * 0.42, pipeY - pr * 0.7, w, pr * 0.4)
  const vx = w * (w > h ? 0.95 : 0.93)
  g.fillStyle = '#2b2214'; g.fillRect(vx - pr, pipeY, pr * 2, floorY - pipeY)
  g.fillStyle = 'rgba(200,150,90,0.15)'; g.fillRect(vx - pr * 0.6, pipeY, pr * 0.4, floorY - pipeY)
  for (const x of [w * 0.5, w * 0.7, vx]) { g.fillStyle = '#1c160c'; g.fillRect(x - pr * 1.6, pipeY - pr * 1.4, pr * 3.2, pr * 2.8) } // colliers
  return { c, floorY, pipeY, ts }
}

// Billy sur son tricycle (dessiné en chemins, échelle s = hauteur)
function drawBilly(g, x, y, s, t, wheelA, look) {
  const k = s / 100
  g.save(); g.translate(x, y)
  // roues : grande roue avant à rayons, deux petites roues arrière
  g.strokeStyle = '#4a0c0e'; g.lineWidth = 3 * k
  g.beginPath(); g.arc(-28 * k, -16 * k, 16 * k, 0, TAU); g.stroke()
  g.lineWidth = 1.2 * k
  for (let i = 0; i < 6; i++) { const a = wheelA + (i * TAU) / 6; g.beginPath(); g.moveTo(-28 * k, -16 * k); g.lineTo(-28 * k + Math.cos(a) * 16 * k, -16 * k + Math.sin(a) * 16 * k); g.stroke() }
  g.lineWidth = 2.6 * k
  g.beginPath(); g.arc(22 * k, -8 * k, 8 * k, 0, TAU); g.stroke()
  // cadre rouge
  g.strokeStyle = '#7a1014'; g.lineWidth = 3 * k
  g.beginPath(); g.moveTo(-28 * k, -16 * k); g.lineTo(-22 * k, -48 * k); g.lineTo(-30 * k, -54 * k); g.moveTo(-24 * k, -38 * k); g.lineTo(22 * k, -10 * k); g.stroke()
  // corps : costume noir, nœud papillon rouge
  g.fillStyle = '#050505'
  g.beginPath(); g.moveTo(-6 * k, -30 * k); g.lineTo(-16 * k, -50 * k); g.quadraticCurveTo(0, -70 * k, 14 * k, -52 * k); g.lineTo(10 * k, -26 * k); g.closePath(); g.fill()
  g.lineWidth = 4 * k; g.strokeStyle = '#050505'; g.lineCap = 'round'
  g.beginPath(); g.moveTo(-12 * k, -56 * k); g.lineTo(-26 * k, -52 * k); g.stroke() // bras vers le guidon
  g.beginPath(); g.moveTo(2 * k, -30 * k); g.lineTo(-10 * k, -22 * k); g.lineTo(-20 * k, -20 * k); g.stroke() // jambe
  g.fillStyle = '#a3141a'; g.beginPath(); g.moveTo(-4 * k, -64 * k); g.lineTo(-10 * k, -68 * k); g.lineTo(-10 * k, -60 * k); g.moveTo(-4 * k, -64 * k); g.lineTo(2 * k, -68 * k); g.lineTo(2 * k, -60 * k); g.fill()
  // tête : visage blanc, cheveux noirs, spirales rouges sur les joues
  const hx = -4 * k + look * 2 * k, hy = -82 * k
  g.fillStyle = '#e6e1d4'; g.beginPath(); g.ellipse(hx, hy, 12 * k, 15 * k, 0, 0, TAU); g.fill()
  g.fillStyle = '#060606'; g.beginPath(); g.ellipse(hx, hy - 9 * k, 13 * k, 8 * k, 0, Math.PI, TAU); g.fill()
  g.beginPath(); g.ellipse(hx - 8 * k, hy - 6 * k, 5 * k, 6 * k, -0.4, 0, TAU); g.ellipse(hx + 8 * k, hy - 6 * k, 5 * k, 6 * k, 0.4, 0, TAU); g.fill()
  g.fillStyle = '#000'; g.beginPath(); g.ellipse(hx - 5 * k + look * k, hy - 1 * k, 3 * k, 2.4 * k, 0, 0, TAU); g.ellipse(hx + 5 * k + look * k, hy - 1 * k, 3 * k, 2.4 * k, 0, 0, TAU); g.fill()
  g.strokeStyle = '#b3121a'; g.lineWidth = 1.1 * k
  for (const sx of [-7, 7]) { g.beginPath(); for (let a = 0; a < 9; a += 0.3) g.lineTo(hx + sx * k + Math.cos(a + t * 0.02) * a * 0.38 * k, hy + 6 * k + Math.sin(a + t * 0.02) * a * 0.38 * k); g.stroke() }
  g.fillStyle = '#9a0f16'; g.beginPath(); g.ellipse(hx, hy + 10 * k, 4 * k, 1.8 * k, 0, 0, TAU); g.fill()
  g.restore()
  return { ex: -4 * k + look * 2 * k + x, ey: y - 83 * k, k }
}

const sawLayout = memo('jigsaw', (w, h) => sawWall(w, h))
const sawBack = once((ctx, w, h) => ctx.drawImage(sawLayout(w, h).c, 0, 0))

function sawSetup(ctx, w, h) {
  const land = w > h, u = Math.min(w, h)
  const W = sawLayout(w, h)
  const lightG = glow('190,230,130'), bulbG = glow('255,250,200'), redG = glow('255,30,30'), dustG = glow('220,235,190')
  const grain = grainLayer(0.08, true)
  // ampoule nue au bout de son fil
  const anchor = { x: w * (land ? 0.66 : 0.7), y: 0 }, wire = h * (land ? 0.3 : 0.24)
  // pendule de Saw V : pivot haut à droite
  const piv = { x: w * (land ? 0.84 : 0.82), y: -h * 0.04 }, arm = h * (land ? 0.42 : 0.4), blade = u * (land ? 0.12 : 0.14)
  // chaîne + manille qui pend du tuyau
  const chainX = w * (land ? 0.56 : 0.5)
  const motes = Array.from({ length: 70 }, () => ({ x: rnd(w * 0.35, w), y: rnd(h * 0.9), v: rnd(0.05, 0.25), p: rnd(TAU), r: rnd(0.8, 2) }))
  const drips = []
  let t = 0, flick = 1, off = 0, billy = null, nextBilly = 1, nextDrip = 10
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // néon défaillant : coupures brèves
      if (off > 0) off--
      else if (Math.random() < 0.012) off = Math.round(rnd(2, 9))
      flick = off > 0 ? (off % 3 === 0 ? 0.55 : 0.12) : 0.88 + Math.sin(t * 0.9) * 0.04 + rnd(0.08)
      const sw = Math.sin(t * 0.035) * 0.22 + Math.sin(t * 0.011) * 0.05
      const bx = anchor.x + Math.sin(sw) * wire, by = anchor.y + Math.cos(sw) * wire
      // flaque de lumière verdâtre qui suit l'ampoule
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.3 * flick; dot(ctx, lightG, bx, by + h * 0.1, u * 0.4)
      ctx.globalAlpha = 0.22 * flick; dot(ctx, lightG, bx, by + h * 0.05, u * 0.22)
      ctx.globalAlpha = 0.2 * flick; dot(ctx, lightG, bx + Math.sin(sw) * h * 0.4, W.floorY, u * 0.35)
      ctx.globalCompositeOperation = 'source-over'
      // gouttes de sang qui coulent sur le carrelage
      if (--nextDrip <= 0 && drips.length < 5) { drips.push({ x: rnd(w * 0.45, w * 0.98), y0: rnd(h * 0.05, h * 0.4), y: 0, v: rnd(0.4, 0.9), l: 0 }); nextDrip = Math.round(rnd(70, 160)) }
      for (let i = drips.length - 1; i >= 0; i--) {
        const d = drips[i]
        if (d.y < h * 0.3) d.y += d.v * (Math.random() < 0.1 ? 0 : 1); else d.l++
        const a = clamp(1 - d.l / 200) * 0.75
        ctx.fillStyle = `rgba(110,8,12,${a})`
        ctx.fillRect(d.x - 1, d.y0, 2, d.y)
        ctx.beginPath(); ctx.arc(d.x, d.y0 + d.y, 2.4, 0, TAU); ctx.fill()
        if (a <= 0) drips.splice(i, 1)
      }
      // chaîne qui oscille + manille ouverte
      const cs = Math.sin(t * 0.02) * 0.05, ck = u * 0.012
      ctx.strokeStyle = '#3a3226'; ctx.lineWidth = Math.max(1.4, ck * 0.4)
      for (let i = 0; i < 26; i++) {
        const yy = W.pipeY + i * ck * 1.6, xx = chainX + Math.sin(cs) * (yy - W.pipeY)
        if (yy > W.floorY + ck * 2) break
        ctx.beginPath(); ctx.ellipse(xx, yy, i % 2 ? ck * 0.35 : ck * 0.6, ck, 0, 0, TAU); ctx.stroke()
      }
      // pendule : bras et lame en croissant, ombre portée sur le mur
      const pa = Math.sin(t * 0.045) * 0.55
      const tipX = piv.x + Math.sin(pa) * arm, tipY = piv.y + Math.cos(pa) * arm
      for (const sh of [1, 0]) {
        ctx.save()
        ctx.translate(tipX + sh * u * 0.04, tipY + sh * u * 0.03)
        ctx.rotate(-pa)
        if (sh) ctx.globalAlpha = 0.35
        ctx.strokeStyle = sh ? '#000' : '#25241f'; ctx.lineWidth = Math.max(3, u * 0.009)
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -arm * 1.2); ctx.stroke()
        ctx.fillStyle = sh ? '#000' : '#9da396'
        ctx.beginPath(); ctx.moveTo(-blade, -blade * 0.05); ctx.quadraticCurveTo(0, blade * 0.95, blade, -blade * 0.05); ctx.quadraticCurveTo(0, blade * 0.3, -blade, -blade * 0.05); ctx.fill()
        if (!sh) {
          ctx.strokeStyle = 'rgba(235,245,225,0.7)'; ctx.lineWidth = 1.6 // fil de la lame
          ctx.beginPath(); ctx.moveTo(-blade * 0.96, -blade * 0.02); ctx.quadraticCurveTo(0, blade * 0.92, blade * 0.96, -blade * 0.02); ctx.stroke()
          ctx.fillStyle = 'rgba(30,30,28,0.5)'; ctx.beginPath(); ctx.moveTo(-blade * 0.7, blade * 0.12); ctx.quadraticCurveTo(0, blade * 0.5, blade * 0.7, blade * 0.12); ctx.quadraticCurveTo(0, blade * 0.38, -blade * 0.7, blade * 0.12); ctx.fill() // biseau
          ctx.fillStyle = 'rgba(120,10,14,0.75)'; ctx.beginPath(); ctx.ellipse(-blade * 0.35, blade * 0.36, blade * 0.07, blade * 0.04, 0.4, 0, TAU); ctx.fill()
          ctx.fillRect(-blade * 0.36, blade * 0.38, 1.5, blade * 0.12) // goutte
          ctx.fillStyle = '#1b1a16'; ctx.fillRect(-u * 0.012, -blade * 0.05, u * 0.024, blade * 0.22) // fixation
        }
        ctx.restore()
      }
      // reflet qui court sur la lame quand elle passe sous l'ampoule
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = clamp(1 - Math.abs(tipX - bx) / (w * 0.25)) * 0.7 * flick
      dot(ctx, bulbG, tipX + Math.sin(pa) * blade * 0.3, tipY + blade * 0.45, u * 0.04)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // fil et ampoule
      ctx.strokeStyle = '#0a0a08'; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.moveTo(anchor.x, 0); ctx.lineTo(bx, by); ctx.stroke()
      ctx.fillStyle = '#1a1a14'; ctx.fillRect(bx - 4, by - 2, 8, 9)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = flick; dot(ctx, bulbG, bx, by + 12, 12)
      ctx.globalAlpha = 0.5 * flick; dot(ctx, bulbG, bx, by + 12, 40)
      // poussière dans la lumière
      for (const m of motes) {
        m.y -= m.v; m.x += Math.sin(t * 0.02 + m.p) * 0.25
        if (m.y < 0) { m.y = h * 0.9; m.x = rnd(w * 0.35, w) }
        const d = Math.hypot(m.x - bx, m.y - by - h * 0.12)
        ctx.globalAlpha = clamp(1 - d / (u * 0.55)) * 0.6 * flick
        if (ctx.globalAlpha > 0.02) dot(ctx, dustG, m.x, m.y, m.r * 2.4)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // Billy arrive sur son tricycle, tourne la tête, repart
      if (!billy && --nextBilly <= 0) billy = { p: 0 }
      if (billy) {
        billy.p++
        const P = billy.p, inT = 120, stay = 150
        let e
        if (P < inT) e = 1 - (1 - P / inT) ** 3
        else if (P < inT + stay) e = 1
        else e = 1 - ((P - inT - stay) / inT) ** 2
        const s = h * (land ? 0.26 : 0.18)
        const x = w + s * 0.6 - e * (w * (land ? 0.26 : 0.34) + s * 0.6), y = W.floorY + (h - W.floorY) * 0.6
        const look = P > inT + 20 && P < inT + stay - 20 ? Math.sin((P - inT - 20) * 0.03) : 0
        const moving = P < inT || P > inT + stay
        const B = drawBilly(ctx, x, y, s, t, moving ? -x / (s * 0.16) : 0, look)
        ctx.globalCompositeOperation = 'lighter' // yeux rouges qui brillent dans le noir
        ctx.globalAlpha = 0.8; dot(ctx, redG, B.ex - 5 * B.k + look * B.k, B.ey, 3.4 * B.k); dot(ctx, redG, B.ex + 5 * B.k + look * B.k, B.ey, 3.4 * B.k)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        if (e <= 0 && P > inT) { billy = null; nextBilly = Math.round(rnd(260, 420)) }
      }
      // coupure de courant : la pièce s'assombrit
      if (flick < 0.6) { ctx.fillStyle = `rgba(0,0,0,${0.55 - flick * 0.5})`; ctx.fillRect(0, 0, w, h) }
      grain(ctx, w, h)
    },
  }
}

// ═════════ Conjuring : chambre des Perron, fenêtre au clair de lune, boîte à musique, mains qui claquent ═════════
const DAMASK = (g, x, y, s) => { // motif de papier peint (fleur de lys stylisée)
  g.beginPath()
  g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.5, y - s * 0.4, x + s * 0.2, y, x, y + s * 0.2)
  g.bezierCurveTo(x - s * 0.2, y, x - s * 0.5, y - s * 0.4, x, y - s)
  g.moveTo(x, y + s * 0.1); g.bezierCurveTo(x + s * 0.8, y - s * 0.2, x + s * 0.9, y + s * 0.6, x + s * 0.3, y + s * 0.7)
  g.moveTo(x, y + s * 0.1); g.bezierCurveTo(x - s * 0.8, y - s * 0.2, x - s * 0.9, y + s * 0.6, x - s * 0.3, y + s * 0.7)
  g.stroke()
}

function conjRoom(w, h, win) {
  const [c, g] = layer(w, h)
  const u = Math.min(w, h)
  g.fillStyle = '#16120d'; g.fillRect(0, 0, w, h)
  // papier peint damassé, délavé
  g.strokeStyle = 'rgba(190,160,110,0.07)'; g.lineWidth = 1.4
  const s = u * 0.035
  for (let y = s; y < h * 0.66; y += s * 3) for (let x = (Math.round(y / (s * 3)) % 2) * s * 1.5; x < w; x += s * 3) DAMASK(g, x, y, s)
  // traces d'humidité
  for (let i = 0; i < 30; i++) {
    const x = rnd(w), y = rnd(h * 0.6), r = rnd(40, 180) * (u / 800)
    const gr = g.createRadialGradient(x, y, 0, x, y, r)
    gr.addColorStop(0, `rgba(5,4,2,${rnd(0.2, 0.45)})`); gr.addColorStop(1, 'rgba(5,4,2,0)')
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  // lambris
  const wy = h * 0.66
  g.fillStyle = '#100c08'; g.fillRect(0, wy, w, h - wy)
  g.fillStyle = '#20180f'; g.fillRect(0, wy, w, u * 0.012)
  g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 2
  for (let x = u * 0.04; x < w; x += u * 0.16) g.strokeRect(x, wy + u * 0.04, u * 0.12, h * 0.16)
  // plancher
  const fy = h * 0.9
  g.fillStyle = '#0b0806'; g.fillRect(0, fy, w, h - fy)
  g.strokeStyle = 'rgba(60,40,20,0.35)'; g.lineWidth = 1
  for (let y = fy + 6; y < h; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
  // fenêtre : ciel de nuit, lune, arbre noueux
  const { x, y, ww, wh } = win
  const sky = g.createLinearGradient(0, y, 0, y + wh)
  sky.addColorStop(0, '#0d1a2c'); sky.addColorStop(1, '#2a3c52')
  g.fillStyle = sky; g.fillRect(x, y, ww, wh)
  const mx = x + ww * 0.68, my = y + wh * 0.24
  const mg = g.createRadialGradient(mx, my, 0, mx, my, ww * 0.5)
  mg.addColorStop(0, 'rgba(210,225,245,0.5)'); mg.addColorStop(1, 'rgba(210,225,245,0)')
  g.fillStyle = mg; g.fillRect(x, y, ww, wh)
  g.fillStyle = '#e2e8f0'; g.beginPath(); g.arc(mx, my, ww * 0.08, 0, TAU); g.fill()
  // champ et arbre de la sorcière
  g.save(); g.beginPath(); g.rect(x, y, ww, wh); g.clip()
  g.fillStyle = '#070b10'; g.beginPath(); g.moveTo(x, y + wh * 0.82); g.quadraticCurveTo(x + ww * 0.5, y + wh * 0.74, x + ww, y + wh * 0.8); g.lineTo(x + ww, y + wh); g.lineTo(x, y + wh); g.fill()
  const tree = (bx, by, len, a, wd, d) => {
    const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len
    g.lineWidth = wd; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((bx + ex) / 2 + rnd(-len, len) * 0.2, (by + ey) / 2, ex, ey); g.stroke()
    if (d > 0) for (let i = 0; i < 2 + (d > 3 ? 1 : 0); i++) tree(ex, ey, len * rnd(0.6, 0.78), a + rnd(-0.75, 0.75), wd * 0.66, d - 1)
  }
  g.strokeStyle = '#05070a'; g.lineCap = 'round'
  tree(x + ww * 0.3, y + wh * 0.84, wh * 0.2, -Math.PI / 2 - 0.15, ww * 0.035, 6)
  g.restore()
  // encadrement et croisillons
  g.strokeStyle = '#0a0705'; g.lineWidth = u * 0.016
  g.strokeRect(x, y, ww, wh)
  g.lineWidth = u * 0.008
  g.beginPath(); g.moveTo(x + ww / 2, y); g.lineTo(x + ww / 2, y + wh); g.moveTo(x, y + wh / 2); g.lineTo(x + ww, y + wh / 2); g.stroke()
  g.fillStyle = '#1a130c'; g.fillRect(x - u * 0.02, y + wh, ww + u * 0.04, u * 0.018) // appui
  // commode sous la fenêtre (à droite)
  const dx = win.dx, dy = win.dy, dw = win.dw, dh = h - dy
  g.fillStyle = '#0d0906'; g.fillRect(dx, dy, dw, dh)
  g.fillStyle = '#1e150c'; g.fillRect(dx - u * 0.01, dy - u * 0.012, dw + u * 0.02, u * 0.016)
  g.strokeStyle = 'rgba(80,55,30,0.35)'; g.lineWidth = 1.5
  for (let i = 0; i < 3; i++) { g.strokeRect(dx + dw * 0.06, dy + u * 0.03 + i * dh * 0.3, dw * 0.88, dh * 0.24); g.fillStyle = 'rgba(170,130,70,0.4)'; g.fillRect(dx + dw * 0.47, dy + u * 0.03 + i * dh * 0.3 + dh * 0.1, dw * 0.06, 3) }
  return c
}

// Annabelle (évocation) : poupée assise, grand visage pâle, deux tresses, robe à col
function drawDoll(g, x, y, s, t) {
  const k = s / 100
  // robe, bras posés
  g.fillStyle = '#17100c'
  g.beginPath(); g.moveTo(x - 32 * k, y); g.quadraticCurveTo(x - 36 * k, y - 36 * k, x - 16 * k, y - 50 * k); g.lineTo(x + 16 * k, y - 50 * k); g.quadraticCurveTo(x + 36 * k, y - 36 * k, x + 32 * k, y); g.fill()
  g.fillStyle = 'rgba(190,170,140,0.5)'; g.beginPath(); g.moveTo(x - 14 * k, y - 50 * k); g.lineTo(x, y - 41 * k); g.lineTo(x + 14 * k, y - 50 * k); g.lineTo(x, y - 47 * k); g.fill() // col blanc
  g.fillStyle = '#5a1418'; g.beginPath(); g.moveTo(x - 3 * k, y - 44 * k); g.lineTo(x - 7 * k, y - 38 * k); g.lineTo(x + 7 * k, y - 38 * k); g.lineTo(x + 3 * k, y - 44 * k); g.fill() // nœud
  g.fillStyle = '#b8a890'
  g.beginPath(); g.ellipse(x - 20 * k, y - 12 * k, 4 * k, 3 * k, 0, 0, TAU); g.ellipse(x + 20 * k, y - 12 * k, 4 * k, 3 * k, 0, 0, TAU); g.fill() // mains
  // tresses derrière la tête
  g.strokeStyle = '#2a1608'; g.lineWidth = 7 * k; g.lineCap = 'round'
  g.beginPath(); g.moveTo(x - 16 * k, y - 76 * k); g.quadraticCurveTo(x - 26 * k, y - 52 * k, x - 22 * k, y - 28 * k); g.moveTo(x + 16 * k, y - 76 * k); g.quadraticCurveTo(x + 26 * k, y - 52 * k, x + 22 * k, y - 28 * k); g.stroke()
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 1.2 * k
  for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const yy = y - 60 * k + i * 6 * k; g.beginPath(); g.moveTo(x + d * 20 * k, yy); g.lineTo(x + d * 26 * k, yy + 3 * k); g.stroke() }
  // visage de porcelaine (éclairé par la bougie) et cheveux à raie au milieu
  const fx = x, fy = y - 70 * k
  const fg = g.createRadialGradient(fx + 5 * k, fy, 2 * k, fx, fy, 18 * k)
  fg.addColorStop(0, '#d8c8b0'); fg.addColorStop(1, '#6a5a48')
  g.fillStyle = fg; g.beginPath(); g.ellipse(fx, fy, 15 * k, 17 * k, 0, 0, TAU); g.fill()
  g.fillStyle = '#2a1608'; g.beginPath(); g.ellipse(fx, fy - 10 * k, 17 * k, 10 * k, 0, Math.PI, TAU); g.fill()
  g.beginPath(); g.moveTo(fx - 17 * k, fy - 10 * k); g.quadraticCurveTo(fx - 8 * k, fy - 6 * k, fx - 1 * k, fy - 18 * k); g.lineTo(fx + 1 * k, fy - 18 * k); g.quadraticCurveTo(fx + 8 * k, fy - 6 * k, fx + 17 * k, fy - 10 * k); g.fill()
  // yeux ronds fixes cernés, sourcils peints, sourire inquiétant
  g.fillStyle = 'rgba(40,20,20,0.55)'; g.beginPath(); g.ellipse(fx - 6 * k, fy + 1 * k, 5 * k, 4.4 * k, 0, 0, TAU); g.ellipse(fx + 6 * k, fy + 1 * k, 5 * k, 4.4 * k, 0, 0, TAU); g.fill()
  g.fillStyle = '#efe8dc'; g.beginPath(); g.arc(fx - 6 * k, fy + 1 * k, 3.2 * k, 0, TAU); g.arc(fx + 6 * k, fy + 1 * k, 3.2 * k, 0, TAU); g.fill()
  const lk = Math.sin(t * 0.004) * 0.8 * k // le regard glisse imperceptiblement
  g.fillStyle = '#0a0606'; g.beginPath(); g.arc(fx - 6 * k + lk, fy + 1.4 * k, 1.8 * k, 0, TAU); g.arc(fx + 6 * k + lk, fy + 1.4 * k, 1.8 * k, 0, TAU); g.fill()
  g.strokeStyle = '#3a1810'; g.lineWidth = 1 * k
  g.beginPath(); g.moveTo(fx - 10 * k, fy - 5 * k); g.lineTo(fx - 3 * k, fy - 4 * k); g.moveTo(fx + 10 * k, fy - 5 * k); g.lineTo(fx + 3 * k, fy - 4 * k); g.stroke()
  g.fillStyle = 'rgba(160,50,50,0.35)'; g.beginPath(); g.arc(fx - 9 * k, fy + 8 * k, 3 * k, 0, TAU); g.arc(fx + 9 * k, fy + 8 * k, 3 * k, 0, TAU); g.fill()
  g.strokeStyle = '#6a1a18'; g.lineWidth = 1.4 * k; g.beginPath(); g.moveTo(fx - 5 * k, fy + 10 * k); g.quadraticCurveTo(fx, fy + 13 * k, fx + 5 * k, fy + 10 * k); g.stroke()
  // jambes pendantes, chaussures
  g.strokeStyle = '#d0c4b0'; g.lineWidth = 5 * k
  g.beginPath(); g.moveTo(x - 10 * k, y - 2 * k); g.lineTo(x - 13 * k, y + 16 * k); g.moveTo(x + 10 * k, y - 2 * k); g.lineTo(x + 13 * k, y + 16 * k); g.stroke()
  g.fillStyle = '#0a0606'; g.beginPath(); g.ellipse(x - 14 * k, y + 18 * k, 4 * k, 2.6 * k, 0, 0, TAU); g.ellipse(x + 14 * k, y + 18 * k, 4 * k, 2.6 * k, 0, 0, TAU); g.fill()
}

const conjLayout = memo('conjuring', (w, h) => {
  const land = w > h
  const ww = land ? w * 0.2 : w * 0.38, wh = land ? h * 0.42 : h * 0.26
  const win = { x: w * (land ? 0.66 : 0.56), y: h * (land ? 0.14 : 0.2), ww, wh }
  win.dx = win.x - ww * 0.1; win.dw = ww * 1.2; win.dy = h * (land ? 0.64 : 0.62)
  return { win, room: conjRoom(w, h, win) }
})
const conjBack = once((ctx, w, h) => ctx.drawImage(conjLayout(w, h).room, 0, 0))

function conjuringSetup(ctx, w, h) {
  const land = w > h, u = Math.min(w, h)
  const { win } = conjLayout(w, h), { ww, wh } = win
  const moonG = glow('190,210,240'), candleG = glow('255,170,70'), warmG = glow('255,210,150'), dustG = glow('230,230,240'), paleG = glow('230,225,215')
  // faisceau de lune projeté au sol, pré-rendu avec l'ombre des croisillons
  const [beam, bg] = layer(w, h)
  const fy = h * 0.92, sh = w * (land ? -0.22 : -0.18)
  const quad = (x0, x1, y0, y1) => { bg.beginPath(); bg.moveTo(x0, y0); bg.lineTo(x1, y0); bg.lineTo(x1 + sh, y1); bg.lineTo(x0 + sh, y1); bg.closePath(); bg.fill() }
  const bgr = bg.createLinearGradient(0, win.y, 0, fy)
  bgr.addColorStop(0, 'rgba(150,175,215,0.16)'); bgr.addColorStop(1, 'rgba(150,175,215,0.05)')
  bg.fillStyle = bgr
  quad(win.x, win.x + ww * 0.48, win.y + wh, fy); quad(win.x + ww * 0.52, win.x + ww, win.y + wh, fy)
  const grain = grainLayer(0.07, true)
  const motes = Array.from({ length: 80 }, () => ({ x: rnd(w * 0.3, w), y: rnd(h), v: rnd(0.05, 0.2), p: rnd(TAU), r: rnd(0.8, 2.2) }))
  const boxX = win.dx + win.dw * 0.7, boxY = win.dy - u * 0.012, bs = u * (land ? 0.11 : 0.12)
  const dollX = win.dx + win.dw * 0.16, dollS = u * (land ? 0.22 : 0.2)
  const candleX = win.dx + win.dw * 0.42
  let t = 0, spin = 0, spinning = true, nextStop = 300, clap = null, nextClap = 30, ghost = null, nextGhost = 260, cloud = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // nuages qui passent devant la lune : la lumière respire
      cloud = 0.65 + 0.35 * Math.sin(t * 0.008) * Math.sin(t * 0.013)
      // silhouette qui passe derrière la fenêtre
      if (!ghost && --nextGhost <= 0) ghost = { p: 0 }
      if (ghost) {
        const q = ghost.p++ / 220, gx = win.x - ww * 0.2 + q * ww * 1.4, gy = win.y + wh * 0.42
        ctx.save(); ctx.beginPath(); ctx.rect(win.x, win.y, ww, wh); ctx.clip()
        ctx.fillStyle = 'rgba(4,5,8,0.9)'
        ctx.beginPath(); ctx.ellipse(gx, gy, ww * 0.05, ww * 0.065, 0, 0, TAU); ctx.fill()
        ctx.beginPath(); ctx.moveTo(gx - ww * 0.12, gy + wh * 0.6); ctx.quadraticCurveTo(gx - ww * 0.08, gy + wh * 0.05, gx, gy + wh * 0.04); ctx.quadraticCurveTo(gx + ww * 0.08, gy + wh * 0.05, gx + ww * 0.12, gy + wh * 0.6); ctx.fill()
        ctx.restore()
        if (q >= 1) { ghost = null; nextGhost = Math.round(rnd(500, 800)) }
      }
      // rideaux de dentelle qui ondulent
      ctx.fillStyle = 'rgba(200,200,210,0.09)'
      for (const side of [0, 1]) {
        const x0 = side ? win.x + ww : win.x, dir = side ? -1 : 1
        ctx.beginPath(); ctx.moveTo(x0 - dir * u * 0.02, win.y - u * 0.03)
        for (let i = 0; i <= 10; i++) { const yy = win.y - u * 0.03 + (wh + u * 0.06) * (i / 10); ctx.lineTo(x0 + dir * (ww * 0.18 + Math.sin(t * 0.03 + i * 0.7 + side) * ww * 0.03 * (i / 10)), yy) }
        ctx.lineTo(x0 - dir * u * 0.02, win.y + wh + u * 0.03); ctx.fill()
      }
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = cloud; ctx.drawImage(beam, 0, 0)
      ctx.globalAlpha = 0.25 * cloud; dot(ctx, moonG, win.x + ww / 2, win.y + wh / 2, ww * 1.1)
      // bougie
      const fl = 0.8 + Math.sin(t * 0.5) * 0.08 + rnd(0.12)
      ctx.globalAlpha = 0.4 * fl; dot(ctx, candleG, candleX, boxY - u * 0.07, u * 0.3)
      ctx.globalAlpha = 0.9; dot(ctx, warmG, candleX + rnd(-0.6, 0.6), boxY - u * 0.062, u * 0.012 * fl)
      // poussière dans le rayon de lune
      for (const m of motes) {
        m.y -= m.v; m.x += Math.sin(t * 0.015 + m.p) * 0.3
        if (m.y < 0) { m.y = h; m.x = rnd(w * 0.3, w) }
        ctx.globalAlpha = (0.2 + 0.4 * Math.sin(t * 0.03 + m.p) ** 2) * cloud; dot(ctx, dustG, m.x, m.y, m.r * 2)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // bougie (cire)
      ctx.fillStyle = '#c8b898'; ctx.fillRect(candleX - u * 0.006, boxY - u * 0.05, u * 0.012, u * 0.05)
      ctx.fillStyle = '#1a120a'; ctx.fillRect(candleX - u * 0.014, boxY - u * 0.004, u * 0.028, u * 0.006)
      // boîte à musique : coffret, miroir, manège qui tourne
      if (--nextStop <= 0) { spinning = !spinning; nextStop = spinning ? Math.round(rnd(300, 500)) : Math.round(rnd(80, 140)) }
      if (spinning) spin += 0.025
      ctx.fillStyle = '#2a1a0e'; ctx.fillRect(boxX - bs * 0.6, boxY - bs * 0.32, bs * 1.2, bs * 0.32)
      ctx.fillStyle = 'rgba(200,160,90,0.4)'; ctx.fillRect(boxX - bs * 0.6, boxY - bs * 0.32, bs * 1.2, 2)
      ctx.fillStyle = '#20140a'; ctx.beginPath(); ctx.moveTo(boxX - bs * 0.6, boxY - bs * 0.32); ctx.lineTo(boxX - bs * 0.5, boxY - bs * 1.25); ctx.lineTo(boxX + bs * 0.5, boxY - bs * 1.25); ctx.lineTo(boxX + bs * 0.6, boxY - bs * 0.32); ctx.fill() // couvercle
      ctx.fillStyle = 'rgba(170,190,215,0.25)'; ctx.fillRect(boxX - bs * 0.4, boxY - bs * 1.15, bs * 0.8, bs * 0.7) // miroir
      // le manège : toit, mât, chevaux en orbite
      const cx = boxX, cy = boxY - bs * 0.55
      ctx.fillStyle = '#3a2412'; ctx.fillRect(cx - 1.5, cy - bs * 0.38, 3, bs * 0.4)
      ctx.beginPath(); ctx.moveTo(cx - bs * 0.38, cy - bs * 0.34); ctx.lineTo(cx, cy - bs * 0.6); ctx.lineTo(cx + bs * 0.38, cy - bs * 0.34); ctx.fill()
      const order = [0, 1, 2, 3, 4].map((i) => spin + (i * TAU) / 5).sort((a, b) => Math.sin(a) - Math.sin(b))
      for (const a of order) {
        const px = cx + Math.cos(a) * bs * 0.32, py = cy - bs * 0.1 + Math.sin(a) * bs * 0.06 + Math.sin(spin * 3 + a) * bs * 0.04
        ctx.fillStyle = Math.sin(a) > 0 ? '#c9b48a' : '#6e5c40'
        ctx.beginPath(); ctx.ellipse(px, py, bs * 0.07, bs * 0.045, 0, 0, TAU); ctx.fill()
        ctx.fillRect(px - 0.7, py - bs * 0.22, 1.4, bs * 0.22)
      }
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + (spinning ? 0.15 * Math.sin(t * 0.2) : 0)
      dot(ctx, warmG, cx, cy - bs * 0.2, bs * 0.7)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // la poupée assise au bord de la commode
      drawDoll(ctx, dollX, boxY + u * 0.005, dollS, t)
      // deux mains pâles sortent de l'ombre et claquent deux fois
      if (!clap && --nextClap <= 0) clap = { p: 0, x: land ? rnd(w * 0.5, w * 0.62) : rnd(w * 0.2, w * 0.4), y: h * (land ? rnd(0.5, 0.62) : rnd(0.62, 0.7)) }
      if (clap) {
        const P = clap.p++, a = clamp(P / 30) * clamp((170 - P) / 30)
        const ph = P > 50 && P < 130 ? ((P - 50) % 40) / 40 : 1
        const gap = (ph < 0.15 ? ph / 0.15 * 0 : Math.min(1, (ph - 0.15) / 0.5)) * u * 0.05 + u * 0.004
        const hs = u * 0.035
        ctx.globalAlpha = a * 0.8; ctx.fillStyle = '#cfc6b6'; ctx.strokeStyle = '#cfc6b6'; ctx.lineCap = 'round'
        for (const d of [-1, 1]) {
          // paume dressée, doigts tendus, l'avant-bras se perd dans l'ombre
          const hx = clap.x + d * (gap / 2 + hs * 0.35)
          ctx.beginPath(); ctx.ellipse(hx, clap.y, hs * 0.32, hs * 0.45, d * 0.08, 0, TAU); ctx.fill()
          ctx.lineWidth = hs * 0.13
          for (let f = 0; f < 4; f++) { const fx = hx + d * (-0.2 + f * 0.13) * hs * 0.5 - d * hs * 0.05; ctx.beginPath(); ctx.moveTo(fx, clap.y - hs * 0.3); ctx.lineTo(fx + d * f * hs * 0.03, clap.y - hs * (0.95 - Math.abs(f - 1.5) * 0.12)); ctx.stroke() }
          ctx.beginPath(); ctx.moveTo(hx + d * hs * 0.25, clap.y); ctx.lineTo(hx + d * hs * 0.5, clap.y - hs * 0.4); ctx.stroke() // pouce
          ctx.globalAlpha = a * 0.45; ctx.fillRect(hx - hs * 0.2, clap.y + hs * 0.3, hs * 0.4, hs * 0.5)
          ctx.globalAlpha = a * 0.15; ctx.fillRect(hx - hs * 0.2, clap.y + hs * 0.8, hs * 0.4, hs * 0.4)
          ctx.globalAlpha = a * 0.8
        }
        if (ph < 0.12 && P > 50) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25; dot(ctx, paleG, clap.x, clap.y, hs * 2.5); ctx.globalCompositeOperation = 'source-over' }
        ctx.globalAlpha = 1
        if (P >= 170) { clap = null; nextClap = Math.round(rnd(380, 600)) }
      }
      grain(ctx, w, h)
    },
  }
}

// ═════════ Scarface (1983) : coucher de soleil sur Miami, globe « le monde est à toi », dirigeable, palmiers ═════════
function decoSkyline(w, H, land) {
  // hôtels Art déco d'Ocean Drive, avec leurs liserés néon dans un calque séparé (bande basse de l'écran seulement)
  const u = Math.min(w, H), h = Math.round(H * 0.3)
  const [c, g] = layer(w, h)
  const [n, ng] = layer(w, h)
  const base = h
  const neon = ['255,79,160', '80,230,255', '190,110,255', '255,140,90']
  let x = -10
  while (x < w) {
    const bw = rnd(70, 150) * (u / 800), bh = rnd(0.08, land ? 0.2 : 0.14) * H
    const right = x > w * 0.55, hh = bh * (right ? 1.1 : 0.85)
    g.fillStyle = '#12061a'
    g.fillRect(x, base - hh, bw, hh)
    // gradins et tour centrale typiques
    g.fillRect(x + bw * 0.15, base - hh - u * 0.012, bw * 0.7, u * 0.012)
    if (Math.random() < 0.6) { g.fillRect(x + bw * 0.4, base - hh - u * 0.05, bw * 0.2, u * 0.05); g.beginPath(); g.arc(x + bw * 0.5, base - hh - u * 0.05, bw * 0.1, Math.PI, TAU); g.fill() }
    // fenêtres en bandeaux, pastel éteint ou allumées
    for (let yy = base - hh + u * 0.025; yy < base - u * 0.02; yy += u * 0.022) {
      g.fillStyle = Math.random() < 0.3 ? 'rgba(255,200,150,0.35)' : 'rgba(60,30,80,0.6)'
      g.fillRect(x + bw * 0.12, yy, bw * 0.76, u * 0.006)
    }
    // néons : liseré de toit + bande verticale
    const col = neon[Math.floor(rnd(neon.length))]
    ng.strokeStyle = `rgba(${col},0.9)`; ng.lineWidth = 2
    ng.beginPath(); ng.moveTo(x + 2, base - hh + 2); ng.lineTo(x + bw - 2, base - hh + 2); ng.stroke()
    if (Math.random() < 0.5) { ng.beginPath(); ng.moveTo(x + bw * 0.5, base - hh + u * 0.02); ng.lineTo(x + bw * 0.5, base - u * 0.03); ng.stroke() }
    if (Math.random() < 0.4) { ng.beginPath(); ng.arc(x + bw * 0.5, base - hh - u * 0.05, bw * 0.1, Math.PI, TAU); ng.stroke() }
    x += bw + rnd(0, 10)
  }
  return { c, n }
}

function globeSprite(R) {
  // sphère dorée éclairée (la rotation des méridiens est dessinée par-dessus)
  const S = Math.ceil(R * 2 + 4)
  const [c, g] = layer(S, S)
  const r = S / 2
  const gr = g.createRadialGradient(r - R * 0.4, r - R * 0.45, R * 0.05, r, r, R)
  gr.addColorStop(0, '#fff2c0'); gr.addColorStop(0.25, '#e9b25a'); gr.addColorStop(0.7, '#8a4a22'); gr.addColorStop(1, '#2a0e18')
  g.fillStyle = gr; g.beginPath(); g.arc(r, r, R, 0, TAU); g.fill()
  // reflet rose du couchant sur le bord droit
  const rim = g.createRadialGradient(r + R * 0.7, r + R * 0.1, 0, r + R * 0.7, r + R * 0.1, R * 0.7)
  rim.addColorStop(0, 'rgba(255,90,170,0.55)'); rim.addColorStop(1, 'rgba(255,90,170,0)')
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = rim; g.fillRect(0, 0, S, S)
  return c
}

function palm(g, x, y, s, t, ph) {
  const sway = Math.sin(t * 0.02 + ph) * s * 0.03
  const tx = x + s * 0.16 + sway, ty = y - s
  g.strokeStyle = '#0c0410'; g.fillStyle = '#0c0410'; g.lineCap = 'round'
  // tronc annelé
  g.lineWidth = s * 0.035
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * 0.01, y - s * 0.55, tx, ty); g.stroke()
  // palmes : nervure arquée + folioles qui pendent
  for (let i = 0; i < 9; i++) {
    const side = i % 2 ? 1 : -1, a = (i / 8 - 0.5) * 2.6 + Math.sin(t * 0.03 + ph + i) * 0.05
    const L = s * (0.32 + 0.06 * Math.cos(i * 1.7))
    const ex = tx + Math.sin(a) * L, ey = ty - Math.cos(a) * L * 0.35 + L * 0.45 * Math.abs(Math.sin(a))
    const cx = tx + Math.sin(a) * L * 0.5, cy = ty - L * 0.35
    g.lineWidth = s * 0.008
    g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke()
    g.lineWidth = s * 0.006
    g.beginPath()
    for (let f = 0.15; f < 1; f += 0.07) {
      const px = (1 - f) * (1 - f) * tx + 2 * (1 - f) * f * cx + f * f * ex, py = (1 - f) * (1 - f) * ty + 2 * (1 - f) * f * cy + f * f * ey
      const fl = s * 0.07 * (1 - f * 0.6)
      g.moveTo(px, py); g.lineTo(px + side * fl * 0.3, py + fl)
      g.moveTo(px, py); g.lineTo(px - side * fl * 0.1, py + fl * 0.9)
    }
    g.stroke()
  }
  g.beginPath(); g.arc(tx, ty + s * 0.01, s * 0.025, 0, TAU); g.fill() // noix de coco
}

function scarfaceSetup(ctx, w, h) {
  const land = w > h, u = Math.min(w, h)
  const hor = h * 0.62 // même horizon que le dégradé CSS
  const sunX = w * (land ? 0.58 : 0.55), sunR = u * (land ? 0.2 : 0.24)
  // soleil rayé pré-rendu
  const [sun, sg] = layer(sunR * 2, sunR * 2)
  const sgr = sg.createLinearGradient(0, 0, 0, sunR * 2)
  sgr.addColorStop(0, '#ffe680'); sgr.addColorStop(0.45, '#ff9a4a'); sgr.addColorStop(1, '#ff2f8a')
  sg.fillStyle = sgr; sg.beginPath(); sg.arc(sunR, sunR, sunR, 0, TAU); sg.fill()
  sg.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 8; i++) { const yy = sunR * (1.05 + i * 0.12), th = sunR * 0.012 * (i + 1); sg.fillRect(0, yy, sunR * 2, th) }
  const sky = decoSkyline(w, h, land)
  const R = u * (land ? 0.12 : 0.13)
  const globe = globeSprite(R)
  const gx = w * (land ? 0.82 : 0.76), gy = h * (land ? 0.52 : 0.58)
  const pinkG = glow('255,79,160'), sunG = glow('255,150,80'), cyanG = glow('80,230,255'), goldG = glow('255,220,140'), whiteG = glow('255,240,230')
  const glints = Array.from({ length: 70 }, () => ({ x: rnd(-sunR * 1.3, sunR * 1.3), y: rnd(1), p: rnd(TAU), l: rnd(6, 30) }))
  const birds = Array.from({ length: 5 }, () => ({ x: rnd(w * 0.4, w), y: rnd(h * 0.2, h * 0.45), v: rnd(0.3, 0.7), p: rnd(TAU), s: rnd(5, 9) }))
  const cars = Array.from({ length: 4 }, (_, i) => ({ x: rnd(w), v: (i % 2 ? -1 : 1) * rnd(1, 2.2) }))
  const palms = land
    ? [{ x: w * 0.05, s: h * 0.5, p: 0 }, { x: w * 0.14, s: h * 0.38, p: 1.7 }, { x: w * 0.95, s: h * 0.46, p: 3 }]
    : [{ x: w * 0.04, s: h * 0.36, p: 0 }, { x: w * 0.97, s: h * 0.32, p: 3 }]
  const grain = grainLayer(0.06, true)
  const blimp = { x: w * 1.2, y: h * (land ? 0.2 : 0.16), s: u * (land ? 0.2 : 0.24) }
  let t = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // halo du couchant
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.45; dot(ctx, sunG, sunX, hor, sunR * 2)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // le dirigeable passe lentement, guirlande lumineuse qui court
      blimp.x -= 0.35
      if (blimp.x < -blimp.s * 1.5) blimp.x = w + blimp.s * 1.5
      const bs = blimp.s, bx = blimp.x, by = blimp.y + Math.sin(t * 0.02) * 3
      ctx.fillStyle = '#1c0a24'
      ctx.beginPath(); ctx.ellipse(bx, by, bs * 0.5, bs * 0.15, 0, 0, TAU); ctx.fill()
      ctx.beginPath(); ctx.moveTo(bx + bs * 0.38, by); ctx.lineTo(bx + bs * 0.56, by - bs * 0.14); ctx.lineTo(bx + bs * 0.52, by); ctx.lineTo(bx + bs * 0.56, by + bs * 0.12); ctx.fill() // empennage
      ctx.fillRect(bx - bs * 0.07, by + bs * 0.14, bs * 0.14, bs * 0.04) // nacelle
      ctx.fillStyle = 'rgba(255,170,120,0.3)'; ctx.beginPath(); ctx.ellipse(bx, by - bs * 0.06, bs * 0.42, bs * 0.05, 0, Math.PI, TAU); ctx.fill()
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 14; i++) {
        const on = (Math.floor(t / 4) + i) % 4 === 0
        ctx.globalAlpha = on ? 0.95 : 0.25
        dot(ctx, i % 2 ? cyanG : whiteG, bx - bs * 0.32 + i * bs * 0.05, by + Math.sin((i / 13) * Math.PI) * -bs * 0.01, on ? 4 : 2.5)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // soleil rayé posé sur l'horizon, qui descend imperceptiblement
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, hor); ctx.clip()
      ctx.globalAlpha = 0.82
      ctx.drawImage(sun, sunX - sunR, hor - sunR * (1.15 + Math.sin(t * 0.004) * 0.05))
      ctx.restore(); ctx.globalAlpha = 1
      // reflet vertical du soleil sur la mer
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25
      ctx.fillStyle = '#ff7a50'; ctx.fillRect(sunX - sunR * 0.5, hor, sunR, 2)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // mer et reflets qui scintillent sous le soleil
      ctx.globalCompositeOperation = 'lighter'
      for (const s of glints) {
        const yy = hor + 2 + s.y ** 1.6 * (h - hor) * 0.75, spread = 0.4 + s.y * 0.9
        ctx.globalAlpha = (0.25 + 0.5 * Math.sin(t * 0.08 + s.p) ** 2) * (1 - s.y * 0.6)
        ctx.fillStyle = s.y < 0.3 ? '#ffb070' : '#ff5fa8'
        ctx.fillRect(sunX + s.x * spread + Math.sin(t * 0.03 + s.p) * 6, yy, s.l * (1 - s.y * 0.4), 1.6)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // mouettes
      ctx.strokeStyle = '#1a0820'; ctx.lineWidth = 1.5
      for (const b of birds) {
        b.x -= b.v; if (b.x < -20) { b.x = w + 20; b.y = rnd(h * 0.2, h * 0.45) }
        const f = Math.sin(t * 0.2 + b.p) * b.s * 0.5
        ctx.beginPath(); ctx.moveTo(b.x - b.s, b.y - f); ctx.quadraticCurveTo(b.x - b.s * 0.4, b.y - b.s * 0.2, b.x, b.y); ctx.quadraticCurveTo(b.x + b.s * 0.4, b.y - b.s * 0.2, b.x + b.s, b.y - f); ctx.stroke()
      }
      // Ocean Drive : hôtels, néons qui grésillent, phares des voitures
      const skyY = h - sky.c.height
      ctx.drawImage(sky.c, 0, skyY)
      ctx.globalCompositeOperation = 'lighter'
      const buzz = Math.random() < 0.04 ? 0.3 : 1
      ctx.globalAlpha = (0.75 + Math.sin(t * 0.05) * 0.1) * buzz; ctx.drawImage(sky.n, 0, skyY)
      ctx.globalAlpha = 0.22; ctx.drawImage(sky.n, -1, skyY - 2, w + 2, sky.n.height + 4) // halo des néons
      for (const c of cars) {
        c.x += c.v; if (c.x > w + 30) c.x = -30; if (c.x < -30) c.x = w + 30
        const cy = h - u * 0.012
        ctx.globalAlpha = 0.85
        dot(ctx, c.v > 0 ? whiteG : pinkG, c.x, cy, 6); dot(ctx, c.v > 0 ? whiteG : pinkG, c.x + (c.v > 0 ? -10 : 10), cy, 6)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // le globe sur sa colonne : méridiens qui tournent, anneau incliné
      const ped = R * 0.5
      ctx.fillStyle = '#14061c'
      ctx.fillRect(gx - ped * 0.45, gy + R * 1.2, ped * 0.9, h) // fût
      ctx.fillRect(gx - ped * 0.75, gy + R * 1.02, ped * 1.5, R * 0.1) // chapiteau à gradins
      ctx.fillRect(gx - ped * 0.6, gy + R * 1.12, ped * 1.2, R * 0.1)
      ctx.beginPath(); ctx.moveTo(gx - ped * 0.35, gy + R * 1.02); ctx.lineTo(gx, gy + R * 0.85); ctx.lineTo(gx + ped * 0.35, gy + R * 1.02); ctx.fill() // support
      for (let i = -1; i <= 1; i++) { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(gx + i * ped * 0.25 - 1, gy + R * 1.25, 2, h) } // cannelures
      ctx.fillStyle = 'rgba(255,79,160,0.45)'; ctx.fillRect(gx + ped * 0.42, gy + R * 1.2, 2, h - gy - R * 1.2) // néon qui lèche la colonne
      ctx.fillStyle = 'rgba(255,200,120,0.5)'; ctx.fillRect(gx - ped * 0.75, gy + R * 1.02, ped * 1.5, 1.5)
      const tilt = -0.32
      const ring = (front) => {
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(tilt)
        ctx.strokeStyle = '#d9a04a'; ctx.lineWidth = R * 0.11
        ctx.beginPath(); ctx.ellipse(0, 0, R * 1.42, R * 0.38, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke()
        ctx.strokeStyle = 'rgba(255,240,200,0.6)'; ctx.lineWidth = R * 0.02
        ctx.beginPath(); ctx.ellipse(0, -R * 0.03, R * 1.42, R * 0.38, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke()
        if (front) { ctx.fillStyle = 'rgba(70,20,20,0.7)'; for (let i = 1; i < 12; i++) { const a = (i / 12) * Math.PI; ctx.beginPath(); ctx.arc(Math.cos(a) * R * 1.42, Math.sin(a) * R * 0.38, R * 0.022, 0, TAU); ctx.fill() } }
        ctx.restore()
      }
      ring(false)
      ctx.drawImage(globe, gx - globe.width / 2, gy - globe.height / 2)
      ctx.save(); ctx.beginPath(); ctx.arc(gx, gy, R, 0, TAU); ctx.clip()
      ctx.translate(gx, gy); ctx.rotate(tilt * 0.6)
      ctx.strokeStyle = 'rgba(70,25,10,0.55)'; ctx.lineWidth = Math.max(1, R * 0.018)
      for (let i = -2; i <= 2; i++) { const yy = (i / 3) * R; ctx.beginPath(); ctx.ellipse(0, yy, Math.sqrt(R * R - yy * yy), R * 0.08, 0, 0, TAU); ctx.stroke() }
      for (let i = 0; i < 8; i++) {
        const a = ((t * 0.006 + i / 8) % 1) * Math.PI, rx = Math.cos(a) * R
        ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(rx), R, 0, rx > 0 ? -Math.PI / 2 : Math.PI / 2, rx > 0 ? Math.PI / 2 : Math.PI * 1.5); ctx.stroke()
      }
      // continents stylisés qui défilent
      ctx.fillStyle = 'rgba(90,40,15,0.35)'
      for (let i = 0; i < 4; i++) {
        const a = ((t * 0.006 + i * 0.27) % 1) * TAU, cx = Math.sin(a) * R * 0.8
        if (Math.cos(a) > 0) { ctx.beginPath(); ctx.ellipse(cx, (i - 1.5) * R * 0.35, R * 0.22 * Math.cos(a), R * 0.2, 0, 0, TAU); ctx.fill() }
      }
      ctx.restore()
      ring(true)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.4 + 0.2 * Math.sin(t * 0.05); dot(ctx, goldG, gx - R * 0.4, gy - R * 0.45, R * 0.35)
      ctx.globalAlpha = 0.25; dot(ctx, pinkG, gx, gy, R * 1.9)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // palmiers au premier plan
      for (const p of palms) palm(ctx, p.x, h + 4, p.s, t, p.p)
      grain(ctx, w, h)
    },
  }
}

// ═════════ Le Jour d'après (2004) : Manhattan gelée sous l'œil de la super-tempête ═════════
function stormSprite(S) {
  // super-cellule vue du sol : bras spiralés sombres à bords clairs, œil dégagé au centre (rendu demi-résolution)
  const [c, g] = layer(S, S)
  const r = S / 2
  const dark = glow('34,42,54'), light = glow('214,224,236'), mid = glow('96,110,126')
  for (let i = 0; i < 1400; i++) {
    const k = Math.random() ** 0.8, d = r * (0.13 + k * 0.87)
    const arm = Math.floor(rnd(3)) * (TAU / 3)
    const a = Math.log(d / (r * 0.13)) * 2.2 + arm + rnd(-0.28, 0.28)
    const x = r + Math.cos(a) * d, y = r + Math.sin(a) * d, s = rnd(8, 26) * (S / 600) * (0.6 + k)
    const off = rnd(-0.28, 0.28) // bord d'attaque clair, traîne sombre
    g.globalAlpha = rnd(0.14, 0.3) * (1 - k * 0.5)
    dot(g, off > 0.12 ? light : off < -0.1 ? dark : mid, x, y, s)
  }
  // l'œil : ciel bleu nuit dégagé, liseré blanc
  g.globalAlpha = 1
  const e = g.createRadialGradient(r, r, 0, r, r, r * 0.17)
  e.addColorStop(0, 'rgba(14,28,52,0.95)'); e.addColorStop(0.7, 'rgba(24,44,72,0.8)'); e.addColorStop(1, 'rgba(24,44,72,0)')
  g.fillStyle = e; g.fillRect(r - r * 0.2, r - r * 0.2, r * 0.4, r * 0.4)
  for (let i = 0; i < 160; i++) { const a = rnd(TAU), d = r * rnd(0.13, 0.18); g.globalAlpha = rnd(0.15, 0.35); dot(g, light, r + Math.cos(a) * d, r + Math.sin(a) * d, rnd(4, 10) * (S / 600)) }
  g.globalAlpha = 1
  for (let i = 0; i < 25; i++) { g.fillStyle = `rgba(230,240,255,${rnd(0.3, 0.8)})`; g.fillRect(r + rnd(-r * 0.09, r * 0.09), r + rnd(-r * 0.09, r * 0.09), 1, 1) } // étoiles dans l'œil
  return c
}

function nycSprite(w, h, land) {
  const [c, g] = layer(w, h)
  const u = Math.min(w, h)
  const base = h
  const drawRow = (col, hmin, hmax, wmin, wmax, snow, ice) => {
    let x = -20
    while (x < w) {
      const bw = rnd(wmin, wmax) * (u / 800), bh = rnd(hmin, hmax) * h
      g.fillStyle = col; g.fillRect(x, base - bh, bw, bh)
      if (Math.random() < 0.3) { g.fillRect(x + bw * 0.2, base - bh - u * 0.03, bw * 0.6, u * 0.03) }
      if (snow) { g.fillStyle = 'rgba(225,240,255,0.6)'; g.fillRect(x - 1, base - bh - 1, bw + 2, 3); g.fillRect(x - 1, base - bh - 1, 2, bh * rnd(0.2, 0.6)) }
      if (ice) { // stalactites sous les corniches, fenêtres givrées
        g.fillStyle = 'rgba(200,230,250,0.45)'
        for (let k = 0; k < 3; k++) { const yy = base - bh * rnd(0.3, 0.98); for (let ix = x + 2; ix < x + bw - 2; ix += rnd(3, 7)) { g.beginPath(); g.moveTo(ix, yy); g.lineTo(ix + 1.5, yy + rnd(3, 14)); g.lineTo(ix + 3, yy); g.fill() } }
        for (let yy = base - bh + 6; yy < base; yy += 7) for (let xx = x + 3; xx < x + bw - 4; xx += 6) {
          const r = Math.random()
          g.fillStyle = r < 0.03 ? 'rgba(255,190,110,0.5)' : 'rgba(140,170,200,0.12)' // rares fenêtres encore éclairées
          if (r < 0.5) g.fillRect(xx, yy, 3, 3)
        }
      }
      x += bw + rnd(1, 6)
    }
  }
  drawRow('#5a6a7a', 0.15, 0.4, 30, 70, false, false)
  // l'Empire State, givré, au centre-droit
  const ex = w * (land ? 0.62 : 0.6), eh = h * (land ? 0.8 : 0.66), ew = u * 0.09
  g.fillStyle = '#3e4c5a'
  g.fillRect(ex - ew / 2, base - eh * 0.55, ew, eh * 0.55)
  g.fillRect(ex - ew * 0.38, base - eh * 0.72, ew * 0.76, eh * 0.2)
  g.fillRect(ex - ew * 0.26, base - eh * 0.85, ew * 0.52, eh * 0.15)
  g.fillRect(ex - ew * 0.14, base - eh * 0.93, ew * 0.28, eh * 0.09)
  g.fillRect(ex - ew * 0.05, base - eh, ew * 0.1, eh * 0.08)
  g.fillRect(ex - 1, base - eh * 1.08, 2, eh * 0.08)
  g.fillStyle = 'rgba(230,245,255,0.65)'
  for (const [yy, ww] of [[0.55, 0.5], [0.72, 0.38], [0.85, 0.26], [0.93, 0.14]]) { g.fillRect(ex - ew * ww - 1, base - eh * yy - 1, ew * ww * 2 + 2, 3); for (let ix = ex - ew * ww; ix < ex + ew * ww; ix += 4) g.fillRect(ix, base - eh * yy + 2, 1.5, rnd(3, 10)) }
  g.fillStyle = 'rgba(140,170,200,0.15)'; for (let yy = base - eh * 0.9; yy < base; yy += 6) g.fillRect(ex - ew * 0.12, yy, ew * 0.24, 1.5)
  drawRow('#2e3a46', 0.1, 0.32, 40, 90, true, false)
  drawRow('#161e27', 0.04, land ? 0.24 : 0.2, 50, 110, true, true)
  // congères
  g.fillStyle = '#c8d6e2'
  g.beginPath(); g.moveTo(0, base)
  for (let x = 0; x <= w; x += w / 14) g.lineTo(x, base - h * (0.02 + Math.random() * 0.05))
  g.lineTo(w, base); g.fill()
  g.fillStyle = 'rgba(255,255,255,0.45)'
  g.beginPath(); g.moveTo(0, base)
  for (let x = 0; x <= w; x += w / 20) g.lineTo(x, base - h * (0.01 + Math.random() * 0.025))
  g.lineTo(w, base); g.fill()
  return c
}

function libertySprite(H) {
  // statue de la Liberté prise dans la glace (bras levé à droite, torche, couronne à rayons)
  const W = Math.round(H * 0.5)
  const [c, g] = layer(W, H)
  const k = H / 400
  const X = (x) => x * k
  g.fillStyle = '#26343e'
  g.beginPath()
  const P = [[118, 30], [122, 6], [128, 8], [124, 34], [128, 46], [124, 78], [128, 100], [120, 104], [124, 174], [142, 314], [52, 314], [66, 204], [62, 124], [66, 104], [84, 82], [82, 70], [68, 66], [68, 52], [82, 36], [70, 26], [86, 30], [86, 16], [94, 28], [100, 16], [102, 30], [116, 24], [106, 36], [112, 40]]
  P.forEach(([x, y], i) => (i ? g.lineTo(X(x), y * k) : g.moveTo(X(x), y * k)))
  g.closePath(); g.fill()
  g.fillRect(X(116), 0, 12 * k, 10 * k) // torche
  g.fillRect(W * 0.08, 314 * k, W * 0.78, 30 * k) // socle
  g.fillRect(W * 0.02, 344 * k, W * 0.9, H - 344 * k)
  // givre sur le côté au vent, stalactites sous le bras et le socle
  g.globalCompositeOperation = 'source-atop'
  const gr = g.createLinearGradient(X(52), 0, X(142), 0)
  gr.addColorStop(0, 'rgba(220,240,255,0.45)'); gr.addColorStop(0.35, 'rgba(220,240,255,0.08)'); gr.addColorStop(1, 'rgba(220,240,255,0)')
  g.fillStyle = gr; g.fillRect(0, 0, W, H)
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = 'rgba(215,235,250,0.55)'
  for (const [y0, x0, x1] of [[344, 0.02, 0.92], [314, 0.08, 0.86]]) for (let x = W * x0; x < W * x1; x += rnd(3, 6)) { g.beginPath(); g.moveTo(x, y0 * k); g.lineTo(x + 1.5, y0 * k + rnd(4, 16) * k); g.lineTo(x + 3, y0 * k); g.fill() }
  g.fillRect(W * 0.02, 344 * k - 2, W * 0.9, 3)
  return c
}

function frostCorner(S) {
  // cristaux de givre qui envahissent un coin de l'écran
  const [c, g] = layer(S, S)
  g.strokeStyle = 'rgba(225,242,255,0.5)'; g.lineCap = 'round'
  const branch = (x, y, a, l, d) => {
    const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l
    g.lineWidth = Math.max(0.5, d * 0.45); g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke()
    if (d <= 0) return
    for (let i = 1; i <= 3; i++) {
      const f = i / 4, bx = x + (ex - x) * f, by = y + (ey - y) * f
      branch(bx, by, a + 1.05, l * 0.32, d - 1.5); branch(bx, by, a - 1.05, l * 0.32, d - 1.5)
    }
    branch(ex, ey, a + rnd(-0.3, 0.3), l * 0.6, d - 1)
  }
  for (let i = 0; i < 7; i++) branch(0, 0, rnd(0.05, 1.5), S * rnd(0.2, 0.4), 4)
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, S)
  gr.addColorStop(0, 'rgba(230,245,255,0.35)'); gr.addColorStop(1, 'rgba(230,245,255,0)')
  g.fillStyle = gr; g.fillRect(0, 0, S, S)
  return c
}

const daLayout = memo('dayafter', (w, h) => {
  const land = w > h, u = Math.min(w, h)
  // décor figé : ville gelée, pétrolier échoué, statue de la Liberté au premier plan
  const [c, g] = layer(w, h)
  const city = nycSprite(w, Math.round(h * 0.62), land)
  g.drawImage(city, 0, h - city.height)
  // le pétrolier russe échoué dans la rue
  const sx0 = w * (land ? 0.2 : 0.02), sy0 = h * 0.95, sl = u * (land ? 0.55 : 0.6)
  g.fillStyle = '#10171e'
  g.beginPath(); g.moveTo(sx0, sy0); g.lineTo(sx0 + sl * 0.92, sy0 - sl * 0.04); g.quadraticCurveTo(sx0 + sl * 1.02, sy0 - sl * 0.1, sx0 + sl * 1.06, sy0 - sl * 0.24); g.lineTo(sx0 + sl * 0.9, sy0 - sl * 0.2); g.lineTo(sx0, sy0 - sl * 0.15); g.fill() // coque, proue relevée
  g.fillStyle = 'rgba(120,30,30,0.5)'; g.fillRect(sx0, sy0 - sl * 0.03, sl * 0.9, sl * 0.02) // ligne de flottaison rouge
  g.fillStyle = '#10171e'
  g.fillRect(sx0 + sl * 0.04, sy0 - sl * 0.32, sl * 0.15, sl * 0.18) // château arrière
  g.fillRect(sx0 + sl * 0.07, sy0 - sl * 0.4, sl * 0.04, sl * 0.08) // cheminée
  g.fillStyle = 'rgba(255,190,110,0.35)'; for (let i = 0; i < 4; i++) g.fillRect(sx0 + sl * (0.055 + i * 0.033), sy0 - sl * 0.28, sl * 0.015, sl * 0.012)
  g.strokeStyle = '#10171e'; g.lineWidth = 2
  for (const f of [0.35, 0.55, 0.75]) { g.beginPath(); g.moveTo(sx0 + sl * f, sy0 - sl * 0.15); g.lineTo(sx0 + sl * f, sy0 - sl * 0.3); g.lineTo(sx0 + sl * (f + 0.08), sy0 - sl * 0.2); g.stroke() } // grues
  g.fillStyle = 'rgba(225,240,255,0.65)'
  g.fillRect(sx0 + sl * 0.19, sy0 - sl * 0.16, sl * 0.72, 2.5); g.fillRect(sx0 + sl * 0.04, sy0 - sl * 0.32, sl * 0.15, 2.5)
  // neige amoncelée contre la coque
  g.fillStyle = '#c8d6e2'; g.beginPath(); g.ellipse(sx0 + sl * 0.5, sy0 + sl * 0.02, sl * 0.7, sl * 0.06, 0, 0, TAU); g.fill()
  // la statue, au bord droit
  const lib = libertySprite(Math.round(h * (land ? 0.6 : 0.4)))
  const lx = w - lib.width * (land ? 0.8 : 0.72)
  g.drawImage(lib, lx, h * 0.99 - lib.height)
  return { c, torch: [lx + 122 * (lib.height / 400), h * 0.99 - lib.height + 4] }
})
const daBack = once((ctx, w, h) => ctx.drawImage(daLayout(w, h).c, 0, 0))

// La tempête tourne sur son propre calque, sous la ville
function daStorm(ctx, w, h) {
  const land = w > h, u = Math.min(w, h)
  const S = Math.round(Math.max(w, h) * 0.75)
  const storm = stormSprite(S)
  const sX = w * (land ? 0.72 : 0.68), sY = h * (land ? 0.26 : 0.27)
  const blue = glow('170,210,255')
  let t = 0, bolt = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.save(); ctx.translate(sX, sY); ctx.rotate(t * 0.0012)
      ctx.drawImage(storm, -S, -S, S * 2, S * 2)
      ctx.restore()
      // éclairs internes dans les bras de la tempête
      if (bolt > 0) bolt--
      else if (Math.random() < 0.008) bolt = 6
      if (bolt) {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (bolt % 2 ? 0.3 : 0.12)
        dot(ctx, blue, sX + Math.cos(t) * u * 0.35, sY + u * 0.25 + Math.sin(t) * u * 0.1, u * 0.3)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      }
    },
  }
}

function dayAfterSetup(ctx, w, h) {
  const u = Math.min(w, h)
  const L = daLayout(w, h)
  const frost = frostCorner(Math.round(u * 0.5))
  const white = glow('225,240,255'), warm = glow('255,200,140')
  const flakes = Array.from({ length: 200 }, () => ({ x: rnd(w), y: rnd(h), z: rnd(0.3, 1) }))
  const grain = grainLayer(0.05, false)
  const sX = w * (w > h ? 0.72 : 0.68)
  let t = 0, gust = 0, nextGust = 120, freeze = null, nextFreeze = 60
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // la flamme gelée de la torche garde un reflet
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 0.05); dot(ctx, warm, L.torch[0], L.torch[1], u * 0.03)
      // l'onde de froid : un front de givre descend de l'œil sur la ville
      if (!freeze && --nextFreeze <= 0) freeze = { p: 0 }
      if (freeze) {
        const q = freeze.p++ / 140, fy = q * h * 1.1
        for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.14 * (1 - q); dot(ctx, white, sX + (i - 2.5) * u * 0.2, fy, u * 0.28) }
        ctx.fillStyle = `rgba(210,235,255,${0.07 * (1 - q)})`; ctx.fillRect(w * 0.3, fy - u * 0.03, w * 0.7, u * 0.06)
        if (q >= 1) { freeze = null; nextFreeze = Math.round(rnd(380, 600)) }
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // blizzard : rafales périodiques
      if (--nextGust <= 0) { gust = 1; nextGust = Math.round(rnd(200, 360)) }
      gust *= 0.985
      const vx = 3 + gust * 9, vy = 2 + gust * 2
      ctx.strokeStyle = 'rgba(240,248,255,0.7)'; ctx.lineCap = 'round'
      for (const f of flakes) {
        f.x += vx * f.z; f.y += vy * f.z + Math.sin(t * 0.05 + f.x * 0.01) * 0.4
        if (f.x > w + 10 || f.y > h + 10) { if (Math.random() < 0.5) { f.x = -10; f.y = rnd(h) } else { f.x = rnd(w); f.y = -10 } }
        ctx.lineWidth = f.z * 2.2
        ctx.globalAlpha = 0.25 + f.z * 0.5
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - vx * f.z * 1.6, f.y - vy * f.z * 1.6); ctx.stroke()
      }
      // voile de neige soufflée en bas
      ctx.globalAlpha = 0.22 + gust * 0.25
      for (let i = 0; i < 5; i++) dot(ctx, white, ((t * (2 + gust * 6) + i * w * 0.3) % (w * 1.4)) - w * 0.2, h * 0.94, u * 0.22)
      // givre aux coins (bas-droit, haut-droit, bas-gauche), qui palpite
      ctx.globalAlpha = 0.7 + 0.2 * Math.sin(t * 0.01)
      ctx.save(); ctx.translate(w, h); ctx.rotate(Math.PI); ctx.drawImage(frost, 0, 0); ctx.restore()
      ctx.save(); ctx.translate(w, 0); ctx.scale(-1, 1); ctx.globalAlpha = 0.5; ctx.drawImage(frost, 0, 0); ctx.restore()
      ctx.save(); ctx.translate(0, h); ctx.scale(1, -1); ctx.globalAlpha = 0.45; ctx.drawImage(frost, 0, 0); ctx.restore()
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════ Evil Dead (2013) : la cabane dans les bois, la « force » qui fonce au ras du sol, pluie de sang ═════════
function gnarledTree(g, x, y, H, wd, col) {
  // arbre tordu : tronc courbé + branches récursives qui griffent le ciel
  g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'
  const lean = rnd(-0.25, 0.25)
  const tx = x + lean * H, ty = y - H
  g.beginPath(); g.moveTo(x - wd, y); g.quadraticCurveTo(x + lean * H * 0.3 - wd * 0.5, y - H * 0.5, tx - wd * 0.2, ty); g.lineTo(tx + wd * 0.2, ty); g.quadraticCurveTo(x + lean * H * 0.3 + wd * 0.5, y - H * 0.5, x + wd, y); g.fill()
  const br = (bx, by, a, l, lw, d) => {
    const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l
    g.lineWidth = lw; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((bx + ex) / 2 + rnd(-l, l) * 0.3, (by + ey) / 2 + rnd(-l, l) * 0.2, ex, ey); g.stroke()
    if (d > 0) { const n = d > 2 ? 3 : 2; for (let i = 0; i < n; i++) br(ex, ey, a + rnd(-0.9, 0.9), l * rnd(0.55, 0.75), lw * 0.62, d - 1) }
  }
  for (let i = 0; i < 4; i++) {
    const f = rnd(0.35, 0.95), bx = x + lean * H * f, by = y - H * f
    br(bx, by, -Math.PI / 2 + (Math.random() < 0.5 ? -1 : 1) * rnd(0.5, 1.4), H * rnd(0.15, 0.3), wd * 0.6, 4)
  }
  br(tx, ty, -Math.PI / 2 + rnd(-0.3, 0.3), H * 0.2, wd * 0.4, 4)
}

function forestLayer(w, h, n, col, hmin, hmax, wd, fog) {
  const [c, g] = layer(w, h)
  for (let i = 0; i < n; i++) gnarledTree(g, rnd(-0.05, 1.05) * w, h, h * rnd(hmin, hmax), wd * rnd(0.7, 1.3), col)
  g.fillStyle = col; g.fillRect(0, h - h * 0.04, w, h * 0.04)
  if (fog) { const gr = g.createLinearGradient(0, h * 0.5, 0, h); gr.addColorStop(0, 'rgba(40,55,40,0)'); gr.addColorStop(1, fog); g.fillStyle = gr; g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 0, w, h) }
  return c
}

function cabinSprite(W) {
  const H = W * 0.7
  const [c, g] = layer(W, H)
  g.fillStyle = '#070805'
  g.fillRect(W * 0.08, H * 0.42, W * 0.84, H * 0.58) // murs en rondins
  g.beginPath(); g.moveTo(0, H * 0.46); g.lineTo(W * 0.5, H * 0.08); g.lineTo(W, H * 0.46); g.fill() // toit
  g.fillRect(W * 0.7, H * 0.08, W * 0.07, H * 0.25) // cheminée
  g.strokeStyle = 'rgba(60,50,30,0.35)'; g.lineWidth = 1
  for (let y = H * 0.46; y < H; y += H * 0.05) { g.beginPath(); g.moveTo(W * 0.08, y); g.lineTo(W * 0.92, y); g.stroke() }
  // porche et poteaux
  g.fillStyle = '#050604'; g.fillRect(W * 0.02, H * 0.6, W * 0.96, H * 0.04)
  for (const x of [0.06, 0.36, 0.64, 0.94]) g.fillRect(W * x - 2, H * 0.6, 4, H * 0.4)
  // fenêtres (éclairées dynamiquement) : on découpe des trous
  g.globalCompositeOperation = 'destination-out'
  g.fillRect(W * 0.18, H * 0.66, W * 0.14, H * 0.14); g.fillRect(W * 0.68, H * 0.66, W * 0.14, H * 0.14)
  g.fillRect(W * 0.45, H * 0.66, W * 0.1, H * 0.34) // porte entrouverte
  g.globalCompositeOperation = 'source-over'
  return { c, W, H, wins: [[0.18, 0.66, 0.14, 0.14], [0.68, 0.66, 0.14, 0.14], [0.45, 0.66, 0.1, 0.34]] }
}

// premier plan figé : grands troncs sur les bords, sol, souche où est plantée la tronçonneuse
const evilNear = once((ng, w, h) => {
  const land = w > h, u = Math.min(w, h)
  gnarledTree(ng, w * -0.02, h, h * 1.1, u * 0.05, '#020302')
  gnarledTree(ng, w * 1.02, h, h * 1.15, u * 0.055, '#020302')
  if (land) gnarledTree(ng, w * 0.9, h, h * 0.95, u * 0.03, '#030403')
  ng.fillStyle = '#020302'; ng.beginPath(); ng.moveTo(0, h); ng.lineTo(0, h * 0.92)
  for (let x = 0; x <= w; x += w / 24) ng.lineTo(x, h * (0.9 + Math.random() * 0.03))
  ng.lineTo(w, h); ng.fill()
  // la tronçonneuse plantée dans une haute souche
  const sx = w * (land ? 0.9 : 0.82), sy = h * (land ? 0.68 : 0.76), ss = u * (land ? 0.15 : 0.15)
  ng.fillStyle = '#050604'; ng.beginPath(); ng.moveTo(sx - ss * 0.5, h); ng.lineTo(sx - ss * 0.32, sy - ss * 0.05); ng.lineTo(sx - ss * 0.1, sy - ss * 0.16); ng.lineTo(sx + ss * 0.05, sy - ss * 0.06); ng.lineTo(sx + ss * 0.3, sy - ss * 0.18); ng.lineTo(sx + ss * 0.5, h); ng.fill()
  ng.strokeStyle = 'rgba(90,70,40,0.25)'; ng.lineWidth = 1; for (let i = 1; i < 5; i++) { ng.beginPath(); ng.ellipse(sx, sy - ss * 0.08, ss * 0.06 * i, ss * 0.015 * i, 0, Math.PI, TAU); ng.stroke() } // cernes
  ng.save(); ng.translate(sx, sy - ss * 0.1); ng.rotate(-0.35)
  ng.fillStyle = '#2c302c'; ng.fillRect(-ss * 0.08, -ss * 0.9, ss * 0.16, ss * 0.85) // guide
  ng.fillStyle = 'rgba(200,210,200,0.2)'; ng.fillRect(-ss * 0.08, -ss * 0.9, ss * 0.02, ss * 0.85)
  ng.fillStyle = '#3a3e3a'; for (let i = 0; i < 13; i++) { ng.fillRect(-ss * 0.11, -ss * 0.88 + i * ss * 0.06, ss * 0.03, ss * 0.025); ng.fillRect(ss * 0.08, -ss * 0.86 + i * ss * 0.06, ss * 0.03, ss * 0.025) } // dents
  ng.fillStyle = '#121412'; ng.fillRect(-ss * 0.2, -ss * 1.28, ss * 0.4, ss * 0.4) // moteur
  ng.fillStyle = '#1c1e1c'; for (let i = 0; i < 4; i++) ng.fillRect(-ss * 0.16, -ss * 1.22 + i * ss * 0.08, ss * 0.32, ss * 0.03) // ailettes
  ng.strokeStyle = '#121412'; ng.lineWidth = ss * 0.045; ng.beginPath(); ng.arc(0, -ss * 1.34, ss * 0.16, Math.PI, TAU); ng.stroke() // poignée
  ng.fillStyle = 'rgba(120,8,10,0.9)'; ng.beginPath(); ng.moveTo(-ss * 0.08, -ss * 0.62); ng.lineTo(ss * 0.08, -ss * 0.66); ng.lineTo(ss * 0.08, -ss * 0.3); ng.lineTo(ss * 0.02, -ss * 0.2); ng.lineTo(-ss * 0.08, -ss * 0.36); ng.fill() // sang sur la lame
  ng.restore()
  ng.fillStyle = 'rgba(110,6,10,0.8)'; ng.beginPath(); ng.moveTo(sx - ss * 0.2, sy - ss * 0.1); ng.lineTo(sx - ss * 0.16, sy + ss * 0.5); ng.lineTo(sx - ss * 0.12, sy - ss * 0.1); ng.fill() // coulure sur la souche
})

function evilDeadSetup(ctx, w, h) {
  const land = w > h, u = Math.min(w, h)
  const G = h * (land ? 0.5 : 0.62) // ligne du sol de la clairière
  const far = forestLayer(w, Math.round(h * 0.5), 26, '#1a2418', 0.5, 0.9, u * 0.01, 'rgba(60,80,60,0.6)')
  const mid = forestLayer(w, Math.round(h * 0.62), 14, '#0c110a', 0.55, 0.95, u * 0.018, 'rgba(30,40,28,0.5)')
  const cab = cabinSprite(Math.round(u * (land ? 0.34 : 0.4)))
  const cabX = w * (land ? 0.56 : 0.42), cabY = G - cab.H
  const moonG = glow('220,90,70'), warm = glow('255,150,60'), fogG = glow('70,90,70'), darkG = glow('5,6,4'), leafC = ['#2a1c0e', '#3a2410', '#1c1408']
  const mx = w * (land ? 0.8 : 0.74), my = h * (land ? 0.2 : 0.16), mr = u * 0.08
  const puffs = Array.from({ length: 12 }, () => ({ x: rnd(w), y: rnd(G - h * 0.04, h * 0.95), r: rnd(u * 0.14, u * 0.28), v: rnd(0.15, 0.4) }))
  const leaves = Array.from({ length: 30 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.4, 1), a: rnd(TAU), s: rnd(2, 4), c: leafC[Math.floor(rnd(3))] }))
  const rain = Array.from({ length: 160 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(10, 16) }))
  const smoke = []
  const grain = grainLayer(0.08, true)
  let t = 0, force = null, nextForce = 40, blood = 0, nextBlood = 400, shake = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // lune rouge derrière des nuages qui défilent
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.45; dot(ctx, moonG, mx, my, mr * 2.6)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.85
      ctx.fillStyle = '#c96a50'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill()
      ctx.fillStyle = 'rgba(80,20,15,0.35)'; ctx.beginPath(); ctx.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.25, 0, TAU); ctx.arc(mx + mr * 0.35, my + mr * 0.3, mr * 0.18, 0, TAU); ctx.fill()
      ctx.globalAlpha = 1
      ctx.fillStyle = 'rgba(12,8,8,0.75)'
      for (let i = 0; i < 4; i++) {
        const cx = ((t * (0.25 + i * 0.08) + i * w * 0.35) % (w * 1.6)) - w * 0.3, cy = my - mr * 1.2 + i * mr * 0.7
        ctx.beginPath(); ctx.ellipse(cx, cy, mr * 2.4, mr * 0.22, 0, 0, TAU); ctx.fill()
      }
      // la force fait trembler les arbres sur son passage
      shake *= 0.9
      const sh = shake * Math.sin(t * 1.7) * u * 0.006
      ctx.drawImage(far, sh * 0.3, G - h * 0.02 - far.height)
      ctx.drawImage(mid, sh * 0.6, G + h * 0.01 - mid.height)
      // sol de la clairière, sentier vers la cabane
      ctx.fillStyle = '#070a06'; ctx.fillRect(0, G, w, h - G)
      ctx.fillStyle = 'rgba(40,36,24,0.5)'; ctx.beginPath(); ctx.moveTo(cabX + cab.W * 0.45, G); ctx.lineTo(cabX + cab.W * 0.55, G); ctx.lineTo(cabX + cab.W * 1.4, h); ctx.lineTo(cabX - cab.W * 0.2, h); ctx.fill()
      // la cabane, fenêtres qui vacillent, fumée de la cheminée
      const fl = 0.6 + Math.sin(t * 0.3) * 0.1 + rnd(0.2)
      ctx.fillStyle = `rgba(255,${Math.round(140 + fl * 50)},70,${0.55 + fl * 0.3})`
      for (const [x, y, ww, hh] of cab.wins) ctx.fillRect(cabX + x * cab.W, cabY + y * cab.H, ww * cab.W, hh * cab.H)
      ctx.drawImage(cab.c, cabX, cabY)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.3 * fl; dot(ctx, warm, cabX + cab.W * 0.5, cabY + cab.H * 0.85, cab.W * 0.9)
      ctx.globalCompositeOperation = 'source-over'
      if (t % 14 === 0) smoke.push({ x: cabX + cab.W * 0.735, y: cabY + cab.H * 0.08, r: u * 0.02, l: 0 })
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i]; s.l++; s.y -= 0.5; s.x += 0.25 + Math.sin(s.l * 0.05) * 0.2; s.r += 0.25
        ctx.globalAlpha = 0.25 * (1 - s.l / 220); dot(ctx, fogG, s.x, s.y, s.r)
        if (s.l > 220) smoke.splice(i, 1)
      }
      // brouillard au sol
      for (const p of puffs) {
        p.x += p.v + shake * 4; if (p.x - p.r > w) p.x = -p.r
        ctx.globalAlpha = 0.22; dot(ctx, fogG, p.x, p.y, p.r)
      }
      ctx.globalAlpha = 1
      // « la force » : une vague d'ombre qui fonce au ras du sol vers la cabane
      if (!force && --nextForce <= 0) force = { x: -u * 0.4, y: G + rnd(h * 0.02, h * 0.12), trail: [] }
      if (force) {
        force.x += u * 0.035
        force.trail.push({ x: force.x, y: force.y + Math.sin(force.x * 0.02) * u * 0.02 })
        if (force.trail.length > 18) force.trail.shift()
        shake = Math.max(shake, 1)
        force.trail.forEach((p, i) => { ctx.globalAlpha = (i / force.trail.length) * 0.5; dot(ctx, darkG, p.x, p.y, u * (0.08 + i * 0.008)) })
        ctx.globalCompositeOperation = 'lighter'
        force.trail.forEach((p, i) => { if (i % 3 === 0) { ctx.globalAlpha = 0.15; dot(ctx, fogG, p.x - u * 0.05, p.y - u * 0.03, u * 0.12) } })
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        for (const l of leaves) if (Math.abs(l.x - force.x) < u * 0.1) { l.y -= rnd(2, 6); l.x += 4 }
        if (force.x > w + u * 0.6) { force = null; nextForce = Math.round(rnd(260, 420)) }
      }
      // feuilles mortes
      for (const l of leaves) {
        l.y += l.v; l.x += Math.sin(t * 0.02 + l.a) * 0.7; l.a += 0.04
        if (l.y > h) { l.y = -6; l.x = rnd(w) }
        ctx.fillStyle = l.c
        ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.a); ctx.beginPath(); ctx.ellipse(0, 0, l.s, l.s * 0.45, 0, 0, TAU); ctx.fill(); ctx.restore()
      }
      // pluie de sang (le final du film), par épisodes
      if (blood <= 0 && --nextBlood <= 0) { blood = 300; nextBlood = Math.round(rnd(700, 1000)) }
      if (blood > 0) {
        blood--
        const a = clamp(Math.min(300 - blood, blood) / 60)
        ctx.strokeStyle = `rgba(150,10,14,${0.6 * a})`; ctx.lineWidth = 1.4
        ctx.beginPath()
        for (const r of rain) {
          r.y += r.v; r.x -= 1.2; if (r.y > h) { r.y = -20; r.x = rnd(w * 1.1) }
          ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + 1.8, r.y - r.v * 1.4)
        }
        ctx.stroke()
        ctx.fillStyle = `rgba(80,0,4,${0.12 * a})`; ctx.fillRect(0, 0, w, h)
      }
      grain(ctx, w, h)
    },
  }
}

// ═════════ L'Exorciste (1973) : Merrin sous le réverbère, le faisceau de la fenêtre, brouillard de Georgetown ═════════
function exHouse(w, h, land) {
  const [c, g] = layer(w, h)
  const u = Math.min(w, h)
  const hx = w * (land ? 0.64 : 0.5), hw = u * (land ? 0.36 : 0.42), hb = h * (land ? 0.64 : 0.62), hh = h * (land ? 0.42 : 0.3)
  // arbres nus en arrière-plan
  g.strokeStyle = 'rgba(20,26,32,0.9)'; g.lineCap = 'round'
  const br = (x, y, a, l, lw, d) => { const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); if (d > 0) for (let i = 0; i < 2; i++) br(ex, ey, a + rnd(-0.6, 0.6), l * 0.72, lw * 0.65, d - 1) }
  for (const tx of land ? [0.48, 0.97] : [0.3, 0.98]) br(w * tx, hb, -Math.PI / 2, h * 0.16, u * 0.012, 7)
  // la maison : briques, toit en croupe, lucarnes, volets
  g.fillStyle = '#0b0f13'
  g.fillRect(hx, hb - hh, hw, hh)
  g.beginPath(); g.moveTo(hx - u * 0.015, hb - hh); g.lineTo(hx + hw * 0.12, hb - hh - u * 0.1); g.lineTo(hx + hw * 0.88, hb - hh - u * 0.1); g.lineTo(hx + hw + u * 0.015, hb - hh); g.fill()
  for (const f of [0.3, 0.7]) { g.fillRect(hx + hw * f - u * 0.025, hb - hh - u * 0.13, u * 0.05, u * 0.07); g.beginPath(); g.moveTo(hx + hw * f - u * 0.032, hb - hh - u * 0.13); g.lineTo(hx + hw * f, hb - hh - u * 0.16); g.lineTo(hx + hw * f + u * 0.032, hb - hh - u * 0.13); g.fill() }
  g.fillRect(hx + hw * 0.08, hb - hh - u * 0.15, u * 0.03, u * 0.06) // cheminées
  g.fillRect(hx + hw * 0.86, hb - hh - u * 0.15, u * 0.03, u * 0.06)
  g.strokeStyle = 'rgba(70,60,50,0.12)'; g.lineWidth = 1
  for (let y = hb - hh; y < hb; y += 5) { g.beginPath(); g.moveTo(hx, y); g.lineTo(hx + hw, y); g.stroke() }
  const wins = []
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) {
    const wx = hx + hw * (0.16 + k * 0.29), wy = hb - hh + hh * (0.12 + r * 0.3), ww = hw * 0.12, wh = hh * 0.17
    g.fillStyle = '#05070a'; g.fillRect(wx, wy, ww, wh)
    g.fillStyle = '#0e1418'; g.fillRect(wx - ww * 0.35, wy, ww * 0.28, wh); g.fillRect(wx + ww * 1.07, wy, ww * 0.28, wh) // volets
    g.fillStyle = 'rgba(60,70,80,0.3)'; g.fillRect(wx + ww * 0.48, wy, 1, wh); g.fillRect(wx, wy + wh * 0.5, ww, 1)
    wins.push({ x: wx, y: wy, w: ww, h: wh })
  }
  // porte
  g.fillStyle = '#05070a'; g.fillRect(hx + hw * 0.45, hb - hh * 0.22, hw * 0.1, hh * 0.22)
  // l'escalier de Georgetown, qui plonge le long de la maison
  const sx = hx + hw + u * 0.02
  g.fillStyle = '#080b0e'
  for (let i = 0; i < 14; i++) { const st = u * 0.022; g.fillRect(sx + i * st * 0.9, hb - u * 0.02 + i * st * 0.55, w, st * 0.55) }
  g.strokeStyle = '#0a0e12'; g.lineWidth = 2
  g.beginPath(); g.moveTo(sx, hb - u * 0.08); g.lineTo(sx + u * 0.3, hb + u * 0.08); g.stroke()
  // rue, trottoir pavé
  g.fillStyle = '#06080a'; g.fillRect(0, hb, w, h - hb)
  g.fillStyle = 'rgba(90,100,110,0.1)'; for (let x = 0; x < w; x += u * 0.03) g.fillRect(x, hb + u * 0.01, u * 0.026, 1.5)
  return { c, wins, lit: wins[2], hb, hx, hw }
}

const exLayout = memo('exorcist', (w, h) => exHouse(w, h, w > h))
const exBack = once((ctx, w, h) => ctx.drawImage(exLayout(w, h).c, 0, 0))

function exorcistSetup(ctx, w, h) {
  const land = w > h, u = Math.min(w, h)
  const H = exLayout(w, h)
  const W = H.lit
  const lampX = w * (land ? 0.5 : 0.4), lampTop = H.hb - h * (land ? 0.34 : 0.24)
  const merX = lampX + u * 0.05, merS = h * (land ? 0.17 : 0.12)
  // le faisceau de la fenêtre vers la rue (pré-rendu)
  const [beam, bg] = layer(w, h)
  const bx0 = W.x + W.w / 2, by0 = W.y + W.h / 2, tx = lampX + u * 0.02, ty = H.hb
  const bgr = bg.createLinearGradient(bx0, by0, tx, ty)
  bgr.addColorStop(0, 'rgba(255,240,200,0.5)'); bgr.addColorStop(1, 'rgba(255,240,200,0.06)')
  bg.fillStyle = bgr
  bg.beginPath(); bg.moveTo(W.x, W.y + W.h * 0.2); bg.lineTo(W.x + W.w, W.y); bg.lineTo(tx + u * 0.25, ty); bg.lineTo(tx - u * 0.18, ty); bg.closePath(); bg.fill()
  const warm = glow('255,236,190'), lampG = glow('255,220,150'), fogG = glow('150,160,170'), headG = glow('230,235,255')
  const fogs = Array.from({ length: 14 }, () => ({ x: rnd(w), y: rnd(h * 0.35, h), r: rnd(u * 0.16, u * 0.3), v: rnd(0.1, 0.35), a: rnd(0.14, 0.28) }))
  const leaves = Array.from({ length: 16 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.6, 1.4), a: rnd(TAU), s: rnd(2, 4) }))
  const grain = grainLayer(0.09, false)
  let t = 0, surge = 0, nextSurge = 60, shadow = 0, car = null, nextCar = 300
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // la fenêtre tremble pendant les crises
      const q = surge > 0 ? Math.sin(t * 2.3) * surge * u * 0.0015 : 0
      // fenêtre de Regan : lumière jaune qui vacille, silhouette qui passe
      if (surge > 0) surge -= 0.012
      else if (--nextSurge <= 0) { surge = 1; nextSurge = Math.round(rnd(300, 500)) }
      const fl = 0.75 + Math.sin(t * 0.13) * 0.08 + rnd(0.1) + surge * 0.4
      ctx.fillStyle = `rgba(255,${Math.round(210 + surge * 30)},150,${clamp(0.55 + fl * 0.35)})`
      ctx.fillRect(W.x + q, W.y, W.w, W.h)
      if (shadow > 0 || Math.random() < 0.004) {
        shadow = shadow > 0 ? shadow - 1 : 90
        const p = 1 - shadow / 90
        ctx.save(); ctx.beginPath(); ctx.rect(W.x + q, W.y, W.w, W.h); ctx.clip()
        ctx.fillStyle = 'rgba(30,20,10,0.75)'
        ctx.beginPath(); ctx.ellipse(W.x + W.w * (p * 1.2 - 0.1) + q, W.y + W.h * 0.55, W.w * 0.22, W.h * 0.3, 0, 0, TAU); ctx.fill()
        ctx.fillRect(W.x + W.w * (p * 1.2 - 0.1) - W.w * 0.35 + q, W.y + W.h * 0.78, W.w * 0.7, W.h * 0.3)
        ctx.restore()
      }
      ctx.fillStyle = 'rgba(30,30,30,0.8)'; ctx.fillRect(W.x + W.w * 0.48 + q, W.y, 1.5, W.h); ctx.fillRect(W.x + q, W.y + W.h * 0.5, W.w, 1.5)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = clamp(0.5 + surge * 0.4) * fl; ctx.drawImage(beam, 0, 0)
      ctx.globalAlpha = 0.5 * fl; dot(ctx, warm, W.x + W.w / 2, W.y + W.h / 2, W.w * 2.2)
      // réverbère
      ctx.globalAlpha = 0.55 + Math.sin(t * 0.07) * 0.03; dot(ctx, lampG, lampX, lampTop + u * 0.02, u * 0.28)
      ctx.globalAlpha = 0.9; dot(ctx, lampG, lampX, lampTop + u * 0.02, u * 0.03)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.fillStyle = '#05070a'
      ctx.fillRect(lampX - u * 0.005, lampTop, u * 0.01, H.hb - lampTop)
      ctx.fillRect(lampX - u * 0.012, H.hb - u * 0.04, u * 0.024, u * 0.04)
      ctx.beginPath(); ctx.moveTo(lampX - u * 0.025, lampTop); ctx.lineTo(lampX + u * 0.025, lampTop); ctx.lineTo(lampX + u * 0.015, lampTop - u * 0.035); ctx.lineTo(lampX - u * 0.015, lampTop - u * 0.035); ctx.fill()
      ctx.beginPath(); ctx.moveTo(lampX - u * 0.006, lampTop - u * 0.035); ctx.lineTo(lampX, lampTop - u * 0.05); ctx.lineTo(lampX + u * 0.006, lampTop - u * 0.035); ctx.fill()
      // le père Merrin : chapeau, long manteau, sacoche
      const k = merS / 100, mx = merX, my = H.hb
      ctx.fillStyle = '#020304'
      ctx.beginPath()
      ctx.moveTo(mx - 14 * k, my); ctx.lineTo(mx - 12 * k, my - 52 * k); ctx.quadraticCurveTo(mx - 13 * k, my - 78 * k, mx - 4 * k, my - 82 * k); ctx.lineTo(mx + 4 * k, my - 82 * k); ctx.quadraticCurveTo(mx + 13 * k, my - 78 * k, mx + 12 * k, my - 52 * k); ctx.lineTo(mx + 14 * k, my); ctx.fill()
      ctx.beginPath(); ctx.ellipse(mx, my - 88 * k, 5 * k, 6.5 * k, 0, 0, TAU); ctx.fill()
      ctx.beginPath(); ctx.ellipse(mx, my - 93 * k, 11 * k, 2.2 * k, 0, 0, TAU); ctx.fill() // bord du chapeau
      ctx.fillRect(mx - 5.5 * k, my - 101 * k, 11 * k, 8 * k)
      ctx.fillRect(mx + 11 * k, my - 30 * k, 12 * k, 9 * k) // sacoche
      ctx.fillRect(mx + 15 * k, my - 46 * k, 2 * k, 16 * k)
      ctx.fillStyle = 'rgba(255,220,160,0.18)'; ctx.fillRect(mx - 12 * k, my - 80 * k, 3 * k, 75 * k) // contre-jour du réverbère
      // ombre portée allongée
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(mx - 12 * k, my); ctx.lineTo(mx + 12 * k, my); ctx.lineTo(mx + 60 * k, my + u * 0.05); ctx.lineTo(mx + 30 * k, my + u * 0.05); ctx.fill()
      // une voiture passe : phares qui balaient le brouillard
      if (!car && --nextCar <= 0) car = { x: -u * 0.3 }
      if (car) {
        car.x += u * 0.012
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.35; dot(ctx, headG, car.x + u * 0.2, H.hb + u * 0.03, u * 0.2)
        ctx.globalAlpha = 0.9; dot(ctx, headG, car.x, H.hb + u * 0.035, 6)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        if (car.x > w + u * 0.4) { car = null; nextCar = Math.round(rnd(400, 700)) }
      }
      // nappes de brouillard, éclairées près du réverbère
      for (const f of fogs) {
        f.x += f.v; if (f.x - f.r > w) { f.x = -f.r; f.y = rnd(h * 0.45, h) }
        const near = clamp(1 - Math.hypot(f.x - lampX, f.y - lampTop) / (u * 0.6))
        ctx.globalAlpha = f.a * (1 + near); dot(ctx, fogG, f.x, f.y, f.r)
      }
      ctx.globalAlpha = 1
      // feuilles qui volent
      ctx.fillStyle = '#0c0a08'
      for (const l of leaves) {
        l.x += l.v * 1.5; l.y += Math.sin(t * 0.03 + l.a) * 0.6 + 0.3; l.a += 0.06
        if (l.x > w + 10) { l.x = -10; l.y = rnd(h * 0.3, h) }
        ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.a); ctx.beginPath(); ctx.ellipse(0, 0, l.s, l.s * 0.5, 0, 0, TAU); ctx.fill(); ctx.restore()
      }
      grain(ctx, w, h)
    },
  }
}

// ═════════ [REC] : couloir de l'immeuble en vision nocturne, caméra à l'épaule, la fille Medeiros ═════════
function recCorridor(W, H) {
  const [c, g] = layer(W, H)
  const vx = W * 0.62, vy = H * 0.46
  const bw = W * 0.08, bh = H * 0.13 // ouverture du fond
  g.fillStyle = '#0a1a0a'; g.fillRect(0, 0, W, H)
  // plafond, murs, sol (perspective à un point)
  const fill = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill() }
  const L = vx - bw, R = vx + bw, T = vy - bh, B = vy + bh
  fill([[0, 0], [W, 0], [R, T], [L, T]], '#0c200c')
  fill([[0, H], [W, H], [R, B], [L, B]], '#123012')
  fill([[0, 0], [L, T], [L, B], [0, H]], '#163816')
  fill([[W, 0], [R, T], [R, B], [W, H]], '#103010')
  // le fond : porte ouverte sur le noir (le grenier)
  g.fillStyle = '#020602'; g.fillRect(L, T, bw * 2, bh * 2)
  // portes et chambranles le long des murs
  const lerp = (a, b, f) => a + (b - a) * f
  for (const f of [0.25, 0.55, 0.78]) {
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? lerp(0, L, f) : lerp(W, R, f), x1 = side < 0 ? lerp(0, L, f + 0.09) : lerp(W, R, f + 0.09)
      const yT0 = lerp(0, T, f) + (lerp(H, B, f) - lerp(0, T, f)) * 0.22, yB0 = lerp(H, B, f)
      const yT1 = lerp(0, T, f + 0.09) + (lerp(H, B, f + 0.09) - lerp(0, T, f + 0.09)) * 0.22, yB1 = lerp(H, B, f + 0.09)
      fill([[x0, yT0], [x1, yT1], [x1, yB1], [x0, yB0]], '#071407')
      g.strokeStyle = 'rgba(120,220,120,0.18)'; g.lineWidth = 2
      g.beginPath(); g.moveTo(x0, yB0); g.lineTo(x0, yT0); g.lineTo(x1, yT1); g.lineTo(x1, yB1); g.stroke()
    }
  }
  // lignes de fuite (plinthes, corniches, lattes)
  g.strokeStyle = 'rgba(140,255,140,0.12)'; g.lineWidth = 1.5
  for (const [x, y] of [[0, H * 0.82], [W, H * 0.84], [0, H * 0.12], [W, H * 0.1]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(vx + (x ? bw : -bw), vy + (y > H / 2 ? bh * 0.6 : -bh * 0.8)); g.stroke() }
  for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(vx + i * W * 0.12, H); g.lineTo(vx + i * bw * 0.16, B); g.stroke() }
  // crasse, taches, câbles pendants, empreinte de main
  for (let i = 0; i < 60; i++) {
    const x = rnd(W), y = rnd(H), r = rnd(10, 60)
    const gr = g.createRadialGradient(x, y, 0, x, y, r)
    gr.addColorStop(0, `rgba(0,10,0,${rnd(0.2, 0.5)})`); gr.addColorStop(1, 'rgba(0,10,0,0)')
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  g.strokeStyle = 'rgba(5,15,5,0.9)'; g.lineWidth = 2
  for (let i = 0; i < 4; i++) { const x = rnd(W * 0.3, W * 0.95); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, H * 0.1, x - 20, H * 0.15, x + rnd(-30, 30), H * rnd(0.15, 0.3)); g.stroke() }
  g.fillStyle = 'rgba(0,0,0,0.55)' // traînée de main sur le mur droit
  const hx = W * 0.86, hy = H * 0.5
  g.beginPath(); g.ellipse(hx, hy, 14, 18, 0, 0, TAU); g.fill()
  for (let i = 0; i < 4; i++) { g.save(); g.translate(hx - 12 + i * 8, hy - 14); g.rotate(-0.2 + i * 0.12); g.fillRect(-3, -22, 6, 22); g.restore() }
  g.fillRect(hx - 6, hy + 10, 12, 60)
  return { c, vx, vy, bw, bh }
}

function recSetup(ctx, w, h) {
  const land = w > h, u = Math.min(w, h)
  const pad = 0.06
  const C = recCorridor(w * (1 + pad * 2), h * (1 + pad * 2))
  const torch = glow('160,255,150'), eyeG = glow('230,255,230'), dust = glow('180,255,180')
  const motes = Array.from({ length: 60 }, () => ({ x: rnd(w), y: rnd(h), z: rnd(0.3, 1), p: rnd(TAU) }))
  const grain = grainLayer(0.16, false)
  // scanlines pré-rendues
  const [scan, sg] = layer(4, 4)
  sg.fillStyle = 'rgba(0,0,0,0.35)'; sg.fillRect(0, 0, 4, 2)
  const scanPat = ctx.createPattern(scan, 'repeat')
  let t = 0, girl = null, nextGirl = 20, glitch = 0, cut = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // caméra à l'épaule : léger tangage permanent
      const s = t * 0.03
      const ox = -w * pad + wob(s, 1) * u * 0.02, oy = -h * pad + wob(s + 9, 1.2) * u * 0.015
      const rot = wob(s + 3, 0.7) * 0.01
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(rot); ctx.translate(-w / 2, -h / 2)
      ctx.drawImage(C.c, ox, oy)
      // la fille Medeiros au fond du couloir : immobile, puis s'approche en saccades
      if (!girl && --nextGirl <= 0) girl = { p: 0 }
      const fx = C.vx + ox, fy = C.vy + C.bh + oy
      if (girl) {
        const P = girl.p++
        const lunge = P > 160 ? (P - 160) / 14 : 0
        const z = (1 + Math.floor(P / 40) * 0.12) * (1 + lunge ** 2 * 6)
        const gs = C.bh * 1.35 * z, k = gs / 100, jit = P % 40 < 3 ? rnd(-4, 4) : 0
        const gx = fx + jit + lunge * w * 0.02
        ctx.fillStyle = '#5e9a5a' // peau livide, saturée par l'infrarouge
        ctx.beginPath() // corps décharné, voûté
        ctx.moveTo(gx - 6 * k, fy); ctx.lineTo(gx - 5 * k, fy - 45 * k); ctx.quadraticCurveTo(gx - 10 * k, fy - 75 * k, gx + 2 * k, fy - 82 * k); ctx.quadraticCurveTo(gx + 12 * k, fy - 74 * k, gx + 6 * k, fy - 45 * k); ctx.lineTo(gx + 6 * k, fy); ctx.fill()
        ctx.beginPath(); ctx.ellipse(gx + 3 * k, fy - 88 * k, 5.5 * k, 7.5 * k, 0.12, 0, TAU); ctx.fill()
        ctx.strokeStyle = '#1c3a1c'; ctx.lineWidth = 1.2 * k // cheveux clairsemés qui pendent
        ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(gx + 3 * k + i * 2 * k, fy - 95 * k); ctx.lineTo(gx + 3 * k + i * 2.6 * k, fy - 80 * k + Math.abs(i) * 2 * k) } ctx.stroke()
        ctx.fillStyle = '#0a160a'; ctx.beginPath(); ctx.ellipse(gx + 3.5 * k, fy - 83 * k, 1.8 * k, 2.6 * k, 0, 0, TAU); ctx.fill() // bouche ouverte
        ctx.fillStyle = 'rgba(10,30,10,0.45)'; ctx.fillRect(gx - 5 * k, fy - 45 * k, 11 * k, 45 * k) // chemise de nuit sale
        ctx.strokeStyle = '#57904f'; ctx.lineWidth = 2.5 * k; ctx.lineCap = 'round'
        ctx.beginPath(); ctx.moveTo(gx - 5 * k, fy - 74 * k); ctx.lineTo(gx - 12 * k, fy - 40 * k); ctx.lineTo(gx - 10 * k, fy - 14 * k) // bras trop longs
        ctx.moveTo(gx + 8 * k, fy - 74 * k); ctx.lineTo(gx + 16 * k, fy - 42 * k); ctx.lineTo(gx + 13 * k, fy - 12 * k); ctx.stroke()
        ctx.globalCompositeOperation = 'lighter' // reflets des yeux dans l'infrarouge
        ctx.globalAlpha = 0.9; dot(ctx, eyeG, gx + 1 * k, fy - 89 * k, 2.2 * k); dot(ctx, eyeG, gx + 5.5 * k, fy - 89 * k, 2.2 * k)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        if (P > 174) { girl = null; glitch = 10; cut = 6; nextGirl = Math.round(rnd(300, 480)) }
      }
      // torche de la caméra
      const tx = w * 0.6 + wob(s + 5, 0.8) * w * 0.08, ty = h * 0.5 + wob(s + 7, 0.8) * h * 0.06
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.28; dot(ctx, torch, tx, ty, u * 0.45)
      ctx.globalAlpha = 0.15; dot(ctx, torch, tx, ty, u * 0.25)
      for (const m of motes) {
        m.x += Math.sin(t * 0.02 + m.p) * 0.3; m.y += 0.15 * m.z
        if (m.y > h) { m.y = 0; m.x = rnd(w) }
        ctx.globalAlpha = 0.4 * m.z * clamp(1 - Math.hypot(m.x - tx, m.y - ty) / (u * 0.5)); dot(ctx, dust, m.x, m.y, 2 + m.z * 2)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.restore()
      // assombrissement hors du faisceau
      // parasites : bandes décalées, coupure image
      if (glitch > 0 || Math.random() < 0.01) {
        if (glitch <= 0) glitch = Math.round(rnd(3, 7))
        glitch--
        for (let i = 0; i < 3; i++) {
          const y = rnd(h), bh = rnd(6, h * 0.06)
          ctx.drawImage(ctx.canvas, 0, y * (ctx.canvas.height / h), ctx.canvas.width, bh * (ctx.canvas.height / h), rnd(-30, 30), y, w, bh)
          ctx.fillStyle = `rgba(160,255,160,${rnd(0.04, 0.12)})`; ctx.fillRect(0, y, w, rnd(1, 3))
        }
      }
      if (cut > 0) { cut--; ctx.fillStyle = cut % 2 ? 'rgba(0,10,0,0.85)' : 'rgba(0,10,0,0.5)'; ctx.fillRect(0, 0, w, h) }
      ctx.fillStyle = scanPat; ctx.fillRect(0, 0, w, h)
      grain(ctx, w, h)
    },
  }
}

// ═════════ Transformers : robot géant dans la ville en guerre, le Cube, hélicoptères, flares anamorphiques ═════════
function tfCity(w, h, land) {
  const [c, g] = layer(w, h)
  const u = Math.min(w, h)
  const row = (col, hmin, hmax, win, broken) => {
    let x = -20
    while (x < w) {
      const bw = rnd(40, 110) * (u / 800), bh = rnd(hmin, hmax) * h
      g.save()
      if (broken && Math.random() < 0.25) { g.translate(x + bw / 2, h); g.rotate(rnd(-0.12, 0.12)); g.translate(-x - bw / 2, -h) }
      g.fillStyle = col
      g.beginPath(); g.moveTo(x, h); g.lineTo(x, h - bh)
      if (broken && Math.random() < 0.4) { for (let i = 0; i < 4; i++) g.lineTo(x + bw * (i + 1) / 5, h - bh + rnd(-u * 0.03, u * 0.04)) } // sommet éventré
      g.lineTo(x + bw, h - bh); g.lineTo(x + bw, h); g.fill()
      if (Math.random() < 0.3) g.fillRect(x + bw * 0.45, h - bh - u * 0.05, 2, u * 0.05) // antenne
      if (win) {
        for (let yy = h - bh + 6; yy < h - 4; yy += 6) for (let xx = x + 4; xx < x + bw - 4; xx += 5) {
          const r = Math.random()
          if (r < 0.1) { g.fillStyle = 'rgba(120,180,255,0.35)'; g.fillRect(xx, yy, 2, 3) } else if (r < 0.13) { g.fillStyle = 'rgba(255,150,60,0.5)'; g.fillRect(xx, yy, 2, 3) }
        }
      }
      g.restore()
      x += bw + rnd(2, 10)
    }
  }
  row('#0e1a2c', 0.25, 0.6, true, false)
  row('#08101c', 0.15, 0.42, true, true)
  // débris et carcasses de voitures au sol
  g.fillStyle = '#04070c'; g.fillRect(0, h - h * 0.05, w, h * 0.05)
  for (let i = 0; i < 20; i++) { const x = rnd(w), s = rnd(8, 26) * (u / 800); g.beginPath(); g.moveTo(x - s, h - h * 0.05); g.lineTo(x - s * 0.4, h - h * 0.05 - s * rnd(0.4, 1)); g.lineTo(x + s, h - h * 0.05); g.fill() }
  return c
}

function robotSprite(H) {
  // géant mécanique (évocation d'un Autobot) : tête à antennes, buste vitré, épaules massives, pièces apparentes
  const W = Math.round(H * 0.62)
  const [c, g] = layer(W, H)
  const k = H / 200, x0 = W / 2
  const P = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x0 + x * k, y * k) : g.moveTo(x0 + x * k, y * k))); g.closePath(); g.fill() }
  const dark = '#0a121e', mid = '#16243a', edge = '#2a4870'
  // jambes
  P([[-26, 110], [-10, 110], [-12, 150], [-8, 200], [-34, 200], [-30, 150]], dark)
  P([[10, 110], [26, 110], [30, 150], [34, 200], [8, 200], [12, 150]], dark)
  P([[-30, 140], [-10, 140], [-12, 156], [-30, 156]], mid); P([[10, 140], [30, 140], [30, 156], [12, 156]], mid) // genouillères
  // bassin
  P([[-28, 96], [28, 96], [22, 114], [-22, 114]], mid)
  // buste en V, épaules
  P([[-40, 42], [40, 42], [30, 98], [-30, 98]], dark)
  P([[-58, 36], [-34, 36], [-32, 62], [-60, 60]], mid); P([[34, 36], [58, 36], [60, 60], [32, 62]], mid)
  P([[-30, 46], [-4, 46], [-6, 64], [-28, 62]], '#1a3050'); P([[4, 46], [30, 46], [28, 62], [6, 64]], '#1a3050') // vitres du buste
  P([[-14, 72], [14, 72], [10, 92], [-10, 92]], mid) // calandre
  g.fillStyle = 'rgba(0,0,0,0.6)'; for (let i = 0; i < 5; i++) g.fillRect(x0 - 10 * k, (75 + i * 3.4) * k, 20 * k, 1.4 * k)
  // bras : le droit tendu le long du corps, le gauche plié (canon)
  P([[-60, 60], [-48, 60], [-50, 100], [-46, 132], [-58, 134], [-64, 100]], dark)
  P([[48, 60], [60, 60], [66, 90], [84, 104], [80, 112], [58, 100]], dark)
  P([[78, 100], [100, 108], [98, 116], [76, 112]], mid) // canon
  // tête : casque, antennes, plaque faciale
  P([[-10, 14], [10, 14], [12, 34], [6, 40], [-6, 40], [-12, 34]], mid)
  P([[-12, 14], [-16, 2], [-12, 4], [-9, 14]], edge); P([[12, 14], [16, 2], [12, 4], [9, 14]], edge)
  P([[-6, 30], [6, 30], [5, 40], [-5, 40]], '#2a3a50')
  // arêtes éclairées (lumière bleue venant de la droite)
  g.strokeStyle = 'rgba(90,160,255,0.45)'; g.lineWidth = 1.2
  for (const [a, b] of [[[40, 42], [30, 98]], [[58, 36], [60, 60]], [[26, 110], [30, 150]], [[30, 150], [34, 200]], [[60, 60], [66, 90]], [[12, 14], [12, 34]]]) { g.beginPath(); g.moveTo(x0 + a[0] * k, a[1] * k); g.lineTo(x0 + b[0] * k, b[1] * k); g.stroke() }
  // pistons et câbles
  g.strokeStyle = '#2a3a50'; g.lineWidth = 2 * k
  g.beginPath(); g.moveTo(x0 - 20 * k, 114 * k); g.lineTo(x0 - 18 * k, 140 * k); g.moveTo(x0 + 20 * k, 114 * k); g.lineTo(x0 + 18 * k, 140 * k); g.stroke()
  return { c, W, H, eye: [x0, 25 * k], k, cannon: [x0 + 99 * k, 112 * k] }
}

function cubeTexture(S) {
  // gravures cybertroniennes (motif de circuits abstrait, aucun texte)
  const [c, g] = layer(S, S)
  g.fillStyle = '#121a26'; g.fillRect(0, 0, S, S)
  g.strokeStyle = 'rgba(110,190,255,0.85)'; g.lineWidth = S * 0.01; g.lineCap = 'square'
  const cell = S / 8
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const x = i * cell, y = j * cell
    g.beginPath()
    const r = Math.random()
    if (r < 0.35) { g.moveTo(x + cell * 0.2, y + cell * 0.2); g.lineTo(x + cell * 0.8, y + cell * 0.2); g.lineTo(x + cell * 0.8, y + cell * 0.8) }
    else if (r < 0.6) { g.rect(x + cell * 0.25, y + cell * 0.25, cell * 0.5, cell * 0.5); g.moveTo(x + cell * 0.5, y + cell * 0.25); g.lineTo(x + cell * 0.5, y) }
    else if (r < 0.8) { g.moveTo(x, y + cell * 0.5); g.lineTo(x + cell * 0.6, y + cell * 0.5); g.lineTo(x + cell * 0.6, y + cell * 0.9) }
    else { g.moveTo(x + cell * 0.2, y + cell * 0.8); g.lineTo(x + cell * 0.5, y + cell * 0.3); g.lineTo(x + cell * 0.8, y + cell * 0.8) }
    g.stroke()
  }
  g.strokeStyle = 'rgba(170,220,255,0.6)'; g.lineWidth = S * 0.025; g.strokeRect(S * 0.03, S * 0.03, S * 0.94, S * 0.94)
  g.strokeStyle = 'rgba(170,220,255,0.35)'; g.lineWidth = S * 0.012; g.strokeRect(S * 0.12, S * 0.12, S * 0.76, S * 0.76)
  return c
}

const tfLayout = memo('transformers', (w, h) => {
  const land = w > h
  const city = tfCity(w, Math.round(h * 0.7), land)
  const R = robotSprite(Math.round(h * (land ? 0.78 : 0.52)))
  R.x = w * (land ? 0.8 : 0.74) - R.W / 2; R.y = h * 0.96 - R.H
  return { city, R }
})
const tfBack = once((ctx, w, h) => {
  const { city, R } = tfLayout(w, h)
  ctx.drawImage(city, 0, h - city.height)
  ctx.drawImage(R.c, R.x, R.y)
})

function transformersSetup(ctx, w, h) {
  const land = w > h, u = Math.min(w, h)
  const { R } = tfLayout(w, h), rX = R.x, rY = R.y
  const tex = cubeTexture(256)
  const cX = w * (land ? 0.6 : 0.52), cY = h * (land ? 0.36 : 0.5), cs = u * (land ? 0.045 : 0.055)
  const blue = glow('90,170,255'), white = glow('220,240,255'), fire = glow('255,130,40'), smokeG = glow('30,40,55')
  // flare anamorphique (longue traînée horizontale bleue)
  const [flare, fg] = layer(512, 16)
  const fgr = fg.createLinearGradient(0, 0, 512, 0)
  fgr.addColorStop(0, 'rgba(60,140,255,0)'); fgr.addColorStop(0.5, 'rgba(140,200,255,0.9)'); fgr.addColorStop(1, 'rgba(60,140,255,0)')
  fg.fillStyle = fgr; fg.fillRect(0, 6, 512, 4)
  fg.globalAlpha = 0.4; fg.fillRect(0, 3, 512, 10)
  const fires = Array.from({ length: 8 }, () => ({ x: rnd(w), y: h * rnd(0.88, 0.97), r: rnd(30, 80) * (u / 800), p: rnd(TAU) }))
  const embers = Array.from({ length: 90 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.4, 1.4), p: rnd(TAU), r: rnd(1, 2.4) }))
  const smokes = Array.from({ length: 9 }, () => ({ x: rnd(w), y: rnd(h * 0.3, h * 0.9), r: rnd(u * 0.12, u * 0.26), v: rnd(0.1, 0.3) }))
  const helis = [{ x: w * 0.3, y: h * 0.22, v: 0.5, ph: 0 }, { x: w * 0.75, y: h * 0.14, v: -0.35, ph: 2 }]
  const grain = grainLayer(0.06, false)
  let t = 0, jet = null, nextJet = 60, arcs = [], blast = 0, nextBlast = 120
  const vert = (ax, ay) => { // cube : rotation Y puis inclinaison X (projection orthographique)
    const pts = []
    for (const [x, y, z] of [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]) {
      const x1 = x * Math.cos(ay) - z * Math.sin(ay), z1 = x * Math.sin(ay) + z * Math.cos(ay)
      const y1 = y * Math.cos(ax) - z1 * Math.sin(ax), z2 = y * Math.sin(ax) + z1 * Math.cos(ax)
      pts.push([cX + x1 * cs, cY + y1 * cs, z2])
    }
    return pts
  }
  const FACES = [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [4, 5, 1, 0], [3, 2, 6, 7]]
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // colonnes de fumée sur la ville
      for (const s of smokes) { s.y -= s.v; s.x += 0.15; if (s.y < -s.r) { s.y = h * 0.9; s.x = rnd(w) } ctx.globalAlpha = 0.35; dot(ctx, smokeG, s.x, s.y, s.r) }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'lighter'
      for (const f of fires) { ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 0.12 + f.p) + rnd(0.1); dot(ctx, fire, f.x, f.y, f.r * 2) }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // le robot géant respire, ses yeux pulsent ; tir de canon de temps en temps
      const by = 0
      const ex = rX + R.eye[0], ey = rY + by + R.eye[1]
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.9; dot(ctx, blue, ex - 3 * R.k, ey, 4 * R.k); dot(ctx, blue, ex + 3 * R.k, ey, 4 * R.k)
      ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 0.08); dot(ctx, blue, ex, ey, 22 * R.k)
      ctx.globalAlpha = 0.5; ctx.drawImage(flare, ex - u * 0.35, ey - 8, u * 0.7, 16)
      if (blast > 0) blast--
      else if (--nextBlast <= 0) { blast = 24; nextBlast = Math.round(rnd(300, 480)) }
      if (blast) {
        const cx = rX + R.cannon[0], cy = rY + by + R.cannon[1], a = blast / 24
        ctx.globalAlpha = a; dot(ctx, white, cx, cy, 14 * R.k); dot(ctx, blue, cx, cy, 40 * R.k)
        ctx.globalAlpha = a * 0.8; ctx.drawImage(flare, cx - u * 0.5, cy - 10, u, 20)
        ctx.strokeStyle = `rgba(150,210,255,${a})`; ctx.lineWidth = 3
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (24 - blast) * u * 0.06, cy - (24 - blast) * u * 0.012); ctx.stroke()
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // hélicoptères avec projecteurs
      for (const H of helis) {
        H.x += H.v; if (H.x > w + 60) H.x = -60; if (H.x < -60) H.x = w + 60
        const hx = H.x, hy = H.y + Math.sin(t * 0.03 + H.ph) * 4, d = Math.sign(H.v)
        ctx.globalCompositeOperation = 'lighter'
        const sa = Math.sin(t * 0.02 + H.ph) * 0.4
        ctx.fillStyle = 'rgba(160,200,255,0.05)'
        ctx.beginPath(); ctx.moveTo(hx, hy + 4); ctx.lineTo(hx + Math.sin(sa - 0.12) * h, hy + h); ctx.lineTo(hx + Math.sin(sa + 0.12) * h, hy + h); ctx.fill()
        ctx.globalAlpha = (t + H.ph * 10) % 30 < 3 ? 1 : 0.2; dot(ctx, white, hx - d * 14, hy - 2, 4)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        ctx.fillStyle = '#03060a'
        ctx.beginPath(); ctx.ellipse(hx, hy, 12, 5, 0, 0, TAU); ctx.fill()
        ctx.fillRect(hx - d * 26, hy - 2, d * 16, 2.5)
        ctx.fillRect(hx - 22, hy - 7, 44 * (0.6 + 0.4 * Math.abs(Math.sin(t * 0.9))), 1.2) // rotor
      }
      // un chasseur traverse le ciel avec sa post-combustion
      if (!jet && --nextJet <= 0) jet = { x: w + 80, y: h * rnd(0.1, 0.3), tr: [] }
      if (jet) {
        jet.x -= u * 0.03; jet.y += 0.6
        jet.tr.push([jet.x, jet.y]); if (jet.tr.length > 26) jet.tr.shift()
        ctx.strokeStyle = 'rgba(200,220,255,0.18)'; ctx.lineWidth = 3; ctx.beginPath()
        jet.tr.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke()
        ctx.fillStyle = '#05080e'
        ctx.beginPath(); ctx.moveTo(jet.x - 18, jet.y); ctx.lineTo(jet.x + 14, jet.y - 3); ctx.lineTo(jet.x + 6, jet.y - 10); ctx.lineTo(jet.x + 2, jet.y - 2); ctx.lineTo(jet.x + 14, jet.y + 3); ctx.fill()
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9; dot(ctx, fire, jet.x + 16, jet.y, 7); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        if (jet.x < -120) { jet = null; nextJet = Math.round(rnd(300, 500)) }
      }
      // le Cube : rotation lente, glyphes plaqués sur chaque face, arcs d'énergie
      ctx.globalCompositeOperation = 'lighter'
      const lev = Math.sin(t * 0.04) * cs * 0.15
      ctx.fillStyle = 'rgba(90,170,255,0.07)'; ctx.fillRect(cX - cs * 0.9, cY + cs, cs * 1.8, h)
      ctx.fillStyle = 'rgba(150,210,255,0.12)'; ctx.fillRect(cX - cs * 0.25, cY + cs, cs * 0.5, h)
      ctx.globalAlpha = 0.5; dot(ctx, blue, cX, h * 0.93, cs * 5)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.save(); ctx.translate(0, lev)
      const P = vert(-0.42, t * 0.01)
      const faces = FACES.map((f) => ({ f, z: f.reduce((s, i) => s + P[i][2], 0) })).sort((a, b) => a.z - b.z)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.45 + 0.15 * Math.sin(t * 0.07); dot(ctx, blue, cX, cY, cs * 4.5)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      for (const { f } of faces.slice(3)) {
        const [a, b, , d] = f.map((i) => P[i])
        // transformation affine : carré de texture → parallélogramme de la face
        ctx.save()
        ctx.transform((b[0] - a[0]) / 256, (b[1] - a[1]) / 256, (d[0] - a[0]) / 256, (d[1] - a[1]) / 256, a[0], a[1])
        ctx.drawImage(tex, 0, 0)
        ctx.restore()
      }
      if (Math.random() < 0.2) arcs.push({ l: 6, a: rnd(TAU), len: cs * rnd(1.5, 3.5) })
      ctx.globalCompositeOperation = 'lighter'
      arcs = arcs.filter((A) => A.l-- > 0)
      for (const A of arcs) {
        ctx.strokeStyle = `rgba(150,210,255,${A.l / 6})`; ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.moveTo(cX, cY)
        for (let i = 1; i <= 6; i++) { const r = (A.len * i) / 6; ctx.lineTo(cX + Math.cos(A.a) * r + rnd(-8, 8), cY + Math.sin(A.a) * r + rnd(-8, 8)) }
        ctx.stroke()
      }
      ctx.globalAlpha = 0.5; ctx.drawImage(flare, cX - u * 0.4, cY - 8, u * 0.8, 16)
      ctx.restore(); ctx.globalCompositeOperation = 'lighter'
      // braises qui montent
      for (const e of embers) {
        e.y -= e.v; e.x += Math.sin(t * 0.03 + e.p) * 0.5
        if (e.y < -5) { e.y = h + 5; e.x = rnd(w) }
        ctx.globalAlpha = 0.6 * (0.5 + 0.5 * Math.sin(t * 0.1 + e.p)); dot(ctx, e.p > 4 ? blue : fire, e.x, e.y, e.r * 2)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════ La Planète des singes : Les Origines : Golden Gate dans le brouillard, séquoias, César ═════════
// Golden Gate en légère perspective : tour lointaine à gauche, tour proche à droite, câbles en chaînette
const qpt = (a, c, b, f) => [(1 - f) * (1 - f) * a[0] + 2 * (1 - f) * f * c[0] + f * f * b[0], (1 - f) * (1 - f) * a[1] + 2 * (1 - f) * f * c[1] + f * f * b[1]]

function apesGeom(w, h) {
  const land = w > h, u = Math.min(w, h)
  const hor = h * (land ? 0.6 : 0.58)
  const T1 = { x: w * (land ? 0.36 : 0.16), base: hor + h * 0.01, H: h * (land ? 0.2 : 0.14), W: u * 0.022 }
  const T2 = { x: w * (land ? 0.72 : 0.66), base: hor + h * 0.05, H: h * (land ? 0.36 : 0.26), W: u * 0.036 }
  T1.top = T1.base - T1.H; T2.top = T2.base - T2.H
  const deckL = [-w * 0.05, hor - h * 0.005], deckR = [w * 1.05, hor + h * 0.07]
  const deckY = (x) => deckL[1] + (deckR[1] - deckL[1]) * ((x - deckL[0]) / (deckR[0] - deckL[0]))
  const A = [T1.x, T1.top + T1.H * 0.02], B = [T2.x, T2.top + T2.H * 0.02]
  const C = [(A[0] + B[0]) / 2, deckY((A[0] + B[0]) / 2) * 2 - (A[1] + B[1]) / 2 - h * 0.01] // contrôle : le câble frôle le tablier au milieu
  return { land, u, hor, T1, T2, deckY, A, B, C, cable: (f) => qpt(A, C, B, f) }
}

const apesLayout = memo('apes', (w, h) => {
  const G = apesGeom(w, h)
  const { land, u, hor, T1, T2, deckY, A, B, C } = G
  // ── arrière : collines, ville au loin, baie, pont ──
  const [c, g] = layer(w, h)
  g.fillStyle = 'rgba(80,56,42,0.5)'
  g.beginPath(); g.moveTo(0, hor); for (let x = 0; x <= w; x += w / 12) g.lineTo(x, hor - h * (0.03 + 0.05 * Math.sin(x * 0.004 + 1) ** 2)); g.lineTo(w, hor); g.fill()
  // San Francisco, pyramide Transamerica
  g.fillStyle = 'rgba(70,50,40,0.6)'
  const skX = w * (land ? 0.5 : 0.42)
  for (let i = 0; i < 20; i++) { const bw = rnd(8, 20) * (u / 800), bh = rnd(0.02, 0.08) * h; g.fillRect(skX + i * u * 0.02 - u * 0.2, hor - bh, bw, bh) }
  g.beginPath(); g.moveTo(skX - u * 0.014, hor); g.lineTo(skX, hor - h * 0.15); g.lineTo(skX + u * 0.014, hor); g.fill()
  // la baie
  const sea = g.createLinearGradient(0, hor, 0, h)
  sea.addColorStop(0, '#6a4228'); sea.addColorStop(0.25, '#2e1e12'); sea.addColorStop(1, '#0a0806')
  g.fillStyle = sea; g.fillRect(0, hor, w, h - hor)
  const col = '#9a3a22', dark = '#5a1e12'
  // câbles d'ancrage hors des tours
  g.strokeStyle = col; g.lineWidth = Math.max(1.5, u * 0.004); g.lineCap = 'round'
  g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(A[0] - w * 0.15, deckY(A[0] - w * 0.15) - h * 0.01, -w * 0.05, deckY(-w * 0.05) - h * 0.005); g.stroke()
  g.beginPath(); g.moveTo(B[0], B[1]); g.quadraticCurveTo(B[0] + w * 0.12, deckY(B[0] + w * 0.12) - h * 0.02, w * 1.05, deckY(w * 1.05) - h * 0.01); g.stroke()
  // suspentes
  g.lineWidth = 1; g.strokeStyle = 'rgba(154,58,34,0.8)'
  for (let f = 0.02; f < 0.99; f += 0.018) { const [x, y] = qpt(A, C, B, f); g.beginPath(); g.moveTo(x, y); g.lineTo(x, deckY(x)); g.stroke() }
  for (let x = T1.x - 6; x > 0; x -= u * 0.014) { const f = (T1.x - x) / T1.x, y = A[1] + (deckY(x) - A[1]) * Math.sqrt(f); g.beginPath(); g.moveTo(x, y); g.lineTo(x, deckY(x)); g.stroke() }
  // câble principal
  g.strokeStyle = col; g.lineWidth = Math.max(2, u * 0.006)
  g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(C[0], C[1], B[0], B[1]); g.stroke()
  // tablier et ses treillis
  g.fillStyle = dark
  g.beginPath(); g.moveTo(-w * 0.05, deckY(-w * 0.05)); g.lineTo(w * 1.05, deckY(w * 1.05)); g.lineTo(w * 1.05, deckY(w * 1.05) + h * 0.03); g.lineTo(-w * 0.05, deckY(-w * 0.05) + h * 0.015); g.fill()
  g.strokeStyle = 'rgba(30,10,6,0.6)'; g.lineWidth = 1
  for (let x = 0; x < w; x += 7) { const y = deckY(x), th = h * (0.015 + 0.015 * (x / w)); g.beginPath(); g.moveTo(x, y + th); g.lineTo(x + 4, y); g.stroke() }
  g.fillStyle = 'rgba(255,200,120,0.25)'; g.beginPath(); g.moveTo(0, deckY(0)); g.lineTo(w, deckY(w)); g.lineTo(w, deckY(w) + 1.5); g.lineTo(0, deckY(0) + 1.5); g.fill()
  // piles dans l'eau
  g.fillStyle = '#2a120a'
  for (const T of [T1, T2]) g.fillRect(T.x - T.W * 1.6, T.base, T.W * 3.2, h * 0.04)
  // tours Art déco : deux jambes à retraits successifs, portiques
  const tower = (T) => {
    const { x, base, H, W } = T
    for (const s of [-1, 1]) {
      g.fillStyle = col
      for (let k = 0; k < 4; k++) { // retraits
        const y0 = base - H * (k / 4), y1 = base - H * ((k + 1) / 4), wd = W * (1 - k * 0.12)
        g.fillRect(x + s * W * 0.95 - wd / 2, y1, wd, y0 - y1 + 1)
      }
      g.fillStyle = 'rgba(255,190,120,0.35)'; g.fillRect(x + s * W * 0.95 + W * 0.2, base - H, W * 0.12, H) // arête éclairée par le couchant
      g.fillStyle = 'rgba(40,10,5,0.35)'; g.fillRect(x + s * W * 0.95 - W * 0.4, base - H, W * 0.15, H)
    }
    g.fillStyle = col
    for (const f of [0.12, 0.42, 0.68, 0.98]) g.fillRect(x - W * 1.3, base - H * f, W * 2.6, H * 0.04) // traverses
    g.fillStyle = dark; for (const f of [0.42, 0.68]) for (let i = -1; i <= 1; i += 2) g.fillRect(x + i * W * 0.3 - W * 0.08, base - H * f, W * 0.16, H * 0.2) // portiques
    g.fillStyle = 'rgba(255,60,40,0.9)'; g.fillRect(x - 1, base - H - 3, 2, 3) // feu de balisage
  }
  tower(T1); tower(T2)

  // ── premier plan : séquoia à droite, César sur une branche ──
  const [f, fg] = layer(w, h)
  const tree = (x, top, wd, colr) => {
    fg.fillStyle = colr
    fg.fillRect(x - wd * 0.1, top, wd * 0.2, h - top)
    for (let y = top; y < h; y += wd * 0.16) {
      const k = (y - top) / (h - top), span = wd * (0.25 + k * 0.8) * rnd(0.75, 1.2)
      fg.beginPath(); fg.moveTo(x, y - wd * 0.04)
      fg.quadraticCurveTo(x - span * 0.6, y, x - span, y + wd * 0.13 + rnd(wd * 0.05)); fg.lineTo(x - span * 0.3, y + wd * 0.08)
      fg.lineTo(x + span * 0.3, y + wd * 0.08); fg.lineTo(x + span, y + wd * 0.13 + rnd(wd * 0.05)); fg.quadraticCurveTo(x + span * 0.6, y, x, y - wd * 0.04); fg.fill()
    }
    fg.beginPath(); fg.moveTo(x, top - wd * 0.35); fg.lineTo(x - wd * 0.12, top + wd * 0.1); fg.lineTo(x + wd * 0.12, top + wd * 0.1); fg.fill()
  }
  const tx = w * (land ? 0.95 : 0.97)
  tree(w * (land ? 0.86 : 0.84), h * (land ? 0.5 : 0.56), u * 0.2, '#1a1008')
  tree(tx, h * (land ? 0.12 : 0.22), u * (land ? 0.34 : 0.38), '#0c0804')
  tree(w * 0.02, h * (land ? 0.62 : 0.7), u * 0.26, '#0e0905')
  // la branche nue qui avance dans le vide, César assis dessus
  const k = u * (land ? 0.0012 : 0.0013), cx = tx - u * (land ? 0.2 : 0.22), cy = h * (land ? 0.36 : 0.43)
  fg.strokeStyle = '#0c0804'; fg.lineCap = 'round'; fg.lineWidth = 12 * k
  fg.beginPath(); fg.moveTo(tx, cy + 18 * k); fg.quadraticCurveTo(cx + 60 * k, cy + 4 * k, cx - 70 * k, cy - 6 * k); fg.stroke()
  fg.lineWidth = 4 * k; fg.beginPath(); fg.moveTo(cx - 40 * k, cy - 4 * k); fg.lineTo(cx - 70 * k, cy - 34 * k); fg.moveTo(cx - 10 * k, cy); fg.lineTo(cx - 20 * k, cy + 30 * k); fg.stroke()
  fg.fillStyle = '#080502'
  fg.beginPath() // dos voûté, épaules puissantes
  fg.moveTo(cx - 26 * k, cy); fg.quadraticCurveTo(cx - 40 * k, cy - 40 * k, cx - 16 * k, cy - 70 * k)
  fg.quadraticCurveTo(cx - 4 * k, cy - 84 * k, cx + 10 * k, cy - 74 * k)
  fg.lineTo(cx + 16 * k, cy - 58 * k); fg.lineTo(cx + 22 * k, cy - 28 * k); fg.lineTo(cx + 30 * k, cy); fg.fill()
  fg.beginPath(); fg.ellipse(cx - 2 * k, cy - 88 * k, 12 * k, 13 * k, -0.15, 0, TAU); fg.fill() // tête tournée vers la ville
  fg.beginPath(); fg.ellipse(cx - 4 * k, cy - 97 * k, 13 * k, 6 * k, -0.15, 0, TAU); fg.fill() // arcade
  fg.beginPath(); fg.ellipse(cx - 13 * k, cy - 82 * k, 7 * k, 6 * k, -0.3, 0, TAU); fg.fill() // museau
  fg.strokeStyle = '#080502'; fg.lineWidth = 9 * k
  fg.beginPath(); fg.moveTo(cx - 4 * k, cy - 58 * k); fg.lineTo(cx - 22 * k, cy - 30 * k); fg.lineTo(cx - 26 * k, cy - 4 * k); fg.stroke() // bras appuyé
  fg.beginPath(); fg.moveTo(cx + 8 * k, cy - 60 * k); fg.lineTo(cx + 40 * k, cy - 100 * k); fg.lineTo(cx + 64 * k, cy - 112 * k); fg.stroke() // bras qui tient une branche haute
  fg.lineWidth = 3 * k; fg.beginPath(); fg.moveTo(cx + 64 * k, cy - 112 * k); fg.lineTo(tx, cy - 150 * k); fg.stroke()
  fg.lineWidth = 9 * k; fg.beginPath(); fg.moveTo(cx + 6 * k, cy); fg.lineTo(cx + 12 * k, cy + 30 * k); fg.lineTo(cx + 4 * k, cy + 44 * k); fg.stroke() // jambe pendante
  // liseré de contre-jour sur le dos et le crâne, reflet dans l'œil
  fg.strokeStyle = 'rgba(255,180,90,0.55)'; fg.lineWidth = 2 * k
  fg.beginPath(); fg.moveTo(cx - 30 * k, cy - 20 * k); fg.quadraticCurveTo(cx - 38 * k, cy - 46 * k, cx - 16 * k, cy - 70 * k); fg.stroke()
  fg.beginPath(); fg.arc(cx - 2 * k, cy - 88 * k, 12.5 * k, Math.PI * 0.9, Math.PI * 1.5); fg.stroke()
  fg.fillStyle = 'rgba(255,200,120,0.7)'; fg.fillRect(cx - 9 * k, cy - 91 * k, 4 * k, 1.6 * k)
  return { G, back: c, front: f }
})
const apesBack = once((ctx, w, h) => ctx.drawImage(apesLayout(w, h).back, 0, 0))
const apesFront = once((ctx, w, h) => ctx.drawImage(apesLayout(w, h).front, 0, 0))

function apesSetup(ctx, w, h) {
  const { G } = apesLayout(w, h)
  const { u, hor, deckY, land } = G
  const fogG = glow('235,195,150'), sunG = glow('255,200,110'), white = glow('255,240,220')
  const sunX = w * (land ? 0.56 : 0.5), sunY = hor - h * 0.03
  const fogs = Array.from({ length: 14 }, (_, i) => ({ x: rnd(w), y: hor + rnd(-h * 0.08, h * 0.08), r: rnd(u * 0.14, u * 0.28), v: rnd(0.2, 0.5) * (i % 2 ? 1 : 0.7) }))
  const leaves = Array.from({ length: 36 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.5, 1.2), a: rnd(TAU), s: rnd(1.5, 3.5) }))
  const birds = Array.from({ length: 6 }, () => ({ x: rnd(w), y: rnd(h * 0.2, h * 0.45), v: rnd(0.4, 0.9), p: rnd(TAU) }))
  const glints = Array.from({ length: 50 }, () => ({ f: Math.random(), x: rnd(-1, 1), p: rnd(TAU) }))
  // singes : sur le câble porteur, sur le tablier, ou qui descendent les suspentes
  const apes = Array.from({ length: land ? 12 : 8 }, (_, i) => ({ f: rnd(1), v: rnd(0.0008, 0.0018) * (Math.random() < 0.7 ? 1 : -1), on: i % 3 === 0 ? 'cable' : 'deck', p: rnd(TAU) }))
  const grain = grainLayer(0.06, true)
  let t = 0, heli = null, nextHeli = 40
  const ape = (x, y, s, dir, run) => {
    ctx.beginPath(); ctx.ellipse(x, y - s, s * 1.3, s * 0.75, dir * -0.35, 0, TAU); ctx.fill()
    ctx.beginPath(); ctx.arc(x + dir * s * 1.1, y - s * 1.7, s * 0.55, 0, TAU); ctx.fill()
    ctx.fillRect(x - s, y - s * 0.4, s * 0.4, s * (0.6 + run)); ctx.fillRect(x + s * 0.6, y - s * 0.4, s * 0.4, s * (0.6 + 1 - run))
  }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // reflets dorés sur la baie
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = '#ffb860'
      for (const s of glints) {
        const y = hor + h * 0.03 + s.f * s.f * (h - hor) * 0.6
        ctx.globalAlpha = (0.25 + 0.3 * Math.sin(t * 0.07 + s.p) ** 2) * (1 - s.f)
        ctx.fillRect(sunX + s.x * u * (0.04 + s.f * 0.3) + Math.sin(t * 0.02 + s.p) * 5, y, u * (0.015 + s.f * 0.05), 1.5)
      }
      ctx.globalAlpha = 0.35; dot(ctx, sunG, sunX, sunY, u * 0.35)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // les singes envahissent le pont
      ctx.fillStyle = '#1a0a04'
      for (const a of apes) {
        a.f += a.v; if (a.f > 1) a.f = 0; if (a.f < 0) a.f = 1
        const run = Math.abs(Math.sin(t * 0.3 + a.p)), dir = a.v > 0 ? 1 : -1
        if (a.on === 'cable') { const [x, y] = G.cable(a.f); ape(x, y - 1, u * 0.0065, dir, run) } else {
          const x = a.f * w, y = deckY(x) - 1 - run * 2, s = u * (0.006 + 0.004 * (x / w))
          ape(x, y, s, dir, run)
        }
      }
      // le brouillard de San Francisco roule sous et sur le pont
      for (const f of fogs) {
        f.x += f.v; if (f.x - f.r > w) { f.x = -f.r; f.y = hor + rnd(-h * 0.08, h * 0.08) }
        ctx.globalAlpha = 0.34; dot(ctx, fogG, f.x, f.y, f.r)
      }
      ctx.globalAlpha = 1
      // hélicoptère de police, projecteur braqué sur le tablier
      if (!heli && --nextHeli <= 0) heli = { x: -60, y: h * (land ? rnd(0.22, 0.32) : rnd(0.3, 0.38)) }
      if (heli) {
        heli.x += 1.1
        const hx = heli.x, hy = heli.y + Math.sin(t * 0.04) * 4, gy = deckY(hx + h * 0.1)
        ctx.globalCompositeOperation = 'lighter'
        ctx.fillStyle = 'rgba(255,240,210,0.07)'
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + h * 0.06, gy); ctx.lineTo(hx + h * 0.16, gy); ctx.fill()
        ctx.globalAlpha = 0.3; dot(ctx, white, hx + h * 0.11, gy, u * 0.05)
        ctx.globalAlpha = t % 20 < 3 ? 1 : 0.2; dot(ctx, white, hx - 16, hy - 2, 4)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        ctx.fillStyle = '#140a06'
        ctx.beginPath(); ctx.ellipse(hx, hy, 11, 5, 0, 0, TAU); ctx.fill(); ctx.fillRect(hx - 26, hy - 2, 16, 2.5)
        ctx.fillRect(hx - 20, hy - 7, 40 * (0.6 + 0.4 * Math.abs(Math.sin(t * 0.9))), 1.2)
        if (hx > w + 80) { heli = null; nextHeli = Math.round(rnd(400, 650)) }
      }
      // oiseaux
      ctx.strokeStyle = '#2a160c'; ctx.lineWidth = 1.4
      for (const b of birds) {
        b.x += b.v; if (b.x > w + 20) { b.x = -20; b.y = rnd(h * 0.2, h * 0.45) }
        const f = Math.sin(t * 0.18 + b.p) * 4
        ctx.beginPath(); ctx.moveTo(b.x - 6, b.y - f); ctx.quadraticCurveTo(b.x - 2, b.y - 1, b.x, b.y); ctx.quadraticCurveTo(b.x + 2, b.y - 1, b.x + 6, b.y - f); ctx.stroke()
      }
      // aiguilles de séquoia dorées dans la lumière
      ctx.globalCompositeOperation = 'lighter'
      for (const l of leaves) {
        l.y += l.v; l.x += Math.sin(t * 0.02 + l.a) * 0.8 + 0.3; l.a += 0.05
        if (l.y > h) { l.y = -6; l.x = rnd(w) }
        ctx.globalAlpha = 0.45; dot(ctx, sunG, l.x, l.y, l.s)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// Chaque scène : ciel CSS, calques canvas (figés ou animés) dans l'ordre, vignette CSS
const SCENES = {
  jigsaw: () => [[sawBack, false], [sawSetup, true]],
  conjuring: () => [[conjBack, false], [conjuringSetup, true]],
  scarface: () => [[scarfaceSetup, true]],
  dayafter: () => [[daStorm, true], [daBack, false], [dayAfterSetup, true]],
  evildead: () => [[evilDeadSetup, true], [evilNear, false]],
  exorcist: () => [[exBack, false], [exorcistSetup, true]],
  rec: () => [[recSetup, true]],
  transformers: () => [[tfBack, false], [transformersSetup, true]],
  apes: () => [[apesBack, false], [apesSetup, true], [apesFront, false]],
}

export function renderR4(theme, animations) {
  const sc = SCENES[theme]
  if (!sc) return null
  return (
    <div className="backdrop-layer" aria-hidden="true">
      <div className={`r4-${theme}-sky`} />
      {sc().map(([setup, anim], i) => <CanvasLayer key={i} animate={anim && animations} setup={setup} />)}
      <div className={`r4-${theme}-vignette`} />
    </div>
  )
}
