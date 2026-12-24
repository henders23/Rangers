import * as T from 'three'
import { Backdrop } from './backdrop.ts'
import { along, stations } from './chart.ts'
import { globe } from './planets.ts'

// Percent coordinates, the same ones the labels and lanes use on top of it.
const spots = stations.map((s) => [s.x, s.y] as const)
const size = [3.5, 3.3, 3.1, 3.9, 4.3, 3.2]
const paint: [low: number, high: number, salt: number][] = [
  [0x1c4a78, 0x9fae78, 11], [0x14505a, 0x8fb06a, 29], [0x5a2e1c, 0xc79a62, 47],
  [0x2e2a5c, 0x9a92c4, 61], [0x5a2a48, 0xc896a0, 83], [0x3a3026, 0xb49a78, 101],
]
const owners = [0x3f9fe0, 0x35c79c, 0x9a72ee]

export type Traffic = { ship: T.Object3D; port: number; slot: number }
export class Atlas {
  readonly camera = new T.OrthographicCamera(-50, 50, 30, -30, 0.1, 250)
  readonly backdrop = new Backdrop()
  private worlds = spots.map(() => globe(1, true))
  private halos: T.Mesh[] = []
  private rings = new T.Group()
  private gates: T.Group[] = []
  private traffic: Traffic[] = []
  private factor = 1
  private span = 56
  // The way there, and how far along it Kestrel 9 is.
  voyage?: { path: number[]; u: number }
  constructor() {
    this.camera.position.z = 100
    this.worlds.forEach((world, i) => {
      const u = world.material.uniforms
      u.low.value.setHex(paint[i][0])
      u.high.value.setHex(paint[i][1])
      u.salt.value = paint[i][2]
      world.rotation.z = 0.35 - i * 0.12
      // Air, lit from the same side as everything else.
      const air = new T.Mesh(new T.CircleGeometry(1, 72), new T.ShaderMaterial({
        transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { tint: { value: new T.Color(owners[0]) } },
        vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'varying vec2 vP; uniform vec3 tint; void main(){ float r=length(vP); float g=pow(max(0.,1.-r),2.2)*step(.0,1.-r); float lit=.35+.65*smoothstep(-.7,.8,dot(normalize(vP+1e-4),vec2(-.94,.34))); gl_FragColor=vec4(tint*g*lit*2.6,g); }',
      }))
      this.halos.push(air)
    })
    for (const [inner, outer, opacity] of [[1.3, 1.36, 0.3], [1.4, 1.68, 0.62], [1.72, 1.86, 0.34]])
      this.rings.add(new T.Mesh(new T.RingGeometry(inner, outer, 96), new T.MeshBasicMaterial({ color: 0xe8c4b0, side: T.DoubleSide, transparent: true, opacity })))
    this.rings.rotation.set(1.2, -0.3, 0)
    // The gate everybody fights over, off Vela, and the first one, off Far Beacon.
    for (const color of [0x8fdcff, 0xffb766]) {
      const gate = new T.Group()
      gate.add(new T.Mesh(new T.TorusGeometry(1, 0.075, 8, 64), new T.MeshStandardMaterial({ color: 0x7a7f84, metalness: 0.5, roughness: 0.5 })))
      for (let k = 0; k < 24; k++) {
        const lamp = new T.Mesh(new T.BoxGeometry(0.05, 0.05, 0.2), new T.MeshBasicMaterial({ color }))
        lamp.position.set(Math.cos((k / 24) * 6.283) * 0.93, Math.sin((k / 24) * 6.283) * 0.93, 0)
        if (color === 0xffb766 && k > 16) continue
        gate.add(lamp)
      }
      gate.rotation.set(0.3, 0.7, 0)
      this.gates.push(gate)
    }
  }
  mount(stage: T.Group, control: number[], traffic: Traffic[]) {
    this.traffic = traffic
    this.backdrop.set({ control, seed: 5.3, warm: new T.Color(0.26, 0.11, 0.035) })
    this.halos.forEach((h, i) => (h.material as T.ShaderMaterial).uniforms.tint.value.setHex(owners[control[i]]))
    stage.add(this.backdrop.mesh, ...this.halos, ...this.worlds, this.rings, ...this.gates)
  }
  resize(renderer: T.WebGLRenderer, width: number, height: number) {
    const span = (this.span = (100 * height) / width)
    this.camera.top = span / 2
    this.camera.bottom = -span / 2
    this.camera.updateProjectionMatrix()
    this.factor = Math.min(1.15, span / 52)
    const place = (i: number) => new T.Vector3(spots[i][0] - 50, (0.5 - spots[i][1] / 100) * span, 0)
    this.worlds.forEach((world, i) => {
      world.position.copy(place(i))
      world.scale.setScalar(size[i] * this.factor)
      this.halos[i].position.copy(world.position).z = -8
      this.halos[i].scale.setScalar(size[i] * this.factor * 1.75)
    })
    this.rings.position.copy(this.worlds[4].position)
    this.rings.scale.copy(this.worlds[4].scale)
    ;[1, 5].forEach((port, k) => {
      this.gates[k].position.copy(this.worlds[port].position).add(new T.Vector3((k ? 7.2 : -7) * this.factor, 3.6 * this.factor, 2))
      this.gates[k].scale.setScalar((k ? 2.1 : 1.8) * this.factor)
    })
    this.backdrop.develop(renderer, Math.min(1600, Math.round(width)), Math.min(1000, Math.round(height)))
  }
  spin(time: number) {
    this.worlds.forEach((world, i) => (world.rotation.y = time * (0.02 + 0.004 * i) + i))
    this.gates.forEach((gate) => (gate.rotation.z = time * 0.06))
    // Everyone keeps to a lane of their own, and nobody parks on a label.
    for (const { ship, port, slot } of this.traffic) {
      const world = this.worlds[port], a = 0.62 + slot * 0.62 + Math.sin(time * 0.12 + slot) * 0.09
      const r = world.scale.x + (slot ? 2.5 : 3.1) * this.factor
      ship.position.set(world.position.x + Math.cos(a) * r * 1.15, world.position.y + Math.sin(a) * r, 12)
      ship.scale.setScalar((slot ? 4.4 : 7.4) * this.factor)
    }
    const hero = this.traffic[0]?.ship
    if (hero) hero.rotation.y = 2.05
    if (!hero || !this.voyage) return
    const { path, u } = this.voyage
    const reach = Math.min(u, 0.9999) * (path.length - 1), leg = Math.floor(reach)
    const at = along(path[leg], path[leg + 1], reach - leg)
    const y = (0.5 - at.y / 100) * this.span
    // Leaves from its berth and settles into the next one.
    const berth = (1 - Math.sin(Math.PI * u)) * 4.6 * this.factor
    hero.position.set(at.x - 50 + berth * 0.8, y + berth * 0.7, 20)
    if (stations[path[leg + 1]].x < stations[path[leg]].x) hero.rotation.y = 2.05 - Math.PI
  }
}
