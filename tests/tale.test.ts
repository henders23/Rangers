import assert from 'node:assert/strict'
import { jobPlace } from '../src/voyage.ts'
import test from 'node:test'
import { aboard } from '../src/aboard.ts'
import { start, type Muster } from '../src/home.ts'
import type { Battle } from '../src/battle.ts'
import { maxHull, type Campaign } from '../src/campaign.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { act, adrift, canHeal, chance, crossfired, endTurn, glide, moves, result, shotDamage, sway, updateSight } from '../src/tactics.ts'
import { fieldWidth, passable } from '../src/battlefield.ts'
import { chapters, comics, decisions, pulsar } from '../src/missions.ts'
import { stand } from '../src/missions1012.ts'
import { dangers } from '../src/outline.ts'
import { outcome } from '../src/battle.ts'
import { beats } from '../src/radio.ts'
import { decks, berthOffer, resolveBerth, assign, available, boarders, broke, canGo, canSail, comeHome, decide, edges, fight, jobs, land, listened, mood, newTale, party, pickTeam, read, sail, signOn, swap, taleKey, unread } from '../src/tale.ts'
import { profiles } from '../src/roster.ts'
import { talkers, topic } from '../src/mess.ts'
import { drawn, jobAt, worlds } from '../src/starmap.ts'
import { dice, duel, sortie, walk } from './coyotes.ts'

const won = (b: Battle) => ({ battle: { ...b, enemies: b.enemies.map((e) => ({ ...e, hp: 0 })) } })
// Win the ambush and the wreck, without having to fly them.
function home(box: 'sold' | 'opened') {
  const g = newTale(5)
  g.tale!.plan = 'plain'
  comeHome(g, 'tale-ambush', true, won(fight(g, 'tale-ambush')))
  comeHome(g, 'tale-hull', true, { tactical: land(g, 'tale-hull') })
  decide(g, box)
  delete g.tale!.report, delete g.tale!.news
  return g
}
// The gap after Mission 2 or 3, without having to fly there.
type Past = { choice?: 'stayed' | 'left'; truth?: 'truth' | 'buried'; ledger?: 'leaked' | 'sold'; pact?: 'shared' | 'lent'; wray?: 'cleared' | 'forced'; late?: 'synths' | 'humans' | 'krell'; pods?: 'covered' | 'pushed'; heart?: 'ship' | 'line' }
function later(mission: number, choice: 'stayed' | 'left' = 'stayed', { truth = 'truth', ledger = 'leaked', pact = 'shared', wray = 'cleared', late = 'humans', pods = 'covered', heart = 'ship' }: Past = {}) {
  const g = home('sold')
  Object.assign(g.tale!, { mission, choice, truth: mission > 3 ? truth : '', ledger: mission > 4 ? ledger : '', pact: mission > 6 ? pact : '', wray: mission > 7 ? wray : '', late: mission > 8 ? late : '', pods: mission > 10 ? pods : '', heart: mission > 11 ? heart : '', heard: Object.keys(comics) })
  // By Act 2 there's been money to spend, and most of it's been spent.
  if (mission > 3) {
    Object.assign(g.level, { armor: 2, guns: mission > 4 ? 2 : 1, shield: 1 })
    g.hull = maxHull(g)
    for (const m of g.roster.members.filter((m) => m.hired)) Object.assign(m, { xp: 110, rank: 2, owned: [0, 1], gear: 1 })
  }
  signOn(g)
  // The call about the next one's been taken, and everybody's asked for what they want.
  g.tale!.heard.push('brief.' + (mission + 1), 'asks.' + mission)
  return g
}
const reload = (g: Campaign) => decodeCheckpoint(JSON.stringify(g))
const tools = { btn: (id: string, label: string, _c = '', off = false) => `<button data-act="${id}"${off ? ' disabled' : ''}>${label}</button>`, art: (n: string) => n }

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
  delete g.tale!.report, delete g.tale!.news
  comeHome(g, 'tale-hull', true, { tactical: land(g, 'tale-hull') })
  assert.equal(g.tale!.step, 'offer')
  assert.deepEqual(jobs(g), [])
  decide(g, 'opened')
  assert.equal(g.tale!.step, 'home')
  decide(g, 'sold')
  assert.equal(g.tale!.box, 'opened', 'you can’t sell it twice')
})

test('the music tightens for a decision and eases once the job’s done', () => {
  const t = structuredClone(newTale().tale!)
  assert.equal(mood(t), 'reckoning')
  assert.equal(mood({ ...t, step: 'offer' }), 'reckoning')
  assert.equal(mood({ ...t, step: 'home' }), 'bridge')
  assert.equal(mood({ ...t, step: 'home', mission: Object.keys(chapters).length }), 'ending')
})

test('selling the box pays, and opening it makes an enemy', () => {
  const sold = home('sold'), opened = home('opened')
  assert.ok(sold.credits > opened.credits)
  assert.equal(sold.level.armor, 1)
  assert.equal(opened.level.armor, 0)
  assert.deepEqual(jobs(sold).map((j) => j.id), ['tale-toll'])
  assert.deepEqual(jobs(opened).map((j) => j.id), ['tale-notice'])
})

test('a side job is done once, and there’s always something for the broke', () => {
  const g = home('sold'), before = g.credits
  comeHome(g, 'tale-toll', true, won(fight(g, 'tale-toll')))
  assert.equal(g.credits, before + 600, '750, less a fifth in wages')
  delete g.tale!.report, delete g.tale!.news
  assert.ok(!jobs(g).some((j) => j.id === 'tale-toll'))
  assert.equal(canGo(g, 'tale-toll'), false)
  g.credits = broke - 1
  assert.ok(jobs(g).some((j) => j.id === 'tale-haul'))
  comeHome(g, 'tale-haul', true, { tactical: land(g, 'tale-haul') })
  delete g.tale!.report, delete g.tale!.news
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
    const html = aboard(g, at, tools)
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
    for (const talk of ['supper', '1', '2', '3']) for (const said of [-1, 0, 1]) check(h, { ...start(), talk, said })
    check(h, { ...start(), tab: 'workshop' })
    for (const item of ['', ...Object.keys(worlds)]) check(h, { ...start(), tab: 'planet', item })
    for (const who of boarders(h.tale!)) for (const item of ['', 'gun', 'keep', '0', '1', '4']) check(h, { ...start(), tab: 'lockers', item }, who)
    for (const j of jobs(h)) for (const win of [true, false]) {
      h.tale!.news = { job: j.id, won: win, pay: 1, wages: 1, prisoners: 1, hull: 1, hurt: [0, 1] }
      check(h)
    }
  }
})

test('Missions 2 and 3 run from one mess to the next, and keep every checkpoint', () => {
  const g = home('opened'), t = g.tale!
  const step = (at: string) => {
    assert.equal(t.step, at)
    assert.deepEqual(reload(g)?.tale, JSON.parse(JSON.stringify(t)), 'the save holds at ' + t.mission + ' ' + at)
  }
  assert.ok(canSail(t))
  assert.ok(canGo(g, 'tale-notice'))
  sail(g)
  assert.equal(canGo(g, 'tale-notice'), false, 'what you didn’t take is gone')
  step('table')
  assert.equal(unread(t), 'redline')
  read(t, 'redline')
  assert.equal(unread(t), undefined, 'a comic is read once')
  assert.equal(canGo(g, 'tale-field'), false)
  t.plan = 'plain'
  assert.equal(canGo(g, 'tale-field'), false, 'nor with last time’s plan')
  t.plan = 'move'
  assert.ok(canGo(g, 'tale-field'))
  comeHome(g, 'tale-field', true, won(fight(g, 'tale-field')))
  step('breach')
  comeHome(g, 'tale-prow', false, { tactical: land(g, 'tale-prow') })
  step('breach')
  delete t.report, delete t.news
  comeHome(g, 'tale-prow', true, { tactical: land(g, 'tale-prow') })
  step('offer')
  assert.equal(unread(t), 'vance')
  decide(g, 'sold')
  step('offer')
  decide(g, 'stayed')
  step('home')
  assert.equal(t.box, 'opened', 'the first choice still stands')
  delete t.report, delete t.news
  sail(g)
  step('table')
  assert.equal(unread(t), 'forty')
  t.plan = 'look'
  comeHome(g, 'tale-post', true, { tactical: land(g, 'tale-post') })
  step('breach')
  assert.equal(unread(t), 'tape')
  const before = g.credits
  comeHome(g, 'tale-chase', true, { battle: fight(g, 'tale-chase') })
  step('home')
  assert.equal(t.news!.pay, 700)
  assert.equal(g.credits, before + 560)
  delete t.report, delete t.news
  assert.equal(canSail(t), true, 'Halfway next')
})

test('a long campaign still loads', () => {
  const g = home('sold')
  for (let day = 1; day <= 200; day++) assert.ok(reload({ ...g, day }), 'day ' + day)
})

test('a save from before Mission 2 picks up where it was', () => {
  const g = home('sold'), { mission, choice, truth, ledger, pact, wray, late, pods, heart, lost, ...old } = g.tale!
  assert.equal(mission, 1)
  assert.equal(choice + truth + ledger + pact + wray + late + pods + heart, '')
  assert.deepEqual(reload({ ...g, tale: old } as Campaign)?.tale, g.tale)
  for (const bad of [{ mission: 13 }, { mission: 2 }, { mission: 2, choice: 'neither' }, { choice: 'left' }])
    assert.equal(reload({ ...g, tale: { ...g.tale!, ...bad } } as Campaign), undefined, JSON.stringify(bad))
})

test('going back for them costs hull, and leaving them costs a job with Sarro', () => {
  const at = () => Object.assign(later(2), {}), stay = at(), go = at()
  for (const [g, choice] of [[stay, 'stayed'], [go, 'left']] as const) {
    Object.assign(g.tale!, { step: 'offer', choice: '' })
    decide(g, choice)
    delete g.tale!.report, delete g.tale!.news
  }
  assert.equal(go.hull - stay.hull, 50)
  assert.ok(go.credits > stay.credits)
  assert.deepEqual(jobs(stay).map((j) => j.id), ['tale-safe', 'tale-vow', 'tale-ring'])
  assert.deepEqual(jobs(go).map((j) => j.id), ['tale-claim', 'tale-vow', 'tale-ring'])
  assert.deepEqual(jobs(later(3)).map((j) => j.id), ['tale-hush', 'tale-water'])
})

test('each plan changes the field and the post', () => {
  const ship = (plan: string) => { const g = later(2); g.tale!.plan = plan; return fight(g, 'tale-field') }
  const move = ship('move'), greet = ship('greet'), mines = ship('mines')
  assert.equal(greet.enemies[0].timer, move.enemies[0].timer + 5)
  assert.ok(greet.cooldown > move.cooldown)
  assert.ok(mines.enemies.every((e) => !e.shield))
  assert.equal(mines.hp, move.hp - 3)
  const squad = (plan: string) => { const g = later(3); g.tale!.plan = plan; return land(g, 'tale-post') }
  const look = squad('look'), bag = squad('bag'), knock = squad('knock')
  assert.equal(bag.meds, look.meds + 2)
  assert.equal(bag.units[0].speed, look.units[0].speed - 1)
  const foe = (t: typeof look) => t.units.find((u) => u.hostile)!
  assert.equal(foe(knock).hp, foe(look).hp - 3)
  assert.equal(knock.wave, look.wave - 1)
})

test('nothing hurts the black ship, and lasting long enough wins', () => {
  const b = fight(later(3), 'tale-chase'), { hp } = b.enemies[0]
  duel(b, dice(3))
  assert.equal(b.enemies[0].hp, hp)
  const c = fight(later(3), 'tale-chase')
  c.elapsed = pulsar - 0.1
  assert.equal(outcome(c), '')
  c.elapsed = pulsar
  assert.equal(outcome(c), 'won')
  c.hp = 0
  assert.equal(outcome(c), 'lost')
})

test('Hask’s and Teller’s own jobs earn something money can’t buy', () => {
  for (const [mission, id, who] of [[2, 'tale-vow', 1], [3, 'tale-kit', 2]] as const) {
    const g = later(mission), before = land(g, 'tale-scrap').units.find((u) => u.id === who && !u.hostile)!
    assert.ok(party(g, id).includes(who))
    comeHome(g, id, true, { tactical: land(g, id) })
    assert.deepEqual(g.tale!.keepsakes, [who])
    const after = land(g, 'tale-scrap').units.find((u) => u.id === who && !u.hostile)!
    assert.ok(after.range > before.range || after.speed > before.speed)
  }
})

// Whether it can be won at all, by a squad that doesn't stop for its wounded. What going back costs is the player's to weigh.
const alive = (t: Tactical) => { for (const u of t.units) u.mortal = false; return t }
test('every fight in Missions 2 to 12 can be won by somebody ordinary', () => {
  for (const [mission, ids] of [[2, ['tale-prow', 'tale-letters', 'tale-vow']], [3, ['tale-post', 'tale-hush', 'tale-kit']],
    [4, ['tale-docks', 'tale-brig', 'tale-forty']], [5, ['tale-carrier', 'tale-stock', 'tale-first']], [6, ['tale-ash', 'tale-call']],
    [7, ['tale-forge', 'tale-shift', 'tale-form']], [8, ['tale-city', 'tale-lift', 'tale-mum']], [9, ['tale-hall', 'tale-fuel', 'tale-seal']], [10, ['tale-relay', 'tale-nose', 'tale-beer']], [12, ['tale-heart', 'tale-stand']]] as const) for (const id of ids) {
    let wins = 0
    for (let seed = 1; seed <= 4; seed++) wins += Number(sortie(alive(land(later(mission), id)), dice(seed)) === 'won')
    assert.ok(wins >= 3, id + ': ' + wins + ' of 4')
  }
  for (const [mission, ids] of [[2, ['tale-field', 'tale-safe', 'tale-claim']], [3, ['tale-water', 'tale-chase']],
    [4, ['tale-blockade', 'tale-fine']], [5, ['tale-convoy', 'tale-repo']], [6, ['tale-lure', 'tale-black', 'tale-bread']],
    [7, ['tale-siege', 'tale-pilgrims']], [8, ['tale-grid', 'tale-lamps']], [9, ['tale-escort', 'tale-strays']], [10, ['tale-rear', 'tale-cattle']], [11, ['tale-shell', 'tale-ram']]] as const) for (const id of ids) {
    let wins = 0
    for (let seed = 1; seed <= 12; seed++) wins += Number(duel(fight(later(mission), id), dice(seed)) === 'won')
    assert.ok(wins >= 6, id + ': ' + wins + ' of 12')
  }
})

test('Missions 4 to 6 run from Halfway to Anchor-Point, and three people sign on', () => {
  const g = later(3), t = g.tale!
  t.heard = []
  const crew = () => boarders(t).filter((i) => i > 11)
  const step = (at: string) => {
    assert.equal(t.step, at)
    assert.deepEqual(reload(g)?.tale, JSON.parse(JSON.stringify(t)), 'the save holds at ' + t.mission + ' ' + at)
  }
  const fly = (id: string) => { assert.ok(canGo(g, id), id); comeHome(g, id, true, won(fight(g, id))) }
  const walkIn = (id: string) => { assert.ok(canGo(g, id), id); comeHome(g, id, true, { tactical: land(g, id) }) }
  const comic = (id: string) => { assert.equal(unread(t), id); read(t, id) }
  sail(g)
  step('table')
  comic('halfway')
  t.plan = 'vents'
  assert.deepEqual(crew(), [])
  walkIn('tale-docks')
  step('breach')
  assert.deepEqual(crew(), [12])
  assert.ok(g.roster.members[12].hired)
  assign(g, 12, 1)
  assert.ok(party(g).includes(12))
  fly('tale-blockade')
  step('offer')
  comic('signed')
  decide(g, 'leaked')
  step('offer')
  decide(g, 'truth')
  step('home')
  delete t.report, delete t.news
  sail(g)
  comic('convoy')
  t.plan = 'codes'
  fly('tale-convoy')
  walkIn('tale-carrier')
  step('offer')
  comic('ledger')
  assert.deepEqual(crew(), [12, 13])
  const { guns } = g.level, before = g.credits
  decide(g, 'sold')
  step('home')
  assert.equal(g.level.guns, guns + 1)
  assert.ok(g.credits > before)
  delete t.report, delete t.news
  sail(g)
  comic('anchor')
  t.plan = 'rock'
  fly('tale-lure')
  step('breach')
  comic('arrival')
  fly('tale-black')
  step('home')
  assert.equal(unread(t), undefined, 'the good news first')
  delete t.report, delete t.news
  comic('cost')
  assert.deepEqual(crew(), [12, 13, 14])
  assert.equal(canSail(t), true, 'the Star-Forge next')
  assert.deepEqual(jobs(g).filter((j) => j.id !== 'tale-haul').map((j) => j.id), ['tale-ash', 'tale-bread', 'tale-call'])
})

test('a save from the end of Act 1 carries on into Act 2', () => {
  const g = later(3), old = JSON.parse(JSON.stringify(g))
  delete old.tale.truth
  delete old.tale.ledger
  old.roster.members.length = 12
  const back = decodeCheckpoint(JSON.stringify(old))!
  assert.equal(back.roster.members.length, profiles.length)
  assert.ok(canSail(back.tale!))
  for (const bad of [{ truth: 'truth' }, { mission: 4 }, { mission: 5, truth: 'maybe' }, { fourth: 14 }])
    assert.equal(reload({ ...g, tale: { ...g.tale!, ...bad } } as Campaign), undefined, JSON.stringify(bad))
})

test('what you chose in Act 2 turns up later', () => {
  const aim = (truth: 'truth' | 'buried') => land(later(5, 'stayed', { truth }), 'tale-carrier').units[0].accuracy
  assert.equal(aim('truth'), aim('buried') + 5)
  const hull = (ledger: 'leaked' | 'sold') => fight(later(6, 'stayed', { ledger }), 'tale-black').enemies[0].hp
  assert.ok(hull('leaked') < hull('sold'))
  const wing = (choice: 'stayed' | 'left') => fight(later(6, choice), 'tale-black').wing.map((a) => a.name)
  assert.deepEqual(wing('stayed'), ['Clean Slate', 'Grave Debt', 'Salt Debt'])
  assert.deepEqual(wing('left'), ['Clean Slate', 'Grave Debt'])
})

test('each plan in Act 2 does what it says', () => {
  const ship = (mission: number, id: string, plan: string) => { const g = later(mission); g.tale!.plan = plan; return fight(g, id) }
  const [stop, limp, codes] = ['stop', 'limp', 'codes'].map((p) => ship(5, 'tale-convoy', p))
  assert.ok(limp.enemies[0].hp < stop.enemies[0].hp && limp.enemies[1].hp === stop.enemies[1].hp)
  assert.equal(limp.shield, stop.shield - 1)
  assert.ok(codes.enemies.every((e) => !e.shield) && codes.cooldown > stop.cooldown)
  const [bell, rock, pins] = ['bell', 'rock', 'pins'].map((p) => ship(6, 'tale-lure', p))
  assert.ok(rock.enemies.every((e, i) => e.hp < bell.enemies[i].hp) && rock.cooldown > bell.cooldown)
  assert.ok(pins.enemies.every((e) => !e.shield) && pins.hp === bell.hp - 3)
  const squad = (plan: string) => { const g = later(4); g.tale!.plan = plan; return land(g, 'tale-docks') }
  const [out, vents, lights] = ['walk', 'vents', 'lights'].map(squad)
  assert.ok(vents.linger === out.linger + 1 && vents.meds === out.meds - 1)
  const aim = (t: typeof out, hostile: boolean) => t.units.find((u) => u.hostile === hostile)!.accuracy
  assert.equal(aim(lights, true), aim(out, true) - 10)
  assert.equal(aim(lights, false), aim(out, false) - 5)
})

test('every page of Missions 2 to 12 has something to press, and short things to say', () => {
  const check = (g: Campaign, at = start(), who = 0) => {
    const html = aboard(g, at, tools)
    assert.match(html, /data-act="[^"]+"(?! disabled)/)
    assert.doesNotMatch(html, /undefined|NaN|\[object/)
    for (const [, said] of html.matchAll(/class="o-says">“?([^<”]*)[<”]/g)) assert.ok(said.length <= 85, said)
  }
  for (const mission of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) for (const choice of ['stayed', 'left'] as const) {
    const swayed = choice === 'stayed' ? {} : { truth: 'buried', ledger: 'sold', pact: 'lent', wray: 'forced', late: 'krell', pods: 'pushed', heart: 'line' } as const
    const g = later(mission, choice, swayed), t = g.tale!, c = chapters[mission]
    for (const id of [c.first, c.second]) assert.ok(beats[id]?.length, id)
    check(g)
    for (const said of [0, 1]) check(g, { ...start(), said })
    t.heard.push(mission + '.supper-0')
    check(g)
    for (const talk of ['supper', ...talkers.map(String)]) for (const said of [-1, 0, 1]) check(g, { ...start(), talk, said })
    for (const open of ['chat', 'jobs', 'log'] as const) for (const sub of ['story', 'chose', 'done', 'people']) check(g, { ...start(), open, sub, job: jobs(g)[0]?.id })
    for (const part of ['hull', 'guns', 'shields', 'power', 'fuel', 'decks'] as const) check(g, { ...start(), tab: 'ship', part })
    for (const j of jobs(g)) check(g, decks[j.id] ? { ...start(), muster: { job: j.id, team: party(g, j.id), pick: 0 }, intel: true } : { ...start(), launch: j.id })
    check(g, { ...start(), desk: 'leave' })
    for (const id of drawn(t)) check(Object.assign(g, { tale: { ...t, at: id } }), { ...start(), tab: 'map' })
    g.tale = t
    for (const id of Object.keys(worlds)) check(g, { ...start(), tab: 'map', item: id })
    t.keepsakes = [0, 1, 2, 3, 6, 10, 12, 13, 14]
    for (const who of boarders(t)) for (const fold of ['kit', 'nums', 'file']) check(g, { ...start(), who, fold })
    for (const [job, win] of [...jobs(g).flatMap((j) => [[j.id, true], [j.id, false]]), [c.first, false], [c.second, false], ['tale-chase', true], ...(decisions[mission] ? Object.keys(decisions[mission].options).map((id) => [id, true]) : [])] as [string, boolean][]) {
      t.news = { job, won: win, pay: 1, wages: 1, prisoners: 0, hull: 1, hurt: [1] }
      check(g)
    }
    delete t.report, delete t.news
    for (const step of ['table', 'breach', ...(c.hard ? ['offer'] : [])] as const) for (const plan of ['', ...c.plans]) check(Object.assign(g, { tale: { ...t, step, plan } }))
  }
})

test('four of them only fight for you if you did their job', () => {
  for (const [mission, id, who] of [[2, 'tale-ring', 7], [3, 'tale-hush', 5], [4, 'tale-chapel', 8], [5, 'tale-loader', 11]] as const) {
    const g = later(mission), t = g.tale!
    assert.ok(!boarders(t).includes(who) && !g.roster.members[who].hired)
    assert.match(aboard(g, { ...start(), tab: 'map', item: jobPlace(t, id), job: id }, tools), new RegExp(who === 5 ? 'AX-4 joins the squad' : 'hire ' + profiles[who].name))
    comeHome(g, id, false, { tactical: land(g, id) })
    assert.ok(!boarders(t).includes(who), 'nobody joins a job that went badly')
    delete t.report, delete t.news
    delete t.report
    comeHome(g, id, true, { tactical: land(g, id) })
    assert.match(aboard(g, start(), tools), /Job done/)
    delete t.report
    if (who !== 5) {
      assert.equal(berthOffer(t), who)
      assert.ok(!boarders(t).includes(who))
      assert.match(aboard(g, start(), tools), /Offer a bunk/)
      assert.ok(resolveBerth(g, 'hire'))
    } else assert.match(aboard(g, start(), tools), /joins the squad/)
    assert.ok(boarders(t).includes(who) && g.roster.members[who].hired)
    delete t.report, delete t.news
    assert.match(aboard(g, { ...start(), who, fold: 'kit' }, tools), new RegExp(profiles[who].name))
    assign(g, who, 1)
    assert.ok(land(g, 'tale-haul').units.some((u) => !u.hostile && u.id === who))
    assert.ok(reload(g)?.tale)
    // Leave without them and the wall's cleared.
    const skipped = later(mission)
    if (mission < 6) sail(skipped)
    assert.ok(!boarders(skipped.tale!).includes(who) && !jobs(skipped).some((j) => j.id === id))
  }
})

test('the last fight of Act 2 hits harder when you’ve got everybody behind you', () => {
  const lead = (choice: 'stayed' | 'left', past: Past) => fight(later(6, choice, past), 'tale-black').enemies[0].bite
  assert.equal(lead('stayed', {}), 2)
  assert.equal(lead('left', { ledger: 'sold' }), 1)
})

test('Missions 7 to 9 run from the Star-Forge to the Citadel-Drift, one pact at a time', () => {
  const g = later(6), t = g.tale!
  t.heard = Object.keys(comics).filter((id) => comics[id].mission < 7)
  const step = (at: string) => {
    assert.equal(t.step, at)
    assert.deepEqual(reload(g)?.tale, JSON.parse(JSON.stringify(t)), 'the save holds at ' + t.mission + ' ' + at)
  }
  const fly = (id: string) => { assert.ok(canGo(g, id), id); comeHome(g, id, true, won(fight(g, id))) }
  const walkIn = (id: string) => { assert.ok(canGo(g, id), id); comeHome(g, id, true, { tactical: land(g, id) }) }
  const comic = (id: string) => { assert.equal(unread(t), id); read(t, id) }
  assign(g, 3, 1)
  sail(g)
  comic('forge')
  t.plan = 'thread'
  fly('tale-siege')
  step('breach')
  comic('furnace')
  walkIn('tale-forge')
  step('offer')
  comic('price')
  assert.ok(party(g).includes(3))
  decide(g, 'lent')
  step('home')
  // Grist's gone, and somebody else has picked up the bag.
  assert.ok(!boarders(t).includes(3) && !party(g).includes(3) && party(g).length === 4)
  delete t.report, delete t.news
  sail(g)
  comic('ringcity')
  t.plan = 'uniform'
  walkIn('tale-city')
  comic('gridkey')
  assert.ok(!party(g).includes(3))
  fly('tale-grid')
  step('offer')
  comic('bargain')
  const before = g.credits
  decide(g, 'forced')
  assert.ok(g.credits > before + 1000)
  delete t.report, delete t.news
  sail(g)
  assert.ok(boarders(t).includes(3), 'and back for Mission 9')
  comic('drift')
  t.plan = 'song'
  fly('tale-escort')
  comic('warhall')
  walkIn('tale-hall')
  step('offer')
  comic('weaklink')
  decide(g, 'krell')
  step('home')
  delete t.report, delete t.news
  assert.equal(canSail(t), true, 'the Harvester next')
  assert.deepEqual(jobs(g).filter((j) => j.id !== 'tale-haul').map((j) => j.id), ['tale-strays'])
})

test('what each ally asked for turns up later', () => {
  // A quarter of a side job, and never a quarter of the story.
  const paid = (pact: 'shared' | 'lent') => { const g = later(7, 'stayed', { pact }); comeHome(g, 'tale-shift', true, { tactical: land(g, 'tale-shift') }); return g.tale!.news!.pay }
  assert.deepEqual([paid('lent'), paid('shared')], [800, 600])
  assert.match(aboard(later(7), { ...start(), tab: 'map', item: 'forge' }, tools), /1200 CR|1,200 CR/)
  const wing = (id: string, mission: number, past: Past) => fight(later(mission, 'stayed', past), id).wing
  const share = (pact: 'shared' | 'lent') => wing('tale-grid', 8, { pact }).find((a) => a.name === 'Fair Share')!
  assert.ok(share('lent').hull > share('shared').hull)
  const names = (past: Past, id = 'tale-escort') => wing(id, 9, past).map((a) => a.name)
  assert.ok(names({ wray: 'cleared' }).includes('Clean Slate') && !names({ wray: 'forced' }).includes('Clean Slate'))
  const clock = (wray: 'cleared' | 'forced') => fight(later(9, 'stayed', { wray }), 'tale-escort').enemies[0].timer
  assert.ok(clock('cleared') < clock('forced'))
  assert.deepEqual(names({ late: 'synths' }, 'tale-strays'), ['Clean Slate', 'Grave Debt'])
  assert.deepEqual(names({ late: 'humans' }, 'tale-strays'), ['Fair Share', 'Grave Debt'])
  assert.deepEqual(names({ late: 'krell' }, 'tale-strays'), ['Fair Share', 'Clean Slate'])
})

test('each plan in Act 3 does what it says', () => {
  const ship = (mission: number, id: string, plan: string) => { const g = later(mission); g.tale!.plan = plan; return fight(g, id) }
  const [sheet, aloud, thread] = ['sheet', 'aloud', 'thread'].map((p) => ship(7, 'tale-siege', p))
  assert.ok(aloud.enemies.every((e, i) => e.timer === sheet.enemies[i].timer + 5) && aloud.cooldown > sheet.cooldown)
  assert.ok(thread.enemies.every((e, i) => e.hp < sheet.enemies[i].hp) && thread.hp === sheet.hp - 4)
  const [close, song, wake] = ['close', 'song', 'wake'].map((p) => ship(9, 'tale-escort', p))
  assert.ok(song.enemies[0].hp < close.enemies[0].hp && song.shield === close.shield - 1)
  assert.ok(wake.enemies.every((e) => !e.shield) && wake.hp === close.hp - 3)
  const [stairs, uniform, lift] = ['stairs', 'uniform', 'lift'].map((p) => { const g = later(8); g.tale!.plan = p; return land(g, 'tale-city') })
  assert.ok(uniform.sneak!.dim && !stairs.sneak!.dim && uniform.meds === stairs.meds - 1)
  const foe = (t: typeof lift) => t.units.find((u) => u.hostile)!
  assert.ok(foe(lift).hp === foe(stairs).hp - 3 && stairs.sneak && !lift.sneak)
})

test('Tally and Vohn get theirs over a cup of tea', () => {
  for (const [mission, who] of [[7, 13], [9, 14]] as const) {
    const g = later(mission), t = g.tale!
    listened(t, topic(String(who), t) + '-0')
    listened(t, topic(String(who), t) + '-0')
    assert.deepEqual(t.keepsakes, [who])
    assert.ok(decodeCheckpoint(JSON.stringify(g)))
  }
  const g = later(6)
  listened(g.tale!, '6.14-0')
  assert.deepEqual(g.tale!.keepsakes, [])
})

test('Yale’s, Tally’s and Vohn’s own jobs earn something money can’t buy', () => {
  for (const [mission, id, who] of [[7, 'tale-form', 13], [8, 'tale-mum', 12], [9, 'tale-seal', 14]] as const) {
    const g = later(mission)
    assert.ok(party(g, id).includes(who), id)
    comeHome(g, id, true, { tactical: land(g, id) })
    assert.deepEqual(g.tale!.keepsakes, [who])
  }
})

test('you pick who goes on a squad job, and only from people who can', () => {
  const g = later(5), t = g.tale!, job = 'tale-stock'
  const team = party(g, job)
  assert.equal(team.length, 4)
  const page = (at: Muster) => aboard(g, { ...start(), muster: at }, tools)
  const at = (team: number[], id = job): Muster => ({ job: id, team, pick: 1 })
  assert.match(page(at(team)), /data-act="t-go:tale-stock"/)
  assert.doesNotMatch(page(at(team)), /undefined|NaN|\[object/)

  // The Captain always goes, nobody goes twice, and a stranger doesn't go at all.
  const spare = boarders(t).find((i) => !team.includes(i))!
  assert.deepEqual(swap(g, job, team, 0, spare), team)
  assert.deepEqual(swap(g, job, team, 1, 2), team)
  assert.deepEqual(swap(g, job, team, 1, 4), team)
  assert.ok(!page(at(team)).includes(profiles[11].name), 'nobody who hasn’t signed on is offered')
  const picked = swap(g, job, team, 1, spare)
  assert.deepEqual(land(g, job, picked).units.filter((u) => !u.hostile).map((u) => u.id), picked)

  // Nor does anybody in the sickbay, or Grist while it's on loan.
  g.roster.members[spare].returns = g.day + 3
  assert.ok(!available(g, job).includes(spare))
  assert.deepEqual(swap(g, job, team, 1, spare), team)
  assert.match(page(at(team)), /in the sickbay/)
  const lent = later(7, 'left', { pact: 'lent' })
  assert.ok(!available(lent, 'tale-shift').includes(3))

  // It's their job, so they're coming.
  const own = party(later(4), 'tale-forty')
  assert.ok(own.includes(10))
  assert.deepEqual(swap(later(4), 'tale-forty', own, 10, 6), own)

  // Who you took is who you're offered next time.
  g.roster.members[spare].returns = 0
  pickTeam(g, picked)
  assert.deepEqual(party(g, job), picked)
  assert.ok(reload(g)?.tale)
})

test('Missions 10 to 12 run to the end, and the room can cost you somebody', () => {
  const g = later(9), t = g.tale!
  t.heard = Object.keys(comics).filter((id) => comics[id].mission < 10)
  const step = (at: string) => {
    assert.equal(t.step, at)
    assert.deepEqual(reload(g)?.tale, JSON.parse(JSON.stringify(t)), 'the save holds at ' + t.mission + ' ' + at)
  }
  const fly = (id: string) => { assert.ok(canGo(g, id), id); comeHome(g, id, true, won(fight(g, id))) }
  const comic = (id: string) => { assert.equal(unread(t), id); read(t, id) }
  sail(g)
  comic('dampening')
  t.plan = 'park'
  fly('tale-rear')
  comic('relay')
  comeHome(g, 'tale-relay', true, { tactical: land(g, 'tale-relay') })
  step('home')
  delete t.report, delete t.news
  comic('quiet')
  assert.deepEqual(jobs(g).filter((j) => j.id !== 'tale-haul').map((j) => j.id), ['tale-cattle'])
  sail(g)
  comic('muster')
  t.plan = 'charge'
  fly('tale-shell')
  step('offer')
  comic('pods')
  g.hull = maxHull(g)
  decide(g, 'covered')
  step('breach')
  assert.equal(g.hull, maxHull(g) - 50)
  delete t.report
  assert.match(aboard(g, start(), tools), /Carry on/)
  delete t.report, delete t.news
  fly('tale-ram')
  step('home')
  delete t.report, delete t.news
  comic('aground')
  g.credits = 0
  assert.deepEqual(jobs(g), [], 'there’s no work inside the Harvester')
  sail(g)
  comic('inside')
  t.plan = 'walkin'
  comeHome(g, 'tale-heart', true, { tactical: land(g, 'tale-heart') })
  step('offer')
  comic('voices')
  const burnt = structuredClone(g)
  decide(burnt, 'ship')
  assert.equal(burnt.tale!.step, 'home')
  assert.ok(reload(burnt)?.tale)
  decide(g, 'line')
  step('breach')
  assert.equal(t.news, undefined, 'straight into it')
  comeHome(g, 'tale-stand', false, { tactical: land(g, 'tale-stand') })
  step('offer')
  delete t.report, delete t.news
  decide(g, 'line')
  const room = land(g, 'tale-stand')
  for (const u of room.units) if (!u.hostile && u.id < 2) u.hp = 0
  comeHome(g, 'tale-stand', true, { tactical: room })
  step('home')
  assert.deepEqual(t.lost, [1], 'Brack always walks out')
  delete t.report
  assert.match(aboard(g, start(), tools), /Hask<\/b> didn’t come home/)
  delete t.report, delete t.news
  comic('end')
  assert.equal(canSail(t), false)
  assert.match(aboard(g, start(), tools), /12 came home. 1 lost in action/)
  assert.equal(reload({ ...g, tale: { ...t, lost: [0] } } as Campaign), undefined)
})

test('in the last room nothing stays down, and lasting is all it takes', () => {
  const t = land(later(12), 'tale-stand')
  for (const u of t.units) if (u.hostile) u.hp = 0
  assert.equal(result(t), '')
  endTurn(t, dice(1))
  assert.equal(t.units.filter((u) => u.hostile && u.hp).length, 3)
  t.round = stand + 1
  assert.equal(result(t), 'won')
})

test('whoever you left until last is missing from the pylons, and turns up at the door', () => {
  const names = (late: Past['late']) => fight(later(11, 'stayed', { late }), 'tale-shell').wing.map((a) => a.name)
  assert.deepEqual(names('synths'), ['Clean Slate', 'Grave Debt', 'Plain Dealing'])
  assert.deepEqual(names('humans'), ['Fair Share', 'Grave Debt', 'Plain Dealing'])
  assert.deepEqual(names('krell'), ['Fair Share', 'Clean Slate', 'Plain Dealing'])
  for (const late of ['synths', 'humans', 'krell']) assert.ok(beats['tale-ram.' + late].length > 6)
  const run = (pods: Past['pods']) => fight(later(11, 'stayed', { pods }), 'tale-ram')
  assert.ok(run('pushed').flee < run('covered').flee)
  assert.equal(land(later(12), 'tale-heart').meds, land(later(12, 'stayed', { pods: 'pushed' }), 'tale-heart').meds + 2)
})

test('each plan in Act 4 does what it says', () => {
  const ship = (mission: number, id: string, plan: string) => { const g = later(mission); g.tale!.plan = plan; return fight(g, id) }
  const [park, crumbs, forecast] = ['park', 'crumbs', 'forecast'].map((p) => ship(10, 'tale-rear', p))
  assert.ok(crumbs.enemies.every((e, i) => e.hp < park.enemies[i].hp) && crumbs.cooldown > park.cooldown)
  assert.ok(forecast.enemies.every((e, i) => e.timer === park.enemies[i].timer + 5) && forecast.shield === park.shield - 1)
  const [charge, spear, sums] = ['charge', 'spear', 'sums'].map((p) => ship(11, 'tale-shell', p))
  assert.ok(spear.enemies[0].hp < charge.enemies[0].hp && spear.shield === charge.shield - 1)
  assert.ok(sums.enemies.every((e, i) => e.timer === charge.enemies[i].timer + 5) && sums.cooldown > charge.cooldown)
  const [walkin, blank, bang] = ['walkin', 'blank', 'bang'].map((p) => { const g = later(12); g.tale!.plan = p; return land(g, 'tale-heart') })
  assert.ok(blank.linger === walkin.linger + 1 && blank.units[0].speed === walkin.units[0].speed - 1)
  const foe = (t: typeof bang) => t.units.find((u) => u.hostile)!
  assert.ok(foe(bang).hp === foe(walkin).hp - 3 && bang.linger === walkin.linger - 1)
})

test('organic surrenders, universal adjacent dressings, Husk shatter, synergies, and Caretaker adaptation work in tale', () => {
  const g = later(4)
  const t = land(g, 'tale-docks')
  assert.ok(t.nerve > 0, 'living enemies can surrender in tale')

  // Any Coyote (not just Teller) can use field dressings on an adjacent hurt ally for +3 HP.
  const u = t.units[0], mate = t.units[1]
  u.role = 'Assault'
  mate.pos = u.pos + 1
  mate.hp = mate.max - 5
  t.meds = 2
  t.medkit = true
  t.selected = 0
  assert.ok(canHeal(t, u))
  act(t, 'heal')
  assert.equal(mate.hp, mate.max - 2)
  assert.equal(t.meds, 1)

  // The other two are out of it, so only the mate can add crossfire.
  for (const x of t.units.slice(2)) if (!x.hostile) x.hp = 0
  // Suppress-and-Breach (+2 dmg at <= 3 tiles) and Crossfire (+10 aim, +1 dmg).
  const foe = t.units.find((x) => x.hostile && x.hp)!
  foe.pos = u.pos + 2
  mate.pos = foe.pos + fieldWidth
  t.cover = t.cover.filter((p) => ![u.pos, u.pos + 1, foe.pos, mate.pos].includes(p))
  t.walls = t.walls.filter((p) => ![u.pos, u.pos + 1, foe.pos, mate.pos].includes(p))
  updateSight(t)
  assert.ok(crossfired(t, u, foe))
  const baseDmg = shotDamage(t, u, foe)
  const baseOdds = chance(t, u, foe)
  foe.suppressed = true
  assert.equal(shotDamage(t, u, foe), baseDmg + 2)
  mate.hp = 0
  assert.ok(!crossfired(t, u, foe))
  assert.equal(shotDamage(t, u, foe), baseDmg + 1)
  assert.ok(chance(t, u, foe) <= baseOdds)

  // Black-glass Husks shatter on death and never surrender across Acts 1-4.
  for (const [m, id] of [[9, 'tale-post'], [9, 'tale-call'], [9, 'tale-seal'], [10, 'tale-relay'], [12, 'tale-heart'], [12, 'tale-stand']] as const) {
    const h = land(later(m), id)
    assert.ok(h.husks && !h.nerve)
    const husk = h.units.find((x) => x.hostile && x.hp)!
    const ranger = h.units[0]
    husk.hp = 1
    husk.pos = [1, -1, fieldWidth, -fieldWidth].map((n) => ranger.pos + n).find((p) => !h.cover.includes(p) && passable(h.field, p, ranger.pos) && !h.units.some((u) => u.pos === p))!
    ranger.guard = false
    const before = ranger.hp
    h.selected = 0
    act(h, 'melee', h.units.indexOf(husk), () => 0)
    assert.equal(ranger.hp, before - 1, id + ' Husk shatters adjacent unbraced Coyote')
  }

  // Caretaker remembers habits from previous decks and adapts from Mission 4 onward.
  const g2 = later(4)
  const deck = land(g2, 'tale-docks')
  deck.habits.grenade = 4
  comeHome(g2, 'tale-docks', true, { tactical: deck })
  assert.equal(land(g2, 'tale-docks').wise, 'grenade')
})

test('the late missions close in: company sooner on Captain, and harder hits on Coyote', () => {
  const at = (mode: 'Captain' | 'Coyote', mission: number) => {
    const g = newTale(3, mode)
    Object.assign(g.tale!, { mission, choice: 'stayed', truth: 'truth', ledger: 'leaked', pact: 'shared', wray: 'cleared', late: 'humans' })
    return g
  }
  const [heart, hard] = (['Captain', 'Coyote'] as const).map((m) => land(at(m, 12), 'tale-heart'))
  // Nobody comes until somebody’s seen you, and nothing in there’s in a hurry.
  assert.ok(heart.sneak && hard.sneak && !heart.wave && !hard.wave && !heart.limit && !hard.limit)
  assert.ok([heart, hard].every((t) => dangers(t).some((s) => s.includes('Voices call')) && dangers(t).some((s) => s.includes('doors move'))), 'and the plan says so')
  // From the Ring-City on, Captain gets some of it too. Story doesn't.
  for (const [mission, id] of [[8, 'tale-city'], [9, 'tale-hall'], [12, 'tale-heart']] as const) {
    assert.ok(edges[id].Captain && edges[id].Coyote, id)
    assert.ok(!edges[id].Story, id)
    const kept = edges[id], plain = (edges[id] = {}) && land(at('Captain', mission), id)
    edges[id] = kept
    const t = land(at('Captain', mission), id), sum = (x: typeof t) => x.units.filter((u) => u.hostile).reduce((n, u) => n + u.power + u.accuracy + u.max, 0)
    assert.ok(t.wave < plain.wave || sum(t) > sum(plain), id)
    assert.ok(!t.wave || t.wave >= 2, id)
    if (t.wave) assert.ok(dangers(t).some((s) => s.includes('round ' + t.wave)), id)
  }
  const [stood, harder] = (['Captain', 'Coyote'] as const).map((m) => land(at(m, 12), 'tale-stand'))
  assert.equal(harder.wave, stood.wave - 1)
  const hits = (t: typeof stood) => t.units.filter((u) => u.hostile).map((u) => u.power)
  assert.deepEqual(hits(harder), hits(stood).map((p) => p + 2))
  const bites = (mode: 'Captain' | 'Coyote', plan: string) => {
    const g = at(mode, 11)
    g.tale!.plan = plan
    return fight(g, 'tale-shell').enemies.map((e) => e.bite)
  }
  assert.deepEqual(['charge', 'spear', 'sums'].map((plan) => bites('Captain', plan)[0]), [1, 1, 1])
  assert.deepEqual(['charge', 'spear', 'sums'].map((plan) => bites('Coyote', plan)[0]), [2, 3, 3])
  // And the council says which plans do it.
  const council = (mode: 'Captain' | 'Coyote') => {
    const g = at(mode, 11)
    return chapters[11].plans.filter((plan) => {
      Object.assign(g.tale!, { step: 'table', plan, heard: ['brief.11'] })
      return aboard(g, start(), tools).includes('The pylons hit harder too')
    }).length
  }
  assert.deepEqual([council('Captain'), council('Coyote')], [0, 2])
})

test('a bunk is a paid decision that survives saving on either side of the offer', () => {
  for (const [mission, job, id] of [[2,'tale-ring',7],[4,'tale-chapel',8],[5,'tale-loader',11]] as const) {
    const g = later(mission)
    comeHome(g, job, true, { tactical: land(g,job) })
    delete g.tale!.report
    const before = g.credits
    for (const choice of ['hire','pass']) {
      const saved = reload(g)!
      assert.equal(berthOffer(saved.tale!), id)
      assert.ok(!boarders(saved.tale!).includes(id))
      assert.ok(resolveBerth(saved,choice))
      assert.ok(!resolveBerth(saved,choice))
      delete saved.tale!.news
      const after = reload(saved)!
      signOn(after)
      assert.equal(after.credits, before - (choice === 'hire' ? 100 : 0))
      assert.equal(boarders(after.tale!).includes(id), choice === 'hire')
      assert.equal(after.roster.members[id].hired, choice === 'hire')
    }
  }
})

test('fallen volunteers leave the field roster permanently, including across reload and a later win', () => {
  for (const mode of ['Story','Captain','Coyote'] as const) for (const mission of [3,7]) {
    const g = later(mission), t = g.tale!
    t.watch!.mode = mode
    t.done.push('tale-ring')
    signOn(g)
    assign(g,7,1)
    const deck = land(g,'tale-haul')
    Object.assign(deck.units.find(u=>u.id===7 && !u.hostile)!, { hp: 0, dead: true })
    comeHome(g,'tale-haul',true,{tactical:deck})
    const fatal = true
    assert.deepEqual(t.lost,fatal ? [7] : [])
    assert.equal(boarders(t).includes(7),!fatal)
    assert.equal(aboard(g,start(),tools).includes('Didn’t come home'),fatal)
    const saved = reload(g)!
    delete saved.tale!.report
    delete saved.tale!.news
    signOn(saved)
    comeHome(saved,'tale-haul',true,{tactical:land(saved,'tale-haul')})
    assert.equal(boarders(saved.tale!).includes(7),!fatal)
    if (fatal) {
      assert.ok(!party(saved).includes(7))
      assert.ok(saved.tale!.watch!.pages.some(p=>p.title==='In memory of Ossa'))
    }
  }
})
