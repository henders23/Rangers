import type { Campaign } from './campaign.ts'
import { fieldWidth, heightAt } from './battlefield.ts'
import { crowds, wayOut } from './berth.ts'
import { active, living, result, type Tactical, type Unit } from './tactics.ts'
import { ink } from './watch.ts'

// A market that's still open. Stand in among them and nobody can pick you out, and nobody in uniform will
// shoot into them either, until somebody tells them to. After that they're only people in the way.
export type Shoppers = {
  // Four of them to a tile, the same as anybody else who's in a crowd.
  groups: { pos: number; state: 'there' | 'away' | 'hurt' }[]
  // Where they'd run to.
  ways: number[]
  // The order's been given.
  fire: boolean
}
const each = 4
const dash = 3

export const stallholders = (spots: number[], ways: number[]): Shoppers => ({ groups: spots.map((pos) => ({ pos, state: 'there' })), ways, fire: false })
export const onFoot = (t: Tactical) => t.market?.groups.filter((g) => g.state === 'there') ?? []
const near = (t: Tactical, a: number, b: number) =>
  Math.abs(a % fieldWidth - b % fieldWidth) <= 1 && Math.abs(Math.floor(a / fieldWidth) - Math.floor(b / fieldWidth)) <= 1 && heightAt(t.field, a) === heightAt(t.field, b)
// On their feet and close enough to touch.
export const amongst = (t: Tactical, p: number) => onFoot(t).some((g) => near(t, g.pos, p))
// Nobody's told them they can, yet.
export const holdsFire = (t: Tactical, e: Unit, v: Unit) => e.hostile && !v.hostile && !!t.market && !t.market.fire && amongst(t, v.pos)
// Anybody a miss would hit instead.
export const behindThem = (t: Tactical, p: number) => onFoot(t).filter((g) => near(t, g.pos, p))

const people = (n: number) => ['Nobody', 'Four', 'Eight', 'Twelve', 'Sixteen', 'Twenty', 'Twenty-four', 'Twenty-eight', 'Thirty-two', 'Thirty-six'][n]
function hurt(g: Shoppers['groups'][number]) {
  g.state = 'hurt'
  return 'Four people hurt'
}
// A shot that missed whoever it was for.
export function wide(t: Tactical, p: number) {
  const g = behindThem(t, p)[0]
  return g ? hurt(g) : ''
}
export const caughtIn = (t: Tactical, cells: Iterable<number>) => {
  const hit = new Set(cells)
  return onFoot(t).filter((g) => hit.has(g.pos)).map(hurt)
}

export function openFire(t: Tactical) {
  if (!t.market || t.market.fire) return
  t.market.fire = true
  t.log += ' · Pell’s told them to fire through the crowd.'
}
// Every tile they'd cover at the end of this turn.
export function running(t: Tactical, g: Shoppers['groups'][number]) {
  if (!t.market?.fire || g.state !== 'there') return []
  return t.market.ways.map((to) => (to === g.pos ? [] : wayOut(t, g.pos, undefined, to))).filter((w) => !!w).sort((a, b) => a!.length - b!.length)[0]?.slice(0, dash) ?? []
}
export function scatter(t: Tactical) {
  if (!t.market?.fire) return
  for (const g of onFoot(t)) {
    const way = running(t, g), taken = (p: number) => t.units.some((u) => u.hp && !u.inbound && u.pos === p) || [...onFoot(t), ...crowds(t)].some((o) => o !== g && o.pos === p)
    while (way.length && !t.market.ways.includes(way.at(-1)!) && taken(way.at(-1)!)) way.pop()
    g.pos = way.at(-1) ?? g.pos
    if (t.market.ways.includes(g.pos)) g.state = 'away'
  }
}
export const canClear = (t: Tactical) => {
  const u = active(t)
  return !!t.market?.fire && !!u?.hp && !u.hostile && !!u.ap && amongst(t, u.pos) && !result(t)
}
export function clear(t: Tactical) {
  if (!canClear(t)) return false
  behindThem(t, active(t).pos)[0].state = 'away'
  return true
}
export const clearTip = 'Four people next to you get out of the market at once.'

export function marketText(t: Tactical) {
  const m = t.market
  if (!m) return
  const n = (s: string) => m.groups.filter((g) => g.state === s).length * each, down = n('hurt') ? ' · ' + n('hurt') + ' hurt' : ''
  if (!n('there')) return down ? 'Market’s empty' + down : 'Market’s empty · Nobody hurt'
  return 'Market · ' + n('there') + ' people' + down + (m.fire ? '<br>A miss next to them hits them' : t.sneak ? '<br>Stand next to them and you’re hidden' : '<br>Nobody will shoot into them, yet')
}
export function settleMarket(g: Campaign, t: Tactical | undefined, won: boolean) {
  if (!won || !t?.market) return
  const down = t.market.groups.filter((x) => x.state === 'hurt').length
  if (down) return ink(g, 'halfway', 'The market', people(down) + ' people were hurt in the market. Teller went back down the ramp with the big bag, and we waited.')
  g.credits += 200
  ink(g, 'halfway', 'The market', 'Nobody in the market got a scratch. Somebody had been round with a hat. It had 200 credits in it, and a bun.')
}
// Whether anybody's left who might shoot them.
export const minding = (t: Tactical) => !!t.market?.fire && onFoot(t).length > 0 && living(t, true).some((e) => !e.inbound)
