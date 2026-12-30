import type { Campaign } from './campaign.ts'
import { maxHull } from './campaign.ts'
import { ink } from './watch.ts'
import { profiles, recovery } from './roster.ts'

export function messArt(g: Campaign) {
  const t = g.tale!
  if (g.hull < maxHull(g) * 0.6) return 'mess-hit'
  return t.heard.includes('cutting') || t.mission >= 4 || t.watch?.bonds.length || t.heard.some(s => s.startsWith('draughts.')) ? 'mess-home' : 'mess'
}

const rules = {
  touch: 'Touch it and you have to move it.',
  tea: 'Anything goes while the kettle’s boiling.',
}
export function ruleOf(g: Campaign) {
  return (['touch', 'tea'] as const).find(key => g.tale!.heard.includes('draughts.' + key))
}

// A game can wait for either player. No clock runs while they are away.
export function draughts(g: Campaign) {
  const t = g.tale, m = t?.watch
  if (!t || !m || t.step !== 'home' || t.news || t.trip || t.mission >= 12 || t.heard.includes('draughts.done')) return
  if ([1, 2].some(id => t.lost.includes(id) || m.prisoner === id || recovery(g, id))) return
  const rule = ruleOf(g)
  if (!rule) return {
    title: 'House rules', text: 'Teller’s marked out a board on the mess table. Hask moves a washer back a square.\n“Captain. They’ve done it again.”\n“I was showing you where it had been.”',
    choices: Object.entries(rules),
  }
  const rematch = t.heard.includes('draughts.rematch')
  // Compress the pauses only when a late save is running out of homecomings.
  if (t.heard.includes('draughts.day.' + t.mission) && t.mission < (rematch ? 11 : 10)) return
  if (!rematch) return {
    title: 'Best of three',
    text: rule === 'tea'
      ? 'The kettle has been boiling for forty minutes. Teller is down to one washer.\n“Hask. Where’s the rest of my army?”\n“Check your apron.”'
      : 'Hask has been standing perfectly still for an hour.\n“Captain, would you mind moving my hand?”\nTeller looks up. “That’s still touching it.”',
    choices: [['rematch', 'Give them the spare key to the mess.']],
  }
  const save = m.rescuer
  const rescue = save && [save.from, save.to].sort().join() === '1,2'
  const start = rescue ? 'Neither of them mentions the hit one took for the other. Teller quietly gives Hask the first move.' :
    m.bonds.includes('1:2') ? 'They’ve played every night since they first watched each other’s backs.' :
    'The score stands at sixty-one each.'
  return {
    title: 'The last move',
    text: start + '\nTeller’s drilled tiny holes in the board. Hask has put a peg in every piece.\n“So we can finish if we get hit?”\n“So we can finish when we get back.”',
    choices: [['done', 'Bolt the board to the table.']],
  }
}

export function playDraughts(g: Campaign, action: string) {
  const scene = draughts(g)
  const choice = scene?.choices.find(([key]) => key === action)
  if (!scene || !choice) return false
  const t = g.tale!
  t.heard.push('draughts.' + action)
  const today = 'draughts.day.' + t.mission
  if (!t.heard.includes(today)) t.heard.push(today)
  ink(g, 'mess-game', scene.title, scene.text.replaceAll('\n', ' ') + ' Brack · ' + choice[1])
  return true
}

// The same objects stay in place while the stories behind them change.
export function details(g: Campaign) {
  const t = g.tale!, m = t.watch!, art = messArt(g)
  if (art === 'mess-hit') return [
    ['The mattress', 'Someone’s sewn a handle on the mattress so we can get it out quickly. Munoz has cut it off again.'],
    ['The blue mug', 'It went the length of the table without breaking. The wall it hit will need a new panel.'],
    ['The light', g.hull < maxHull(g) * 0.35 ? 'Both compartments are leaking. I can hear the air going out between the beats of the alarm.' : 'Under the red lamp it’s impossible to tell how strong the tea is. By the time you find out it’s too late.'],
  ]
  if (art === 'mess') return [
    ['The coats', 'Three different uniforms. Same place on the sleeve where somebody’s taken a badge off.'],
    ['The table', 'It’s bolted down. The benches aren’t. There’s a good deal of sliding about at breakfast.'],
    ['The kettle', 'There’s a little dent in the lid. The maker guaranteed it for twenty years. That was before the war.'],
  ]
  const missing = m.prisoner >= 0 ? m.prisoner : t.lost.at(-1)
  return [
    ['Photographs', t.heard.includes('dock.reply') ? (t.heard.includes('dock.private')
      ? 'Between two holiday snaps there’s a photograph of a kitchen door. Juno keeps the original in a tape box.'
      : 'Juno’s pegged up the faces that go with the names. There’s a second length of string ready.') :
      'We had to take two pictures. One of us had to hold the camera. Nobody wanted to leave anybody out.'],
    ['The mugs', (t.heard.includes('cutting') ? 'The tomato cutting lives between the mugs. ' : '') + (missing !== undefined ? 'The one at the end is for ' + profiles[missing].name + '. It still gets washed up with the others.' :
      'The red one’s for tea. The blue one’s for cleaning paintbrushes. I’ve asked them to write it down.')],
    ['The board', t.heard.includes('draughts.done') ? 'The board is bolted down now. They left the last game exactly one move from a draw.' :
      ruleOf(g) && [1, 2].some((id) => t.lost.includes(id)) ? 'It’s half way through a game. Everybody eats round it.' :
      ruleOf(g) === 'tea' ? 'The kettle’s on a long lead now. Teller can switch it off without taking his eyes off the board.' :
      ruleOf(g) === 'touch' ? 'Hask has asked whether a sleeve counts as touching. I’ve referred it to the Admiralty.' :
      'Somebody’s filed the sharp edges off the washers. The board’s waiting for two players.'],
  ]
}
