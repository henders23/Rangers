import * as T from 'three'
import { Parts, figure } from './miniatures.ts'
import { pose, sequence } from './playback.ts'
import { fill, muster, squad } from './soldier.ts'
import { deploy, type Cue, type Tactical } from './tactics.ts'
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
  scene.add(pivot, new T.HemisphereLight(0xe6f1ff, 0x39465a, 1.15))
  const key = new T.DirectionalLight(0xffdcb0, 4.2)
  key.position.set(-3, 5, 4)
  const rim = new T.DirectionalLight(0x75caff, 8)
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
  let frame = 0
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h || !canvas.isConnected) return
    const ratio = renderer.getPixelRatio()
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio))
      renderer.setSize(w, h, false)
    const size = Math.max(0.58, 0.7 * h / w)
    camera.top = size
    camera.bottom = -size
    camera.right = size * w / h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  const observer = new ResizeObserver(draw)
  observer.observe(canvas)
  // You can walk round the enemy. Your own people don't stand for it.
  let turns = false
  canvas.onpointerdown = (event) => {
    if (!turns) return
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
  return (el: HTMLElement, preview: Tactical, index: number, light: boolean, animate = false) => {
    cancelAnimationFrame(frame)
    const u = preview.units[index]
    parts.reset()
    parts.light = light
    fill.value = 0.12
    muster([u], light)
    const place = figure(parts, u, 0)
    const stance = pose(preview, index, sequence([]), 0)
    // The big ones stand further back, or their heads leave the picture.
    pivot.scale.setScalar(u.hostile ? 1 : Math.min(1, 1.1 / (squad[u.id]?.height ?? 1)))
    place({ ...stance, alive: true, x: 0, y: 0, z: 0, angle: 0, crouch: 0 }, 0, -1)
    parts.update(true)
    if (current !== u.name) pivot.rotation.y = 0.74
    current = u.name
    renderer.setPixelRatio(Math.min(devicePixelRatio, light ? 1 : 1.6))
    turns = u.hostile
    canvas.style.cursor = turns ? '' : 'default'
    canvas.setAttribute('aria-label', u.name + (turns ? ' · Drag to rotate · Double-click to reset' : ''))
    el.append(canvas)
    draw()
    if (u.hostile) return
    // The turntable gets a private encounter, so trying a move never issues
    // a campaign order or awards XP. A slider also supports reduced motion.
    const controls = document.createElement('div')
    controls.className = 'motionPreview'
    controls.innerHTML = '<div></div>'
    const from = u.pos, to = from + 4
    const shot = { kind: 'fire', actor: 0, target: 1, from, to, hit: true, down: false } as const
    const moves: [string, Cue, number][] = [
      ['Fire', shot, 0.33],
      ['Reload', { kind: 'reload', actor: 0, from, to }, 0.56],
      ['Strike', { ...shot, attack: 'melee', to: from + 1 }, 0.46],
      ['Hit', { ...shot, actor: 1, target: 0, from: to, to: from }, 0.55],
    ]
    let choice = 0
    function paint(progress: number) {
      const [name, cue] = moves[choice]
      preview.cover = name === 'Fire' ? [from - 8] : []
      const track = sequence([cue], true)
      const time = progress * track.duration
      const sample = pose(preview, 0, track, time)
      // Centre the moving model on the inspection ring, retaining all joints.
      place({ ...sample, x: 0, y: 0, z: -0.24 * sample.lunge, angle: 0 }, time / 1000, -1)
      parts.update()
      draw()
    }
    function select(i: number) {
      choice = i
      for (const [n, button] of controls.querySelectorAll('button').entries())
        button.setAttribute('aria-pressed', String(n === choice))
    }
    moves.forEach(([name, , keyPose], i) => {
      const button = document.createElement('button')
      button.textContent = name
      button.type = 'button'
      button.onclick = () => {
        cancelAnimationFrame(frame)
        select(i)
        if (!animate) return paint(keyPose)
        let last = 0, elapsed = 0
        function tick(now: number) {
          if (!controls.isConnected) return
          if (last) elapsed += Math.min(100, now - last)
          last = now
          const progress = Math.min(1, elapsed / 1800)
          paint(progress)
          if (progress < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      }
      controls.firstElementChild!.append(button)
    })
    el.append(controls)
  }
}
let inspect: ReturnType<typeof turntable> | undefined
export function inspectRanger(el: HTMLElement, roster: Roster, id: number, light: boolean, animate: boolean) {
  const preview = deploy(false, false, { ...roster, slots: [id] })
  inspect ??= turntable()
  inspect(el, preview, 0, light, animate)
}
export function inspectUnit(el: HTMLElement, preview: Tactical, index: number, light: boolean) {
  inspect ??= turntable()
  inspect(el, preview, index, light)
}
