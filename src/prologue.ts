import type { Effect } from './audio.ts'
import type { Foley } from './foley.ts'
import { smooth } from './soldierMotion.ts'

// Moth’s arrival after the first six years: a crashed raider ship in the dust,
// Moth surviving in the rubble, shooting wide of Brack, and taking a surgical
// shot in his right arm from Hask before Teller patches him up. Leads directly
// into the `mothAboard` comic sequence in Kestrel 9's brig.

export type ShotId = 'wreck' | 'survivor' | 'miss' | 'armshot' | 'capture' | 'fade'

export const prologueArt = ['intro-1', 'intro-2', 'intro-3', 'intro-4', 'intro-5', 'intro-6', 'intro-7'] as const
export type PrologueArtId = (typeof prologueArt)[number]

export type PrologueCaption = {
  note?: string
  label?: string
  speaker?: string
  line?: string
  sfx?: string
  sfxTone?: 'miss' | 'hit'
  card?: string
}

export type PrologueAudioCue = {
  id: string
  at: number
  kind: 'sfx' | 'bark'
  name: Effect | Foley
  gain?: number
  rate?: number
  pan?: number
  ranger?: number
  bark?: 'hurt' | 'take' | 'reload'
}

export type FramePose = {
  art: PrologueArtId
  // Normalized focal point (0..1) and zoom factor (> 1 allows clean pan without black edges).
  focusX: number
  focusY: number
  zoom: number
  tilt: number
  shakeX: number
  shakeY: number
}

export type PrologueSample = {
  shot: ShotId
  index: number
  u: number
  progress: number
  // 0 = full-screen single comic frame, 1 = slanted 2-panel split screen.
  split: number
  // Screen-space impact flash intensity (0..1) and tint.
  flash: number
  flashColor: string
  // Ink fade curtain (0 = clear, 1 = full ink).
  fade: number
  left: FramePose
  right?: FramePose
  leftTag: string
  rightTag: string
  caption: PrologueCaption
  // Active tracer pulse across the split-screen gutter (0..1), if any.
  tracer?: { u: number; color: string; core: string; fromX: number; fromY: number; toX: number; toY: number }
}

export const prologueShots: readonly { id: ShotId; start: number; end: number }[] = [
  { id: 'wreck', start: 0, end: 4200 },
  { id: 'survivor', start: 4200, end: 7400 },
  { id: 'miss', start: 7400, end: 11400 },
  { id: 'armshot', start: 11400, end: 16000 },
  { id: 'capture', start: 16000, end: 19800 },
  { id: 'fade', start: 19800, end: 21800 },
]

export const prologueDuration = prologueShots.at(-1)!.end

export const events = {
  mothMuzzleAt: 7620,
  missSplitAt: 8320,
  missImpactAt: 8640,
  haskMuzzleAt: 12440,
  armSplitAt: 12560,
  armImpactAt: 12840,
}

// Every sound the film makes, keyed to exact timestamps in milliseconds.
export const prologueAudioCues: readonly PrologueAudioCue[] = [
  { id: 'wreck-groan', at: 180, kind: 'sfx', name: 'hull-buckle', gain: 0.48, rate: 0.55, pan: -0.35 },
  { id: 'walk-1', at: 950, kind: 'sfx', name: 'step', gain: 0.36, rate: 0.92, pan: 0.25 },
  { id: 'walk-2', at: 1700, kind: 'sfx', name: 'step', gain: 0.38, rate: 0.88, pan: 0.18 },
  { id: 'walk-3', at: 2500, kind: 'sfx', name: 'step', gain: 0.4, rate: 0.95, pan: 0.12 },
  { id: 'walk-4', at: 3300, kind: 'sfx', name: 'step', gain: 0.36, rate: 0.9, pan: 0.08 },
  { id: 'moth-rack', at: 5050, kind: 'sfx', name: 'reload', gain: 0.58, rate: 1.04, pan: -0.2 },
  { id: 'moth-fire', at: events.mothMuzzleAt, kind: 'sfx', name: 'rotary', gain: 0.9, rate: 0.82, pan: -0.45 },
  { id: 'moth-report', at: events.mothMuzzleAt + 15, kind: 'sfx', name: 'breach-0', gain: 0.58, rate: 0.9, pan: -0.45 },
  { id: 'miss-whiz', at: 8460, kind: 'sfx', name: 'passBy', gain: 0.72, rate: 1.05, pan: 0.25 },
  { id: 'miss-ricochet', at: events.missImpactAt, kind: 'sfx', name: 'ricochet', gain: 0.74, rate: 1.08, pan: 0.55 },
  { id: 'miss-debris', at: events.missImpactAt + 25, kind: 'sfx', name: 'splinter', gain: 0.66, rate: 0.92, pan: 0.55 },
  { id: 'hask-fire', at: events.haskMuzzleAt, kind: 'sfx', name: 'sniper', gain: 0.95, rate: 1, pan: -0.4 },
  { id: 'hask-report', at: events.haskMuzzleAt + 15, kind: 'sfx', name: 'breach-1', gain: 0.65, rate: 0.76, pan: -0.4 },
  { id: 'arm-hit', at: events.armImpactAt, kind: 'sfx', name: 'thud-0', gain: 0.92, rate: 1.04, pan: 0.35 },
  { id: 'moth-hurt', at: events.armImpactAt + 70, kind: 'bark', name: 'thud-0', ranger: 10, bark: 'hurt' },
  { id: 'gun-drop', at: events.armImpactAt + 480, kind: 'sfx', name: 'armor', gain: 0.56, rate: 0.72, pan: 0.3 },
  { id: 'approach-1', at: 16500, kind: 'sfx', name: 'step', gain: 0.38, rate: 0.9, pan: 0.12 },
  { id: 'approach-2', at: 17300, kind: 'sfx', name: 'step', gain: 0.35, rate: 0.94, pan: 0.04 },
  { id: 'end-creak', at: 19950, kind: 'sfx', name: 'hull-buckle', gain: 0.42, rate: 0.48, pan: -0.25 },
]

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

function jolt(time: number, at: number, force: number, decay: number, enabled: boolean): [number, number] {
  if (!enabled) return [0, 0]
  const age = time - at
  if (age < 0 || age > decay) return [0, 0]
  const k = force * (1 - age / decay) ** 2
  const s = time * 0.085
  return [Math.sin(s * 1.9) * k, Math.cos(s * 2.4 + 0.8) * k]
}

function captionAt(shot: ShotId, u: number): PrologueCaption {
  switch (shot) {
    case 'wreck':
      return {
        note: 'The Shattered Reach · Two days ago',
        line: u > 0.2 ? 'A raider freighter down in the dust. One survivor still moving.' : '',
      }
    case 'survivor':
      return {
        label: 'Moth',
        line: u > 0.16 ? 'He saw the jackets. He didn’t wait to ask whose side they were on.' : '',
      }
    case 'miss':
      return {
        note: 'Moth fires from the wreck',
        line: u > 0.32 ? 'Pulling low-left. Shot goes wide.' : '',
        sfx: u >= 0.08 && u < 0.88 ? (u < 0.33 ? 'KRAK!' : 'WIDE!') : undefined,
        sfxTone: 'miss',
      }
    case 'armshot':
      return {
        label: u < 0.28 ? 'Hask' : 'Arm shot',
        line: u > 0.3 ? 'Hask answers from the ridge. Right arm. Disarmed.' : 'Hask already has the angle.',
        sfx: u >= 0.22 && u < 0.84 ? (u < 0.31 ? 'CRACK!' : 'ARM SHOT!') : undefined,
        sfxTone: 'hit',
      }
    case 'capture':
      return u < 0.5
        ? { speaker: 'Hask', line: 'Arm, not chest. You said you wanted one alive.' }
        : { speaker: 'Brack', line: 'Still breathing. Teller—sew his arm up.' }
    case 'fade':
      return { card: u > 0.22 ? 'Two days later · Kestrel 9' : '' }
  }
}

// Pure deterministic timeline sampler (tested in Node without DOM/Canvas).
export function samplePrologue(time: number, animated = true): PrologueSample | undefined {
  if (time < 0 || time >= prologueDuration) return undefined
  const index = prologueShots.findIndex((s) => time < s.end)
  if (index < 0) return undefined
  const spec = prologueShots[index]
  const u = clamp((time - spec.start) / (spec.end - spec.start))
  const e = animated ? smooth(u) : 0.5

  let split = 0
  let flash = 0
  let flashColor = '#ffe4a8'
  let left: FramePose
  let right: FramePose | undefined
  let leftTag = ''
  let rightTag = ''
  let tracer: PrologueSample['tracer']

  if (spec.id === 'wreck') {
    left = {
      art: 'intro-1',
      focusX: mix(0.44, 0.56, e),
      focusY: mix(0.46, 0.5, e),
      zoom: mix(1.14, 1.03, e),
      tilt: mix(-0.008, 0.004, e),
      shakeX: 0,
      shakeY: 0,
    }
  } else if (spec.id === 'survivor') {
    left = {
      art: 'intro-2',
      focusX: mix(0.48, 0.52, e),
      focusY: mix(0.48, 0.43, e),
      zoom: mix(1.03, 1.15, e),
      tilt: mix(0.006, -0.01, e),
      shakeX: 0,
      shakeY: 0,
    }
    leftTag = 'Moth'
  } else if (spec.id === 'miss') {
    split = smooth((time - events.missSplitAt) / 260)
    const [sx1, sy1] = jolt(time, events.mothMuzzleAt, 0.022, 300, animated)
    const [sx2, sy2] = jolt(time, events.missImpactAt, 0.028, 360, animated)
    const fireFlash = animated ? clamp(1 - Math.abs(time - events.mothMuzzleAt) / 140) * 0.45 : 0
    const hitFlash = animated ? clamp(1 - Math.abs(time - events.missImpactAt) / 150) * 0.5 : 0
    flash = Math.max(fireFlash, hitFlash)
    flashColor = '#ffcf78'

    left = {
      art: 'intro-3',
      focusX: mix(0.42, 0.48, e),
      focusY: mix(0.44, 0.46, e),
      zoom: mix(1.06, 1.16, e),
      tilt: mix(-0.018, -0.005, e),
      shakeX: sx1,
      shakeY: sy1,
    }
    right = {
      art: 'intro-4',
      focusX: mix(0.48, 0.54, e),
      focusY: mix(0.46, 0.48, e),
      zoom: mix(1.16, 1.04, e),
      tilt: mix(0.016, 0.004, e),
      shakeX: sx2,
      shakeY: sy2,
    }
    leftTag = 'Moth'
    rightTag = 'Brack'
    if (time >= events.missSplitAt && time < events.missImpactAt + 280) {
      tracer = {
        u: clamp((time - events.missSplitAt) / (events.missImpactAt - events.missSplitAt + 140)),
        color: '#ff9638',
        core: '#fff5d6',
        fromX: 0.44,
        fromY: 0.27,
        toX: 0.87,
        toY: 0.36,
      }
    }
  } else if (spec.id === 'armshot') {
    split = smooth((time - events.armSplitAt) / 240)
    const [sx1, sy1] = jolt(time, events.haskMuzzleAt, 0.018, 240, animated)
    const [sx2, sy2] = jolt(time, events.armImpactAt, 0.036, 420, animated)
    const muzzleFlash = animated ? clamp(1 - Math.abs(time - events.haskMuzzleAt) / 120) * 0.42 : 0
    const hitFlash = animated ? clamp(1 - Math.abs(time - events.armImpactAt) / 160) * 0.62 : 0
    flash = Math.max(muzzleFlash, hitFlash)
    flashColor = '#c4f7ff'

    left = {
      art: 'intro-5',
      focusX: mix(0.56, 0.5, e),
      focusY: mix(0.46, 0.44, e),
      zoom: mix(1.04, 1.15, e),
      tilt: mix(0.006, -0.008, e),
      shakeX: sx1,
      shakeY: sy1,
    }
    right = {
      art: 'intro-6',
      focusX: mix(0.42, 0.46, e),
      focusY: mix(0.44, 0.48, e),
      zoom: mix(1.18, 1.04, e),
      tilt: mix(-0.022, -0.004, e),
      shakeX: sx2,
      shakeY: sy2,
    }
    leftTag = 'Hask'
    rightTag = 'Moth'
    if (time >= events.haskMuzzleAt && time < events.armImpactAt + 300) {
      tracer = {
        u: clamp((time - events.haskMuzzleAt) / (events.armImpactAt - events.haskMuzzleAt + 140)),
        color: '#66eaff',
        core: '#ffffff',
        fromX: 0.14,
        fromY: 0.67,
        toX: 0.68,
        toY: 0.52,
      }
    }
  } else if (spec.id === 'capture') {
    left = {
      art: 'intro-7',
      focusX: mix(0.46, 0.5, e),
      focusY: mix(0.52, 0.48, e),
      zoom: mix(1.13, 1.02, e),
      tilt: 0,
      shakeX: 0,
      shakeY: 0,
    }
  } else {
    left = {
      art: 'intro-7',
      focusX: 0.5,
      focusY: mix(0.48, 0.34, e),
      zoom: mix(1.02, 1.07, e),
      tilt: 0,
      shakeX: 0,
      shakeY: 0,
    }
  }

  const fadeIn = 1 - smooth(time / 480)
  const fadeOut = smooth((time - 20150) / 1350)

  return {
    shot: spec.id,
    index,
    u,
    progress: clamp(time / prologueDuration),
    split,
    flash,
    flashColor,
    fade: Math.max(fadeIn, fadeOut),
    left,
    right,
    leftTag,
    rightTag,
    caption: captionAt(spec.id, u),
    tracer,
  }
}

// Draw one comic artwork filling a target region with smooth pan, zoom, tilt, and shake.
function drawPanelImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  pose: FramePose,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
) {
  if (!img || !img.naturalWidth || !img.naturalHeight) {
    ctx.fillStyle = '#14100e'
    ctx.fillRect(boxX, boxY, boxW, boxH)
    return
  }
  const iw = img.naturalWidth, ih = img.naturalHeight
  const cover = Math.max(boxW / iw, boxH / ih) * pose.zoom
  const dw = iw * cover, dh = ih * cover
  const cx = boxX + boxW * 0.5 + pose.shakeX * boxW
  const cy = boxY + boxH * 0.5 + pose.shakeY * boxH
  // Shift focal point cleanly while clamping inside the zoomed image so edges never tear open.
  const maxShiftX = Math.max(0, (dw - boxW) * 0.46)
  const maxShiftY = Math.max(0, (dh - boxH) * 0.46)
  const ox = Math.max(-maxShiftX, Math.min(maxShiftX, (0.5 - pose.focusX) * dw * 0.5))
  const oy = Math.max(-maxShiftY, Math.min(maxShiftY, (0.5 - pose.focusY) * dh * 0.5))

  ctx.save()
  ctx.translate(cx + ox, cy + oy)
  if (pose.tilt) ctx.rotate(pose.tilt)
  ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh)
  ctx.restore()
}

// Layered atmospheric motion-comic particles: rising embers, drifting dark smoke, firelight pulse.
function drawAtmosphere(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, shot: ShotId, animated: boolean) {
  const sec = animated ? time / 1000 : 2.4
  const warm = shot === 'armshot' ? 0.45 : shot === 'capture' || shot === 'fade' ? 0.55 : 0.85

  // Subtle warm firelight flicker along the bottom-left / wreck side.
  const flicker = 0.055 * warm * (0.75 + 0.25 * Math.sin(sec * 13.7) * Math.cos(sec * 7.3))
  const glow = ctx.createRadialGradient(w * 0.22, h * 0.62, 0, w * 0.22, h * 0.62, Math.max(w, h) * 0.65)
  glow.addColorStop(0, `rgba(255, 130, 38, ${flicker.toFixed(3)})`)
  glow.addColorStop(1, 'rgba(255, 130, 38, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  // Soft drifting smoke wisps across upper sky.
  ctx.save()
  for (let i = 0; i < 9; i++) {
    const life = (sec * (0.045 + 0.02 * hash(i + 2)) + hash(i * 5 + 1)) % 1
    const px = w * (-0.12 + life * 1.24)
    const py = h * (0.1 + 0.34 * hash(i * 9 + 3) - life * 0.12)
    const r = h * (0.15 + 0.16 * hash(i * 3 + 7))
    const a = 0.13 * Math.sin(Math.PI * life)
    const grad = ctx.createRadialGradient(px, py, 0, px, py, r)
    grad.addColorStop(0, `rgba(18, 14, 12, ${a.toFixed(3)})`)
    grad.addColorStop(1, 'rgba(18, 14, 12, 0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(px, py, r, 0, Math.PI * 2)
    ctx.fill()
  }

  // Rising glowing orange fire embers & ash specks.
  const embers = shot === 'capture' || shot === 'fade' ? 22 : 34
  for (let i = 0; i < embers; i++) {
    const spd = 0.16 + 0.22 * hash(i * 11 + 4)
    const life = (sec * spd + hash(i * 7 + 9)) % 1
    const x = w * ((hash(i * 13 + 1) + life * (0.28 + 0.18 * hash(i + 5))) % 1.1 - 0.05)
    const y = h * (1.05 - life * 1.15)
    const drift = Math.sin(sec * 2.6 + i * 2.1) * w * 0.012
    const size = Math.max(1.5, h * (0.0022 + 0.0038 * hash(i * 3 + 2)))
    const alpha = Math.sin(Math.PI * life) * (0.45 + 0.5 * warm)
    ctx.fillStyle = i % 4 === 0 ? `rgba(255, 232, 168, ${alpha.toFixed(3)})` : `rgba(255, 126, 42, ${alpha.toFixed(3)})`
    ctx.beginPath()
    ctx.ellipse(x + drift, y, size * 1.6, size * 0.8, -0.55, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

// Render the live motion-comic film frame onto a 2D canvas with slanted comic gutters and gunfire FX.
export function paintPrologueCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sample: PrologueSample,
  images: Partial<Record<PrologueArtId, HTMLImageElement>>,
  time: number,
  animated: boolean,
) {
  ctx.save()
  ctx.fillStyle = '#14100e'
  ctx.fillRect(0, 0, w, h)

  if (!sample.split || !sample.right) {
    drawPanelImage(ctx, images[sample.left.art], sample.left, 0, 0, w, h)
  } else {
    // Slanted bone-and-ink comic split screen matching Closeup's signature 0.2 gutter lean.
    const cutX = w * (1.08 - 0.58 * sample.split)
    const slant = h * 0.1
    const topX = cutX + slant
    const botX = cutX - slant
    const leftW = Math.max(w * 0.5, cutX + slant)

    // Left panel
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(topX, 0)
    ctx.lineTo(botX, h)
    ctx.lineTo(0, h)
    ctx.closePath()
    ctx.clip()
    drawPanelImage(ctx, images[sample.left.art], sample.left, 0, 0, leftW, h)
    ctx.restore()

    // Right panel
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(topX, 0)
    ctx.lineTo(w, 0)
    ctx.lineTo(w, h)
    ctx.lineTo(botX, h)
    ctx.closePath()
    ctx.clip()
    drawPanelImage(ctx, images[sample.right.art], sample.right, cutX - slant, 0, w - (cutX - slant), h)
    ctx.restore()

    // Crisp inked comic gutter (outer black ink lines, inner bone paper strip).
    const gutter = Math.max(8, h * 0.017)
    const ink = Math.max(3, h * 0.006)
    ctx.lineCap = 'butt'
    ctx.strokeStyle = '#14100e'
    ctx.lineWidth = gutter + ink * 2
    ctx.beginPath()
    ctx.moveTo(topX, -20)
    ctx.lineTo(botX, h + 20)
    ctx.stroke()
    ctx.strokeStyle = '#eee2c8'
    ctx.lineWidth = gutter
    ctx.beginPath()
    ctx.moveTo(topX, -20)
    ctx.lineTo(botX, h + 20)
    ctx.stroke()
  }

  // Live glowing gunfire streak crossing the gutter during both shooting exchanges.
  if (sample.tracer && animated) {
    const tr = sample.tracer
    const tail = Math.max(0, tr.u - 0.45)
    const head = Math.min(1, tr.u * 1.15)
    if (head > tail) {
      const ax = w * mix(tr.fromX, tr.toX, tail), ay = h * mix(tr.fromY, tr.toY, tail)
      const bx = w * mix(tr.fromX, tr.toX, head), by = h * mix(tr.fromY, tr.toY, head)
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      ctx.lineCap = 'round'
      ctx.strokeStyle = tr.color
      ctx.lineWidth = Math.max(6, h * 0.014)
      ctx.globalAlpha = 0.72 * (1 - clamp((tr.u - 0.75) / 0.25))
      ctx.beginPath()
      ctx.moveTo(ax, ay)
      ctx.lineTo(bx, by)
      ctx.stroke()
      ctx.strokeStyle = tr.core
      ctx.lineWidth = Math.max(2.5, h * 0.0055)
      ctx.globalAlpha = 0.95 * (1 - clamp((tr.u - 0.78) / 0.22))
      ctx.beginPath()
      ctx.moveTo(ax, ay)
      ctx.lineTo(bx, by)
      ctx.stroke()
      ctx.restore()
    }
  }

  drawAtmosphere(ctx, w, h, time, sample.shot, animated)

  // Brief bright comic impact flash when shots fire / land.
  if (sample.flash > 0.01) {
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = sample.flashColor
    ctx.globalAlpha = sample.flash * 0.55
    ctx.fillRect(0, 0, w, h)
    ctx.restore()
  }

  ctx.restore()
}
