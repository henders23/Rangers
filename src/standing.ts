import { responders } from './responders.ts'
import type { Tale } from './tale.ts'

// The same people who tell the story on the lanes answer the final call.
// Derive it on demand so an old save carries its history forward.
export function wordOnTheLanes(t: Tale) {
  const calls = responders(t)
  if (!calls.length) return
  const source = t.done.includes('tale-lift') ? 'the Shaft Four lads'
    : t.done.includes('tale-bread') ? 'the bread boats'
    : t.done.includes('tale-call') ? 'Post Nineteen'
    : t.done.includes('tale-ash') ? 'the survivors on Level Four'
    : t.done.includes('tale-lamps') ? 'the mail pilots'
    : t.choice === 'stayed' ? 'the nine from Redline'
    : 'the hospital shuttle'
  return { source, witnesses: calls.length }
}

export function raiderHail(t: Tale) {
  if (t.mission < 7 || t.heard.includes('lane.grace')) return
  const word = wordOnTheLanes(t)
  if (word && word.witnesses >= 2)
    return 'Hold it. Those are the Coyotes. I heard about them from ' + word.source + '. Let ’em through.'
}
