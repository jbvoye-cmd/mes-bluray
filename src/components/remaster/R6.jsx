import CanvasLayer from '../CanvasLayer'
import { glow, dot, grainLayer } from '../ThemeBackdrop8'
import './r6.css'

// Remaster 2026, lot 6 : Sous surveillance, Contagion, Fury, Midway, Overlord,
// Macbeth, Fast & Furious 7, Super 8, Destination finale et Get Out.

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const pick = (arr) => arr[(Math.random() * arr.length) | 0]
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const TAU = Math.PI * 2
const DPR = () => Math.min(window.devicePixelRatio || 1, 1.5)

/** Canvas hors écran à la résolution de l'écran : renvoie [canvas, ctx] avec ctx en pixels CSS */
function mk(W, H) {
  const s = DPR()
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(W * s)); c.height = Math.max(1, Math.round(H * s))
  const g = c.getContext('2d')
  g.scale(s, s)
  return [c, g]
}
/** Polygone à partir d'une liste de points */
const poly = (g, pts, ox = 0, oy = 0, k = 1) => {
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(ox + x * k, oy + y * k) : g.moveTo(ox + x * k, oy + y * k)))
  g.closePath()
}
/** Silhouette humaine qui marche (pieds en x,y, hauteur s) — manteau long si coat */
function walker(g, x, y, s, ph, col, coat = false, cap = false) {
  const sw = Math.sin(ph) * 0.3
  g.save(); g.translate(x, y); g.scale(s, s)
  g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'
  g.lineWidth = 0.1
  g.beginPath(); g.moveTo(-0.02, -0.5); g.lineTo(sw * 0.7, -0.02); g.moveTo(0.02, -0.5); g.lineTo(-sw * 0.7, -0.02); g.stroke()
  g.lineWidth = 0.075
  g.beginPath(); g.moveTo(0, -0.8); g.lineTo(-sw * 0.5, -0.5); g.moveTo(0, -0.8); g.lineTo(sw * 0.5 + 0.03, -0.52); g.stroke()
  g.beginPath()
  g.moveTo(-0.12, -0.84); g.quadraticCurveTo(0, -0.9, 0.12, -0.84)
  g.lineTo(coat ? 0.16 : 0.1, coat ? -0.34 : -0.48); g.lineTo(coat ? -0.15 : -0.1, coat ? -0.34 : -0.48)
  g.closePath(); g.fill()
  g.beginPath(); g.arc(0.01, -0.93, 0.07, 0, TAU); g.fill()
  if (cap) { g.beginPath(); g.ellipse(0.01, -0.975, 0.08, 0.035, 0, Math.PI, 0); g.fill(); g.fillRect(0.01, -0.98, 0.12, 0.02) }
  g.restore()
}

// ═════════════ Sous surveillance : la traque sous la pluie ═════════════
// Rue mouillée d'Albany la nuit, un homme en casquette et manteau marche ; caméra de surveillance
// qui le suit, hélicoptère et son projecteur, voiture banalisée phares allumés, gyrophares au loin.
function surveillanceSetup(ctx, w, h) {
  const land = w > h
  const gY = h * (land ? 0.76 : 0.8)
  const [bg, g] = mk(w, h)
  // ville lointaine (plus basse à gauche pour garder le titre au calme)
  const [city, c] = mk(w, gY)
  for (let x = -10; x < w;) {
    const bw = rnd(18, 54), k = clamp((x / w - 0.2) * 1.4, 0.25, 1), bh = gY * rnd(0.18, 0.5) * k
    c.fillStyle = '#0b1823'; c.fillRect(x, gY - bh, bw, bh)
    for (let wy = gY - bh + 5; wy < gY - 6; wy += 7) for (let wx = x + 3; wx < x + bw - 3; wx += 6)
      if (Math.random() < 0.18) { c.fillStyle = Math.random() < 0.7 ? `rgba(120,210,240,${rnd(0.15, 0.45)})` : `rgba(255,210,140,${rnd(0.2, 0.5)})`; c.fillRect(wx, wy, 2, 3) }
    x += bw + rnd(1, 6)
  }
  const roofs = []
  // immeubles proches avec escaliers de secours, plus hauts à droite
  for (let x = w * 0.28; x < w + 40;) {
    const bw = rnd(60, 130) * (land ? 1 : 0.7), bh = gY * rnd(0.42, 0.78) * clamp((x / w) * 1.3, 0.5, 1)
    const top = gY - bh
    c.fillStyle = '#050b11'; c.fillRect(x, top, bw, bh)
    c.fillStyle = '#081420'; c.fillRect(x, top, bw, 3)
    if (Math.random() < 0.4) { // château d'eau sur le toit
      const tx = x + bw * rnd(0.2, 0.6)
      c.fillStyle = '#050b11'; c.fillRect(tx, top - 26, 2, 26); c.fillRect(tx + 18, top - 26, 2, 26)
      c.beginPath(); c.moveTo(tx - 3, top - 26); c.lineTo(tx + 23, top - 26); c.lineTo(tx + 20, top - 50); c.lineTo(tx, top - 50); c.closePath(); c.fill()
      c.beginPath(); c.moveTo(tx - 2, top - 50); c.lineTo(tx + 10, top - 60); c.lineTo(tx + 22, top - 50); c.fill()
    }
    for (let wy = top + 10; wy < gY - 14; wy += 16) for (let wx = x + 8; wx < x + bw - 10; wx += 16) {
      const r = Math.random()
      c.fillStyle = r < 0.12 ? `rgba(255,200,130,${rnd(0.35, 0.7)})` : r < 0.22 ? `rgba(110,200,235,${rnd(0.25, 0.5)})` : 'rgba(20,35,48,0.9)'
      c.fillRect(wx, wy, 7, 10)
    }
    // escalier de secours en zigzag
    c.strokeStyle = 'rgba(0,0,0,0.9)'; c.lineWidth = 1.4
    const fx = x + bw * 0.55
    for (let fy = top + 20; fy < gY - 30; fy += 32) {
      c.beginPath(); c.moveTo(fx - 14, fy); c.lineTo(fx + 14, fy); c.moveTo(fx + 12, fy); c.lineTo(fx - 12, fy + 32); c.stroke()
    }
    if (bh > gY * 0.6) roofs.push([x + bw * 0.5, top - 14])
    if (bh > gY * 0.6) { c.fillStyle = '#050b11'; c.fillRect(x + bw * 0.5 - 1, top - 14, 2, 14) }
    x += bw + rnd(4, 14)
  }
  // brume de pluie au pied des immeubles
  const fog = c.createLinearGradient(0, gY * 0.55, 0, gY)
  fog.addColorStop(0, 'rgba(60,120,150,0)'); fog.addColorStop(1, 'rgba(60,120,150,0.22)')
  c.fillStyle = fog; c.fillRect(0, gY * 0.55, w, gY * 0.45)
  g.drawImage(city, 0, 0, w, gY)
  // chaussée mouillée : reflet inversé de la ville, assombri et strié
  const road = g.createLinearGradient(0, gY, 0, h)
  road.addColorStop(0, '#071119'); road.addColorStop(1, '#020508')
  g.fillStyle = road; g.fillRect(0, gY, w, h - gY)
  g.save(); g.globalAlpha = 0.32; g.translate(0, gY * 2); g.scale(1, -1); g.drawImage(city, 0, 0, w, gY); g.restore()
  for (let y = gY; y < h; y += rnd(3, 9)) { g.fillStyle = `rgba(2,5,8,${rnd(0.2, 0.55)})`; g.fillRect(0, y, w, rnd(1, 4)) }
  g.fillStyle = 'rgba(2,6,10,0.55)'; g.fillRect(0, gY, w, 4) // bord du trottoir
  g.fillStyle = 'rgba(120,200,230,0.12)'; g.fillRect(0, gY + 4, w, 1)
  // lampadaires (le dernier, au premier plan à droite, porte la caméra)
  const lamps = (land ? [0.4, 0.62, 0.9] : [0.3, 0.88]).map((k) => ({ x: w * k, top: gY - h * (land ? 0.36 : 0.3) }))
  g.fillStyle = '#020407'
  for (const l of lamps) {
    g.fillRect(l.x - 2.5, l.top, 5, gY - l.top + 2)
    g.beginPath(); g.moveTo(l.x, l.top + 4); g.quadraticCurveTo(l.x, l.top - 10, l.x - 26, l.top - 8); g.lineTo(l.x - 26, l.top - 4); g.quadraticCurveTo(l.x - 4, l.top - 6, l.x - 2, l.top + 6); g.fill()
    g.fillRect(l.x - 36, l.top - 9, 18, 5)
  }
  const cam = lamps[lamps.length - 1]
  const camX = cam.x + 4, camY = cam.top + h * 0.06
  g.fillRect(cam.x, camY - 2, 10, 4) // potence de la caméra
  // voiture banalisée garée, à gauche, phares vers la droite
  const car = { x: w * (land ? 0.16 : 0.08), y: gY + (h - gY) * 0.45, s: Math.min(w, h) * (land ? 0.2 : 0.3) }
  {
    const s = car.s, x = car.x, y = car.y
    g.fillStyle = '#010305'
    g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * 0.16); g.lineTo(x + s * 0.2, y - s * 0.2); g.lineTo(x + s * 0.32, y - s * 0.34)
    g.lineTo(x + s * 0.66, y - s * 0.34); g.lineTo(x + s * 0.8, y - s * 0.21); g.lineTo(x + s * 1.02, y - s * 0.17); g.lineTo(x + s * 1.04, y); g.closePath(); g.fill()
    g.fillStyle = 'rgba(60,110,140,0.25)' // vitres
    g.beginPath(); g.moveTo(x + s * 0.34, y - s * 0.31); g.lineTo(x + s * 0.48, y - s * 0.31); g.lineTo(x + s * 0.48, y - s * 0.21); g.lineTo(x + s * 0.24, y - s * 0.21); g.fill()
    g.beginPath(); g.moveTo(x + s * 0.51, y - s * 0.31); g.lineTo(x + s * 0.64, y - s * 0.31); g.lineTo(x + s * 0.75, y - s * 0.21); g.lineTo(x + s * 0.51, y - s * 0.21); g.fill()
    g.fillStyle = '#010305' // deux agents à l'intérieur
    g.beginPath(); g.arc(x + s * 0.42, y - s * 0.25, s * 0.035, 0, TAU); g.arc(x + s * 0.6, y - s * 0.25, s * 0.035, 0, TAU); g.fill()
    g.beginPath(); g.arc(x + s * 0.22, y, s * 0.09, 0, TAU); g.arc(x + s * 0.84, y, s * 0.09, 0, TAU); g.fill()
  }
  // faisceau des phares sur la chaussée (pré-rendu)
  const [beam, bm] = mk(w, h)
  {
    const x0 = car.x + car.s * 1.03, y0 = car.y - car.s * 0.1
    const gr = bm.createLinearGradient(x0, 0, x0 + w * 0.5, 0)
    gr.addColorStop(0, 'rgba(230,245,255,0.35)'); gr.addColorStop(1, 'rgba(230,245,255,0)')
    bm.fillStyle = gr
    bm.beginPath(); bm.moveTo(x0, y0 - 3); bm.lineTo(x0 + w * 0.5, y0 - car.s * 0.3); bm.lineTo(x0 + w * 0.5, y0 + car.s * 0.55); bm.lineTo(x0, y0 + 4); bm.fill()
  }
  // cône du projecteur d'hélicoptère (sprite vertical)
  const [cone, cg] = mk(200, 400)
  {
    const gr = cg.createLinearGradient(0, 0, 0, 400)
    gr.addColorStop(0, 'rgba(210,240,255,0.5)'); gr.addColorStop(1, 'rgba(210,240,255,0.06)')
    cg.fillStyle = gr
    cg.beginPath(); cg.moveTo(96, 0); cg.lineTo(104, 0); cg.lineTo(200, 400); cg.lineTo(0, 400); cg.fill()
  }
  const lampG = glow('255,214,150'), cyan = glow('120,220,255'), redG = glow('255,40,50'), blueG = glow('60,120,255'), white = glow('235,248,255')
  const rain = Array.from({ length: land ? 190 : 140 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(14, 22), l: rnd(10, 22) }))
  const splashes = []
  const grain = grainLayer(0.07)
  const man = { x: w * 0.3, s: h * (land ? 0.17 : 0.13) }
  let t = 0, heli = { x: w * 0.78, y: h * 0.14 }, spot = w * 0.6, glitch = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(bg, 0, 0, w, h)
      // gyrophares lointains au bout de la rue
      const ph = (t >> 3) % 4
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = ph < 2 ? 0.55 : 0.15; dot(ctx, redG, w * 0.52, gY - 6, 26)
      ctx.globalAlpha = ph >= 2 ? 0.55 : 0.15; dot(ctx, blueG, w * 0.55, gY - 6, 26)
      ctx.globalAlpha = 0.12; dot(ctx, ph < 2 ? redG : blueG, w * 0.535, gY + 20, 60)
      // feux d'obstacle des toits
      for (const [i, [rx, ry]] of roofs.entries()) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.08 + i * 2); dot(ctx, redG, rx, ry, 7) }
      // lampadaires (l'un grésille)
      for (const [i, l] of lamps.entries()) {
        const fl = i === 0 && (t % 97 < 6 || t % 211 < 3) ? 0.15 : 1
        ctx.globalAlpha = 0.7 * fl; dot(ctx, lampG, l.x - 27, l.top - 2, 26)
        ctx.globalAlpha = 0.16 * fl; dot(ctx, lampG, l.x - 27, gY - 10, h * 0.18)
        ctx.globalAlpha = 0.1 * fl; dot(ctx, lampG, l.x - 27, gY + (h - gY) * 0.4, h * 0.12) // reflet
      }
      // phares de la voiture
      ctx.globalAlpha = 0.55; ctx.drawImage(beam, 0, 0, w, h)
      ctx.globalAlpha = 0.9; dot(ctx, white, car.x + car.s * 1.02, car.y - car.s * 0.1, car.s * 0.08)
      // hélicoptère et projecteur
      heli.x = w * (land ? 0.8 : 0.72) + Math.sin(t * 0.006) * w * 0.06
      heli.y = h * 0.13 + Math.sin(t * 0.011) * h * 0.015
      const target = man.x + Math.sin(t * 0.013) * w * 0.12
      spot += (target - spot) * 0.02
      const ang = Math.atan2(gY - heli.y, spot - heli.x) - Math.PI / 2
      const len = Math.hypot(spot - heli.x, gY - heli.y)
      ctx.save(); ctx.translate(heli.x, heli.y + 4); ctx.rotate(ang)
      ctx.globalAlpha = 0.28; ctx.drawImage(cone, -len * 0.18, 0, len * 0.36, len)
      ctx.restore()
      ctx.globalAlpha = 0.35; dot(ctx, white, spot, gY + 6, len * 0.2)
      ctx.globalAlpha = 0.18; dot(ctx, cyan, spot, gY + 30, len * 0.25)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      // silhouette de l'hélico
      {
        const x = heli.x, y = heli.y, s = Math.min(w, h) * 0.05
        ctx.fillStyle = '#01040a'
        ctx.beginPath(); ctx.ellipse(x, y, s * 0.55, s * 0.3, 0.08, 0, TAU); ctx.fill()
        ctx.beginPath(); ctx.moveTo(x + s * 0.4, y - s * 0.05); ctx.lineTo(x + s * 1.5, y - s * 0.12); ctx.lineTo(x + s * 1.5, y - s * 0.02); ctx.lineTo(x + s * 0.4, y + s * 0.1); ctx.fill()
        ctx.fillRect(x + s * 1.42, y - s * 0.38, s * 0.07, s * 0.36)
        ctx.fillRect(x - s * 0.4, y + s * 0.34, s * 0.8, s * 0.04)
        ctx.strokeStyle = 'rgba(160,200,220,0.35)'; ctx.lineWidth = 1.2
        const rw = s * (1.2 + 0.25 * Math.sin(t * 2.1))
        ctx.beginPath(); ctx.moveTo(x - rw, y - s * 0.34); ctx.lineTo(x + rw, y - s * 0.3); ctx.stroke()
        ctx.globalCompositeOperation = 'lighter'
        if (t % 30 < 4) { ctx.globalAlpha = 0.9; dot(ctx, redG, x + s * 1.48, y - s * 0.4, 9) }
        if (t % 45 < 3) { ctx.globalAlpha = 0.9; dot(ctx, white, x, y + s * 0.3, 8) }
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      }
      // l'homme traqué : marche vers la droite, casquette et manteau
      man.x += 0.55 * (h / 800)
      if (man.x > w + 40) man.x = w * 0.22
      const lit = Math.max(0, 1 - Math.abs(man.x - spot) / (len * 0.18))
      const mY = gY + (h - gY) * 0.14
      walker(ctx, man.x, mY, man.s, man.x * 0.11, '#010204', true, true)
      if (lit > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = lit * 0.35; dot(ctx, white, man.x, mY - man.s * 0.55, man.s * 0.6); ctx.globalCompositeOperation = 'source-over' }
      ctx.globalAlpha = 0.35 // son reflet dans la flaque
      ctx.save(); ctx.translate(0, mY * 2); ctx.scale(1, -1); walker(ctx, man.x, mY, man.s, man.x * 0.11, '#000', true, true); ctx.restore()
      ctx.globalAlpha = 1
      // caméra de surveillance qui pivote pour le suivre
      {
        const a = clamp(Math.atan2(mY - man.s * 0.6 - camY, man.x - camX), 2.0, 3.6)
        const s = Math.min(w, h) * 0.045
        ctx.save(); ctx.translate(camX + 10, camY); ctx.rotate(a)
        ctx.fillStyle = '#03070b'
        ctx.fillRect(0, -s * 0.28, s * 1.4, s * 0.56)
        ctx.fillRect(s * 1.3, -s * 0.36, s * 0.3, s * 0.72)
        ctx.fillRect(-s * 0.1, -s * 0.42, s * 1.6, s * 0.12) // pare-soleil
        ctx.fillStyle = 'rgba(120,210,240,0.5)'; ctx.fillRect(s * 1.58, -s * 0.18, 2, s * 0.36)
        ctx.restore()
        ctx.fillStyle = '#03070b'; ctx.fillRect(camX + 6, camY - 4, 8, 8)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = (t >> 4) % 2 ? 0.95 : 0.25; dot(ctx, redG, camX + 10 + Math.cos(a) * s * 0.3, camY + Math.sin(a) * s * 0.3 - s * 0.2, 7)
        ctx.globalAlpha = 0.05; // champ de vision de la caméra
        ctx.fillStyle = 'rgb(120,220,255)'
        const cl = Math.hypot(man.x - camX, mY - camY) * 1.05
        ctx.beginPath(); ctx.moveTo(camX + 10, camY)
        ctx.lineTo(camX + 10 + Math.cos(a - 0.1) * cl, camY + Math.sin(a - 0.1) * cl)
        ctx.lineTo(camX + 10 + Math.cos(a + 0.1) * cl, camY + Math.sin(a + 0.1) * cl); ctx.fill()
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      }
      // pluie et éclaboussures
      ctx.strokeStyle = 'rgba(170,215,235,0.32)'; ctx.lineWidth = 1
      ctx.beginPath()
      for (const r of rain) {
        r.y += r.v; r.x -= r.v * 0.18
        if (r.y > h) { if (r.y - r.v < h && splashes.length < 40 && Math.random() < 0.5) splashes.push({ x: r.x, y: rnd(gY + 4, h), a: 1 }); r.y = rnd(-40, 0); r.x = rnd(w * 1.1) }
        ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + r.l * 0.18, r.y - r.l)
      }
      ctx.stroke()
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i]; s.a -= 0.08
        if (s.a <= 0) { splashes.splice(i, 1); continue }
        ctx.strokeStyle = `rgba(170,215,235,${s.a * 0.4})`
        ctx.beginPath(); ctx.ellipse(s.x, s.y, (1 - s.a) * 8 + 1, (1 - s.a) * 2 + 0.5, 0, 0, TAU); ctx.stroke()
      }
      // parasite vidéo ponctuel (bande qui glisse)
      if (glitch > 0 || Math.random() < 0.003) {
        glitch = glitch > 0 ? glitch - 1 : 14
        const y = h * ((t * 0.013) % 1)
        ctx.fillStyle = 'rgba(140,220,255,0.05)'; ctx.fillRect(0, y, w, 18)
        ctx.drawImage(ctx.canvas, 0, y * DPR(), ctx.canvas.width, 10 * DPR(), rnd(-8, 8), y, w, 10)
      }
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Contagion : MEV-1 se répand ═════════════
// Carte du monde en points où l'épidémie s'étend de ville en ville (arcs de vols), virions géants
// en profondeur de champ, gouttelettes en suspension, et une lampe UV qui révèle des empreintes sur la vitre.
const WORLD = [
  '                                                                        ',
  '                 ###     ######                                         ',
  '          ######### #  ########          #       ####  #####            ',
  '     ############## ##  #######        ####  ##################  ###    ',
  '   #################    ######        ## ########################## ##  ',
  '  ####################   ####       ### ############################    ',
  '     ##################            #### #############################   ',
  '      ##################           ##  ############################     ',
  '       ################            ###################################  ',
  '        ##############             ###############################  #   ',
  '         ###########               ############################    #    ',
  '          #########               ##  ##########################        ',
  '           #####  #               ######  ### ################          ',
  '            ####                 ##########  #  ###########             ',
  '             ###                 ############    ##  ####   #           ',
  '              ##                 #############    #   ##     #          ',
  '               ####               ###########         # ##              ',
  '                ######              ########           ######           ',
  '                #########           ########            ####  ##        ',
  '                 ########           #######               #  ###        ',
  '                  #######            ######                   ####      ',
  '                   #####             #####                 ########     ',
  '                   ####              ####                 ##########    ',
  '                   ###                ##                  ##########    ',
  '                   ##                                       #####   #   ',
  '                   ##                                                #  ',
  '                    #                                                   ',
]
/** Virion : sphère sombre, membrane rouge et couronne de spicules */
function virionSprite(S, hue) {
  const [c, g] = mk(S, S)
  const r = S * 0.3, cx = S / 2
  // spicules en arrière
  g.strokeStyle = `rgba(${hue},0.5)`; g.fillStyle = `rgba(${hue},0.75)`; g.lineWidth = S * 0.007; g.lineCap = 'round'
  const n = 34
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rnd(-0.05, 0.05), l = r * rnd(1.28, 1.42)
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.95, cx + Math.sin(a) * r * 0.95); g.lineTo(cx + Math.cos(a) * l, cx + Math.sin(a) * l); g.stroke()
    g.beginPath(); g.ellipse(cx + Math.cos(a) * l, cx + Math.sin(a) * l, S * 0.016, S * 0.011, a, 0, TAU); g.fill()
  }
  // corps
  const body = g.createRadialGradient(cx - r * 0.35, cx - r * 0.35, r * 0.1, cx, cx, r)
  body.addColorStop(0, '#ff8a7a'); body.addColorStop(0.35, '#c42a2a'); body.addColorStop(0.8, '#5a0c12'); body.addColorStop(1, '#2a0408')
  g.fillStyle = body; g.beginPath(); g.arc(cx, cx, r, 0, TAU); g.fill()
  // relief de la membrane
  g.save(); g.beginPath(); g.arc(cx, cx, r, 0, TAU); g.clip()
  for (let i = 0; i < 70; i++) {
    const a = rnd(TAU), d = Math.sqrt(Math.random()) * r
    const x = cx + Math.cos(a) * d, y = cx + Math.sin(a) * d
    g.fillStyle = Math.random() < 0.5 ? 'rgba(255,170,150,0.16)' : 'rgba(30,0,4,0.3)'
    g.beginPath(); g.arc(x, y, S * rnd(0.01, 0.03), 0, TAU); g.fill()
  }
  // spicules de face (petits boutons)
  for (let i = 0; i < 18; i++) {
    const a = rnd(TAU), d = Math.sqrt(Math.random()) * r * 0.85
    g.fillStyle = `rgba(${hue},0.75)`; g.beginPath(); g.arc(cx + Math.cos(a) * d, cx + Math.sin(a) * d, S * 0.016, 0, TAU); g.fill()
  }
  g.restore()
  // liseré turquoise (lumière du labo)
  g.strokeStyle = 'rgba(110,230,220,0.55)'; g.lineWidth = S * 0.012
  g.beginPath(); g.arc(cx, cx, r * 0.99, -2.6, -0.6); g.stroke()
  return c
}
/** Empreinte digitale (vitre) : arcs concentriques déformés et interrompus */
function fingerprint(g, x, y, s, a) {
  g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = s * 0.018; g.lineCap = 'round'
  for (let i = 1; i < 16; i++) {
    const rx = s * 0.04 * i, ry = s * 0.055 * i
    let a0 = rnd(TAU)
    while (a0 < rnd(TAU) + TAU * 1.9) {
      const a1 = a0 + rnd(0.6, 2.2)
      g.beginPath(); g.ellipse(0, i * s * 0.006, rx, ry, 0, a0, a1); g.stroke()
      a0 = a1 + rnd(0.1, 0.35)
    }
  }
  g.restore()
}
function contagionSetup(ctx, w, h) {
  const land = w > h
  const R = WORLD.length, C = 72
  const cell = land ? Math.min((w * 0.62) / C, (h * 0.6) / R) : Math.min((w * 0.94) / C, (h * 0.34) / R)
  const ox = land ? w * 0.36 : (w - C * cell) / 2, oy = land ? h * 0.3 : h * 0.4
  const pts = []
  WORLD.forEach((row, r) => { for (let c = 0; c < C; c++) if (row[c] === '#') pts.push({ x: ox + c * cell + cell / 2, y: oy + r * cell + cell / 2, v: 0 }) })
  // carte de fond pré-rendue (points + méridiens)
  const [map, m] = mk(w, h)
  m.strokeStyle = 'rgba(90,220,210,0.06)'; m.lineWidth = 1
  for (let i = 0; i <= 12; i++) { m.beginPath(); m.ellipse(ox + C * cell / 2, oy + R * cell / 2, C * cell / 2 * Math.abs(Math.cos(i / 12 * Math.PI)), R * cell * 0.62, 0, 0, TAU); m.stroke() }
  for (let i = 1; i < 6; i++) { m.beginPath(); m.moveTo(ox, oy + (i / 6) * R * cell); m.lineTo(ox + C * cell, oy + (i / 6) * R * cell); m.stroke() }
  m.fillStyle = 'rgba(90,220,210,0.5)'
  for (const p of pts) { m.beginPath(); m.arc(p.x, p.y, cell * 0.24, 0, TAU); m.fill() }
  // villes
  const cities = []
  for (let k = 0; k < 400 && cities.length < 15; k++) { const p = pick(pts); if (cities.every((c) => Math.hypot(c.x - p.x, c.y - p.y) > cell * 7)) cities.push({ x: p.x, y: p.y, t: -1 }) }
  const dist = pts.map((p) => cities.map((c) => Math.hypot(c.x - p.x, c.y - p.y)))
  // vitre : empreintes révélées par la lampe UV
  const [glass, gl] = mk(w, h)
  gl.strokeStyle = 'rgba(160,120,255,1)'
  const fpS = Math.min(w, h) * 0.16
  fingerprint(gl, w * (land ? 0.86 : 0.78), h * 0.72, fpS, 0.3)
  fingerprint(gl, w * (land ? 0.93 : 0.92), h * 0.6, fpS * 0.9, 0.1)
  fingerprint(gl, w * (land ? 0.79 : 0.62), h * 0.86, fpS * 0.85, 0.5)
  const S = 220
  const sprites = [virionSprite(S, '255,120,110'), virionSprite(S, '255,150,120'), virionSprite(S, '255,110,140')]
  const big = Math.min(w, h)
  // virions : quelques-uns proches (gros, flous) et d'autres lointains, plutôt à droite
  const vir = Array.from({ length: 7 }, (_, i) => {
    const z = i < 1 ? 0.95 : rnd(0.12, 0.5)
    return { x: i < 1 ? w * rnd(0.88, 0.98) : rnd(w * 0.35, w * 1.05), y: i < 1 ? h * 0.85 : rnd(h * 0.1, h * 1.0), z, s: pick(sprites), a: rnd(TAU), va: rnd(-0.004, 0.004), vx: rnd(-0.15, 0.15), vy: rnd(-0.25, -0.05), p: rnd(TAU) }
  }).sort((a, b) => a.z - b.z)
  const drops = Array.from({ length: 130 }, () => ({ x: rnd(w), y: rnd(h), r: rnd(0.6, 2.4), vx: rnd(-0.2, 0.2), vy: rnd(-0.3, 0.1), p: rnd(TAU) }))
  const red = glow('255,50,50'), teal = glow('90,220,210'), soft = glow('255,90,90'), uv = glow('150,100,255'), mist = glow('190,240,240')
  const grain = grainLayer(0.06)
  let flights = [], t = 0, uvX = -1, nextUv = 200, cough = null
  const start = () => { cities.forEach((c) => (c.t = -1)); pick(cities).t = 0; t = 0; flights = [] }
  start()
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // carte
      ctx.drawImage(map, 0, 0, w, h)
      const inf = cities.filter((c) => c.t >= 0), healthy = cities.filter((c) => c.t < 0)
      if (healthy.length && Math.random() < 0.02 && flights.length < 4) flights.push({ a: pick(inf), b: pick(healthy), k: 0 })
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < pts.length; i++) {
        let v = 0
        for (let j = 0; j < cities.length; j++) { const c = cities[j]; if (c.t >= 0) { const q = (c.t * 0.3 - dist[i][j]) / (cell * 5); if (q > v) v = q } }
        if (v > 0.02) { v = Math.min(1, v); const r = cell * (0.22 + v * 0.2); ctx.globalAlpha = 0.35 + v * 0.55; ctx.fillStyle = 'rgb(255,60,60)'; ctx.fillRect(pts[i].x - r, pts[i].y - r, r * 2, r * 2) }
      }
      // vols
      ctx.lineWidth = 1
      for (const f of flights) {
        f.k += 0.007
        const mx = (f.a.x + f.b.x) / 2, my = Math.min(f.a.y, f.b.y) - Math.abs(f.a.x - f.b.x) * 0.3 - cell * 3
        ctx.globalAlpha = 0.35; ctx.strokeStyle = 'rgb(255,110,110)'; ctx.setLineDash([3, 5])
        ctx.beginPath(); ctx.moveTo(f.a.x, f.a.y); ctx.quadraticCurveTo(mx, my, f.b.x, f.b.y); ctx.stroke(); ctx.setLineDash([])
        const k = Math.min(1, f.k), x = (1 - k) ** 2 * f.a.x + 2 * (1 - k) * k * mx + k * k * f.b.x, y = (1 - k) ** 2 * f.a.y + 2 * (1 - k) * k * my + k * k * f.b.y
        ctx.globalAlpha = 0.9; dot(ctx, red, x, y, 7)
        if (f.k >= 1 && f.b.t < 0) f.b.t = 0
      }
      flights = flights.filter((f) => f.k < 1)
      for (const c of cities) {
        if (c.t >= 0) {
          c.t++
          const ring = (c.t % 80) / 80
          ctx.globalAlpha = (1 - ring) * 0.7; ctx.strokeStyle = 'rgb(255,80,80)'
          ctx.beginPath(); ctx.arc(c.x, c.y, 3 + ring * cell * 4, 0, TAU); ctx.stroke()
          ctx.globalAlpha = 0.9; dot(ctx, red, c.x, c.y, cell * 1.4)
        } else { ctx.globalAlpha = 0.7; dot(ctx, teal, c.x, c.y, cell * 1.1) }
      }
      if (!healthy.length && t > 2200) start()
      // lampe UV qui balaie la vitre et révèle les empreintes
      if (uvX < 0 && --nextUv <= 0) uvX = w * 0.45
      if (uvX >= 0) {
        uvX += w * 0.004
        ctx.globalAlpha = 0.16; dot(ctx, uv, uvX, h * 0.72, h * 0.35)
        ctx.save(); ctx.beginPath(); ctx.rect(uvX - w * 0.12, 0, w * 0.24, h); ctx.clip()
        ctx.globalAlpha = 0.22 * Math.sin(clamp((uvX - w * 0.45) / (w * 0.6)) * Math.PI); ctx.drawImage(glass, 0, 0, w, h)
        ctx.restore()
        if (uvX > w * 1.1) { uvX = -1; nextUv = Math.round(rnd(260, 420)) }
      }
      // gouttelettes en suspension (et une quinte de toux de temps en temps)
      if (!cough && Math.random() < 0.004) cough = { x: w * rnd(0.6, 0.9), y: h * rnd(0.55, 0.8), ps: Array.from({ length: 50 }, () => ({ a: rnd(-0.6, 0.4) + Math.PI, v: rnd(1, 5), d: 0, r: rnd(0.6, 2) })), l: 1 }
      if (cough) {
        for (const p of cough.ps) { p.d += p.v; p.v *= 0.96 }
        cough.l -= 0.006
        for (const p of cough.ps) { ctx.globalAlpha = cough.l * 0.35; dot(ctx, mist, cough.x + Math.cos(p.a) * p.d * 3, cough.y + Math.sin(p.a) * p.d * 1.6 + (1 - cough.l) * 30, p.r * 2.5) }
        if (cough.l <= 0) cough = null
      }
      for (const d of drops) {
        d.x += d.vx + Math.sin(t * 0.01 + d.p) * 0.2; d.y += d.vy
        if (d.y < -5) d.y = h + 5; if (d.x < -5) d.x = w + 5; if (d.x > w + 5) d.x = -5
        ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 0.04 + d.p); dot(ctx, mist, d.x, d.y, d.r * 2.5)
      }
      ctx.globalCompositeOperation = 'source-over'
      // virions
      for (const v of vir) {
        v.x += v.vx * (0.4 + v.z); v.y += v.vy * (0.4 + v.z); v.a += v.va
        const r = big * (0.022 + v.z * v.z * 0.15)
        if (v.y < -r * 1.5) { v.y = h + r * 1.5; v.x = rnd(w * 0.3, w * 1.05) }
        const bob = Math.sin(t * 0.02 + v.p) * 4 * v.z
        if (v.z > 0.8) { // tout près : flou de mise au point (halo + sprite atténué)
          ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18; dot(ctx, soft, v.x, v.y + bob, r * 1.5)
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.42
        } else ctx.globalAlpha = 0.3 + v.z * 0.9
        ctx.save(); ctx.translate(v.x, v.y + bob); ctx.rotate(v.a); ctx.drawImage(v.s, -r * 1.6, -r * 1.6, r * 3.2, r * 3.2); ctx.restore()
      }
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Fury : le Sherman dans les champs d'Allemagne, avril 1945 ═════════════
// Ciel de fumée, soleil bas, ferme qui brûle, lisière d'arbres morts, champ labouré de cratères.
// Le Sherman au premier plan pivote sa tourelle et tire ; balles traçantes rouges et vertes, fantassins.
/** Fantassin casqué, fusil à l'épaule (pieds en x,y, hauteur s) */
function soldier(g, x, y, s, ph, col) {
  const sw = Math.sin(ph) * 0.28
  g.save(); g.translate(x, y); g.scale(s, s)
  g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round'
  g.lineWidth = 0.1
  g.beginPath(); g.moveTo(0, -0.5); g.lineTo(sw * 0.7, -0.02); g.moveTo(0, -0.5); g.lineTo(-sw * 0.7, -0.02); g.stroke()
  g.beginPath(); g.moveTo(-0.13, -0.86); g.lineTo(0.12, -0.86); g.lineTo(0.1, -0.46); g.lineTo(-0.12, -0.46); g.closePath(); g.fill()
  g.fillRect(-0.2, -0.82, 0.09, 0.26) // paquetage
  g.beginPath(); g.arc(0, -0.93, 0.06, 0, TAU); g.fill()
  g.beginPath(); g.ellipse(0, -0.97, 0.11, 0.06, 0, Math.PI, 0); g.fill() // casque
  g.lineWidth = 0.035; g.beginPath(); g.moveTo(0.06, -0.62); g.lineTo(-0.16, -1.2); g.stroke() // fusil
  g.lineWidth = 0.07; g.beginPath(); g.moveTo(0.08, -0.8); g.lineTo(0.02, -0.66); g.stroke()
  g.restore()
}
const SHERMAN_HULL = [[0, -14], [8, -24], [24, -27.5], [82, -27.5], [93, -26], [100, -20], [99, -14]]
function shermanSprite(W) {
  const k = W / 100, H = 52 * k
  const [c, g] = mk(W + 4, H)
  g.translate(2, H - 2 * k)
  g.scale(k, k)
  // chenilles et galets
  g.fillStyle = '#0b0a08'
  g.beginPath(); g.moveTo(4, -15); g.lineTo(96, -15); g.quadraticCurveTo(102, -15, 100, -8); g.quadraticCurveTo(98, 0, 90, 0); g.lineTo(10, 0); g.quadraticCurveTo(2, 0, 0, -8); g.quadraticCurveTo(-1, -15, 4, -15); g.fill()
  g.strokeStyle = '#2a2620'; g.lineWidth = 0.8; g.setLineDash([1.2, 1.2])
  g.beginPath(); g.moveTo(8, -0.6); g.lineTo(92, -0.6); g.moveTo(6, -14.4); g.lineTo(94, -14.4); g.stroke(); g.setLineDash([])
  for (let i = 0; i < 6; i++) {
    const x = 14 + i * 14.4
    for (const dx of [-3.2, 3.2]) {
      g.fillStyle = '#1a1812'; g.beginPath(); g.arc(x + dx, -5.2, 3.6, 0, TAU); g.fill()
      g.fillStyle = '#29251c'; g.beginPath(); g.arc(x + dx, -5.2, 1.4, 0, TAU); g.fill()
    }
    g.fillStyle = '#100e0a'; g.fillRect(x - 3, -9.8, 6, 3) // bogie
  }
  g.fillStyle = '#1a1812'; g.beginPath(); g.arc(4.5, -8, 4, 0, TAU); g.arc(95.5, -8, 4, 0, TAU); g.fill()
  // caisse
  g.fillStyle = '#070605'
  poly(g, SHERMAN_HULL); g.fill()
  g.fillStyle = '#1d1b14'; g.fillRect(0, -15.5, 100, 1.8) // garde-boue
  g.strokeStyle = 'rgba(240,150,80,0.4)'; g.lineWidth = 0.6 // contre-jour du soleil couchant sur les arêtes
  g.beginPath(); g.moveTo(24, -27.3); g.lineTo(82, -27.3); g.lineTo(93, -25.8); g.lineTo(99.6, -20); g.stroke()
  g.strokeStyle = 'rgba(240,150,80,0.18)'; g.beginPath(); g.moveTo(8.5, -24); g.lineTo(24, -27.3); g.moveTo(4, -15.2); g.lineTo(96, -15.2); g.stroke()
  // trappes, phares et maillons de rechange sur le glacis
  g.fillStyle = '#0a0907'
  for (let i = 0; i < 4; i++) g.fillRect(9 + i * 3.2, -22 + i * 0.6, 2.6, 4)
  g.beginPath(); g.arc(4, -18, 1.4, 0, TAU); g.fill()
  // paquetage sur le pont arrière : caisses, bâche roulée, rondins
  g.fillStyle = '#16140e'; g.fillRect(76, -31.5, 12, 4); g.fillRect(84, -33.5, 9, 6)
  g.fillStyle = '#1e1b13'; g.beginPath(); g.ellipse(80, -32.5, 5, 1.8, 0, 0, TAU); g.fill()
  g.fillStyle = '#0d0c09'; g.fillRect(70, -29.5, 30, 2)
  g.strokeStyle = '#0d0c09'; g.lineWidth = 0.6 // antenne
  g.beginPath(); g.moveTo(90, -33); g.quadraticCurveTo(92, -60, 97, -78); g.stroke()
  // bandes blanches et étoile effacées (évocation, pas de marquage lisible)
  return { c, W: W + 4, H, k }
}
function furySetup(ctx, w, h) {
  const land = w > h
  const hz = h * (land ? 0.63 : 0.62)
  const [bg, g] = mk(w, h)
  // lisière lointaine : arbres, ferme, clocher en ruine
  g.fillStyle = '#2b2924'
  g.beginPath(); g.moveTo(0, hz)
  for (let x = 0; x <= w; x += 6) g.lineTo(x, hz - h * 0.02 - Math.abs(Math.sin(x * 0.03)) * h * 0.02 - rnd(h * 0.012))
  g.lineTo(w, hz + 2); g.lineTo(0, hz + 2); g.fill()
  g.strokeStyle = '#25231e'; g.lineCap = 'round'
  const branch = (x, y, a, l, wd, d) => { // arbre décharné récursif
    const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l
    g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke()
    if (d > 0) for (let i = 0; i < 2; i++) if (Math.random() < 0.85) branch(x2, y2, a + rnd(-0.7, 0.7), l * rnd(0.5, 0.75), wd * 0.6, d - 1)
  }
  for (let i = 0; i < 22; i++) { const x = rnd(w), th = h * rnd(0.025, 0.06); branch(x, hz - h * 0.015, -Math.PI / 2 + rnd(-0.1, 0.1), th, rnd(1.2, 2.4), 3) }
  g.fillStyle = '#26241f' // haies basses
  for (let i = 0; i < 9; i++) { const x = rnd(w); g.beginPath(); g.ellipse(x, hz - h * 0.015, rnd(20, 60), h * rnd(0.01, 0.02), 0, Math.PI, 0); g.fill() }
  const farmX = w * (land ? 0.3 : 0.18)
  g.fillStyle = '#211f1a' // ferme (brûle) et clocher
  g.fillRect(farmX - 30, hz - h * 0.06, 60, h * 0.045)
  g.beginPath(); g.moveTo(farmX - 36, hz - h * 0.058); g.lineTo(farmX - 10, hz - h * 0.09); g.lineTo(farmX + 4, hz - h * 0.075); g.lineTo(farmX + 12, hz - h * 0.088); g.lineTo(farmX + 36, hz - h * 0.058); g.fill()
  const stX = w * (land ? 0.56 : 0.5)
  g.fillRect(stX - 7, hz - h * 0.16, 14, h * 0.14)
  g.beginPath(); g.moveTo(stX - 9, hz - h * 0.16); g.lineTo(stX - 2, hz - h * 0.22); g.lineTo(stX + 3, hz - h * 0.19); g.lineTo(stX + 9, hz - h * 0.16); g.fill() // flèche cassée
  g.fillStyle = 'rgba(255,150,80,0.12)'; g.fillRect(stX - 2, hz - h * 0.14, 3, 6)
  // champ labouré : sillons en perspective
  const fld = g.createLinearGradient(0, hz, 0, h)
  fld.addColorStop(0, '#2a2620'); fld.addColorStop(0.3, '#1a1712'); fld.addColorStop(1, '#0b0a07')
  g.fillStyle = fld; g.fillRect(0, hz, w, h - hz)
  const vx = w * 0.42
  for (let i = -40; i <= 40; i++) {
    g.strokeStyle = i % 2 ? 'rgba(0,0,0,0.16)' : 'rgba(110,95,70,0.05)'; g.lineWidth = 1 + Math.abs(i) * 0.05
    g.beginPath(); g.moveTo(vx + i * 4, hz); g.lineTo(vx + i * w * 0.06, h); g.stroke()
  }
  // ornières des chenilles
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 6
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(vx + d * 6, hz + 4); g.quadraticCurveTo(w * 0.62 + d * 20, h * 0.8, w * 0.75 + d * 50, h); g.stroke() }
  // cratères d'obus
  for (let i = 0; i < 16; i++) {
    const y = rnd(hz + h * 0.03, h), k = (y - hz) / (h - hz), x = rnd(w), r = (10 + rnd(30)) * (0.3 + k)
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.ellipse(x, y, r, r * 0.3, 0, 0, TAU); g.fill()
    g.strokeStyle = 'rgba(120,100,70,0.16)'; g.lineWidth = 2 * k + 0.5; g.beginPath(); g.ellipse(x, y - r * 0.06, r * 1.05, r * 0.32, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke()
  }
  // arbre mort et piquets de barbelés au premier plan gauche
  g.strokeStyle = '#070605'; g.lineCap = 'round'
  const tX = w * (land ? 0.07 : 0.05)
  g.strokeStyle = '#070605'
  branch(tX, h * 1.02, -Math.PI / 2 + 0.06, h * 0.22, 14, 0)
  const ty2 = h * 1.02 - h * 0.22
  branch(tX + 13, ty2, -1.0, h * 0.12, 7, 3); branch(tX + 13, ty2, -2.2, h * 0.1, 6, 3); branch(tX + 10, ty2 + h * 0.06, -0.4, h * 0.08, 5, 2)
  g.lineWidth = 3
  for (let i = 0; i < 4; i++) { const x = w * (0.12 + i * 0.07), y = h * (0.9 + i * 0.02); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - h * 0.07); g.stroke() }
  g.lineWidth = 0.8; g.strokeStyle = 'rgba(20,18,14,0.9)'
  g.beginPath(); for (let x = w * 0.12; x < w * 0.35; x += 5) g.lineTo(x, h * 0.86 + (x - w * 0.12) * 0.09 + Math.sin(x) * 3); g.stroke()
  // Sherman
  const tw = Math.min(land ? w * 0.56 : w * 0.92, h * 0.85)
  const tank = shermanSprite(tw)
  const tX0 = land ? w * 1.0 - tw : w * 0.56 - tw * 0.42, tY = h * (land ? 0.98 : 0.9)
  const k = tank.k
  const fire = glow('255,120,40'), smoke = glow('40,36,30'), flash = glow('255,215,150'), sun = glow('255,170,100'), red = glow('255,70,40'), green = glow('110,255,110'), dust = glow('120,100,75')
  const ash = Array.from({ length: 120 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.3, 1), s: rnd(0.8, 2.2), ember: Math.random() < 0.25, p: rnd(TAU) }))
  const plume = [], exhaust = [], gunSmoke = [], debris = []
  let tracers = [], booms = [], t = 0, recoil = 0, flashA = 0, nextShot = 160, aim = 0
  const grain = grainLayer(0.09, true)
  const men = [{ x: tX0 + tw * 0.2, d: 0.9 }, { x: tX0 - tw * 0.05, d: 0.82 }, { x: tX0 + tw * 1.02, d: 0.95 }]
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // soleil voilé
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.32; dot(ctx, sun, w * 0.72, hz - h * 0.2, h * 0.4)
      ctx.globalAlpha = 0.5; dot(ctx, sun, w * 0.72, hz - h * 0.2, h * 0.07)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.drawImage(bg, 0, 0, w, h)
      // ferme en feu + colonne de fumée
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 0.3 + i * 2); dot(ctx, fire, farmX - 20 + i * 20, hz - h * 0.06, 22 + 6 * Math.sin(t * 0.2 + i)) }
      ctx.globalAlpha = 0.25; dot(ctx, fire, farmX, hz - h * 0.04, h * 0.12)
      ctx.globalCompositeOperation = 'source-over'
      if (t % 4 === 0) plume.push({ x: farmX + rnd(-15, 15), y: hz - h * 0.08, r: rnd(10, 18), a: 0.6 })
      for (const p of plume) { p.y -= 0.55; p.x += 0.45 + (hz - p.y) * 0.003; p.r += 0.3; p.a *= 0.993; ctx.globalAlpha = p.a; dot(ctx, smoke, p.x, p.y, p.r) }
      while (plume.length && (plume[0].a < 0.04 || plume[0].y < -60)) plume.shift()
      // explosions dans le champ
      if (Math.random() < 0.006) {
        const y = rnd(hz + 4, hz + h * 0.12), x = rnd(w * 0.05, w * 0.6)
        booms.push({ x, y, a: 1, s: 0.5 + (y - hz) / (h * 0.12) })
        for (let i = 0; i < 18; i++) debris.push({ x, y, vx: rnd(-2.5, 2.5), vy: rnd(-6, -2), y0: y, a: 1 })
      }
      // traçantes : rouges (Américains) et vertes (Allemands)
      if (Math.random() < 0.12) {
        const ger = Math.random() < 0.5
        const y = rnd(hz - h * 0.02, hz + h * 0.08)
        tracers.push(ger
          ? { x: rnd(0, w * 0.3), y, vx: rnd(18, 26), vy: rnd(0.5, 2.5), c: green }
          : { x: tX0 + rnd(0, tw * 0.3), y: tY - tank.H * 0.7, vx: -rnd(20, 28), vy: -rnd(0.5, 2), c: red })
      }
      ctx.globalCompositeOperation = 'lighter'
      for (const b of booms) {
        ctx.globalAlpha = b.a * b.a * 0.7; dot(ctx, flash, b.x, b.y, 40 * b.s * (1.3 - b.a * 0.5))
        b.a -= 0.025
        if (b.a > 0.6) plume.push({ x: b.x + rnd(-8, 8), y: b.y - 6, r: rnd(8, 14) * b.s, a: 0.5 })
      }
      booms = booms.filter((b) => b.a > 0)
      ctx.lineWidth = 2
      for (const b of tracers) {
        b.x += b.vx; b.y += b.vy
        ctx.globalAlpha = 0.9; ctx.strokeStyle = b.c === red ? 'rgb(255,110,70)' : 'rgb(140,255,130)'
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 2.2, b.y - b.vy * 2.2); ctx.stroke()
        ctx.globalAlpha = 0.5; dot(ctx, b.c, b.x, b.y, 7)
      }
      tracers = tracers.filter((b) => b.x > -80 && b.x < w + 80 && b.y < h)
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#100b06'
      for (const d of debris) { d.vy += 0.2; d.x += d.vx; d.y += d.vy; d.a -= 0.012; ctx.globalAlpha = Math.max(0, d.a); ctx.fillRect(d.x, d.y, 2.5, 2.5) }
      for (let i = debris.length - 1; i >= 0; i--) if (debris[i].a <= 0 || debris[i].y > debris[i].y0 + 10) debris.splice(i, 1)
      ctx.globalAlpha = 1
      // fantassins derrière et à côté du char
      for (const m of men) { m.x -= 0.12; if (m.x < tX0 - tw * 0.3) m.x = tX0 + tw * 1.05; soldier(ctx, m.x, tY - h * 0.01 - (1 - m.d) * h * 0.08, h * 0.16 * m.d, t * 0.09 + m.x, '#080705') }
      // le Sherman (léger tremblement moteur), tourelle qui pivote et tir
      const bob = Math.sin(t * 0.9) * 0.4
      ctx.drawImage(tank.c, tX0, tY - tank.H + bob, tank.W, tank.H)
      if (--nextShot <= 0) { nextShot = Math.round(rnd(220, 320)); recoil = 1; flashA = 1
        const mx = tX0 - 20 * k, my = tY - tank.H + bob + (52 - 2 - 33) * k
        for (let i = 0; i < 14; i++) gunSmoke.push({ x: mx + rnd(-10, 10), y: my + rnd(-6, 6), vx: rnd(-2.5, 0.5), vy: rnd(-0.8, 0.2), r: rnd(10, 22), a: 0.7 })
        for (let i = 0; i < 8; i++) gunSmoke.push({ x: tX0 + rnd(0, tw * 0.5), y: tY - 4, vx: rnd(-1.5, 1.5), vy: rnd(-0.6, -0.1), r: rnd(10, 18), a: 0.5, dust: true })
        tracers.push({ x: mx - 10, y: my, vx: -34, vy: (hz - my) / ((mx - w * 0.15) / 34), c: red, shell: true })
      }
      aim = Math.sin(t * 0.004) * 0.05
      recoil *= 0.88
      ctx.save()
      const px = tX0 + 2 + 55 * k, py = tY - tank.H + bob + (50 - 27.5) * k
      ctx.translate(px, py); ctx.rotate(aim)
      ctx.translate(-55 * k, 0)
      ctx.fillStyle = '#080706'
      ctx.beginPath() // tourelle coulée, arrondie
      ctx.moveTo(36 * k, 0); ctx.lineTo(37 * k, -6 * k); ctx.quadraticCurveTo(38.5 * k, -13 * k, 47 * k, -13.5 * k)
      ctx.lineTo(62 * k, -14 * k); ctx.quadraticCurveTo(71 * k, -13.5 * k, 73 * k, -6 * k); ctx.lineTo(74 * k, 0); ctx.closePath(); ctx.fill()
      ctx.strokeStyle = 'rgba(240,150,80,0.45)'; ctx.lineWidth = 0.6 * k
      ctx.beginPath(); ctx.moveTo(43 * k, -13 * k); ctx.lineTo(63 * k, -13.5 * k); ctx.lineTo(71 * k, -9.5 * k); ctx.stroke()
      ctx.fillStyle = '#0b0a08'; ctx.fillRect(31 * k, -9.5 * k, 6 * k, 8 * k) // masque
      const rc = recoil * 6 * k
      ctx.fillRect(-18 * k + rc, -6.5 * k, 50 * k, 2.2 * k) // canon de 76
      ctx.fillRect(-21 * k + rc, -7.4 * k, 4 * k, 4 * k) // frein de bouche
      ctx.fillStyle = 'rgba(240,150,80,0.3)'; ctx.fillRect(-18 * k + rc, -6.5 * k, 50 * k, 0.4 * k); ctx.fillStyle = '#0b0a08'
      ctx.fillRect(56 * k, -16.5 * k, 8 * k, 3.5 * k) // tourelleau
      ctx.lineWidth = 0.9 * k; ctx.strokeStyle = '#0b0a08'
      ctx.beginPath(); ctx.moveTo(58 * k, -17 * k); ctx.lineTo(46 * k, -19.5 * k); ctx.stroke() // mitrailleuse .50
      ctx.strokeStyle = 'rgba(170,150,110,0.2)'; ctx.lineWidth = 0.5 * k
      ctx.beginPath(); ctx.moveTo(43 * k, -12.8 * k); ctx.lineTo(63 * k, -13.4 * k); ctx.stroke()
      // chef de char qui dépasse du tourelleau
      ctx.fillStyle = '#0b0a08'; ctx.beginPath(); ctx.ellipse(60 * k, -18 * k, 2.6 * k, 2 * k, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(57.6 * k, -18 * k, 4.8 * k, 1.5 * k)
      ctx.restore()
      if (flashA > 0) {
        const mx = px + Math.cos(aim + Math.PI) * 76 * k, my = py - 5.5 * k + Math.sin(aim + Math.PI) * 86 * k
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = flashA; dot(ctx, flash, mx, my, 40 * k * (1.2 - flashA * 0.4)); dot(ctx, fire, mx - 8 * k, my, 22 * k)
        ctx.globalAlpha = flashA * 0.3; dot(ctx, flash, mx + 20 * k, my + 10 * k, h * 0.3)
        ctx.globalCompositeOperation = 'source-over'
        flashA -= 0.12
      }
      // obus : impact à l'horizon
      for (const b of tracers) if (b.shell && b.x < w * 0.15) { b.x = -999; booms.push({ x: w * 0.15, y: hz + 2, a: 1, s: 1.2 }); for (let i = 0; i < 24; i++) debris.push({ x: w * 0.15, y: hz, vx: rnd(-3, 3), vy: rnd(-7, -2), y0: hz, a: 1 }) }
      // fumée du canon / poussière soulevée / échappement
      if (t % 5 === 0) exhaust.push({ x: tX0 + tw * 0.98, y: tY - tank.H * 0.4, vx: rnd(0.4, 1), vy: -rnd(0.3, 0.7), r: rnd(5, 9), a: 0.35 })
      for (const arr of [gunSmoke, exhaust]) {
        for (const s of arr) { s.x += s.vx; s.y += s.vy; s.vx *= 0.98; s.r += 0.5; s.a *= 0.975; ctx.globalAlpha = s.dust ? s.a * 0.5 : s.a; dot(ctx, s.dust ? dust : smoke, s.x, s.y, s.r * 1.6) }
        for (let i = arr.length - 1; i >= 0; i--) if (arr[i].a < 0.03) arr.splice(i, 1)
      }
      // cendres et braises
      for (const a of ash) {
        a.y += a.v * 0.6; a.x += 0.45 + Math.sin(t * 0.02 + a.p) * 0.3
        if (a.y > h) { a.y = -5; a.x = rnd(w) } if (a.x > w + 5) a.x = -5
        if (a.ember) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.2 + a.p); dot(ctx, fire, a.x, a.y, a.s * 2.4); ctx.globalCompositeOperation = 'source-over' }
        else { ctx.globalAlpha = 0.45; ctx.fillStyle = '#b4aa98'; ctx.fillRect(a.x, a.y, a.s, a.s) }
      }
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Midway : 4 juin 1942, les Dauntless plongent ═════════════
// Ciel doré de cumulus, soleil bas sur le Pacifique, porte-avions japonais en feu à l'horizon.
// Un bombardier en piqué descend, largue sa bombe et se rétablit ; flak noire, traçantes, gerbes d'eau.
const SBD = [[31, 0], [27, -3.2], [12, -4.2], [-20, -2.6], [-34, -1.6], [-37, 0.6], [-20, 2.6], [10, 3.8], [27, 3.2]]
function drawSBD(g, x, y, a, s, col, flip = 1) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s * flip)
  g.fillStyle = col
  poly(g, SBD); g.fill()
  g.beginPath(); g.moveTo(17, -4); g.quadraticCurveTo(14, -8, 6, -7.6); g.lineTo(-8, -6.6); g.lineTo(-10, -3); g.fill() // verrière
  g.beginPath(); g.moveTo(-27, -2); g.lineTo(-34, -11.5); g.lineTo(-38.5, -11.5); g.lineTo(-37, -1); g.fill() // dérive
  g.beginPath(); g.moveTo(-28, 0.5); g.lineTo(-41, 2.2); g.lineTo(-40, 3.2); g.lineTo(-27, 2); g.fill() // stabilisateur
  g.beginPath(); g.ellipse(5, 2.8, 15, 2.2, 0, 0, TAU); g.fill() // aile
  g.fillStyle = 'rgba(200,220,240,0.18)'; g.fillRect(-7, -6.3, 20, 1) // reflet de la verrière
  g.fillStyle = 'rgba(160,180,200,0.22)'; g.fillRect(31.5, -10, 1.2, 20) // hélice floue
  g.restore()
}
function cloudBank(W, H, n, warm) {
  const [c, g] = mk(W, H)
  const blob = (x, y, r, col, a) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r)
    gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(0.55, `rgba(${col},${a * 0.6})`); gr.addColorStop(1, `rgba(${col},0)`)
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill()
  }
  for (let i = 0; i < n; i++) {
    const cx = rnd(W), cy = H * rnd(0.4, 0.88), cw = rnd(70, 200), ch = cw * rnd(0.3, 0.6)
    // ventre ombré (bleu-gris) puis sommets dorés éclairés par le soleil bas
    for (let j = 0; j < 30; j++) { const x = cx + rnd(-cw, cw), y = cy - rnd(ch * 0.4) * (1 - Math.abs(x - cx) / cw); blob(x, y, rnd(18, 40) * (cw / 130), warm ? '110,110,140' : '120,135,160', 0.16) }
    for (let j = 0; j < 34; j++) {
      const u = rnd(-1, 1), x = cx + u * cw * 0.85, y = cy - ch * (0.3 + rnd(0.7)) * (1 - Math.abs(u) * 0.8)
      blob(x, y, rnd(12, 30) * (cw / 130), warm ? '255,214,170' : '215,222,235', warm ? 0.17 : 0.12)
    }
  }
  return c
}
function midwaySetup(ctx, w, h) {
  const land = w > h
  const sea = h * (land ? 0.64 : 0.66)
  const [bg, g] = mk(w, h)
  // mer : dégradé, houle et reflets
  const sg = g.createLinearGradient(0, sea, 0, h)
  sg.addColorStop(0, '#3a5670'); sg.addColorStop(0.08, '#1d3850'); sg.addColorStop(1, '#06121e')
  g.fillStyle = sg; g.fillRect(0, sea, w, h - sea)
  for (let y = sea + 2; y < h; y += 2 + (y - sea) * 0.05) {
    const k = (y - sea) / (h - sea)
    for (let x = rnd(-40, 0); x < w; x += rnd(30, 90) * (0.4 + k)) {
      g.fillStyle = Math.random() < 0.5 ? `rgba(150,190,220,${0.05 + k * 0.05})` : `rgba(0,8,16,${0.2 + k * 0.2})`
      g.fillRect(x, y, rnd(14, 50) * (0.3 + k * 1.5), 1 + k * 2)
    }
  }
  // porte-avions japonais (pont d'envol débordant, îlot, cheminée recourbée)
  const L = land ? w * 0.32 : w * 0.56, cX = land ? w * 0.52 : w * 0.26, cY = sea + 2
  g.fillStyle = '#16202c'
  g.beginPath(); g.moveTo(cX, cY - L * 0.022); g.lineTo(cX + L, cY - L * 0.026); g.lineTo(cX + L * 0.96, cY + L * 0.012); g.lineTo(cX + L * 0.06, cY + L * 0.012); g.closePath(); g.fill()
  g.fillRect(cX - L * 0.03, cY - L * 0.05, L * 1.06, L * 0.012) // pont d'envol
  for (let i = 0; i < 12; i++) g.fillRect(cX + L * (0.04 + i * 0.08), cY - L * 0.04, L * 0.006, L * 0.02) // piliers
  g.fillRect(cX + L * 0.38, cY - L * 0.085, L * 0.05, L * 0.036) // îlot
  g.fillRect(cX + L * 0.395, cY - L * 0.11, L * 0.012, L * 0.026)
  g.beginPath(); g.moveTo(cX + L * 0.5, cY - L * 0.04); g.quadraticCurveTo(cX + L * 0.56, cY - L * 0.03, cX + L * 0.55, cY - L * 0.005); g.lineTo(cX + L * 0.52, cY - L * 0.005); g.quadraticCurveTo(cX + L * 0.53, cY - L * 0.025, cX + L * 0.49, cY - L * 0.03); g.fill() // cheminée
  // escorteur au loin
  g.fillStyle = '#1e2a38'
  const eX = land ? w * 0.9 : w * 0.85, eL = L * 0.35
  g.beginPath(); g.moveTo(eX, sea - eL * 0.03); g.lineTo(eX + eL, sea - eL * 0.04); g.lineTo(eX + eL * 0.9, sea + 1); g.lineTo(eX + eL * 0.05, sea + 1); g.fill()
  g.fillRect(eX + eL * 0.35, sea - eL * 0.12, eL * 0.12, eL * 0.08); g.fillRect(eX + eL * 0.55, sea - eL * 0.1, eL * 0.06, eL * 0.06)
  const cloudsA = cloudBank(w * 1.5, sea, land ? 9 : 7, true)
  const cloudsB = cloudBank(w * 1.5, sea * 0.7, land ? 6 : 5, false)
  const sun = glow('255,220,150'), hot = glow('255,250,225'), fire = glow('255,120,40'), flash = glow('255,210,140'), smoke = glow('22,20,20'), spray = glow('230,240,248'), tr = glow('255,200,90')
  const glit = Array.from({ length: 110 }, () => ({ y: sea + Math.pow(Math.random(), 1.6) * (h - sea), x: rnd(-1, 1), p: rnd(TAU) }))
  const sunX = land ? w * 0.8 : w * 0.72
  const plume = [], puffs = [], splashes = [], debris = []
  let tracers = [], t = 0, burn = 0.4, boom = 0
  const grain = grainLayer(0.06, true)
  const S = h * (land ? 0.0026 : 0.0019)
  const target = { x: cX + L * 0.62, y: cY - L * 0.045 }
  let pl = null, bomb = null, nextDive = 60, flights = []
  const newDive = () => { const sx = target.x + h * rnd(0.25, 0.45), sy = -h * 0.08; pl = { x: sx, y: sy, a: Math.atan2(target.y - sy, target.x - sx), ph: 0, v: h * 0.0075 } }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // soleil bas
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.5; dot(ctx, sun, sunX, sea - h * 0.04, h * 0.32)
      ctx.globalAlpha = 0.85; dot(ctx, hot, sunX, sea - h * 0.04, h * 0.06)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // nuages en parallaxe
      const oA = (t * 0.12) % (w * 1.5), oB = (t * 0.05) % (w * 1.5)
      ctx.globalAlpha = 0.7
      ctx.drawImage(cloudsB, -oB, 0, w * 1.5, sea * 0.7); ctx.drawImage(cloudsB, w * 1.5 - oB, 0, w * 1.5, sea * 0.7)
      ctx.globalAlpha = 1
      ctx.drawImage(cloudsA, -oA, 0, w * 1.5, sea); ctx.drawImage(cloudsA, w * 1.5 - oA, 0, w * 1.5, sea)
      ctx.drawImage(bg, 0, 0, w, h)
      // reflets du soleil sur la mer
      ctx.globalCompositeOperation = 'lighter'
      for (const s of glit) {
        const k = (s.y - sea) / (h - sea), a = 0.5 + 0.5 * Math.sin(t * 0.12 + s.p)
        ctx.globalAlpha = a * (0.7 - k * 0.5)
        ctx.fillStyle = 'rgb(255,215,150)'; ctx.fillRect(sunX + s.x * (20 + k * w * 0.12), s.y, 4 + k * 26, 1 + k * 1.5)
      }
      // houle du premier plan : longues crêtes qui roulent, écume
      ctx.globalCompositeOperation = 'source-over'
      for (let i = 0; i < 9; i++) {
        const k = (i + 1) / 9, y0 = sea + (h - sea) * (k * k * 0.95 + 0.04), amp = 2 + k * 10, wl = 0.004 + (1 - k) * 0.01
        ctx.strokeStyle = `rgba(0,6,14,${0.18 + k * 0.3})`; ctx.lineWidth = 1 + k * 6
        ctx.beginPath()
        for (let x = 0; x <= w + 20; x += 20) { const y = y0 + Math.sin(x * wl + t * 0.02 * (0.5 + k) + i) * amp; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y) }
        ctx.stroke()
        ctx.strokeStyle = `rgba(170,200,225,${0.04 + k * 0.08})`; ctx.lineWidth = 1 + k
        ctx.beginPath()
        for (let x = 0; x <= w + 20; x += 20) { const y = y0 - ctx.lineWidth * 2 - amp * 0.2 + Math.sin(x * wl + t * 0.02 * (0.5 + k) + i) * amp; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y) }
        ctx.stroke()
      }
      ctx.globalCompositeOperation = 'lighter'
      // incendie à bord
      for (let i = 0; i < 4; i++) { ctx.globalAlpha = burn * (0.4 + 0.25 * Math.sin(t * 0.3 + i * 1.7)); dot(ctx, fire, cX + L * (0.3 + i * 0.16), cY - L * 0.05, L * 0.06 * (1 + burn)) }
      ctx.globalAlpha = burn * 0.2; dot(ctx, fire, cX + L * 0.5, cY + 4, L * 0.25)
      ctx.globalCompositeOperation = 'source-over'
      if (t % 3 === 0) plume.push({ x: cX + L * rnd(0.3, 0.8), y: cY - L * 0.06, r: rnd(8, 14) * (L / 300), a: 0.5 * burn + 0.2 })
      for (const p of plume) { p.y -= 0.5; p.x -= 0.35 + (cY - p.y) * 0.004; p.r += 0.32; p.a *= 0.994; ctx.globalAlpha = p.a; dot(ctx, smoke, p.x, p.y, p.r) }
      while (plume.length && (plume[0].a < 0.03 || plume[0].y < -80 || plume.length > 110)) plume.shift()
      // flak : bouffées noires à cœur orange
      if (Math.random() < 0.06) puffs.push({ x: pl && Math.random() < 0.6 ? pl.x + rnd(-80, 80) : rnd(w * 0.35, w), y: pl && Math.random() < 0.6 ? pl.y + rnd(-60, 60) : rnd(h * 0.06, sea * 0.75), r: 2, a: 1 })
      for (const f of puffs) {
        f.r += 0.5; f.a -= 0.007
        if (f.a > 0.92) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (f.a - 0.92) * 12; dot(ctx, flash, f.x, f.y, 30); ctx.globalCompositeOperation = 'source-over' }
        ctx.globalAlpha = Math.max(0, f.a) * 0.75; dot(ctx, smoke, f.x, f.y, Math.min(f.r, 16) * 1.6); dot(ctx, smoke, f.x + 7, f.y - 3, Math.min(f.r, 16) * 1.1)
      }
      for (let i = puffs.length - 1; i >= 0; i--) if (puffs[i].a <= 0) puffs.splice(i, 1)
      // traçantes de la DCA du porte-avions
      if ((t % 90) < 30 && Math.random() < 0.4) tracers.push({ x: cX + L * rnd(0.2, 0.8), y: cY - L * 0.05, vx: rnd(1, 6), vy: rnd(-13, -9), l: 1 })
      ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgb(255,200,100)'
      for (const b of tracers) { b.x += b.vx; b.y += b.vy; b.l -= 0.025; ctx.globalAlpha = b.l; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 0.9, b.y - b.vy * 0.9); ctx.stroke(); dot(ctx, tr, b.x, b.y, 4) }
      tracers = tracers.filter((b) => b.l > 0)
      ctx.globalCompositeOperation = 'source-over'
      // escadrille lointaine qui traverse
      if (!flights.length && Math.random() < 0.004) flights = Array.from({ length: 5 }, (_, i) => ({ x: -40 - i * 26, y: h * 0.16 + (i % 2) * 8 + i * 3 }))
      for (const f of flights) { f.x += 1.1; drawSBD(ctx, f.x, f.y, 0, S * 0.25, 'rgba(20,30,45,0.8)') }
      if (flights.length && flights[flights.length - 1].x > w + 40) flights = []
      // le piqué : descente, largage, ressource
      if (!pl && --nextDive <= 0) newDive()
      if (pl) {
        if (pl.ph === 0) {
          pl.x += Math.cos(pl.a) * pl.v; pl.y += Math.sin(pl.a) * pl.v
          if (pl.y > sea - h * 0.3) { pl.ph = 1; bomb = { x: pl.x, y: pl.y, vx: Math.cos(pl.a) * pl.v * 0.9, vy: Math.sin(pl.a) * pl.v * 0.9 } }
        } else {
          pl.a += (Math.PI + 0.3 - pl.a) * 0.045
          pl.x += Math.cos(pl.a) * pl.v; pl.y += Math.sin(pl.a) * pl.v
          if (pl.x < -100 || pl.y < -100) { pl = null; nextDive = Math.round(rnd(200, 320)) }
        }
        if (pl) {
          ctx.strokeStyle = 'rgba(240,240,235,0.12)'; ctx.lineWidth = 1.5 // filets de condensation
          ctx.beginPath(); ctx.moveTo(pl.x, pl.y); ctx.lineTo(pl.x - Math.cos(pl.a) * h * 0.25, pl.y - Math.sin(pl.a) * h * 0.25); ctx.stroke()
          const fl = Math.cos(pl.a) < 0 ? -1 : 1
          drawSBD(ctx, pl.x, pl.y, pl.a, S, '#0b131d', fl)
        }
      }
      if (bomb) {
        bomb.vy += 0.15; bomb.x += bomb.vx; bomb.y += bomb.vy
        ctx.fillStyle = '#05080c'; ctx.beginPath(); ctx.ellipse(bomb.x, bomb.y, 4, 1.6, Math.atan2(bomb.vy, bomb.vx), 0, TAU); ctx.fill()
        if (bomb.y >= target.y) {
          const hit = Math.abs(bomb.x - target.x) < L * 0.5
          boom = 1; burn = Math.min(1, burn + 0.25)
          if (hit) for (let i = 0; i < 30; i++) debris.push({ x: bomb.x, y: target.y, vx: rnd(-3, 3), vy: rnd(-8, -2), a: 1 })
          splashes.push({ x: hit ? bomb.x : bomb.x, a: 1 })
          bomb = null
        }
      }
      if (boom > 0) {
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = boom; dot(ctx, flash, target.x, target.y, L * 0.35 * (1.3 - boom)); dot(ctx, fire, target.x, target.y - L * 0.03, L * 0.15)
        ctx.globalAlpha = boom * 0.06; ctx.fillStyle = 'rgb(255,190,120)'; ctx.fillRect(0, 0, w, h)
        ctx.globalCompositeOperation = 'source-over'
        boom -= 0.03
      }
      ctx.fillStyle = '#120a06'
      for (const d of debris) { d.vy += 0.2; d.x += d.vx; d.y += d.vy; d.a -= 0.015; ctx.globalAlpha = Math.max(0, d.a); ctx.fillRect(d.x, d.y, 2.5, 2.5) }
      for (let i = debris.length - 1; i >= 0; i--) if (debris[i].a <= 0) debris.splice(i, 1)
      for (const s of splashes) {
        s.a -= 0.012
        ctx.globalAlpha = s.a * 0.6
        for (let i = -2; i <= 2; i++) dot(ctx, spray, s.x + i * 6, sea - (1 - s.a) * h * 0.1 * (1 - Math.abs(i) * 0.3) * Math.sin(s.a * Math.PI), 10 + (1 - s.a) * 12)
      }
      for (let i = splashes.length - 1; i >= 0; i--) if (splashes[i].a <= 0) splashes.splice(i, 1)
      ctx.globalAlpha = 1
      burn = Math.max(0.35, burn - 0.0004)
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Overlord : nuit du 5 au 6 juin 1944 ═════════════
// C-47 aux bandes d'invasion sous les nuages éclairés par la flak, parachutistes, traçantes, projecteurs.
// Au sol, le village normand et son église surmontée de l'antenne radio : sous la crypte, la lueur verte du labo.
function c47Sprite(W) {
  const k = W / 120, H = 40 * k
  const [c, g] = mk(W, H)
  g.translate(0, H * 0.55); g.scale(k, k)
  g.fillStyle = '#05070b'
  g.beginPath() // fuselage
  g.moveTo(118, 0); g.quadraticCurveTo(117, -5, 108, -6); g.lineTo(30, -6.5); g.quadraticCurveTo(14, -6, 4, -3); g.lineTo(2, 0.5); g.quadraticCurveTo(14, 2.5, 30, 3); g.lineTo(108, 3.5); g.quadraticCurveTo(117, 3, 118, 0); g.fill()
  g.beginPath(); g.moveTo(16, -4); g.quadraticCurveTo(8, -17, 4, -19); g.lineTo(0, -19); g.lineTo(4, -2); g.fill() // dérive
  g.beginPath(); g.moveTo(14, 0); g.lineTo(-2, 1); g.lineTo(-2, 2.5); g.lineTo(16, 2); g.fill() // empennage
  g.beginPath(); g.ellipse(72, 2, 30, 2.4, 0, 0, TAU); g.fill() // aile
  g.beginPath(); g.ellipse(88, 0.5, 9, 3.2, 0, 0, TAU); g.fill() // moteur
  g.fillStyle = 'rgba(190,200,210,0.45)' // bandes d'invasion
  for (let i = 0; i < 5; i++) if (i % 2 === 0) g.fillRect(24 + i * 2.6, -6.3, 2.6, 9.4)
  g.fillStyle = 'rgba(255,215,150,0.75)' // hublots faiblement éclairés
  for (let i = 0; i < 6; i++) g.fillRect(40 + i * 8, -3.6, 2.2, 1.8)
  g.fillStyle = 'rgba(160,180,200,0.25)'; g.fillRect(99.5, -9, 0.8, 19) // hélice
  return { c, W, H }
}
function overlordSetup(ctx, w, h) {
  const land = w > h
  const gY = h * (land ? 0.8 : 0.82)
  const [bg, g] = mk(w, h)
  // nuages bas éclairés par dessous (incendies)
  const blob = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill() }
  for (let i = 0; i < 70; i++) { const x = rnd(w), y = h * rnd(0.05, 0.42); blob(x, y, rnd(50, 130), '40,48,66', 0.3) }
  for (let i = 0; i < 40; i++) { const x = rnd(w * 0.2, w), y = h * rnd(0.3, 0.46); blob(x, y, rnd(40, 100), '150,80,45', 0.1) }
  // village normand : maisons, toits éventrés, église et antenne
  const chX = w * (land ? 0.76 : 0.7), chH = h * 0.32
  g.fillStyle = '#020306'
  for (let x = -10; x < w;) {
    const bw = rnd(30, 70), bh = h * rnd(0.04, 0.08)
    if (Math.abs(x + bw / 2 - chX) > w * 0.06) {
      g.fillRect(x, gY - bh, bw, bh + 2)
      g.beginPath(); g.moveTo(x - 3, gY - bh); g.lineTo(x + bw * rnd(0.3, 0.7), gY - bh - bw * rnd(0.3, 0.5)); g.lineTo(x + bw + 3, gY - bh); g.fill()
      if (Math.random() < 0.3) { g.fillStyle = 'rgba(255,150,70,0.4)'; g.fillRect(x + bw * 0.3, gY - bh * 0.6, 4, 5); g.fillStyle = '#020306' }
      g.fillRect(x + bw * 0.7, gY - bh - bw * 0.35, 5, bw * 0.2) // cheminée
    }
    x += bw + rnd(4, 30)
  }
  // haies du bocage
  for (let x = 0; x < w; x += rnd(14, 30)) { g.beginPath(); g.ellipse(x, gY + 2, rnd(12, 30), h * rnd(0.015, 0.04), 0, Math.PI, 0); g.fill() }
  // église
  g.fillRect(chX - w * 0.05, gY - h * 0.1, w * 0.1, h * 0.1 + 2)
  g.beginPath(); g.moveTo(chX - w * 0.055, gY - h * 0.1); g.lineTo(chX - w * 0.01, gY - h * 0.15); g.lineTo(chX + w * 0.055, gY - h * 0.1); g.fill()
  const tW = Math.max(16, w * 0.022)
  g.fillRect(chX - tW / 2, gY - chH * 0.62, tW, chH * 0.62)
  g.beginPath(); g.moveTo(chX - tW * 0.6, gY - chH * 0.62); g.lineTo(chX, gY - chH); g.lineTo(chX + tW * 0.6, gY - chH * 0.62); g.fill()
  g.strokeStyle = '#020306'; g.lineWidth = 2 // antenne radio en treillis au-dessus du clocher
  const aTop = gY - chH - h * 0.14
  g.beginPath(); g.moveTo(chX, gY - chH + 4); g.lineTo(chX, aTop); g.stroke()
  g.lineWidth = 1
  g.beginPath()
  for (let y = gY - chH; y > aTop; y -= 8) { g.moveTo(chX - 3, y); g.lineTo(chX + 3, y - 8); g.moveTo(chX + 3, y); g.lineTo(chX - 3, y - 8) }
  g.moveTo(chX, aTop + 10); g.lineTo(chX - 60, gY - chH * 0.6); g.moveTo(chX, aTop + 10); g.lineTo(chX + 60, gY - chH * 0.6) // haubans
  g.stroke()
  g.fillStyle = 'rgba(180,255,90,0.5)' // vitraux verdâtres
  g.fillRect(chX - tW * 0.15, gY - chH * 0.45, tW * 0.3, chH * 0.08)
  for (let i = 0; i < 3; i++) g.fillRect(chX - w * 0.035 + i * w * 0.03, gY - h * 0.07, 4, h * 0.03)
  // champ du premier plan
  const fg = g.createLinearGradient(0, gY, 0, h)
  fg.addColorStop(0, '#04060a'); fg.addColorStop(1, '#010203')
  g.fillStyle = fg; g.fillRect(0, gY, w, h - gY)
  g.fillStyle = '#010203' // arbre isolé à gauche, au premier plan
  const tx = w * (land ? 0.1 : 0.08)
  for (let i = 0; i < 26; i++) { const a = rnd(TAU), d = rnd(0.3, 1); g.beginPath(); g.arc(tx + Math.cos(a) * h * 0.07 * d, gY - h * 0.14 + Math.sin(a) * h * 0.06 * d, h * rnd(0.025, 0.05), 0, TAU); g.fill() }
  g.fillRect(tx - 4, gY - h * 0.1, 8, h * 0.12)
  const plane = c47Sprite(Math.round(Math.min(w, h) * (land ? 0.2 : 0.26)))
  const redL = glow('255,40,40'), fl = glow('255,170,90'), fire = glow('255,110,40'), lime = glow('170,255,80'), smoke = glow('20,18,18'), canopyG = glow('255,200,140'), white = glow('230,235,255')
  const grain = grainLayer(0.07)
  let planes = [], troopers = [], tracers = [], flak = [], hit = null, t = 0, wobble = 0
  const spawn = (x) => { const s = rnd(0.55, 1.05); planes.push({ x, y: h * rnd(0.12, 0.38) * (0.6 + s * 0.4), v: rnd(1.1, 1.7) * s, s }) }
  spawn(w * 0.4); spawn(w * 0.7)
  const mist = Array.from({ length: 30 }, () => ({ x: chX + rnd(-w * 0.08, w * 0.08), y: gY - rnd(h * 0.05), r: rnd(20, 50), v: rnd(0.1, 0.3), p: rnd(TAU) }))
  const embers = Array.from({ length: 50 }, () => ({ x: rnd(w), y: rnd(h * 0.4, h), v: rnd(0.4, 1.2), p: rnd(TAU) }))
  const beams = [{ x: w * 0.3, a: -0.4, v: 0.004, p: 0 }, { x: w * 0.6, a: 0.3, v: 0.003, p: 2 }]
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(bg, 0, 0, w, h)
      // projecteurs de DCA
      ctx.globalCompositeOperation = 'lighter'
      for (const b of beams) {
        const a = Math.sin(t * b.v + b.p) * 0.5 + b.a
        ctx.save(); ctx.translate(b.x, gY); ctx.rotate(a)
        const gr = ctx.createLinearGradient(0, 0, 0, -h)
        gr.addColorStop(0, 'rgba(200,215,255,0.16)'); gr.addColorStop(1, 'rgba(200,215,255,0)')
        ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.lineTo(h * 0.07, -h * 1.1); ctx.lineTo(-h * 0.07, -h * 1.1); ctx.fill()
        ctx.restore()
      }
      // lueurs d'incendie et labo vert sous l'église
      for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.25 + 0.12 * Math.sin(t * 0.15 + i * 2); dot(ctx, fire, w * (0.15 + i * 0.22), gY, h * 0.16) }
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.05)
      ctx.globalAlpha = 0.25 + pulse * 0.2; dot(ctx, lime, chX, gY - h * 0.02, h * 0.18)
      ctx.globalAlpha = 0.5 + pulse * 0.4; dot(ctx, lime, chX, gY - chH * 0.41, h * 0.025)
      for (const m of mist) { m.y -= m.v; m.x += Math.sin(t * 0.02 + m.p) * 0.3; if (m.y < gY - h * 0.15) { m.y = gY; m.x = chX + rnd(-w * 0.08, w * 0.08) } ctx.globalAlpha = 0.07 * (1 - (gY - m.y) / (h * 0.15)); dot(ctx, lime, m.x, m.y, m.r) }
      if ((t % 240) < 3) { ctx.globalAlpha = 0.9; dot(ctx, white, chX, gY - chH - h * 0.14, 6) } // feu de l'antenne
      ctx.globalAlpha = (t >> 5) % 2 ? 0.8 : 0.2; dot(ctx, redL, chX, gY - chH - h * 0.14, 5)
      // flak : éclairs qui illuminent les nuages
      if (Math.random() < 0.04) flak.push({ x: rnd(w * 0.25, w), y: rnd(h * 0.06, h * 0.45), a: 1 })
      for (const f of flak) { ctx.globalAlpha = f.a * 0.8; dot(ctx, fl, f.x, f.y, 110 * (1.3 - f.a)); ctx.globalAlpha = f.a; dot(ctx, white, f.x, f.y, 8 * f.a); f.a -= 0.06 }
      flak = flak.filter((f) => f.a > 0)
      // traçantes
      if (Math.random() < 0.3) tracers.push({ x: rnd(w * 0.1, w), y: gY, vx: rnd(-2.5, 2.5), vy: rnd(-16, -11), c: pick(['255,90,60', '255,200,90', '140,255,120']), life: 1 })
      ctx.lineWidth = 2
      for (const b of tracers) { b.x += b.vx; b.y += b.vy; b.vy += 0.07; b.life -= 0.012; ctx.globalAlpha = b.life; ctx.strokeStyle = `rgb(${b.c})`; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 2, b.y - b.vy * 2); ctx.stroke() }
      tracers = tracers.filter((b) => b.life > 0)
      ctx.globalCompositeOperation = 'source-over'
      // C-47 et largage
      if (planes.length < 4 && Math.random() < 0.006) spawn(-plane.W)
      for (const p of planes) {
        p.x += p.v
        const bob = Math.sin(t * 0.05 + p.x * 0.01) * 1.5
        ctx.globalAlpha = 0.6 + p.s * 0.4
        ctx.drawImage(plane.c, p.x, p.y + bob, plane.W * p.s, plane.H * p.s)
        if (p.x > w * 0.05 && p.x < w * 0.95 && Math.random() < 0.05 && troopers.length < 40) troopers.push({ x: p.x + plane.W * p.s * 0.3, y: p.y + plane.H * p.s * 0.6, vy: 1.5, vx: p.v * 0.6, open: 0, s: p.s * rnd(0.9, 1.1), sw: rnd(TAU) })
        if (!hit && !p.hit && Math.random() < 0.0006 && p.x > w * 0.3 && p.x < w * 0.7) { p.hit = true; hit = p }
      }
      ctx.globalAlpha = 1
      // un avion touché : flammes, fumée, il plonge
      if (hit) {
        hit.v *= 1.002; hit.y += 0.8; wobble += 0.04
        const ex = hit.x + plane.W * hit.s * 0.75, ey = hit.y + plane.H * hit.s * 0.55
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t); dot(ctx, fire, ex, ey, 16 * hit.s); ctx.globalCompositeOperation = 'source-over'
        if (t % 2 === 0) flak.push({ x: ex, y: ey, a: 0.25 })
        if (hit.x > w + 50 || hit.y > gY) { if (hit.y > gY) flak.push({ x: hit.x, y: gY, a: 1 }); hit = null }
      }
      planes = planes.filter((p) => p.x < w + 40 && p.y < gY)
      for (const o of troopers) {
        if (o.open < 1 && o.vy > 2.5) o.open = Math.min(1, o.open + 0.04)
        o.vy = o.open > 0.6 ? 1 : o.vy + 0.12; o.vx *= 0.98
        o.x += o.vx + Math.sin(t * 0.04 + o.sw) * 0.35; o.y += o.vy
        const s = o.s * (land ? 1 : 0.85), a = Math.sin(t * 0.04 + o.sw) * 0.15
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(a)
        if (o.open > 0) {
          const cw = 15 * s * o.open, ch = 9 * s * o.open
          ctx.fillStyle = 'rgba(70,74,70,0.95)'
          ctx.beginPath(); ctx.ellipse(0, -18 * s, cw, ch, 0, Math.PI, 0); ctx.quadraticCurveTo(cw * 0.5, -16 * s, 0, -17.5 * s); ctx.quadraticCurveTo(-cw * 0.5, -16 * s, -cw, -18 * s); ctx.fill()
          ctx.strokeStyle = 'rgba(255,170,100,0.35)'; ctx.lineWidth = 0.8 // reflet orangé par dessous
          ctx.beginPath(); ctx.moveTo(-cw, -18 * s); ctx.quadraticCurveTo(0, -15.5 * s, cw, -18 * s); ctx.stroke()
          ctx.strokeStyle = 'rgba(10,10,12,0.7)'; ctx.lineWidth = 0.6
          ctx.beginPath(); ctx.moveTo(-cw, -18 * s); ctx.lineTo(0, -1 * s); ctx.lineTo(cw, -18 * s); ctx.moveTo(-cw * 0.4, -17 * s); ctx.lineTo(0, -1 * s); ctx.lineTo(cw * 0.4, -17 * s); ctx.stroke()
        }
        ctx.fillStyle = '#06080a'
        ctx.fillRect(-1.7 * s, 0, 3.4 * s, 6 * s); ctx.fillRect(-1.6 * s, 6 * s, 1.2 * s, 3 * s); ctx.fillRect(0.4 * s, 6 * s, 1.2 * s, 3 * s)
        ctx.beginPath(); ctx.arc(0, -1.2 * s, 1.9 * s, 0, TAU); ctx.fill()
        ctx.restore()
      }
      troopers = troopers.filter((o) => o.y < gY + 10)
      // braises
      ctx.globalCompositeOperation = 'lighter'
      for (const e of embers) { e.y -= e.v; e.x += Math.sin(t * 0.03 + e.p) * 0.5 + 0.2; if (e.y < h * 0.3) { e.y = gY; e.x = rnd(w) } ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.2 + e.p); dot(ctx, canopyG, e.x, e.y, 3) }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Macbeth : la bataille finale dans la brume rouge ═════════════
// Soleil de sang derrière la fumée de la forêt de Birnam en feu, crêtes des Highlands en strates de brume,
// armée hérissée de lances, corbeaux. Au premier plan, Macbeth sur son rocher, épée plantée, cape au vent ;
// les trois sorcières apparaissent et disparaissent dans la brume.
function macbethSetup(ctx, w, h) {
  const land = w > h
  const [bg, g] = mk(w, h)
  const sunX = w * (land ? 0.62 : 0.58), sunY = h * 0.5, sunR = Math.min(w, h) * 0.2
  // crêtes en strates
  const ridge = (base, amp, col, rough) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, h)
    const ph = rnd(TAU)
    for (let x = 0; x <= w + 10; x += 8) g.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * 0.004 + ph)) - amp * 0.3 * Math.sin(x * 0.013 + ph * 2) - rnd(rough))
    g.lineTo(w, h); g.fill()
  }
  const haze = (y0, y1, a) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(230,90,40,0)'); gr.addColorStop(1, `rgba(230,90,40,${a})`); g.fillStyle = gr; g.fillRect(0, y0, w, h - y0) }
  ridge(h * 0.6, h * 0.12, 'rgba(120,32,14,0.55)', 2); haze(h * 0.45, h * 0.62, 0.18)
  ridge(h * 0.68, h * 0.1, 'rgba(80,18,8,0.75)', 3); haze(h * 0.58, h * 0.7, 0.14)
  // forêt de Birnam : pins sur la crête moyenne
  const forestY = h * 0.7
  g.fillStyle = '#2a0904'
  const fEnd = w * (land ? 0.55 : 0.6)
  for (let x = -10; x < fEnd; x += rnd(5, 11)) {
    const th = h * rnd(0.03, 0.07) * clamp((fEnd - x) / (w * 0.12), 0.25, 1), y = forestY - Math.sin(x * 0.01) * h * 0.012
    g.beginPath(); g.moveTo(x, y - th); g.lineTo(x - th * 0.22, y); g.lineTo(x + th * 0.22, y); g.fill()
  }
  ridge(h * 0.76, h * 0.06, '#2a0904', 3)
  // armée : lances et bannières sur la crête proche
  const armyY = h * 0.77
  g.strokeStyle = '#1c0503'; g.lineWidth = 1.2
  for (let x = w * 0.05; x < w * 0.95; x += rnd(5, 10)) {
    const y = armyY - Math.sin(x * 0.006) * h * 0.012, hh = h * rnd(0.035, 0.06)
    g.fillStyle = '#1c0503'; g.fillRect(x - 2, y - h * 0.022, 4, h * 0.03); g.beginPath(); g.arc(x, y - h * 0.026, 2.2, 0, TAU); g.fill()
    g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 2 + rnd(-4, 5), y - hh); g.stroke()
    if (Math.random() < 0.04) { g.fillRect(x + 3, y - hh, 10, 7) } // bannière
  }
  haze(h * 0.68, h * 0.84, 0.18)
  // lande du premier plan et rocher de Macbeth
  ridge(h * 0.9, h * 0.04, '#120302', 4)
  const mX = w * (land ? 0.84 : 0.76), mY = h * (land ? 0.86 : 0.88), mS = h * (land ? 0.3 : 0.22)
  g.fillStyle = '#0a0201'
  g.beginPath(); g.moveTo(mX - mS * 0.6, h); g.lineTo(mX - mS * 0.45, mY + 2); g.lineTo(mX - mS * 0.1, mY - mS * 0.03); g.lineTo(mX + mS * 0.3, mY - 2); g.lineTo(mX + mS * 0.55, mY + mS * 0.05); g.lineTo(mX + mS * 0.9, h); g.fill()
  g.strokeStyle = 'rgba(255,120,60,0.25)'; g.lineWidth = 1.5 // liseré du rocher
  g.beginPath(); g.moveTo(mX - mS * 0.45, mY + 2); g.lineTo(mX - mS * 0.1, mY - mS * 0.03); g.lineTo(mX + mS * 0.3, mY - 2); g.stroke()
  // chardons et herbes
  g.strokeStyle = '#0a0201'; g.lineWidth = 1.4
  for (let i = 0; i < 80; i++) { const x = rnd(w), y = h * rnd(0.9, 1.02); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(-6, 6), y - 12, x + rnd(-10, 10), y - rnd(14, 34)); g.stroke() }
  const ember = glow('255,120,40'), fog = glow('210,70,30'), sunG = glow('255,140,60'), hot = glow('255,220,170'), smokeR = glow('120,24,10'), steel = glow('255,230,200')
  const embers = Array.from({ length: land ? 140 : 100 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.5, 1.6), p: rnd(TAU), r: rnd(0.8, 2.4) }))
  const mist = Array.from({ length: 9 }, () => ({ x: rnd(w), y: rnd(h * 0.55, h), r: rnd(h * 0.14, h * 0.26), v: rnd(0.15, 0.45) }))
  const smoke = []
  let birds = Array.from({ length: 7 }, () => ({ x: rnd(w), y: rnd(h * 0.1, h * 0.4), v: rnd(0.9, 1.6), s: rnd(0.6, 1.1), ph: rnd(TAU) }))
  const grain = grainLayer(0.08, true)
  let t = 0, glint = 0, witches = 0, wT = 300
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // soleil de sang
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.45; dot(ctx, sunG, sunX, sunY, sunR * 3)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 0.85; ctx.fillStyle = '#ff7a3a'; ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, TAU); ctx.fill()
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; dot(ctx, hot, sunX, sunY, sunR * 1.1)
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#6a1606' // longues traînées de fumée qui barrent le soleil
      for (let i = 0; i < 4; i++) {
        const yy = sunY - sunR * 0.6 + i * sunR * 0.42, xx = ((t * (0.12 + i * 0.05) + i * 170) % (w * 1.4)) - w * 0.2
        ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.ellipse(xx, yy, sunR * (1.2 + i * 0.2), sunR * 0.035 * (1 + (i % 2)), 0, 0, TAU); ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.drawImage(bg, 0, 0, w, h)
      // la forêt brûle : lueurs et fumée rouge qui traverse tout
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 0.17 + i * 1.3); dot(ctx, ember, w * (0.04 + i * 0.09) * (land ? 1 : 1.1), forestY - h * 0.01, h * 0.06) }
      ctx.globalCompositeOperation = 'source-over'
      if (t % 5 === 0) smoke.push({ x: rnd(0, w * 0.5), y: forestY - h * 0.03, r: rnd(h * 0.04, h * 0.08), a: 0.35 })
      for (const s of smoke) { s.y -= 0.35; s.x += 0.6; s.r += 0.25; s.a *= 0.996; ctx.globalAlpha = s.a; dot(ctx, smokeR, s.x, s.y, s.r) }
      while (smoke.length && (smoke[0].a < 0.03 || smoke.length > 60)) smoke.shift()
      // corbeaux
      ctx.globalAlpha = 1; ctx.fillStyle = '#140302'
      for (const b of birds) {
        b.x += b.v; if (b.x > w + 40) { b.x = -40; b.y = rnd(h * 0.08, h * 0.42) }
        const f = Math.sin(t * 0.22 + b.ph) * 10 * b.s, s = 14 * b.s, y = b.y + Math.sin(t * 0.03 + b.ph) * 6
        ctx.beginPath(); ctx.moveTo(b.x - s, y - f); ctx.quadraticCurveTo(b.x - s * 0.4, y - f * 0.3 - 2, b.x, y); ctx.quadraticCurveTo(b.x + s * 0.4, y - f * 0.3 - 2, b.x + s, y - f)
        ctx.quadraticCurveTo(b.x + s * 0.4, y - f * 0.2 + 2, b.x, y + 3); ctx.quadraticCurveTo(b.x - s * 0.4, y - f * 0.2 + 2, b.x - s, y - f); ctx.fill()
        ctx.beginPath(); ctx.ellipse(b.x + s * 0.15, y + 1, s * 0.3, s * 0.1, 0, 0, TAU); ctx.fill()
      }
      // les trois sorcières, apparition dans la brume (bas gauche)
      if (--wT <= 0) { witches = witches > 0 ? 0 : 1; wT = witches ? 260 : 520 }
      const wa = clamp((witches ? (260 - wT) / 80 : 0) + 0) * clamp(witches ? wT / 60 : 0)
      if (wa > 0) {
        ctx.globalAlpha = wa * 0.75; ctx.fillStyle = '#100201'
        const by = h * 0.97, ws = h * 0.16
        for (let i = 0; i < 3; i++) {
          const x = w * (land ? 0.3 : 0.18) + i * ws * 0.42, sway = Math.sin(t * 0.03 + i) * ws * 0.02, hs = ws * (i === 1 ? 1 : 0.92)
          ctx.beginPath(); ctx.moveTo(x - hs * 0.16, by); ctx.quadraticCurveTo(x - hs * 0.12, by - hs * 0.6, x - hs * 0.06 + sway, by - hs * 0.86)
          ctx.quadraticCurveTo(x + sway, by - hs * 1.02, x + hs * 0.06 + sway, by - hs * 0.86); ctx.quadraticCurveTo(x + hs * 0.12, by - hs * 0.6, x + hs * 0.18, by); ctx.fill()
        }
        ctx.globalAlpha = 1
      }
      // brume rouge
      ctx.globalCompositeOperation = 'lighter'
      for (const m of mist) { m.x += m.v; if (m.x - m.r > w) m.x = -m.r; ctx.globalAlpha = 0.1; dot(ctx, fog, m.x, m.y, m.r) }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // Macbeth : épée plantée, mains sur le pommeau, cape qui claque au vent
      {
        const s = mS, x = mX, y = mY - s * 0.02
        ctx.fillStyle = '#070100'
        const wind = Math.sin(t * 0.08) * 0.5 + Math.sin(t * 0.21) * 0.25
        ctx.beginPath() // cape
        ctx.moveTo(x - s * 0.07, y - s * 0.8)
        ctx.quadraticCurveTo(x - s * 0.22, y - s * 0.5 + wind * s * 0.02, x - s * 0.36 - wind * s * 0.05, y - s * 0.12)
        ctx.lineTo(x - s * (0.3 + wind * 0.04), y - s * 0.06); ctx.lineTo(x - s * (0.4 + wind * 0.06), y - s * 0.02)
        ctx.quadraticCurveTo(x - s * 0.15, y - s * 0.1, x + s * 0.02, y - s * 0.2); ctx.lineTo(x + s * 0.06, y - s * 0.78); ctx.fill()
        ctx.beginPath() // corps et jambes
        ctx.moveTo(x - s * 0.08, y - s * 0.8); ctx.lineTo(x + s * 0.08, y - s * 0.8); ctx.lineTo(x + s * 0.1, y - s * 0.45)
        ctx.lineTo(x + s * 0.09, y); ctx.lineTo(x + s * 0.03, y); ctx.lineTo(x, y - s * 0.4); ctx.lineTo(x - s * 0.04, y); ctx.lineTo(x - s * 0.1, y); ctx.lineTo(x - s * 0.1, y - s * 0.45); ctx.fill()
        ctx.beginPath(); ctx.ellipse(x - s * 0.02, y - s * 0.79, s * 0.13, s * 0.04, -0.15, 0, TAU); ctx.fill() // épaules (fourrure)
        ctx.beginPath(); ctx.arc(x, y - s * 0.87, s * 0.045, 0, TAU); ctx.fill()
        ctx.beginPath() // cheveux longs au vent
        ctx.moveTo(x - s * 0.02, y - s * 0.91); ctx.quadraticCurveTo(x - s * 0.1 - wind * s * 0.02, y - s * 0.88, x - s * 0.12 - wind * s * 0.03, y - s * 0.8); ctx.lineTo(x - s * 0.04, y - s * 0.83); ctx.fill()
        ctx.lineWidth = s * 0.03; ctx.strokeStyle = '#070100'; ctx.lineCap = 'round' // bras vers le pommeau
        ctx.beginPath(); ctx.moveTo(x - s * 0.07, y - s * 0.75); ctx.lineTo(x + s * 0.12, y - s * 0.52); ctx.moveTo(x + s * 0.07, y - s * 0.75); ctx.lineTo(x + s * 0.15, y - s * 0.53); ctx.stroke()
        // claymore
        const sx = x + s * 0.15
        ctx.lineWidth = s * 0.018; ctx.beginPath(); ctx.moveTo(sx, y - s * 0.6); ctx.lineTo(sx, y + s * 0.03); ctx.stroke()
        ctx.lineWidth = s * 0.014; ctx.beginPath(); ctx.moveTo(sx - s * 0.07, y - s * 0.47); ctx.lineTo(sx + s * 0.07, y - s * 0.47); ctx.stroke()
        ctx.strokeStyle = 'rgba(255,150,90,0.35)'; ctx.lineWidth = 1 // fil de la lame
        ctx.beginPath(); ctx.moveTo(sx + s * 0.006, y - s * 0.45); ctx.lineTo(sx + s * 0.006, y); ctx.stroke()
        ctx.strokeStyle = 'rgba(255,120,60,0.3)'; ctx.lineWidth = 1.5 // contre-jour sur la silhouette
        ctx.beginPath(); ctx.moveTo(x - s * 0.06, y - s * 0.82); ctx.lineTo(x + s * 0.08, y - s * 0.8); ctx.stroke()
        if (--glint < -260) glint = 40
        if (glint > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin((glint / 40) * Math.PI) * 0.9; dot(ctx, steel, sx, y - s * 0.45 + (1 - glint / 40) * s * 0.4, s * 0.06); ctx.globalCompositeOperation = 'source-over' }
      }
      // braises qui montent
      ctx.globalCompositeOperation = 'lighter'
      for (const e of embers) {
        e.y -= e.v; e.x += Math.sin(t * 0.05 + e.p) * 0.7 + 0.5
        if (e.y < -10) { e.y = h + 10; e.x = rnd(w) }
        ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.08 + e.p)); dot(ctx, ember, e.x, e.y, e.r * 3)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Fast & Furious 7 : Abu Dhabi by night ═════════════
// Crépuscule violet-orangé, les trois tours aux toits incurvés ; de temps en temps une supercar rouge
// traverse la vitre d'une tour pour s'écraser dans la suivante (éclats de verre). Autoroute aux traînées
// de phares, et un avion-cargo qui largue des voitures sous parachutes.
function bez(p0, p1, p2, p3, u) {
  const v = 1 - u
  return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]
}
function supercar(g, x, y, a, s, col) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s)
  g.fillStyle = col
  g.beginPath(); g.moveTo(-20, 2); g.lineTo(-20, -2); g.quadraticCurveTo(-14, -4, -6, -8); g.quadraticCurveTo(2, -9, 8, -5); g.lineTo(19, -3); g.quadraticCurveTo(21, -1, 20, 2); g.closePath(); g.fill()
  g.fillStyle = 'rgba(20,10,30,0.9)'; g.beginPath(); g.moveTo(-8, -7); g.quadraticCurveTo(1, -8.5, 6, -5); g.lineTo(-11, -5); g.fill()
  g.fillStyle = '#050307'; g.beginPath(); g.arc(-12, 2, 3.4, 0, TAU); g.arc(12, 2, 3.4, 0, TAU); g.fill()
  g.restore()
}
function fastSetup(ctx, w, h) {
  const land = w > h
  const hz = h * (land ? 0.72 : 0.74)
  const [bg, g] = mk(w, h)
  // désert et ville lointaine
  g.fillStyle = '#1a0f1e'
  g.beginPath(); g.moveTo(0, hz); for (let x = 0; x <= w; x += 10) g.lineTo(x, hz - Math.sin(x * 0.006) * h * 0.012 - h * 0.006); g.lineTo(w, h); g.lineTo(0, h); g.fill()
  for (let x = w * 0.25; x < w;) {
    const bw = rnd(8, 26), bh = h * rnd(0.02, 0.09)
    g.fillStyle = '#140b18'; g.fillRect(x, hz - bh, bw, bh)
    for (let y = hz - bh + 3; y < hz - 2; y += 4) if (Math.random() < 0.4) { g.fillStyle = `rgba(255,${rnd(150, 210) | 0},120,${rnd(0.3, 0.7)})`; g.fillRect(x + rnd(bw - 2), y, 1.5, 1.5) }
    x += bw + rnd(2, 10)
  }
  // les trois tours
  const towers = (land ? [[0.6, 0.065, 0.6], [0.73, 0.07, 0.7], [0.86, 0.065, 0.63]] : [[0.42, 0.13, 0.56], [0.62, 0.14, 0.64], [0.83, 0.13, 0.58]]).map(([x, tw, th]) => ({ x: w * x, tw: w * tw, top: hz - h * th }))
  for (const tr of towers) {
    const { x, tw, top } = tr, curve = tw * 0.9
    g.save()
    g.beginPath(); g.moveTo(x, hz); g.lineTo(x, top + curve); g.quadraticCurveTo(x + tw * 0.15, top, x + tw, top - tw * 0.1); g.lineTo(x + tw, hz); g.closePath()
    const gl = g.createLinearGradient(x, 0, x + tw, 0)
    gl.addColorStop(0, '#1c1430'); gl.addColorStop(0.55, '#2a1c3c'); gl.addColorStop(1, '#3a2030')
    g.fillStyle = gl; g.fill(); g.clip()
    for (let y = top - tw * 0.1; y < hz; y += 5) { // étages éclairés
      g.fillStyle = Math.random() < 0.35 ? `rgba(255,${rnd(160, 210) | 0},120,${rnd(0.15, 0.5)})` : 'rgba(10,6,20,0.5)'
      g.fillRect(x, y, tw, 1.6)
    }
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 1; k < 6; k++) g.fillRect(x + (k / 6) * tw, top, 1, hz - top)
    const rf = g.createLinearGradient(x, 0, x + tw, 0) // reflet du couchant sur l'arête
    rf.addColorStop(0, 'rgba(255,120,60,0)'); rf.addColorStop(0.85, 'rgba(255,120,60,0)'); rf.addColorStop(1, 'rgba(255,140,70,0.35)')
    g.fillStyle = rf; g.fillRect(x, top - tw, tw, hz - top + tw)
    g.restore()
    g.fillStyle = '#ff4030'; g.fillRect(x + tw - 2, top - tw * 0.1 - 2, 2, 2)
  }
  // autoroute surélevée au premier plan
  const R0 = [-w * 0.1, h * 0.94], R1 = [w * 0.3, h * 0.8], R2 = [w * 0.7, h * 0.92], R3 = [w * 1.1, h * 0.82]
  g.strokeStyle = '#07050a'; g.lineWidth = h * 0.05
  g.beginPath(); g.moveTo(...R0); g.bezierCurveTo(...R1, ...R2, ...R3); g.stroke()
  g.fillStyle = '#07050a'
  for (let u = 0.05; u < 1; u += 0.12) { const [x, y] = bez(R0, R1, R2, R3, u); g.fillRect(x - 6, y, 12, h - y) }
  g.strokeStyle = 'rgba(255,140,80,0.25)'; g.lineWidth = 1.5
  g.beginPath(); g.moveTo(R0[0], R0[1] - h * 0.025); g.bezierCurveTo(R1[0], R1[1] - h * 0.025, R2[0], R2[1] - h * 0.025, R3[0], R3[1] - h * 0.025); g.stroke()
  const lampPts = Array.from({ length: 9 }, (_, i) => bez(R0, R1, R2, R3, 0.06 + i * 0.11))
  for (const [x, y] of lampPts) { g.fillStyle = '#07050a'; g.fillRect(x - 1, y - h * 0.08, 2, h * 0.08); g.fillRect(x - 8, y - h * 0.08, 9, 2) }
  const head = glow('255,245,220'), tail = glow('255,40,30'), lamp = glow('255,170,80'), glass = glow('190,230,255'), sun = glow('255,110,60'), nitro = glow('90,170,255')
  const cars = Array.from({ length: land ? 70 : 50 }, (_, i) => ({ u: Math.random(), lane: i % 2, v: rnd(0.0015, 0.003) }))
  const shards = []
  let t = 0, jump = null, nextJump = 120, plane = null, nextPlane = 300, chutes = []
  const grain = grainLayer(0.06)
  const A = towers[0], B = towers[1]
  const hero = { u: -0.2 }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.45; dot(ctx, sun, w * 0.5, hz, h * 0.45)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.drawImage(bg, 0, 0, w, h)
      // avion-cargo et voitures parachutées
      if (!plane && --nextPlane <= 0) plane = { x: w * 1.1, y: h * rnd(0.12, 0.2) }
      if (plane) {
        plane.x -= 1.6
        const s = Math.min(w, h) * 0.0016
        ctx.save(); ctx.translate(plane.x, plane.y); ctx.scale(s, s); ctx.fillStyle = '#0c0812'
        ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(-58, -8, -40, -9); ctx.lineTo(40, -9); ctx.lineTo(62, -24); ctx.lineTo(70, -24); ctx.lineTo(64, -4); ctx.lineTo(40, 6); ctx.lineTo(-40, 7); ctx.quadraticCurveTo(-58, 6, -60, 0); ctx.fill()
        ctx.beginPath(); ctx.ellipse(-4, -9, 40, 3, 0, 0, TAU); ctx.fill()
        ctx.restore()
        if (plane.x < w * 0.85 && plane.x > w * 0.45 && t % 40 === 0) chutes.push({ x: plane.x + 60 * s, y: plane.y, vy: 2.5, open: 0, p: rnd(TAU) })
        if (plane.x < -w * 0.2) { plane = null; nextPlane = Math.round(rnd(500, 800)) }
      }
      for (const c of chutes) {
        c.y += c.vy; if (c.vy > 0.7) c.vy *= 0.97; c.open = Math.min(1, c.open + 0.03)
        const s = Math.min(w, h) * 0.0016, sw = Math.sin(t * 0.04 + c.p) * 0.08
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(sw)
        supercar(ctx, 0, 0, 0, s * 1.1, '#120a14')
        if (c.open > 0) {
          ctx.strokeStyle = 'rgba(30,20,30,0.8)'; ctx.lineWidth = 0.6; ctx.fillStyle = 'rgba(70,50,60,0.95)'
          for (const dx of [-14, 0, 14]) { const cx = dx * s * 2.2, cy = -38 * s * c.open; ctx.beginPath(); ctx.ellipse(cx, cy, 11 * s * c.open, 7 * s * c.open, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(cx - 11 * s * c.open, cy); ctx.lineTo(0, -6 * s); ctx.lineTo(cx + 11 * s * c.open, cy); ctx.stroke() }
        }
        ctx.restore()
      }
      chutes = chutes.filter((c) => c.y < hz)
      // le saut entre les tours
      if (!jump && --nextJump <= 0) { jump = { k: 0, yA: A.top + (hz - A.top) * 0.3, yB: B.top + (hz - B.top) * 0.4 }; for (let i = 0; i < 40; i++) shards.push({ x: A.x + A.tw, y: jump.yA + rnd(-6, 6), vx: rnd(0.5, 4), vy: rnd(-3, 1), a: 1 }) }
      if (jump) {
        jump.k += 0.012
        const x0 = A.x + A.tw, x1 = B.x, k = Math.min(1, jump.k)
        const x = x0 + (x1 - x0) * k, y = jump.yA + (jump.yB - jump.yA) * k - Math.sin(k * Math.PI) * (x1 - x0) * 0.35
        const ang = Math.atan2(jump.yB - jump.yA - Math.cos(k * Math.PI) * Math.PI * (x1 - x0) * 0.35, x1 - x0)
        const s = Math.max(0.6, (x1 - x0) / 70)
        ctx.globalCompositeOperation = 'lighter'
        for (let i = 1; i < 6; i++) { const kk = Math.max(0, k - i * 0.03); ctx.globalAlpha = 0.12 / i * 4; dot(ctx, tail, x0 + (x1 - x0) * kk, jump.yA + (jump.yB - jump.yA) * kk - Math.sin(kk * Math.PI) * (x1 - x0) * 0.35, 10 * s) }
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        if (jump.k < 1) supercar(ctx, x, y, ang * 0.6, s, '#d0281c')
        if (jump.k < 1) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9; dot(ctx, head, x + Math.cos(ang * 0.6) * 20 * s, y + Math.sin(ang * 0.6) * 20 * s - 2 * s, 6 * s); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1 }
        if (jump.k >= 1 && !jump.hit) { jump.hit = true; for (let i = 0; i < 50; i++) shards.push({ x: x1, y: jump.yB + rnd(-8, 8), vx: rnd(-3, 1), vy: rnd(-4, 1), a: 1 }) }
        if (jump.k > 1.6) { jump = null; nextJump = Math.round(rnd(300, 420)) }
      }
      ctx.globalCompositeOperation = 'lighter'
      for (const s of shards) { s.vy += 0.15; s.x += s.vx; s.y += s.vy; s.a -= 0.012; ctx.globalAlpha = Math.max(0, s.a); dot(ctx, glass, s.x, s.y, 3) }
      for (let i = shards.length - 1; i >= 0; i--) if (shards[i].a <= 0) shards.splice(i, 1)
      // lampadaires et traînées de phares sur l'autoroute
      for (const [x, y] of lampPts) { ctx.globalAlpha = 0.6; dot(ctx, lamp, x - 7, y - h * 0.08, 14); ctx.globalAlpha = 0.1; dot(ctx, lamp, x - 7, y - h * 0.03, 40) }
      for (const c of cars) {
        c.u += c.lane ? c.v : -c.v
        if (c.u > 1) c.u = 0; if (c.u < 0) c.u = 1
        const [x, y] = bez(R0, R1, R2, R3, c.u), u2 = c.u + (c.lane ? -0.025 : 0.025), [x2, y2] = bez(R0, R1, R2, R3, Math.min(1, Math.max(0, u2)))
        const off = c.lane ? -h * 0.012 : -h * 0.03
        ctx.strokeStyle = c.lane ? 'rgba(255,60,40,0.5)' : 'rgba(255,240,210,0.45)'; ctx.lineWidth = 2
        ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(x, y + off); ctx.lineTo(x2, y2 + off); ctx.stroke()
        ctx.globalAlpha = 0.7; dot(ctx, c.lane ? tail : head, x, y + off, 5)
      }
      // la muscle car noire qui fonce sur l'autoroute, nitro allumé
      hero.u += 0.0045
      if (hero.u > 1.15) hero.u = -0.15 - rnd(0.6)
      if (hero.u > 0 && hero.u < 1) {
        const [x, y] = bez(R0, R1, R2, R3, hero.u), [x2, y2] = bez(R0, R1, R2, R3, Math.min(1, hero.u + 0.01))
        const a = Math.atan2(y2 - y, x2 - x), s = h * 0.0016 * (land ? 1 : 0.8), yy = y - h * 0.03
        ctx.globalAlpha = 0.25; ctx.fillStyle = 'rgb(255,240,210)' // faisceau des phares
        ctx.beginPath(); ctx.moveTo(x + 18 * s, yy - 2 * s); ctx.lineTo(x + 140 * s, yy - 14 * s); ctx.lineTo(x + 140 * s, yy + 12 * s); ctx.fill()
        ctx.globalAlpha = 0.9; dot(ctx, nitro, x - 22 * s, yy + 1 * s, 10 * s + Math.random() * 4 * s); dot(ctx, head, x + 19 * s, yy - 1 * s, 6 * s)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        supercar(ctx, x, yy, a, s, '#030205')
        ctx.globalCompositeOperation = 'lighter'
      }
      // traits de vitesse (nitro) ponctuels
      if (t % 400 < 40) { ctx.globalAlpha = (1 - (t % 400) / 40) * 0.5; ctx.strokeStyle = 'rgb(90,170,255)'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const y = h * rnd(0.82, 0.98), x = rnd(w); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - rnd(60, 160), y); ctx.stroke() } dot(ctx, nitro, w * 0.5, h * 0.9, 60) }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Super 8 : été 1979, Lillian, Ohio ═════════════
// Petite ville endormie, château d'eau, poteaux électriques, lucioles. Un train de marchandises arrive,
// déraille dans une boule de feu, wagons projetés, et les mystérieux cubes blancs finissent par s'envoler
// vers le château d'eau. Le tout filmé en Super 8 : grain chaud, poussières, rayures, fuite de lumière.
function super8Setup(ctx, w, h) {
  const land = w > h
  const trY = h * (land ? 0.8 : 0.82)
  const [bg, g] = mk(w, h)
  // étoiles
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,235,200,${rnd(0.1, 0.5)})`; g.fillRect(rnd(w), rnd(h * 0.6), 1.2, 1.2) }
  // arbres ronds et maisons à porche
  const hzY = trY - h * 0.05
  g.fillStyle = '#080503'
  for (let i = 0; i < 22; i++) { // grands feuillus à la cime irrégulière
    const x = rnd(w), r = h * rnd(0.03, 0.06), cy = hzY - r * 1.6
    g.fillRect(x - r * 0.08, cy, r * 0.16, hzY - cy)
    for (let k = 0; k < 9; k++) { const a = rnd(TAU), d = rnd(0.2, 0.8) * r; g.beginPath(); g.arc(x + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, r * rnd(0.35, 0.55), 0, TAU); g.fill() }
  }
  for (let x = -10; x < w;) {
    const bw = rnd(40, 80), bh = h * rnd(0.04, 0.06)
    g.fillStyle = '#0a0704'
    g.fillRect(x, hzY - bh, bw, bh + 4)
    g.beginPath(); g.moveTo(x - 6, hzY - bh); g.lineTo(x + bw / 2, hzY - bh - bw * 0.35); g.lineTo(x + bw + 6, hzY - bh); g.fill()
    g.fillRect(x - 4, hzY - bh * 0.45, bw + 8, 3) // auvent du porche
    if (Math.random() < 0.55) { g.fillStyle = `rgba(255,200,110,${rnd(0.45, 0.8)})`; g.fillRect(x + bw * 0.2, hzY - bh * 0.85, 6, 7); if (Math.random() < 0.5) g.fillRect(x + bw * 0.65, hzY - bh * 0.85, 6, 7) }
    x += bw + rnd(10, 40)
  }
  // château d'eau
  const wtX = w * (land ? 0.8 : 0.72), wtTop = h * (land ? 0.3 : 0.4), wtW = Math.min(w, h) * 0.16
  g.strokeStyle = '#0a0704'; g.lineWidth = 3
  for (const d of [-0.42, -0.14, 0.14, 0.42]) { g.beginPath(); g.moveTo(wtX + d * wtW * 0.6, wtTop + wtW * 0.5); g.lineTo(wtX + d * wtW * 1.1, hzY); g.stroke() }
  g.lineWidth = 1.5
  for (let k = 0; k < 3; k++) { const y = wtTop + wtW * 0.5 + (hzY - wtTop - wtW * 0.5) * (k + 1) / 4; g.beginPath(); g.moveTo(wtX - wtW * 0.55, y); g.lineTo(wtX + wtW * 0.55, y); g.stroke() }
  g.fillStyle = '#0a0704'
  g.fillRect(wtX - wtW / 2, wtTop, wtW, wtW * 0.5)
  g.beginPath(); g.moveTo(wtX - wtW * 0.55, wtTop + 2); g.quadraticCurveTo(wtX, wtTop - wtW * 0.38, wtX + wtW * 0.55, wtTop + 2); g.fill()
  g.beginPath(); g.ellipse(wtX, wtTop + wtW * 0.5, wtW / 2, wtW * 0.08, 0, 0, Math.PI); g.fill()
  g.fillRect(wtX - wtW * 0.56, wtTop + wtW * 0.46, wtW * 1.12, 2) // coursive
  g.strokeStyle = 'rgba(255,190,120,0.15)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(wtX + wtW * 0.5, wtTop + 2); g.lineTo(wtX + wtW * 0.5, wtTop + wtW * 0.5); g.stroke()
  // poteaux et fils électriques
  g.strokeStyle = '#0a0704'; g.lineWidth = 2.5
  const poles = []
  for (let x = w * 0.04; x < w; x += w * (land ? 0.16 : 0.3)) { poles.push(x); g.beginPath(); g.moveTo(x, trY - h * 0.01); g.lineTo(x, trY - h * 0.22); g.moveTo(x - 14, trY - h * 0.2); g.lineTo(x + 14, trY - h * 0.2); g.stroke() }
  g.lineWidth = 0.8
  for (const dy of [-14, 0, 14]) { g.beginPath(); for (let i = 0; i < poles.length - 1; i++) { const a = poles[i], b = poles[i + 1]; g.moveTo(a + dy, trY - h * 0.2); g.quadraticCurveTo((a + b) / 2, trY - h * 0.17, b + dy, trY - h * 0.2) } g.stroke() }
  // remblai, rails et route
  g.fillStyle = '#080502'; g.beginPath(); g.moveTo(0, trY - 2); g.lineTo(w, trY - 2); g.lineTo(w, h); g.lineTo(0, h); g.fill()
  g.fillStyle = 'rgba(255,190,120,0.25)'; g.fillRect(0, trY - 2, w, 1.2)
  g.fillStyle = 'rgba(0,0,0,0.6)'; for (let x = 0; x < w; x += 9) g.fillRect(x, trY, 5, 3)
  g.fillStyle = '#ff3020'; g.beginPath(); g.arc(w * 0.08, trY - h * 0.07, 2.5, 0, TAU); g.fill() // signal
  g.fillStyle = '#050301'; g.fillRect(w * 0.08 - 1.5, trY - h * 0.07, 3, h * 0.07)
  const flash = glow('255,210,140'), fire = glow('255,120,40'), fly = glow('220,255,120'), cube = glow('235,245,255'), head = glow('255,240,190'), smoke = glow('30,22,16'), red = glow('255,40,30'), leak = glow('255,140,50')
  const flies = Array.from({ length: 40 }, () => ({ x: rnd(w), y: rnd(trY - h * 0.25, h), p: rnd(TAU), vx: rnd(-0.3, 0.3), vy: rnd(-0.2, 0.2) }))
  const carW = h * (land ? 0.11 : 0.09), carH = carW * 0.42
  // faisceau du phare de la locomotive (sprite horizontal, s'estompe vers la gauche)
  const beamW = w * 0.35
  const [beam, bm] = mk(beamW, beamW * 0.5)
  { const gr = bm.createLinearGradient(beamW, 0, 0, 0); gr.addColorStop(0, 'rgba(255,235,180,0.45)'); gr.addColorStop(1, 'rgba(255,235,180,0)'); bm.fillStyle = gr; bm.beginPath(); bm.moveTo(beamW, beamW * 0.25 - 3); bm.lineTo(0, 0); bm.lineTo(0, beamW * 0.5); bm.lineTo(beamW, beamW * 0.25 + 3); bm.fill() }
  // lampadaires de la rue
  const lamps = Array.from({ length: land ? 5 : 3 }, (_, i) => ({ x: w * (0.15 + i * (land ? 0.18 : 0.3)) + rnd(-20, 20), y: trY + h * 0.06 }))
  for (const l of lamps) { g.fillStyle = '#050301'; g.fillRect(l.x - 1.5, l.y - h * 0.11, 3, h * 0.11 + 4); g.fillRect(l.x - 10, l.y - h * 0.11, 12, 3) }
  const kids = []
  let nextKids = 260
  const grain = grainLayer(0.12, true)
  let t = 0, phase = 0, pt = 0, train = null, cars = [], sparks = [], smokeP = [], cubes = [], blast = 0, specks = [], scratches = []
  const reset = () => { phase = 0; pt = 0; train = null; cars = []; cubes = [] }
  return {
    draw(ctx, w, h) {
      t++; pt++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(bg, 0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.1); dot(ctx, red, w * 0.08, trY - h * 0.07, 8)
      // lucioles
      for (const f of flies) { f.x += f.vx + Math.sin(t * 0.03 + f.p) * 0.3; f.y += f.vy + Math.cos(t * 0.025 + f.p) * 0.2; if (f.x < 0) f.x = w; if (f.x > w) f.x = 0; const a = Math.max(0, Math.sin(t * 0.05 + f.p * 3)); ctx.globalAlpha = a * 0.8; dot(ctx, fly, f.x, f.y, 4) }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // lampadaires et halos
      ctx.globalCompositeOperation = 'lighter'
      for (const l of lamps) { ctx.globalAlpha = 0.7; dot(ctx, head, l.x - 8, l.y - h * 0.105, 10); ctx.globalAlpha = 0.12; dot(ctx, leak, l.x - 8, l.y, h * 0.1) }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // une bande de gamins à vélo traverse la rue, la caméra Super 8 sur le guidon
      if (!kids.length && --nextKids <= 0) { for (let i = 0; i < 4; i++) kids.push({ x: -40 - i * h * 0.07, p: rnd(TAU) }); nextKids = Math.round(rnd(700, 1000)) }
      for (const k of kids) {
        k.x += h * 0.0035
        const s = h * (land ? 0.075 : 0.06), y = trY + h * 0.11, ph = t * 0.25 + k.p
        ctx.strokeStyle = '#030201'; ctx.fillStyle = '#030201'; ctx.lineWidth = s * 0.05
        ctx.beginPath(); ctx.arc(k.x - s * 0.35, y - s * 0.18, s * 0.18, 0, TAU); ctx.arc(k.x + s * 0.35, y - s * 0.18, s * 0.18, 0, TAU); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(k.x - s * 0.35, y - s * 0.18); ctx.lineTo(k.x, y - s * 0.2); ctx.lineTo(k.x + s * 0.3, y - s * 0.45); ctx.lineTo(k.x + s * 0.35, y - s * 0.18); ctx.moveTo(k.x - s * 0.1, y - s * 0.45); ctx.lineTo(k.x, y - s * 0.2); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(k.x - s * 0.08, y - s * 0.48); ctx.lineTo(k.x + s * 0.05, y - s * 0.85); ctx.lineTo(k.x + s * 0.28, y - s * 0.5); ctx.stroke() // dos et bras
        ctx.beginPath(); ctx.arc(k.x + s * 0.08, y - s * 0.95, s * 0.09, 0, TAU); ctx.fill()
        ctx.beginPath(); ctx.moveTo(k.x - s * 0.08, y - s * 0.48); ctx.lineTo(k.x + Math.cos(ph) * s * 0.1, y - s * 0.2 + Math.sin(ph) * s * 0.1); ctx.stroke()
      }
      if (kids.length && kids[kids.length - 1].x > w + 60) kids.length = 0
      // phase 0 : attente, phase 1 : le train passe, phase 2 : déraillement, phase 3 : les cubes s'envolent
      if (phase === 0 && pt > 200) { phase = 1; pt = 0; train = { x: w + carW, n: land ? 9 : 7 } }
      if (phase === 1) {
        train.x -= h * 0.006
        if (train.x < w * 0.42) { // la collision
          phase = 2; pt = 0; blast = 1
          for (let i = 0; i < train.n; i++) {
            const x = train.x + (i + 1) * carW * 1.05
            cars.push({ x, y: trY - carH, vx: -rnd(2, 6) + (x > w ? -3 : 0), vy: -rnd(4, 11) * (i < 4 ? 1 : 0.6), a: 0, va: rnd(-0.08, 0.08), on: true })
          }
          for (let i = 0; i < 90; i++) sparks.push({ x: train.x + carW, y: trY - carH, vx: rnd(-8, 8), vy: rnd(-12, -2), a: 1 })
          for (let i = 0; i < 26; i++) cubes.push({ x: train.x + carW * rnd(1, 5), y: trY - rnd(10), vx: rnd(-4, 4), vy: rnd(-8, -2), s: rnd(2, 4), p: rnd(TAU), fly: 0 })
        }
      }
      if (train && phase === 1) {
        // locomotive et wagons qui roulent
        ctx.fillStyle = '#050301'
        const lx = train.x
        ctx.fillRect(lx, trY - carH * 1.15, carW, carH * 1.15); ctx.fillRect(lx + carW * 0.05, trY - carH * 1.4, carW * 0.32, carH * 0.3)
        for (let i = 1; i <= train.n; i++) { const x = lx + i * carW * 1.05; ctx.fillRect(x, trY - carH, carW, carH); ctx.fillStyle = 'rgba(255,190,120,0.18)'; ctx.fillRect(x, trY - carH, carW, 1); ctx.fillStyle = '#050301' }
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9; dot(ctx, head, lx, trY - carH * 0.8, carH)
        ctx.globalAlpha = 0.5; ctx.drawImage(beam, lx - beamW, trY - carH * 0.85 - beamW * 0.25, beamW, beamW * 0.5)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      }
      if (phase >= 2) {
        // wagons projetés
        for (const c of cars) {
          if (c.on) { c.vy += 0.3; c.x += c.vx; c.y += c.vy; c.a += c.va; if (c.y > trY - carH * 0.6) { c.y = trY - carH * 0.6; c.vy *= -0.25; c.vx *= 0.6; c.va *= 0.5; if (Math.abs(c.vy) < 0.5) c.on = false } }
          ctx.save(); ctx.translate(c.x + carW / 2, c.y + carH / 2); ctx.rotate(c.a); ctx.fillStyle = '#050301'; ctx.fillRect(-carW / 2, -carH / 2, carW, carH); ctx.fillStyle = 'rgba(255,150,70,0.3)'; ctx.fillRect(-carW / 2, -carH / 2, carW, 1.5); ctx.restore()
        }
        // incendie, fumée
        const fx = w * 0.42 + carW * 2, fl = phase === 2 ? 1 : Math.max(0, 1 - pt / 200)
        ctx.globalCompositeOperation = 'lighter'
        for (let i = 0; i < 5; i++) { ctx.globalAlpha = fl * (0.35 + 0.2 * Math.sin(t * 0.3 + i)); dot(ctx, fire, fx + (i - 2) * carW * 0.8, trY - carH, carH * (2 + Math.sin(t * 0.2 + i))) }
        ctx.globalCompositeOperation = 'source-over'
        if (t % 4 === 0 && fl > 0.2) smokeP.push({ x: fx + rnd(-carW * 2, carW * 2), y: trY - carH * 2, r: carH, a: 0.5 * fl })
      }
      for (const s of smokeP) { s.y -= 0.6; s.x += 0.3; s.r += 0.4; s.a *= 0.99; ctx.globalAlpha = s.a; dot(ctx, smoke, s.x, s.y, s.r) }
      while (smokeP.length && smokeP[0].a < 0.03) smokeP.shift()
      ctx.globalAlpha = 1
      if (phase === 2 && pt > 380) { phase = 3; pt = 0 }
      // cubes blancs : éparpillés puis aspirés vers le château d'eau
      ctx.globalCompositeOperation = 'lighter'
      for (const c of cubes) {
        if (phase === 3 && pt > c.p * 12) c.fly = Math.min(1, c.fly + 0.004)
        if (c.fly > 0) { const tx = wtX + Math.cos(t * 0.05 + c.p) * wtW * 0.3, ty = wtTop + wtW * 0.25; c.x += (tx - c.x) * 0.03 * c.fly; c.y += (ty - c.y) * 0.03 * c.fly }
        else { c.vy += 0.3; c.x += c.vx; c.y += c.vy; if (c.y > trY + 6) { c.y = trY + 6; c.vy = 0; c.vx *= 0.8 } }
        ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 0.2 + c.p); dot(ctx, cube, c.x, c.y, c.s * 3)
        ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff'; ctx.fillRect(c.x - c.s / 2, c.y - c.s / 2, c.s, c.s)
      }
      if (phase === 3) { ctx.globalAlpha = Math.min(1, pt / 200) * (0.3 + 0.15 * Math.sin(t * 0.1)); dot(ctx, cube, wtX, wtTop + wtW * 0.2, wtW * 1.2) }
      if (phase === 3 && pt > 520) reset()
      // explosion
      if (blast > 0) { ctx.globalAlpha = blast; dot(ctx, flash, w * 0.42 + carW * 2, trY - carH, h * 0.5 * (1.3 - blast)); ctx.globalAlpha = blast * 0.07; ctx.fillStyle = 'rgb(255,200,120)'; ctx.fillRect(0, 0, w, h); blast -= 0.02 }
      for (const s of sparks) { s.vy += 0.25; s.x += s.vx; s.y += s.vy; s.a -= 0.012; ctx.globalAlpha = Math.max(0, s.a); dot(ctx, fire, s.x, s.y, 3) }
      for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].a <= 0) sparks.splice(i, 1)
      // pellicule : fuite de lumière, poussières, rayures
      ctx.globalAlpha = 0.12 + 0.08 * Math.sin(t * 0.013); dot(ctx, leak, -w * 0.05, h * (0.4 + 0.2 * Math.sin(t * 0.004)), h * 0.6)
      ctx.globalCompositeOperation = 'source-over'
      if (Math.random() < 0.05) scratches.push({ x: rnd(w), life: (rnd(6, 24)) | 0, a: rnd(0.1, 0.3) })
      for (const s of scratches) { ctx.globalAlpha = s.a; ctx.fillStyle = 'rgb(255,240,210)'; ctx.fillRect(s.x + rnd(-1, 1), 0, 1, h); s.life-- }
      scratches = scratches.filter((s) => s.life > 0)
      if (Math.random() < 0.4) specks.push({ x: rnd(w), y: rnd(h), r: rnd(0.6, 2.2), life: 2, hair: Math.random() < 0.06 })
      ctx.globalAlpha = 0.6; ctx.fillStyle = '#140c06'; ctx.strokeStyle = '#140c06'; ctx.lineWidth = 1
      for (const s of specks) {
        if (s.hair) { ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.bezierCurveTo(s.x + 20, s.y - 10, s.x + 10, s.y + 30, s.x + 34, s.y + 24); ctx.stroke() }
        else { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill() }
        s.life--
      }
      specks = specks.filter((s) => s.life > 0)
      ctx.globalAlpha = 0.02 + Math.random() * 0.03; ctx.fillStyle = 'rgb(255,225,180)'; ctx.fillRect(0, 0, w, h) // scintillement
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Destination finale : le pont suspendu ═════════════
// Pont suspendu en travaux au couchant doré, brouillard sur la baie. La mort a son plan : une fissure
// court sur le tablier, des étincelles, une travée se décroche et s'effondre avec ses voitures.
// Dans la brume du ciel, les particules dessinent parfois un crâne avant de se disperser.
function skullTargets(n) {
  const S = 100
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.beginPath(); g.ellipse(50, 40, 34, 36, 0, 0, TAU); g.fill(); g.fillRect(30, 58, 40, 22)
  g.globalCompositeOperation = 'destination-out'
  g.beginPath(); g.ellipse(37, 46, 9, 11, 0.2, 0, TAU); g.ellipse(63, 46, 9, 11, -0.2, 0, TAU); g.fill()
  g.beginPath(); g.moveTo(50, 56); g.lineTo(45, 66); g.lineTo(55, 66); g.fill()
  for (let i = 0; i < 5; i++) g.fillRect(33 + i * 7.5, 72, 2.5, 10)
  const d = g.getImageData(0, 0, S, S).data, pts = []
  for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) if (d[(y * S + x) * 4 + 3] > 128) pts.push([x / S - 0.5, y / S - 0.5])
  return Array.from({ length: n }, () => pick(pts))
}
function finaldestSetup(ctx, w, h) {
  const land = w > h
  const dY = h * (land ? 0.6 : 0.62), wY = dY + h * 0.08
  const tA = w * (land ? 0.48 : 0.3), tB = w * (land ? 1.02 : 1.05), tTop = h * (land ? 0.16 : 0.26), anc = w * (land ? 0.08 : -0.1)
  const secA = tA + (tB - tA) * 0.22, secB = tA + (tB - tA) * 0.58
  const sunX = w * (land ? 0.72 : 0.62), sunY = dY - h * 0.1
  const cable = (x) => { // hauteur du câble porteur
    if (x < tA) { const k = (x - anc) / (tA - anc); return dY - (dY - tTop) * k * k }
    const k = (x - tA) / (tB - tA); return tTop + (dY - h * 0.03 - tTop) * (1 - Math.pow(2 * k - 1, 2))
  }
  const [bg, g] = mk(w, h)
  // montagnes et rive lointaine
  g.fillStyle = 'rgba(60,44,24,0.8)'
  g.beginPath(); g.moveTo(0, wY); for (let x = 0; x <= w; x += 10) g.lineTo(x, wY - h * 0.06 - Math.sin(x * 0.005 + 1) * h * 0.04 - Math.sin(x * 0.017) * h * 0.01); g.lineTo(w, wY); g.fill()
  // baie
  const sea = g.createLinearGradient(0, wY, 0, h)
  sea.addColorStop(0, '#5a4628'); sea.addColorStop(0.15, '#241a10'); sea.addColorStop(1, '#060505')
  g.fillStyle = sea; g.fillRect(0, wY, w, h - wY)
  for (let y = wY + 2; y < h; y += 3 + (y - wY) * 0.04) { const k = (y - wY) / (h - wY); g.fillStyle = `rgba(0,0,0,${0.15 + k * 0.2})`; g.fillRect(0, y, w, 1 + k * 2) }
  // pylônes avec échafaudages
  g.fillStyle = '#0b0907'
  for (const tx of [tA, tB]) {
    const tw = Math.max(10, w * 0.012)
    g.fillRect(tx - tw * 1.6, tTop, tw, wY - tTop + 4); g.fillRect(tx + tw * 0.6, tTop, tw, wY - tTop + 4)
    for (const yy of [tTop + 6, tTop + (dY - tTop) * 0.45, dY - h * 0.02]) g.fillRect(tx - tw * 1.6, yy, tw * 3.2, tw * 0.8)
  }
  g.strokeStyle = 'rgba(11,9,7,0.85)'; g.lineWidth = 1
  { const tw = Math.max(10, w * 0.012), x0 = tA - tw * 3, x1 = tA + tw * 3
    g.beginPath(); for (let y = tTop + (dY - tTop) * 0.3; y < dY; y += 9) { g.moveTo(x0, y); g.lineTo(x1, y) } for (let x = x0; x <= x1; x += 8) { g.moveTo(x, tTop + (dY - tTop) * 0.3); g.lineTo(x, dY) } g.stroke() }
  // câbles porteurs et suspentes (hors travée qui s'effondre)
  g.lineWidth = 2.2; g.strokeStyle = '#0b0907'
  g.beginPath(); for (let x = anc; x <= tB; x += 4) x === anc ? g.moveTo(x, cable(x)) : g.lineTo(x, cable(x)); g.stroke()
  g.lineWidth = 0.8
  g.beginPath(); for (let x = anc + 8; x < tB; x += 9) { if (x > secA && x < secB) continue; g.moveTo(x, cable(x)); g.lineTo(x, dY) } g.stroke()
  // tablier (hors travée)
  const deck = (x0, x1) => { g.fillRect(x0, dY, x1 - x0, h * 0.016); g.fillRect(x0, dY + h * 0.016, x1 - x0, 2) }
  deck(-5, secA); deck(secB, w + 5)
  g.strokeStyle = 'rgba(255,200,110,0.35)'; g.lineWidth = 1 // liseré doré du soleil
  g.beginPath(); g.moveTo(0, dY); g.lineTo(secA, dY); g.moveTo(secB, dY); g.lineTo(w, dY); g.stroke()
  // piliers de la rive gauche
  for (let x = anc - w * 0.2; x < tA - w * 0.04; x += w * 0.08) { g.fillStyle = '#0b0907'; g.fillRect(x, dY, 8, wY - dY + 4) }
  const sunG = glow('255,200,110'), hot = glow('255,245,210'), spark = glow('255,200,120'), mist = glow('220,190,140'), head = glow('255,240,200'), tail = glow('255,50,30'), spray = glow('240,230,210')
  const fog = Array.from({ length: 18 }, () => ({ x: rnd(w), y: dY + rnd(-h * 0.04, h * 0.1), r: rnd(h * 0.08, h * 0.18), v: rnd(0.15, 0.4) }))
  const N = land ? 170 : 130, skull = skullTargets(N), sk = { x: w * (land ? 0.68 : 0.6), y: h * (land ? 0.3 : 0.38), s: Math.min(w, h) * 0.3 }
  const motes = Array.from({ length: N }, (_, i) => ({ x: rnd(w), y: rnd(h * 0.7), vx: rnd(0.3, 0.9), vy: rnd(-0.15, 0.15), tx: skull[i][0], ty: skull[i][1], p: rnd(TAU) }))
  const cars = Array.from({ length: 10 }, (_, i) => ({ x: rnd(w), dir: i % 2 ? 1 : -1, v: rnd(0.6, 1.1) }))
  let sec = { a: 0, va: 0, drop: 0, vy: 0, state: 0, crack: 0 }, debris = [], splash = [], sparks = [], t = 0, cyc = 0
  const grain = grainLayer(0.08, true)
  return {
    draw(ctx, w, h) {
      t++; cyc++
      ctx.clearRect(0, 0, w, h)
      // soleil couchant derrière le pont
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.5; dot(ctx, sunG, sunX, sunY, h * 0.45)
      ctx.globalAlpha = 0.9; dot(ctx, hot, sunX, sunY, h * 0.07)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.drawImage(bg, 0, 0, w, h)
      // reflet doré sur l'eau
      ctx.globalCompositeOperation = 'lighter'
      for (let y = wY + 3; y < h; y += 5) { const k = (y - wY) / (h - wY); ctx.globalAlpha = (0.35 - k * 0.25) * (0.6 + 0.4 * Math.sin(t * 0.07 + y)); ctx.fillStyle = 'rgb(255,200,110)'; ctx.fillRect(sunX - (14 + k * 90) * (0.6 + 0.4 * Math.sin(y * 0.7 + t * 0.03)), y, (28 + k * 180) * (0.6 + 0.4 * Math.sin(y * 0.7 + t * 0.03)), 1.4) }
      ctx.globalCompositeOperation = 'source-over'
      // cycle : 0 calme → 1 fissure/étincelles → 2 effondrement → 3 brouillard qui recouvre et « répare »
      if (sec.state === 0 && cyc > 260) { sec.state = 1; cyc = 0 }
      if (sec.state === 1) { sec.crack = Math.min(1, cyc / 120); if (Math.random() < 0.4) sparks.push({ x: secA + rnd(-3, 3), y: dY + rnd(4), vx: rnd(-1.5, 1.5), vy: rnd(-3, 0.5), a: 1 }); if (cyc > 150) { sec.state = 2; cyc = 0; for (let i = 0; i < 30; i++) debris.push({ x: rnd(secA, secB), y: dY + 4, vx: rnd(-1, 1), vy: rnd(-1, 1), a: 1 }) } }
      if (sec.state === 2) { sec.va += 0.0016; sec.a = Math.min(1.25, sec.a + sec.va); if (sec.a > 0.5) { sec.vy += 0.25; sec.drop += sec.vy } if (sec.drop > wY - dY + h * 0.05 && !sec.splashed) { sec.splashed = true; splash.push({ x: (secA + secB) / 2, a: 1 }) } if (cyc > 300) { sec.state = 3; cyc = 0 } }
      if (sec.state === 3 && cyc > 140) { sec = { a: 0, va: 0, drop: 0, vy: 0, state: 0, crack: 0 }; cyc = 0 }
      const fade = sec.state === 3 ? clamp(cyc < 70 ? 1 - cyc / 70 : 0) : 1
      // la travée : suspentes qui cèdent et tablier qui bascule autour de son appui droit
      ctx.globalAlpha = sec.state === 3 ? fade : 1
      ctx.strokeStyle = '#0b0907'; ctx.lineWidth = 0.8
      ctx.beginPath()
      for (let x = Math.ceil((secA - anc - 8) / 9) * 9 + anc + 8; x < secB; x += 9) {
        if (sec.state < 2) { ctx.moveTo(x, cable(x)); ctx.lineTo(x, dY) }
        else { const L = (dY - cable(x)) * Math.max(0.15, 1 - sec.a), sw = Math.sin(t * 0.3 + x) * 6 * sec.a; ctx.moveTo(x, cable(x)); ctx.quadraticCurveTo(x + sw, cable(x) + L * 0.5, x + sw * 1.5, cable(x) + L) }
      }
      ctx.stroke()
      if (sec.state < 3 || fade > 0) {
        ctx.save(); ctx.translate(secB, dY + sec.drop); ctx.rotate(-sec.a * 0.6)
        ctx.fillStyle = '#0b0907'; ctx.fillRect(secA - secB, 0, secB - secA, h * 0.016)
        ctx.strokeStyle = 'rgba(255,200,110,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(secA - secB, 0); ctx.lineTo(0, 0); ctx.stroke()
        ctx.restore()
      }
      ctx.globalAlpha = 1
      // fissure lumineuse
      if (sec.state === 1) {
        ctx.globalCompositeOperation = 'lighter'
        ctx.strokeStyle = `rgba(255,190,90,${0.4 + 0.4 * Math.random()})`; ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.moveTo(secA, dY); for (let k = 0; k < 6; k++) ctx.lineTo(secA + rnd(-3, 3), dY + (k / 5) * h * 0.016 * sec.crack + rnd(-1, 1)); ctx.stroke()
        ctx.globalAlpha = 0.5 * sec.crack; dot(ctx, spark, secA, dY + 4, 18)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      }
      // voitures sur le tablier (celles de la travée tombent avec elle)
      ctx.globalCompositeOperation = 'lighter'
      for (const c of cars) {
        if (!c.fall) {
          c.x += c.v * c.dir; if (c.x > w + 20) c.x = -20; if (c.x < -20) c.x = w + 20
          if (sec.state === 2 && c.x > secA && c.x < secB) { c.fall = true; c.vy = 0; c.ox = c.x }
          if (sec.state >= 2 && c.dir > 0 && c.x > secA - 30 && c.x < secA) c.x -= c.v // ils freinent net
          if (sec.state >= 2 && c.dir < 0 && c.x < secB + 30 && c.x > secB) c.x += c.v
        } else { c.vy += 0.2; c.y = (c.y || dY) + c.vy; if (c.y > wY + 10) { c.fall = false; c.y = undefined; c.x = c.dir > 0 ? -20 : w + 20 } }
        const y = (c.fall ? c.y : dY) - 3
        ctx.globalAlpha = 0.9; dot(ctx, c.dir > 0 ? head : tail, c.x + c.dir * 5, y, 5)
        ctx.globalAlpha = 0.6; dot(ctx, c.dir > 0 ? tail : head, c.x - c.dir * 5, y, 3)
      }
      for (const s of sparks) { s.vy += 0.15; s.x += s.vx; s.y += s.vy; s.a -= 0.03; ctx.globalAlpha = Math.max(0, s.a); dot(ctx, spark, s.x, s.y, 3) }
      for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].a <= 0) sparks.splice(i, 1)
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#0b0907'
      for (const d of debris) { d.vy += 0.18; d.x += d.vx; d.y += d.vy; if (d.y > wY) d.a = 0; ctx.globalAlpha = d.a; ctx.fillRect(d.x, d.y, 3, 3) }
      for (let i = debris.length - 1; i >= 0; i--) if (debris[i].a <= 0) debris.splice(i, 1)
      ctx.globalCompositeOperation = 'lighter'
      for (const s of splash) { s.a -= 0.01; for (let i = -3; i <= 3; i++) { ctx.globalAlpha = s.a * 0.35; dot(ctx, spray, s.x + i * (secB - secA) * 0.12, wY - Math.sin((1 - s.a) * Math.PI) * h * 0.08 * (1 - Math.abs(i) * 0.2), 18 + (1 - s.a) * 30) } }
      for (let i = splash.length - 1; i >= 0; i--) if (splash[i].a <= 0) splash.splice(i, 1)
      // brouillard de la baie (plus dense pendant la « réparation »)
      for (const f of fog) { f.x += f.v; if (f.x - f.r > w) f.x = -f.r; ctx.globalAlpha = sec.state === 3 ? 0.2 : 0.09; dot(ctx, mist, f.x, f.y, f.r) }
      // feux d'obstacle des pylônes et corbeaux qui tournent autour, mauvais présage
      ctx.globalAlpha = (t >> 5) % 2 ? 0.9 : 0.2; dot(ctx, tail, tA, tTop - 2, 7); dot(ctx, tail, tB, tTop - 2, 7)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#0b0907'
      for (let i = 0; i < 4; i++) {
        const a = t * 0.012 + i * 1.6, bx = tA + Math.cos(a) * w * 0.07 * (1 + i * 0.2), by = tTop - h * 0.04 + Math.sin(a) * h * 0.03, f = Math.sin(t * 0.25 + i * 2) * 5, s = 8
        ctx.beginPath(); ctx.moveTo(bx - s, by - f); ctx.quadraticCurveTo(bx - s * 0.4, by - 2, bx, by); ctx.quadraticCurveTo(bx + s * 0.4, by - 2, bx + s, by - f); ctx.quadraticCurveTo(bx, by + 2, bx - s, by - f); ctx.fill()
      }
      ctx.globalCompositeOperation = 'lighter'
      // le crâne de brume
      const cy = t % 900, form = cy > 520 && cy < 700 ? clamp((cy - 520) / 70) : cy >= 700 ? clamp(1 - (cy - 700) / 60) : 0
      for (const m of motes) {
        if (form > 0) { m.x += (sk.x + m.tx * sk.s - m.x) * 0.05 * form + m.vx * (1 - form); m.y += (sk.y + m.ty * sk.s - m.y) * 0.05 * form }
        else { m.x += m.vx; m.y += m.vy + Math.sin(t * 0.02 + m.p) * 0.3 }
        if (m.x > w + 5) { m.x = -5; m.y = rnd(h * 0.7) }
        ctx.globalAlpha = 0.08 + form * 0.22; dot(ctx, mist, m.x, m.y, 5 + form * 3)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Get Out : le Sunken Place ═════════════
// Le vide noir. Tout là-haut, l'écran lumineux du salon (Missy dans son fauteuil) s'éloigne ; Chris flotte
// et sombre lentement, bras tendus vers lui. Au premier plan, la tasse de porcelaine : la cuillère tourne,
// tinte contre le bord, et chaque tintement envoie des ondes concentriques à travers le vide.
function teacupSprite(W) {
  const H = W * 0.75
  const [c, g] = mk(W, H)
  const cx = W / 2, top = H * 0.32
  // soucoupe
  g.fillStyle = '#9a9284'; g.beginPath(); g.ellipse(cx, H * 0.86, W * 0.48, H * 0.1, 0, 0, TAU); g.fill()
  g.fillStyle = '#4a443a'; g.beginPath(); g.ellipse(cx, H * 0.88, W * 0.47, H * 0.09, 0, 0, Math.PI); g.fill()
  g.strokeStyle = 'rgba(201,162,107,0.9)'; g.lineWidth = W * 0.008; g.beginPath(); g.ellipse(cx, H * 0.86, W * 0.44, H * 0.085, 0, 0, TAU); g.stroke()
  // anse
  g.strokeStyle = '#8a8274'; g.lineWidth = W * 0.035
  g.beginPath(); g.ellipse(cx + W * 0.3, top + H * 0.2, W * 0.08, H * 0.1, 0, -1.4, 1.4); g.stroke()
  // corps de la tasse (porcelaine éclairée par le haut)
  const body = g.createLinearGradient(cx - W * 0.3, 0, cx + W * 0.3, 0)
  body.addColorStop(0, '#3e3830'); body.addColorStop(0.35, '#b8b0a2'); body.addColorStop(0.55, '#d8d0c0'); body.addColorStop(1, '#4a443a')
  g.fillStyle = body
  g.beginPath(); g.moveTo(cx - W * 0.3, top); g.bezierCurveTo(cx - W * 0.3, top + H * 0.42, cx - W * 0.16, top + H * 0.52, cx, top + H * 0.52)
  g.bezierCurveTo(cx + W * 0.16, top + H * 0.52, cx + W * 0.3, top + H * 0.42, cx + W * 0.3, top); g.fill()
  // motif floral discret et filet doré
  g.strokeStyle = 'rgba(160,120,70,0.35)'; g.lineWidth = W * 0.004
  for (let i = 0; i < 5; i++) { const x = cx - W * 0.2 + i * W * 0.1, y = top + H * 0.22; g.beginPath(); g.arc(x, y, W * 0.015, 0, TAU); g.moveTo(x, y + W * 0.015); g.quadraticCurveTo(x + W * 0.03, y + W * 0.05, x + W * 0.05, y + W * 0.03); g.stroke() }
  g.strokeStyle = 'rgba(201,162,107,1)'; g.lineWidth = W * 0.01
  g.beginPath(); g.ellipse(cx, top, W * 0.3, H * 0.07, 0, 0, Math.PI); g.stroke()
  // intérieur : rebord et thé
  g.fillStyle = '#a8a092'; g.beginPath(); g.ellipse(cx, top, W * 0.3, H * 0.07, 0, 0, TAU); g.fill()
  g.fillStyle = '#3a2210'; g.beginPath(); g.ellipse(cx, top + H * 0.012, W * 0.27, H * 0.055, 0, 0, TAU); g.fill()
  return { c, W, H, cx, top }
}
function getoutSetup(ctx, w, h) {
  const land = w > h
  const cupW = Math.min(land ? w * 0.24 : w * 0.46, h * 0.36)
  const cup = teacupSprite(cupW)
  const cupX = w * (land ? 0.84 : 0.72) - cupW / 2, cupY = h * (land ? 0.97 : 0.95) - cup.H
  const scr = { x: w * (land ? 0.62 : 0.5), y: h * (land ? 0.14 : 0.18), w: Math.min(w, h) * (land ? 0.36 : 0.42) }
  scr.h = scr.w * 0.62
  // la scène du salon vue depuis le fond du Sunken Place
  const [room, r] = mk(scr.w, scr.h)
  {
    const W = scr.w, H = scr.h
    const gr = r.createRadialGradient(W * 0.3, H * 0.3, 0, W * 0.5, H * 0.5, W * 0.7)
    gr.addColorStop(0, '#f6e2be'); gr.addColorStop(0.6, '#c8955a'); gr.addColorStop(1, '#6a4428')
    r.fillStyle = gr; r.fillRect(0, 0, W, H)
    r.fillStyle = 'rgba(90,50,25,0.35)'; for (let x = 0; x < W; x += W * 0.06) r.fillRect(x, 0, 1, H * 0.7) // papier peint
    r.fillStyle = '#5a3a22'; r.fillRect(0, H * 0.7, W, H * 0.3)
    r.fillStyle = '#2a1a10' // fauteuil et Missy, tasse à la main
    r.beginPath(); r.moveTo(W * 0.48, H); r.lineTo(W * 0.5, H * 0.42); r.quadraticCurveTo(W * 0.62, H * 0.3, W * 0.74, H * 0.42); r.lineTo(W * 0.76, H); r.fill()
    r.fillStyle = '#140c06'
    r.beginPath(); r.arc(W * 0.62, H * 0.5, H * 0.07, 0, TAU); r.arc(W * 0.6, H * 0.42, H * 0.04, 0, TAU); r.fill()
    r.beginPath(); r.moveTo(W * 0.55, H); r.lineTo(W * 0.56, H * 0.62); r.quadraticCurveTo(W * 0.62, H * 0.56, W * 0.68, H * 0.62); r.lineTo(W * 0.7, H); r.fill()
    r.fillStyle = '#f4efe6'; r.fillRect(W * 0.66, H * 0.7, W * 0.04, H * 0.04)
    r.fillStyle = 'rgba(255,240,200,0.8)'; r.beginPath(); r.arc(W * 0.18, H * 0.32, H * 0.06, 0, TAU); r.fill() // lampe
    r.fillStyle = '#2a1a10'; r.fillRect(W * 0.17, H * 0.36, W * 0.02, H * 0.4)
    const v = r.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.6)
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.75)')
    r.fillStyle = v; r.fillRect(0, 0, W, H)
  }
  const warm = glow('255,220,170'), white = glow('240,235,225'), steam = glow('230,225,215'), gold = glow('201,162,107')
  const dust = Array.from({ length: 110 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.3, 1.6), r: rnd(0.5, 1.8), p: rnd(TAU) }))
  const steamP = []
  let rings = [], t = 0, nextTink = 90
  const grain = grainLayer(0.06)
  // Chris : silhouette en costume, membres flottants
  const chris = (x, y, s, rot) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s)
    ctx.fillStyle = '#000'; ctx.strokeStyle = '#000'; ctx.lineCap = 'round'
    const f = Math.sin(t * 0.02)
    ctx.lineWidth = 0.075
    ctx.beginPath(); ctx.moveTo(-0.1, -0.46); ctx.quadraticCurveTo(-0.26, -0.7, -0.3 - f * 0.03, -0.98); ctx.moveTo(0.1, -0.46); ctx.quadraticCurveTo(0.27, -0.68, 0.32 + f * 0.03, -0.94); ctx.stroke() // bras tendus vers l'écran
    ctx.beginPath(); ctx.arc(-0.3 - f * 0.03, -1.0, 0.04, 0, TAU); ctx.arc(0.32 + f * 0.03, -0.96, 0.04, 0, TAU); ctx.fill()
    ctx.lineWidth = 0.1
    ctx.beginPath(); ctx.moveTo(-0.05, 0.05); ctx.lineTo(-0.16 + f * 0.04, 0.55); ctx.moveTo(0.05, 0.05); ctx.lineTo(0.12 - f * 0.04, 0.52); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(-0.13, -0.5); ctx.lineTo(0.13, -0.5); ctx.lineTo(0.1, 0.08); ctx.lineTo(-0.1, 0.08); ctx.closePath(); ctx.fill()
    ctx.beginPath(); ctx.arc(0, -0.62, 0.085, 0, TAU); ctx.fill()
    ctx.restore()
  }
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // l'écran du salon, qui s'éloigne et revient très lentement
      const k = 0.85 + 0.15 * Math.sin(t * 0.004), sw = scr.w * k, sh = scr.h * k, sx = scr.x + (scr.w - sw) / 2 + Math.sin(t * 0.011) * 3, sy = scr.y + (scr.h - sh) / 2
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.18; dot(ctx, warm, sx + sw / 2, sy + sh / 2, sw * 0.9)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 0.85 + 0.1 * Math.sin(t * 0.07); ctx.drawImage(room, sx, sy, sw, sh)
      ctx.globalAlpha = 0.5; ctx.strokeStyle = 'rgb(255,230,190)'; ctx.lineWidth = 1; ctx.strokeRect(sx, sy, sw, sh)
      // faisceau de lumière qui tombe de l'écran dans le vide
      const bm = ctx.createLinearGradient(0, sy + sh, 0, h * 0.85)
      bm.addColorStop(0, 'rgba(255,225,180,0.1)'); bm.addColorStop(1, 'rgba(255,225,180,0)')
      ctx.globalAlpha = 1; ctx.fillStyle = bm
      ctx.beginPath(); ctx.moveTo(sx, sy + sh); ctx.lineTo(sx + sw, sy + sh); ctx.lineTo(sx + sw * 1.4, h * 0.85); ctx.lineTo(sx - sw * 0.4, h * 0.85); ctx.fill()
      // ondes du tintement
      if (--nextTink <= 0) { rings.push({ r: 0, a: 1 }); rings.push({ r: -40, a: 1 }); nextTink = Math.round(rnd(110, 170)) }
      const rcx = cupX + cup.cx, rcy = cupY + cup.top
      ctx.lineWidth = 1.2
      for (const g of rings) { g.r += 2.2; g.a -= 0.004; if (g.r > 0) { ctx.strokeStyle = `rgba(240,230,210,${Math.max(0, g.a) * 0.35})`; ctx.beginPath(); ctx.ellipse(rcx, rcy, g.r, g.r * 0.32, 0, 0, TAU); ctx.stroke() } }
      rings = rings.filter((g) => g.a > 0)
      // Chris qui sombre
      const cX = sx + sw * 0.5 + Math.sin(t * 0.006) * w * 0.03, cY = h * (land ? 0.52 : 0.5) + Math.sin(t * 0.009) * h * 0.04
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.12; dot(ctx, warm, cX, cY - h * 0.04, h * 0.1); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      chris(cX, cY, h * (land ? 0.13 : 0.1), Math.sin(t * 0.007) * 0.25)
      // poussière qui remonte (lui s'enfonce)
      ctx.globalCompositeOperation = 'lighter'
      for (const d of dust) { d.y -= d.v; d.x += Math.sin(t * 0.01 + d.p) * 0.2; if (d.y < -5) { d.y = h + 5; d.x = rnd(w) } ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 0.03 + d.p); dot(ctx, white, d.x, d.y, d.r * 2) }
      ctx.globalCompositeOperation = 'source-over'
      // la tasse : halo de projecteur, cuillère qui tourne, vapeur
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.14; dot(ctx, gold, rcx, cupY + cup.H * 0.6, cupW * 0.9); ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 0.92; ctx.drawImage(cup.c, cupX, cupY, cup.W, cup.H)
      const ang = t * 0.09, tx = rcx + Math.cos(ang) * cupW * 0.15, ty = rcy + cup.H * 0.012 + Math.sin(ang) * cup.H * 0.028
      ctx.strokeStyle = 'rgba(255,220,170,0.25)'; ctx.lineWidth = 1 // remous du thé
      ctx.beginPath(); ctx.ellipse(rcx, rcy + cup.H * 0.012, cupW * 0.15, cup.H * 0.028, 0, ang, ang + 2.2); ctx.stroke()
      const back = Math.sin(ang) < 0
      const spoon = () => {
        const g2 = ctx.createLinearGradient(tx, ty, tx + cupW * 0.12, ty - cup.H * 0.6)
        g2.addColorStop(0, '#8a8a90'); g2.addColorStop(0.5, '#f0f0f4'); g2.addColorStop(1, '#9a9aa0')
        ctx.strokeStyle = g2; ctx.lineWidth = cupW * 0.022; ctx.lineCap = 'round'
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + cupW * 0.1 + Math.cos(ang) * cupW * 0.04, ty - cup.H * 0.55); ctx.stroke()
      }
      if (back) spoon()
      ctx.globalAlpha = 1
      if (!back) spoon()
      if (nextTink > 150) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; dot(ctx, white, tx, ty, 10); ctx.globalCompositeOperation = 'source-over' }
      if (t % 6 === 0) steamP.push({ x: rcx + rnd(-cupW * 0.15, cupW * 0.15), y: rcy, r: rnd(6, 12), a: 0.18, p: rnd(TAU) })
      ctx.globalCompositeOperation = 'lighter'
      for (const s of steamP) { s.y -= 0.6; s.x += Math.sin(t * 0.03 + s.p) * 0.5; s.r += 0.15; s.a *= 0.985; ctx.globalAlpha = s.a; dot(ctx, steam, s.x, s.y, s.r) }
      while (steamP.length && steamP[0].a < 0.02) steamP.shift()
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

export function renderR6(theme, animations) {
  const L = (setup, props = {}) => <CanvasLayer animate={animations} setup={setup} {...props} />
  switch (theme) {
    case 'surveillance':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r6-surveillance-sky" />
          {L(surveillanceSetup)}
          <div className="r6-surveillance-vignette" />
        </div>
      )
    case 'contagion':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r6-contagion-sky" />
          {L(contagionSetup)}
          <div className="r6-contagion-vignette" />
        </div>
      )
    case 'fury2014':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r6-fury2014-sky" />
          {L(furySetup)}
          <div className="r6-fury2014-vignette" />
        </div>
      )
    case 'midway':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r6-midway-sky" />
          {L(midwaySetup)}
          <div className="r6-midway-vignette" />
        </div>
      )
    case 'overlord':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r6-overlord-sky" />
          {L(overlordSetup)}
          <div className="r6-overlord-vignette" />
        </div>
      )
    case 'macbeth':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r6-macbeth-sky" />
          {L(macbethSetup)}
          <div className="r6-macbeth-vignette" />
        </div>
      )
    case 'fast':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r6-fast-sky" />
          {L(fastSetup)}
          <div className="r6-fast-vignette" />
        </div>
      )
    case 'super8':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r6-super8-sky" />
          {L(super8Setup)}
          <div className="r6-super8-vignette" />
        </div>
      )
    case 'finaldest':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r6-finaldest-sky" />
          {L(finaldestSetup)}
          <div className="r6-finaldest-vignette" />
        </div>
      )
    case 'getout':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r6-getout-sky" />
          {L(getoutSetup)}
          <div className="r6-getout-vignette" />
        </div>
      )
    default:
      return null
  }
}
