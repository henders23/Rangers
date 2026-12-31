import { foundingScenes, nextFoundingScene, yardIntro } from '../src/yardIntro.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { wordsOf, captionPage, type Beat } from '../src/pages.ts'
import { act, canFinish, canSecure, living, result, updateSight } from '../src/tactics.ts'
import { settleSquad } from '../src/roster.ts'
import { dice, sortie } from './coyotes.ts'
import { aim, gunOrder, outcome, step } from '../src/battle.ts'
import { shipNotice } from '../src/notices.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import { canKnock, cellDoor, cellOf, knock } from '../src/sneak.ts'
import { newFounding, launch, settleFounding, foundingPage } from '../src/founding.ts'
import { fight } from './captain.ts'
import { start } from '../src/home.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { company, complementOf, boarders, newTale, party, signOn } from '../src/tale.ts'
import { verdict } from '../src/aims.ts'
import type { Campaign } from '../src/campaign.ts'

// Exercise the original checkpoint format as well as the longer itinerary below.
function originalOpening(...args: Parameters<typeof newFounding>) {
  const g = newFounding(...args)
  delete g.tale!.founding!.leg
  g.tale!.at = 'reach'
  return g
}
function reload(g: Campaign) {
  const saved = decodeCheckpoint(JSON.stringify(g))
  assert.ok(saved)
  signOn(saved)
  assert.deepEqual(saved.roster.members.map(m => m.hired), g.roster.members.map(m => m.hired))
  return saved
}
function win(g: Campaign, i: number) {
  // Two of them are settled on the page. Loose Charges pays in full if you take the risk.
  if (firstFavours[i]) {
    assert.equal(launch(g,i),undefined)
    assert.ok(settleFavour(g,i,i === 5 ? 1 : 0))
    return reload(g)
  }
  const job = launch(g,i)!
  assert.ok(job)
  settleFounding(g,i,true,job.tactical,job.battle)
  return reload(g)
}
test('two-person save survives a retry and has two reachable relays', () => {
  const g = reload(originalOpening(1, 'Story'))
  assert.deepEqual(party(g),[0,1])
  const job = launch(g,0)!.tactical!
  assert.ok(job.objective >= 0 && job.recorder >= 0 && job.objective !== job.recorder)
  // Two of them, three drones, and two cutters who aren't there yet.
  assert.deepEqual([job.units.length, job.units.filter((u) => u.inbound).length],[7,2])
  settleFounding(g,0,false,job)
  assert.ok(reload(g).tale!.founding!.failed)
  assert.equal(g.credits,100)
  assert.equal(launch(g,1),undefined)
  const b = launch(win(g,0),1)!.battle!
  assert.equal(b.cap,0)
  assert.ok(b.aim?.kind === 'through')
  b.aim.gone = b.aim.far
  assert.equal(verdict(b),'won')
})
for (const index of [4,5,6]) test('contract ' + index + ' leads to the public listing exactly once with recruits and purchases intact', () => {
  let g = originalOpening(17,'Captain')
  for (const i of [0,1]) g = win(g,i)
  dockOrder(g,'armor')
  dockOrder(g,'armor')
  assert.equal(g.credits,300)
  assert.equal(g.hull,130)
  g = win(win(g,8),2)
  assert.deepEqual(boarders(g.tale!),[0,1,2])
  assert.equal(launch(g,3),undefined)
  dockOrder(g,index === 4 ? 'patients' : 'cargo')
  dockOrder(g,'cargo')
  assert.equal(g.credits,index === 4 ? 300 : 450)
  g = win(reload(g),3)
  assert.deepEqual(party(g),[0,1,2,3])
  assert.equal(foundingPage(g,x=>x,{...start(),tab:'map'}).match(/data-act="t-job:/g)?.length,3)
  assert.match(foundingPage(g,x=>x,{...start(),launch:String(index)}),new RegExp('data-act="found:'+index+(firstFavours[index] ? '-0' : '')+'"'))
  g = win(g,index)
  assert.equal(launch(g,index),undefined)
  assert.equal(boarders(g.tale!).includes(10),false)
  assert.equal(launch(g,7)?.battle?.aim?.kind,'through')
  dockOrder(g,'call')
  assert.equal(g.tale!.founding?.stage,5)
  g = win(g,7)
  const before = g.credits
  dockOrder(g,'call')
  g = reload(g)
  assert.equal(g.credits,before + (index === 6 ? 200 : 100))
  assert.equal(g.tale!.founding,undefined)
  assert.ok(ringing(g.tale!))
  assert.deepEqual(boarders(g.tale!),boarders(newTale().tale!))
  assert.equal(g.level.armor,1)
  if (index === 5) assert.equal(g.roster.members[1].gun,7)
})
test('older campaigns stay on their original route and still require full squads', () => {
  const g = reload(newTale())
  assert.equal(g.tale!.founding,undefined)
  g.roster.slots.pop()
  assert.equal(decodeCheckpoint(JSON.stringify(g)),undefined)
})

for (const mode of ['Story', 'Captain', 'Coyote'] as const) test('Running on Fumes teaches a single railgun on ' + mode, () => {
  const g = win(originalOpening(9, mode), 0)
  const b = launch(g, 1)!.battle!
  const d = b.battery!.d
  assert.equal(b.cap, 0)
  assert.equal(b.enemies[0].cap, 0)
  assert.equal(b.ammo, 0)
  for (const slot of [1, 2, 3]) {
    gunOrder(b, slot, true)
    gunOrder(b, slot, false)
  }
  assert.ok(b.paused)
  assert.equal(d.fired, 0)
  assert.ok(d.locks.every(lock => !lock))
  aim(b, 2)
  gunOrder(b, 0, false)
  step(b, 1)
  assert.ok(b.enemies[0].rooms[2].out)
  assert.equal(outcome(b), '')
  gunOrder(b, 0, true)
  step(b, 20)
  assert.equal(outcome(b), 'won')
  assert.equal(d.fired, 2)
  assert.equal(b.hp, b.began.hp)
  assert.equal(b.enemies[0].hp, 0)

  const run = launch(g, 1)!.battle!
  run.paused = false
  step(run, 30, () => 0.9)
  assert.equal(outcome(run), 'won')
  assert.ok(run.enemies[0].hp > 0)

  const station = win(win(win(g, 1), 8), 2)
  dockOrder(station, 'patients')
  const next = launch(win(station, 3), 4)!.battle!
  assert.equal(next.cap, 2)
  assert.ok(next.watchPlan)
  gunOrder(next, 1, false)
  assert.equal(next.battery!.d.fired, 1)
})

test('Brack can kick the cell door to draw a guard, but only the power board opens it', () => {
  const t = launch(win(win(originalOpening(5, 'Captain'), 0), 1), 8)!.tactical!
  const [hask, brack] = t.units, door = cellDoor(t)
  hask.pos = door + (brack.pos > door ? -1 : 1) * (Math.abs(brack.pos - door) === 1 ? 1 : 32)
  assert.ok(!t.field!.open?.includes(door))
  assert.ok(canKnock(t))
  const before = JSON.stringify(t.sneak)
  knock(t)
  assert.notEqual(JSON.stringify(t.sneak), before)
  assert.ok(!canKnock(t), 'once a round')
  assert.equal(brack.held, true)
  hask.pos = t.objective + 1
  act(t, 'secure')
  assert.ok(!canKnock(t))
  assert.equal(t.wave, t.round + 3)
})
test('if Brack goes down on the way, Hask picks him up and carries him', () => {
  const t = launch(win(win(originalOpening(5, 'Captain'), 0), 1), 8)!.tactical!
  const [hask, brack] = t.units
  t.units.splice(2)
  hask.pos = t.objective + 1
  act(t, 'secure')
  brack.hp = 0
  t.carrier = -1
  t.objective = brack.pos
  hask.pos = brack.pos - 1
  t.selected = 0
  act(t, 'secure')
  assert.equal(t.carrier, 1)
  assert.ok(brack.gone)
  hask.ap = 2
  hask.pos = t.exit
  act(t, 'secure')
  assert.equal(result(t), 'won')
})
test('losing before Brack is out doesn’t count as Brack being hurt', () => {
  const g = win(win(originalOpening(5, 'Captain'), 0), 1), t = launch(g, 8)!.tactical!
  t.units[0].hp = 0
  assert.equal(result(t), 'lost')
  assert.deepEqual(settleSquad(g, t, false).map((l) => l.id), [1])
})
test('the dock is winnable by a squad that isn’t clever about it', () => {
  let won = 0
  for (let s = 0; s < 30; s++) won += Number(sortie(launch(win(win(originalOpening(s, 'Captain'), 0), 1), 8)!.tactical!, dice(s)) === 'won')
  assert.ok(won >= 24, String(won))
})

for (const [index, mode] of [[4,'Story'],[5,'Captain'],[6,'Coyote']] as const) {
  test('seven jobs, one crew member at a time, via contract ' + index, () => {
    let g = reload(newFounding(19, mode)), fights = 0
    const check = (leg: number, crew: number) => {
      g = reload(g)
      assert.equal(g.tale!.founding!.leg, leg)
      assert.equal(complementOf(g.tale!), crew)
      for (const tab of ['', 'ship', 'map'] as const) {
        const page = foundingPage(g, String, { ...start(), tab })
        assert.doesNotMatch(page, /undefined|NaN/)
      }
    }
    const fight = (i: number) => {
      fights++
      g = win(g, i)
    }
    const fly = (to: string, lanes: number, n = 0) => {
      const { day, credits } = g, fuel = g.tale!.fuel
      assert.ok(foundingPage(g, String, { ...start(), tab: 'map' }).includes('fit:fly-' + n))
      assert.equal(flyLocal(g, n)!.length, lanes + 1)
      g = reload(g)
      assert.equal(g.tale!.at, to)
      assert.equal(g.tale!.fuel, fuel - lanes)
      assert.equal(g.day, day + lanes + n)
      assert.equal(g.credits, credits + 75 * n)
    }
    check(0,2)
    fight(0)
    check(2,3)
    assert.equal(flyLocal(g, 0), undefined)
    fight(1)
    check(3,3)
    assert.equal(g.tale!.at,'emberley')
    fight(8)
    check(4,3)
    // Nobody comes aboard until you've gone to get them.
    welcome(g)
    check(4,3)
    fly('tannery', 1)
    welcome(g)
    check(5,4)
    assert.equal(g.tale!.founding!.scrap, 3)
    dockOrder(g,'answer')
    check(6,4)
    fly('emberley', 1)
    welcome(g)
    check(7,5)
    assert.equal(launch(g,12),undefined)
    dockOrder(g,index === 4 ? 'patients' : 'cargo')
    fly('stagnes', 2)
    assert.equal(launch(g,12)!.battle!.aim?.kind,'guard')
    settleFounding(g,12,false)
    check(7,5)
    fight(12)
    check(9,5)
    fly('reach', 2, index === 6 ? 1 : 0)
    fight(3)
    check(10,6)
    assert.equal(launch(g,index),undefined)
    fly('emberley', 1)
    assert.deepEqual(options(g.tale!.founding!),[4,5,6])
    fight(index)
    check(12,8)
    fly('reach', 1)
    fight(7)
    check(13,9)
    assert.equal(fights, 7)
    dockOrder(g,'call')
    g = reload(g)
    assert.equal(g.tale!.at,'reach')
    assert.equal(g.tale!.fuel,newTale().tale!.fuel)
    assert.ok(ringing(g.tale!))
  })
}

const artOf = (b: Beat) => 'caption' in b ? b.picture : 'panels' in b ? b.panels[b.shown].art : b.illustration

test('the pilot is a stranger and the quiet panels have accessible descriptions', () => {
  assert.doesNotMatch(yardIntro.flatMap(wordsOf).join(' '), /Sira|Munoz|favour/)
  assert.match(foundingScenes[1].flatMap(wordsOf).join(' '), /Mind the instruments/)
  const quiet = Object.values(foundingScenes).flat().filter(b => !wordsOf(b).length)
  assert.ok(quiet.length >= 5)
  for (const b of quiet) {
    const art = artOf(b)
    assert.ok(art && sceneAlt(art), art)
    const html = captionPage([],art,'Next',sceneAlt(art))
    assert.ok(html.includes('Next'))
    assert.doesNotMatch(html, /<p class="cap/)
  }
})

test('workshop and surgery scenes respect arrivals, choices and reloaded reading history', () => {
  const t = newFounding(33,'Story').tale!
  const next = (leg: number, care: string, port: string) => nextFoundingScene(leg, care, t.heard, port)
  assert.deepEqual([next(2,'','virilon')?.key, next(4,'','emberley')?.key],['founders-1','founders-4'])
  t.heard.push('founders-1','founders-4')
  assert.equal(next(2,'','virilon')?.key,'founders-2')
  assert.equal(next(4,'','emberley'),undefined)
  const engine = next(4,'','tannery')!
  assert.ok(engine.joins)
  assert.match(engine.beats.flatMap(wordsOf).join(' '),/Where did you get this engine.*Shut up a minute.*not taking her out without me/)
  assert.equal(next(6,'','tannery'),undefined)
  const ward = next(6,'','emberley')!
  assert.ok(ward.joins)
  assert.match(ward.beats.flatMap(wordsOf).join(' '), /How many beds/)
  assert.equal(next(7,'','emberley'),undefined)
  assert.equal(next(7,'cargo','emberley')?.key,'founders-stitches')
  assert.deepEqual([next(9,'cargo','stagnes')?.key, next(9,'cargo','reach')?.key],['founders-8','founders-9'])
  // Juno's lights and Juno herself are one scene, unless an older save's already seen the lights.
  const juno = next(12,'cargo','emberley')!
  assert.match(juno.beats.flatMap(wordsOf).join(' '),/That’s Juno.*signals officer.*One life sign/)
  t.heard.push('founders-11')
  assert.doesNotMatch(next(12,'cargo','emberley')!.beats.flatMap(wordsOf).join(' '),/That’s Juno/)
  t.heard.push('founders-12','founders-stitches')
  assert.equal(next(12,'cargo','reach'),undefined)
  assert.equal(nextFoundingScene(7,'cargo',JSON.parse(JSON.stringify(t)).heard,'emberley'),undefined)
})

test('the yard stays planetside until the ship clears the clouds', () => {
  const g = newFounding(83, 'Story')
  assert.doesNotMatch(foundingPage(g, String), /localSky|world-|crew-sira/)
  settleFounding(g, 0, true)
  assert.equal(nextFoundingScene(2, '', [], 'virilon')!.key, 'founders-1')
  const beats = foundingScenes[2]
  assert.deepEqual(beats.map(artOf),
    ['clamp-breaks', 'yard-launch', 'cloudbreak', 'first-orbit', 'first-window', 'crew-sira'])
  assert.deepEqual(beats.slice(0, 5).flatMap(wordsOf), [])
  assert.match(beats.flatMap(wordsOf).join(' '), /Emberley/)
})

