import * as T from 'three'
import { Parts, figure } from './miniatures.ts'
import { pose, sequence } from './playback.ts'
import { deploy, type Tactical } from './tactics.ts'
import type { Roster } from './roster.ts'

// Keep one canvas across menu changes. Draw on demand, even on laptops
// running the reduced-motion setting. Use the same model as the battlefield.
function turntable() {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
  const canvas = renderer.domElement
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10)
  const parts = new Parts(240)
  const pivot = new T.Group()
  pivot.add(parts.group)
  scene.add(pivot, new T.HemisphereLight(0xe6f1ff, 0xb2c7e1, 1.6))
  const key = new T.DirectionalLight(0xffe6c6, 3.1)
  key.position.set(-3, 5, 4)
  const rim = new T.DirectionalLight(0x75caff, 5)
  rim.position.set(2, 2, -3)
  scene.add(key, rim)
  for (const [r, color] of [[0.48, 0x4aaafa], [0.51, 0x346584], [0.38, 0x285b76]]) {
    const ring = new T.Mesh(new T.RingGeometry(r - 0.004, r, 90), new T.MeshBasicMaterial({ color }))
    ring.rotation.x = -Math.PI / 2
    ring.position.y = -0.015
    scene.add(ring)
  }
  camera.position.set(0, 1.09, 3.5)
  camera.lookAt(0, 0.48, 0)
  let current = ''
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h || !canvas.isConnected) return
    renderer.setSize(w, h, false)
    const size = Math.max(0.645, 0.79 * h / w)
    camera.top = size
    camera.bottom = -size
    camera.right = size * w / h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  const observer = new ResizeObserver(draw)
  observer.observe(canvas)
  canvas.onpointerdown = (event) => {
    canvas.setPointerCapture(event.pointerId)
    let x = event.clientX
    canvas.onpointermove = (e) => {
      pivot.rotation.y += (e.clientX - x) * 0.014
      x = e.clientX
      draw()
    }
  }
  canvas.onlostpointercapture = () => (canvas.onpointermove = null)
  canvas.ondblclick = () => {
    pivot.rotation.y = 0.74
    draw()
  }
  return (el: HTMLElement, preview: Tactical, index: number, light: boolean) => {
    const u = preview.units[index]
    parts.reset()
    const place = figure(parts, u, 0)
    const stance = pose(preview, index, sequence([]), 0)
    place({ ...stance, alive: true, x: 0, y: 0, z: 0, angle: 0, crouch: 0 }, 0, -1)
    parts.update(true)
    if (current !== u.name) pivot.rotation.y = 0.74
    current = u.name
    renderer.setPixelRatio(Math.min(devicePixelRatio, light ? 1 : 1.6))
    canvas.setAttribute('aria-label', u.name + ' · Drag to rotate · Double-click to reset')
    el.append(canvas)
    draw()
  }
}
let inspect: ReturnType<typeof turntable> | undefined
export function inspectRanger(el: HTMLElement, roster: Roster, id: number, light: boolean) {
  const preview = deploy(false, false, { ...roster, slots: [id] })
  inspectUnit(el, preview, 0, light)
}
export function inspectUnit(el: HTMLElement, preview: Tactical, index: number, light: boolean) {
  inspect ??= turntable()
  inspect(el, preview, index, light)
}
