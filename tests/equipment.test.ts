import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { aboard } from '../src/aboard.ts'
import { start } from '../src/home.ts'
import { gunOf, gunOrder, gunSpec, step } from '../src/battle.ts'
import { fieldWidth } from '../src/battlefield.ts'
import { quip } from '../src/mess.ts'
import { gunId } from '../src/opposition.ts'
import { mountOf } from '../src/refit.ts'
import { equip, equipment, item, kit, retired, slots, stats, type Slot } from '../src/roster.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { weapons } from '../src/soldierMotion.ts'
import { muzzle } from '../src/deckAudio.ts'
import { fire } from '../src/duel/art.ts'
import { shipCues } from '../src/duel/sound.ts'
import { active, endTurn, factors, living, meleePower, soak, type Tactical } from '../src/tactics.ts'
import { fight, land, newTale } from '../src/tale.ts'
import { rigs } from '../src/watch.ts'
import { docks, fitRig, port, priceOf, rigPrice, stock, wear } from '../src/voyage.ts'
import { begin } from '../src/wing.ts'

const home = (at = 'halfway') => {
  const g = newTale(5, 'Captain')
  Object.assign(g.tale!, { mission: 4, step: 'home', box: 'sold', choice: 'stayed', truth: 'truth', at, fourth: 2 })
  g.tale!.heard.push('brief.5', 'asks.4')
  g.credits = 9000
  return g
}
const deck = (worn: Partial<Record<Slot, number>> = {}) => {
  const g = home()
  for (const id of g.roster.slots) for (const [slot, n] of Object.entries(worn)) equip(g, id, n, slot as Slot, 0)
  const t = land(g, 'tale-hull')
  t.selected = t.units.findIndex((u) => !u.hostile)
  return t
}
// Somebody of theirs, stood in the open two squares off with nothing in the way.
function facing(t: Tactical) {
  const u = active(t), foe = living(t, true)[0], spare = living(t, false)[1]
  t.cover = []
  t.walls = []
  t.field!.walls?.clear?.()
  u.pos = 10 * fieldWidth + 10
  foe.pos = u.pos + 2
  foe.inbound = false
  spare.pos = u.pos + 2 + fieldWidth
  t.field!.sight = new Set(Array.from({ length: 32 * 24 }, (_, i) => i))
  return { u, foe, spare }
}

test('every port has a shop with a gun, armour and something for the ship, and some have more than others', () => {
  const g = home(), t = g.tale!
  for (const id of docks) {
    t.mission = id === 'halfway' ? 4 : 10
    const p = port(t, id)!
    for (const s of slots) assert.ok(p.items.some((n) => equipment[s].includes(n)), id + ' has no ' + s)
    assert.ok(p.rigs.some((i) => mountOf[i] !== undefined) && p.rigs.some((i) => mountOf[i] === undefined), id)
    for (const n of p.items) assert.ok(kit[n], id + ' ' + n)
    for (const i of p.rigs) assert.ok(i && rigs[i], id + ' ' + i)
  }
  const sizes = docks.map((id) => port({ ...t, mission: id === 'halfway' ? 4 : 10 }, id)!.items.length)
  assert.ok(new Set(sizes).size > 3)
  for (let n = 1; n < kit.length; n++) if (!retired.includes(n)) assert.ok(docks.some((id) => id !== 'heart' && port({ ...t, mission: id === 'halfway' ? 4 : 10 }, id)!.items.includes(n)), kit[n].name + ' isn’t sold before the end')
  for (let i = 1; i < rigs.length; i++) assert.ok(docks.some((id) => id !== 'heart' && port({ ...t, mission: 10 }, id)?.rigs.includes(i)), rigs[i][0])
})
test('everything has a slot, a picture and somebody with an opinion', () => {
  for (let n = 1; n < kit.length; n++) {
    if (retired.includes(n)) continue
    assert.equal(slots.filter((s) => equipment[s].includes(n)).length, 1, kit[n].name)
    assert.ok(existsSync(`public/comic/item-${n}.webp`), kit[n].name)
    assert.ok(quip(0, n) && quip(40, n), kit[n].name)
  }
  for (const n of ['item-service', 'rig-3', 'rig-5']) assert.ok(existsSync(`public/comic/${n}.webp`), n)
  assert.equal(weapons[gunId({ hostile: false, id: 0, gun: item.hook } as never)].name, kit[item.hook].name)
})
test('both slots are bought once, kept in the save and swapped for nothing', () => {
  const g = home('heart')
  g.tale!.mission = 10
  const m = g.roster.members[0], paid = [item.marine, item.shell].reduce((sum, n) => sum + priceOf(g.tale!, n), 0)
  for (const [slot, n] of [['gun', item.marine], ['gear', item.shell]] as const) {
    wear(g, 0, n, slot)
    wear(g, 0, 0, slot)
    wear(g, 0, n, slot)
  }
  assert.equal(g.credits, 9000 - paid)
  assert.deepEqual([m.gun, m.gear], [item.marine, item.shell])
  wear(g, 0, item.marine, 'gear')
  assert.equal(m.gear, item.shell, 'a rifle isn’t a suit')
  Object.assign(g.tale!, { mission: 4, at: 'halfway' })
  const saved = decodeCheckpoint(JSON.stringify(g))!
  assert.deepEqual(saved.roster.members[0].owned, m.owned)
  saved.roster.members[0].gun = item.long
  assert.equal(decodeCheckpoint(JSON.stringify(saved)), undefined, 'nobody carries what they haven’t got')
})
test('an old save gets its money back for sights, coils and barrels, once', () => {
  const g = home()
  const old = JSON.parse(JSON.stringify(g))
  for (const m of old.roster.members) delete m.gun
  Object.assign(old.roster.members[0], { owned: [0, 2, 4, 1], weapon: 4, gear: 1 })
  Object.assign(old.roster.members[1], { owned: [0, 5], weapon: 5 })
  const saved = decodeCheckpoint(JSON.stringify(old))!, [a, b] = saved.roster.members
  assert.equal(saved.credits, g.credits + 180 + 260 + 220)
  assert.deepEqual([a.owned, a.weapon, a.gear, b.owned, b.weapon], [[0, 1], 0, 1, [0], 0])
  assert.equal(decodeCheckpoint(JSON.stringify(saved))!.credits, saved.credits)
})
test('an old save has its people in service kit and its guns on the right mounts', () => {
  const g = home()
  const old = JSON.parse(JSON.stringify(g))
  for (const m of old.roster.members) delete m.gun
  delete old.tale.watch.guns
  Object.assign(old.tale.watch, { goods: [0, 3, 7], rig: 7 })
  const saved = decodeCheckpoint(JSON.stringify(old))!, w = saved.tale!.watch!
  assert.deepEqual([w.guns, w.rig, w.goods], [[0, 0, 7, 0], 0, [0, 3, 7]])
  assert.deepEqual([saved.roster.members[0].gun, saved.roster.members[0].gear], [0, 0])
  w.guns = [7, 0, 0, 0]
  assert.equal(decodeCheckpoint(JSON.stringify(saved)), undefined, 'a torpedo doesn’t go on the rail')
})
test('each gun and suit does what it says', () => {
  const g = home(), of = (slot: Slot, n: number) => { equip(g, 0, n, slot, 0); const s = stats(g.roster, 0, false); equip(g, 0, 0, slot); return s }
  const plain = stats(g.roster, 0, false)
  assert.deepEqual([of('gun', item.shotgun).power, of('gun', item.shotgun).range], [plain.power + 2, plain.range - 2])
  assert.deepEqual([of('gun', item.long).range, of('gun', item.long).speed], [plain.range + 2, plain.speed - 1])
  assert.equal(of('gun', item.marine).accuracy, plain.accuracy + 5)
  for (const [id] of g.roster.members.entries()) {
    Object.assign(g.roster.members[id], { gun: item.rotary, gear: 6, injury: 1 })
    assert.ok(stats(g.roster, id, false).speed >= 1 && stats(g.roster, id, false).range >= 3)
  }
  const base = deck(), u = active(base)
  assert.equal(meleePower(active(deck({ gun: item.hook }))), meleePower(u) + 3)
  assert.ok(active(deck({ gear: item.shield })).guard)
  const shell = active(deck({ gear: item.shell }))
  assert.deepEqual([soak(shell, 4), soak({ ...shell, soaked: 2 }, 4)], [3, 4])
  const cloaked = deck({ gear: item.cloak }), foe = living(cloaked, true)[0]
  assert.equal(factors(cloaked, foe, active(cloaked)).find(([k]) => k === 'Cloaked')?.[1], -10)
  const riveted = deck({ gun: item.rivet })
  const { u: gunner, foe: hidden } = facing(riveted)
  riveted.cover = [hidden.pos - 1]
  assert.equal(factors(riveted, gunner, hidden).find(([k]) => k === 'In cover')?.[1], 0)
  assert.equal(factors(riveted, { ...gunner, gun: 0 }, hidden).find(([k]) => k === 'In cover')?.[1], -35)
})
test('a riot shield’s up again every round', () => {
  const t = deck({ gear: item.shield }), u = active(t)
  u.guard = false
  endTurn(t, () => 0.99)
  assert.ok(!u.hp || u.guard)
})
function battle(...fitted: number[]) {
  const g = home('heart')
  g.tale!.mission = 10
  for (const i of fitted) fitRig(g, i)
  Object.assign(g.tale!, { mission: 4 })
  const b = fight(g, 'tale-ambush')
  begin(b)
  return b
}
test('one gun on each mount, and one thing in the power slot', () => {
  const g = home('heart'), w = g.tale!.watch!
  g.tale!.mission = 10
  const bill = [1, 8, 9, 10, 3].reduce((sum, i) => sum + rigPrice(g.tale!, i), 0)
  for (const i of [1, 8, 9, 10, 3, 1]) fitRig(g, i)
  assert.deepEqual([w.guns, w.rig, g.credits], [[1, 8, 9, 10], 3, 9000 - bill])
  g.tale!.at = 'verdigris'
  fitRig(g, 7)
  assert.equal(w.guns[2], 9, 'nobody sells anything on Verdigris')
})
test('each ship gun does what its card says', () => {
  const stock = battle()
  assert.equal(battle(9).ammo, stock.ammo + 2)
  assert.equal(battle(9).kit.torpedo, stock.kit.torpedo - 1)
  const shot = (b: ReturnType<typeof battle>, slot: number, bare = false) => {
    const e = b.enemies[0], room = e.rooms.find((r) => r.name === 'Guns')!
    if (bare) e.shield = 0
    const before = { hp: e.hp, shield: e.shield }
    e.regen = 0
    if (slot === 2) b.cooldown = 0
    else b.battery!.d.charges[slot] = 1
    b.battery!.d.target = 'Weapons'
    gunOrder(b, slot, false)
    step(b, 0.8, () => 0.8)
    return { hull: before.hp - e.hp, shield: before.shield - e.shield, room, e }
  }
  assert.equal(shot(battle(8), 1, true).hull, 4)
  const leech = battle(10)
  leech.shield = 0
  shot(leech, 3)
  assert.ok(leech.shield >= 1)
  assert.equal(gunOf(leech, 3), 10)
  assert.equal(gunSpec(leech, 3).name, rigs[10][0])
})
test('a crew member has two slots and the ship has four, with one open', () => {
  const tools = { btn: (id: string, label: string) => `<button data-act="${id}">${label}</button>`, art: (n: string) => n }
  const g = home(), crew = aboard(g, { ...start(), who: 0, fold: 'kit', slot: 'gear' }, tools)
  assert.equal(crew.match(/data-act="t-slot:/g)?.length, 2)
  assert.ok(crew.includes('gear:3') && !crew.includes('gun:' + item.shotgun))
  const ship = aboard(g, { ...start(), tab: 'ship', part: 'guns', mount: 1 }, tools)
  assert.equal(ship.match(/data-act="t-mount:/g)?.length, 4)
  assert.ok(ship.includes('rig:8') && !ship.includes('rig:9'))
  assert.ok(stock(g.tale!).length)
})
test('no two bought guns go off alike, and each quick sound is worked out in time', () => {
  const shot = { kind: 'fire', actor: 0, target: 1, from: 5, to: 8, hit: true, down: false } as const
  const heard = equipment.gun.map((gun) => muzzle({ id: 0, gun, body: 'human', hostile: false } as never, shot, true, 0).map((l) => l.name + l.rate).join())
  assert.equal(new Set(heard).size, equipment.gun.length)
  const fires = (gun: number) => weapons[gunId({ hostile: false, id: 0, gun } as never)].fires
  assert.deepEqual([item.shotgun, item.long, item.rotary, item.rivet, item.marine, item.hook].map(fires), ['shot', 'round', 'stream', 'rivet', 'burst', 'hook'])
  // Air and springs don't throw brass on the floor.
  for (const gun of [item.rivet, item.hook]) assert.ok(!muzzle({ id: 0, gun, body: 'human', hostile: false } as never, shot, true, 0).some((l) => l.name === 'casing'))
})
test('each ship gun sounds and looks like itself, going out and arriving', () => {
  const said = new Set<string>(), guns = [[0, 0], ...Object.entries(mountOf).map(([gun, slot]) => [+gun, slot])]
  for (const [gun, slot] of guns) {
    const shot = { enemy: false, slot, target: 'Weapons', left: 0, miss: false, ...(gun && { gun, heavy: gun === 6 || gun === 7 }) } as never
    said.add(shipCues({ type: 'shot', shot, text: '' }).map((c) => c.name + c.rate + c.delay).join())
    if (gun) assert.ok(fire[gun], rigs[gun][0])
  }
  assert.equal(said.size, guns.length)
  const b = battle(8)
  b.battery!.d.charges[1] = 1
  gunOrder(b, 1, false)
  assert.equal(b.battery!.d.shots[0].gun, 8)
})
