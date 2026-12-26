import { views, type View } from './tacticalCamera.ts'
export const bindings = {
  fleet: 'KeyF',
  pause: 'Space',
  torpedo: 'KeyT',
  boarding: 'KeyB',
  damage: 'KeyD',
  evade: 'KeyV',
  watch: 'KeyY',
  end: 'Backspace',
  grenade: 'KeyG',
  break: 'KeyC',
  suppress: 'KeyP',
  melee: 'KeyM',
  guard: 'KeyR',
  ace: 'KeyX',
  call: 'KeyO',
  first: 'Digit1',
  second: 'Digit2',
  third: 'Digit3',
  fourth: 'Digit4',
}
export type Action = keyof typeof bindings
export const actions = Object.keys(bindings) as Action[]
export const labels: Record<Action, string> = {
  fleet: 'Fleet command',
  pause: 'Engage / pause',
  torpedo: 'Fire missile',
  boarding: 'Boarding',
  damage: 'Send repair crews',
  evade: 'Dodge a heavy salvo',
  watch: 'Overwatch',
  end: 'End turn',
  grenade: 'Grenade',
  break: 'Break cover',
  suppress: 'Suppress',
  melee: 'Melee',
  guard: 'Brace',
  ace: 'Signature move',
  call: 'Officer’s order',
  first: 'Ranger / gun 1',
  second: 'Ranger / gun 2',
  third: 'Ranger / gun 3',
  fourth: 'Ranger / gun 4',
}
export function defaults() {
  return {
    view: 'Tactical' as View,
    keys: { ...bindings },
    light: false,
    contrast: false,
    still: false,
    cinema: true,
    // Only cut to the camera when somebody goes down or something blows up.
    brief: true,
    // Stop the clock when a heavy salvo starts charging.
    warn: false,
    // Counts frames and writes down how the fights went, on this computer.
    test: false,
    sound: true,
    volume: 70,
    music: 55,
    ambience: 60,
    // Guided drills finished or waved away.
    ship: false,
    squad: false,
    // Which set of standard keys these settings were saved with.
    layout: 2,
  }
}
export type Options = ReturnType<typeof defaults>
const validCode = (key: string) => /^(Key[A-Z]|Digit[0-9]|Space|Backspace)$/.test(key)
export const keyLabel = (code: string) => code.replace(/^(Key|Digit)/, '')
export function rebind(p: Options, action: Action, code: string) {
  if (!validCode(code) || !actions.includes(action)) return false
  const clash = actions.find((k) => p.keys[k] === code)
  if (clash) p.keys[clash] = p.keys[action]
  p.keys[action] = code
  return true
}
export function parseOptions(raw: string | null) {
  const p = defaults()
  try {
    const data = JSON.parse(raw || 'null')
    if (!data) return p
    if (views.includes(data.view)) p.view = data.view
    for (const key of ['light', 'contrast', 'still', 'cinema', 'brief', 'warn', 'test', 'ship', 'squad'] as const)
      if (typeof data[key] === 'boolean') p[key] = data[key]
    const level = (n: unknown) => Number.isInteger(n) && Number(n) >= 0 && Number(n) <= 100
    // Settings saved before the soundtrack existed only covered synthesized
    // beeps, which started muted. Start those players with the new mix.
    if (level(data.music)) {
      p.music = data.music
      if (typeof data.sound === 'boolean') p.sound = data.sound
    }
    if (level(data.ambience)) p.ambience = data.ambience
    if (Number.isInteger(data.volume) && data.volume >= 0 && data.volume <= 100) p.volume = data.volume
    if (data.keys && typeof data.keys === 'object' && !data.keys.evade)
      data.keys.evade = ['KeyV', 'KeyX', 'KeyC', 'KeyZ', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'KeyQ', 'KeyR', 'KeyY']
        .find((code) => !Object.values(data.keys).includes(code))
    if (data.keys && typeof data.keys === 'object' && !data.keys.fourth)
      data.keys.fourth = Array.from({ length: 10 }, (_, i) => 'Digit' + ((4 + i) % 10))
        .find(code => !Object.values(data.keys).includes(code))
    // W, A, S, D, Q and E move the camera now. Anybody who never changed these three gets the new ones.
    if (data.layout !== 2 && data.keys && typeof data.keys === 'object')
      for (const [k, was] of [['watch', 'KeyW'], ['end', 'KeyE'], ['suppress', 'KeyS']] as const)
        if (data.keys[k] === was && !Object.values(data.keys).includes(bindings[k])) data.keys[k] = bindings[k]
    // Actions added since keep their own key unless the player’s already using it.
    for (const k of ['grenade', 'break', 'suppress', 'melee', 'guard', 'ace', 'call'] as const)
      if (data.keys && typeof data.keys === 'object' && !data.keys[k])
        data.keys[k] = [bindings[k], ...'GCSMRHJKLQXYZNOPUIA'].map((c) => (c.length > 1 ? c : 'Key' + c)).find((code) => !Object.values({ ...bindings, ...data.keys, [k]: '' }).includes(code))
    if (
      data.keys &&
      actions.every((k) => typeof data.keys[k] === 'string' && validCode(data.keys[k])) &&
      new Set(actions.map((k) => data.keys[k])).size === actions.length
    )
      for (const k of actions) p.keys[k] = data.keys[k]
  } catch {
    /* damaged preferences leave campaign saves intact */
  }
  return p
}
const store = 'rangers-options'
export function preferences() {
  try {
    return parseOptions(localStorage.getItem(store))
  } catch {
    return defaults()
  }
}
export function persist(p: Options) {
  try {
    localStorage.setItem(store, JSON.stringify(p))
  } catch {
    /* session settings still apply */
  }
}
