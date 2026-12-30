import { upAgain } from './risen.ts'
import { fieldHeight, fieldWidth } from './battlefield.ts'
import { atDock, outage } from './dockside.ts'
import { atRidge } from './ridge.ts'
import { atWreck } from './flagship.ts'
import { atProw, holed } from './frigate.ts'
import { atMarket, ownSet } from './halfway.ts'
import { atHold, sill } from './hold.ts'
import { atSlip } from './slipway.ts'
import { atCity } from './tower.ts'
import { atHall } from './drum.ts'
import { atMoon } from './moon.ts'
import { atAsh } from './air.ts'
import { atVow } from './order.ts'
import { atBrig, steps, wayOf } from './brig.ts'
import { atHeart } from './silence.ts'
import { riding } from './wagons.ts'
import { floored } from './shout.ts'
import { inYard, staged, Hulk } from './hulk.ts'
import { countryOf } from './country.ts'
import { deckPlan } from './operations.ts'
import { ArcFX } from './arcFX.ts'
import { BlastFX } from './blastFX.ts'
import { ageSight, siteUniforms } from './deckLight.ts'
import { dress, seamless, standing, styleOf } from './deckSet.ts'
import { buildField, dressing, zones } from './fieldScene.ts'
import { Dressing, kitReady, loadKit } from './kit.ts'
import { Crowd } from './people.ts'
import { Lampposts } from './lampposts.ts'
import { GroundSheet } from './ground.ts'
import { Reach } from './reach.ts'
import { landscape } from './landscape.ts'
import { Surround, placeOf } from './surround.ts'
import * as T from 'three'
import { Parts, figure, joint } from './miniatures.ts'
import { fill, muster, outline } from './soldier.ts'
import { join, tileX, tileZ, sequence, pose } from './playback.ts'
import { rigId } from './opposition.ts'
import { flesh } from './particles.ts'
import { Gunfire, Stains } from './actionCamera.ts'
import { adrift, active, cells, distance, living, moves, spotted, type Tactical } from './tactics.ts'
import type { Ship } from './campaign.ts'
import { drift, smooth, type Drift } from './soldierMotion.ts'

export type DeckStyle = Ship | 'rescue'
const palettes = {
  vanguard: [0x142941, 0x346b92, 0x77e1ff],
  rescue: [0x1c2b39, 0xda7830, 0xffcb6b],
  machine: [0x22233e, 0x656193, 0xd694ff],
  alien: [0x102d36, 0x448b92, 0x66ffe3],
  raider: [0x392427, 0x983337, 0xff855b],
}
const graphite = 0x101924,
  steel = 0x536574,
  bright = 0xb1c4ce

function buildDeck(
  b: Parts,
  t: Tactical,
  style: DeckStyle,
  light: boolean,
  backWall: boolean,
  filming = false,
) {
  b.reset()
  const add = b.add.bind(b)
  const [floor, paint, neon] = t.derelict
    ? [0x31242b, 0x864936, 0xff8841]
    : palettes[style === 'escort' ? 'rescue' : style]
  const u = active(t)
  const reachable = new Set(!filming && u.ap ? moves(t, u) : [])
  add(b.root, 'block', 0, -0.157, 0, 8.26, 0.188, 6.27, graphite)
  for (const p of cells) {
    const base = joint(b.root, tileX(p), 0, tileZ(p))
    const selected = !filming && u.pos === p,
      canMove = reachable.has(p)
    const tint = selected ? 0xffb036 : canMove ? 0x56c6ed : 0x27394b
    const surface = selected ? 0x81502b : canMove ? 0x1c506c : floor
    add(base, 'block', 0, -0.065, 0, 0.985, 0.08, 0.985, tint)
    add(base, 'armor', 0, -0.037, 0, 0.954, 0.074, 0.954, surface)
    const solid = t.cover.includes(p)
    if (!solid) {
      for (const s of [-1, 1]) {
        add(base, 'block', s * 0.382, 0.003, s * 0.321, 0.12, 0.006, 0.033, graphite)
        add(base, 'light', s * 0.426, 0.008, s * 0.321, 0.032, 0.006, 0.034, tint)
        if (!light) {
          add(base, 'block', 0, 0.003, s * 0.411, 0.56, 0.006, 0.014, graphite)
          for (let i = 0; i < 3; i++)
            add(
              base,
              'block',
              s * (0.21 + i * 0.051),
              0.004,
              -s * 0.33,
              0.025,
              0.007,
              0.107,
              steel,
            ).rotation.y = 0.4
        }
        if (canMove || selected) {
          add(base, 'light', s * 0.43, 0.01, 0, 0.019, 0.014, 0.39, tint)
          add(base, 'light', 0, 0.01, s * 0.43, 0.39, 0.014, 0.019, tint)
        }
      }
    }
    if (p === t.exit && t.extraction) {
      for (const s of [-1, 1]) {
        add(base, 'light', s * 0.39, 0.021, 0, 0.058, 0.04, 0.807, 0x44ffac)
        add(base, 'block', s * 0.308, 0.017, 0, 0.075, 0.031, 0.807, graphite)
        for (let j = -2; j <= 2; j++)
          add(base, 'light', s * 0.304, 0.037, 0.144 * j, 0.039, 0.013, 0.055, 0x44ffac)
      }
    }
    if (p === t.objective && t.carrier < 0) {
      add(base, 'armor', 0, 0.05, 0, 0.837, 0.1, 0.753, graphite)
      add(base, 'light', 0, 0.111, 0, 0.737, 0.022, 0.626, 0xffae38)
      add(base, 'armor', 0, 0.136, 0, 0.686, 0.033, 0.579, 0x683608)
      if (t.extraction) {
        // The emergency stretcher has a recessed amber canopy.
        add(base, 'armor', 0, 0.181, 0, 0.652, 0.116, 0.375, 0xce732d)
        for (const s of [-1, 1]) add(base, 'block', s * 0.19, 0.239, 0, 0.065, 0.044, 0.39, steel)
      } else {
        const panel = joint(base, 0, 0.22, -0.246)
        panel.rotation.x = -0.45
        add(panel, 'block', 0, 0, 0, 0.745, 0.324, 0.121, graphite)
        add(panel, 'light', 0, 0, 0.065, 0.622, 0.219, 0.02, 0xffb638)
        for (let k = -2; k <= 2; k++) add(panel, 'block', k * 0.115, 0, 0.08, 0.08, 0.022, 0.016, graphite)
      }
    }
    if (!solid) continue
    add(base, 'block', 0, 0.04, 0, 0.929, 0.082, 0.872, 0x0a111f)
    if (t.walls.includes(p)) {
      add(base, 'armor', 0, 0.32, 0, 0.758, 0.584, 0.611, steel)
      add(base, 'block', 0, 0.35, 0.317, 0.684, 0.404, 0.041, graphite)
      for (const s of [-1, 1]) {
        add(base, 'armor', s * 0.353, 0.31, 0, 0.165, 0.6, 0.793, graphite)
        add(base, 'light', s * 0.355, 0.362, 0.4, 0.05, 0.265, 0.019, neon)
        add(base, 'block', s * 0.353, 0.621, 0, 0.105, 0.025, 0.442, steel)
      }
      for (let i = -2; i <= 2; i++) add(base, 'block', i * 0.108, 0.327, 0.348, 0.062, 0.292, 0.053, steel)
      add(base, 'armor', 0, 0.609, 0, 0.832, 0.123, 0.669, graphite)
      for (let j = -2; j <= 2; j++)
        add(base, 'light', j * 0.135, 0.674, 0, 0.073, 0.014, 0.476, 0xffbd4a).rotation.y = -0.36
    } else if (style === 'alien' || style === 'machine') {
      add(base, 'drum', 0, 0.187, 0, 0.83, 0.271, 0.83, graphite)
      add(base, 'drum', 0, 0.298, 0, 0.799, 0.058, 0.799, paint)
      add(base, 'drum', 0, 0.353, 0, 0.636, 0.052, 0.636, steel)
      add(base, 'drum', 0, 0.39, 0, 0.554, 0.041, 0.554, graphite)
      for (let i = 0; i < 6; i++) {
        const tube = joint(base)
        tube.rotation.y = (i * Math.PI) / 3
        add(tube, 'light', 0, 0.415, 0.19, 0.2, 0.012, 0.02, neon)
      }
      for (let i = 0; i < 6; i++) {
        const fin = joint(base)
        fin.rotation.y = (i * Math.PI) / 3
        add(fin, 'armor', 0, 0.224, 0.37, 0.123, 0.316, 0.089, paint)
        add(fin, 'light', 0, 0.278, 0.419, 0.046, 0.133, 0.016, neon)
      }
    } else {
      add(base, 'armor', 0, 0.236, 0, 0.81, 0.356, 0.698, paint)
      add(base, 'block', 0, 0.234, 0.35, 0.749, 0.195, 0.028, graphite)
      for (const s of [-1, 1]) {
        add(base, 'armor', s * 0.304, 0.263, 0, 0.128, 0.422, 0.79, graphite)
        add(base, 'block', s * 0.304, 0.481, 0, 0.073, 0.02, 0.41, steel)
        add(base, 'block', s * 0.304, 0.205, 0.395, 0.075, 0.146, 0.024, bright)
      }
      add(base, 'block', 0, 0.423, 0, 0.426, 0.053, 0.569, 0x643825)
      for (let j = -1; j <= 1; j++) add(base, 'block', 0, 0.454, 0.138 * j, 0.322, 0.017, 0.06, bright)
      add(base, 'light', 0, 0.265, 0.371, 0.163, 0.036, 0.014, neon)
    }
  }
  // Reinforced perimeter, paired pipes, light strips and pressure doors.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const bay = joint(b.root, j - 3.5, 0, s * 3.061)
      add(bay, 'armor', 0, -0.087, 0, 0.966, 0.28, 0.213, steel)
      add(bay, 'light', 0, 0.062, 0, 0.693, 0.017, 0.037, neon)
      add(bay, 'block', 0.448, 0.039, 0, 0.087, 0.084, 0.24, graphite)
      if (s === 1 || !backWall) continue
      add(bay, 'block', 0, 0.325, -0.11, 0.995, 0.75, 0.208, graphite)
      for (let k = 0; k < 3; k++) {
        add(
          bay,
          'drum',
          0,
          0.158 + k * 0.145,
          0.006,
          0.095,
          0.991,
          0.095,
          k === 1 ? paint : steel,
        ).rotation.z = Math.PI / 2
      }
      add(bay, 'armor', 0.438, 0.355, 0.019, 0.129, 0.777, 0.259, steel)
      add(bay, 'armor', 0, 0.655, -0.053, 0.854, 0.163, 0.31, paint)
      add(bay, 'light', 0, 0.625, 0.105, 0.63, 0.033, 0.023, neon)
      if (j === 3 || j === 4) {
        add(bay, 'armor', 0, 0.34, 0.045, 0.973, 0.655, 0.192, floor)
        add(bay, 'block', 0, 0.333, 0.145, 0.826, 0.436, 0.014, graphite)
        add(bay, 'light', 0, 0.41, 0.157, 0.569, 0.063, 0.018, neon)
      }
    }
    for (let i = 0; i < 6; i++) {
      const side = joint(b.root, s * 4.057, 0, i - 2.5)
      add(side, 'armor', 0, 0.021, 0, 0.197, 0.212, 0.978, steel)
      add(side, 'block', 0, 0.116, 0, 0.112, 0.033, 0.822, graphite)
      add(side, 'light', 0, 0.137, 0, 0.042, 0.022, 0.522, neon)
    }
  }
  b.update(true)
}

export class Interior {
  private floor = new Parts(2600)
  private shots = new Gunfire()
  private blast = new BlastFX()
  private set = new Dressing()
  private filmed = new Dressing()
  private crowd = new Crowd()
  private reach = new Reach()
  private surround = new Surround()
  private sheet = new GroundSheet()
  private lamps = new Lampposts()
  // The ship they came for, if this is the yard she's in.
  readonly hulk = new Hulk()
  private arcs = new ArcFX()
  private stains = new Stains()
  private lying = new Map<number, { angle: number; side: number; x: number; z: number }>()
  private owner?: string
  private scars = new Set<number>()
  // How many rounds have gone off from each tile, for the brass, and which clips have been counted.
  private brass = new Map<number, number>()
  private spent = new WeakSet<object>()
  private units = new Parts(1800)
  private actors: ReturnType<typeof figure>[] = []
  private track = sequence([])
  private start = 0
  private scene: Tactical | undefined
  private skinned = false
  private last = -Infinity
  // Which way each of them is really facing. They turn to look, they don't flick round.
  private facing = new Map<number, Drift & { crouch: Drift; stride: number; tread: number }>()
  private turning = false
  private live = false
  // Set when something's been built, and there's a shadow to catch up with.
  private built = 0
  get busy() {
    return this.live || this.turning || performance.now() - this.built < 400
  }
  private style: DeckStyle = 'vanguard'
  get flash() {
    return this.blast.visible ? this.blast.flash : this.shots.visible ? this.shots.flash : undefined
  }
  // Bodies keep the direction in which they fell, and the side they fell to.
  private poses(t: Tactical, track: ReturnType<typeof sequence>, time: number) {
    const all = t.units.map((u, i) => {
      const p = pose(t, i, track, time)
      if (p.fall > 0 && p.fall < 1) this.lying.set(i, { angle: p.angle, side: p.recoilSide, x: p.x, z: p.z })
      else if (p.fall >= 1) {
        const { angle = p.angle, side = p.recoilSide, x = p.x, z = p.z } = this.lying.get(i) ?? {}
        p.angle = angle
        p.recoilSide = side
        // Unless they've been dragged off since.
        if (Math.hypot(x - p.x, z - p.z) < 1) [p.x, p.z] = [x, z]
      }
      return p
    })
    for (const { cue, start, length } of track.clips)
      if (cue.kind === 'blast' && time > start + length * (cue.grenade ? 0.53 : 0.14)) this.scars.add(cue.to)
    if (t.terrain < 0) for (const { cue, start, length } of track.clips)
      if (cue.kind === 'fire' && cue.attack !== 'melee' && time > start + length * 0.35 && t.units[cue.actor].body !== 'drone' && !this.spent.has(cue)) {
        this.spent.add(cue)
        this.brass.set(cue.from, (this.brass.get(cue.from) ?? 0) + 1)
      }
    this.stains.paint(this.shown(t), all, this.scars, this.brass)
    // With the gravity gone nobody's boots are on the floor, and nor is anybody else.
    this.torches(t, all)
    this.rise(t, all)
    this.aboard(t, all)
    this.flatten(t, all)
    if (adrift(t)) all.forEach((p, i) => (p.y += 0.17 + Math.sin(time * 0.0014 + i * 2.1) * 0.05))
    return all
  }
  // On as soon as it's dark where they're standing.
  private torches(t: Tactical, all: ReturnType<typeof pose>[]) {
    const list = siteUniforms.torches.value, dark = atRidge(t) ? t.lights?.dark : undefined
    list.forEach((v) => v.set(0, 0, 0, 0))
    if (!dark?.size) return
    let n = 0
    t.units.forEach((u, i) => {
      if (u.hostile || !u.hp || n === list.length) return
      const { x, z, angle } = all[i], p = Math.floor(z + fieldHeight / 2) * fieldWidth + Math.floor(x + fieldWidth / 2)
      if (dark.has(p)) list[n++].set(x, z, Math.sin(angle), Math.cos(angle))
    })
  }
  // Up off the floor, not all at once.
  private woke = new Map<number, number>()
  private rise(t: Tactical, all: ReturnType<typeof pose>[]) {
    const now = performance.now()
    t.units.forEach((u, i) => {
      if (u.cold) this.woke.set(i, 0)
      else if (this.woke.has(i)) {
        const since = this.woke.get(i) || now + (i % 4) * 260
        this.woke.set(i, since)
        const k = Math.max(0, Math.min(1, (now - since) / 1700))
        if (k >= 1 || !u.hp) this.woke.delete(i)
        else all[i].fall = Math.min(0.999, 1 - k * k * (3 - 2 * k))
      }
    })
  }
  // They don't walk along the train. It takes them.
  private aboard(t: Tactical, all: ReturnType<typeof pose>[]) {
    const now = performance.now()
    if (t.wagons) t.units.forEach((u, i) => {
      const lane = u.gone || u.inbound ? -1 : riding(t, u.pos), way = lane < 0 ? undefined : this.hulk.carry(lane, now)
      if (!way || all[i].walking) return
      all[i].x += way[0]
      all[i].y += way[1]
    })
  }
  // Knocked over, and up again when it's their turn to be.
  private over = new Map<number, { round: number; since: number }>()
  private flatten(t: Tactical, all: ReturnType<typeof pose>[]) {
    const now = performance.now()
    t.units.forEach((u, i) => {
      if (!floored(t, u) || !u.hp) return void this.over.delete(i)
      let was = this.over.get(i)
      if (was?.round !== u.floored) this.over.set(i, was = { round: u.floored, since: now + 700 + (i % 5) * 90 })
      const age = (now - was.since) / 1000, down = Math.max(0, Math.min(1, age / 0.5)), up = u.hostile ? 0 : Math.max(0, Math.min(1, (age - 1.7) / 1.1))
      all[i].fall = Math.min(0.999, down * down * (1 - up * up * (3 - 2 * up)))
    })
  }
  private turn(t: Tactical, all: ReturnType<typeof pose>[], gap: number) {
    this.turning = false
    all.forEach((p, i) => {
      const u = t.units[i], was = this.facing.get(i)
      if (!p.alive || p.fall) return void this.facing.delete(i)
      let want = p.angle
      if (!p.busy) {
        // Aboard the prison ship it matters which way they're looking.
        const [ax, az] = u.hostile && t.brig && t.sneak && !t.sneak.sprung ? steps[wayOf(t, u)] : [0, 0]
        const near = ax || az ? undefined : living(t, !u.hostile).filter((v) => !v.yielded && (u.hostile || spotted(t, v.pos)))
          .sort((a, b) => distance(u.pos, a.pos, t.field) - distance(u.pos, b.pos, t.field))[0]
        want = ax || az ? Math.atan2(ax, az) : near ? Math.atan2(tileX(near.pos, t.field) - p.x, tileZ(near.pos, t.field) - p.z) : was?.at ?? p.angle
      }
      if (!was || gap === Infinity) return void (p.angle = want, this.facing.set(i, { at: want, speed: 0, crouch: { at: p.crouch, speed: 0 }, stride: p.stride, tread: 0 }))
      const off = Math.atan2(Math.sin(want - was.at), Math.cos(want - was.at)), acting = p.busy && !p.walking
      p.angle = drift(was, was.at + off, acting ? 80 : p.walking ? 125 : 210, gap)
      // Whoever's shooting gets up and down with the shot. Everybody else takes a moment over it.
      if (acting) was.crouch = { at: p.crouch, speed: 0 }
      else p.crouch = drift(was.crouch, p.crouch, 130, gap)
      if (Math.abs(off) > 0.01 || Math.abs(was.speed) > 1e-4 || Math.abs(was.crouch.speed) > 1e-4) this.turning = true
      // One unbroken run of steps, and a shuffle of the feet to turn on the spot.
      const spin = Math.abs(was.speed) * 1000
      was.tread += p.walking ? Math.max(0, p.stride - was.stride) : spin * gap * 0.0011
      was.stride = p.walking ? p.stride : 0
      if (t.units[i].body !== 'drone') {
        p.stride = was.tread
        if (p.walking) p.lean += Math.max(-0.3, Math.min(0.3, was.speed * 55)) * p.run
        else if (!p.busy) p.run = 0.3 * smooth(spin / 5)
      }
    })
  }
  // The kit if it's arrived, and the plain boxes until it does.
  // Cover that's been shot to bits by a round that hasn't landed yet. It stands until it does.
  private doomed = new Set<number>()
  private shown(t: Tactical): Tactical {
    if (!this.doomed.size || !t.field) return t
    return { ...t, cover: [...t.cover, ...this.doomed], field: { ...t.field, broken: t.field.broken.filter((p) => !this.doomed.has(p)) } }
  }
  private condemn() {
    this.doomed = new Set(this.track.clips.flatMap(({ cue }) => cue.kind === 'fire' && cue.gone ? cue.behind! : []))
  }
  // True if something's just come down.
  private topple(time: number) {
    if (!this.doomed.size) return false
    const was = this.doomed.size
    for (const { cue, start, length } of this.track.clips) if (cue.kind === 'fire' && cue.gone && time >= start + length * 0.47) this.doomed.delete(cue.behind!)
    return this.doomed.size < was
  }
  private furnish(now: Tactical, light: boolean, atOnce: boolean, sightlines?: Set<number>, filming = !!sightlines) {
    const t = this.shown(now)
    const kitted = kitReady(light)
    if (!kitted) loadKit(light)
    this.set.visible = kitted && !filming
    this.filmed.visible = kitted && filming
    this.lamps.film(filming)
    this.reach.visible = kitted && !filming
    siteUniforms.siteOn.value = siteUniforms.siteFog.value = 0
    buildField(this.floor, t, light, filming, sightlines, this.owner, kitted, this.crowd)
    this.crowd.end()
    if (!kitted) return
    dress(filming ? this.filmed : this.set, t, { filming, light, owner: this.owner, look: dressing(t), sightlines }, atOnce)
    if (!filming) this.reach.set(t.field!, zones(t))
  }
  private lens: Set<number> | undefined
  film(t: Tactical, light: boolean, sightlines?: Set<number>, track = sequence([])) {
    this.lens = sightlines
    this.lamps.set(t, light, this.hulk.solid)
    // A pole's no use in front of somebody's face, or in front of a ship that's leaving.
    if (sightlines || outage(t)) this.lamps.visible = false
    this.hulk.duck(undefined, sightlines)
    this.shots.visible = false
    this.surround.visible = false
    fill.value = 0.1
    outline.value = 0
    this.track = track
    this.condemn()
    if (t.field) this.furnish(t, light, true, sightlines, true)
    else if (t.terrain >= 0) landscape(this.floor, t, light, true)
    else buildDeck(this.floor, t, this.style, light, false, true)
  }
  // Swap the stand-ins for the real people, if they've come.
  ready(t: Tactical, light: boolean) {
    const skinned = muster(t.units, light, t.extraction)
    if (this.scene === t && this.skinned !== skinned) this.mount(this.floor.group.parent as T.Group, t, this.style, light, true)
  }
  // The lights come up again from the beginning, for the camera.
  wake(t: Tactical, again: boolean) {
    const now = performance.now()
    this.hulk.visible = staged(t)
    this.hulk.set(t, this.units.light)
    this.hulk.tell(t, now)
    if (again) this.hulk.relight(now), this.over.clear()
    // Give the lights time to go first.
    t.units.forEach((u, i) => upAgain(t, u) && this.woke.set(i, now + 1300 + (i % 4) * 260))
  }
  // Everybody where they are, breathing.
  stand(t: Tactical, now: number, heat: number) {
    this.arcs.paint(t, now)
    this.hulk.paint(now, true, heat)
    const poses = this.poses(t, this.track, 0)
    // Nobody's looking at them but us.
    t.units.forEach((u, i) => upAgain(t, u) && (poses[i].alive = true))
    this.actors.forEach((place, i) => place(poses[i], now * 0.003, -1))
    this.units.update()
  }
  closeup(t: Tactical, track: ReturnType<typeof sequence>, time: number, actor: number) {
    if (t.field && this.topple(time)) this.furnish(t, this.units.light, true, this.lens, true)
    this.arcs.paint(t, time)
    if (this.hulk.visible) this.hulk.paint(performance.now(), true)
    this.blast.paint(t, track, time)
    const poses = this.poses(t, track, time)
    const muzzles = this.actors.map((place, i) => place(poses[i], time * 0.003, -1))
    this.units.update()
    return new T.Vector3().setFromMatrixPosition(muzzles[actor].matrixWorld)
  }
  mount(parent: T.Group, t: Tactical, style: DeckStyle, light: boolean, animate: boolean, backWall = true, aboard = false) {
    this.style = style
    this.built = performance.now()
    // The dock's got its own.
    this.surround.visible = !!t.field && !ownSet(t)
    this.hulk.visible = staged(t)
    if (this.hulk.visible) {
      if (this.scene !== t) this.hulk.power(0, 0)
      this.hulk.set(t, light)
      this.hulk.tell(t, performance.now())
    }
    this.owner = aboard && style !== 'vanguard' ? style : undefined
    if (t.field && !holed(t) && !atVow(t) && !atBrig(t)) this.surround.set(placeOf(t, style, aboard), countryOf(t), light, styleOf(t, dressing(t), this.owner))
    this.sheet.set(!seamless(t) || !kitReady(light) ? undefined : inYard(t) || atMoon(t) || atVow(t) ? 'dirt' : atRidge(t) ? 'snow' : 'deck', inYard(t) ? 0xc79c70 : atRidge(t) ? 0x9fb0c2 : atWreck(t) ? 0x77736d : atMarket(t) ? 0x9c8f84 : atProw(t) ? 0x7d7772 : atHold(t) ? 0x858a86 : atSlip(t) ? 0x8a7d72 : atCity(t) ? 0x8e8c86 : atHall(t) ? 0x8c7a6c : atMoon(t) ? 0xd4d8e0 : atAsh(t) ? 0x66636a : atVow(t) ? 0xa892a2 : atBrig(t) ? 0x8f9c98 : atHeart(t) ? 0x6a5f80 : 0x9a958c, light, holed(t) || atBrig(t) ? standing(t) : undefined, atHold(t) ? sill() : undefined, atVow(t))
    this.lamps.set(t, light, this.hulk.solid)
    // The full finish is darker than the plain one, so they need a bit more to stand out of it.
    fill.value = light ? 0.34 : 0.56
    outline.value = 0.3
    const fresh = this.scene !== t
    const skinned = muster(t.units, light, t.extraction)
    if (this.scene !== t || this.skinned !== skinned || this.units.light !== light) {
      if (this.scene !== t) {
        this.woke.clear()
        this.lying.clear()
        this.facing.clear()
        this.scars.clear()
        this.brass.clear()
      }
      this.scene = t
      this.skinned = skinned
      this.units.light = light
      this.units.reset()
      this.actors = t.units.map((u, i) => figure(this.units, u, i, !!t.field, t.extraction && deckPlan(t)?.held !== u.id ? () => t.carrier === u.id : undefined, !!deckPlan(t)?.fetch))
      this.track = sequence([])
    }
    if (t.cues.length) {
      const now = performance.now(), { track, wait } = join(this.track, t.cues.splice(0), animate ? now - this.start : Infinity)
      // With nothing left over, the clock starts again.
      if (!(now - this.start < this.track.duration)) this.start = now
      this.track = track
      if (animate) this.condemn()
    }
    if (!animate) this.doomed.clear()
    else this.topple(performance.now() - this.start)
    if (!this.blast.parent) this.floor.group.add(this.set, this.filmed, this.crowd, this.reach, this.surround, this.sheet, this.lamps, this.hulk, this.stains, this.blast, this.arcs, this.shots)
    if (!parent.children.includes(this.floor.group)) parent.add(this.floor.group, this.units.group)
    if (t.field) this.furnish(t, light, fresh)
    else if (t.terrain >= 0) landscape(this.floor, t, light)
    else buildDeck(this.floor, t, style, light, backWall)
    this.paint(performance.now(), animate, true)
  }
  // Where everybody on their feet and moving has got to.
  readonly walkers = new Map<number, { x: number; y: number; z: number }>()
  // How long until something ordered now would start.
  waiting(cues: Tactical['cues']) {
    return join(this.track, cues, performance.now() - this.start).wait
  }
  get remaining() {
    return Math.max(0, this.start + this.track.duration - performance.now())
  }
  paint(now: number, animate: boolean, reset = false, land?: (cue: Extract<Tactical['cues'][number], { kind: 'fire' }>) => void, lens?: T.Vector3) {
    const t = this.scene!
    const time = animate ? now - this.start : this.track.duration
    const moving = animate && time < this.track.duration
    if (t.field && this.topple(animate ? time : Infinity)) this.furnish(t, this.units.light, false)
    if (this.hulk.visible) this.hulk.duck(lens)
    const fading = this.reach.visible && ageSight(animate ? Math.min(100, now - this.last) : 1e4)
    if (!reset && !fading && !this.live && !this.turning && !moving && (!animate || now - this.last < (this.units.light ? 95 : 12) || now - this.last > 300)) {
      // Miss one after a long pause, then carry on breathing.
      if (now - this.last > 300) this.last = now
      return false
    }
    if (!reset && moving && now - this.last < 5) return false
    if (animate && land) {
      for (const {cue, start, length} of this.track.clips) {
        const contact = this.start + start + length * 0.47
        if (cue.kind === 'fire' && this.last < contact && now >= contact) land(cue)
      }
    }
    // Use the same resolved cue as the close-up, at the unchanged tactical tempo.
    this.shots.visible = false
    const clip = moving && this.track.clips.find(c => c.cue.kind === 'fire' && time >= c.start && time < c.start + c.length)
    this.arcs.paint(t, animate ? now : 0)
    this.reach.tick(animate ? now : 0)
    if (this.hulk.visible) this.hulk.paint(now, animate)
    this.blast.paint(t, this.track, time)
    this.live = moving
    const poses = this.poses(t, this.track, time)
    this.turn(t, poses, animate ? Math.min(100, now - this.last) : Infinity)
    this.torches(t, poses)
    this.last = now
    this.walkers.clear()
    poses.forEach((p, i) => p.walking ? this.walkers.set(i, { x: p.x, y: p.y, z: p.z }) : 0)
    this.actors.forEach((place, i) => {
      const barrel = place(poses[i], animate ? now * 0.003 : 0, t.selected)
      if (!clip || clip.cue.kind !== 'fire' || clip.cue.actor !== i) return
      const shooter = t.units[i], target = t.units[clip.cue.target]
      const muzzle = barrel.getWorldPosition(new T.Vector3())
      this.shots.visible = true
      this.shots.paint(clip.cue, (time - clip.start) / clip.length, shooter.hostile, muzzle, rigId(shooter), t.field, flesh(target.body))
    })
    this.units.update(reset)
    return true
  }
}
