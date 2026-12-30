import type { Beat, Line } from './pages.ts'
import type { Tale } from './tale.ts'
import { answering } from './strangers.ts'

// The same roll call drives the comic and the first salvo, including on a retry.
export function responders(t: Tale) {
  const calls: Line[] = []
  if (t.done.includes('tale-ash')) calls.push(['Kit', 'Tell Munoz I got the other engine working.'])
  if (t.done.includes('tale-call')) calls.push(['Post Nineteen', 'Any ship, any ship. Kestrel 9, how do you read me?'])
  if (t.choice === 'stayed') calls.push(['Redline-9', 'Nine of us on this channel, Captain. You got a minute and a half?'])
  // Older runs have only the surgeon’s entry in the flight log.
  if (t.heard.includes('ward-families') || t.watch?.pages.some(p =>
    p.title === 'The Surgeon' && p.text.includes('We took the families instead of the freight.'))) calls.push(['Hospital shuttle', 'You gave my boys a lift. We’ve got room for your wounded.'])
  if (t.done.includes('tale-bread')) calls.push(['The bread boats', 'We’ve brought the tins. You can keep the cake.'])
  if (t.done.includes('tale-lift')) calls.push(['Castigon dockers', 'Shaft Four here. All nineteen. We got a sitter.'])
  if (t.done.includes('tale-lamps')) calls.push(['Castigon mail', 'Express delivery for the big ugly one.'])
  if (t.watch?.hollis?.how === 'saved') calls.push(['Hollis', 'This is Hollis. Everybody who can hear me, keep left and follow Kestrel 9.'])
  calls.push(...answering(t))
  return calls
}

export const screenDelay = (t: Tale) => Math.min(3, responders(t).length)

export function civilianScreen(t: Tale): Beat[] {
  const calls = responders(t)
  if (!calls.length) return []
  const beats: Beat[] = []
  if (t.done.includes('tale-ash')) {
    const kit = calls.shift()!
    beats.push({ illustration: 'kits-tug', cast: ['Kit', 'Munoz'], lines: [
      kit, ['Munoz', 'Kit, that tug only had one engine.'], ['Kit', 'It did when you had it.'],
    ] })
  }
  while (calls.length) {
    const lines = calls.splice(0, 3)
    beats.push({ illustration: 'civilian-screen', cast: [lines[0][0], 9], lines })
  }
  const time = ['', 'one second', 'two seconds', 'three seconds'][screenDelay(t)]
  beats.push({ illustration: 'civilian-screen', cast: [9, 0], lines: [
    [9, 'They’re dropping foil across the sights. The pylons will be blind for ' + time + '.'],
    [0, 'Juno. Put them on with the admirals.'],
  ] })
  return beats
}
