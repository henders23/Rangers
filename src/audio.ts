import { railDelay, splitAt } from './duel/weight.ts'
import { deckShock, hullEffects, shipCues, type Perspective } from './duel/sound.ts'
import type { Event as ShotEvent } from './duel/combat.ts'
import { isFoley, room, samples, type Foley } from './foley.ts'
import { beds, scoring, type Bed, type BedName } from './soundscape.ts'
export { shipEffects } from './duel/sound.ts'

// One mixer for effects, narration and music. Browsers keep audio locked until
// the first click or key press, so requests made earlier start at that moment.
export const reports = ['breach-0', 'breach-1', 'breach-2'] as const
export const strikes = ['thud-0', 'thud-1', 'thud-2'] as const
export const effects = [
  ...reports, ...strikes,
  'airlock', 'transit', 'pierce', 'ricochet-chip', 'ricochet-spark',
  'blade-body', 'blade-metal', 'blade-machine', 'upgrade', 'training', 'repair',
  'ui-hover', 'ui-cancel', 'ui-denied',
  'confirm', 'boarding', 'step-dirt', 'step-heavy', 'step-heavy-dirt', 'hover',
  'reload-sniper', 'reload-pulse', 'reload-rotary', 'reload-railgun',
  ...hullEffects,
  'alert', 'armor', 'battery', 'blade', 'blast', 'click', 'collapse', 'defeat', 'door', 'heal', 'pulse', 'radio',
  'railgun', 'reload', 'ricochet', 'rifle', 'rotary', 'shield', 'sniper', 'step', 'victory', 'wreck',
] as const
export type Effect = (typeof effects)[number]
export const tracks = ['title', 'bridge', 'squad', 'ship', 'reckoning', 'map', 'ending'] as const
export type Track = (typeof tracks)[number]
// One entry for each of the crew, in the same order as the weapon table.
export const shots: ('rifle' | 'sniper' | 'pulse' | 'rotary' | 'railgun')[] = ['rifle', 'sniper', 'pulse', 'rotary', 'rifle', 'railgun', 'rifle', 'rifle', 'railgun', 'rifle', 'rotary', 'rotary']
// And for the guns you can buy, by where they are in the weapon table.
export const bought: Record<number, [(typeof shots)[number], number]> = {
  15: ['rifle', 0.86], 16: ['sniper', 0.94], 17: ['pulse', 1.15], 18: ['rotary', 0.92], 19: ['rifle', 1.12], 20: ['rotary', 1.16], 21: ['rifle', 0.92], 22: ['rifle', 0.78],
}
// Two people with the same gun shouldn't sound like one person.
export const pitch = [1, 1, 1, 1, 1.12, 1, 0.85, 1.2, 0.85, 1.06, 0.8, 0.9]

// The optional single-file build supplies a table of embedded recordings.
declare const RANGERS_AUDIO: Record<string, string> | undefined
const url = (name: string) => {
  const path = '/audio/' + name + '.mp3'
  return typeof RANGERS_AUDIO === 'undefined' ? path : RANGERS_AUDIO[path]
}

type Voice = { element: HTMLAudioElement; gain: GainNode; track: Track }
let context: AudioContext | undefined
// Effects go straight out, and by way of the room. Music goes through a filter that opens up when there's trouble.
let effectBus: GainNode, musicBus: GainNode, duck: GainNode, still: GainNode, bedBus: GainNode
let radioBus: GainNode, focusBus: GainNode, returnBus: GainNode
let ordnanceBus: BiquadFilterNode
let mood: BiquadFilterNode, swell: GainNode, echo: GainNode, walls: ConvolverNode, shell: BiquadFilterNode
let settings = { sound: true, volume: 60, music: 50, ambience: 60 }
let wanted: Track | '' = ''
let playing: Voice | undefined
let narration: AudioBufferSourceNode | undefined
let token = 0
const buffers = new Map<string, Promise<AudioBuffer | undefined>>()
const recent = new Map<string, number>()

// Decode while the ship profiles load. This context never plays anything.
// Starting 16 decodes at the first click can otherwise lose the first shot.
export function prime(preload: readonly Effect[]) {
  if (context || typeof OfflineAudioContext === 'undefined') return
  const decoder = new OfflineAudioContext(1, 1, 48000)
  for (const name of preload) load(name, decoder)
}

function load(name: string, ctx: BaseAudioContext = context!) {
  let pending = buffers.get(name)
  if (!pending && isFoley(name)) {
    const made = samples(name, 44100), buffer = ctx.createBuffer(1, made.length, 44100)
    buffer.copyToChannel(made, 0)
    buffers.set(name, (pending = Promise.resolve(buffer)))
  }
  if (!pending) {
    pending = fetch(url(name))
      .then((r) => r.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .catch(() => {
        // Retry a failed download the next time this sound is needed.
        buffers.delete(name)
        return undefined
      })
    buffers.set(name, pending)
  }
  return pending
}

function ramp(node: GainNode, value: number, seconds: number) {
  const now = context!.currentTime
  node.gain.cancelScheduledValues(now)
  node.gain.setValueAtTime(node.gain.value, now)
  node.gain.linearRampToValueAtTime(value, now + seconds)
}

const bedLevel = () => (settings.sound ? (settings.ambience / 100) ** 1.5 * 0.55 : 0)
const musicLevel = () => (settings.sound ? (settings.music / 100) ** 1.5 * 0.9 : 0)
export function configure(next: typeof settings) {
  settings = { sound: next.sound, volume: next.volume, music: next.music, ambience: next.ambience }
  if (!context) return
  const level = settings.sound ? (settings.volume / 100) ** 1.5 * 1.5 : 0
  ramp(effectBus, level, 0.05)
  ramp(radioBus, level, 0.05)
  // A convolver keeps ringing after its input goes silent. Mute its output too.
  ramp(returnBus, level ? 1 : 0, 0.045)
  ramp(musicBus, musicLevel(), 0.15)
  ramp(bedBus, bedLevel(), 0.15)
  score()
}

// Call from a user gesture. Later calls do nothing unless the browser
// suspended playback, for example after the laptop went to sleep.
export function unlock(preload: readonly Effect[] = effects) {
  if (!window.AudioContext) return
  if (!context) {
    context = new AudioContext()
    const limiter = context.createDynamicsCompressor()
    limiter.threshold.value = -9
    limiter.ratio.value = 8
    limiter.connect(context.destination)
    radioBus = context.createGain()
    radioBus.gain.value = 0
    radioBus.connect(limiter)
    focusBus = context.createGain()
    focusBus.connect(limiter)
    effectBus = context.createGain()
    ordnanceBus = context.createBiquadFilter()
    ordnanceBus.frequency.value = 20000
    ordnanceBus.Q.value = -3
    ordnanceBus.connect(effectBus)
    musicBus = context.createGain()
    duck = context.createGain()
    effectBus.gain.value = 0
    // Nothing is playing yet, so there's no need to ease the first beat in.
    musicBus.gain.value = musicLevel()
    still = context.createGain()
    bedBus = context.createGain()
    bedBus.gain.value = 0
    mood = context.createBiquadFilter()
    mood.frequency.value = 20000
    mood.Q.value = 0.3
    swell = context.createGain()
    // Everything out there passes through here. It's wide open, unless you're in a helmet.
    shell = context.createBiquadFilter()
    shell.frequency.value = 20000
    shell.Q.value = 0.3
    echo = context.createGain()
    echo.gain.value = 0
    walls = context.createConvolver()
    walls.normalize = false
    effectBus.connect(shell).connect(limiter)
    returnBus = context.createGain()
    shell.connect(echo).connect(walls).connect(returnBus).connect(limiter)
    musicBus.connect(mood).connect(swell).connect(duck).connect(still).connect(focusBus)
    bedBus.connect(still)
    configure(settings)
    surround()
    for (const name of preload) load(name)
  }
  if (context.state === 'suspended') context.resume().then(score, () => {})
}

// `far` is 0 in your ear and 1 at the other end of the building, or the other side of a wall.
export function play(name: Effect | Foley, { gain = 1, rate = 1, pan = 0, delay = 0, vary = 0.06, offset = 0, far = 0, background = false, ship = false } = {}) {
  if (!context || !settings.sound || !(background ? settings.ambience : settings.volume) || document.hidden) return
  // Merge duplicate debris in a salvo while preserving simultaneous
  // strikes on opposite sides of the battle.
  const key = (background ? 'bed-' : '') + name + Math.sign(pan)
  const now = performance.now() + delay * 1000
  if (Math.abs(now - (recent.get(key) ?? -Infinity)) < 45) return
  recent.set(key, now)
  const ctx = context
  const due = ctx.currentTime + delay
  load(name).then((buffer) => {
    if (!buffer || ctx.currentTime > due + 0.4) return
    const source = ctx.createBufferSource(),
      volume = ctx.createGain(),
      place = ctx.createStereoPanner()
    source.buffer = buffer
    source.playbackRate.value = rate * (1 + (Math.random() - 0.5) * vary * 2)
    volume.gain.value = gain
    place.pan.value = Math.max(-0.8, Math.min(0.8, pan))
    if (far > 0.05) {
      const air = ctx.createBiquadFilter()
      air.frequency.value = 16000 * 0.05 ** Math.min(1, far)
      air.Q.value = 0.3
      volume.gain.value = gain * (1 - 0.6 * Math.min(1, far))
      source.connect(air).connect(volume)
    } else source.connect(volume)
    const start = Math.max(due, ctx.currentTime)
    if (name === 'passBy') {
      place.pan.setValueAtTime(pan < 0 ? 0.55 : -0.55, start)
      place.pan.linearRampToValueAtTime(pan < 0 ? -0.8 : 0.8, start + 0.115)
    }
    volume.connect(place).connect(background ? bedBus : ship ? ordnanceBus : effectBus)
    if (!background && (name === 'blast' || name === 'hull-inside')) {
      // A close shock briefly masks the score and engines, never the radio.
      const g = focusBus.gain
      g.setTargetAtTime(0.58, start, 0.018)
      g.setTargetAtTime(1, start + 0.16, 0.24)
    }
    source.start(start, offset)
  })
}

// Radio chatter. One short line at a time, and never twice in a row from habit.
export type Bark = 'kill' | 'hurt' | 'down' | 'reload' | 'take' | 'execute'
const urgent: Bark[] = ['down', 'take', 'execute']
let quietUntil = 0
let alternate = false
export function bark(ranger: number, kind: Bark, delay = 0) {
  if (ranger < 0 || ranger >= shots.length || !context || !settings.sound || !settings.volume) return
  const now = performance.now()
  if (!urgent.includes(kind) && (now < quietUntil || Math.random() < 0.35)) return
  quietUntil = now + delay * 1000 + 4500
  let name: string = kind
  if (kind === 'kill') {
    alternate = !alternate
    if (alternate) name = 'kill2'
  }
  speak('voice' + ranger + '-' + name, delay)
}
let speaking = 0
function speak(name: string, delay: number) {
  if (!context || !settings.sound || !settings.volume || document.hidden) return
  const ctx = context
  const due = ctx.currentTime + delay
  load(name).then((buffer) => {
    if (!buffer || ctx.currentTime > due + 0.6) return
    const source = ctx.createBufferSource()
    const gain = ctx.createGain()
    gain.gain.value = 1.15
    source.buffer = buffer
    source.connect(gain).connect(radioBus)
    // The music steps back for a voice, unless the narrator's already made it.
    if (!narration) {
      speaking++
      setTimeout(() => {
        if (speaking && !narration) ramp(duck, 0.5, 0.1)
      }, Math.max(0, due - ctx.currentTime) * 1000)
      source.onended = () => {
        if (!--speaking && !narration) ramp(duck, 1, 0.5)
      }
    }
    source.start(Math.max(due, ctx.currentTime))
  })
}
export function preloadVoices(rangers: number[]) {
  if (context)
    for (const id of rangers)
      for (const kind of ['kill', 'kill2', 'hurt', 'down', 'reload', 'take', 'execute']) load('voice' + id + '-' + kind)
}

const overlap = 4
// The title song is cut to open on its first big hit and to close on a ringing
// chord, so it starts at full level and plays to the end before it repeats.
const uncut: Track[] = ['title']
// Where each one had got to. Coming back to the bridge shouldn't always mean the same eight bars.
const places = new Map<Track, { at: number; left: number }>()
function begin(track: Track, fade: number, back = false) {
  const ctx = context!
  const element = new Audio(url('music-' + track))
  element.preload = 'auto'
  const gain = ctx.createGain()
  gain.gain.value = 0
  ctx.createMediaElementSource(element).connect(gain).connect(musicBus)
  const voice = { element, gain, track }
  const whole = uncut.includes(track)
  // Other recordings end on a fade. Bring in the next pass underneath it.
  if (!whole)
    element.ontimeupdate = () => {
      if (playing === voice && element.duration - element.currentTime < overlap) {
        ramp(gain, 0, element.duration - element.currentTime)
        begin(track, overlap / 2)
      }
    }
  element.onended = () => {
    if (playing === voice) begin(track, 0)
    release(voice)
  }
  const was = places.get(track)
  if (back && !whole && was && performance.now() - was.left < 600000) element.currentTime = was.at
  element.play().catch(() => {
    if (playing === voice) playing = undefined
  })
  if (whole) gain.gain.value = 1
  else ramp(gain, 1, fade)
  playing = voice
}
function release(voice: Voice) {
  if (voice.element.duration - voice.element.currentTime > 20) places.set(voice.track, { at: voice.element.currentTime, left: performance.now() })
  else places.delete(voice.track)
  voice.element.pause()
  voice.element.ontimeupdate = null
  voice.element.removeAttribute('src')
  voice.gain.disconnect()
}
function score() {
  if (!context || context.state !== 'running') return
  const next = settings.sound && settings.music && !document.hidden ? wanted : ''
  if ((playing?.track ?? '') === next) return
  if (playing) {
    const old = playing
    playing = undefined
    // The title song's a big one. Get it out of the way of whatever's next.
    const out = old.track === 'title' ? 0.9 : 1.6
    ramp(old.gain, 0, out)
    setTimeout(() => release(old), out * 1000 + 100)
  }
  if (next) begin(next, next === 'reckoning' ? 1 : 2.2, true)
}
export function music(track: Track | '') {
  if (wanted === track) return
  wanted = track
  score()
}

// Narration lowers the score while the line plays. Starting another line or
// calling hush cuts the current one.
export function hush() {
  token++
  narration?.stop()
  narration = undefined
  if (context) ramp(duck, 1, 0.8)
}
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (!context) return
    if (document.hidden) context.suspend()
    else context.resume().then(score, () => {})
  })

// Short, unpitched mechanical sweeps under the existing recordings.
// Route through the effects bus so mute, volume and limiting still apply.
function pressure(ctx: AudioContext, delay: number, from: number, to: number, seconds: number, level: number) {
  const osc = ctx.createOscillator(), envelope = ctx.createGain()
  const start = ctx.currentTime + delay, end = start + seconds
  osc.frequency.setValueAtTime(from, start)
  osc.frequency.exponentialRampToValueAtTime(to, end)
  envelope.gain.setValueAtTime(0, start)
  envelope.gain.linearRampToValueAtTime(level, start + (to > from ? seconds * 0.88 : 0.018))
  envelope.gain.exponentialRampToValueAtTime(0.0001, end)
  osc.connect(envelope).connect(effectBus)
  osc.start(start)
  osc.stop(end)
}

// Two quiet locator pulses after the debris has cleared.
export function beacon() {
  if (!context || !settings.sound || !settings.volume || document.hidden) return
  for (const delay of [0,0.75]) pressure(context, delay, 930, 915, 0.17, 0.035)
}

// Preserve space for the first transient of a salvo. Following rounds
// within the same burst add texture without summing several full peaks.
let lastStrike = -Infinity
export function ordnance(event: ShotEvent, view: Perspective = 'kestrel') {
  if (!context || !settings.sound || !settings.volume || document.hidden) return
  const now = context.currentTime
  const shock = deckShock(event, view)
  if (shock) {
    const cutoff = ordnanceBus.frequency
    cutoff.cancelScheduledValues(now)
    cutoff.setValueAtTime(cutoff.value, now)
    cutoff.linearRampToValueAtTime(20000, now + 0.035)
    cutoff.exponentialRampToValueAtTime(850, now + 0.09)
    cutoff.setValueAtTime(850, now + 0.22)
    cutoff.exponentialRampToValueAtTime(20000, now + 0.72)
  }
  const strike = event.type === 'impact' && event.text !== 'Destroyed' && event.breach && !event.shot.miss
  const overlap = strike && now - lastStrike < 0.14
  if (strike) lastStrike = now
  const gain = overlap ? 0.46 : 0.8
  if (view === 'kestrel' && event.shot.friend === undefined) {
    if (event.text === 'Destroyed') pressure(context, splitAt, 103, 28, 2.1, 0.32)
    else if (event.type === 'shot' && (event.shot.formation === 'Fighters' || event.shot.formation === 'Bombers')) {
      if (event.shot.formation === 'Bombers') pressure(context, 0.23, 113, 42, 0.95, 0.12)
    } else if (event.type === 'shot' && event.shot.slot === 0) {
      pressure(context, 0, 145, 1250, railDelay, 0.042)
      pressure(context, railDelay, 120, 36, 0.9, event.shot.heavy ? 0.28 : 0.21)
    } else if (event.type === 'shot' && (event.shot.slot === 1 || event.shot.slot === 2)) {
      const salvo = event.shot.slot === 1
      pressure(context, 0, 125, 48, 0.58, salvo ? 0.12 : 0.16)
      pressure(context, salvo ? 0.19 : 0.2, 97, 32, 0.82, event.shot.heavy ? 0.21 : 0.11)
    } else if (strike) {
      pressure(context, 0, 95, 32, event.shot.slot === 2 ? 1.4 : 0.85, gain * (event.shot.enemy ? 0.34 : 0.19))
      // A higher pair of ringing hull modes carries the shock on small speakers.
      if (shock && !overlap) {
        pressure(context, 0.07, 181, 167, 1.5, 0.075)
        pressure(context, 0.14, 263, 241, 1.1, 0.038)
      }
    }
  }
  for (const cue of shipCues(event, view)) play(cue.name, { ...cue, ship: true, gain: cue.gain * gain })
}

// The place you're in: the odd sound in the distance, and the echo. Nothing plays continuously.
let scene: BedName | '' = '', heard: BedName | '' = '', nextNoise = 0, light = false
function reflections(at?: Bed) {
  if (!context) return
  if (!light && at?.echo) {
    const made = room(context.sampleRate, at.tail), buffer = context.createBuffer(1, made.length, context.sampleRate)
    buffer.copyToChannel(made, 0)
    walls.buffer = buffer
  }
  ramp(echo, light ? 0 : at?.echo ?? 0, 0.4)
}
function surround() {
  if (!context || heard === scene) return
  heard = scene
  const at: Bed | undefined = scene ? beds[scene] : undefined
  shell.frequency.setTargetAtTime(at?.muffled ? 420 : 20000, context.currentTime, 0.2)
  // The room costs a little work on every bang, so Laptop graphics goes without.
  reflections(at)
  if (at) nextNoise = performance.now() + at.gap[0] * 1000
}
export function ambience(name: BedName | '', laptop = false) {
  if (scene === name && light === laptop) return
  scene = name
  if (light !== laptop) {
    light = laptop
    if (heard && heard === scene) reflections(beds[heard])
  }
  surround()
}

// How worried to be. Called every frame, and does nothing on most of them.
let worry = -1, lastOne = false, thump = 0
export function tension(danger: number, last = false) {
  const now = performance.now()
  if (!context || context.state !== 'running') return
  const to = scoring(danger, last)
  if (Math.abs(danger - worry) > 0.02 || last !== lastOne) {
    worry = danger
    lastOne = last
    mood.frequency.setTargetAtTime(Math.min(20000, to.open), context.currentTime, last ? 0.3 : 0.9)
    swell.gain.setTargetAtTime(to.level, context.currentTime, last ? 0.3 : 0.9)
  }
  if (to.pulse > 0.05 && now > thump) {
    thump = now + 1000 / to.beat
    play('heart', { gain: 0.5 * to.pulse, vary: 0 })
  }
  if (heard && now > nextNoise && settings.ambience && !document.hidden) {
    const at: Bed = beds[heard], one = at.incidents[Math.floor(Math.random() * at.incidents.length)]
    nextNoise = now + (at.gap[0] + Math.random() * (at.gap[1] - at.gap[0])) * 1000
    play(one.name, { background: true, gain: one.gain * 3.4, rate: one.rate, pan: Math.random() * 1.6 - 0.8, far: 0.7, vary: 0.15 })
  }
}
// Something's just happened. Everything else stops for it, then comes back when it dares.
export function quiet(seconds = 1.2, depth = 0.08) {
  if (!context) return
  const now = context.currentTime, g = still.gain
  g.cancelScheduledValues(now)
  g.setValueAtTime(g.value, now)
  g.linearRampToValueAtTime(depth, now + 0.07)
  g.setValueAtTime(depth, now + 0.07 + seconds)
  g.linearRampToValueAtTime(1, now + 1.6 + seconds)
}
