import * as THREE from 'three'

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Faner: uzununa ağac lifləri, bir-iki düyün, cızıqlar. */
export function plywood(seed = 7) {
  const r = rng(seed)
  const [c, g] = canvas(2048, 512)
  g.fillStyle = '#D6B88E'
  g.fillRect(0, 0, c.width, c.height)
  for (let i = 0; i < 900; i++) {
    const y = r() * c.height
    g.strokeStyle = `rgba(${120 + r() * 40},${80 + r() * 30},${40 + r() * 20},${0.03 + r() * 0.08})`
    g.lineWidth = 0.6 + r() * 2.4
    g.beginPath()
    g.moveTo(0, y)
    for (let x = 0; x <= c.width; x += 64) g.lineTo(x, y + Math.sin(x * 0.004 + i) * (2 + r() * 5))
    g.stroke()
  }
  for (let k = 0; k < 3; k++) {
    const x = 200 + r() * 1600
    const y = 60 + r() * 380
    for (let j = 14; j > 0; j--) {
      g.strokeStyle = `rgba(110,70,35,${0.05 + 0.02 * (14 - j)})`
      g.beginPath()
      g.ellipse(x, y, j * 6, j * 2.2, 0, 0, Math.PI * 2)
      g.stroke()
    }
  }
  // istifadə izi: açıq cızıqlar və tünd ləkələr
  for (let i = 0; i < 70; i++) {
    const x = r() * c.width
    const y = r() * c.height
    g.strokeStyle = `rgba(255,245,225,${0.12 + r() * 0.2})`
    g.lineWidth = 0.6
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + (r() - 0.5) * 140, y + (r() - 0.5) * 18)
    g.stroke()
  }
  for (let i = 0; i < 6; i++) {
    g.fillStyle = 'rgba(70,45,25,0.06)'
    g.beginPath()
    g.arc(r() * c.width, r() * c.height, 20 + r() * 40, 0, Math.PI * 2)
    g.fill()
  }
  const t = tex(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

/** Boyanmış metal perforasiyalı lövhə. */
export function pegboard() {
  const [c, g] = canvas(256, 256)
  g.fillStyle = '#5E7168'
  g.fillRect(0, 0, 256, 256)
  const r = rng(3)
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.025)`
    g.fillRect(r() * 256, r() * 256, 2, 2)
  }
  for (const [x, y] of [
    [64, 64],
    [192, 64],
    [64, 192],
    [192, 192],
  ]) {
    g.fillStyle = '#26302B'
    g.beginPath()
    g.arc(x, y, 9, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = 'rgba(255,255,255,0.18)'
    g.lineWidth = 2
    g.beginPath()
    g.arc(x, y + 1.5, 9, 0.2, Math.PI - 0.2)
    g.stroke()
  }
  const t = tex(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

/** Divar suvağı: yüngül dən. */
export function plaster() {
  const [c, g] = canvas(512, 512)
  g.fillStyle = '#CBD3D0'
  g.fillRect(0, 0, 512, 512)
  const r = rng(11)
  for (let i = 0; i < 16000; i++) {
    const s = r() > 0.5 ? 255 : 60
    g.fillStyle = `rgba(${s},${s},${s},${0.02 + r() * 0.03})`
    g.fillRect(r() * 512, r() * 512, 1.5, 1.5)
  }
  const t = tex(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

export function concrete() {
  const [c, g] = canvas(512, 512)
  g.fillStyle = '#9AA19E'
  g.fillRect(0, 0, 512, 512)
  const r = rng(5)
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(30,35,33,${r() * 0.06})`
    g.fillRect(r() * 512, r() * 512, 2, 2)
  }
  const t = tex(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(6, 3)
  return t
}

/** Düymə və nişanlar üçün yazı. */
export function label(text: string, bg: string, fg: string, w = 128, h = 128, font = 64) {
  const [c, g] = canvas(w, h)
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  g.fillStyle = fg
  g.font = `700 ${font}px "Bricolage Grotesque", Arial, sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, w / 2, h / 2 + font * 0.04)
  return tex(c)
}

/** Bakının sadələşdirilmiş kağız xəritəsi və ustanın yolu. */
export const MAP_SIZE = { w: 1024, h: 768 }
export const ROUTE: [number, number][] = [
  [150, 610],
  [150, 455],
  [395, 455],
  [395, 268],
  [690, 268],
  [690, 150],
  [870, 150],
]

export function cityMap() {
  const [c, g] = canvas(MAP_SIZE.w, MAP_SIZE.h)
  const r = rng(21)
  g.fillStyle = '#EEEADF'
  g.fillRect(0, 0, c.width, c.height)
  // dəniz
  g.fillStyle = '#B7C8C9'
  g.beginPath()
  g.moveTo(0, 700)
  for (let x = 0; x <= 1024; x += 32) g.lineTo(x, 690 - Math.sin(x * 0.006) * 40 - x * 0.06 + r() * 6)
  g.lineTo(1024, 768)
  g.lineTo(0, 768)
  g.fill()
  // məhəllələr
  for (let i = 0; i < 70; i++) {
    g.fillStyle = `rgba(160,155,140,${0.12 + r() * 0.1})`
    const x = r() * 1000
    const y = r() * 600
    g.fillRect(x, y, 30 + r() * 70, 24 + r() * 50)
  }
  // küçələr
  g.strokeStyle = '#FFFFFF'
  for (let i = 0; i < 16; i++) {
    g.lineWidth = i % 4 === 0 ? 14 : 7
    const x = 40 + i * 64 + r() * 20
    g.beginPath()
    g.moveTo(x, 0)
    g.lineTo(x + (r() - 0.5) * 90, 700)
    g.stroke()
  }
  for (let i = 0; i < 11; i++) {
    g.lineWidth = i % 3 === 0 ? 14 : 7
    const y = 30 + i * 62 + r() * 15
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(1024, y + (r() - 0.5) * 70)
    g.stroke()
  }
  // marşrut üçün düz küçələr
  g.lineWidth = 16
  g.lineJoin = 'round'
  g.beginPath()
  ROUTE.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.stroke()
  g.strokeStyle = '#0F766E'
  g.lineWidth = 6
  g.setLineDash([16, 12])
  g.beginPath()
  ROUTE.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.stroke()
  g.setLineDash([])
  // təyinat
  const [ex, ey] = ROUTE[ROUTE.length - 1]
  g.fillStyle = '#18211E'
  g.beginPath()
  g.arc(ex + 34, ey, 15, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#EEEADF'
  g.beginPath()
  g.arc(ex + 34, ey, 6, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#3E4A46'
  g.font = '600 22px "Bricolage Grotesque", Arial, sans-serif'
  g.fillText('Ev', ex + 56, ey + 8)
  g.font = '700 46px "Bricolage Grotesque", Arial, sans-serif'
  g.fillStyle = '#18211E'
  g.fillText('Bakı', 760, 470)
  g.font = 'italic 24px Georgia, serif'
  g.fillStyle = '#4F6466'
  g.fillText('Xəzər dənizi', 640, 735)
  // kağız qırışı
  g.strokeStyle = 'rgba(0,0,0,0.05)'
  g.lineWidth = 3
  g.beginPath()
  g.moveTo(512, 0)
  g.lineTo(512, 768)
  g.moveTo(0, 384)
  g.lineTo(1024, 384)
  g.stroke()
  return tex(c)
}

/** Kağız çap: fotonun ətrafında ağ haşiyə. */
export function photoPrint(img: HTMLImageElement) {
  const pad = 28
  const w = img.naturalWidth + pad * 2
  const h = img.naturalHeight + pad * 2 + 40
  const [c, g] = canvas(w, h)
  g.fillStyle = '#F4F2EC'
  g.fillRect(0, 0, w, h)
  g.drawImage(img, pad, pad)
  g.fillStyle = '#7A817E'
  g.font = '500 20px "Bricolage Grotesque", Arial, sans-serif'
  g.fillText('Məlahir Həsənov', pad, h - 26)
  return { texture: tex(c), aspect: w / h }
}
