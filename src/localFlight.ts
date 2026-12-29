import { worlds } from './starmap.ts'

// Start at the ship's berth, offset the approach to clear the destination,
// and break away early on the first flight when the raider intercepts us.
export function localPath(from: string, to: string, intercepted: boolean) {
  const a = worlds[from], b = worlds[to]
  const dx = b.x - a.x, dy = b.y - a.y
  const distance = Math.hypot(dx, dy)
  const radius = 101, x = a.x - radius, y = a.y
  // Kestrel parks west of each planet. Follow its limb to the tangent
  // before turning down a lane on the far side.
  const sign = dy < 0 ? 1 : -1
  const arc = Math.max(0, Math.PI - Math.atan2(Math.abs(dy), dx) - Math.acos(radius / distance))
  const bend = arc * radius
  const tx = a.x - radius * Math.cos(arc), ty = a.y - sign * radius * Math.sin(arc)
  const span = Math.hypot(b.x - tx, b.y - ty)
  const run = intercepted ? span * 0.54 : span - 100
  const angle = Math.atan2(b.y - ty, b.x - tx)
  const finishX = tx + Math.cos(angle) * run, finishY = ty + Math.sin(angle) * run
  const curve = arc ? ` A${radius} ${radius} 0 0 ${sign > 0 ? 1 : 0} ${tx} ${ty}` : ''
  return {
    d: `M${x} ${y}${curve} L${finishX} ${finishY}`,
    duration: intercepted ? 1050 : Math.min(1550, 740 + (bend + run) * 1.2),
    point(progress: number) {
      const travelled = progress * progress * (3 - 2 * progress) * (bend + run)
      if (travelled < bend) {
        const theta = sign * travelled / radius
        return {
          x: a.x - radius * Math.cos(theta), y: a.y - radius * Math.sin(theta),
          heading: theta * 180 / Math.PI + (sign > 0 ? 0 : 180),
        }
      }
      return {
        x: tx + Math.cos(angle) * (travelled - bend),
        y: ty + Math.sin(angle) * (travelled - bend),
        heading: angle * 180 / Math.PI + 90,
      }
    },
  }
}

// Only the chart moves here. Fuel, time and the encounter belong to the campaign.
export function flyOnChart(chart: SVGSVGElement, from: string, to: string, intercepted: boolean, done: () => void) {
  const route = localPath(from, to, intercepted)
  const ship = chart.querySelector<SVGImageElement>('.localShip')!
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  line.setAttribute('d', route.d)
  line.setAttribute('pathLength', '1')
  line.setAttribute('class', 'jumpWake')
  chart.classList.remove('departure')
  const sector = chart.querySelector('.sector')!
  sector.append(line, ship)
  ship.setAttribute('x', '-29')
  const screen = chart.closest('main')!
  screen.inert = true
  let start = 0, frame = 0, finished = false
  function finish() {
    if (finished) return
    finished = true
    cancelAnimationFrame(frame)
    screen.inert = false
    done()
  }
  function tick(now: number) {
    start ||= now
    const f = Math.min(1, (now - start) / route.duration)
    if (!chart.isConnected || document.hidden || f >= 1) return finish()
    const p = route.point(f)
    line.style.strokeDashoffset = String(1 - f)
    ship.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.heading})`)
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  return finish
}
