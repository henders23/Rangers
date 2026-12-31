import { arrival, wake } from './cinema.ts'
import { tilt, drift, origins, slope } from './battlefield.ts'
import type { Shift } from './weight.ts'
import { sky, shield } from './space.ts'

// The ships stay in a fixed projection. Composite the star field, both
// rotated shields, the high-resolution 3D profiles and the comic print once
// per change of state. Only the moving effects need to repaint every frame.
export function backdrop(output: HTMLCanvasElement) {
  const layer = () => document.createElement('canvas')
  const stars = layer()
  sky(stars)
  const fields = [layer(), layer()]
  fields.forEach((field, i) => shield(field, !!i))
  const base = layer()
  const print = layer()
  const ctx = output.getContext('2d', { alpha: false })!
  let profiles: HTMLCanvasElement | undefined
  let previous = ''
  let scale = 0
  function size(next: number) {
    scale = next
    for (const plate of [output, base, print]) {
      plate.width = Math.round(1280 * scale)
      plate.height = Math.round(720 * scale)
      plate.getContext('2d')!.setTransform(plate.width / 1280, 0, 0, plate.height / 720, 0, 0)
    }
    const back = base.getContext('2d')!
    back.drawImage(stars, 0, 0, 1280, 720)
    const panel = print.getContext('2d')!
    const dots = layer()
    dots.width = dots.height = 3
    const dot = dots.getContext('2d')!
    dot.fillStyle = '#080a1340'
    dot.beginPath()
    dot.arc(1.5, 1.5, 1, 0, Math.PI * 2)
    dot.fill()
    panel.fillStyle = panel.createPattern(dots, 'repeat')!
    panel.fillRect(0, 0, 1280, 720)
    previous = ''
  }
  // Head on, their bows come out over the edge of the panel.
  function gutter() {
    ctx.save()
    ctx.translate(301, 0)
    ctx.rotate(-Math.PI / 4)
    ctx.fillStyle = '#050609'
    ctx.fillRect(-10, -18, 20, 1060)
    ctx.fillStyle = '#f1e8d5'
    ctx.fillRect(-6, -18, 12, 1060)
    ctx.restore()
  }
  function draw(levels: number[], shifts: Shift[], angles: number[], clock: number, scars: HTMLCanvasElement, lost = -1, shattered = false, dim = 0, entry = -1) {
    if (!profiles) return
    const next = Math.min(1.5, Math.max(1, devicePixelRatio * Math.min(innerWidth / 1280, innerHeight / 720)))
    if (next !== scale) size(next)
    const frame = Math.floor(clock*8) / 8
    const key = entry + '/' + frame + '/' + angles.join() + '/' + levels.join(',') + '/' + lost + '/' + shattered + '/' + shifts.join() + '/' + dim
    if (previous === key) return
    previous = key
    ctx.drawImage(base, 0, 0, 1280, 720)
    drift(ctx, frame)
    if (entry >= 0) wake(ctx, entry)
    for (const side of [0, 1]) {
      if (!levels[side] || lost === side) continue
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(301, 0)
      ctx.lineTo(1021, 720)
      ctx.lineTo(side * 1280, 720)
      ctx.lineTo(side * 1280, 0)
      ctx.clip()
      if (side && entry >= 0) arrival(ctx, entry)
      ctx.translate(...shifts[side])
      tilt(ctx, side, angles[side])
      ctx.translate(origins[side][0], origins[side][1])
      ctx.rotate(slope * Math.PI / 6)
      ctx.scale(side ? 0.934 : 0.979, side ? 0.942 : 1.05)
      ctx.globalAlpha *= Math.min(1, 0.41 + levels[side] * 0.1475)
      ctx.drawImage(fields[side], -400, -260, 800, 520)
      ctx.restore()
    }
    if (slope < 0) gutter()
    for (const side of [0, 1]) {
      if (shattered && lost === side) continue
      ctx.save()
      if (side && entry >= 0) arrival(ctx, entry)
      ctx.translate(...shifts[side])
      tilt(ctx, side, angles[side])
      if (side === lost) ctx.globalAlpha = 1 - dim
      for (const sheet of [profiles, scars]) {
        const half = sheet.width / 2
        ctx.drawImage(sheet, half * side, 0, half, sheet.height, 640 * side, 0, 640, 720)
      }
      ctx.restore()
    }
    if (slope > 0) gutter()
    ctx.drawImage(print, 0, 0, 1280, 720)
  }
  return {
    draw,
    invalidate() { previous = '' },
    contact(canvas: HTMLCanvasElement) {
      profiles = canvas
      previous = ''
    },
  }
}
