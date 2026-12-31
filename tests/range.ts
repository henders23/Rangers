import { setPieces, type StoryPlan } from '../src/operations.ts'
import { decks } from '../src/tale.ts'

// A small plain yard to try one rule at a time on. It isn't in the game.
export const range = 'tale-range'
Object.assign(setPieces, {
  range: {
    ranks: { d: 'Bulwark' }, coat: 0xb06a26,
    crew: { Marauder: 'Breaker', Captain: 'Shop steward', Gunner: 'Breaker’s mate', Bulwark: 'Breaker with a door' },
    mode: 'sabotage', title: 'Scrap Rights', name: 'Breaker’s Dock', site: 'hangar', force: 'human',
    reward: 0, lofts: [[0, 8, 15, 11]], flights: [[1, 6, 'down'], [14, 6, 'down']], briefing: '', report: '', tier: 0.2, alone: true,
    twice: { press: 'Cut clamp', goal: 'Cut clamp', then: 'She floats off in', help: 'Cut both gold clamps, each from its own level. Cyan stairs lead up.' },
    rows: [
      'E..1....C.......',
      '.2...C......C.a.',
      '..3.......C.....',
      '.4.C        ..*C',
      '....        ....',
      '.C..        C.b.',
      '...C        ....',
      '......C..C......',
      '..C....CC....C..',
      '.....c.....X....',
      '..C...C!C...d.C.',
      '................',
    ],
  },
})
decks[range] = 'range' as StoryPlan
