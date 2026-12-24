import { hullEffects, shipCues, type Perspective } from './duel/sound.ts'
import type { Event as ShotEvent } from './duel/combat.ts'
export { shipEffects } from './duel/sound.ts'

// One mixer for effects, narration and music. Browsers keep audio locked until
// the first click or key press, so requests made earlier start at that moment.
export const effects = [
  ...hullEffects,
  'alert', 'armor', 'battery', 'blade', 'blast', 'click', 'collapse', 'defeat', 'door', 'heal', 'pulse', 'radio',
  'railgun', 'reload', 'ricochet', 'rifle', 'rotary', 'shield', 'sniper', 'step', 'victory', 'wreck',
] as const
export type Effect = (typeof effects)[number]
export const tracks = ['title', 'bridge', 'squad', 'ship', 'reckoning'] as const
export type Track = (typeof tracks)[number]
// One entry for each of the crew, in the same order as the weapon table.
export const shots: Effect[] = ['rifle', 'sniper', 'pulse', 'rotary', 'rifle', 'railgun', 'rifle', 'rifle', 'railgun', 'rifle', 'rotary', 'rotary']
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
let effectBus: GainNode, musicBus: GainNode, duck: GainNode
let settings = { sound: true, volume: 60, music: 50 }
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

const musicLevel = () => (settings.sound ? (settings.music / 100) ** 1.5 * 0.9 : 0)
export function configure(next: typeof settings) {
  settings = { sound: next.sound, volume: next.volume, music: next.music }
  if (!context) return
  ramp(effectBus, settings.sound ? (settings.volume / 100) ** 1.5 * 1.5 : 0, 0.05)
  ramp(musicBus, musicLevel(), 0.15)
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
    effectBus = context.createGain()
    musicBus = context.createGain()
    duck = context.createGain()
    effectBus.gain.value = 0
    // Nothing is playing yet, so there's no need to ease the first beat in.
    musicBus.gain.value = musicLevel()
    effectBus.connect(limiter)
    musicBus.connect(duck).connect(limiter)
    configure(settings)
    for (const name of preload) load(name)
  }
  if (context.state === 'suspended') context.resume().then(score, () => {})
}

export function play(name: Effect, { gain = 1, rate = 1, pan = 0, delay = 0, vary = 0.06, offset = 0 } = {}) {
  if (!context || !settings.sound || !settings.volume || document.hidden) return
  // Merge duplicate debris in a salvo while preserving simultaneous
  // strikes on opposite sides of the battle.
  const key = name.startsWith('hull-') ? name + Math.sign(pan) : name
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
    source.connect(volume).connect(place).connect(effectBus)
    source.start(Math.max(due, ctx.currentTime), offset)
  })
}

// Radio chatter. One short line at a time, and never twice in a row from habit.
export type Bark = 'kill' | 'hurt' | 'down' | 'reload' | 'take' | 'execute'
const urgent: Bark[] = ['down', 'take', 'execute']
let quietUntil = 0
let alternate = false
export function bark(ranger: number, kind: Bark, delay = 0) {
  if (ranger < 0 || !context) return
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
    source.connect(gain).connect(effectBus)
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
function begin(track: Track, fade: number) {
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
      if (playing === voice && element.duration - element.currentTime < overlap) begin(track, overlap / 2)
    }
  element.onended = () => {
    if (playing === voice) begin(track, 0)
    release(voice)
  }
  element.play().catch(() => {
    if (playing === voice) playing = undefined
  })
  if (whole) gain.gain.value = 1
  else ramp(gain, 1, fade)
  playing = voice
}
function release(voice: Voice) {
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
    ramp(old.gain, 0, 1.6)
    setTimeout(() => release(old), 1700)
  }
  if (next) begin(next, 2.2)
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
export function narrate(line: number) {
  hush()
  if (!context || !settings.sound || !settings.volume) return
  const ctx = context
  const mine = token
  load('story' + line).then((buffer) => {
    if (!buffer || mine !== token) return
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(effectBus)
    ramp(duck, 0.42, 0.4)
    source.onended = () => {
      if (mine === token) hush()
    }
    source.start(ctx.currentTime + 0.25)
    narration = source
  })
}
export function preloadStory() {
  if (context) for (let i = 1; i <= 5; i++) load('story' + i)
}
if (typeof document !== 'undefined')
  document.addEventListener('visibilitychange', () => {
    if (!context) return
    if (document.hidden) context.suspend()
    else context.resume().then(score, () => {})
  })

// Preserve space for the first transient of a salvo. Following rounds
// within the same burst add texture without summing several full peaks.
let lastStrike = -Infinity
export function ordnance(event: ShotEvent, view: Perspective = 'kestrel') {
  if (!context || !settings.sound || !settings.volume || document.hidden) return
  const now = context.currentTime
  const strike = event.type === 'impact' && event.breach && !event.shot.miss
  const overlap = strike && now - lastStrike < 0.14
  if (strike) lastStrike = now
  const gain = overlap ? 0.46 : 0.8
  for (const cue of shipCues(event, view)) play(cue.name, { ...cue, gain: cue.gain * gain })
}
