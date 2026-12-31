import type { Campaign } from './campaign.ts'
import { profiles } from './roster.ts'
import type { Tactical } from './tactics.ts'
import { bondKey, ink } from './watch.ts'

type Path = { reply: string; friend: number; later: string; item: string }
type Arc = {
  // The job it comes out of. Some have no job on the map, and just come up: `loose`.
  loose?: true
  job: string; who: number; title: string; art: string
  ask: string; dilemma: string; paths: [Path, Path]
}
// One invitation per homecoming, in order. Stored identifiers use the job, never the array index.
export const stories: Arc[] = [
  {
    loose: true, job: 'tale-ward', who: 3, title: 'Four hundred and seven', art: 'crew-grist',
    ask: '“There is a gap in my ward book. I do not know whether I sent her home or buried her.”',
    dilemma: 'Grist’s old ward has sent it the ward book. Private 407 survived. Her discharge slip is folded into the spine. “She has written to ask whether the man in the next bed survived too. He did not. I have his last words.”',
    paths: [
      { reply: 'Ask Teller to help you write back.', friend: 2, later: 'Three drafts. In the end Teller wrote what he’d had for breakfast. “I wanted to know he’d eaten,” came the reply.', item: 'A letter folded into the spine of the ward book.' },
      { reply: 'Find his family with Hask first.', friend: 1, later: 'Hask found his sister on the other side of the line. She knew Private 407. They’d been writing to each other for six years.', item: 'Two addresses on opposite sides of the same envelope.' },
    ],
  },
  {
    job: 'tale-vow', who: 1, title: 'The other signature', art: 'crew-hask',
    ask: '“Orrun gave the order. I fired. I’d like to hear which part he remembers.”',
    dilemma: '“I thought seeing Orrun would settle it.” Hask unpicks the hem of the flag. Inside is a list of the people who fired. “Mine is the first name. Shall I read it out?”',
    paths: [
      { reply: 'Go on record together. I’ll give my name too.', friend: 0, later: 'The first message back asked for the names of the people behind the wall. Brack and Hask have started a second list.', item: 'A list in two hands, still unfinished.' },
      { reply: 'Let Grist take it to the families first.', friend: 3, later: 'One family sent back the flag. They had unpicked the regiment and stitched in their daughter’s name. Grist held the cloth while Hask did the next one.', item: 'A name in blue thread where the regiment used to be.' },
    ],
  },
  {
    loose: true, job: 'tale-kit', who: 2, title: 'The last patient', art: 'crew-teller',
    ask: '“Six years in a cold box. My brother told him he’d be back in ten minutes.”',
    dilemma: 'Teller’s brother left his last patient in a cold box, six years ago. He’s aboard now, and awake. He keeps asking for Teller’s brother. “I can tell him how my brother died. I’m less sure I can tell him why I stopped looking.”',
    paths: [
      { reply: 'Take Hask in with you. Tell him everything.', friend: 1, later: 'Hask stayed until morning. “He was furious,” Teller said. “Good. For six years I’ve had to do both halves of that argument.”', item: 'A bedside chair with an extra brace for Krell armour.' },
      { reply: 'Let Dutch take the shift. Write it down for him.', friend: 6, later: 'He sent the letter back with corrections. Dutch read them aloud. By the third page Teller was laughing. Apparently the jokes had been much worse.', item: 'A letter corrected in green hospital pencil.' },
    ],
  },
  {
    loose: true, job: 'tale-forty', who: 10, title: 'Paid in full', art: 'crew-moth',
    ask: '“Pike still has my name in his little book. Forty credits and I get it back.”',
    dilemma: 'Moth owed a raider called Pike forty credits. He’s been to pay it. There are six other names on the back of the receipt, all younger than him. “That’s how he gets you. First meal’s free. Second one takes a year.”',
    paths: [
      { reply: 'Put Moth in charge of getting them out with Dutch.', friend: 6, later: 'Dutch opened the lock. Moth stood outside and told them they could leave. He had to say it six times before anyone moved.', item: 'Six little brass keys sewn into the lining of a hat.' },
      { reply: 'Have Moth and Brack offer them paid work.', friend: 0, later: 'Six applications arrived in the same handwriting. Moth taught them to sign their own names before he let Brack countersign a thing.', item: 'A pay book with six thumbprints on the first page.' },
    ],
  },
  {
    loose: true, job: 'tale-first', who: 6, title: 'Number two', art: 'crew-dutch',
    ask: '“The first mine I laid is still out there. I remember the click it made.”',
    dilemma: 'Dutch went back for the first mine she ever laid. Inside it is a copy of the factory pattern. “All mine are safe now. They built another eight thousand. I can tell a ship how to get past them. So could anyone listening.”',
    paths: [
      { reply: 'Broadcast the pattern with Grist. Everyone gets through.', friend: 3, later: 'The first ship to use the gap was a gunboat. The second was a hospital tender. Grist sat beside Dutch until the third came through.', item: 'Three ships marked on a mine casing.' },
      { reply: 'Teach Moth. Get pilots through one at a time.', friend: 10, later: 'The boy got his first freighter across unaided. Dutch has taken the earphones off for the first time in two days. The queue is still growing.', item: 'A second headset made to fit Moth.' },
    ],
  },
  {
    job: 'tale-call', who: 0, title: 'Carbon copy', art: 'crew-brack',
    ask: '“Somebody’s using Post Forty’s code. Last time I switched them off.”',
    dilemma: 'A carbon copy came back with the survivor. The day Vance signed my death report, he signed his command allowance over to a widow’s fund.',
    paths: [
      { reply: 'Have Teller send the families the whole file.', friend: 2, later: 'A family sent back one page. They’d circled my signature on the silence order. Teller put a chair beside me and waited while I rang them.', item: 'An old order with a circle round my name.' },
      { reply: 'Ask Hask to help return the money anonymously.', friend: 1, later: 'The fund sent us a receipt addressed to the late Captain Brack. Hask read it twice. “You’re a very expensive dead man.”', item: 'A receipt made out to a dead man.' },
    ],
  },
  {
    job: 'tale-pilgrims', who: 4, title: 'A berth home', art: 'crew-sira',
    ask: '“There’s a Krell message under Clement’s hymn. Keep their radios intact long enough for me to get the rest.”',
    dilemma: '“Home. A berth, my old name and a pardon. All they want is our next course.” Sira lays a finger on the chart. “There’s an empty lane we could give them. It passes my sister’s station.”',
    paths: [
      { reply: 'Send the decoy. Warn your sister first.', friend: 9, later: 'The patrol followed the false course. Sira’s sister got the warning and cleared the station. “She says I can come home. She’d prefer I walked.”', item: 'A chart with a long way round drawn in lilac.' },
      { reply: 'Send our refusal in the clear. Sign my name.', friend: 0, later: 'Three pilots broke radio silence to sign beneath Brack. Then a fourth. Sira played the fourth one twice. “That’s my sister.”', item: 'A pardon with four signatures on the back.' },
    ],
  },
  {
    loose: true, job: 'tale-mum', who: 12, title: 'Room for one more', art: 'crew-yale',
    ask: '“Mum’s on Level Nine. She’ll have everyone on the landing in her flat by now.”',
    dilemma: 'Yale’s mother has been offered one berth out. She’s put the boy from next door on the list instead. “She always does this. She did it for me.”',
    paths: [
      { reply: 'Respect her choice. Send Moth to meet the boy.', friend: 10, later: 'Moth gave the boy his hat. Yale’s mother called to ask whether he’d eaten. Both boys answered at once.', item: 'A photograph of two boys sharing one hat.' },
      { reply: 'Ask Dutch to strip out a second seat in the launch.', friend: 6, later: 'They came up together with a bag of onions. Dutch sacrificed her tool chest. Yale has spent three evenings making her another one.', item: 'A cutting list for a very large toolbox.' },
    ],
  },
]

const key = (a: Arc) => 'crew.' + a.job + '.'
export function chosenPath(g: Campaign, a: Arc) {
  return a.paths.find((_, i) => g.tale!.heard.includes(key(a) + i))
}
export const storyFor = (screen: string) => stories.find(a => screen === 'story-' + a.job)
const absent = (g: Campaign, id: number) => {
  const t = g.tale!
  return t.lost.includes(id) || t.watch?.prisoner === id || (id === 3 && t.pact === 'lent' && t.mission < 9)
}
export function phase(g: Campaign, a: Arc) {
  const t = g.tale!, first = stories.indexOf(a) + 1
  if (!t.watch || t.step !== 'home' || t.news || t.trip || t.mission < first || t.mission >= 12) return
  const path = chosenPath(g, a)
  if (path && t.heard.includes(key(a) + 'read')) return 'kept'
  // One that isn't a job comes up in its own week or the week after. Then it's too late to ask.
  const ready = t.done.includes(a.job) || !!path || (a.loose && t.mission <= first + 1)
  if (!ready && t.mission !== first) return
  if (absent(g, a.who)) return 'away'
  if (!ready) return t.mission === first ? 'job' : undefined
  if (!path) return 'choice'
  if (t.mission < 11 && t.heard.includes(key(a) + 'day.' + t.mission)) return 'wait'
  return absent(g, path.friend) ? 'away' : 'reply'
}
export function activeStories(g: Campaign) {
  const order = ['choice', 'reply', 'job', 'wait', 'away', 'kept']
  return stories.filter(a => phase(g,a)).sort((a,b) => order.indexOf(phase(g,a)!) - order.indexOf(phase(g,b)!) || stories.indexOf(b) - stories.indexOf(a))
}
export const nameOf = (id: number) => profiles[id].name
export function benefit(g: Campaign, a: Arc, path: Path) {
  if (a.who === 4 && g.tale!.heard.includes('crew.escort')) return 'Patrol evaded · see the flight log.'
  if (a.who === 4) return path.friend === 9 ? 'Divert the patrol · 150 CR salvage after the next space job victory.' : 'Allied pilots · one tug assist after the next space job victory.'
  const pair = nameOf(a.who) + ' and ' + nameOf(path.friend)
  return g.tale!.watch!.bonds.includes(bondKey(a.who,path.friend)) ? pair + ' already trust each other.' :
    'Bring ' + pair + ' home standing from the same boarding victory to earn their bond.'
}
export function answerStory(g: Campaign, screen: string, action: string) {
  const a = storyFor(screen)
  if (!a) return false
  const state = phase(g, a), t = g.tale!
  if (state === 'choice' && (action === '0' || action === '1')) {
    const path = a.paths[Number(action)]
    t.heard.push(key(a) + action, key(a) + 'day.' + t.mission)
    // What they've each got at the bottom of their locker.
    if (a.loose && !t.keepsakes.includes(a.who)) t.keepsakes.push(a.who)
    ink(g, a.art, nameOf(a.who) + ' · ' + a.title, a.dilemma + ' ' + path.reply)
    return true
  }
  if (state === 'reply' && action === 'read') {
    const path = chosenPath(g, a)!
    t.heard.push(key(a) + 'read')
    ink(g, a.art, a.title + ' · Afterwards', path.later + ' ' + path.item)
    return true
  }
  return false
}
export function pairing(g: Campaign, team: number[]) {
  return stories.flatMap(a => {
    const path = chosenPath(g, a)
    if (!path || a.who === 4 || g.tale!.watch!.bonds.includes(bondKey(a.who,path.friend))) return []
    return [a.who,path.friend].every(n => team.includes(n)) ? [{ a, path }] : []
  })
}

// Called after ordinary field bonds have been settled, so the same pair can only earn one.
export function sharedVictory(g: Campaign, squad?: Tactical, ship = false) {
  const t = g.tale!, m = t.watch
  if (!m) return
  if (squad) {
    const survivors = squad.units.filter(u => !u.hostile && u.hp > 0).map(u => u.id)
    for (const {a,path} of pairing(g, survivors)) {
      const pair = bondKey(a.who,path.friend)
      if (m.bonds.includes(pair)) continue
      m.bonds.push(pair)
      ink(g, a.art, nameOf(a.who) + ' & ' + nameOf(path.friend), a.title + ' · Both walked back up the ramp. They cover each other now.')
    }
  }
  if (ship) {
    const sira = stories.find(a => a.who === 4)!, path = chosenPath(g,sira)
    if (!path || t.heard.includes('crew.escort')) return
    t.heard.push('crew.escort')
    if (path.friend === 9) g.credits += 150
    else m.assistance = 1
    ink(g, sira.art, 'A berth home', path.friend === 9 ? 'Salvage from the empty lane · 150 CR.' : 'One of the pilots sent a tug. One assist available.')
  }
}
