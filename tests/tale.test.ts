import assert from 'node:assert/strict'
import test from 'node:test'
import { aboard, start } from '../src/aboard.ts'
import type { Battle } from '../src/battle.ts'
import type { Campaign } from '../src/campaign.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { adrift, glide, moves, result, sway } from '../src/tactics.ts'
import { assign, boarders, broke, canGo, comeHome, decide, fight, jobs, land, newTale, party, taleKey } from '../src/tale.ts'
import { dice, duel, sortie, walk } from './coyotes.ts'

const won = (b: Battle) => ({ battle: { ...b, enemies: b.enemies.map((e) => ({ ...e, hp: 0 })) } })
// Win the ambush and the wreck, without having to fly them.
function home(box: 'sold' | 'opened') {
  const g = newTale(5)
  g.tale!.plan = 'plain'
  comeHome(g, 'tale-ambush', true, won(fight(g, 'tale-ambush')))
  comeHome(g, 'tale-hull', true, { tactical: land(g, 'tale-hull') })
  decide(g, box)
  delete g.tale!.news
  return g
}
const reload = (g: Campaign) => decodeCheckpoint(JSON.stringify(g))
const tools = { btn: (id: string, label: string, _c = '', off = false) => `<button data-act="${id}"${off ? ' disabled' : ''}>${label}</button>`, art: (n: string) => n, gear: '' }

test('Mission 1 runs from the table to the mess, one checkpoint at a time', () => {
  const g = newTale(5)
  assert.equal(canGo(g, 'tale-ambush'), false, 'nobody goes in without a plan')
  g.tale!.plan = 'drum'
  assert.ok(canGo(g, 'tale-ambush'))
  assert.equal(canGo(g, 'tale-hull'), false)
  comeHome(g, 'tale-ambush', true, won(fight(g, 'tale-ambush')))
  assert.equal(g.tale!.step, 'breach')
  assert.equal(g.tale!.news, undefined, 'the story goes straight on')
  comeHome(g, 'tale-hull', false, { tactical: land(g, 'tale-hull') })
  assert.equal(g.tale!.step, 'breach', 'losing the wreck doesn’t cost you the ambush')
  assert.ok(g.hull >= 70)
  assert.ok(g.roster.members.every((m) => !m.returns), 'and everybody can go again')
  delete g.tale!.news
  comeHome(g, 'tale-hull', true, { tactical: land(g, 'tale-hull') })
  assert.equal(g.tale!.step, 'offer')
  assert.deepEqual(jobs(g), [])
  decide(g, 'opened')
  assert.equal(g.tale!.step, 'home')
  decide(g, 'sold')
  assert.equal(g.tale!.box, 'opened', 'you can’t sell it twice')
})

test('selling the box pays, and opening it makes an enemy', () => {
  const sold = home('sold'), opened = home('opened')
  assert.ok(sold.credits > opened.credits)
  assert.equal(sold.level.armor, 1)
  assert.equal(opened.level.armor, 0)
  assert.deepEqual(jobs(sold).map((j) => j.id), ['tale-scrap', 'tale-toll', 'tale-ward'])
  assert.deepEqual(jobs(opened).map((j) => j.id), ['tale-scrap', 'tale-notice', 'tale-ward'])
})

test('a side job is done once, and there’s always something for the broke', () => {
  const g = home('sold'), before = g.credits
  comeHome(g, 'tale-toll', true, won(fight(g, 'tale-toll')))
  assert.equal(g.credits, before + 400, '500, less a fifth in wages')
  delete g.tale!.news
  assert.ok(!jobs(g).some((j) => j.id === 'tale-toll'))
  assert.equal(canGo(g, 'tale-toll'), false)
  g.credits = broke - 1
  assert.ok(jobs(g).some((j) => j.id === 'tale-haul'))
  comeHome(g, 'tale-haul', true, { tactical: land(g, 'tale-haul') })
  delete g.tale!.news
  g.credits = 0
  assert.ok(canGo(g, 'tale-haul'), 'the salvage run can be done again')
})

test('Grist’s own job earns something money can’t buy', () => {
  const g = home('sold')
  assign(g, 10, 3)
  assert.ok(!party(g).includes(3))
  assert.ok(party(g, 'tale-ward').includes(3), 'Grist comes, whoever else was picked')
  const before = land(g, 'tale-scrap').meds
  comeHome(g, 'tale-ward', true, { tactical: land(g, 'tale-ward') })
  assert.deepEqual(g.tale!.keepsakes, [3])
  assign(g, 3, 10)
  assert.equal(land(g, 'tale-scrap').meds, before + 1)
})

test('the Captain always goes, and the hurt sit one out', () => {
  const g = home('sold')
  assign(g, 6, 0)
  assert.equal(party(g)[0], 0)
  const t = land(g, 'tale-scrap'), hask = t.units.find((u) => u.id === 1 && !u.hostile)!
  hask.hp = 0
  comeHome(g, 'tale-scrap', true, { tactical: t })
  assert.deepEqual(g.tale!.news!.hurt, [1])
  assert.ok(!party(g).includes(1))
  assert.equal(party(g).length, 4)
  comeHome(g, 'tale-toll', true, won(fight(g, 'tale-toll')))
  assert.ok(party(g).includes(1))
})

test('the save survives, and a broken one is refused', () => {
  const g = home('opened')
  assert.deepEqual(reload(g)?.tale, g.tale)
  assert.equal(taleKey, 'kestrel9-v1')
  for (const bad of [{ step: 'nowhere' }, { plan: 'constructor' }, { box: '' }, { keepsakes: [99] }, { done: [1] }, { runs: -1 }])
    assert.equal(reload({ ...g, tale: { ...g.tale!, ...bad } } as Campaign), undefined, JSON.stringify(bad))
})

test('each plan changes the ambush', () => {
  const with_ = (plan: string) => {
    const g = newTale(5)
    g.tale!.plan = plan
    return fight(g, 'tale-ambush')
  }
  const plain = with_('plain'), cold = with_('cold'), drum = with_('drum')
  assert.equal(cold.enemies[0].timer, plain.enemies[0].timer + 5)
  assert.equal(cold.shield, plain.shield - 1)
  assert.ok(drum.enemies[0].hp < plain.enemies[0].hp)
  assert.equal(drum.enemies[1].hp, plain.enemies[1].hp)
  assert.equal(drum.hp, plain.hp - 2)
})

test('in the flagship the gravity goes every second round, for everybody', () => {
  const t = land(newTale(5), 'tale-hull')
  assert.equal(adrift(t), false)
  const near = moves(t, t.units.find((u) => !u.hostile)!).length
  t.round = 2
  assert.ok(adrift(t))
  assert.ok(moves(t, t.units.find((u) => !u.hostile)!).length > near)
  assert.equal(glide, 2)
  assert.equal(sway, 15)
  assert.equal(adrift({ ...t, drift: false }), false)
})

test('every deck in Mission 1 can be walked, and a plain squad can win it', () => {
  for (const id of ['tale-hull', 'tale-scrap', 'tale-ward', 'tale-haul']) {
    const g = home('sold'), t = land(g, id)
    const from = t.units.find((u) => !u.hostile)!.pos, far = walk(t, from)
    for (const goal of [t.objective, t.recorder].filter((p) => p >= 0).concat(...t.units.filter((u) => u.hostile).map((u) => u.pos)))
      assert.ok(far.has(goal), id + ': can’t reach ' + goal)
    let wins = 0
    for (let seed = 1; seed <= 4; seed++) {
      const run = land(home('sold'), id)
      sortie(run, dice(seed))
      if (result(run) === 'won') wins++
    }
    assert.ok(wins >= 3, id + ': ' + wins + ' of 4')
  }
})

test('every fight in Mission 1 can be won by somebody ordinary', () => {
  for (const id of ['tale-ambush', 'tale-toll', 'tale-notice']) {
    let wins = 0
    for (let seed = 1; seed <= 6; seed++) {
      const g = home(id === 'tale-notice' ? 'opened' : 'sold')
      g.tale!.plan = 'plain'
      const b = fight(g, id)
      duel(b, dice(seed))
      if (b.enemies.every((e) => e.hp <= 0)) wins++
    }
    assert.ok(wins >= 4, id + ': ' + wins + ' of 6')
  }
})

test('every page aboard has something to press, and no holes in it', () => {
  const check = (g: Campaign, at = start(), who = 0) => {
    const html = aboard(g, at, who, tools)
    assert.match(html, /data-act="[^"]+"(?! disabled)/)
    assert.doesNotMatch(html, /undefined|NaN|\[object/)
    return html
  }
  const g = newTale(5)
  check(g)
  for (const plan of ['cold', 'drum', 'plain']) check(Object.assign(g, { tale: { ...g.tale!, plan } }))
  g.tale!.step = 'breach'
  check(g)
  g.tale!.step = 'offer'
  check(g)
  for (const box of ['sold', 'opened'] as const) {
    const h = home(box)
    check(h)
    check(h, { ...start(), said: 1 })
    h.tale!.heard = ['supper']
    check(h)
    for (const talk of [1, 2, 3]) for (const said of [-1, 0, 1]) check(h, { ...start(), talk, said })
    for (const tab of ['jobs', 'workshop'] as const) check(h, { ...start(), tab })
    for (const who of boarders) for (const item of ['', 'gun', 'keep', '0', '1', '4']) check(h, { ...start(), tab: 'lockers', item }, who)
    for (const j of jobs(h)) for (const win of [true, false]) {
      h.tale!.news = { job: j.id, won: win, pay: 1, wages: 1, prisoners: 1, hull: 1, hurt: [0, 1] }
      check(h)
    }
  }
})
