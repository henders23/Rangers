import type { Tale } from './tale.ts'
import { drawnFace, say, u, utter, type Speech } from './pages.ts'

// Who's asking, before anybody argues about how. The call comes up on the big
// screen on the bridge: a face, one line, what Brack says back, and the job.
export type Brief = {
  // Whoever's on the screen. Their portrait's in `faces`, in pages.ts.
  who: string
  asks: string
  back: string
  world: string
  job: string
  where: string
  pays: string
}
// Dovi's how they hear about work, until Halfway goes. After that it's the navies who ring.
export const briefs: Record<number, Brief> = {
  1: {
    who: 'Dovi, Sira’s cousin', asks: 'A broker wants the black box off a dead convoy. He won’t say why.', back: 'What’s he paying?',
    world: 'reach', job: 'Fetch the black box', where: 'The Shattered Reach', pays: '1,000 CR',
  },
  2: {
    who: 'Dovi, at Halfway', asks: 'There’s a beacon going off at Redline-9. Nobody’s paying. I did ask.', back: 'We’ll have a look anyway.',
    world: 'redline', job: 'Find who’s calling', where: 'Redline-9', pays: 'Nothing',
  },
  3: {
    who: 'Commander Vance, recorded', asks: 'Start at Listening Post 40. After that, you’ll believe me.', back: 'That’s all there is?',
    world: 'ridge', job: 'Find out what happened there', where: 'The Ridge', pays: 'Whatever’s left',
  },
  4: {
    who: 'Dovi, at Halfway', asks: 'Open that slate here. Nobody’ll listen in. I’ll put a cake in for you.', back: 'Don’t go to any trouble.',
    world: 'halfway', job: 'Get the slate open', where: 'Halfway', pays: 'Cake',
  },
  5: {
    who: 'Dovi, at Halfway', asks: 'Somebody’s paying every port on the courier lane to look the other way.', back: 'Then we’d better look.',
    world: 'lane', job: 'Stop what comes through', where: 'The courier lane', pays: 'Nobody’s said',
  },
  6: {
    who: 'Dovi, at Halfway', asks: 'You want both navies in one place? Tell them you’re dying.', back: 'We usually are.',
    world: 'anchor', job: 'See who turns up to watch', where: 'Anchor-Point', pays: '900 CR',
  },
  7: {
    who: 'Captain Rusk', asks: 'No one navy can stop those black ships. All three might. Try the Synths first.', back: 'They’ll want it in writing.',
    world: 'forge', job: 'Get the Synths on our side', where: 'The Star-Forge', pays: 'Nothing',
  },
  8: {
    who: 'Admiral Wray', asks: 'I’ll talk, Captain. Castigon Ring. Come quietly.', back: 'We’ve never managed it before.',
    world: 'ring', job: 'Get Wray on our side', where: 'Castigon Ring', pays: 'Nothing',
  },
  9: {
    who: 'Captain Rusk', asks: 'That’s two navies. The Krell are shooting at everybody. I’d like an escort.', back: 'I expect you would.',
    world: 'drift', job: 'Get the Krell on our side', where: 'The Citadel-Drift', pays: 'Nothing',
  },
}
const mark = (t: Tale) => 'brief.' + t.mission
// The call comes before the comic, and the comic before the council.
export const ringing = (t: Tale) => !t.news && t.step === 'table' && !!briefs[t.mission] && !t.heard.includes(mark(t))
export const takeCall = (t: Tale) => void (ringing(t) && t.heard.push(mark(t)))
export const picturesOf = (b: Brief) => ['bridge', 'world-' + b.world, drawnFace(b.who)!]

// The page is 1600 by 900. The bridge has a hole in it where the screen is.
export function briefPage(b: Brief, title: string, art: (name: string) => string, tools: string) {
  const [bridge, world, face] = picturesOf(b).map(art)
  // Brack's balloon sits a little lower than `say` thinks, so the tail stays behind a single line.
  const lines: Speech[] = [say(905, 50, 500, b.asks, [775, 330]), { ...say(600, 550, 360, b.back, [1080, 398]), at: [600, 570] }]
  return `<main class="sheet strip spoken whole brief"><div class="page">
    <section class="frame" style="left:${u(20)};top:${u(23)};width:${u(1560)};height:${u(854)}"><div class="wall">
      <img class="planet" src="${world}" alt=""><b class="place">${b.where}</b>
      <div class="caller"><img src="${face}" alt="${b.who}, on the big screen"><b>${b.who}</b></div><i></i>
      <img class="bridge" src="${bridge}" alt="Brack and Sira on the bridge, in front of the screen"></div></section>
    <div class="lines now" aria-live="polite">${lines.map(utter).join('')}</div>
    <section class="docket"><h1>${title}</h1><dl><div><dt>Job</dt><dd>${b.job}</dd></div><div><dt>Pays</dt><dd>${b.pays}</dd></div></dl><div class="openingTools">${tools}</div></section>
  </div></main>`
}
