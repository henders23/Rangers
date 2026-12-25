import type { Campaign } from './campaign.ts'
import type { Tactical, Unit } from './tactics.ts'
import { distance, visible } from './tactics.ts'
import { profiles } from './roster.ts'
import { boarders } from './tale.ts'
import { bondKey, type Manifest } from './watch.ts'

export type Pledge = { from: number; to: number }
export type Patch = { mission: number; hull: number; job: string }
export function validHistory(m: Manifest) {
  const crew = (n: number) => Number.isInteger(n) && n >= 0 && n < profiles.length
  const pair = (p: Pledge) => !!p && crew(p.from) && crew(p.to) && p.from !== p.to && m.bonds.includes(bondKey(p.from, p.to))
  return (m.pledge === undefined || pair(m.pledge)) &&
    (m.rescuer === undefined || pair(m.rescuer)) &&
    (m.patches === undefined || (Array.isArray(m.patches) && m.patches.length <= 12 &&
      m.patches.every(p => p && Number.isInteger(p.mission) && p.mission > 0 && p.mission <= 12 &&
        Number.isInteger(p.hull) && p.hull > 0 && p.hull <= 190 && typeof p.job === 'string')))
}
export function partners(g: Campaign, from: number) {
  const t = g.tale!, m = t.watch!
  const crew = boarders(t).filter(i => i !== m.prisoner && !t.lost.includes(i))
  if (!crew.includes(from) || (t.mission === 12 && t.step === 'home')) return []
  return crew.filter(i => i !== from && m.bonds.includes(bondKey(i, from)))
}
export function pledge(g: Campaign, from: number, to: number) {
  if (!partners(g, from).includes(to)) return false
  const m = g.tale!.watch!
  if (m.pledge?.from === from && m.pledge.to === to) delete m.pledge
  else m.pledge = { from, to }
  return true
}
export function standBy(t: Tactical) {
  const p = t.detail?.pledge
  if (!p) return
  const member = (id: number) => t.units.find(u => !u.hostile && u.id === id)
  const friend = member(p.from), ward = member(p.to)
  if (!friend || !ward || friend.gone || ward.gone) return
  const close = distance(friend.pos, ward.pos, t.field) <= 2 && visible(t, friend.pos, ward.pos)
  return { friend, ward, ready: close && friend.hp > 3, text: friend.name + ' covers ' + ward.name +
    ' · ' + (friend.hp <= 3 ? 'needs 4 HP' : !close ? 'within 2 tiles and in sight' : 'will spend 3 HP to stop a fatal hit') }
}
export function intervene(t: Tactical, casualty: Unit) {
  const d = t.detail
  if (!d?.pledge || casualty.hostile || casualty.hp || casualty.id !== d.pledge.to) return
  const pair = standBy(t)
  if (!pair?.ready) return
  pair.friend.hp -= 3
  pair.friend.wounds++
  casualty.hp = 1
  d.intervened = d.pledge
  d.pledge = undefined
  t.cues.push({ kind: 'heal', actor: t.units.indexOf(pair.friend), target: t.units.indexOf(casualty) })
}
export function grudge(m: Manifest, id: number) {
  const q = m.quarrels?.findLast(q => q.who === id && q.end)
  return q?.word === 'go' && q.end === 'left' && !m.reconciled?.includes(id)
}

// Munoz dates the worst repair of each mission. The marks stay after repairs.
const notes = [
  '',
  'We used the lid off the tea tin. It held. We keep the tea in a pressure suit now.',
  'Found a little red handprint on the inside. Painted round it.',
  'Glass in the weld. Kept growing till I took it out with the sugar tongs.',
  'The plate came from a bread oven. At full thrust the whole deck smells of toast.',
  'Numbered the bolts so we’d know if any went missing. We’re missing number three.',
  'There was a dent on the inside as well. Nobody’s admitted to it.',
  'Forge steel. Too hard for the drill. I borrowed a bigger drill.',
  'One of the ring lights is still wired into it. It comes on at dusk on Castigon.',
  'Krell plate. There’s a name scratched on the back. I left it facing in.',
  'I put my ear to it and heard a tune. Sira was humming on the other side.',
  'A piece of the bow. Never thought I’d be fitting it back here.',
  'No paint left. Everybody signed it instead.',
]
export const repairNote = (patch: Patch) => notes[patch.mission]
