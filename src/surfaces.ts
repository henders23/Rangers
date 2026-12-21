import * as T from 'three'

// Shared, deterministic surface maps. All geometry instances use the same
// materials, including the single-file build running without a network.
function texture(draw: (ctx: CanvasRenderingContext2D) => void) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function weather(c: CanvasRenderingContext2D, density: number) {
  let seed = 835
  const next = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
  for (let n = 0; n < density; n++) {
    c.fillStyle = next() > 0.5 ? '#ffffff24' : '#080f1918'
    c.fillRect(next() * 256, next() * 256, next() ** 6 * 9 + 1, 1)
  }
  for (let n = 0; n < 82; n++) {
    c.save()
    c.translate(next() * 256, next() * 256)
    c.rotate(next() * Math.PI)
    c.fillStyle = '#ffffff40'
    c.fillRect(0, 0, 1 + next() * 28, next() * 1.2)
    c.restore()
  }
}
const deckMap = texture(c => {
  c.fillStyle = '#525965'
  c.fillRect(0, 0, 256, 256)
  const metal = c.createLinearGradient(0, 0, 210, 256)
  metal.addColorStop(0, '#f8fbff')
  metal.addColorStop(0.5, '#c3c8cd')
  metal.addColorStop(1, '#e0e6ec')
  c.beginPath()
  for (const [x,y] of [[25,5],[231,5],[251,25],[251,231],[231,251],[25,251],[5,231],[5,25]]) c.lineTo(x,y)
  c.closePath()
  c.fillStyle = metal
  c.fill()
  c.lineWidth = 3
  c.strokeStyle = '#ffffff'
  c.stroke()
  for (let i = 0; i < 4; i++) {
    c.translate(256,0)
    c.rotate(Math.PI / 2)
    c.fillStyle = '#707784'
    c.fillRect(36,13,184,2)
    c.fillStyle = '#ffffff'
    c.fillRect(36,15,184,1)
    c.fillStyle = '#363c46'
    c.fillRect(106,9,44,10)
    c.fillStyle = '#969daa'
    c.fillRect(111,12,34,5)
    c.fillStyle = '#646a73'
    c.beginPath()
    c.arc(24,24,6,0,Math.PI * 2)
    c.fill()
    c.fillStyle = '#f6faff'
    c.fillRect(21,23,6,2)
  }
  c.fillStyle = '#8b929b'
  for (let i = 0; i < 9; i++) c.fillRect(176 + i * 5,223,3,i % 3 ? 9 : 12)
  weather(c, 5100)
})
const paintMap = texture(c => {
  c.fillStyle = '#e4e7ec'
  c.fillRect(0,0,256,256)
  weather(c, 9000)
  c.lineWidth = 7
  c.strokeStyle = '#ffffff'
  c.strokeRect(4,4,248,248)
})
const halo = texture(c => {
  const grad = c.createRadialGradient(128,128,0,128,128,128)
  for (const [r,a] of [[0,1],[0.32,0.68],[0.66,0.17],[1,0]]) grad.addColorStop(r,'rgba(255,255,255,' + a + ')')
  c.fillStyle = grad
  c.fillRect(0,0,256,256)
})
// White paint over the coloured panels. Use cut-out lettering so a tile's
// selection, light and shadow still show through the worn stencil.
const stencil = texture(c => {
  c.fillStyle = '#fff'
  c.textAlign = 'center'
  c.font = 'bold 111px sans-serif'
  c.fillText('07', 128, 161)
  c.fillRect(35, 48, 186, 6)
  c.fillRect(35, 185, 186, 6)
  for (let i = 0; i < 13; i++) c.fillRect(35 + 15 * i, 204, 7, 12)
  c.clearRect(89, 68, 5, 105)
  c.clearRect(158, 68, 5, 105)
  c.globalCompositeOperation = 'destination-out'
  weather(c, 20000)
})
// A lamp fades into dust below it. The beam gets wider and softer as it
// falls away from the housing, with a few narrow bands from the louvres.
const shaft = texture(c => {
  for (let y = 0; y < 256; y++) {
    const t = y / 256
    const edge = 0.25 + t * 0.25
    const g = c.createLinearGradient(128 - edge * 256, 0, 128 + edge * 256, 0)
    for (const [x, a] of [[0, 0], [0.17, 0.53], [0.29, 1], [0.38, 0.57],
      [0.43, 0.73], [0.54, 0.66], [0.72, 0.91], [0.84, 0.44], [1, 0]])
      g.addColorStop(x, 'rgba(255,255,255,' + a * (1 - t) ** 1.7 + ')')
    c.fillStyle = g
    c.fillRect(0, y, 256, 1)
  }
})
export const surfaces = {
  shaft: new T.MeshBasicMaterial({ map: shaft, transparent: true, opacity: 0.42, depthWrite: false, blending: T.AdditiveBlending }),
  stencil: new T.MeshStandardMaterial({ map: stencil, roughness: 0.93, transparent: true, opacity: 0.49, depthWrite: false }),
  plating: new T.MeshStandardMaterial({ map: deckMap, metalness: 0.49, roughness: 0.72 }),
  shell: new T.MeshStandardMaterial({ map: paintMap, metalness: 0.46, roughness: 0.42 }),
  pool: new T.MeshBasicMaterial({ map: halo, transparent: true, opacity: 0.32, depthWrite: false, blending: T.AdditiveBlending }),
  contact: new T.MeshBasicMaterial({ map: halo, transparent: true, opacity: 0.85, depthWrite: false }),
}
