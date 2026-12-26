import type { Campaign } from './campaign.ts'
import { boarders } from './tale.ts'
import { ink } from './watch.ts'

// Normally one voluntary conversation per homecoming. The keys live alongside the other
// mess conversations so older saves and the second watch need no migration.
const accounts = [
  { id: 'radio', who: 9, art: 'directorate', title: 'Juno’s recording',
    text: '“East Dock. Listen under the gunfire. That little whistle, twice. We thought it was the Krell calling down fire. I gave the guns the bearing.”',
    next: 'Play it again, Juno.' },
  { id: 'ward', who: 3, art: 'synths', title: 'Grist’s ledger',
    text: '“Two whistles meant a stretcher was coming through. We ran out of stretchers. We used doors. I have the names of forty people who came in on doors that night.”',
    next: 'Keep that page open.' },
  { id: 'pilot', who: 4, art: 'krell', title: 'Sira’s passenger list',
    text: '“I flew forty people out of East Dock. Humans, Synths, Krell. Nobody could tell their families. I wasn’t supposed to be there. Put my flight log beside Grist’s book. See? They match.”',
    next: '' },
]
const replies = {
  open: 'Juno had to turn the gain down. Forty names went out on the open channel. By breakfast three navies were arguing about who else she ought to look for.',
  private: 'A woman sent a picture of a kitchen door. Forty little brass screws round the edge. “My dad was the last one you carried. He put it back up himself.”',
}

export function dockStory(g: Campaign) {
  const t = g.tale
  if (!t?.watch || t.step !== 'home' || t.news || t.trip || t.mission >= 12) return
  const route = (['open', 'private'] as const).find(key => t.heard.includes('dock.' + key))
  // Leave room for the reply before the finale, even on a late save.
  const today = 'dock.day.' + t.mission
  const account = accounts.find(a => !t.heard.includes('dock.' + a.id))
  const remaining = route ? 1 : account?.id === 'pilot' ? 2 : account?.id === 'ward' ? 3 : 4
  if (t.heard.includes(today) && remaining <= 11 - t.mission) return
  if (route) return t.heard.includes('dock.reply') ? undefined :
    { id: 'reply', who: 9, art: 'recruits', title: 'A reply from East Dock', text: replies[route], next: 'Put it in the log.' }
  if (!account || t.watch.prisoner === account.who || t.lost.includes(account.who)) return
  if (account.who === 3 && !boarders(t).includes(3)) return
  return account
}

export function hearDock(g: Campaign, choice: string) {
  const scene = dockStory(g)
  if (!scene) return false
  const send = scene.id === 'pilot'
  if (send ? choice !== 'open' && choice !== 'private' : choice !== scene.id) return false
  const t = g.tale!
  t.heard.push('dock.' + choice)
  const today = 'dock.day.' + t.mission
  if (!t.heard.includes(today)) t.heard.push(today)
  const note = !send ? '' : choice === 'open' ? ' Brack broadcast the names on all frequencies.' : ' Brack sent the list privately to the families.'
  ink(g, scene.art, 'East Dock · ' + scene.title, scene.text + note)
  return true
}
