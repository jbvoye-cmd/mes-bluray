import CanvasLayer from '../CanvasLayer'
import { glow, dot, grainLayer } from '../ThemeBackdrop8'
import './r3.css'

// Remaster 2026, lot 3 : Twister, Apocalypse Now, Rencontres du troisième type, Ready Player One, Poudlard,
// Terminator Genisys, Erebor, Godzilla (2014), District 9

const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a))
const TAU = Math.PI * 2
const lerp = (a, b, k) => a + (b - a) * k

/** Canvas hors écran (taille CSS) + son contexte */
function mk(w, h) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h))
  return [c, c.getContext('2d')]
}

/** Tracé d'un polygone en coordonnées locales (échelle k, origine ox/oy) */
function poly(g, pts, ox, oy, k, flip = 1) {
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(ox + x * k * flip, oy + y * k) : g.moveTo(ox + x * k * flip, oy + y * k)))
  g.closePath()
}

// ═════════════ Twister (1996) : supercellule sur l'Oklahoma, tornade EF5, vache volante ═════════════
function cowSprite(S) {
  const [c, g] = mk(S, S * 0.7)
  g.fillStyle = '#0c0f0c'
  g.beginPath(); g.ellipse(S * 0.48, S * 0.3, S * 0.3, S * 0.14, 0, 0, TAU); g.fill() // corps
  g.beginPath(); g.ellipse(S * 0.84, S * 0.22, S * 0.1, S * 0.07, 0.4, 0, TAU); g.fill() // tête
  g.fillRect(S * 0.72, S * 0.12, S * 0.03, S * 0.06); g.fillRect(S * 0.82, S * 0.1, S * 0.03, S * 0.05) // oreilles
  g.lineWidth = S * 0.045; g.strokeStyle = '#0c0f0c'; g.lineCap = 'round'
  for (const [x, dx] of [[0.26, -0.06], [0.36, 0.05], [0.6, -0.04], [0.7, 0.06]]) { g.beginPath(); g.moveTo(S * x, S * 0.36); g.lineTo(S * (x + dx), S * 0.6); g.stroke() }
  g.lineWidth = S * 0.02; g.beginPath(); g.moveTo(S * 0.18, S * 0.26); g.quadraticCurveTo(S * 0.06, S * 0.3, S * 0.08, S * 0.46); g.stroke() // queue
  g.fillStyle = 'rgba(200,205,190,0.35)' // taches claires
  g.beginPath(); g.ellipse(S * 0.42, S * 0.26, S * 0.08, S * 0.05, 0.3, 0, TAU); g.fill()
  g.beginPath(); g.ellipse(S * 0.6, S * 0.34, S * 0.05, S * 0.035, -0.2, 0, TAU); g.fill()
  return c
}

function twisterSetup(ctx, w, h) {
  const land = w > h
  const m = Math.min(w, h)
  const gy = h * (land ? 0.78 : 0.8) // horizon
  const cb = gy * (land ? 0.36 : 0.42) // base des nuages
  const fx0 = w * (land ? 0.74 : 0.7)
  // ── plafond orageux pré-rendu : masses sombres, mamelons éclairés par en dessous, rideau de pluie lointain
  const [sky, s] = mk(w, gy + 6)
  const dark = glow('12,18,15'), mid = glow('40,50,42'), pale = glow('150,165,128'), rainC = glow('90,100,92')
  for (let i = 0; i < 170; i++) { s.globalAlpha = rnd(0.25, 0.55); dot(s, dark, rnd(-0.1, 1.1) * w, rnd(-0.15, 0.95) * cb, rnd(0.08, 0.22) * m) }
  for (let i = 0; i < 80; i++) { // mamelons
    const x = rnd(-0.05, 1.05) * w, y = cb * rnd(0.7, 1.02), r = rnd(0.025, 0.055) * m
    s.globalAlpha = rnd(0.35, 0.6); dot(s, mid, x, y, r)
    s.globalAlpha = rnd(0.04, 0.09); dot(s, pale, x, y + r * 0.55, r * 0.8)
  }
  // nuage-mur : masse basse en rotation, dessinée par-dessus le haut de l'entonnoir
  const WW = m * 0.9, WH = m * 0.36
  const [wall, wg] = mk(WW, WH)
  for (let i = 0; i < 70; i++) { const u = rnd(-1, 1); wg.globalAlpha = rnd(0.4, 0.75) * (1 - Math.abs(u) * 0.5); dot(wg, dark, WW / 2 + u * WW * 0.42, WH * (0.35 + rnd(0.3) * (1 - Math.abs(u) * 0.8)), rnd(0.05, 0.11) * m) }
  for (let i = 0; i < 16; i++) { wg.globalAlpha = rnd(0.08, 0.16); dot(wg, pale, WW / 2 + rnd(-0.35, 0.35) * WW, WH * rnd(0.55, 0.7), rnd(0.02, 0.04) * m) }
  wg.globalAlpha = 1
  // rideau de pluie lointain (côté gauche, sous l'orage)
  s.globalAlpha = 1
  for (let i = 0; i < 240; i++) {
    const x = w * rnd(land ? 0.2 : 0.05, land ? 0.48 : 0.4)
    s.strokeStyle = `rgba(70,82,74,${rnd(0.04, 0.1)})`; s.lineWidth = rnd(1, 3)
    s.beginPath(); s.moveTo(x, cb * rnd(0.95, 1.05)); s.lineTo(x - rnd(5, 25), gy); s.stroke()
  }
  s.globalAlpha = 0.25; for (let i = 0; i < 10; i++) dot(s, rainC, w * rnd(0.22, 0.45), lerp(cb, gy, rnd(0.3, 0.9)), m * 0.12)
  s.globalAlpha = 1
  // ── sol : plaine, route qui file vers l'horizon, poteaux, ferme
  const vx = w * (land ? 0.56 : 0.6), bx = w * (land ? 0.36 : 0.3)
  const road = (u) => { const p = (1 - u) * (1 - u); return { x: lerp(vx, bx, p), y: gy + (h - gy) * p, hw: p * w * (land ? 0.11 : 0.22) + 0.8, p } }
  const go = m * 0.15 // marge au-dessus de l'horizon (ferme, poteaux)
  const [gnd, g] = mk(w, h - gy + 2 + go)
  g.translate(0, go)
  const gg = g.createLinearGradient(0, 0, 0, h - gy)
  gg.addColorStop(0, '#2c3424'); gg.addColorStop(0.25, '#161b13'); gg.addColorStop(1, '#050605')
  g.fillStyle = gg; g.fillRect(0, 0, w, h - gy + 2)
  g.strokeStyle = 'rgba(150,160,110,0.05)'; g.lineWidth = 1 // sillons du champ
  for (let i = -40; i < 40; i++) { g.beginPath(); g.moveTo(vx, 0); g.lineTo(vx + i * w * 0.06, h - gy); g.stroke() }
  g.fillStyle = 'rgba(14,16,11,0.9)' // haies au loin
  for (let x = 0; x < w; x += rnd(6, 20)) { const hh = rnd(1, 4); g.fillRect(x, -hh + 1, rnd(4, 14), hh) }
  g.beginPath() // route de terre
  for (let u = 0; u <= 1.001; u += 0.05) { const r = road(u); g.lineTo(r.x - r.hw, r.y - gy) }
  for (let u = 1; u >= -0.001; u -= 0.05) { const r = road(u); g.lineTo(r.x + r.hw, r.y - gy) }
  g.fillStyle = '#2a271d'; g.fill()
  g.strokeStyle = 'rgba(190,175,130,0.12)'; g.stroke()
  // poteaux électriques et fils qui pendent
  const poles = [0.04, 0.3, 0.5, 0.64, 0.74, 0.82, 0.88].map((u) => { const r = road(u); return { x: r.x + r.hw * 1.6 + 6 * r.p, y: r.y - gy, H: 4 + r.p * h * 0.22 } })
  g.strokeStyle = '#070807'; g.fillStyle = '#070807'
  poles.forEach((P, i) => {
    g.lineWidth = Math.max(1, P.H * 0.035); g.beginPath(); g.moveTo(P.x, P.y); g.lineTo(P.x, P.y - P.H); g.stroke()
    g.fillRect(P.x - P.H * 0.16, P.y - P.H * 0.92, P.H * 0.32, Math.max(1, P.H * 0.03))
    const Q = poles[i + 1]
    if (Q) for (const o of [-0.14, 0.14]) { g.lineWidth = 0.8; g.beginPath(); g.moveTo(P.x + P.H * o, P.y - P.H * 0.92); g.quadraticCurveTo((P.x + Q.x) / 2, (P.y - P.H * 0.92 + Q.y - Q.H * 0.92) / 2 + P.H * 0.08, Q.x + Q.H * o, Q.y - Q.H * 0.92); g.stroke() }
  })
  // ferme : grange, silo, éolienne de pompage
  const fm = land ? w * 0.08 : w * 0.06, hs = m * 0.06
  g.fillStyle = '#080a08'
  g.fillRect(fm, -hs * 0.55, hs * 1.1, hs * 0.56)
  g.beginPath(); g.moveTo(fm - hs * 0.08, -hs * 0.55); g.lineTo(fm + hs * 0.2, -hs * 0.9); g.lineTo(fm + hs * 0.9, -hs * 0.9); g.lineTo(fm + hs * 1.18, -hs * 0.55); g.fill()
  g.fillRect(fm + hs * 1.25, -hs * 1.1, hs * 0.3, hs * 1.11); g.beginPath(); g.arc(fm + hs * 1.4, -hs * 1.1, hs * 0.15, Math.PI, 0); g.fill()
  g.fillStyle = 'rgba(255,190,110,0.5)'; g.fillRect(fm + hs * 0.2, -hs * 0.35, hs * 0.08, hs * 0.08) // fenêtre allumée
  const mill = { x: fm + hs * 2.2, y: gy - hs * 1.6, r: hs * 0.34 }
  g.strokeStyle = '#080a08'; g.lineWidth = 1.2
  g.beginPath(); g.moveTo(mill.x - hs * 0.22, 0); g.lineTo(mill.x, -hs * 1.6); g.lineTo(mill.x + hs * 0.22, 0)
  for (let k = 0.25; k < 1; k += 0.25) { g.moveTo(mill.x - hs * 0.22 * (1 - k), -hs * 1.6 * k); g.lineTo(mill.x + hs * 0.22 * (1 - k), -hs * 1.6 * k) }
  g.stroke()
  // ── entonnoir : profil, dégradé vertical créé une fois
  const rT = m * (land ? 0.2 : 0.22), rB = m * 0.018
  const fill = ctx.createLinearGradient(0, cb - m * 0.02, 0, gy)
  fill.addColorStop(0, 'rgba(6,8,7,0)'); fill.addColorStop(0.1, 'rgba(6,8,7,0.97)'); fill.addColorStop(0.4, 'rgba(14,18,15,0.97)'); fill.addColorStop(0.8, 'rgba(40,42,34,0.94)'); fill.addColorStop(1, 'rgba(95,88,68,0.75)')
  const N = 34
  const xs = new Float32Array(N + 1), ys = new Float32Array(N + 1), rs = new Float32Array(N + 1)
  const dust = glow('120,108,82'), flashG = glow('210,235,225'), white = glow('240,250,255'), head = glow('255,236,170'), tail = glow('255,40,30')
  const debris = Array.from({ length: 80 }, () => ({ a: rnd(TAU), R: rnd(0.4, 1.3), hh: rnd(0.5), v: rnd(0.05, 0.12), sz: rnd(1.5, 4.5) }))
  const scud = Array.from({ length: 9 }, () => ({ x: rnd(w), y: cb * rnd(0.95, 1.15), r: rnd(0.04, 0.08) * m, v: rnd(0.6, 1.4) }))
  const rain = Array.from({ length: 110 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(10, 16), l: rnd(10, 22) }))
  const blades = Array.from({ length: land ? 140 : 80 }, () => ({ x: rnd(w), hgt: rnd(0.03, 0.1) * m * (land ? 1 : 1.2), p: rnd(TAU) }))
  const cow = { on: false, a: 0, hh: 0, spr: cowSprite(m * 0.05), rot: 0 }
  const grain = grainLayer(0.06, false)
  let t = 0, bolt = null, nextBolt = 70, truck = { u: 0, wait: 30 }, nextCow = 260
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(sky, 0, 0)
      // nuages bas qui filent vers la tornade (aspiration)
      const fx = fx0 + Math.sin(t * 0.004) * m * 0.05
      for (const c of scud) {
        c.x += (fx > c.x ? 1 : -1) * c.v; c.y += Math.sin(t * 0.02 + c.r) * 0.1
        if (Math.abs(c.x - fx) < rT * 0.5) { c.x = Math.random() < 0.5 ? -c.r : w + c.r; c.y = cb * rnd(0.95, 1.15) }
        ctx.globalAlpha = 0.5; dot(ctx, dark, c.x, c.y, c.r)
      }
      ctx.globalAlpha = 1
      // éclair dans l'orage (lueur locale + foudre au sol)
      if (!bolt && --nextBolt <= 0) {
        const x0 = w * rnd(land ? 0.28 : 0.12, land ? 0.52 : 0.45)
        const pts = [[x0, cb]]; let x = x0, y = cb
        while (y < gy) { y += rnd(8, 22); x += rnd(-14, 14); pts.push([x, Math.min(y, gy)]) }
        bolt = { pts, l: 9, cx: x0 }
      }
      if (bolt) {
        const k = bolt.l / 9
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.45 * k; dot(ctx, flashG, bolt.cx, cb * 0.75, m * 0.45)
        if (bolt.l > 3 || bolt.l === 2) {
          for (const [lw, a] of [[6, 0.15], [1.6, 0.9]]) {
            ctx.strokeStyle = `rgba(230,245,255,${a})`; ctx.lineWidth = lw
            ctx.beginPath(); bolt.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke()
          }
        }
        ctx.globalAlpha = 0.05 * k; ctx.fillStyle = '#e6f5ec'; ctx.fillRect(0, 0, w, h)
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        if (--bolt.l <= 0) { bolt = null; nextBolt = Math.round(rnd(110, 240)) }
      }
      // ── l'entonnoir : profil ondulant, base qui serpente
      const lean = Math.sin(t * 0.006) * m * 0.07
      for (let i = 0; i <= N; i++) {
        const k = i / N
        ys[i] = cb - m * 0.02 + (gy + 2 - cb + m * 0.02) * k
        rs[i] = (rB + (rT - rB) * Math.pow(1 - k, 3.6)) * (1 + Math.sin(k * 10 - t * 0.09) * 0.06 + Math.sin(k * 31 + t * 0.05) * 0.03)
        xs[i] = fx + Math.sin(t * 0.013 + k * 2.4) * m * 0.025 * k + k * k * lean
      }
      // gaine extérieure translucide (poussière et condensation)
      ctx.beginPath()
      for (let i = 0; i <= N; i++) ctx.lineTo(xs[i] - rs[i] * 1.35 - m * 0.006, ys[i])
      for (let i = N; i >= 0; i--) ctx.lineTo(xs[i] + rs[i] * 1.35 + m * 0.006, ys[i])
      ctx.globalAlpha = 0.35; ctx.fillStyle = fill; ctx.fill(); ctx.globalAlpha = 1
      ctx.beginPath()
      for (let i = 0; i <= N; i++) ctx.lineTo(xs[i] - rs[i], ys[i])
      for (let i = N; i >= 0; i--) ctx.lineTo(xs[i] + rs[i], ys[i])
      ctx.fillStyle = fill; ctx.fill()
      // ombre côté droit, lumière d'horizon sur le flanc gauche
      ctx.beginPath()
      for (let i = 3; i <= N; i++) ctx.lineTo(xs[i] + rs[i] * 0.25, ys[i])
      for (let i = N; i >= 3; i--) ctx.lineTo(xs[i] + rs[i], ys[i])
      ctx.fillStyle = 'rgba(5,7,6,0.4)'; ctx.fill()
      ctx.strokeStyle = 'rgba(200,205,165,0.22)'; ctx.lineWidth = 2
      ctx.beginPath(); for (let i = 4; i <= N; i++) ctx.lineTo(xs[i] - rs[i] * 0.92, ys[i]); ctx.stroke()
      // bandes de rotation (face avant seulement)
      for (let b = 0; b < 10; b++) {
        ctx.strokeStyle = b % 2 ? 'rgba(185,190,160,1)' : 'rgba(6,8,6,1)'; ctx.lineWidth = b % 3 ? 1.3 : 2.6
        for (let i = 4; i <= N; i++) {
          const a0 = t * 0.12 + b * 0.63 + i * 0.32, a1 = a0 - 0.32
          const c0 = Math.cos(a0)
          if (c0 < 0.1) continue
          ctx.globalAlpha = c0 * (b % 2 ? 0.2 : 0.38)
          ctx.beginPath(); ctx.moveTo(xs[i - 1] + rs[i - 1] * Math.sin(a1), ys[i - 1]); ctx.lineTo(xs[i] + rs[i] * Math.sin(a0), ys[i]); ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
      ctx.drawImage(wall, xs[0] - WW / 2, cb - WH * 0.5)
      // nuage de débris à la base
      const bxx = xs[N]
      for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.28; dot(ctx, dust, bxx + Math.sin(t * 0.05 + i * 1.7) * m * 0.05, gy - m * (0.01 + i * 0.012), m * (0.06 + i * 0.012)) }
      ctx.globalAlpha = 1
      ctx.drawImage(gnd, 0, gy - go)
      for (const d of debris) {
        d.a += d.v * (1.3 - d.hh); d.hh += 0.0016
        if (d.hh > 0.7) { d.hh = 0; d.a = rnd(TAU) }
        const i = Math.round(N * (1 - d.hh * 0.55))
        const rad = (rB * 2.5 + d.hh * m * 0.1) * d.R
        const x = xs[i] + Math.cos(d.a) * rad, y = ys[i] + Math.sin(d.a) * rad * 0.22
        ctx.fillStyle = Math.sin(d.a) > 0 ? 'rgba(20,20,15,0.9)' : 'rgba(60,60,48,0.5)'
        ctx.fillRect(x, y, d.sz, d.sz * 0.55)
      }
      // la vache volante
      if (!cow.on && --nextCow <= 0) Object.assign(cow, { on: true, a: 0, hh: 0.05 })
      if (cow.on) {
        cow.a += 0.07; cow.hh += 0.0022; cow.rot += 0.05
        const i = Math.round(N * (1 - Math.min(0.9, cow.hh)))
        const rad = rs[i] * 1.4 + m * 0.03
        const x = xs[i] + Math.cos(cow.a) * rad, y = ys[i] + Math.sin(cow.a) * rad * 0.25
        const sc = 0.75 + 0.25 * Math.sin(cow.a)
        ctx.save(); ctx.translate(x, y); ctx.rotate(cow.rot); ctx.scale(sc, sc)
        ctx.globalAlpha = Math.min(1, (0.9 - cow.hh) * 4); ctx.drawImage(cow.spr, -cow.spr.width / 2, -cow.spr.height / 2); ctx.restore()
        ctx.globalAlpha = 1
        if (cow.hh > 0.9) { cow.on = false; nextCow = Math.round(rnd(500, 800)) }
      }
      // éolienne qui s'emballe
      ctx.strokeStyle = '#080a08'; ctx.lineWidth = 1.6
      ctx.beginPath()
      for (let i = 0; i < 8; i++) { const a = t * 0.35 + (i * TAU) / 8; ctx.moveTo(mill.x, mill.y); ctx.lineTo(mill.x + Math.cos(a) * mill.r, mill.y + Math.sin(a) * mill.r) }
      ctx.stroke()
      // pick-up des chasseurs de tornades qui file vers l'horizon
      if (truck.wait > 0) truck.wait--
      else {
        truck.u += 0.0028
        const r = road(Math.min(0.97, truck.u)), sc = 0.12 + r.p * 0.9
        const tw = m * 0.07 * sc, th = tw * 0.55, tx = r.x + r.hw * 0.3, ty = r.y
        for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.22 * sc; dot(ctx, dust, tx + rnd(-tw, tw) * 0.6, ty - th * 0.3 + i * th * 0.2, tw * (0.8 + i * 0.4)) }
        ctx.globalAlpha = 1; ctx.fillStyle = '#0a0b09'
        ctx.fillRect(tx - tw / 2, ty - th, tw, th * 0.85); ctx.fillRect(tx - tw * 0.32, ty - th * 1.45, tw * 0.64, th * 0.5) // benne + cabine
        ctx.fillStyle = 'rgba(160,190,200,0.2)'; ctx.fillRect(tx - tw * 0.26, ty - th * 1.38, tw * 0.52, th * 0.3)
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.9; dot(ctx, tail, tx - tw * 0.42, ty - th * 0.55, tw * 0.22); dot(ctx, tail, tx + tw * 0.42, ty - th * 0.55, tw * 0.22)
        if (t % 16 < 8) { ctx.globalAlpha = 0.7; dot(ctx, head, tx, ty - th * 1.5, tw * 0.25) } // gyrophare
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        if (truck.u >= 0.97) truck = { u: 0, wait: Math.round(rnd(120, 300)) }
      }
      // pluie oblique
      ctx.strokeStyle = 'rgba(190,205,195,0.16)'; ctx.lineWidth = 1
      ctx.beginPath()
      for (const r of rain) {
        r.y += r.v; r.x -= r.v * 0.3
        if (r.y > h) { r.y = -r.l; r.x = rnd(w * 1.2) }
        ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + r.l * 0.3, r.y - r.l)
      }
      ctx.stroke()
      // blés du premier plan, couchés par les rafales
      const gust = 0.5 + 0.5 * Math.sin(t * 0.02)
      ctx.strokeStyle = '#040504'; ctx.lineWidth = 1.6
      ctx.beginPath()
      for (const b of blades) {
        const bend = (0.25 + gust * 0.5 + Math.sin(t * 0.08 + b.p) * 0.12) * b.hgt
        ctx.moveTo(b.x, h); ctx.quadraticCurveTo(b.x + bend * 0.3, h - b.hgt * 0.6, b.x + bend, h - b.hgt + bend * 0.25)
      }
      ctx.stroke()
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Apocalypse Now : soleil couchant, Huey en formation, napalm sur la jungle, rivière ═════════════
function drawHuey(g, x, y, s, t, ph, col) {
  g.save(); g.translate(x, y); g.rotate(0.09); g.scale(s, s)
  g.fillStyle = col; g.strokeStyle = col
  g.beginPath()
  g.moveTo(0.42, 0.06)
  g.bezierCurveTo(0.52, 0.0, 0.5, -0.15, 0.36, -0.17)
  g.lineTo(0.06, -0.21); g.lineTo(-0.12, -0.17); g.lineTo(-0.22, -0.07)
  g.lineTo(-0.86, -0.08); g.lineTo(-0.93, -0.28); g.lineTo(-0.99, -0.28); g.lineTo(-0.96, -0.02)
  g.lineTo(-0.22, 0.04); g.lineTo(-0.12, 0.13); g.lineTo(0.3, 0.13)
  g.closePath(); g.fill()
  g.fillRect(0.0, -0.27, 0.05, 0.07) // mât rotor
  g.lineWidth = 0.025 // patins
  g.beginPath(); g.moveTo(-0.18, 0.24); g.lineTo(0.38, 0.24); g.quadraticCurveTo(0.44, 0.24, 0.45, 0.2)
  g.moveTo(-0.05, 0.13); g.lineTo(-0.08, 0.24); g.moveTo(0.22, 0.13); g.lineTo(0.2, 0.24); g.stroke()
  // rotor principal : deux pales vues de côté, longueur apparente qui varie
  const a = t * 0.9 + ph
  g.lineWidth = 0.03
  g.beginPath(); g.moveTo(0.025 - Math.cos(a) * 1.05, -0.28); g.lineTo(0.025 + Math.cos(a) * 1.05, -0.28)
  g.moveTo(0.025 - Math.sin(a) * 1.05, -0.28); g.lineTo(0.025 + Math.sin(a) * 1.05, -0.28); g.stroke()
  g.globalAlpha *= 0.25; g.beginPath(); g.ellipse(0.025, -0.28, 1.05, 0.03, 0, 0, TAU); g.fill()
  g.beginPath(); g.arc(-0.95, -0.2, 0.09, 0, TAU); g.fill() // rotor de queue
  g.restore()
}

function palm(g, x, y, H, lean, col, sway = 0, seed = 1) {
  const sr = (i) => { const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v) } // aléa reproductible
  g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'
  const tx = x + lean * H, ty = y - H
  g.lineWidth = Math.max(1.5, H * 0.03)
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * H * 0.1, y - H * 0.55, tx, ty); g.stroke()
  const n = 7 + Math.floor(sr(0) * 4)
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (sr(i + 1) * 2 - 1) * 1.7 + Math.sin(sway + i) * 0.04 // direction de la palme
    const L = H * (0.32 + sr(i + 9) * 0.25)
    const droop = 0.25 + Math.abs(Math.cos(a)) * 0.6 // les palmes latérales retombent plus
    const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.55 + L * droop + Math.sin(sway * 1.3 + i) * L * 0.03
    const mx = tx + Math.cos(a) * L * 0.55, my = ty + Math.sin(a) * L * 0.6 - L * 0.12
    g.lineWidth = Math.max(1, H * 0.016)
    g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(mx, my, ex, ey); g.stroke()
    // folioles qui pendent le long de la nervure
    g.lineWidth = Math.max(0.6, H * 0.007)
    g.beginPath()
    for (let k = 0.15; k < 0.98; k += 0.07) {
      const px = (1 - k) * (1 - k) * tx + 2 * (1 - k) * k * mx + k * k * ex, py = (1 - k) * (1 - k) * ty + 2 * (1 - k) * k * my + k * k * ey
      const fl = H * 0.07 * (1 - k * 0.7)
      g.moveTo(px, py); g.lineTo(px + Math.cos(a) * fl * 0.4 - fl * 0.25, py + fl)
      g.moveTo(px, py); g.lineTo(px + Math.cos(a) * fl * 0.4 + fl * 0.25, py + fl)
    }
    g.stroke()
  }
  g.beginPath(); g.arc(tx, ty + H * 0.02, H * 0.025, 0, TAU); g.fill() // noix de coco
}

function apocalypseSetup(ctx, w, h) {
  const land = w > h
  const m = Math.min(w, h)
  const hy = h * (land ? 0.66 : 0.64) // ligne de la jungle
  const sx = w * (land ? 0.63 : 0.6), sr = m * (land ? 0.27 : 0.33), sy = hy - sr * 0.35
  // soleil pré-rendu
  const [sun, sg] = mk(sr * 2, sr * 2)
  const sgr = sg.createRadialGradient(sr, sr, 0, sr, sr, sr)
  sgr.addColorStop(0, '#fff6d6'); sgr.addColorStop(0.35, '#ffd27a'); sgr.addColorStop(0.75, '#ff8a22'); sgr.addColorStop(0.97, '#f05a10'); sgr.addColorStop(1, 'rgba(240,90,16,0)')
  sg.fillStyle = sgr; sg.beginPath(); sg.arc(sr, sr, sr, 0, TAU); sg.fill()
  // jungle : plan lointain brumeux, plan moyen, reflet dans la rivière
  const [jung, jg] = mk(w, h - hy + m * 0.3)
  const jy = m * 0.3 // ligne de la jungle dans ce canvas
  const layer = (col, base, amp, pal, hgt) => {
    jg.fillStyle = col
    jg.beginPath(); jg.moveTo(0, jy + base)
    for (let x = 0; x <= w + 10; x += 6) jg.lineTo(x, jy + base - amp * (0.5 + 0.5 * Math.sin(x * 0.02) * Math.sin(x * 0.007 + base)) - rnd(amp * 0.3))
    jg.lineTo(w, jg.canvas.height); jg.lineTo(0, jg.canvas.height); jg.fill()
    for (let i = 0; i < pal; i++) palm(jg, rnd(w), jy + base - amp * 0.4, hgt * rnd(0.6, 1.4), rnd(-0.2, 0.2), col, 0, rnd(100))
  }
  layer('#7a2a0e', -m * 0.035, m * 0.05, land ? 10 : 6, m * 0.12)
  layer('#3c1206', -m * 0.008, m * 0.035, land ? 14 : 8, m * 0.15)
  layer('#160603', m * 0.012, m * 0.02, land ? 6 : 4, m * 0.18)
  // rivière : eau sombre + reflet inversé de la jungle
  const [riv, rg] = mk(w, h - hy)
  const wg = rg.createLinearGradient(0, 0, 0, h - hy)
  wg.addColorStop(0, '#5a1e08'); wg.addColorStop(0.4, '#2a0c04'); wg.addColorStop(1, '#0d0402')
  rg.fillStyle = wg; rg.fillRect(0, 0, w, h - hy)
  rg.save(); rg.globalAlpha = 0.5; rg.translate(0, m * 0.02 * 2 + 4); rg.scale(1, -0.6); rg.drawImage(jung, 0, -jy - m * 0.02); rg.restore()
  rg.fillStyle = '#0d0502' // berge du premier plan
  rg.beginPath(); rg.moveTo(0, h - hy)
  for (let x = 0; x <= w; x += 8) rg.lineTo(x, (h - hy) * (0.82 + 0.08 * Math.sin(x * 0.01)) - rnd(4))
  rg.lineTo(w, h - hy); rg.fill()
  const halo = glow('255,140,40'), fire = glow('255,150,40'), core = glow('255,240,190'), smoke = glow('30,10,4'), ember = glow('255,170,70')
  const helis = Array.from({ length: land ? 7 : 5 }, (_, i) => ({ x: rnd(w), y: h * rnd(0.26, 0.52), s: m * rnd(0.04, 0.09) * (i === 0 ? 1.6 : 1), ph: rnd(TAU) }))
  helis.sort((a, b) => a.s - b.s)
  const embers = Array.from({ length: 50 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.3, 0.9), p: rnd(TAU) }))
  const glints = Array.from({ length: 34 }, () => ({ dy: rnd(0.02, 0.5), p: rnd(TAU), wd: rnd(0.2, 1) }))
  let balls = [], smokes = [], nap = null, nextNap = 120, t = 0
  const boat = { x: w * 0.9, v: -0.25 }
  const grain = grainLayer(0.08, true)
  const fronds = [[w * (land ? 0.95 : 0.98), h * 1.02, m * (land ? 0.55 : 0.45), -0.22, 3.1], [w * (land ? 0.02 : -0.04), h * 1.02, m * 0.42, 0.18, 7.7]]
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      // halo et disque du soleil, bandes de brume qui le barrent
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.45 + 0.04 * Math.sin(t * 0.02); dot(ctx, halo, sx, sy, sr * 3.2)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 0.92; ctx.drawImage(sun, sx - sr, sy - sr)
      for (let i = 0; i < 6; i++) {
        const by = sy - sr * 0.8 + i * sr * 0.3 + Math.sin(t * 0.004 + i) * sr * 0.05
        ctx.globalAlpha = 0.12 + 0.05 * Math.sin(t * 0.01 + i * 2)
        ctx.fillStyle = '#8a2a08'; ctx.fillRect(sx - sr * 1.6 + ((t * 0.2 + i * 70) % 60) - 30, by, sr * 3.2, sr * (0.04 + (i % 3) * 0.025))
      }
      ctx.globalAlpha = 1
      // hélicoptères en formation (les plus petits d'abord)
      for (const H of helis) {
        H.x += H.s * 0.012
        if (H.x > w + H.s * 1.5) { H.x = -H.s * 1.5 - rnd(w * 0.3); H.y = h * rnd(0.26, 0.52) }
        const near = H.s / (m * 0.14)
        drawHuey(ctx, H.x, H.y + Math.sin(t * 0.04 + H.ph) * H.s * 0.04, H.s, t, H.ph, near > 0.6 ? '#1a0602' : '#4a1606')
      }
      // fumées du napalm (derrière la jungle) puis la jungle elle-même
      for (const p of smokes) { p.y -= p.v; p.x += 0.15; p.r += 0.12; p.a *= 0.997; ctx.globalAlpha = p.a; dot(ctx, smoke, p.x, p.y, p.r) }
      smokes = smokes.filter((p) => p.a > 0.02 && p.y > -p.r)
      ctx.globalAlpha = 1
      // napalm : chapelet de boules de feu le long de la jungle
      if (!nap && --nextNap <= 0) nap = { x: w * rnd(land ? 0.1 : 0.05, land ? 0.3 : 0.2), n: 0, k: 0 }
      if (nap) {
        if (nap.k++ % 5 === 0 && nap.n < 11) { balls.push({ x: nap.x + nap.n * w * (land ? 0.04 : 0.07), a: 0 }); nap.n++ }
        if (nap.n >= 11 && balls.length === 0) { nap = null; nextNap = Math.round(rnd(260, 420)) }
      }
      ctx.globalCompositeOperation = 'lighter'
      for (const b of balls) {
        b.a++
        const k = b.a / 70, r = m * (0.03 + k * 0.09)
        ctx.globalAlpha = (1 - k) * 0.9; dot(ctx, fire, b.x, hy - r * 0.45, r * 1.6)
        ctx.globalAlpha = (1 - k) ** 2 * 0.8; dot(ctx, core, b.x, hy - r * 0.3, r * 0.7)
        if (b.a % 4 === 0 && smokes.length < 120) smokes.push({ x: b.x + rnd(-r, r) * 0.5, y: hy - r * 0.9, r: r * 0.6, v: rnd(0.4, 0.9), a: 0.45 })
      }
      const glowAll = balls.reduce((s, b) => s + (1 - b.a / 70), 0)
      balls = balls.filter((b) => b.a < 70)
      if (glowAll > 0) { ctx.globalAlpha = Math.min(0.06, glowAll * 0.008); ctx.fillStyle = '#ff9a40'; ctx.fillRect(0, 0, w, h) }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(jung, 0, hy - jy)
      ctx.drawImage(riv, 0, hy)
      // reflet du soleil qui scintille sur l'eau
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = '#ffb060'
      for (const gl of glints) {
        const y = hy + gl.dy * (h - hy) * 0.8 + 3, ww = sr * gl.wd * (0.6 + 0.4 * Math.sin(t * 0.05 + gl.p)) * (1 - gl.dy)
        ctx.globalAlpha = 0.18 + 0.15 * Math.sin(t * 0.09 + gl.p)
        ctx.fillRect(sx - ww / 2 + Math.sin(t * 0.03 + gl.p) * 6, y, ww, 1.5)
      }
      for (const b of balls) { ctx.globalAlpha = 0.25 * (1 - b.a / 70); ctx.fillRect(b.x - m * 0.02, hy + 6, m * 0.04, (h - hy) * 0.4) }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // patrouilleur qui remonte le fleuve, sillage en V
      boat.x += boat.v; if (boat.x < -m * 0.2) boat.x = w + m * 0.2
      const by = hy + (h - hy) * 0.32, bs = m * 0.07
      ctx.strokeStyle = 'rgba(255,170,90,0.25)'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(boat.x - bs * 0.5, by + bs * 0.08); ctx.lineTo(boat.x + bs * 2.2, by - bs * 0.05); ctx.moveTo(boat.x - bs * 0.5, by + bs * 0.12); ctx.lineTo(boat.x + bs * 2.2, by + bs * 0.35); ctx.stroke()
      ctx.fillStyle = '#0d0402'
      ctx.beginPath(); ctx.moveTo(boat.x - bs * 0.55, by); ctx.lineTo(boat.x + bs * 0.5, by - bs * 0.06); ctx.lineTo(boat.x + bs * 0.45, by + bs * 0.12); ctx.lineTo(boat.x - bs * 0.45, by + bs * 0.12); ctx.fill()
      ctx.fillRect(boat.x - bs * 0.15, by - bs * 0.2, bs * 0.3, bs * 0.16); ctx.fillRect(boat.x - bs * 0.2, by - bs * 0.24, bs * 0.42, bs * 0.04) // cabine + auvent
      ctx.fillRect(boat.x - bs * 0.45, by - bs * 0.14, bs * 0.08, bs * 0.1); ctx.fillRect(boat.x + bs * 0.05, by - bs * 0.38, bs * 0.02, bs * 0.16) // tourelle, mât
      // palmiers du premier plan qui se balancent
      for (const [x, y, H, l, sd] of fronds) palm(ctx, x, y, H, l, '#080201', t * 0.02, sd)
      // braises
      ctx.globalCompositeOperation = 'lighter'
      for (const e of embers) {
        e.y -= e.v; e.x += Math.sin(t * 0.03 + e.p) * 0.5
        if (e.y < 0) { e.y = h; e.x = rnd(w) }
        ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 0.2 + e.p); dot(ctx, ember, e.x, e.y, 2.4)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Rencontres du troisième type : Devils Tower, le vaisseau mère, les cinq notes ═════════════
function encountersSetup(ctx, w, h) {
  const land = w > h
  const m = Math.min(w, h)
  const gy = h * 0.8
  const tx = w * (land ? 0.7 : 0.68), ty = h * (land ? 0.42 : 0.56), tb = m * (land ? 0.26 : 0.34), tt = m * (land ? 0.09 : 0.11)
  const fy = gy - m * 0.08 // pied des colonnes
  // (le champ d'étoiles fixe est dans le CSS du ciel ; ici seulement celles qui scintillent)
  // Devils Tower : flancs concaves, sommet plat, colonnes, éboulis boisés
  const tTop = Math.max(0, ty - m * 0.05) // la tour est recadrée sous son sommet
  const [tower, tg] = mk(w, h - tTop)
  tg.translate(0, -tTop)
  const cbw = tt * 1.45 // demi-largeur au pied des colonnes
  const towerPath = (g) => {
    g.beginPath()
    g.moveTo(tx - tb * 2.3, gy + 2)
    g.bezierCurveTo(tx - tb * 1.3, gy - m * 0.02, tx - cbw * 1.5, fy + m * 0.01, tx - cbw * 1.12, fy - m * 0.004) // éboulis
    g.bezierCurveTo(tx - cbw * 1.02, lerp(fy, ty, 0.45), tx - tt * 1.08, lerp(fy, ty, 0.85), tx - tt, ty + m * 0.006) // flanc presque vertical
    g.quadraticCurveTo(tx - tt * 0.3, ty - m * 0.008, tx + tt * 0.2, ty - m * 0.004)
    g.lineTo(tx + tt * 0.55, ty + m * 0.002); g.quadraticCurveTo(tx + tt * 0.85, ty - m * 0.004, tx + tt, ty + m * 0.006)
    g.bezierCurveTo(tx + tt * 1.08, lerp(fy, ty, 0.85), tx + cbw * 1.02, lerp(fy, ty, 0.45), tx + cbw * 1.12, fy - m * 0.004)
    g.bezierCurveTo(tx + cbw * 1.5, fy + m * 0.01, tx + tb * 1.3, gy - m * 0.02, tx + tb * 2.3, gy + 2)
    g.closePath()
  }
  towerPath(tg); tg.fillStyle = '#04060d'; tg.fill()
  tg.save(); towerPath(tg); tg.clip()
  for (let k = -1; k <= 1.001; k += 0.028) { // colonnes basaltiques
    const x0 = tx + k * tt, x1 = tx + k * cbw * 1.1
    tg.strokeStyle = Math.round(k * 36) % 2 ? `rgba(120,150,220,${0.06 + 0.08 * Math.max(0, k)})` : 'rgba(0,0,0,0.55)'; tg.lineWidth = rnd(1, 2.6)
    tg.beginPath(); tg.moveTo(x0, ty - 4); tg.bezierCurveTo(x0 + k * 2, lerp(ty, fy, 0.5), x1, lerp(ty, fy, 0.8), x1 + k * cbw * 0.25, fy + m * 0.02); tg.stroke()
    if (Math.random() < 0.4) { tg.fillStyle = 'rgba(0,0,0,0.5)'; tg.fillRect(lerp(x0, x1, 0.5), lerp(ty, fy, rnd(0.2, 0.9)), 3, 2) } // cassures horizontales
  }
  const rim = tg.createLinearGradient(0, ty, 0, ty + (fy - ty) * 0.5) // lumière du vaisseau sur le sommet
  rim.addColorStop(0, 'rgba(170,210,255,0.35)'); rim.addColorStop(1, 'rgba(170,210,255,0)')
  tg.fillStyle = rim; tg.fillRect(tx - tb, ty - 4, tb * 2, (fy - ty) * 0.5)
  const side = tg.createLinearGradient(tx - tb, 0, tx + tb, 0)
  side.addColorStop(0, 'rgba(0,0,0,0.45)'); side.addColorStop(0.55, 'rgba(0,0,0,0)'); side.addColorStop(1, 'rgba(90,120,200,0.08)')
  tg.fillStyle = side; tg.fillRect(tx - tb * 2.2, ty - 4, tb * 4.4, gy - ty + 8)
  tg.restore()
  tg.strokeStyle = 'rgba(190,220,255,0.55)'; tg.lineWidth = 1.2 // liseré du plateau sommital
  tg.beginPath(); tg.moveTo(tx - tt, ty + m * 0.006); tg.quadraticCurveTo(tx, ty - m * 0.012, tx + tt, ty + m * 0.004); tg.stroke()
  tg.fillStyle = '#02030a' // pins sur les éboulis
  for (let i = 0; i < 160; i++) {
    const u = rnd(-1, 1), x = tx + u * tb * 2.1, base = gy + 2 - (1 - Math.abs(u)) * m * 0.07 * rnd(0.2, 1.1), s = rnd(4, 11) * (m / 800)
    tg.beginPath(); tg.moveTo(x - s * 0.5, base); tg.lineTo(x, base - s * 2.2); tg.lineTo(x + s * 0.5, base); tg.fill()
  }
  const gg = tg.createLinearGradient(0, gy, 0, h) // plaine
  gg.addColorStop(0, '#060a16'); gg.addColorStop(1, '#010206')
  tg.fillStyle = gg; tg.fillRect(0, gy, w, h - gy)
  // anneau de nuages qui tourne au-dessus de la tour (vu à plat), pré-rendu à mi-résolution
  const R = Math.max(w, h) * (land ? 0.5 : 0.65)
  const [ring, rgx] = mk(R, R)
  rgx.scale(0.5, 0.5)
  const cl = glow('70,92,140'), clLit = glow('170,200,240')
  for (let i = 0; i < 230; i++) {
    const a = rnd(TAU), d = R * Math.sqrt(rnd(0.08, 0.92)), arm = Math.sin(a * 3 + d * 0.01)
    rgx.globalAlpha = rnd(0.14, 0.34) * (0.6 + 0.4 * arm); dot(rgx, cl, R + Math.cos(a) * d, R + Math.sin(a) * d, rnd(0.06, 0.16) * R)
    if (d < R * 0.5) { rgx.globalAlpha = rnd(0.06, 0.16); dot(rgx, clLit, R + Math.cos(a) * d, R + Math.sin(a) * d, rnd(0.04, 0.1) * R) }
  }
  // vaisseau mère : dôme sombre semé de lumières, dessous en cité lumineuse
  const SW = m * (land ? 1.0 : 0.95), SH = SW * 0.42
  const [ship, sh] = mk(SW, SH)
  const scx = SW / 2, scy = SH * 0.6
  sh.fillStyle = '#070a16'
  sh.beginPath(); sh.ellipse(scx, scy, SW * 0.48, SH * 0.3, 0, Math.PI, TAU); sh.fill() // dôme aplati
  sh.beginPath(); sh.ellipse(scx, scy - SH * 0.26, SW * 0.2, SH * 0.12, 0, Math.PI, TAU); sh.fill() // superstructure
  sh.fillStyle = '#0d1328'
  sh.beginPath(); sh.ellipse(scx, scy, SW * 0.5, SH * 0.1, 0, 0, TAU); sh.fill() // anneau du bord
  sh.strokeStyle = '#070a16'; sh.lineWidth = 1.2
  for (let i = 0; i < 40; i++) { // antennes et tourelles
    const x = scx + rnd(-0.4, 0.4) * SW, top = scy - SH * 0.3 * Math.sqrt(Math.max(0, 1 - ((x - scx) / (SW * 0.48)) ** 2))
    sh.beginPath(); sh.moveTo(x, top + 2); sh.lineTo(x + rnd(-2, 2), top - rnd(3, 16) * (SW / 900)); sh.stroke()
  }
  for (let ring = 0.2; ring < 1; ring += 0.08) { // rangées de hublots qui suivent la courbure
    for (let a = Math.PI; a < TAU; a += rnd(0.01, 0.05)) {
      const x = scx + Math.cos(a) * SW * 0.47 * ring, y = scy + Math.sin(a) * SH * 0.29 * ring * (ring < 0.4 ? 1.4 : 1)
      sh.fillStyle = `rgba(${rnd() < 0.25 ? '255,190,120' : rnd() < 0.2 ? '255,120,160' : '205,228,255'},${rnd(0.15, 0.75)})`; sh.fillRect(x, y, 1.3, 1.1)
    }
  }
  for (let a = 0; a < TAU; a += 0.012) { // guirlande du bord
    sh.fillStyle = `rgba(${['255,210,150', '200,230,255', '255,140,190'][(a * 50 | 0) % 3]},${rnd(0.4, 0.95)})`
    sh.fillRect(scx + Math.cos(a) * SW * 0.495, scy + Math.sin(a) * SH * 0.095, 1.6, 1.6)
  }
  const ug = sh.createRadialGradient(scx, scy + SH * 0.04, 0, scx, scy + SH * 0.04, SW * 0.48)
  ug.addColorStop(0, 'rgba(255,255,255,1)'); ug.addColorStop(0.2, 'rgba(200,230,255,0.8)'); ug.addColorStop(0.55, 'rgba(110,140,220,0.4)'); ug.addColorStop(1, 'rgba(40,60,120,0.08)')
  sh.fillStyle = ug; sh.beginPath(); sh.ellipse(scx, scy + SH * 0.03, SW * 0.47, SH * 0.16, 0, 0, Math.PI); sh.fill()
  for (let r = 0.15; r < 1; r += 0.1) { sh.strokeStyle = `rgba(255,230,190,${0.3 * (1 - r)})`; sh.lineWidth = 1; sh.beginPath(); sh.ellipse(scx, scy + SH * 0.03, SW * 0.47 * r, SH * 0.16 * r, 0, 0, Math.PI); sh.stroke() }
  // trois faisceaux sous le vaisseau, pré-rendus ensemble à taille réelle (aucune mise à l'échelle par image)
  const BW = SW * 0.75, BH = gy - (ty - m * 0.16) + 4
  const [beam, bg] = mk(BW, BH)
  for (let i = 0; i < 3; i++) {
    const ox = BW / 2 + (i - 1) * SW * 0.12, bw = SW * 0.25
    const bgr = bg.createLinearGradient(0, 0, 0, BH)
    bgr.addColorStop(0, `rgba(210,235,255,${0.32 - Math.abs(i - 1) * 0.08})`); bgr.addColorStop(1, 'rgba(210,235,255,0)')
    bg.fillStyle = bgr; bg.beginPath(); bg.moveTo(ox - bw * 0.1, 0); bg.lineTo(ox + bw * 0.1, 0); bg.lineTo(ox + bw * 0.5, BH); bg.lineTo(ox - bw * 0.5, BH); bg.fill()
  }
  const cols = ['255,90,170', '255,150,50', '255,235,90', '90,220,255', '180,120,255']
  const lights = Array.from({ length: 70 }, () => { const a = rnd(0, Math.PI), d = rnd(0.25, 1); return { dx: Math.cos(a) * SW * 0.47 * d, dy: SH * 0.08 + Math.sin(a) * SH * 0.15 * d, c: glow(cols[(rnd(5)) | 0]), p: rnd(TAU), v: rnd(0.05, 0.2) } })
  const notes = cols.map((c, i) => ({ g: glow(c), dx: (i - 2) * SW * 0.17, dy: SH * 0.1 + (i === 0 || i === 4 ? -SH * 0.03 : 0) }))
  const white = glow('235,245,255'), mist = glow('120,150,210'), star = glow('220,235,255')
  const scouts = ['255,60,40', '255,190,120', '120,220,255', '255,255,255'].map((c, i) => ({ g: glow(c), u: i * 0.25, v: rnd(0.0016, 0.0026), amp: rnd(0.04, 0.1), ph: rnd(TAU), trail: [] }))
  const tw = Array.from({ length: 40 }, () => ({ x: rnd(w), y: rnd(gy * 0.9), p: rnd(TAU) }))
  const puffs = Array.from({ length: 6 }, () => ({ x: rnd(w), y: gy + rnd(-m * 0.03, m * 0.06), r: rnd(0.08, 0.14) * m, v: rnd(0.1, 0.3) }))
  const people = Array.from({ length: land ? 7 : 4 }, (_, i) => ({ x: w * (land ? 0.82 : 0.72) + i * m * 0.026 + rnd(-4, 4), s: m * rnd(0.035, 0.045) }))
  const grain = grainLayer(0.05, false)
  let t = 0, answer = 0
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const s of tw) { ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 0.07 + s.p); dot(ctx, star, s.x, s.y, 2.2) }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // le vaisseau s'élève lentement derrière la tour
      const rise = 0.5 - 0.5 * Math.cos(Math.min(1, t / 300) * Math.PI)
      const my = ty - m * (0.04 + 0.1 * rise) + Math.sin(t * 0.012) * m * 0.006
      // nuages en vortex
      ctx.save(); ctx.translate(tx, my - m * 0.05); ctx.scale(1, 0.26); ctx.rotate(t * 0.0016); ctx.drawImage(ring, -R, -R, R * 2, R * 2); ctx.restore()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.45 + 0.1 * Math.sin(t * 0.03) + answer * 0.4; dot(ctx, mist, tx, my, SW * 0.42)
      // faisceaux vers la zone d'atterrissage
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 0.02)
      ctx.drawImage(beam, Math.round(tx - BW / 2), Math.round(my + SH * 0.08)); ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(ship, tx - SW / 2, my - SH * 0.6)
      ctx.globalCompositeOperation = 'lighter'
      for (const L of lights) { ctx.globalAlpha = 0.3 + 0.5 * Math.max(0, Math.sin(t * L.v + L.p)); dot(ctx, L.c, tx + L.dx, my + L.dy, 4) }
      // les cinq notes : chaque couleur s'allume à tour de rôle, puis le vaisseau « répond »
      const cyc = t % 200, idx = Math.floor(cyc / 16)
      if (idx < 5) { const n = notes[idx]; ctx.globalAlpha = 0.9 * (1 - (cyc % 16) / 20); dot(ctx, n.g, tx + n.dx, my + n.dy, SW * 0.09) }
      if (cyc === 90) answer = 1
      answer *= 0.95
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 0.05) + answer * 0.4; dot(ctx, white, tx, my + SH * 0.08, SW * (0.16 + answer * 0.12))
      if (answer > 0.05) { ctx.globalAlpha = answer * 0.05; ctx.fillStyle = '#cfe6ff'; ctx.fillRect(0, 0, w, h) }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(tower, 0, tTop)
      // lueur sur le pied de la tour (zone d'atterrissage)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.3 + answer * 0.3; dot(ctx, mist, tx - tb * 1.2, gy, m * 0.25)
      // balisage de la piste qui clignote en séquence vers la tour
      for (let side = -1; side <= 1; side += 2) for (let k = 0; k < 12; k++) {
        const p = k / 12, x = lerp(w * (land ? 0.52 : 0.42) + side * m * 0.2, tx - tb * 1.2 + side * m * 0.02, p), y = lerp(h * 0.98, gy + 3, Math.sqrt(p))
        const on = (Math.floor(t / 3) % 12) === k
        ctx.globalAlpha = on ? 0.95 : 0.25; dot(ctx, side < 0 ? notes[1].g : white, x, y, (on ? 7 : 3) * (1 - p * 0.6))
      }
      // petits ovnis colorés qui filent en rase-mottes
      for (const S of scouts) {
        S.u += S.v; if (S.u > 1.15) { S.u = -0.15; S.trail.length = 0; S.amp = rnd(0.04, 0.1) }
        const x = lerp(-0.1, 1.1, S.u) * w, y = gy - m * 0.12 - Math.sin(S.u * 6 + S.ph) * m * S.amp
        S.trail.push(x, y); if (S.trail.length > 24) S.trail.splice(0, 2)
        for (let i = 0; i < S.trail.length; i += 2) { ctx.globalAlpha = (i / S.trail.length) * 0.35; dot(ctx, S.g, S.trail[i], S.trail[i + 1], 4 + i * 0.3) }
        ctx.globalAlpha = 0.95; dot(ctx, S.g, x, y, 9); dot(ctx, white, x, y, 3)
      }
      // brume au sol
      ctx.globalCompositeOperation = 'source-over'
      for (const p of puffs) { p.x += p.v; if (p.x - p.r > w) p.x = -p.r; ctx.globalAlpha = 0.1; dot(ctx, mist, p.x, p.y, p.r) }
      ctx.globalAlpha = 1
      // silhouettes des témoins, ombres portées vers le spectateur
      ctx.fillStyle = '#010206'
      for (const P of people) {
        const y = h * 0.95, s = P.s
        ctx.beginPath(); ctx.arc(P.x, y - s * 0.92, s * 0.11, 0, TAU); ctx.fill()
        ctx.fillRect(P.x - s * 0.13, y - s * 0.8, s * 0.26, s * 0.45); ctx.fillRect(P.x - s * 0.11, y - s * 0.38, s * 0.09, s * 0.38); ctx.fillRect(P.x + s * 0.02, y - s * 0.38, s * 0.09, s * 0.38)
        ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(P.x - s * 0.1, y); ctx.lineTo(P.x + s * 0.4, h); ctx.lineTo(P.x - s * 0.1 + s * 0.2, h); ctx.fill(); ctx.globalAlpha = 1
      }
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Ready Player One : l'OASIS, grille néon, les Piles, la DeLorean, l'œuf de Halliday ═════════════
function stacksSprite(w, H, col, lit) {
  const [c, g] = mk(w, H)
  let x = -20
  while (x < w) {
    const n = 5 + ((rnd(9)) | 0), tw = rnd(26, 46) * (H / 300)
    let y = H
    for (let i = 0; i < n && y > H * 0.05; i++) { // caravanes empilées, chacune un peu décalée
      const cw = tw * rnd(0.85, 1.25), ch = tw * rnd(0.32, 0.42), ox = x + rnd(-tw * 0.12, tw * 0.12)
      g.fillStyle = col; g.fillRect(ox, y - ch, cw, ch)
      g.strokeStyle = 'rgba(160,120,255,0.12)'; g.lineWidth = 1; g.strokeRect(ox + 0.5, y - ch + 0.5, cw - 1, ch - 1)
      if (Math.random() < lit) { g.fillStyle = ['rgba(54,224,255,0.8)', 'rgba(255,47,208,0.75)', 'rgba(255,210,80,0.8)'][(rnd(3)) | 0]; g.fillRect(ox + cw * rnd(0.1, 0.7), y - ch * 0.7, cw * 0.18, ch * 0.3) }
      y -= ch
    }
    g.strokeStyle = col; g.lineWidth = 1.2 // échafaudages
    g.beginPath(); g.moveTo(x - 3, H); g.lineTo(x - 3, y + 4); g.moveTo(x + tw + 3, H); g.lineTo(x + tw + 3, y + 10)
    for (let yy = H; yy > y; yy -= tw * 0.5) { g.moveTo(x - 3, yy); g.lineTo(x + tw + 3, yy - tw * 0.25) }
    g.stroke()
    x += tw + rnd(6, 30)
  }
  return c
}

function drawKey(g, x, y, s, col) {
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = s * 0.18
  g.beginPath(); g.arc(x - s * 0.7, y, s * 0.38, 0, TAU); g.stroke()
  g.fillRect(x - s * 0.35, y - s * 0.09, s * 1.3, s * 0.18)
  g.fillRect(x + s * 0.65, y, s * 0.14, s * 0.4); g.fillRect(x + s * 0.35, y, s * 0.14, s * 0.3)
}

function oasisSetup(ctx, w, h) {
  const land = w > h
  const m = Math.min(w, h)
  const hy = h * (land ? 0.6 : 0.6), vx = w * (land ? 0.6 : 0.55)
  // étoiles pixel
  const [stars, st] = mk(w, hy)
  for (let i = 0; i < 160; i++) { st.fillStyle = Math.random() < 0.2 ? '#36e0ff' : Math.random() < 0.2 ? '#ff2fd0' : '#ffffff'; st.globalAlpha = rnd(0.3, 0.9); const s = Math.random() < 0.15 ? 3 : 2; st.fillRect(rnd(w) | 0, rnd(hy * 0.95) | 0, s, s) }
  // soleil rétro à bandes
  const SR = m * (land ? 0.24 : 0.3)
  const [sun, sg] = mk(SR * 2, SR * 2)
  const sgr = sg.createLinearGradient(0, 0, 0, SR * 2)
  sgr.addColorStop(0, '#fff27a'); sgr.addColorStop(0.45, '#ff9a3c'); sgr.addColorStop(0.75, '#ff2f8a'); sgr.addColorStop(1, '#c21bd6')
  sg.fillStyle = sgr; sg.beginPath(); sg.arc(SR, SR, SR, 0, TAU); sg.fill()
  sg.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 9; i++) { const y = SR * (1.0 + i * 0.12), th = SR * (0.015 + i * 0.012); sg.fillRect(0, y, SR * 2, th) }
  // les Piles (Columbus, 2045) de part et d'autre du soleil
  const SH1 = hy * 0.55, SH2 = hy * 0.4
  const far = stacksSprite(w, SH1, '#1a0b3a', 0.12), near = stacksSprite(w, SH2, '#0b0420', 0.22)
  // DeLorean vue de dos
  const CW = m * (land ? 0.2 : 0.3)
  const [car, cg] = mk(CW * 1.2, CW * 0.6)
  const cx = CW * 0.6, cy = CW * 0.46
  cg.fillStyle = '#05030c'
  cg.fillRect(cx - CW * 0.47, cy - CW * 0.02, CW * 0.18, CW * 0.12); cg.fillRect(cx + CW * 0.29, cy - CW * 0.02, CW * 0.18, CW * 0.12) // pneus
  cg.fillStyle = '#2a2a3a' // carrosserie inox
  cg.beginPath(); cg.moveTo(cx - CW * 0.5, cy); cg.lineTo(cx - CW * 0.48, cy - CW * 0.16); cg.lineTo(cx - CW * 0.3, cy - CW * 0.2); cg.lineTo(cx - CW * 0.22, cy - CW * 0.33); cg.lineTo(cx + CW * 0.22, cy - CW * 0.33); cg.lineTo(cx + CW * 0.3, cy - CW * 0.2); cg.lineTo(cx + CW * 0.48, cy - CW * 0.16); cg.lineTo(cx + CW * 0.5, cy); cg.closePath(); cg.fill()
  const sheen = cg.createLinearGradient(0, cy - CW * 0.33, 0, cy)
  sheen.addColorStop(0, 'rgba(180,170,255,0.35)'); sheen.addColorStop(0.5, 'rgba(255,47,208,0.12)'); sheen.addColorStop(1, 'rgba(0,0,0,0)')
  cg.fillStyle = sheen; cg.fill()
  cg.fillStyle = '#08060f'; cg.fillRect(cx - CW * 0.2, cy - CW * 0.31, CW * 0.4, CW * 0.11) // lunette arrière à persiennes
  cg.strokeStyle = 'rgba(120,110,160,0.6)'; cg.lineWidth = 1
  for (let i = 1; i < 6; i++) { cg.beginPath(); cg.moveTo(cx - CW * 0.2, cy - CW * 0.31 + i * CW * 0.018); cg.lineTo(cx + CW * 0.2, cy - CW * 0.31 + i * CW * 0.018); cg.stroke() }
  cg.fillStyle = '#0a0812'; cg.fillRect(cx - CW * 0.46, cy - CW * 0.13, CW * 0.92, CW * 0.075) // bandeau des feux
  cg.fillStyle = '#ff2a3a'; cg.fillRect(cx - CW * 0.44, cy - CW * 0.12, CW * 0.2, CW * 0.05); cg.fillRect(cx + CW * 0.24, cy - CW * 0.12, CW * 0.2, CW * 0.05)
  cg.fillStyle = '#5a5a70'; cg.fillRect(cx - CW * 0.48, cy - CW * 0.03, CW * 0.96, CW * 0.02) // pare-chocs
  cg.fillStyle = '#06040c'; cg.fillRect(cx - CW * 0.06, cy - CW * 0.4, CW * 0.12, CW * 0.07) // bobine du convecteur sur le capot
  // l'œuf de pâques en or
  const EH = m * (land ? 0.13 : 0.12), EW = EH * 0.76
  const [egg, eg] = mk(EW + 4, EH + 4)
  const egr = eg.createRadialGradient(EW * 0.38, EH * 0.32, 0, EW * 0.5, EH * 0.55, EH * 0.7)
  egr.addColorStop(0, '#fff6c0'); egr.addColorStop(0.3, '#ffd23a'); egr.addColorStop(0.75, '#c78a10'); egr.addColorStop(1, '#6a4206')
  eg.fillStyle = egr
  eg.beginPath(); eg.moveTo(EW / 2 + 2, 2); eg.bezierCurveTo(EW * 0.92 + 2, 2, EW * 1.04 + 2, EH + 2, EW / 2 + 2, EH + 2); eg.bezierCurveTo(-EW * 0.04 + 2, EH + 2, EW * 0.08 + 2, 2, EW / 2 + 2, 2); eg.fill()
  eg.globalCompositeOperation = 'source-atop'
  eg.strokeStyle = 'rgba(120,70,0,0.35)'; eg.lineWidth = 1 // gravure pixel
  for (let y = EH * 0.3; y < EH; y += EH * 0.14) { eg.beginPath(); for (let x = 0; x < EW + 4; x += 4) eg.lineTo(x, y + ((x / 4) % 2) * 3); eg.stroke() }
  const cyan = glow('54,224,255'), pink = glow('255,47,208'), gold = glow('255,210,60'), red = glow('255,40,60'), white = glow('240,250,255')
  const ex = w * (land ? 0.86 : 0.8), ey = h * (land ? 0.36 : 0.42)
  const keys = [['#e08a3a', '224,138,58'], ['#3ae0a0', '58,224,160'], ['#d8f6ff', '216,246,255']].map(([c, g], i) => ({ c, g: glow(g), a: (i * TAU) / 3 }))
  const vox = Array.from({ length: 90 }, () => ({ x: rnd(w), y: rnd(hy, h), v: rnd(0.3, 1), s: rnd(2, 5) | 0, c: ['#36e0ff', '#ff2fd0', '#b48cff'][(rnd(3)) | 0], l: rnd(1) }))
  let coins = [], t = 0, glitch = 0, nextCoin = 140, nextGlitch = 200, warp = 0, nextWarp = 360
  const grain = grainLayer(0.05, false)
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(stars, 0, 0)
      // soleil, halo, Piles
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.5; dot(ctx, pink, vx, hy - SR * 0.35, SR * 2.6)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1; ctx.drawImage(sun, vx - SR, hy - SR * 1.35)
      ctx.drawImage(far, 0, hy - SH1); ctx.drawImage(near, 0, hy - SH2 + 2)
      ctx.fillStyle = 'rgba(255,47,208,0.8)'; ctx.fillRect(0, hy - 1, w, 2) // ligne d'horizon néon
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(pink, -w * 0.1, hy - 30, w * 1.2, 60); ctx.globalCompositeOperation = 'source-over'
      // grille en perspective qui défile
      ctx.fillStyle = '#0a0418'; ctx.globalAlpha = 0.85; ctx.fillRect(0, hy + 1, w, h - hy); ctx.globalAlpha = 1
      const speed = 0.012 * (1 + warp * 3)
      for (const [lw, a] of [[4, 0.18], [1.2, 0.85]]) {
        ctx.lineWidth = lw
        ctx.beginPath()
        for (let k = -18; k <= 18; k++) { ctx.moveTo(vx, hy); ctx.lineTo(vx + k * w * 0.11, h) }
        ctx.strokeStyle = `rgba(54,224,255,${a * 0.55})`; ctx.stroke()
        ctx.beginPath()
        for (let i = 0; i < 18; i++) {
          const d = ((i + t * speed) % 18) / 18, y = hy + (h - hy) * d * d * d
          ctx.moveTo(0, y); ctx.lineTo(w, y)
        }
        ctx.strokeStyle = `rgba(255,47,208,${a * 0.6})`; ctx.stroke()
      }
      // pixels qui s'élèvent (avatars qui se désagrègent)
      for (const p of vox) {
        p.y -= p.v; p.l -= 0.004
        if (p.l <= 0 || p.y < hy - m * 0.2) { p.y = rnd(hy + 10, h); p.x = rnd(w); p.l = 1 }
        ctx.globalAlpha = p.l * 0.8; ctx.fillStyle = p.c; ctx.fillRect(p.x | 0, p.y | 0, p.s, p.s)
      }
      ctx.globalAlpha = 1
      // l'œuf flotte, les trois clés tournent autour
      const fy = ey + Math.sin(t * 0.03) * m * 0.012
      const back = [], front = []
      for (const K of keys) { K.a += 0.018; (Math.sin(K.a) < 0 ? back : front).push(K) }
      const drawK = (K) => {
        const kx = ex + Math.cos(K.a) * EH * 1.2, ky = fy + Math.sin(K.a) * EH * 0.3, sc = 0.75 + 0.25 * Math.sin(K.a)
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 * sc; dot(ctx, K.g, kx, ky, EH * 0.35 * sc)
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.4 + 0.6 * sc; drawKey(ctx, kx, ky, EH * 0.24 * sc, K.c)
      }
      back.forEach(drawK)
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 0.05); dot(ctx, gold, ex, fy, EH * 1.3)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.drawImage(egg, ex - EW / 2 - 2, fy - EH / 2 - 2)
      const sh = (t % 150) / 150 // reflet qui balaie l'œuf
      if (sh < 0.4) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin((sh / 0.4) * Math.PI) * 0.7; dot(ctx, white, ex - EW * 0.4 + EW * 0.8 * (sh / 0.4), fy - EH * 0.15, EH * 0.22); ctx.globalCompositeOperation = 'source-over' }
      ctx.globalAlpha = 1
      front.forEach(drawK)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // la DeLorean file vers le soleil ; de temps en temps, saut temporel (arcs + traînées de feu)
      if (!warp && --nextWarp <= 0) warp = 1
      const carX = w * (land ? 0.7 : 0.62) + Math.sin(t * 0.017) * m * 0.03, carY = h * (land ? 0.9 : 0.92) + Math.sin(t * 0.2) * 1.2
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.7; ctx.drawImage(cyan, carX - CW * 0.75, carY - CW * 0.1, CW * 1.5, CW * 0.3) // néon sous la caisse
      if (warp) {
        const k = warp
        ctx.strokeStyle = `rgba(255,140,40,${0.8 * k})`; ctx.lineWidth = 3 // traînées de feu des roues
        for (const o of [-0.38, 0.38]) { ctx.beginPath(); ctx.moveTo(carX + o * CW, carY + CW * 0.08); ctx.lineTo(carX + o * CW * 2.6, h + 10); ctx.stroke() }
        ctx.strokeStyle = `rgba(150,220,255,${0.9 * k})`; ctx.lineWidth = 1.5
        for (let i = 0; i < 3; i++) { // arcs électriques
          ctx.beginPath(); let ax = carX + rnd(-0.5, 0.5) * CW, ay = carY - rnd(0.1, 0.4) * CW; ctx.moveTo(ax, ay)
          for (let j = 0; j < 5; j++) { ax += rnd(-0.2, 0.2) * CW; ay += rnd(-0.12, 0.12) * CW; ctx.lineTo(ax, ay) }
          ctx.stroke()
        }
        ctx.globalAlpha = 0.5 * k; dot(ctx, white, carX, carY - CW * 0.15, CW * 0.9 * (1.4 - k))
        if (k > 0.9) { ctx.globalAlpha = 0.06; ctx.fillStyle = '#bfefff'; ctx.fillRect(0, 0, w, h) }
        warp -= 0.012; if (warp <= 0) { warp = 0; nextWarp = Math.round(rnd(380, 600)) }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(car, carX - CW * 0.6, carY - CW * 0.46)
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8
      dot(ctx, red, carX - CW * 0.34, carY - CW * 0.1, CW * 0.1); dot(ctx, red, carX + CW * 0.34, carY - CW * 0.1, CW * 0.1)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // gerbe de pièces quand un avatar est éliminé
      if (--nextCoin <= 0) { const x = rnd(w * 0.3, w * 0.95), y = rnd(hy + 20, h * 0.85); for (let i = 0; i < 26; i++) coins.push({ x, y, vx: rnd(-3, 3), vy: rnd(-7, -2), l: 1 }); nextCoin = Math.round(rnd(150, 260)) }
      for (const c of coins) { c.x += c.vx; c.y += c.vy; c.vy += 0.25; c.l -= 0.015; ctx.globalAlpha = Math.max(0, c.l); ctx.fillStyle = (c.x | 0) % 3 ? '#ffd23a' : '#fff4b0'; ctx.fillRect(c.x | 0, c.y | 0, 4, 4) }
      coins = coins.filter((c) => c.l > 0)
      ctx.globalAlpha = 1
      // glitch : quelques bandes de l'image décalées
      if (!glitch && --nextGlitch <= 0) glitch = 7
      if (glitch) {
        const cv = ctx.canvas, k = cv.width / w
        for (let i = 0; i < 3; i++) {
          const y = rnd(h * 0.3, h), bh = rnd(4, 18), dx = rnd(-24, 24)
          ctx.drawImage(cv, 0, y * k, cv.width, bh * k, dx, y, w, bh)
        }
        if (--glitch <= 0) nextGlitch = Math.round(rnd(200, 360))
      }
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Harry Potter, Reliques de la Mort 2 : Poudlard assiégé, bouclier, sorts, Mangemorts ═════════════
function castleSprite(CW, CH) {
  const [c, g] = mk(CW, CH)
  const u = CW / 100, base = CH * 0.75 // plateau moyen
  // relief de la falaise : promontoire rocheux qui plonge dans le lac sur les côtés
  const ground = (x) => base - u * (4 * Math.sin(x * 0.09 + 1) + 3 * Math.sin(x * 0.23)) + (x < 14 ? (14 - x) ** 2 * 0.18 * u : 0) + (x > 90 ? (x - 90) ** 2 * 0.25 * u : 0)
  g.fillStyle = '#030208'
  g.beginPath(); g.moveTo(0, CH)
  for (let x = 0; x <= 100; x += 0.8) g.lineTo(x * u, ground(x) + rnd(u * 0.6))
  g.lineTo(CW, CH); g.fill()
  g.strokeStyle = 'rgba(110,130,200,0.08)'; g.lineWidth = 1 // strates de la roche
  for (let i = 0; i < 40; i++) { const x = rnd(5, 95), y = ground(x) + rnd(u * 2, CH - base); g.beginPath(); g.moveTo(x * u, y); g.lineTo((x + rnd(2, 6)) * u, y + rnd(-u, u)); g.stroke() }
  const block = (x0, x1, hgt, crenel) => { // bâtiment posé sur le relief
    const gy = Math.max(ground(x0), ground(x1)) + u
    g.fillRect(x0 * u, gy - hgt * u, (x1 - x0) * u, hgt * u + u * 2)
    if (crenel) for (let x = x0; x < x1; x += 1.4) g.fillRect(x * u, gy - (hgt + 1.1) * u, 0.8 * u, 1.2 * u)
    return gy
  }
  const tower = (x, tw, th, rh, flat) => {
    const gy = ground(x) + u
    g.fillRect((x - tw / 2) * u, gy - th * u, tw * u, th * u + u * 2)
    if (flat) { for (let k = -tw / 2; k < tw / 2; k += 1.1) g.fillRect((x + k) * u, gy - (th + 1.2) * u, 0.7 * u, 1.3 * u) }
    else {
      g.beginPath(); g.moveTo((x - tw / 2 - 0.6) * u, gy - th * u); g.lineTo(x * u, gy - (th + rh) * u); g.lineTo((x + tw / 2 + 0.6) * u, gy - th * u); g.fill()
      g.fillRect((x - 0.12) * u, gy - (th + rh + 2.5) * u, 0.24 * u, 2.5 * u)
    }
    return gy
  }
  g.fillStyle = '#030208'
  // pont couvert sur arches qui part vers la gauche
  const by = ground(16) - 6 * u
  g.fillRect(-2 * u, by, 20 * u, 2.2 * u)
  g.beginPath(); g.moveTo(-2 * u, by); g.lineTo(8 * u, by - 2 * u); g.lineTo(18 * u, by); g.fill()
  for (let x = -1; x < 16; x += 3.4) g.fillRect(x * u, by + 2 * u, 0.9 * u, CH - by)
  // corps de logis
  block(14, 40, 13, true); block(60, 92, 15, true); block(22, 34, 20, true); block(66, 80, 22, true)
  // Grande Salle et ses vitraux
  const hgY = block(40, 61, 17, false)
  g.beginPath(); g.moveTo(39.4 * u, hgY - 17 * u); g.lineTo(50.5 * u, hgY - 27 * u); g.lineTo(61.6 * u, hgY - 17 * u); g.fill()
  g.fillRect(43 * u, hgY - 33 * u, 0.5 * u, 6 * u); g.fillRect(57 * u, hgY - 31 * u, 0.5 * u, 4 * u)
  // tours : x, largeur, hauteur, toit, plate
  const towers = [[15, 3.6, 22, 8], [19, 4.5, 30, 0, 1], [25, 2.6, 46, 14], [30, 5, 26, 8], [36, 3.2, 34, 10], [63, 4.4, 38, 11], [69, 2.8, 56, 16], [74, 6, 30, 0, 1], [80, 3.6, 36, 11], [86, 4.8, 26, 8], [91, 2.6, 30, 10], [95, 3, 18, 6]]
  for (const T of towers) tower(T[0], T[1], T[2], T[3], T[4])
  const win = (x, y) => { g.fillStyle = `rgba(255,${(rnd(170, 215)) | 0},${(rnd(90, 130)) | 0},${rnd(0.45, 0.95)})`; g.fillRect(x, y, u * 0.5, u * 0.85) }
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(255,${(rnd(190, 215)) | 0},120,${rnd(0.55, 0.85)})`; g.fillRect((41.8 + i * 2.4) * u, hgY - 14 * u, u * 0.9, u * 7); g.beginPath(); g.arc((42.25 + i * 2.4) * u, hgY - 14 * u, u * 0.45, Math.PI, TAU); g.fill() }
  for (const [x, , th] of towers) for (let y = th - 3; y > 3; y -= rnd(3, 6)) if (Math.random() < 0.55) win((x - 0.25) * u, ground(x) - y * u)
  for (let i = 0; i < 80; i++) { const x = Math.random() < 0.5 ? rnd(15, 39) : rnd(61, 91); if (Math.random() < 0.6) win(x * u, ground(x) - rnd(2, 12) * u) }
  for (let i = 0; i < 6; i++) win(rnd(0, 16) * u, by + 0.6 * u) // lanternes du pont
  // horloge de la tour de l'horloge
  g.fillStyle = 'rgba(255,220,150,0.8)'; g.beginPath(); g.arc(19 * u, ground(19) - 25 * u, 1.3 * u, 0, TAU); g.fill()
  g.strokeStyle = '#030208'; g.lineWidth = u * 0.25; g.beginPath(); g.moveTo(19 * u, ground(19) - 25 * u); g.lineTo(19 * u, ground(19) - 26 * u); g.moveTo(19 * u, ground(19) - 25 * u); g.lineTo(19.7 * u, ground(19) - 25 * u); g.stroke()
  // liseré bleuté sur les toits (lumière du bouclier)
  g.globalCompositeOperation = 'source-atop'
  const rim = g.createLinearGradient(0, base - 80 * u, 0, base)
  rim.addColorStop(0, 'rgba(140,180,255,0.3)'); rim.addColorStop(0.6, 'rgba(120,170,255,0.06)'); rim.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = rim; g.fillRect(0, 0, CW, base)
  return { c, base }
}

function hogwartsSetup(ctx, w, h) {
  const land = w > h
  const m = Math.min(w, h)
  const ly = h * (land ? 0.74 : 0.74) // niveau du lac
  const CW = land ? w * 0.56 : w * 0.9, CH = CW * 0.85
  const cx0 = land ? w * 0.43 : w * 0.1 // bord gauche du château
  const castle = castleSprite(CW, CH)
  const top = ly - CH + 4 // haut du sprite
  const plateau = top + castle.base
  // montagnes et nuages pré-rendus
  const [bg, bgx] = mk(w, ly + 2)
  const cl = glow('28,26,48'), clL = glow('90,110,170'), fireC = glow('255,120,40')
  const clM = glow('70,74,128')
  for (let i = 0; i < 70; i++) { bgx.globalAlpha = rnd(0.3, 0.5); dot(bgx, cl, rnd(-0.1, 1.1) * w, rnd(-0.1, 0.45) * ly, rnd(0.2, 0.4) * m) }
  for (let i = 0; i < 90; i++) { const y = rnd(0.05, 0.55) * ly; bgx.globalAlpha = rnd(0.05, 0.12); dot(bgx, clM, rnd(-0.1, 1.1) * w, y, rnd(0.08, 0.18) * m) }
  for (let i = 0; i < 40; i++) { bgx.globalAlpha = rnd(0.05, 0.12); dot(bgx, clL, cx0 + CW * rnd(0.2, 0.8), rnd(0.15, 0.5) * ly, rnd(0.06, 0.14) * m) }
  bgx.globalAlpha = 1
  bgx.fillStyle = '#0d0b1a'
  bgx.beginPath(); bgx.moveTo(0, ly + 2)
  for (let x = 0; x <= w; x += 10) bgx.lineTo(x, ly - m * (0.08 + 0.07 * Math.sin(x * 0.006 + 1) + 0.03 * Math.sin(x * 0.021)))
  bgx.lineTo(w, ly + 2); bgx.fill()
  bgx.fillStyle = '#05040a' // forêt interdite au premier plan gauche
  for (let x = -10; x < w * (land ? 0.42 : 0.3); x += rnd(5, 11)) { const s = rnd(14, 34) * (m / 800); bgx.beginPath(); bgx.moveTo(x - s * 0.45, ly + 2); bgx.lineTo(x, ly - s * 2.2); bgx.lineTo(x + s * 0.45, ly + 2); bgx.fill() }
  // lac : reflet inversé du château
  const [lake, lg] = mk(w, h - ly)
  const lgr = lg.createLinearGradient(0, 0, 0, h - ly)
  lgr.addColorStop(0, '#0b0a1c'); lgr.addColorStop(1, '#030207')
  lg.fillStyle = lgr; lg.fillRect(0, 0, w, h - ly)
  lg.save(); lg.globalAlpha = 0.35; lg.translate(cx0, 0); lg.scale(1, -0.7); lg.drawImage(castle.c, 0, -CH); lg.restore()
  // bouclier : dôme hexagonal pré-rendu
  const DX = cx0 + CW * 0.52, DY = plateau, DRX = CW * 0.58, DRY = CW * 0.7
  const [dome, dg] = mk(DRX * 2 + 4, DRY + 4)
  dg.save(); dg.beginPath(); dg.ellipse(DRX + 2, DRY + 2, DRX, DRY, 0, Math.PI, TAU); dg.clip()
  const dgr = dg.createRadialGradient(DRX, DRY, DRY * 0.3, DRX, DRY, DRX)
  dgr.addColorStop(0, 'rgba(120,170,255,0)'); dgr.addColorStop(0.7, 'rgba(140,190,255,0.05)'); dgr.addColorStop(0.92, 'rgba(170,205,255,0.16)'); dgr.addColorStop(1, 'rgba(210,230,255,0.38)')
  dg.fillStyle = dgr; dg.fillRect(0, 0, DRX * 2 + 4, DRY + 4)
  dg.strokeStyle = 'rgba(170,205,255,0.09)'; dg.lineWidth = 1
  const hs = m * 0.028
  for (let y = 0; y < DRY + hs; y += hs * 1.5) for (let x = (y / (hs * 1.5)) % 2 ? hs * 0.87 : 0; x < DRX * 2 + hs; x += hs * 1.73) {
    dg.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + (k * TAU) / 6; dg.lineTo(x + Math.cos(a) * hs, y + Math.sin(a) * hs) } dg.closePath(); dg.stroke()
  }
  dg.restore()
  dg.strokeStyle = 'rgba(200,225,255,0.55)'; dg.lineWidth = 1.5; dg.beginPath(); dg.ellipse(DRX + 2, DRY + 2, DRX, DRY, 0, Math.PI, TAU); dg.stroke()
  const red = glow('255,60,50'), green = glow('70,255,120'), blue = glow('150,200,255'), white = glow('235,245,255'), smoke = glow('6,5,10'), ember = glow('255,150,60'), gold = glow('255,210,110')
  const onDome = (a) => ({ x: DX + Math.cos(a) * DRX, y: DY + Math.sin(a) * DRY })
  const eaters = Array.from({ length: 4 }, (_, i) => ({ u: i * 0.25, v: rnd(0.0018, 0.003), y0: rnd(0.08, 0.3), amp: rnd(0.04, 0.12), ph: rnd(TAU), trail: [] }))
  const embers = Array.from({ length: 40 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.3, 1), p: rnd(TAU) }))
  const fires = Array.from({ length: 7 }, () => ({ x: cx0 + CW * rnd(0.1, 0.95), r: rnd(0.02, 0.045) * m, p: rnd(TAU) }))
  const wins = Array.from({ length: 10 }, () => ({ x: cx0 + CW * rnd(0.1, 0.95), y: plateau - CH * rnd(0.05, 0.35), p: rnd(TAU) }))
  let spells = [], hits = [], sparks = [], t = 0, next = 30
  const grain = grainLayer(0.05, false)
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(bg, 0, 0)
      // Mangemorts : traînées de fumée noire qui fondent sur le château
      for (const E of eaters) {
        E.u += E.v; if (E.u > 1) { E.u = 0; E.trail.length = 0; E.y0 = rnd(0.08, 0.3) }
        const tx = lerp(-0.05 * w, DX - DRX * 0.6, E.u), ty = h * E.y0 + Math.sin(E.u * 9 + E.ph) * h * E.amp + E.u * E.u * (DY - DRY * 0.7 - h * E.y0)
        E.trail.push(tx, ty); if (E.trail.length > 32) E.trail.splice(0, 2)
        for (let i = 0; i < E.trail.length; i += 2) {
          const r = 3 + (E.trail.length - i) * 0.45, k = i / E.trail.length
          ctx.globalAlpha = k * 0.08; dot(ctx, clL, E.trail[i], E.trail[i + 1], r * 1.3)
          ctx.globalAlpha = k * 0.8; dot(ctx, smoke, E.trail[i] + Math.sin(t * 0.1 + i) * 2, E.trail[i + 1], r)
        }
      }
      ctx.globalAlpha = 1
      ctx.drawImage(castle.c, cx0, top)
      // feux dans le parc, fenêtres qui vacillent
      ctx.globalCompositeOperation = 'lighter'
      for (const f of fires) { ctx.globalAlpha = 0.22 + 0.12 * Math.sin(t * 0.15 + f.p) + rnd(0.08); dot(ctx, fireC, f.x, plateau - m * 0.005, f.r) }
      for (const W of wins) { ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 0.07 + W.p); dot(ctx, gold, W.x, W.y, 5) }
      // dôme : respiration lente
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 0.03)
      ctx.drawImage(dome, DX - DRX - 2, DY - DRY - 2)
      // sorts : rouges et verts venus de la gauche, quelques ripostes bleues/dorées
      if (--next <= 0) {
        const a = land ? rnd(Math.PI * 1.08, Math.PI * 1.5) : rnd(Math.PI * 1.02, Math.PI * 1.3), p = onDome(a)
        spells.push({ x0: rnd(-0.05, land ? 0.15 : 0.05) * w, y0: rnd(0.38, 0.68) * h, ...{ tx: p.x, ty: p.y }, k: 0, g: Math.random() < 0.5 ? red : green })
        if (Math.random() < 0.3) { const q = onDome(rnd(Math.PI * 1.3, Math.PI * 1.7)); spells.push({ x0: q.x, y0: q.y + m * 0.02, tx: q.x - rnd(0.2, 0.4) * w, ty: q.y - rnd(0.05, 0.2) * h, k: 0, g: Math.random() < 0.5 ? blue : gold, out: true }) }
        next = Math.round(rnd(6, 20))
      }
      for (const S of spells) {
        S.k += 0.035
        const x = lerp(S.x0, S.tx, S.k), y = lerp(S.y0, S.ty, S.k), px = lerp(S.x0, S.tx, Math.max(0, S.k - 0.12)), py = lerp(S.y0, S.ty, Math.max(0, S.k - 0.12))
        ctx.globalAlpha = 0.8; ctx.strokeStyle = S.g === red ? 'rgba(255,90,70,0.8)' : S.g === green ? 'rgba(90,255,140,0.8)' : 'rgba(200,220,255,0.8)'; ctx.lineWidth = 3
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke()
        ctx.globalAlpha = 1; dot(ctx, S.g, x, y, 16); dot(ctx, white, x, y, 5)
        if (S.k >= 1 && !S.out) {
          hits.push({ x, y, l: 1, g: S.g })
          for (let i = 0; i < 8; i++) sparks.push({ x, y, vx: rnd(-2.5, 2.5), vy: rnd(-2.5, 1), l: 1, g: S.g })
        }
      }
      spells = spells.filter((S) => S.k < 1)
      // impacts : onde qui court sur le bouclier
      for (const H of hits) {
        H.l -= 0.03
        ctx.globalAlpha = H.l * 0.8; dot(ctx, H.g, H.x, H.y, 30 * (1.5 - H.l))
        ctx.globalAlpha = H.l * 0.5; dot(ctx, white, H.x, H.y, 14)
        ctx.strokeStyle = `rgba(190,215,255,${H.l * 0.6})`; ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.ellipse(H.x, H.y, (1 - H.l) * m * 0.12, (1 - H.l) * m * 0.05, 0, 0, TAU); ctx.stroke()
      }
      hits = hits.filter((H) => H.l > 0)
      for (const p of sparks) { p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.l -= 0.03; ctx.globalAlpha = Math.max(0, p.l); dot(ctx, p.g, p.x, p.y, 3) }
      sparks = sparks.filter((p) => p.l > 0)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // lac et reflets qui ondulent
      ctx.drawImage(lake, 0, ly)
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = 'rgba(150,190,255,1)'
      for (let i = 0; i < 16; i++) { const y = ly + 4 + i * (h - ly) * 0.05, ww = CW * (0.15 + 0.1 * Math.sin(t * 0.03 + i)); ctx.globalAlpha = 0.06 + 0.04 * Math.sin(t * 0.05 + i * 1.7); ctx.fillRect(DX - ww / 2 + Math.sin(t * 0.02 + i) * 10, y, ww, 1.2) }
      for (const H of hits) { ctx.globalAlpha = H.l * 0.25; dot(ctx, H.g, H.x, ly + (ly - H.y) * 0.7, 26) }
      // braises qui montent du château
      for (const e of embers) {
        e.y -= e.v; e.x += Math.sin(t * 0.03 + e.p) * 0.4
        if (e.y < 0) { e.y = h; e.x = rnd(w * 0.3, w) }
        ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 0.15 + e.p); dot(ctx, ember, e.x, e.y, 2.2)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Terminator Genisys : guerre du futur, ruines, HK aérien, endosquelettes, bulle temporelle ═════════════
function ruinsSkyline(w, H, col, fireP) {
  const [c, g] = mk(w, H)
  let x = -10
  while (x < w) {
    const bw = rnd(24, 70) * (H / 300), bh = H * rnd(0.3, 0.95)
    g.fillStyle = col
    g.beginPath(); g.moveTo(x, H); g.lineTo(x, H - bh)
    const steps = 3 + ((rnd(4)) | 0) // sommet déchiqueté
    for (let i = 1; i <= steps; i++) g.lineTo(x + (bw * i) / steps, H - bh * rnd(0.72, 1.02))
    g.lineTo(x + bw, H); g.fill()
    g.strokeStyle = col; g.lineWidth = 1.2 // poutrelles tordues
    for (let i = 0; i < 3; i++) { const px = x + rnd(bw); g.beginPath(); g.moveTo(px, H - bh * 0.85); g.lineTo(px + rnd(-8, 8), H - bh * rnd(1, 1.15)); g.stroke() }
    g.globalCompositeOperation = 'destination-out' // façades éventrées
    for (let i = 0; i < 10; i++) { g.globalAlpha = rnd(0.3, 0.8); g.fillRect(x + rnd(bw * 0.85), H - rnd(bh * 0.9), rnd(2, 5), rnd(2, 5)) }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 6; i++) if (Math.random() < fireP) { g.fillStyle = `rgba(255,${(rnd(80, 150)) | 0},40,${rnd(0.4, 0.9)})`; g.fillRect(x + rnd(bw * 0.85), H - rnd(bh * 0.8), 2.5, 2.5) }
    x += bw + rnd(-4, 14)
  }
  return c
}

function drawEndo(g, x, y, s, t, walk, scan, aim) {
  // y = niveau des pieds ; s = hauteur totale ; coordonnées locales en fractions de s (y vers le haut)
  const P = (px, py) => [x + px * s, y - py * s]
  const legs = [-1, 1].map((sx, o) => {
    const ph = t * 0.06 + o * Math.PI
    const sw = walk ? Math.sin(ph) : 0, lift = walk ? Math.max(0, Math.cos(ph)) * 0.035 : 0
    return [P(sx * 0.06, 0.49), P(sx * 0.07 + sw * 0.05 - 0.025, 0.27 + lift), P(sx * 0.08 + sw * 0.1, 0.035 + lift)]
  })
  const sh = [P(-0.14, 0.79), P(0.14, 0.79)]
  const arms = [[sh[0], P(-0.2, 0.67), P(-0.2 - aim * 0.05, 0.66)], [sh[1], P(0.1, 0.63), P(-0.04, 0.665)]]
  const hx = scan * 0.01
  const body = () => {
    g.lineCap = 'round'; g.lineJoin = 'round'
    g.beginPath() // membres : cuisses épaisses, tibias plus fins
    for (const [a, b, c] of legs) { g.lineWidth = s * 0.05; g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]) }
    g.stroke(); g.beginPath()
    for (const [, b, c] of legs) { g.lineWidth = s * 0.036; g.moveTo(b[0], b[1]); g.lineTo(c[0], c[1]) }
    for (const [a, b, c] of arms) { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]) }
    g.stroke()
    for (const [, , c] of legs) { g.beginPath(); g.moveTo(c[0] - s * 0.04, c[1] - s * 0.01); g.lineTo(c[0] + s * 0.07, y); g.lineTo(c[0] - s * 0.05, y); g.fill() } // pieds griffus
    for (const j of [...legs.flatMap((l) => [l[0], l[1]]), ...sh, arms[0][1], arms[1][1]]) { g.beginPath(); g.arc(j[0], j[1], s * 0.03, 0, TAU); g.fill() }
    let q = [[-0.11, 0.78], [-0.115, 0.7], [-0.085, 0.645], [-0.035, 0.62], [0.035, 0.62], [0.085, 0.645], [0.115, 0.7], [0.11, 0.78], [0.14, 0.805], [-0.14, 0.805]] // cage thoracique
    g.beginPath(); q.forEach(([a, b], i) => { const [px, py] = P(a, b); i ? g.lineTo(px, py) : g.moveTo(px, py) }); g.fill()
    q = [[-0.02, 0.625], [0.02, 0.625], [0.025, 0.52], [-0.025, 0.52]] // colonne
    g.beginPath(); q.forEach(([a, b], i) => { const [px, py] = P(a, b); i ? g.lineTo(px, py) : g.moveTo(px, py) }); g.fill()
    q = [[-0.09, 0.535], [0.09, 0.535], [0.065, 0.47], [0.02, 0.45], [-0.02, 0.45], [-0.065, 0.47]] // bassin
    g.beginPath(); q.forEach(([a, b], i) => { const [px, py] = P(a, b); i ? g.lineTo(px, py) : g.moveTo(px, py) }); g.fill()
    const [nx, ny] = P(hx, 0.8); g.fillRect(nx - s * 0.014, ny - s * 0.06, s * 0.028, s * 0.065) // cou
    const [cx, cy] = P(hx, 0.92); g.beginPath(); g.ellipse(cx, cy, s * 0.05, s * 0.056, 0, 0, TAU); g.fill() // crâne
    q = [[-0.046, 0.905], [0.046, 0.905], [0.04, 0.865], [0.024, 0.848], [-0.024, 0.848], [-0.04, 0.865]] // mâchoire
    g.beginPath(); q.forEach(([a, b], i) => { const [px, py] = P(a + hx, b); i ? g.lineTo(px, py) : g.moveTo(px, py) }); g.fill()
  }
  // passe 1 : liseré rouge (reflet des incendies) ; passe 2 : acier sombre
  g.save(); g.translate(s * 0.006, -s * 0.004); g.strokeStyle = g.fillStyle = 'rgba(255,72,48,0.6)'; body(); g.restore()
  g.strokeStyle = g.fillStyle = '#0e0708'; body()
  // détails : côtes, vérins, vertèbres, dents
  g.strokeStyle = 'rgba(150,110,105,0.45)'; g.lineWidth = Math.max(1, s * 0.005)
  g.beginPath()
  for (let i = 0; i < 5; i++) { const [l1, l2] = P(-0.1 + i * 0.008, 0.765 - i * 0.03), [r1, r2] = P(0.1 - i * 0.008, 0.765 - i * 0.03), [m1, m2] = P(0, 0.75 - i * 0.03); g.moveTo(l1, l2); g.quadraticCurveTo(m1, m2 + s * 0.01, r1, r2) }
  for (let i = 0; i < 5; i++) { const [a1, a2] = P(-0.022, 0.6 - i * 0.02), [b1, b2] = P(0.022, 0.6 - i * 0.02); g.moveTo(a1, a2); g.lineTo(b1, b2) }
  for (const [a, b, c] of legs) { g.moveTo(a[0] + s * 0.03, a[1] + s * 0.02); g.lineTo(b[0] + s * 0.03, b[1] - s * 0.03); g.moveTo(b[0] + s * 0.024, b[1] + s * 0.03); g.lineTo(c[0] + s * 0.024, c[1] - s * 0.04) }
  for (let i = -3; i <= 3; i++) { const [t1, t2] = P(hx + i * 0.008, 0.875); g.moveTo(t1, t2); g.lineTo(t1, t2 + s * 0.02) }
  g.stroke()
  const [ex, ey] = P(hx, 0.915)
  g.fillStyle = '#020000'; g.beginPath(); g.ellipse(ex - s * 0.02, ey, s * 0.015, s * 0.012, 0.15, 0, TAU); g.ellipse(ex + s * 0.02, ey, s * 0.015, s * 0.012, -0.15, 0, TAU); g.fill()
  // fusil à plasma tenu à deux mains, pointé vers la gauche
  const [gx, gy] = arms[1][2]
  g.save(); g.translate(gx, gy); g.rotate(aim * 0.4)
  g.fillStyle = '#0b0607'
  g.fillRect(-s * 0.34, -s * 0.026, s * 0.4, s * 0.052); g.fillRect(-s * 0.4, -s * 0.013, s * 0.07, s * 0.026); g.fillRect(-s * 0.02, s * 0.02, s * 0.03, s * 0.05)
  g.fillStyle = 'rgba(255,80,170,0.7)'; g.fillRect(-s * 0.3, -s * 0.006, s * 0.24, s * 0.01) // cellule d'énergie
  g.restore()
  const muzzle = [gx - Math.cos(aim * 0.4) * s * 0.4, gy - Math.sin(aim * 0.4) * s * 0.4]
  return { eyes: [[ex - s * 0.02, ey], [ex + s * 0.02, ey]], muzzle }
}

function skynetSetup(ctx, w, h) {
  const land = w > h
  const m = Math.min(w, h)
  const gy = h * (land ? 0.8 : 0.8)
  // ciel de fumée rougeoyante + deux couches de ruines
  const [sky, sk] = mk(w, gy)
  const smoke = glow('40,10,10'), lit = glow('170,40,20'), dark = glow('8,3,3')
  for (let i = 0; i < 90; i++) { sk.globalAlpha = rnd(0.3, 0.6); dot(sk, smoke, rnd(-0.1, 1.1) * w, rnd(-0.1, 0.9) * gy, rnd(0.08, 0.2) * m) }
  for (let i = 0; i < 26; i++) { sk.globalAlpha = rnd(0.06, 0.16); dot(sk, lit, rnd(w), gy * rnd(0.6, 1), rnd(0.1, 0.25) * m) }
  sk.globalAlpha = 1
  const farR = ruinsSkyline(w, gy * 0.62, '#2a0909', 0.15), nearR = ruinsSkyline(w, gy * 0.4, '#100304', 0.3)
  // sol : gravats, crânes, épaves
  const [gnd, gg] = mk(w, h - gy + m * 0.06)
  const go = m * 0.06
  gg.fillStyle = '#0a0203'
  gg.beginPath(); gg.moveTo(0, go)
  for (let x = 0; x <= w; x += 8) gg.lineTo(x, go - m * 0.02 * Math.abs(Math.sin(x * 0.013)) - rnd(m * 0.012))
  gg.lineTo(w, h); gg.lineTo(0, h); gg.fill()
  for (let i = 0; i < 70; i++) { // blocs de béton, arêtes rougies
    const x = rnd(w), y = go + rnd(0, 1) * (h - gy), r = rnd(6, 22) * (m / 800) * (1 + (y / (h - gy)))
    gg.fillStyle = '#120405'; gg.beginPath(); const nv = 5 + ((rnd(3)) | 0), a0 = rnd(TAU); for (let k = 0; k < nv; k++) { const a = a0 + (k * TAU) / nv, rr = r * rnd(0.5, 1.1); gg.lineTo(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr * 0.6) } gg.closePath(); gg.fill()
    gg.strokeStyle = 'rgba(255,70,40,0.25)'; gg.lineWidth = 1; gg.stroke()
  }
  for (let i = 0; i < (land ? 26 : 14); i++) { // crânes humains dans les gravats
    const x = rnd(w), y = go + rnd(0.01, 1) * (h - gy) * 0.9, r = rnd(3, 7) * (m / 800) * (1 + (y / (h - gy)) * 0.8)
    gg.fillStyle = `rgba(${(rnd(60, 90)) | 0},${(rnd(40, 55)) | 0},${(rnd(40, 50)) | 0},0.8)`
    gg.beginPath(); gg.ellipse(x, y, r, r * 0.85, 0, 0, TAU); gg.fill(); gg.fillRect(x - r * 0.55, y + r * 0.5, r * 1.1, r * 0.5)
    gg.fillStyle = '#050101'; gg.beginPath(); gg.arc(x - r * 0.35, y + r * 0.1, r * 0.25, 0, TAU); gg.arc(x + r * 0.35, y + r * 0.1, r * 0.25, 0, TAU); gg.fill()
  }
  gg.strokeStyle = '#1a0607'; gg.lineWidth = 2 // ferrailles
  for (let i = 0; i < 30; i++) { const x = rnd(w), y = go + rnd(h - gy); gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x + rnd(-30, 30), y - rnd(5, 30)); gg.stroke() }
  // faisceau de projecteur (pré-rendu, pointé vers le bas)
  const BL = h * 0.9, BW = m * 0.18
  const [beam, bg] = mk(BW, BL)
  const bgr = bg.createLinearGradient(0, 0, 0, BL)
  bgr.addColorStop(0, 'rgba(230,240,255,0.55)'); bgr.addColorStop(1, 'rgba(230,240,255,0)')
  bg.fillStyle = bgr; bg.beginPath(); bg.moveTo(BW * 0.47, 0); bg.lineTo(BW * 0.53, 0); bg.lineTo(BW, BL); bg.lineTo(0, BL); bg.fill()
  const fire = glow('255,110,30'), redE = glow('255,30,20'), white = glow('240,245,255'), plasma = glow('255,60,140'), blueA = glow('120,190,255'), ember = glow('255,140,60'), tracer = glow('255,190,90')
  const fires = Array.from({ length: 12 }, () => ({ x: rnd(w), y: gy - rnd(0, gy * 0.12), r: rnd(0.03, 0.08) * m, p: rnd(TAU) }))
  const puffs = Array.from({ length: 18 }, () => ({ x: rnd(w), y: rnd(gy * 0.3, gy), r: rnd(0.08, 0.16) * m, v: rnd(0.2, 0.5) }))
  const ash = Array.from({ length: 90 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.3, 1), p: rnd(TAU), e: Math.random() < 0.3 }))
  const T1 = { x: w * (land ? 0.84 : 0.74), s: h * (land ? 0.6 : 0.4) }
  const T2 = { x: w * 0.4, s: h * (land ? 0.17 : 0.13), y: gy + m * 0.02 }
  const hk = { x: w * 0.7, y: h * (land ? 0.3 : 0.32), dir: -1 }
  let t = 0, bolts = [], booms = [], nextShot = 80, bubble = null, nextBubble = 260, tracers = []
  const grain = grainLayer(0.07, true)
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(sky, 0, 0)
      ctx.drawImage(farR, 0, gy - farR.height)
      ctx.globalCompositeOperation = 'lighter'
      for (const f of fires) { ctx.globalAlpha = 0.3 + 0.15 * Math.sin(t * 0.13 + f.p) + rnd(0.06); dot(ctx, fire, f.x, f.y, f.r) }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.drawImage(nearR, 0, gy - nearR.height + 2)
      // fumées qui dérivent
      for (const p of puffs) { p.x += p.v; if (p.x - p.r > w) p.x = -p.r; ctx.globalAlpha = 0.25; dot(ctx, dark, p.x, p.y, p.r) }
      ctx.globalAlpha = 1
      // HK aérien : patrouille, deux projecteurs qui balaient le sol
      hk.x += hk.dir * 0.5
      if (hk.x < w * (land ? 0.45 : 0.3)) hk.dir = 1
      if (hk.x > w * 0.95) hk.dir = -1
      const hy = hk.y + Math.sin(t * 0.03) * 6, hs = m * (land ? 0.22 : 0.26)
      ctx.globalCompositeOperation = 'lighter'
      for (const [o, ph] of [[-0.12, 0], [0.12, 2]]) {
        const a = Math.sin(t * 0.012 + ph) * 0.45
        ctx.save(); ctx.translate(hk.x + o * hs, hy + hs * 0.18); ctx.rotate(a); ctx.globalAlpha = 0.22; ctx.drawImage(beam, -BW / 2, 0); ctx.restore()
        const gx = hk.x + o * hs - Math.tan(a) * (gy - hy), ga = Math.abs(a) < 1.1 ? 0.35 : 0
        ctx.globalAlpha = ga; dot(ctx, white, gx, gy + m * 0.01, m * 0.08)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.save(); ctx.translate(hk.x, hy); ctx.rotate(hk.dir * 0.05)
      ctx.fillStyle = '#0b0304'
      ctx.beginPath() // fuselage en coin, nez vers le spectateur
      ctx.moveTo(-hs * 0.2, -hs * 0.1); ctx.lineTo(hs * 0.2, -hs * 0.1); ctx.lineTo(hs * 0.26, hs * 0.0); ctx.lineTo(hs * 0.14, hs * 0.12); ctx.lineTo(hs * 0.05, hs * 0.2); ctx.lineTo(-hs * 0.05, hs * 0.2); ctx.lineTo(-hs * 0.14, hs * 0.12); ctx.lineTo(-hs * 0.26, hs * 0.0); ctx.closePath(); ctx.fill()
      for (const o of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(o * hs * 0.2, -hs * 0.04); ctx.lineTo(o * hs * 0.38, hs * 0.02); ctx.lineTo(o * hs * 0.38, hs * 0.06); ctx.lineTo(o * hs * 0.2, hs * 0.04); ctx.fill() // aile
        ctx.save(); ctx.translate(o * hs * 0.44, hs * 0.02); ctx.rotate(o * 0.1 + Math.sin(t * 0.02) * 0.05) // nacelle orientable
        ctx.beginPath(); ctx.ellipse(0, 0, hs * 0.08, hs * 0.13, 0, 0, TAU); ctx.fill()
        ctx.fillRect(-hs * 0.1, -hs * 0.15, hs * 0.2, hs * 0.04)
        ctx.strokeStyle = 'rgba(255,80,60,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 0, hs * 0.08, hs * 0.13, 0, -1.2, 0.6); ctx.stroke()
        ctx.restore()
      }
      ctx.strokeStyle = 'rgba(255,80,60,0.35)'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(hs * 0.2, -hs * 0.1); ctx.lineTo(hs * 0.26, 0); ctx.lineTo(hs * 0.05, hs * 0.2); ctx.stroke()
      ctx.fillStyle = 'rgba(255,40,30,0.8)'; ctx.fillRect(-hs * 0.1, hs * 0.03, hs * 0.2, hs * 0.018) // bandeau de capteurs
      ctx.restore()
      ctx.globalCompositeOperation = 'lighter' // poussée des réacteurs
      for (const o of [-1, 1]) { ctx.globalAlpha = 0.5 + rnd(0.2); dot(ctx, blueA, hk.x + o * hs * 0.44, hy + hs * 0.17, hs * 0.1); ctx.globalAlpha = 0.15; dot(ctx, blueA, hk.x + o * hs * 0.44, hy + hs * 0.3, hs * 0.22) }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = t % 30 < 15 ? 0.9 : 0.4; dot(ctx, redE, hk.x, hy + hs * 0.04, 9)
      ctx.globalAlpha = 0.6; dot(ctx, redE, hk.x - hs * 0.38, hy + hs * 0.04, 5); dot(ctx, redE, hk.x + hs * 0.38, hy + hs * 0.04, 5)
      // traçantes de la Résistance vers le HK
      if (Math.random() < 0.06) tracers.push({ x: rnd(0, w * 0.35), y: gy, tx: hk.x + rnd(-60, 60), ty: hy + rnd(-40, 40), k: 0 })
      for (const T of tracers) { T.k += 0.04; ctx.globalAlpha = 0.8; dot(ctx, tracer, lerp(T.x, T.tx, T.k), lerp(T.y, T.ty, T.k), 4) }
      tracers = tracers.filter((T) => T.k < 1)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(gnd, 0, gy - go)
      // bulle temporelle (Genisys) : sphère électrique qui grésille au sol
      if (!bubble && --nextBubble <= 0) bubble = { x: w * (land ? rnd(0.3, 0.55) : rnd(0.25, 0.5)), y: gy + m * 0.03, l: 0 }
      if (bubble) {
        const B = bubble; B.l++
        const k = Math.min(1, B.l / 20), r = m * 0.09 * k
        ctx.globalCompositeOperation = 'lighter'
        ctx.globalAlpha = 0.45; dot(ctx, blueA, B.x, B.y - r * 0.5, r * 2.4)
        ctx.strokeStyle = 'rgba(170,215,255,0.7)'; ctx.lineWidth = 1.2
        ctx.beginPath(); ctx.arc(B.x, B.y, r, Math.PI, TAU); ctx.stroke()
        for (let i = 0; i < 4; i++) {
          let a = rnd(Math.PI, TAU), d = 0; ctx.beginPath(); ctx.moveTo(B.x, B.y - r * 0.4)
          while (d < r) { d += r * 0.2; a += rnd(-0.4, 0.4); ctx.lineTo(B.x + Math.cos(a) * d, B.y - r * 0.4 + Math.sin(a) * d * 0.8) }
          ctx.strokeStyle = 'rgba(220,240,255,0.85)'; ctx.stroke()
        }
        if (B.l > 80) { ctx.globalAlpha = 0.06 * (1 - (B.l - 80) / 10); ctx.fillStyle = '#d8ecff'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 0.9; dot(ctx, white, B.x, B.y - r * 0.4, r * 1.6) }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        if (B.l > 90) { bubble = null; nextBubble = Math.round(rnd(380, 600)) }
      }
      // endosquelettes : un au loin qui marche, le grand qui scrute et tire
      T2.x -= 0.18; if (T2.x < -T2.s) T2.x = w * 0.6
      const e2 = drawEndo(ctx, T2.x, T2.y, T2.s, t, true, 0, 0.3)
      const scan = Math.sin(t * 0.015)
      const firing = nextShot < 8
      const e1 = drawEndo(ctx, T1.x, h * 1.005, T1.s, t, false, scan, 0.35 + Math.sin(t * 0.01) * 0.05)
      ctx.globalCompositeOperation = 'lighter'
      for (const [ex, ey] of [...e1.eyes, ...e2.eyes]) { ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 0.2); dot(ctx, redE, ex, ey, ey === e1.eyes[0][1] ? T1.s * 0.03 : T2.s * 0.035) }
      // tirs de plasma
      if (--nextShot <= 0) { bolts.push({ x: e1.muzzle[0], y: e1.muzzle[1], tx: rnd(0.05, 0.5) * w, ty: gy - rnd(0, gy * 0.25), k: 0 }); nextShot = Math.round(rnd(40, 110)) }
      if (firing) { ctx.globalAlpha = 0.8; dot(ctx, plasma, e1.muzzle[0], e1.muzzle[1], T1.s * 0.05) }
      for (const b of bolts) {
        b.k += 0.06
        const x = lerp(b.x, b.tx, b.k), y = lerp(b.y, b.ty, b.k), px = lerp(b.x, b.tx, Math.max(0, b.k - 0.1)), py = lerp(b.y, b.ty, Math.max(0, b.k - 0.1))
        ctx.globalAlpha = 0.9; ctx.strokeStyle = 'rgba(255,120,190,0.9)'; ctx.lineWidth = 3
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke()
        dot(ctx, plasma, x, y, 14)
        if (b.k >= 1) booms.push({ x, y, l: 1 })
      }
      bolts = bolts.filter((b) => b.k < 1)
      for (const B of booms) { B.l -= 0.03; ctx.globalAlpha = B.l * 0.8; dot(ctx, fire, B.x, B.y, m * 0.08 * (1.6 - B.l)); ctx.globalAlpha = B.l * B.l; dot(ctx, white, B.x, B.y, m * 0.02) }
      booms = booms.filter((B) => B.l > 0)
      // cendres et braises
      for (const a of ash) {
        a.y += a.e ? -a.v : a.v * 0.6; a.x += Math.sin(t * 0.02 + a.p) * 0.4 + 0.2
        if (a.y > h) a.y = 0
        if (a.y < 0) a.y = h
        ctx.globalAlpha = a.e ? 0.5 : 0.25; dot(ctx, a.e ? ember : white, a.x, a.y, a.e ? 2.2 : 1.6)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Le Hobbit : Erebor, salle du trésor, Smaug qui s'éveille sous l'or, l'Arkenstone ═════════════
function goldDune(g, w, y0, amp, freq, ph, top, bot, density) {
  const H = g.canvas.height
  const f = (x) => y0 - amp * (0.5 + 0.5 * Math.sin(x * freq + ph)) - amp * 0.35 * Math.sin(x * freq * 2.7 + ph * 2)
  const gr = g.createLinearGradient(0, y0 - amp * 1.4, 0, H)
  gr.addColorStop(0, top); gr.addColorStop(0.35, bot); gr.addColorStop(1, '#0a0502')
  g.fillStyle = gr
  g.beginPath(); g.moveTo(0, H)
  for (let x = 0; x <= w; x += 6) g.lineTo(x, f(x))
  g.lineTo(w, H); g.fill()
  // pièces : petits ovales clairs et ombres, plus denses en crête
  const n = Math.round(w * density)
  for (let i = 0; i < n; i++) {
    const x = rnd(w), y = f(x) + Math.pow(rnd(), 1.8) * (H - f(x)), r = rnd(1, 2.6) * (0.6 + (y / H) * 0.8)
    const lit = 1 - (y - f(x)) / (H - f(x) + 1)
    g.fillStyle = Math.random() < 0.7 ? `rgba(255,${(rnd(190, 235)) | 0},${(rnd(90, 150)) | 0},${(0.2 + lit * 0.6).toFixed(2)})` : 'rgba(40,18,4,0.6)'
    g.beginPath(); g.ellipse(x, y, r, r * 0.55, rnd(-0.3, 0.3), 0, TAU); g.fill()
  }
  return f
}

function ereborSetup(ctx, w, h) {
  const land = w > h
  const m = Math.min(w, h)
  // salle : piliers nains géométriques en perspective, linteau, chaînes
  const [hall, hg] = mk(w, h)
  const pillar = (x, pw, top, bot, col, edge) => {
    hg.fillStyle = col
    hg.fillRect(x - pw / 2, top, pw, bot - top)
    hg.beginPath(); hg.moveTo(x - pw * 0.5, top + pw * 0.9); hg.lineTo(x - pw * 0.9, top); hg.lineTo(x + pw * 0.9, top); hg.lineTo(x + pw * 0.5, top + pw * 0.9); hg.fill() // chapiteau évasé
    hg.fillRect(x - pw * 0.7, bot - pw * 0.4, pw * 1.4, pw * 0.4) // socle
    hg.strokeStyle = edge; hg.lineWidth = 1
    hg.beginPath() // cannelures et chevrons gravés
    for (let k = -0.3; k <= 0.31; k += 0.15) { hg.moveTo(x + k * pw, top + pw); hg.lineTo(x + k * pw, bot - pw * 0.5) }
    for (let y = top + pw * 1.6; y < bot - pw; y += pw * 1.2) { hg.moveTo(x - pw * 0.45, y); hg.lineTo(x, y - pw * 0.35); hg.lineTo(x + pw * 0.45, y) }
    hg.stroke()
    hg.fillStyle = edge; hg.fillRect(x + pw * 0.38, top + pw, pw * 0.08, bot - top - pw * 1.4) // arête éclairée par l'or
  }
  const rows = [[0.035, '#2a1608', 'rgba(255,170,70,0.10)', 0.5], [0.06, '#1a0d05', 'rgba(255,170,70,0.14)', 0.62], [0.11, '#0c0603', 'rgba(255,170,70,0.18)', 0.85]]
  for (const [pwk, col, edge, bot] of rows) {
    const pw = m * pwk, gap = pw * (land ? 6 : 5)
    for (let x = rnd(gap); x < w + pw; x += gap) pillar(x, pw, -pw, h * bot, col, edge)
    hg.fillStyle = col; hg.fillRect(0, 0, w, pw * 0.9) // linteau
  }
  hg.strokeStyle = 'rgba(20,10,4,0.9)'; hg.lineWidth = 2 // chaînes qui pendent
  for (let i = 0; i < 6; i++) { const x = rnd(w * 0.3, w), L = rnd(0.15, 0.4) * h; hg.setLineDash([4, 3]); hg.beginPath(); hg.moveTo(x, 0); hg.quadraticCurveTo(x + rnd(-20, 20), L * 0.6, x + rnd(-10, 10), L); hg.stroke() }
  hg.setLineDash([])
  // rayon de lumière qui tombe d'une ouverture haute
  const sg = hg // le rayon est peint directement dans la salle (couche statique)
  sg.globalCompositeOperation = 'lighter'
  const sx = w * (land ? 0.62 : 0.7)
  const sgr = sg.createLinearGradient(sx, 0, sx - w * 0.2, h * 0.8)
  sgr.addColorStop(0, 'rgba(255,220,150,0.28)'); sgr.addColorStop(1, 'rgba(255,200,120,0)')
  sg.fillStyle = sgr; sg.beginPath(); sg.moveTo(sx - m * 0.04, 0); sg.lineTo(sx + m * 0.06, 0); sg.lineTo(sx - w * 0.08, h * 0.85); sg.lineTo(sx - w * 0.32, h * 0.85); sg.fill()
  sg.globalCompositeOperation = 'source-over'
  // trois mers d'or
  const [gold, gg] = mk(w, h)
  const fFar = goldDune(gg, w, h * 0.66, h * 0.08, 0.006, 1, '#a86a1c', '#4a2a0a', 1.2)
  const fMid = goldDune(gg, w, h * 0.78, h * 0.09, 0.0045, 3, '#d8962e', '#6a3c0c', 2.2)
  gg.fillStyle = '#1a0c03' // coupes et heaumes qui dépassent
  for (let i = 0; i < 8; i++) { const x = rnd(w), y = fMid(x) + 4, s = rnd(6, 12) * (m / 800); gg.beginPath(); gg.moveTo(x - s, y - s * 1.6); gg.lineTo(x + s, y - s * 1.6); gg.lineTo(x + s * 0.3, y - s * 0.7); gg.lineTo(x + s * 0.2, y); gg.lineTo(x - s * 0.2, y); gg.lineTo(x - s * 0.3, y - s * 0.7); gg.fill() }
  const [goldN, gn] = mk(w, h) // dune du premier plan, dessinée devant le cou de Smaug
  const fNear = goldDune(gn, w, h * 0.95, h * 0.1, 0.0035, 5, '#f0b44a', '#7a460e', 3.2)
  // Smaug : dos hérissé qui affleure de l'or (pré-rendu)
  const SB = land ? w * 0.84 : w * 0.74, L = m * (land ? 0.19 : 0.2)
  gg.fillStyle = '#120806'
  for (let i = 0; i < 4; i++) { // ondulations du corps
    const cx = SB - i * L * 0.9 - L * 0.4, cy = fMid(cx) + 6, r = L * (0.5 - i * 0.07)
    gg.beginPath(); gg.ellipse(cx, cy, r * 1.3, r * 0.55, 0, Math.PI, TAU); gg.fill()
    for (let k = -2; k <= 2; k++) { const px = cx + k * r * 0.4, py = cy - r * 0.55 * Math.sqrt(1 - (k / 3) ** 2); gg.beginPath(); gg.moveTo(px - r * 0.1, py + 2); gg.lineTo(px + r * 0.05, py - r * 0.35); gg.lineTo(px + r * 0.12, py + 2); gg.fill() }
  }
  const neckB = { x: SB + L * 0.35, y: h * 0.98 }
  // aile repliée qui se dresse derrière l'épaule : doigts osseux et membrane festonnée
  const wgx = hg // aile peinte dans la couche statique de la salle
  const sh = { x: SB + L * 0.5, y: fMid(SB + L * 0.5) }, elb = { x: SB + L * 0.35, y: sh.y - L * 2.3 }
  const tips = [[SB + L * 1.25, elb.y - L * 0.25], [SB + L * 1.45, elb.y + L * 0.7], [SB + L * 1.3, elb.y + L * 1.5], [SB + L * 0.95, sh.y - L * 0.05]]
  wgx.fillStyle = 'rgba(30,14,8,0.92)'
  wgx.beginPath(); wgx.moveTo(sh.x, sh.y); wgx.lineTo(elb.x, elb.y)
  for (const [x, y] of tips) wgx.quadraticCurveTo((elb.x + x) / 2 + L * 0.25, (elb.y + y) / 2 + L * 0.2, x, y)
  wgx.closePath(); wgx.fill()
  wgx.strokeStyle = '#120806'; wgx.lineCap = 'round'
  wgx.lineWidth = L * 0.12; wgx.beginPath(); wgx.moveTo(sh.x, sh.y); wgx.lineTo(elb.x, elb.y); wgx.stroke()
  wgx.lineWidth = L * 0.05; wgx.beginPath(); for (const [x, y] of tips) { wgx.moveTo(elb.x, elb.y); wgx.lineTo(x, y) } wgx.stroke()
  wgx.fillStyle = '#120806'; wgx.beginPath(); wgx.moveTo(elb.x - L * 0.08, elb.y); wgx.lineTo(elb.x - L * 0.05, elb.y - L * 0.3); wgx.lineTo(elb.x + L * 0.08, elb.y); wgx.fill() // griffe du pouce
  wgx.strokeStyle = 'rgba(255,150,60,0.25)'; wgx.lineWidth = 1.5; wgx.beginPath(); wgx.moveTo(sh.x - 2, sh.y); wgx.lineTo(elb.x - 2, elb.y); wgx.stroke()
  const amber = glow('255,170,40'), fireG = glow('255,120,30'), hot = glow('255,230,160'), red = glow('200,50,10'), white = glow('245,250,255'), blue = glow('170,210,255'), glint = glow('255,235,170'), dust = glow('255,210,150'), smoke = glow('30,16,8')
  const glints = Array.from({ length: 70 }, () => { const x = rnd(w), i = (rnd(3)) | 0, f = [fFar, fMid, fNear][i]; return { x, y: f(x) + rnd(4, 40), p: rnd(TAU), v: rnd(0.03, 0.08), s: rnd(3, 7), near: i === 2 } })
  const sparkle = (ctx, near) => { // scintillements en croix sur l'or
    ctx.globalCompositeOperation = 'lighter'
    for (const G of glints) {
      if (G.near !== near) continue
      const k = Math.max(0, Math.sin(t * G.v + G.p)) ** 6
      if (k < 0.05) continue
      ctx.globalAlpha = k; dot(ctx, glint, G.x, G.y, G.s)
      ctx.strokeStyle = `rgba(255,245,210,${k * 0.8})`; ctx.lineWidth = 1
      ctx.beginPath(); ctx.moveTo(G.x - G.s * 1.6, G.y); ctx.lineTo(G.x + G.s * 1.6, G.y); ctx.moveTo(G.x, G.y - G.s * 1.6); ctx.lineTo(G.x, G.y + G.s * 1.6); ctx.stroke()
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
  }
  const motes = Array.from({ length: 50 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.1, 0.4), p: rnd(TAU) }))
  const ark = { x: w * (land ? 0.26 : 0.22), y: fFar(w * (land ? 0.26 : 0.22)) - m * 0.01 }
  let flames = [], slides = [], t = 0, phase = 0, breath = null, nextBreath = 260
  const grain = grainLayer(0.06, true)
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(hall, 0, 0)
      ctx.globalCompositeOperation = 'lighter'
      for (const d of motes) { // poussière dans le rayon
        d.y += d.v; d.x += Math.sin(t * 0.01 + d.p) * 0.3
        if (d.y > h) { d.y = 0; d.x = rnd(w) }
        ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 0.05 + d.p); dot(ctx, dust, d.x, d.y, 2.2)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(gold, 0, 0)
      // l'Arkenstone : cœur de la montagne, rayons prismatiques
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.5 + 0.15 * Math.sin(t * 0.04); dot(ctx, blue, ark.x, ark.y, m * 0.08)
      ctx.globalAlpha = 0.9; dot(ctx, white, ark.x, ark.y, m * 0.015)
      ctx.lineWidth = 1.2
      for (let i = 0; i < 6; i++) {
        const a = t * 0.008 + (i * Math.PI) / 3, L2 = m * (0.05 + 0.03 * Math.sin(t * 0.05 + i))
        ctx.strokeStyle = ['rgba(200,230,255,0.5)', 'rgba(255,200,240,0.4)', 'rgba(200,255,230,0.4)'][i % 3]
        ctx.beginPath(); ctx.moveTo(ark.x, ark.y); ctx.lineTo(ark.x + Math.cos(a) * L2, ark.y + Math.sin(a) * L2); ctx.stroke()
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      sparkle(ctx, false)
      // Smaug : cou qui se dresse, tête qui balaie la salle, œil qui s'ouvre
      phase += 0.004
      const heat = breath ? Math.min(1, breath.l / 40) : Math.max(0, Math.sin(t * 0.02)) * 0.3
      const hx = SB - L * (land ? 1.2 : 1.0) + Math.sin(phase * 3) * L * 0.15, hy = h * (land ? 0.4 : 0.5) + Math.sin(phase * 5) * L * 0.08 + Math.sin(t * 0.03) * L * 0.02
      const cpx = neckB.x + L * 0.45, cpy = hy - L * 0.3
      ctx.strokeStyle = '#120806'; ctx.lineCap = 'round'
      const qb = (k, o) => [(1 - k) * (1 - k) * neckB.x + 2 * (1 - k) * k * cpx + k * k * (hx + L * 0.2), (1 - k) * (1 - k) * neckB.y + 2 * (1 - k) * k * cpy + k * k * hy + (o || 0)]
      for (let i = 0; i < 10; i++) { // cou effilé : épais à l'épaule, fin sous la tête
        const [x0, y0] = qb(i / 10), [x1, y1] = qb((i + 1) / 10)
        ctx.lineWidth = L * (0.62 - i * 0.034); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke()
      }
      ctx.strokeStyle = 'rgba(255,160,70,0.22)'; ctx.lineWidth = 2 // reflet de l'or sous la gorge
      ctx.beginPath(); for (let i = 0; i <= 10; i++) { const [x, y] = qb(i / 10, L * (0.29 - i * 0.016)); i ? ctx.lineTo(x - L * 0.05, y) : ctx.moveTo(x - L * 0.05, y) } ctx.stroke()
      // braise intérieure : la gorge rougeoie à travers les écailles
      ctx.globalCompositeOperation = 'lighter'
      for (let k = 0.15; k < 0.95; k += 0.1) {
        const x = (1 - k) * (1 - k) * neckB.x + 2 * (1 - k) * k * cpx + k * k * (hx + L * 0.2), y = (1 - k) * (1 - k) * neckB.y + 2 * (1 - k) * k * cpy + k * k * hy
        ctx.globalAlpha = (0.12 + heat * 0.5) * (0.6 + 0.4 * Math.sin(t * 0.2 - k * 8)); dot(ctx, red, x, y + L * 0.08, L * 0.22)
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.fillStyle = '#120806' // épines le long du cou
      for (let k = 0.1; k < 0.95; k += 0.09) {
        const x = (1 - k) * (1 - k) * neckB.x + 2 * (1 - k) * k * cpx + k * k * (hx + L * 0.2), y = (1 - k) * (1 - k) * neckB.y + 2 * (1 - k) * k * cpy + k * k * hy - L * 0.18
        ctx.beginPath(); ctx.moveTo(x - L * 0.06, y + L * 0.04); ctx.lineTo(x + L * 0.04, y - L * 0.14); ctx.lineTo(x + L * 0.07, y + L * 0.04); ctx.fill()
      }
      // tête (tournée vers la gauche)
      const jaw = breath ? Math.min(1, breath.l / 20) * 0.12 : 0
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.sin(phase * 4) * 0.06 - jaw)
      const H = [[-1, -0.02], [-0.82, -0.12], [-0.55, -0.18], [-0.32, -0.3], [-0.05, -0.32], [0.2, -0.26], [0.32, -0.05], [0.25, 0.18], [0.0, 0.24], [-0.45, 0.12], [-0.88, 0.06]]
      poly(ctx, H, 0, 0, L); ctx.fillStyle = '#140907'; ctx.fill()
      ctx.beginPath() // cornes
      ctx.moveTo(-0.02 * L, -0.3 * L); ctx.quadraticCurveTo(0.35 * L, -0.55 * L, 0.75 * L, -0.5 * L); ctx.lineTo(0.15 * L, -0.24 * L)
      ctx.moveTo(0.12 * L, -0.2 * L); ctx.quadraticCurveTo(0.45 * L, -0.32 * L, 0.7 * L, -0.22 * L); ctx.lineTo(0.22 * L, -0.1 * L); ctx.fill()
      ctx.strokeStyle = 'rgba(255,170,80,0.3)'; ctx.lineWidth = 1.5 // liseré d'or réfléchi
      ctx.beginPath(); H.slice(6).forEach(([x, y], i) => (i ? ctx.lineTo(x * L, y * L) : ctx.moveTo(x * L, y * L))); ctx.stroke()
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1 // écailles
      for (let i = 0; i < 10; i++) { const x = rnd(-0.8, 0.15) * L, y = rnd(-0.15, 0.12) * L; ctx.beginPath(); ctx.arc(x, y, L * 0.03, 0, Math.PI); ctx.stroke() }
      ctx.fillStyle = 'rgba(255,200,120,0.5)'; ctx.fillRect(-0.95 * L, -0.06 * L, L * 0.04, L * 0.02) // naseau
      // l'œil : s'ouvre lentement, pupille fendue
      const cyc = (t % 420) / 420, open = cyc < 0.15 ? cyc / 0.15 : cyc < 0.85 ? 1 : cyc < 0.9 ? 1 - (cyc - 0.85) / 0.05 : cyc < 0.92 ? 0 : (cyc - 0.92) / 0.08
      const ex = -0.28 * L, ey = -0.16 * L
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.35 + open * 0.4; dot(ctx, amber, ex, ey, L * 0.22)
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.fillStyle = '#ffb21a'; ctx.beginPath(); ctx.ellipse(ex, ey, L * 0.075, L * 0.045 * Math.max(0.05, open), -0.15, 0, TAU); ctx.fill()
      ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.ellipse(ex - L * 0.01, ey, L * 0.03, L * 0.025 * Math.max(0.05, open), -0.15, 0, TAU); ctx.fill()
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(ex + Math.sin(t * 0.01) * L * 0.02, ey, L * 0.009, L * 0.042 * Math.max(0.05, open), 0, 0, TAU); ctx.fill()
      ctx.restore()
      ctx.globalAlpha = 1
      ctx.drawImage(goldN, 0, 0)
      sparkle(ctx, true)
      // souffle de feu : la gorge s'embrase puis un jet de flammes vers le bas-gauche
      if (!breath && --nextBreath <= 0) breath = { l: 0 }
      const mx = hx - L * Math.cos(Math.sin(phase * 4) * 0.06), my = hy + L * 0.06
      if (breath) {
        breath.l++
        if (breath.l > 40 && breath.l < 110) for (let i = 0; i < 3; i++) flames.push({ x: mx, y: my, vx: -rnd(5, 9), vy: rnd(1.5, 4.5), a: 0, r: L * rnd(0.05, 0.1) })
        if (breath.l === 60) for (let i = 0; i < 30; i++) { const x = rnd(w * 0.2, w * 0.7); slides.push({ x, y: fMid(x), v: rnd(0.4, 1.2), l: 1 }) }
        if (breath.l > 150) { breath = null; nextBreath = Math.round(rnd(380, 560)) }
      }
      ctx.globalCompositeOperation = 'lighter'
      for (const f of flames) {
        f.x += f.vx; f.y += f.vy; f.vx *= 0.985; f.vy -= 0.05; f.a++; f.r *= 1.03
        const k = f.a / 45
        ctx.globalAlpha = (1 - k) * 0.6; dot(ctx, k < 0.3 ? hot : k < 0.6 ? fireG : red, f.x, f.y, f.r)
      }
      flames = flames.filter((f) => f.a < 45)
      if (flames.length > 30) { ctx.globalAlpha = 0.05; ctx.fillStyle = '#ff9a40'; ctx.fillRect(0, 0, w, h) }
      // pièces qui glissent le long des dunes
      for (const s of slides) { s.x -= s.v; s.y += s.v * 0.4; s.l -= 0.01; ctx.globalAlpha = s.l * 0.8; dot(ctx, glint, s.x, s.y, 3) }
      slides = slides.filter((s) => s.l > 0)
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      // fumée des naseaux
      ctx.globalAlpha = 0.18 + 0.1 * Math.sin(t * 0.03); dot(ctx, smoke, hx - L * 0.9, hy - L * 0.25 - (t % 60) * 0.4, L * 0.25)
      ctx.globalAlpha = 1
      grain(ctx, w, h)
    },
  }
}

// ═════════════ Godzilla (2014) : San Francisco dans les cendres, plaques dorsales, souffle atomique, saut HALO ═════════════
// silhouette (tournée vers la gauche) : tête petite, cou massif, épaules voûtées ; le dos = indices 5 à 14
const GODZ = [[3, 27], [6, 24], [9, 22], [14, 20], [19, 18.5], [24, 19], [28, 19], [33, 17], [40, 14.5], [48, 13.5], [56, 15], [63, 20], [70, 30], [76, 45], [80, 62], [82, 80], [84, 100], [12, 100], [14, 85], [16, 70], [18, 56], [21, 45], [22, 37], [19, 33], [12, 32], [6, 30.5], [3, 29]]
const GODZ_ARM = [[26, 46], [18, 57], [12, 65], [6, 70], [8, 68], [8.5, 72.5], [11, 69.5], [12.5, 74], [14, 69], [18, 64], [25, 57], [32, 52]]

function godzillaSetup(ctx, w, h) {
  const land = w > h
  const m = Math.min(w, h)
  const gy = h * (land ? 0.74 : 0.72) // pied des tours
  // fumées pré-rendues
  const [sky, sk] = mk(w, gy)
  const sm = glow('60,72,86'), smD = glow('14,18,24'), orange = glow('255,120,40')
  for (let i = 0; i < 100; i++) { sk.globalAlpha = rnd(0.15, 0.35); dot(sk, Math.random() < 0.5 ? sm : smD, rnd(-0.1, 1.1) * w, rnd(0, 1) * gy, rnd(0.08, 0.22) * m) }
  for (let i = 0; i < 12; i++) { sk.globalAlpha = rnd(0.1, 0.25); dot(sk, orange, rnd(w), gy * rnd(0.85, 1), rnd(0.1, 0.2) * m) }
  sk.globalAlpha = 1
  // ville : plan lointain brumeux, plan proche ; fenêtres à part pour les coupures de courant
  const city = (H, col, n) => {
    const [c, g] = mk(w, H); const [wc, wg] = mk(w, H)
    let x = -10
    while (x < w) {
      const bw = rnd(18, 50) * (m / 800), bh = H * rnd(0.25, 1)
      g.fillStyle = col; g.fillRect(x, H - bh, bw, bh)
      if (Math.random() < 0.15) { g.beginPath(); g.moveTo(x, H - bh); g.lineTo(x + bw / 2, H - bh - bw * 1.2); g.lineTo(x + bw, H - bh); g.fill() } // flèche (Transamerica)
      if (Math.random() < 0.2) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(x + bw * rnd(0.3, 1), H - bh - 1); g.lineTo(x + bw + 1, H - bh - 1); g.lineTo(x + bw + 1, H - bh + bh * rnd(0.1, 0.3)); g.fill(); g.globalCompositeOperation = 'source-over' } // tour éventrée
      for (let i = 0; i < n * bh / H; i++) { wg.fillStyle = `rgba(255,${(rnd(200, 235)) | 0},${(rnd(140, 190)) | 0},${rnd(0.3, 0.8)})`; wg.fillRect(x + rnd(bw - 2), H - rnd(bh - 3), 1.6, 1.6) }
      x += bw + rnd(0, 6)
    }
    return [c, wc]
  }
  const [farC, farW] = city(gy * 0.45, '#1a2430', 14), [nearC, nearW] = city(gy * 0.32, '#0a0f15', 22)
  // Golden Gate dans la brume, à gauche
  const bTop = h * 0.3
  const [bridge, bg] = mk(w, h - bTop)
  bg.translate(0, -bTop)
  const deckY = gy + (h - gy) * 0.06, t1 = w * (land ? 0.05 : 0.08), t2 = w * (land ? 0.3 : 0.56), TH = h * (land ? 0.24 : 0.2)
  bg.fillStyle = '#0c0a0c'; bg.strokeStyle = '#0c0a0c'
  for (const tx of [t1, t2]) {
    const tw = m * 0.018
    for (const o of [-1, 1]) bg.fillRect(tx + o * tw - tw * 0.3, deckY - TH, tw * 0.6, TH + (h - deckY))
    for (let k = 0; k < 4; k++) bg.fillRect(tx - tw, deckY - TH + k * TH * 0.24, tw * 2, tw * 0.5) // traverses
  }
  bg.lineWidth = 2
  bg.beginPath(); bg.moveTo(-w * 0.2, deckY - TH * 0.2); bg.quadraticCurveTo((-w * 0.2 + t1) / 2, deckY - TH * 0.3, t1, deckY - TH); bg.quadraticCurveTo((t1 + t2) / 2, deckY + TH * 0.15, t2, deckY - TH); bg.quadraticCurveTo(t2 + (t2 - t1) * 0.5, deckY - TH * 0.2, t2 + (t2 - t1), deckY); bg.stroke()
  bg.lineWidth = 0.8 // suspentes
  for (let x = t1; x < t2; x += 6) { const k = (x - t1) / (t2 - t1), cy = (1 - k) * (1 - k) * (deckY - TH) + 2 * (1 - k) * k * (deckY + TH * 0.15) + k * k * (deckY - TH); bg.beginPath(); bg.moveTo(x, cy); bg.lineTo(x, deckY); bg.stroke() }
  bg.fillRect(-10, deckY, t2 + (t2 - t1), m * 0.012)
  for (let x = 0; x < t2 + (t2 - t1); x += 9) { bg.fillStyle = 'rgba(255,200,120,0.7)'; bg.fillRect(x, deckY - 1, 2, 2) }
  bg.globalCompositeOperation = 'source-atop'; bg.fillStyle = 'rgba(170,60,35,0.3)'; bg.fillRect(0, 0, w, h) // rouge « International Orange » éteint dans la brume
  // Godzilla
  const GH = h * (land ? 0.8 : 0.56), k = GH / 100, gx = w * (land ? 0.58 : 0.4), gTop = gy + GH * 0.12 - GH
  const back = GODZ.slice(5, 16)
  const plates = []
  for (let i = 0; i < back.length - 1; i++) for (let s = 0; s < 1; s += 0.34) {
    const [x0, y0] = back[i], [x1, y1] = back[i + 1], x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s
    const len = Math.hypot(x1 - x0, y1 - y0), nx = (y1 - y0) / len, ny = -(x1 - x0) / len
    const pos = plates.length / 30, size = 2.5 + 6.5 * Math.sin(Math.min(1, pos) * Math.PI) ** 0.6
    plates.push({ x: gx + x * k, y: gTop + y * k, nx: -nx * -1, ny, size: size * k })
  }
  const gzTop = Math.max(0, gTop - 12 * k), gzL = Math.max(0, gx - 2 * k)
  const [gz, gzg] = mk(w - gzL, gy - gzTop + 4)
  gzg.translate(-gzL, -gzTop)
  gzg.fillStyle = '#05080c'
  poly(gzg, GODZ, gx, gTop, k); gzg.fill()
  poly(gzg, GODZ_ARM, gx, gTop, k); gzg.fill()
  for (const P of plates) { // plaques dorsales en feuille d'érable
    const s = P.size, bx = P.x, by = P.y, ox = P.nx, oy = P.ny, px = -oy, py = ox
    gzg.beginPath()
    gzg.moveTo(bx - px * s * 0.5, by - py * s * 0.5)
    gzg.lineTo(bx + ox * s * 0.5 - px * s * 0.45, by + oy * s * 0.5 - py * s * 0.45)
    gzg.lineTo(bx + ox * s * 0.6 - px * s * 0.15, by + oy * s * 0.6 - py * s * 0.15)
    gzg.lineTo(bx + ox * s * 1.1, by + oy * s * 1.1)
    gzg.lineTo(bx + ox * s * 0.6 + px * s * 0.2, by + oy * s * 0.6 + py * s * 0.2)
    gzg.lineTo(bx + ox * s * 0.45 + px * s * 0.5, by + oy * s * 0.45 + py * s * 0.5)
    gzg.lineTo(bx + px * s * 0.5, by + py * s * 0.5)
    gzg.fill()
    P.gx = bx + ox * s * 0.55; P.gy = by + oy * s * 0.55
  }
  gzg.globalCompositeOperation = 'source-atop' // peau rugueuse + liseré bleuté
  gzg.strokeStyle = 'rgba(120,160,190,0.12)'; gzg.lineWidth = 1
  for (let i = 0; i < 300; i++) { const x = gx + rnd(5, 76) * k, y = gTop + rnd(5, 100) * k; gzg.beginPath(); gzg.arc(x, y, rnd(1, 3), 0, Math.PI); gzg.stroke() }
  gzg.fillStyle = 'rgba(255,190,140,0.5)'; gzg.beginPath(); gzg.arc(gx + 15 * k, gTop + 21.5 * k, 0.6 * k, 0, TAU); gzg.fill() // œil
  gzg.strokeStyle = 'rgba(0,0,0,0.6)'; gzg.lineWidth = 0.5 * k; gzg.beginPath(); gzg.moveTo(gx + 4 * k, gTop + 28 * k); gzg.lineTo(gx + 13 * k, gTop + 27 * k); gzg.stroke() // gueule
  gzg.globalCompositeOperation = 'source-over' // liseré froid sur les arêtes du dos
  gzg.strokeStyle = 'rgba(140,190,220,0.28)'; gzg.lineWidth = 1.5
  gzg.beginPath(); GODZ.slice(0, 16).forEach(([x, y], i) => (i ? gzg.lineTo(gx + x * k, gTop + y * k) : gzg.moveTo(gx + x * k, gTop + y * k))); gzg.stroke()
  plates.sort((a, b) => b.y - a.y) // du bas (queue) vers la nuque
  const mouth = { x: gx + 4 * k, y: gTop + 28 * k }
  // projecteurs
  const BL = h, BW = m * 0.12
  const [beam, bmg] = mk(BW, BL)
  const bgr = bmg.createLinearGradient(0, BL, 0, 0)
  bgr.addColorStop(0, 'rgba(200,225,255,0.35)'); bgr.addColorStop(1, 'rgba(200,225,255,0)')
  bmg.fillStyle = bgr; bmg.beginPath(); bmg.moveTo(BW * 0.45, BL); bmg.lineTo(BW * 0.55, BL); bmg.lineTo(BW, 0); bmg.lineTo(0, 0); bmg.fill()
  const lights = [[w * 0.22, 0], [w * 0.5, 2], [w * 0.88, 4]]
  sk.drawImage(farC, 0, gy - farC.height) // ville lointaine fondue dans le ciel pré-rendu
  const [front, fg] = mk(w, h - bTop) // premier plan statique : ville proche, baie, reflets, pont
  fg.translate(0, -bTop)
  fg.drawImage(nearC, 0, gy - nearC.height + 2)
  fg.fillStyle = '#04070b'; fg.fillRect(0, gy, w, h - gy)
  fg.save(); fg.globalAlpha = 0.25; fg.translate(0, gy * 1.8 + 2); fg.scale(1, -0.8); fg.drawImage(nearW, 0, gy - nearC.height + 2); fg.restore()
  fg.drawImage(bridge, 0, bTop)
  const blueG = glow('90,200,255'), core = glow('220,245,255'), redF = glow('255,40,30'), ash = glow('200,210,220'), fireG = glow('255,140,50')
  const flakes = Array.from({ length: 90 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.4, 1.2), r: rnd(0.8, 2.2), p: rnd(TAU) }))
  const puffs = Array.from({ length: 8 }, () => ({ x: rnd(w), y: gy + rnd(-0.05, 0.02) * h, r: rnd(0.08, 0.15) * m, v: rnd(0.15, 0.4) }))
  const hx0 = w * (land ? 0.47 : 0.3)
  const jumpers = Array.from({ length: 5 }, (_, i) => ({ x: hx0 + i * m * 0.012, y: -i * h * 0.08, trail: [] }))
  const cityFires = Array.from({ length: 6 }, () => ({ x: rnd(w * 0.15, w), y: gy - rnd(0, gy * 0.08), r: rnd(0.03, 0.06) * m, p: rnd(TAU) }))
  let cSmoke = []
  let t = 0, charge = -1, nextCharge = 200, beamL = 0, blackout = 0, nextBlack = 320, jet = null, nextJet = 150
  const grain = grainLayer(0.07, false)
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(sky, 0, 0)
      // projecteurs qui fouillent le ciel
      ctx.globalCompositeOperation = 'lighter'
      for (const [x, ph] of lights) { ctx.save(); ctx.translate(x, gy); ctx.rotate(Math.sin(t * 0.008 + ph) * 0.5); ctx.globalAlpha = 0.5; ctx.drawImage(beam, -BW / 2, -BL); ctx.restore() }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // saut HALO : cinq fusées rouges qui tombent du ciel
      for (const J of jumpers) {
        J.y += h * 0.0016; J.x += Math.sin(t * 0.02 + J.y * 0.01) * 0.2
        if (J.y > gy) { J.y = -rnd(0.05, 0.3) * h; J.trail.length = 0 }
        if (J.y > 0) { J.trail.push(J.x, J.y); if (J.trail.length > 80) J.trail.splice(0, 2) }
        for (let i = 0; i < J.trail.length; i += 8) { const kk = i / J.trail.length; ctx.globalAlpha = kk * 0.3; dot(ctx, sm, J.trail[i] + (1 - kk) * 8, J.trail[i + 1], 4 + (1 - kk) * 14) }
        ctx.globalCompositeOperation = 'lighter'
        for (let i = J.trail.length - 30; i < J.trail.length; i += 4) if (i >= 0) { ctx.globalAlpha = ((i - J.trail.length + 30) / 30) * 0.5; dot(ctx, redF, J.trail[i], J.trail[i + 1], 5) }
        if (J.y > 0) { ctx.globalAlpha = 0.9 + rnd(0.1); dot(ctx, redF, J.x, J.y, 9) }
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      }
      ctx.globalAlpha = 0.6 * (1 - blackout); ctx.drawImage(farW, 0, gy - farC.height); ctx.globalAlpha = 1
      // Godzilla : respiration, plaques qui s'illuminent de la queue à la nuque, puis souffle atomique
      const br = Math.sin(t * 0.02) * GH * 0.004
      ctx.drawImage(gz, gzL, gzTop + br)
      if (charge < 0 && --nextCharge <= 0) charge = 0
      ctx.globalCompositeOperation = 'lighter'
      if (charge >= 0) {
        charge++
        const lit = charge * 0.4
        plates.forEach((P, i) => { const a = Math.max(0, Math.min(1, (lit - i) / 3)); if (a > 0) { ctx.globalAlpha = a * (0.75 + rnd(0.25)); dot(ctx, blueG, P.gx, P.gy + br, P.size * 1.4); ctx.globalAlpha = a * 0.6; dot(ctx, core, P.gx, P.gy + br, P.size * 0.5) } })
        if (lit > plates.length + 4) { // souffle
          beamL = Math.min(1, beamL + 0.08)
          const tx = w * (land ? 0.12 : 0.05), ty = gy + (h - gy) * 0.1
          const mx = mouth.x, my = mouth.y + br
          for (const [lw, a] of [[28, 0.12], [12, 0.35], [4, 0.95]]) {
            ctx.strokeStyle = `rgba(150,220,255,${a * beamL})`; ctx.lineWidth = lw * (m / 800) * (0.85 + rnd(0.3))
            ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(lerp(mx, tx, beamL), lerp(my, ty, beamL)); ctx.stroke()
          }
          ctx.globalAlpha = 0.9; dot(ctx, core, mx, my, m * 0.04)
          if (beamL >= 1) { ctx.globalAlpha = 0.8; dot(ctx, blueG, tx, ty, m * (0.12 + rnd(0.04))); dot(ctx, fireG, tx, ty, m * 0.18) }
          ctx.globalAlpha = 0.05; ctx.fillStyle = '#bfe8ff'; ctx.fillRect(0, 0, w, h)
        }
        if (lit > plates.length + 50) { charge = -1; beamL = 0; nextCharge = Math.round(rnd(380, 560)) }
      } else {
        plates.forEach((P, i) => { ctx.globalAlpha = 0.1 + 0.08 * Math.sin(t * 0.04 - i * 0.4); dot(ctx, blueG, P.gx, P.gy + br, P.size) })
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      // brume au pied du monstre, puis la ville proche et le pont
      for (const p of puffs) { p.x += p.v; if (p.x - p.r > w) p.x = -p.r; ctx.globalAlpha = 0.3; dot(ctx, sm, p.x, p.y, p.r) }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'lighter' // incendies dans la ville
      for (const F of cityFires) { ctx.globalAlpha = 0.3 + 0.15 * Math.sin(t * 0.12 + F.p) + rnd(0.08); dot(ctx, fireG, F.x, F.y, F.r) }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.drawImage(front, 0, bTop)
      for (const F of cityFires) { // colonnes de fumée
        if (Math.random() < 0.08 && cSmoke.length < 36) cSmoke.push({ x: F.x, y: F.y - F.r * 0.3, r: F.r * 0.4, a: 0.4 })
      }
      for (const p of cSmoke) { p.y -= 0.6; p.x += 0.25; p.r += 0.18; p.a *= 0.988; ctx.globalAlpha = p.a; dot(ctx, smD, p.x, p.y, p.r) }
      cSmoke = cSmoke.filter((p) => p.a > 0.03)
      ctx.globalAlpha = 1
      if (--nextBlack <= 0 && !blackout) blackout = 1
      if (blackout) { blackout -= 0.006; if (blackout <= 0) { blackout = 0; nextBlack = Math.round(rnd(300, 500)) } }
      const flick = blackout > 0.85 || blackout === 0 ? 1 - blackout : (Math.random() < 0.1 ? 0.6 : 0.05)
      ctx.globalAlpha = 0.9 * flick; ctx.drawImage(nearW, 0, gy - nearC.height + 2); ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = 'rgba(255,190,120,1)'
      for (let i = 0; i < 14; i++) { ctx.globalAlpha = 0.05 + 0.04 * Math.sin(t * 0.05 + i); ctx.fillRect(rnd(w), gy + rnd(h - gy), rnd(10, 40), 1) } // reflets
      // avion de chasse qui traverse
      if (!jet && --nextJet <= 0) jet = { x: w + 40, y: h * rnd(0.12, 0.3) }
      if (jet) {
        jet.x -= 9; jet.y += 0.6
        ctx.globalAlpha = 0.3; ctx.strokeStyle = 'rgba(200,210,220,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(jet.x, jet.y); ctx.lineTo(jet.x + 120, jet.y - 8); ctx.stroke()
        ctx.globalAlpha = t % 10 < 5 ? 0.9 : 0.2; dot(ctx, redF, jet.x, jet.y, 5)
        ctx.globalAlpha = 0.8; dot(ctx, core, jet.x + 4, jet.y, 3)
        if (jet.x < -150) { jet = null; nextJet = Math.round(rnd(260, 480)) }
      }
      // cendres
      for (const f of flakes) {
        f.y += f.v; f.x += Math.sin(t * 0.02 + f.p) * 0.4 + 0.3
        if (f.y > h) { f.y = -5; f.x = rnd(w) }
        ctx.globalAlpha = 0.4; dot(ctx, ash, f.x, f.y, f.r * 2)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

// ═════════════ District 9 : le vaisseau-mère au-dessus de Johannesburg, bidonville, crevette ═════════════
function prawn(g, x, y, s, t) {
  // y = pieds ; silhouette insectoïde : pattes digitigrades, carapace, tête à tentacules
  g.fillStyle = g.strokeStyle = '#0d0905'; g.lineCap = 'round'; g.lineJoin = 'round'
  const sway = Math.sin(t * 0.03) * s * 0.01
  g.lineWidth = s * 0.035
  g.beginPath() // pattes : cuisse, genou vers l'arrière, tarse
  for (const o of [-1, 1]) { g.moveTo(x + o * s * 0.06, y - s * 0.5); g.lineTo(x + o * s * 0.1 + s * 0.05, y - s * 0.3); g.lineTo(x + o * s * 0.06 - s * 0.02, y - s * 0.12); g.lineTo(x + o * s * 0.09, y) }
  g.stroke()
  g.beginPath() // abdomen et thorax
  g.ellipse(x + sway, y - s * 0.56, s * 0.09, s * 0.08, 0, 0, TAU)
  g.moveTo(x + sway - s * 0.12, y - s * 0.6)
  g.quadraticCurveTo(x + sway - s * 0.14, y - s * 0.82, x + sway, y - s * 0.86)
  g.quadraticCurveTo(x + sway + s * 0.14, y - s * 0.82, x + sway + s * 0.12, y - s * 0.6)
  g.fill()
  g.lineWidth = s * 0.025
  g.beginPath() // bras fins
  g.moveTo(x + sway - s * 0.1, y - s * 0.8); g.lineTo(x + sway - s * 0.17, y - s * 0.62); g.lineTo(x + sway - s * 0.15, y - s * 0.46)
  g.moveTo(x + sway + s * 0.1, y - s * 0.8); g.lineTo(x + sway + s * 0.2, y - s * 0.68); g.lineTo(x + sway + s * 0.24, y - s * 0.55)
  g.stroke()
  // tête allongée penchée en avant, mandibules et tentacules qui pendent
  const hx = x + sway * 1.5 - s * 0.05, hy = y - s * 0.9
  g.save(); g.translate(hx, hy); g.rotate(-0.35)
  g.beginPath(); g.ellipse(-s * 0.03, 0, s * 0.09, s * 0.05, 0, 0, TAU); g.fill()
  g.beginPath(); g.moveTo(-s * 0.1, -s * 0.02); g.quadraticCurveTo(-s * 0.06, -s * 0.07, s * 0.04, -s * 0.045); g.lineTo(s * 0.02, -s * 0.01); g.fill() // carapace du crâne
  g.lineWidth = s * 0.011
  g.beginPath()
  for (let i = 0; i < 6; i++) { const bx = -s * 0.1 + i * s * 0.017; g.moveTo(bx, s * 0.03); g.quadraticCurveTo(bx + Math.sin(t * 0.1 + i) * s * 0.02, s * 0.08, bx - s * 0.01 + Math.sin(t * 0.07 + i * 2) * s * 0.03, s * (0.11 + (i % 2) * 0.03)) }
  g.stroke()
  g.fillStyle = 'rgba(255,210,140,0.35)'; g.beginPath(); g.ellipse(-s * 0.06, -s * 0.012, s * 0.013, s * 0.01, 0, 0, TAU); g.fill() // œil
  g.restore()
  g.fillStyle = '#0d0905'
  g.beginPath(); g.moveTo(x + sway - s * 0.05, y - s * 0.84); g.lineTo(hx + s * 0.04, hy + s * 0.02); g.lineTo(hx + s * 0.07, hy + s * 0.05); g.lineTo(x + sway + s * 0.04, y - s * 0.84); g.fill() // cou
  g.strokeStyle = 'rgba(255,200,140,0.25)'; g.lineWidth = s * 0.006 // liseré du soleil sur la carapace
  g.beginPath(); g.moveTo(x + sway + s * 0.12, y - s * 0.6); g.quadraticCurveTo(x + sway + s * 0.14, y - s * 0.82, x + sway, y - s * 0.86); g.stroke()
}

function district9Setup(ctx, w, h) {
  const land = w > h
  const m = Math.min(w, h)
  const gy = h * (land ? 0.8 : 0.82)
  // vaisseau-mère : disque immense vu par en dessous, brume atmosphérique
  const RX = land ? w * 0.6 : w * 0.95, RY = RX * 0.17, SX = w * (land ? 0.68 : 0.62), SY = h * (land ? 0.17 : 0.2)
  const [ship, sg] = mk(RX * 2 + 20, RY * 2.6)
  const cx = RX + 10, cy = RY * 1.1
  sg.fillStyle = '#5a4a3a' // tranche supérieure
  sg.beginPath(); sg.ellipse(cx, cy, RX, RY * 0.65, 0, Math.PI, TAU); sg.fill()
  const ug = sg.createRadialGradient(cx, cy + RY * 0.3, 0, cx, cy + RY * 0.3, RX)
  ug.addColorStop(0, '#2a2018'); ug.addColorStop(0.5, '#3e3226'); ug.addColorStop(1, '#6a5844')
  sg.fillStyle = '#2e241a' // tranche du disque (épaisseur)
  sg.beginPath(); sg.ellipse(cx, cy + RY * 0.14, RX * 0.995, RY, 0, 0, Math.PI); sg.lineTo(cx - RX, cy); sg.ellipse(cx, cy, RX, RY, 0, Math.PI, 0, true); sg.fill()
  sg.strokeStyle = 'rgba(15,10,6,0.6)'; sg.lineWidth = 1
  for (let a = 0.05; a < Math.PI; a += 0.035) { const x = cx + Math.cos(a) * RX; sg.beginPath(); sg.moveTo(x, cy + Math.sin(a) * RY); sg.lineTo(x, cy + Math.sin(a) * RY + RY * 0.14); sg.stroke() }
  sg.fillStyle = ug; sg.beginPath(); sg.ellipse(cx, cy, RX, RY, 0, 0, TAU); sg.fill()
  sg.save(); sg.beginPath(); sg.ellipse(cx, cy, RX, RY, 0, 0, TAU); sg.clip()
  sg.strokeStyle = 'rgba(20,14,10,0.6)'; sg.lineWidth = 1.5
  for (let r = 0.15; r < 1; r += 0.05 + rnd(0.09)) { sg.lineWidth = rnd(1, 4); sg.strokeStyle = `rgba(20,14,10,${rnd(0.3, 0.7)})`; sg.beginPath(); sg.ellipse(cx, cy + RY * 0.25 * (1 - r), RX * r, RY * r, 0, 0, TAU); sg.stroke() } // anneaux
  sg.lineWidth = 1.2; sg.strokeStyle = 'rgba(20,14,10,0.45)'
  for (let a = 0; a < TAU; a += rnd(0.08, 0.2)) { sg.beginPath(); sg.moveTo(cx + Math.cos(a) * RX * 0.15, cy + RY * 0.2 + Math.sin(a) * RY * 0.15); sg.lineTo(cx + Math.cos(a) * RX, cy + Math.sin(a) * RY); sg.stroke() } // nervures
  for (let i = 0; i < 160; i++) { // panneaux arrachés, structure apparente
    const a = rnd(TAU), d = rnd(0.2, 0.95), x = cx + Math.cos(a) * RX * d, y = cy + Math.sin(a) * RY * d
    sg.fillStyle = Math.random() < 0.6 ? 'rgba(15,10,6,0.55)' : 'rgba(120,100,80,0.25)'; sg.fillRect(x, y, rnd(4, 18) * (RX / 700), rnd(2, 6) * (RX / 700))
  }
  sg.fillStyle = '#1c140e'; sg.beginPath(); sg.ellipse(cx, cy + RY * 0.25, RX * 0.13, RY * 0.15, 0, 0, TAU); sg.fill() // moyeu
  sg.restore()
  const haze = sg.createLinearGradient(0, 0, 0, RY * 2.2) // brume : le vaisseau se fond dans le ciel
  haze.addColorStop(0, 'rgba(200,160,110,0.18)'); haze.addColorStop(1, 'rgba(200,160,110,0.05)')
  sg.globalCompositeOperation = 'source-atop'; sg.fillStyle = haze; sg.fillRect(0, 0, ship.width, ship.height)
  // Johannesburg au loin : tour de Hillbrow, Ponte, immeubles
  const [sky, kg] = mk(w, gy)
  kg.fillStyle = 'rgba(90,64,44,0.7)'
  for (let x = 0; x < w; x += rnd(14, 40)) { const bh = gy * rnd(0.04, 0.14); kg.fillRect(x, gy - bh, rnd(10, 30), bh) }
  const hb = w * (land ? 0.3 : 0.25), hbH = gy * 0.38
  kg.fillRect(hb - 3, gy - hbH, 6, hbH); kg.fillRect(hb - 9, gy - hbH * 0.88, 18, hbH * 0.08); kg.fillRect(hb - 1, gy - hbH * 1.12, 2, hbH * 0.14) // Hillbrow
  kg.beginPath(); kg.ellipse(w * (land ? 0.42 : 0.5), gy - gy * 0.12, m * 0.025, gy * 0.12, 0, Math.PI, TAU); kg.fill(); kg.fillRect(w * (land ? 0.42 : 0.5) - m * 0.025, gy - gy * 0.12, m * 0.05, gy * 0.12) // Ponte
  // bidonville : tôles ondulées, pneus sur les toits, poteaux et fils
  const [slum, lg] = mk(w, h - gy + m * 0.12)
  const so = m * 0.12
  lg.fillStyle = '#1a120a'; lg.fillRect(0, so - m * 0.01, w, h)
  const shacks = []
  for (let row = 0; row < 4; row++) for (let x = -10; x < w; x += rnd(26, 70) * (m / 800)) shacks.push({ x, by: so + row * (h - gy) * 0.17 + rnd(-6, 6), sw: rnd(30, 80) * (m / 800), sh: rnd(0.035, 0.07) * m })
  shacks.sort((a, b) => a.by - b.by)
  for (const { x, by, sw, sh } of shacks) {
    lg.fillStyle = ['#2a1c10', '#1e140b', '#33241a', '#3a2c1c'][(rnd(4)) | 0]
    lg.fillRect(x, by - sh, sw, sh * 1.3)
    lg.fillStyle = 'rgba(0,0,0,0.35)'; if (Math.random() < 0.5) lg.fillRect(x + sw * rnd(0.2, 0.6), by - sh * 0.6, sw * 0.15, sh * 0.6) // porte
    lg.fillStyle = ['#4a3a2c', '#3a2a1e', '#5a2e1c', '#2e3a3c', '#6a5a48'][(rnd(5)) | 0] // toit en tôle
    lg.beginPath(); lg.moveTo(x - 3, by - sh); lg.lineTo(x + sw + 3, by - sh - rnd(2, 8)); lg.lineTo(x + sw + 3, by - sh + 3); lg.lineTo(x - 3, by - sh + 4); lg.fill()
    lg.strokeStyle = 'rgba(0,0,0,0.35)'; lg.lineWidth = 1
    for (let k = x; k < x + sw; k += 3) { lg.beginPath(); lg.moveTo(k, by - sh - 2); lg.lineTo(k, by - sh + 3); lg.stroke() }
    if (Math.random() < 0.4) { lg.fillStyle = '#0d0905'; lg.beginPath(); lg.arc(x + sw * rnd(0.2, 0.8), by - sh - 3, 4 * (m / 800), 0, TAU); lg.fill() } // pneu
    if (Math.random() < 0.3) { lg.fillStyle = 'rgba(255,190,110,0.6)'; lg.fillRect(x + sw * 0.3, by - sh * 0.6, 3, 4) }
  }
  lg.strokeStyle = '#0d0905'; lg.lineWidth = 2
  for (let px = rnd(60); px < w; px += rnd(90, 180)) { lg.beginPath(); lg.moveTo(px, so + (h - gy)); lg.lineTo(px, so - m * 0.08); lg.stroke(); lg.lineWidth = 0.8; lg.beginPath(); lg.moveTo(px, so - m * 0.07); lg.quadraticCurveTo(px + 60, so - m * 0.02, px + 140, so - m * 0.07); lg.stroke(); lg.lineWidth = 2 }
  lg.fillStyle = '#0b0805' // clôture barbelée au premier plan
  lg.fillRect(0, h - gy + so - m * 0.03, w, m * 0.04)
  const strands = Array.from({ length: 18 }, () => { const a = rnd(0.2, Math.PI - 0.2), d = rnd(0.2, 0.9); return { dx: Math.cos(a) * RX * d, dy: Math.sin(a) * RY * d, L: rnd(0.04, 0.16) * h, p: rnd(TAU) } })
  const dustG = glow('230,190,140'), smoke = glow('90,80,70'), fireG = glow('255,130,40'), blueG = glow('150,200,255'), white = glow('240,245,255'), sun = glow('255,220,170')
  const motes = Array.from({ length: 80 }, () => ({ x: rnd(w), y: rnd(h), v: rnd(0.2, 0.6), p: rnd(TAU) }))
  const fires = Array.from({ length: 4 }, () => ({ x: rnd(w * 0.05, w * 0.7), y: gy + rnd(0.02, 0.1) * h }))
  let puffs = [], t = 0, pod = null, nextPod = 160, arc = null, nextArc = 220
  const helis = [{ a: 0, r: w * 0.18, cx: w * 0.4, cy: h * 0.42, s: m * 0.035 }, { a: 2, r: w * 0.12, cx: w * 0.7, cy: h * 0.5, s: m * 0.028 }]
  const grain = grainLayer(0.08, true)
  return {
    draw(ctx, w, h) {
      t++
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; dot(ctx, sun, w * 0.88, h * 0.1, m * 0.4); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
      ctx.drawImage(sky, 0, 0)
      // le vaisseau, immobile depuis 20 ans ; câbles et débris qui pendent
      const bob = Math.sin(t * 0.005) * 2
      ctx.globalAlpha = 0.92; ctx.drawImage(ship, SX - RX - 10, SY - RY * 1.1 + bob); ctx.globalAlpha = 1
      ctx.strokeStyle = 'rgba(30,22,16,0.7)'; ctx.lineWidth = 1.2
      ctx.beginPath()
      for (const S of strands) { const x0 = SX + S.dx, y0 = SY + S.dy + bob, sw = Math.sin(t * 0.01 + S.p) * S.L * 0.06; ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + sw, y0 + S.L * 0.5, x0 + sw * 2, y0 + S.L) }
      ctx.stroke()
      ctx.fillStyle = 'rgba(30,22,16,0.7)'
      for (const S of strands) if (S.L > h * 0.1) ctx.fillRect(SX + S.dx + Math.sin(t * 0.01 + S.p) * S.L * 0.12 - 3, SY + S.dy + bob + S.L, 6, 4)
      // le module de commande qui remonte vers le vaisseau
      if (!pod && --nextPod <= 0) pod = { x: w * rnd(0.35, 0.6), y: gy, l: 0 }
      if (pod) {
        pod.l++; pod.y -= 0.9; pod.x += (SX - pod.x) * 0.003
        const ps = m * 0.03
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + rnd(0.2); dot(ctx, blueG, pod.x, pod.y + ps * 0.5, ps * 1.6); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
        ctx.fillStyle = '#1a140e'; ctx.beginPath(); ctx.ellipse(pod.x, pod.y, ps, ps * 0.45, 0, 0, TAU); ctx.fill(); ctx.fillRect(pod.x - ps * 0.3, pod.y - ps * 0.7, ps * 0.6, ps * 0.4)
        if (pod.l % 3 === 0) puffs.push({ x: pod.x, y: pod.y + ps, r: ps, a: 0.25, v: -0.2 })
        if (pod.y < SY + RY * 0.4) { pod = null; nextPod = Math.round(rnd(500, 800)) }
      }
      // hélicoptères du MNU qui tournent
      for (const H of helis) { H.a += 0.004; drawHuey(ctx, H.cx + Math.cos(H.a) * H.r, H.cy + Math.sin(H.a) * H.r * 0.2, H.s, t, H.a, 'rgba(30,22,16,0.85)') }
      // bidonville, feux de bidons et fumées
      ctx.drawImage(slum, 0, gy - so)
      ctx.globalCompositeOperation = 'lighter'
      for (const f of fires) { ctx.globalAlpha = 0.4 + rnd(0.2); dot(ctx, fireG, f.x, f.y, m * 0.03) }
      ctx.globalCompositeOperation = 'source-over'
      if (t % 8 === 0 && puffs.length < 60) { const f = fires[(rnd(fires.length)) | 0]; puffs.push({ x: f.x, y: f.y, r: m * 0.02, a: 0.35, v: rnd(0.4, 0.8) }) }
      for (const p of puffs) { p.y -= p.v; p.x += 0.3; p.r += 0.25; p.a *= 0.993; ctx.globalAlpha = p.a; dot(ctx, smoke, p.x, p.y, p.r) }
      puffs = puffs.filter((p) => p.a > 0.02)
      ctx.globalAlpha = 1
      // tir d'arme extraterrestre : arc électrique qui traverse le bidonville
      if (!arc && --nextArc <= 0) arc = { x0: w * rnd(0.05, 0.3), x1: w * rnd(0.5, 0.8), y: gy + rnd(0.02, 0.08) * h, l: 12 }
      if (arc) {
        ctx.globalCompositeOperation = 'lighter'
        ctx.strokeStyle = `rgba(190,225,255,${arc.l / 12})`; ctx.lineWidth = 2
        ctx.beginPath(); ctx.moveTo(arc.x0, arc.y)
        for (let k = 1; k <= 12; k++) ctx.lineTo(lerp(arc.x0, arc.x1, k / 12), arc.y + rnd(-14, 14))
        ctx.stroke()
        ctx.globalAlpha = arc.l / 12; dot(ctx, white, arc.x1, arc.y, 30); dot(ctx, fireG, arc.x1, arc.y, 50)
        ctx.globalAlpha = 0.04 * (arc.l / 12); ctx.fillStyle = '#dde8ff'; ctx.fillRect(0, 0, w, h)
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
        if (--arc.l <= 0) { arc = null; nextArc = Math.round(rnd(260, 420)) }
      }
      // une « crevette » sur le toit, au premier plan
      prawn(ctx, w * (land ? 0.9 : 0.84), h * 0.985, h * (land ? 0.3 : 0.2), t)
      // poussière dorée
      ctx.globalCompositeOperation = 'lighter'
      for (const d of motes) {
        d.x += d.v; d.y += Math.sin(t * 0.02 + d.p) * 0.3
        if (d.x > w) { d.x = 0; d.y = rnd(h) }
        ctx.globalAlpha = 0.18 + 0.12 * Math.sin(t * 0.04 + d.p); dot(ctx, dustG, d.x, d.y, 2.2)
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
      grain(ctx, w, h)
    },
  }
}

export function renderR3(theme, animations) {
  switch (theme) {
    case 'twister':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r3-twister-sky" />
          <CanvasLayer animate={animations} setup={twisterSetup} />
          <div className="r3-twister-vignette" />
        </div>
      )
    case 'apocalypse':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r3-apocalypse-sky" />
          <CanvasLayer animate={animations} setup={apocalypseSetup} />
          <div className="r3-apocalypse-vignette" />
        </div>
      )
    case 'encounters':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r3-encounters-sky" />
          <CanvasLayer animate={animations} setup={encountersSetup} />
          <div className="r3-encounters-vignette" />
        </div>
      )
    case 'oasis':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r3-oasis-sky" />
          <CanvasLayer animate={animations} setup={oasisSetup} />
          <div className="r3-oasis-scan" />
          <div className="r3-oasis-vignette" />
        </div>
      )
    case 'hogwarts':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r3-hogwarts-sky" />
          <CanvasLayer animate={animations} setup={hogwartsSetup} />
          <div className="r3-hogwarts-vignette" />
        </div>
      )
    case 'skynet':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r3-skynet-sky" />
          <CanvasLayer animate={animations} setup={skynetSetup} />
          <div className="r3-skynet-scan" />
          <div className="r3-skynet-vignette" />
        </div>
      )
    case 'erebor':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r3-erebor-sky" />
          <CanvasLayer animate={animations} setup={ereborSetup} />
          <div className="r3-erebor-vignette" />
        </div>
      )
    case 'godzilla':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r3-godzilla-sky" />
          <CanvasLayer animate={animations} setup={godzillaSetup} />
          <div className="r3-godzilla-vignette" />
        </div>
      )
    case 'district9':
      return (
        <div className="backdrop-layer" aria-hidden="true">
          <div className="r3-district9-sky" />
          <CanvasLayer animate={animations} setup={district9Setup} />
          <div className="r3-district9-vignette" />
        </div>
      )
    default:
      return null
  }
}
