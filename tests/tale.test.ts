import assert from 'node:assert/strict'
import test from 'node:test'
import { aboard } from '../src/aboard.ts'
import { start, type Muster } from '../src/home.ts'
import type { Battle } from '../src/battle.ts'
import { maxHull, type Campaign } from '../src/campaign.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { act, adrift, canHeal, chance, crossfired, endTurn, glide, moves, result, shotDamage, sway, updateSight, type Tactical } from '../src/tactics.ts'
import { fieldWidth, passable } from '../src/battlefield.ts'
import { chapters, comics, decisions, last } from '../src/missions.ts'
import { stand } from '../src/missions1012.ts'
import { dangers } from '../src/outline.ts'
import { outcome } from '../src/battle.ts'
import { beats } from '../src/radio.ts'
import { decks, assign, available, boarders, canGo, canSail, onTheTable, comeHome, decide, edges, fight, jobs, land, mood, newTale, party, pickTeam, read, sail, signOn, swap, taleKey, unread } from '../src/tale.ts'
import { profiles } from '../src/roster.ts'
import { drawn, jobAt, worlds } from '../src/starmap.ts'
import { dice, duel, sortie, walk } from './coyotes.ts'

const won = (b: Battle) => ({ battle: { ...b, enemies: b.enemies.map((e) => ({ ...e, hp: 0 })) } })
// Win the ambush and the wreck, without having to fly them.
function home() {
  const g = newTale(5)
  g.tale!.plan = 'plain'
  comeHome(g, 'tale-ambush', true, won(fight(g, 'tale-ambush')))
  comeHome(g, 'tale-hull', true, { tactical: land(g, 'tale-hull') })
  delete g.tale!.report, delete g.tale!.news
  return g
}
// The gap after Mission 2 or 3, without having to fly there.
type Past = { choice?: 'stayed' | 'left'; truth?: 'truth' | 'buried'; ledger?: 'leaked' | 'sold'; pact?: 'shared' | 'lent'; wray?: 'forced'; late?: ''; pods?: 'covered' | 'pushed'; heart?: 'ship' | 'line' }
function later(mission: number, choice: 'stayed' | 'left' = 'stayed', { truth = 'truth', ledger = 'leaked', pact = 'shared', wray = 'forced', late = '', pods = 'covered', heart = 'ship' }: Past = {}) {
  const g = home()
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

test('Mission 1 runs from the exchange back to the ship, one checkpoint at a time', () => {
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
  const before = g.credits
  comeHome(g, 'tale-hull', true, { tactical: land(g, 'tale-hull') })
  assert.equal(g.tale!.step, 'home', 'the box is opened, and nobody has to be asked')
  assert.equal(g.tale!.box, 'opened')
  assert.equal(g.credits, before + 600)
  assert.ok(reload(g)?.tale)
})

test('the music tightens for a decision and eases once the job’s done', () => {
  const t = structuredClone(newTale().tale!)
  assert.equal(mood(t), 'reckoning')
  assert.equal(mood({ ...t, step: 'offer' }), 'reckoning')
  assert.equal(mood({ ...t, step: 'home' }), 'bridge')
  assert.equal(mood({ ...t, step: 'home', mission: Object.keys(chapters).length }), 'ending')
})

test('there are three side jobs, each on the map after its own mission, and each is done once', () => {
  const on = (m: number) => jobs(later(m)).map((j) => j.id)
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((m) => on(m)).flat().filter((id, i, all) => all.indexOf(id) === i).sort(), ['tale-ash', 'tale-brig', 'tale-vow'])
  for (const m of [2, 4, 6]) for (const id of on(m)) {
    const g = later(m), before = g.credits
    comeHome(g, id, true, { tactical: land(g, id) })
    assert.ok(g.credits > before, id + ' pays')
    assert.ok(!jobs(g).some((j) => j.id === id))
  }
})

test('the Captain always goes, and the hurt sit one out', () => {
  const g = later(2)
  assign(g, 6, 0)
  assert.equal(party(g)[0], 0)
  const t = land(g, 'tale-vow'), hask = t.units.find((u) => u.id === 1 && !u.hostile)!
  Object.assign(hask, { hp: 0, mortal: false })
  comeHome(g, 'tale-vow', true, { tactical: t })
  assert.deepEqual(g.tale!.news!.hurt, [1])
  assert.ok(!party(g).includes(1))
  assert.equal(party(g).length, 4)
  g.tale!.step = 'breach', g.tale!.mission = 3
  comeHome(g, 'tale-chase', true, won(fight(g, 'tale-chase')))
  assert.ok(party(g).includes(1))
})

test('the save survives, and a broken one is refused', () => {
  const g = home()
  assert.deepEqual(reload(g)?.tale, JSON.parse(JSON.stringify(g.tale)))
  assert.equal(taleKey, 'kestrel9-v1')
  for (const bad of [{ step: 'nowhere' }, { plan: 'constructor' }, { keepsakes: [99] }, { done: [1] }])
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

test('the deck in Mission 1 can be walked, and a plain squad can win it', () => {
  for (const id of ['tale-hull']) {
    const g = home(), t = land(g, id)
    const from = t.units.find((u) => !u.hostile)!.pos, far = walk(t, from)
    for (const goal of [t.objective, t.recorder].filter((p) => p >= 0).concat(...t.units.filter((u) => u.hostile).map((u) => u.pos)))
      assert.ok(far.has(goal), id + ': can’t reach ' + goal)
    let wins = 0
    for (let seed = 1; seed <= 4; seed++) {
      const run = land(home(), id)
      sortie(run, dice(seed))
      if (result(run) === 'won') wins++
    }
    assert.ok(wins >= 3, id + ': ' + wins + ' of 4')
  }
})

test('the fight in Mission 1 can be won by somebody ordinary', () => {
  let wins = 0
  for (let seed = 1; seed <= 6; seed++) {
    const g = newTale(5)
    g.tale!.plan = 'plain'
    wins += Number(duel(fight(g, 'tale-ambush'), dice(seed)) === 'won')
  }
  assert.ok(wins >= 4, wins + ' of 6')
})

test('Missions 1 to 12 run from end to end, with four things to decide and every checkpoint kept', () => {
  const g = newTale(5), t = g.tale!, asked: number[] = []
  const saved = () => assert.deepEqual(reload(g)?.tale, JSON.parse(JSON.stringify(t)), 'the save holds at ' + t.mission + ' ' + t.step)
  // Somewhere to go, something to press, and nothing broken on it.
  const page = (what: string) => {
    const html = aboard(g, start(), tools)
    assert.doesNotMatch(html, /undefined|NaN|\[object/, what)
    assert.match(html, /data-act="[^"]+"(?! disabled)/, what)
  }
  const go = (id: string) => {
    assert.ok(canGo(g, id), id)
    comeHome(g, id, true, decks[id] ? { tactical: land(g, id) } : won(fight(g, id)))
    delete t.report, delete t.news
    saved()
  }
  for (let m = 1; m <= last; m++) {
    const c = chapters[m]
    assert.equal(t.mission, m)
    assert.equal(t.step, 'table')
    page('before ' + m)
    for (let id = unread(t); id; id = unread(t)) read(t, id)
    assert.equal(canGo(g, c.first), false, 'nor with last time’s plan')
    assert.ok(onTheTable(t).length >= 2)
    t.plan = onTheTable(t)[0]
    go(c.first)
    for (let i = 0; i < 3 && t.step !== 'home'; i++) {
      for (let id = unread(t); id; id = unread(t)) read(t, id)
      page(m + ' ' + t.step)
      if (t.step === 'offer') {
        asked.push(m)
        decide(g, Object.keys(decisions[m].options)[0])
        delete t.report, delete t.news
        saved()
      } else go(c.second)
    }
    assert.equal(t.step, 'home', 'Mission ' + m + ' ends')
    for (let id = unread(t); id; id = unread(t)) read(t, id)
    page('after ' + m)
    assert.equal(canSail(t), m < last)
    if (m < last) sail(g)
  }
  // The fifth is Dovi’s, in the middle of Mission 6’s fight.
  assert.deepEqual(asked, [2, 7, 11, 12])
  assert.deepEqual(boarders(t).filter((i) => i > 11), [12, 13, 14], 'Yale, Tally and Vohn signed on along the way')
})

test('there are six comics, and only at the big moments', () => {
  assert.equal(Object.keys(comics).length, 5, 'and the opening makes six')
  assert.deepEqual(Object.values(comics).map((c) => c.mission).sort((a, b) => a - b), [2, 3, 6, 9, 12])
})

test('a long campaign still loads', () => {
  const g = home()
  for (let day = 1; day <= 200; day++) assert.ok(reload({ ...g, day }), 'day ' + day)
})

test('a save from before Mission 2 picks up where it was', () => {
  const g = home(), { mission, choice, truth, ledger, pact, wray, late, pods, heart, lost, ...old } = g.tale!
  assert.equal(mission, 1)
  assert.equal(choice + truth + ledger + pact + wray + late + pods + heart, '')
  assert.deepEqual(reload({ ...g, tale: old } as Campaign)?.tale, JSON.parse(JSON.stringify(g.tale)))
  for (const bad of [{ mission: 13 }, { mission: 2 }, { mission: 2, choice: 'neither' }, { choice: 'left' }])
    assert.equal(reload({ ...g, tale: { ...g.tale!, ...bad } } as Campaign), undefined, JSON.stringify(bad))
})

test('going back for them costs hull, and leaving them pays', () => {
  const stay = later(2), go = later(2)
  for (const [g, choice] of [[stay, 'stayed'], [go, 'left']] as const) {
    Object.assign(g.tale!, { step: 'offer', choice: '' })
    decide(g, choice)
  }
  assert.equal(go.hull - stay.hull, 50)
  assert.ok(go.credits > stay.credits)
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

test('nothing hurts the black ship, and getting round the star wins', () => {
  const b = fight(later(3), 'tale-chase'), { hp } = b.enemies[0]
  duel(b, dice(3))
  assert.equal(b.enemies[0].hp, hp)
  assert.equal(outcome(b), 'won')
  b.hp = 0
  assert.equal(outcome(b), 'lost')
})

test('finding who sold Hask out earns something money can’t buy', () => {
  const g = later(2), of = () => land(g, 'tale-vow').units.find((u) => u.id === 1 && !u.hostile)!, before = of()
  assert.ok(party(g, 'tale-vow').includes(1))
  comeHome(g, 'tale-vow', true, { tactical: land(g, 'tale-vow') })
  assert.deepEqual(g.tale!.keepsakes, [1])
  assert.ok(of().range > before.range)
})

// Whether it can be won at all, by a squad that doesn't stop for its wounded. What going back costs is the player's to weigh.
const alive = (t: Tactical) => { for (const u of t.units) u.mortal = false; return t }
test('every fight in Missions 2 to 12 can be won by somebody ordinary', () => {
  for (const [mission, ids] of [[2, ['tale-prow', 'tale-vow']], [3, ['tale-post']], [4, ['tale-docks', 'tale-brig']], [5, ['tale-carrier']], [6, ['tale-ash']],
    [7, ['tale-forge']], [8, ['tale-city']], [9, ['tale-hall']], [10, ['tale-relay']], [12, ['tale-heart', 'tale-stand']]] as const) for (const id of ids) {
    let wins = 0
    for (let seed = 1; seed <= 4; seed++) wins += Number(sortie(alive(land(later(mission), id)), dice(seed)) === 'won')
    assert.ok(wins >= 3, id + ': ' + wins + ' of 4')
  }
  for (const [mission, ids] of [[2, ['tale-field']], [3, ['tale-chase']], [4, ['tale-blockade']], [5, ['tale-convoy']], [6, ['tale-lure', 'tale-black']],
    [7, ['tale-siege']], [8, ['tale-grid']], [9, ['tale-escort']], [10, ['tale-rear']], [11, ['tale-shell', 'tale-ram']]] as const) for (const id of ids) {
    let wins = 0
    for (let seed = 1; seed <= 12; seed++) wins += Number(duel(fight(later(mission), id), dice(seed)) === 'won')
    assert.ok(wins >= 6, id + ': ' + wins + ' of 12')
  }
})

test('a save from the end of Act 1 carries on into Act 2', () => {
  const g = later(3), old = JSON.parse(JSON.stringify(g))
  delete old.tale.truth
  delete old.tale.ledger
  old.roster.members.length = 12
  const back = decodeCheckpoint(JSON.stringify(old))!
  assert.equal(back.roster.members.length, profiles.length)
  assert.ok(canSail(back.tale!))
  for (const bad of [{ fourth: 14 }])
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

test('the last fight of Act 2 hits harder when you’ve got everybody behind you', () => {
  const lead = (choice: 'stayed' | 'left', past: Past) => fight(later(6, choice, past), 'tale-black').enemies[0].bite
  assert.equal(lead('stayed', {}), 2)
  assert.equal(lead('left', { ledger: 'sold' }), 1)
})

test('Grist goes on loan to the Synths, and is back for Mission 9', () => {
  const g = later(7), t = g.tale!
  assign(g, 3, 1)
  Object.assign(t, { step: 'offer', pact: '' })
  assert.ok(party(g).includes(3))
  decide(g, 'lent')
  assert.ok(!boarders(t).includes(3) && !party(g).includes(3) && party(g).length === 4)
  assert.ok(!available(g, 'tale-city').includes(3))
  t.mission = 9
  assert.ok(boarders(t).includes(3))
})

test('what the Synths asked for turns up later', () => {
  // A quarter of a side job, and never a quarter of the story.
  const paid = (pact: 'shared' | 'lent') => { const g = later(7, 'stayed', { pact }); comeHome(g, 'tale-ash', true, { tactical: land(g, 'tale-ash') }); return g.tale!.news!.pay }
  assert.ok(paid('shared') < paid('lent') * 0.8)
  const share = (pact: 'shared' | 'lent') => fight(later(8, 'stayed', { pact }), 'tale-grid').wing.find((a) => a.name === 'Fair Share')!
  assert.ok(share('lent').hull > share('shared').hull)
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

test('you pick who goes on a squad job, and only from people who can', () => {
  const g = later(6), t = g.tale!, job = 'tale-ash'
  const team = party(g, job)
  assert.equal(team.length, 6)
  const page = (at: Muster) => aboard(g, { ...start(), muster: at }, tools)
  const at = (team: number[], id = job): Muster => ({ job: id, team, pick: 1 })
  assert.match(page(at(team)), /data-act="t-go:tale-ash"/)
  assert.doesNotMatch(page(at(team)), /undefined|NaN|\[object/)

  // The Captain always goes, nobody goes twice, and a stranger doesn't go at all.
  const spare = boarders(t).find((i) => !team.includes(i))!
  assert.deepEqual(swap(g, job, team, 0, spare), team)
  assert.deepEqual(swap(g, job, team, 1, 2), team)
  assert.deepEqual(swap(g, job, team, 1, 4), team)
  assert.ok(!page(at(team)).includes(profiles[11].name), 'nobody who hasn’t signed on is offered')
  const picked = swap(g, job, team, 1, spare)
  assert.deepEqual(land(g, job, picked).units.filter((u) => !u.hostile).map((u) => u.id), picked)

  // Nor does anybody in the sickbay.
  g.roster.members[spare].returns = g.day + 3
  assert.ok(!available(g, job).includes(spare))
  assert.deepEqual(swap(g, job, team, 1, spare), team)
  assert.ok(page(at(team)).includes(profiles[spare].name + ', hurt'))

  // It's their job, so they're coming.
  const own = party(later(2), 'tale-vow')
  assert.ok(own.includes(1))
  assert.deepEqual(swap(later(2), 'tale-vow', own, own.indexOf(1), 10), own)

  // Who you took is who you're offered next time.
  g.roster.members[spare].returns = 0
  pickTeam(g, picked)
  assert.deepEqual(party(g, job), picked)
  assert.ok(reload(g)?.tale)
})

test('the last room can cost you somebody, and the ending says who', () => {
  const g = later(12), t = g.tale!
  Object.assign(t, { step: 'offer', heart: '' })
  const burnt = structuredClone(g)
  decide(burnt, 'ship')
  assert.equal(burnt.tale!.step, 'home')
  assert.ok(reload(burnt)?.tale)
  decide(g, 'line')
  assert.equal(t.step, 'breach')
  assert.equal(t.news, undefined, 'straight into it')
  comeHome(g, 'tale-stand', false, { tactical: land(g, 'tale-stand') })
  assert.equal(t.step, 'offer')
  delete t.report, delete t.news
  decide(g, 'line')
  const room = land(g, 'tale-stand')
  for (const u of room.units) if (!u.hostile && u.id < 2) u.hp = 0
  comeHome(g, 'tale-stand', true, { tactical: room })
  assert.equal(t.step, 'home')
  assert.deepEqual(t.lost, [1], 'Brack always walks out')
  delete t.report, delete t.news
  for (let id = unread(t); id; id = unread(t)) read(t, id)
  assert.equal(canSail(t), false)
  assert.match(aboard(g, start(), tools), /1 lost in action/)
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

test('going back for Rusk’s crew costs time at the door, and pays in the last fight', () => {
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

test('organic surrenders, universal adjacent dressings, Husk shatter, and Caretaker adaptation work in tale', () => {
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
  for (const [m, id] of [[9, 'tale-post'], [10, 'tale-relay'], [12, 'tale-heart'], [12, 'tale-stand']] as const) {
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
    Object.assign(g.tale!, { step: 'table', heard: ['brief.11'] })
    return aboard(g, start(), tools).split('The pylons hit harder too').length - 1
  }
  assert.deepEqual([council('Captain'), council('Coyote')], [0, 2])
})

test('fallen volunteers leave the field roster permanently, including across reload and a later win', () => {
  for (const mode of ['Story','Captain','Coyote'] as const) for (const mission of [6,7]) {
    const g = later(mission), t = g.tale!
    t.watch!.mode = mode
    t.hands = [7]
    signOn(g)
    assign(g,7,1)
    const deck = land(g,'tale-ash')
    Object.assign(deck.units.find(u=>u.id===7 && !u.hostile)!, { hp: 0, dead: true })
    comeHome(g,'tale-ash',true,{tactical:deck})
    const fatal = true
    assert.deepEqual(t.lost,fatal ? [7] : [])
    assert.equal(boarders(t).includes(7),!fatal)
    assert.equal(aboard(g,start(),tools).includes('Didn’t come home'),fatal)
    const saved = reload(g)!
    delete saved.tale!.report
    delete saved.tale!.news
    signOn(saved)
    comeHome(saved,'tale-ash',true,{tactical:land(saved,'tale-ash')})
    assert.equal(boarders(saved.tale!).includes(7),!fatal)
    if (fatal) {
      assert.ok(!party(saved).includes(7))
      assert.ok(saved.tale!.watch!.pages.some(p=>p.title==='In memory of Ossa'))
    }
  }
})
