import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync } from 'node:fs'
import { activeStories, answerStory, phase, stories, sharedVictory, pairing } from '../src/crewStories.ts'
import { comeHome, jobs, land, newTale, signOn } from '../src/tale.ts'
import { shipbook } from '../src/shipbook.ts'
import { pageOf, view } from './look.ts'
import { sceneAlt } from '../src/sceneArt.ts'
import { bondKey } from '../src/watch.ts'
import { decodeCheckpoint } from '../src/save.ts'
import { jobAt, drawn } from '../src/starmap.ts'

function home(mission = 1) {
  const g = newTale(1, 'Captain')
  Object.assign(g.tale!, { step: 'home', box: 'sold', mission })
  signOn(g)
  return g
}

stories.forEach((a, n) => test(a.title + ' · both decisions and their consequences', () => {
  for (const [i, path] of a.paths.entries()) {
    const g = home(n + 1), t = g.tale!, screen = 'story-' + a.job
    assert.equal(jobs(g).some(j => j.id === a.job), !a.loose)
    assert.ok(sceneAlt(a.art) && existsSync(new URL('../public/comic/' + a.art + '.webp',import.meta.url)))
    if (!a.loose) {
      assert.ok(drawn(t).includes(jobAt[a.job]))
      assert.ok(shipbook(g, screen, String).includes('storyMap'))
      assert.equal(answerStory(g, screen, String(i)), false)
      t.done.push(a.job)
    }
    assert.equal(phase(g,a),'choice')
    assert.equal(activeStories(g)[0],a)
    assert.ok(shipbook(g, screen, String).includes(path.reply))
    assert.ok(answerStory(g, screen, String(i)))
    assert.equal(t.keepsakes.includes(a.who), !!a.loose, 'the ones without a job give you what the job did')
    assert.equal(answerStory(g, screen, String(1-i)), false)
    assert.equal(answerStory(g, screen, 'read'), false)
    t.mission++
    assert.equal(phase(g,a),'reply')
    assert.ok(shipbook(g,screen,String).includes(path.later))
    assert.ok(answerStory(g, screen, 'read'))
    assert.equal(answerStory(g, screen, 'read'), false)
    assert.ok(view(g, { who: pageOf(a.who), fold: 'file' }).includes(path.item))
    assert.equal(t.watch!.pages.length, 2)
    t.mission = 12
    t.lost = [path.friend]
    assert.ok(shipbook(g, 'book', String).includes(path.item))
  }
}))

test('a real Ward Nine victory unlocks a decision, then a shared victory earns trust once', () => {
  const g = home(), a = stories[0]
  comeHome(g,a.job,true,{tactical:land(g,a.job)})
  assert.equal(phase(g,a),undefined)
  delete g.tale!.news
  assert.ok(answerStory(g, 'story-tale-ward', '0'))
  const saved = decodeCheckpoint(JSON.stringify(g))!
  const t = saved.tale!, m = t.watch!
  assert.equal(phase(saved,a),'wait')
  const key = bondKey(2,3)
  assert.equal(pairing(saved,[0,1,3]).length,0)
  const battle = land(saved,'tale-scrap',[0,1,2,3])
  const grist = battle.units.find(u => !u.hostile && u.id === 3)!
  grist.hp = 0
  sharedVictory(saved,battle)
  assert.ok(!m.bonds.includes(key))
  grist.hp = 3
  comeHome(saved,'tale-scrap', true, { tactical: battle })
  sharedVictory(saved,battle)
  assert.equal(m.bonds.filter(k => k === key).length,1)
})

test('Sira’s reward requires a space victory and pays once', () => {
  for (const option of ['0','1']) {
    const g = home(7), start = g.credits
    g.tale!.done.push('tale-pilgrims')
    assert.ok(answerStory(g,'story-tale-pilgrims',option))
    sharedVictory(g)
    assert.equal(g.credits,start)
    sharedVictory(g,undefined,true)
    sharedVictory(g,undefined,true)
    assert.equal(g.credits, start + (option === '0' ? 150 : 0))
    assert.equal(g.tale!.watch!.assistance,option === '0' ? 0 : 1)
  }
})

test('a story without a job comes up for two weeks and then it’s gone', () => {
  for (const [n, a] of stories.entries()) if (a.loose) {
    assert.equal(phase(home(n + 2), a), 'choice')
    assert.equal(phase(home(n + 3), a), undefined)
  }
})

test('missed jobs stay missed, absent crew wait and old saves can finish before the finale', () => {
  const g = home(11), t = g.tale!, a = stories[0]
  assert.equal(activeStories(g).length,0)
  t.done.push(a.job)
  t.watch!.prisoner = 3
  assert.equal(phase(g,a),'away')
  assert.equal(answerStory(g,'story-tale-ward','1'),false)
  t.watch!.prisoner = -1
  assert.ok(answerStory(g,'story-tale-ward','1'))
  assert.ok(answerStory(g,'story-tale-ward','read'))
})
