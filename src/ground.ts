import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import { siteFinish, siteFragment, siteLight, siteUniforms, siteVertex } from './deckLight.ts'
import { noise } from './particles.ts'

// One floor for the whole place: under the fight and out past the edge of it, so nobody can see where the
// rules stop. A small sheet that repeats, one drawn for this place only, and another for where it's wet.
export type Ground = 'dirt' | 'deck' | 'snow'
const across = 16, margin = 18, fine = 32, far = 190

// Smooth noise that joins up with itself.
function field(size: number, cells: number, seed: number) {
  const at = new Float32Array(size * size), dot = (x: number, y: number) => noise((x % cells) * 7.13 + (y % cells) * 131.7 + seed)
  const grid = new Float32Array((cells + 1) ** 2)
  for (let y = 0; y <= cells; y++) for (let x = 0; x <= cells; x++) grid[y * (cells + 1) + x] = dot(x, y)
  const ease = (k: number) => k * k * (3 - 2 * k)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x * cells / size, v = y * cells / size, i = Math.floor(u), j = Math.floor(v), a = ease(u - i), b = ease(v - j), r = j * (cells + 1) + i
    at[y * size + x] = (grid[r] * (1 - a) + grid[r + 1] * a) * (1 - b) + (grid[r + cells + 1] * (1 - a) + grid[r + cells + 2] * a) * b
  }
  return at
}
const sheet = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d', { willReadFrequently: true })!] as const
}
function repeating(kind: Ground, size: number, light: boolean) {
  const [c, p] = sheet(size, size), picture = p.createImageData(size, size), high = new Float32Array(size * size)
  const [a, b, d, e] = [6, 19, 61, 170].map((n, i) => field(size, n, i * 57 + (kind === 'dirt' ? 3 : 900)))
  const m = size / across
  for (let i = 0; i < high.length; i++) high[i] = kind === 'dirt'
    ? a[i] * 0.3 + b[i] * 0.3 + d[i] * 0.24 + e[i] * 0.16
    : 0.62 + (a[i] - 0.5) * 0.16 + (b[i] - 0.5) * 0.16 + (d[i] - 0.5) * 0.08 + (e[i] - 0.5) * 0.12
  const dab = (x: number, y: number, r: number, f: (k: number, dx: number, dy: number) => number) => {
    for (let j = Math.floor(-r); j <= r; j++) for (let i = Math.floor(-r); i <= r; i++) {
      const k = Math.hypot(i, j) / r
      if (k < 1) high[((Math.round(y + j) + size) % size) * size + ((Math.round(x + i) + size) % size)] += f(k, i / r, j / r)
    }
  }
  if (kind === 'snow') {
    // Wind-packed, in long shallow ripples.
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) high[y * size + x] = 0.5 + (a[y * size + x] - 0.5) * 0.3 + (b[y * size + x] - 0.5) * 0.24 + 0.07 * Math.sin((y / size * 14 + x / size * 4 + a[y * size + x] * 1.4) * Math.PI * 2) + (e[y * size + x] - 0.5) * 0.1
  } else if (kind === 'dirt') {
    // Stones, and cracks where it dried out.
    for (let i = 0; i < 620; i++) {
      const r = m * (0.03 + 0.13 * noise(i + 11) ** 4), s = noise(i + 90) - 0.42
      dab(noise(i) * size, noise(i + 5000) * size, Math.max(1.5, r), (k) => s * 0.7 * (1 - k * k))
    }
    for (let i = 0; i < 46; i++) {
      let x = noise(i + 40) * size, y = noise(i + 400) * size, turn = noise(i) * 6.28
      for (let k = 0; k < 60 + 90 * noise(i + 70); k++) {
        turn += (noise(i * 91 + k) - 0.5) * 0.9
        x += Math.cos(turn) * 2
        y += Math.sin(turn) * 2
        dab(x + size, y + size, 1.8, () => -0.045)
      }
    }
  } else {
    // Plates two metres by four, no two laid by the same person.
    const wide = 4 * m, deep = 2 * m
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const row = Math.floor(y / deep), shift = row % 2 * wide / 2, u = (x + shift) % wide, v = y % deep, col = Math.floor(((x + shift) % size) / wide)
      const id = row * 9 + col, i = y * size + x, edge = Math.min(u, wide - u, v, deep - v)
      high[i] += (noise(id + 70) - 0.5) * 0.2
      if (edge < 1.6) high[i] = 0.1
      else if (edge < 3.4) high[i] += 0.13
      // Some of them have a tread.
      if (noise(id + 7) > 0.66 && edge > 5) {
        const g = m * 0.12, q = Math.floor(u / g) + Math.floor(v / g), s = ((u % g) + (q % 2 ? v % g : g - v % g)) / g
        if (Math.abs(s - 1) < 0.24 && Math.abs(u % g - g / 2) < g * 0.36) high[i] += 0.13
      }
      // Bolts.
      const bu = Math.min(u, wide - u) - m * 0.16, bv = Math.min(v, deep - v) - m * 0.16
      if (Math.hypot(bu, bv) < m * 0.045) high[i] += 0.26
    }
    for (let i = 0; i < 160; i++) {
      let x = noise(i + 40) * size, y = noise(i + 400) * size
      const turn = noise(i + 8) * 6.28, s = noise(i + 3) > 0.5 ? 0.05 : -0.06
      for (let k = 0; k < 12 + 60 * noise(i + 70); k++) dab(x += Math.cos(turn) * 1.5, y += Math.sin(turn) * 1.5, 1.5, () => s)
    }
  }
  for (let i = 0; i < high.length; i++) {
    const v = Math.max(0, Math.min(1, high[i])), warm = kind === 'dirt' ? (b[i] - 0.5) * 0.3 : Math.max(0, a[i] * b[i] - 0.3) * 0.7
    const k = kind === 'dirt' ? 60 + 175 * v : 40 + 180 * v
    if (kind === 'snow') {
      const s = 150 + 105 * v
      picture.data.set([s * 0.96, s * 0.985, s, 255], i * 4)
      continue
    }
    picture.data[i * 4] = k * (1 + warm * 0.5)
    picture.data[i * 4 + 1] = k * (1 - warm * 0.12)
    picture.data[i * 4 + 2] = k * (1 - warm * 0.6)
    picture.data[i * 4 + 3] = 255
  }
  p.putImageData(picture, 0, 0)
  const wrap = (c: HTMLCanvasElement, colour: boolean) => {
    const map = new T.CanvasTexture(c)
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = light ? 2 : 8
    if (colour) map.colorSpace = T.SRGBColorSpace
    return map
  }
  if (light) return { map: wrap(c, true), bumps: null }
  const [nc, np] = sheet(size, size), bumps = np.createImageData(size, size), steep = kind === 'dirt' ? 5 : 3.4
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, dx = (high[y * size + (x + 1) % size] - high[y * size + (x + size - 1) % size]) * steep, dy = (high[((y + 1) % size) * size + x] - high[((y + size - 1) % size) * size + x]) * steep, l = Math.hypot(dx, dy, 1)
    bumps.data[i * 4] = 127.5 - 127.5 * dx / l
    bumps.data[i * 4 + 1] = 127.5 + 127.5 * dy / l
    bumps.data[i * 4 + 2] = 127.5 + 127.5 / l
    bumps.data[i * 4 + 3] = 255
  }
  np.putImageData(bumps, 0, 0)
  return { map: wrap(c, true), bumps: wrap(nc, false) }
}

// What's happened here in particular. Mid grey changes nothing; darker is dirtier, lighter is paint.
function history(kind: Ground, w: number, h: number, light: boolean) {
  const scale = light ? 16 : fine, [c, p] = sheet(w * scale, h * scale), [wc, wet] = sheet(w * 16, h * 16)
  p.fillStyle = '#808080'
  p.fillRect(0, 0, c.width, c.height)
  wet.fillStyle = '#000'
  wet.fillRect(0, 0, wc.width, wc.height)
  p.scale(scale, scale)
  wet.scale(16, 16)
  p.translate(w / 2, h / 2)
  wet.translate(w / 2, h / 2)
  const bw = fieldWidth / 2, bh = fieldHeight / 2, any = (i: number, s: number) => (noise(i) - 0.5) * s
  const blot = (to: CanvasRenderingContext2D, x: number, y: number, r: number, hex: string, seed: number, hard = 0.35) => {
    for (let k = 0; k < 5; k++) {
      const s = r * (0.45 + 0.6 * noise(seed + k * 3)), px = x + any(seed + k * 7 + 1, r * 1.3), py = y + any(seed + k * 7 + 2, r * 1.3)
      const g = to.createRadialGradient(px, py, s * hard, px, py, s)
      g.addColorStop(0, hex)
      g.addColorStop(1, hex.slice(0, 7) + '00')
      to.fillStyle = g
      to.beginPath()
      to.ellipse(px, py, s, s * (0.6 + 0.4 * noise(seed + k)), noise(seed + k + 9) * 3, 0, 7)
      to.fill()
    }
  }
  // Wheels, always in pairs, never quite straight.
  const drive = (points: [number, number][], gauge: number, tyre: number, alpha: number) => {
    const path = new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, 0, y))), n = Math.ceil(path.getLength() * 5)
    for (let i = 0; i <= n; i++) {
      const at = path.getPointAt(i / n), way = path.getTangentAt(i / n), fade = alpha * (0.45 + 0.75 * noise(Math.floor(i / 6) + points[0][0] * 9))
      for (const s of [-1, 1]) {
        p.save()
        p.translate(at.x - way.z * gauge * s, at.z + way.x * gauge * s)
        p.rotate(Math.atan2(way.z, way.x))
        p.fillStyle = `rgba(38,30,26,${fade})`
        p.fillRect(-0.1, -tyre / 2, 0.21, tyre)
        p.fillStyle = `rgba(170,160,150,${fade * 0.4})`
        p.fillRect(-0.03, -tyre / 2, 0.05, tyre)
        p.restore()
      }
    }
  }
  if (kind === 'snow') {
    for (let i = 0; i < 40; i++) blot(p, any(i, w), any(i + 60, h), 1.5 + 4 * noise(i + 9), i % 3 ? '#9ab0c84a' : '#6a7a9040', i * 40, 0)
    // Trodden down to the ice where they used to walk, and one line of boots for everybody who went for a look.
    const tread = (points: [number, number][], wide: number, hex: string) => {
      p.strokeStyle = hex
      p.lineCap = p.lineJoin = 'round'
      for (const k of [1.5, 1, 0.6]) {
        p.lineWidth = wide * k
        p.beginPath()
        points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)))
        p.stroke()
      }
    }
    const boots = (points: [number, number][], seed: number) => {
      const path = new T.CatmullRomCurve3(points.map(([x, y]) => new T.Vector3(x, 0, y))), n = Math.ceil(path.getLength() * 2.6)
      for (let i = 0; i <= n; i++) {
        const at = path.getPointAt(i / n), way = path.getTangentAt(i / n), s = i % 2 ? 0.12 : -0.12
        p.save()
        p.translate(at.x - way.z * s + any(seed + i, 0.08), at.z + way.x * s)
        p.rotate(Math.atan2(way.z, way.x))
        p.fillStyle = '#46546ab0'
        p.beginPath()
        p.ellipse(0, 0, 0.15, 0.07, 0, 0, 7)
        p.fill()
        p.restore()
      }
    }
    tread([[-1.5, -bh - 2], [-1.5, -4], [-3.5, -3.4]], 1.1, '#5e6e8240')
    tread([[-1.5, -5], [-12.5, -4.6], [-12.5, -3.4]], 0.8, '#5e6e8238')
    tread([[-1.5, -5], [8, -5.6], [12, -5]], 0.8, '#5e6e8238')
    tread([[-2.5, 2.8], [1.5, 3.4], [4.5, 2.8]], 1, '#5e6e8240')
    tread([[1.5, 3], [1.5, 4]], 1.1, '#5e6e8240')
    boots([[-7, 2.5], [-6, 5], [-9, 8], [-14, 9.6]], 1)
    boots([[7.4, 5.8], [10, 5.2], [11.5, 2], [11.4, -1.5], [13, -3]], 200)
    boots([[7.4, 6], [11, 6.6], [13, 9], [12, 13]], 400)
    boots([[-6.8, -1], [-5.6, -3], [-7, -6], [-13, -9], [-19, -8]], 600)
    boots([[2, -5], [4.6, -8], [9, -9.4]], 800)
    // Something was dragged as far as the ridge.
    p.strokeStyle = '#3c465866'
    p.lineWidth = 0.42
    p.beginPath()
    p.moveTo(9.5, -4.6)
    p.bezierCurveTo(6, -6, 4, -4, 3.4, -3.6)
    p.stroke()
    for (let i = 0; i < 16; i++) blot(p, any(i + 200, w * 0.7), any(i + 260, h * 0.7), 0.2 + 0.6 * noise(i + 30) ** 2, '#2a303c70', i * 31 + 7)
  } else if (kind === 'dirt') {
    for (let i = 0; i < 46; i++) blot(p, any(i, w), any(i + 60, h), 1.5 + 4 * noise(i + 9), i % 3 ? '#5c4a4066' : '#a8907c55', i * 40, 0)
    drive([[-w / 2, bh * 0.5], [-bw * 0.4, bh * 0.35], [bw * 0.1, bh * 0.62], [bw * 0.6, bh * 0.2], [w / 2, bh * 0.4]], 0.85, 0.42, 0.75)
    drive([[-bw * 0.2, h / 2], [-bw * 0.1, bh * 0.6], [bw * 0.12, -bh * 0.1], [-bw * 0.1, -bh * 0.7], [-bw * 0.6, -bh - 1], [-w / 2, -bh]], 0.95, 0.5, 0.8)
    drive([[bw * 0.8, h / 2], [bw * 0.75, bh * 0.4], [bw * 0.85, -bh * 0.5], [w / 2, -bh * 0.9]], 0.75, 0.34, 0.7)
    // Something heavy was dragged to the cutters.
    for (let i = 0; i < 22; i++) {
      p.fillStyle = '#4a383055'
      p.fillRect(-bw * 0.9 + i * 0.7, -bh * 0.25 + i * 0.16 + any(i, 0.2), 0.9, 1.5 + any(i + 3, 0.4))
    }
    for (let i = 0; i < 30; i++) blot(p, any(i + 200, w * 0.8), any(i + 260, h * 0.8), 0.25 + 0.9 * noise(i + 30) ** 2, '#1c1614bb', i * 31 + 7)
    for (let i = 0; i < 13; i++) {
      const x = any(i + 300, w * 0.86), y = any(i + 360, h * 0.86), r = 0.5 + 1.1 * noise(i + 330)
      blot(p, x, y, r * 1.35, '#3c302a99', i * 77, 0.5)
      blot(wet, x, y, r, '#ffffffff', i * 77, 0.72)
    }
  } else {
    for (let i = 0; i < 60; i++) blot(p, any(i, w), any(i + 60, h), 1.2 + 3 * noise(i + 9), i % 3 ? '#4c423a5c' : '#a0948466', i * 40, 0)
    drive([[-w / 2, bh + 3], [-bw * 0.2, bh + 2.4], [bw * 0.7, bh + 3.6], [w / 2, bh + 2]], 0.7, 0.26, 0.4)
    drive([[bw * 0.24, h / 2], [bw * 0.2, bh * 0.4], [-bw * 0.1, 0.4], [-bw * 0.2, -bh * 0.55], [-bw - 2, -bh * 0.8], [-w / 2, -bh]], 0.6, 0.24, 0.36)
    // Paint. Somebody measured this once.
    const yellow = '#ffb31ee0', white = '#f4ead4c0'
    p.fillStyle = yellow
    for (const y of [-bh - 0.95]) p.fillRect(-w / 2, y, w, 0.2)
    p.fillRect(bw + 1.3, -bh + 2, 0.2, h)
    p.fillRect(bw + 1.3, -bh + 2, w, 0.2)
    // Keep clear: the foot of the ramp.
    const rx = -5.1
    for (let i = -6; i < 7; i++) {
      p.beginPath()
      p.moveTo(rx + i * 0.6, -bh - 0.75)
      p.lineTo(rx + i * 0.6 + 0.26, -bh - 0.75)
      p.lineTo(rx + i * 0.6 - 0.34, -bh - 0.1)
      p.lineTo(rx + i * 0.6 - 0.6, -bh - 0.1)
      p.fill()
    }
    // A way through for people, dashed, and the number of the dock.
    p.fillStyle = white
    for (let x = -bw - 14; x < bw + 14; x += 1.5) for (const y of [-0.62, 0.62]) p.fillRect(x, y, 0.9, 0.1)
    p.save()
    p.font = '900 5px Impact, "Arial Narrow", sans-serif'
    p.textAlign = 'center'
    p.fillStyle = '#ffb31ea8'
    p.fillText('DOCK 4', -bw * 0.22, bh + 7.4)
    p.fillText('04', bw * 0.18, -bh * 0.1)
    p.restore()
    for (const [x, y, turn] of [[bw + 6, 3, 0], [bw + 12, 3, 0], [-bw * 0.7, 2.4, Math.PI]]) {
      p.save()
      p.translate(x, y)
      p.rotate(turn)
      p.fillStyle = '#ffb31eb0'
      p.beginPath()
      for (const [a, b] of [[-1.6, -0.28], [0.3, -0.28], [0.3, -0.9], [1.7, 0], [0.3, 0.9], [0.3, 0.28], [-1.6, 0.28]]) p.lineTo(a, b)
      p.fill()
      p.restore()
    }
    // Then twenty years of people driving over it.
    for (let i = 0; i < 1500; i++) {
      p.fillStyle = i % 4 ? '#80808070' : '#5a524a80'
      p.fillRect(any(i + 700, w), any(i + 2700, h), 0.05 + 0.5 * noise(i + 31) ** 3, 0.04 + 0.2 * noise(i + 32) ** 3)
    }
    for (let i = 0; i < 44; i++) blot(p, any(i + 200, w * 0.9), any(i + 260, h * 0.9), 0.2 + 0.9 * noise(i + 30) ** 2, '#17120fc0', i * 31 + 7)
    for (let i = 0; i < 20; i++) {
      const x = any(i + 300, w * 0.9), y = any(i + 360, h * 0.9), r = 0.5 + 1.2 * noise(i + 330)
      blot(p, x, y, r * 1.2, '#4a403a80', i * 77, 0.5)
      blot(wet, x, y, r, '#ffffffff', i * 77, 0.7)
    }
    // Under her, where the light doesn't get to.
  }
  if (kind === 'snow') {
    // Her shadow, soft at the edges.
    p.save()
    p.translate(0, -bh - 6)
    p.scale(1, 0.24)
    const under = p.createRadialGradient(0, 0, 4, 0, 0, 24)
    under.addColorStop(0, '#1c2636d8')
    under.addColorStop(0.6, '#1c263690')
    under.addColorStop(1, '#1c263600')
    p.fillStyle = under
    p.fillRect(-26, -26, 52, 52)
    p.restore()
  }
  const shade = p.createLinearGradient(0, -bh - 1.6, 0, -bh - 10)
  shade.addColorStop(0, '#20181400')
  shade.addColorStop(0.45, '#201814c8')
  shade.addColorStop(1, '#201814c8')
  p.fillStyle = shade
  if (kind !== 'snow') p.fillRect(kind === 'deck' ? -20 : -15, -bh - 10, 38, 8.4)
  const made = [c, wc].map((c) => {
    const map = new T.CanvasTexture(c)
    map.anisotropy = light ? 2 : 8
    return map
  })
  return { drawn: made[0], puddles: made[1] }
}

export class GroundSheet extends T.Group {
  private key = ''
  private shape = ''
  private sheet?: T.Mesh
  private used: { dispose(): void }[] = []
  // With holes in it, `tiles` says where there's anything left to stand on: across, up and along. `edge` is where the floor stops, going east.
  set(kind: Ground | undefined, colour: number, light: boolean, tiles?: [number, number, number][], edge = far / 2, night = false) {
    this.visible = !!kind
    const key = [kind, night, light, fieldWidth, fieldHeight].join()
    if (!kind || typeof document === 'undefined') return
    const shape = tiles?.join(';') ?? String(edge)
    if (key === this.key) {
      if (shape !== this.shape) this.cut(tiles, edge)
      this.shape = shape
      return
    }
    this.shape = shape
    this.key = key
    this.clear()
    for (const old of this.used) old.dispose()
    const w = fieldWidth + margin * 2, h = fieldHeight + margin * 2
    const { map, bumps } = repeating(kind, light ? 512 : 1024, light), { drawn, puddles } = history(kind, w, h, light)
    const mat = new T.MeshStandardMaterial({ color: colour, map, normalMap: bumps, metalness: 0, roughness: 0.94 })
    mat.normalScale.setScalar(kind === 'dirt' ? 1.1 : 0.8)
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, siteUniforms, { drawn: { value: drawn }, puddles: { value: puddles }, whole: { value: new T.Vector2(w, h) }, gloss: { value: night ? 0.9 : 0.1 }, shine: { value: new T.Color(night ? 0x141020 : kind === 'dirt' ? 0x5a3426 : 0x3c4654) } })
      shader.vertexShader = siteVertex(shader.vertexShader)
      shader.fragmentShader = siteFinish(siteLight(siteFragment(shader.fragmentShader)), true)
        .replace('#include <common>', '#include <common>\nuniform sampler2D drawn, puddles;\nuniform vec2 whole;\nuniform vec3 shine;uniform float gloss;')
        .replace('#include <map_fragment>', `#include <map_fragment>
vec2 spot=vec2(vSite.x,-vSite.z)/whole+.5;
// The same sheet again, bigger and turned, so nobody notices it's the same sheet.
float again=texture2D(map,mat2(.8,.6,-.6,.8)*vMapUv*.31).g;
diffuseColor.rgb*=.4+1.3*again;
diffuseColor.rgb*=texture2D(drawn,spot).rgb*2.;
float wet=smoothstep(.34,.52,texture2D(puddles,spot).r+(again-.4)*.9)*step(.03,texture2D(puddles,spot).r);
diffuseColor.rgb*=1.-wet*.42;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,gloss,wet);')
        // A puddle's got the sky in it.
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=wet*shine*(.22+pow(1.-abs(normalize(vViewPosition).z*normal.z),2.));')
        .replace('#include <normal_fragment_maps>', `vec3 still=normal;
#include <normal_fragment_maps>
normal=normalize(mix(normal,still,wet));`)
    }
    mat.customProgramCacheKey = () => 'ground'
    this.sheet = new T.Mesh(new T.BufferGeometry(), mat)
    this.sheet.position.y = -0.025
    this.sheet.receiveShadow = true
    this.used = [map, drawn, puddles, mat, ...(bumps ? [bumps] : [])]
    this.cut(tiles, edge)
    this.add(this.sheet)
  }
  private cut(tiles: [number, number, number][] | undefined, edge: number) {
    const wide = far / 2 + edge, g = tiles ? mergeGeometries(tiles.map(([x, y, z]) => new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(x, y, z)))! : new T.PlaneGeometry(wide, far, 1, 1).rotateX(-Math.PI / 2).translate(edge - wide / 2, 0, 0)
    const uv = g.attributes.uv, at = g.attributes.position
    for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / across, -at.getZ(i) / across)
    this.sheet!.geometry.dispose()
    this.sheet!.geometry = g
  }
}
