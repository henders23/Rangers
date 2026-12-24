// Draw the print plates once. No frame-by-frame noise or remote artwork.
const tau = Math.PI * 2
function random(seed: number) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
}
function plate(canvas: HTMLCanvasElement, width: number, height: number) {
  canvas.width = width * 1.5
  canvas.height = height * 1.5
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.scale(1.5, 1.5)
  return c
}
export function sky(canvas: HTMLCanvasElement) {
  const c = plate(canvas, 1280, 720)
  const rand = random(4009)
  const paper = document.createElement('canvas')
  paper.width = paper.height = 192
  const ctx = paper.getContext('2d')!
  const grain = ctx.createImageData(192,192)
  for(let n=0;n<grain.data.length;n+=4){
    const gray = rand()*255
    grain.data.set([gray,gray,gray,255],n)
  }
  ctx.putImageData(grain,0,0)
  c.fillStyle = '#090d19'
  c.fillRect(0, 0, 1280, 720)
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 950; i++) {
    const x = rand() * 1480 - 100
    const y = 420 + 102 * Math.sin(x / 172) + (rand() + rand() - 1) * 440
    const r = rand() ** 2 * 108 + 4
    const g = c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0, x * 0.99 - 286 < y ? '#26415a18' : '#55313618')
    g.addColorStop(1, '#15182000')
    c.fillStyle = g
    c.fillRect(x-r,y-r,2*r,2*r)
  }
  for (let i = 0; i < 4600; i++) {
    const x = rand() * 1280, y = rand() * 720, r = 0.25 + rand() ** 10 * 1.13
    c.fillStyle = rand() < 0.35 ? '#ffdeb8' : '#d6ebff'
    c.globalAlpha = rand() * 0.69 + 0.15
    c.beginPath()
    c.arc(x,y,r,0,tau)
    c.fill()
    if (r < 1.21) continue
    const g = c.createRadialGradient(x,y,0,x,y,9)
    g.addColorStop(0,'#b9d9fc99')
    g.addColorStop(1,'#648eff00')
    c.fillStyle = g
    c.fillRect(x-9,y-9,18,18)
    if (rand() < 0.19) {
      c.fillRect(x-9,y,18,0.75)
      c.fillRect(x,y-8,0.72,16)
    }
  }
  c.globalAlpha=.048
  c.globalCompositeOperation='source-over'
  c.fillStyle=c.createPattern(paper,'repeat')!
  c.fillRect(0,0,1280,720)
}
export function shield(canvas: HTMLCanvasElement, enemy: boolean) {
  const c = plate(canvas, 800, 520)
  const rand = random(enemy ? 83 : 347)
  const col = enemy ? '255,77,64' : '101,211,255'
  const rgb = (a: number) => 'rgba(' + col + ',' + a + ')'
  const rx = 352, ry = 184
  c.translate(400,260)
  c.save()
  c.scale(rx,ry)
  const g = c.createRadialGradient(0,0,0,0,0,1.25)
  for (const [r,a] of [[0,0.02],[0.6,0.11],[0.73,0.19],[0.786,0.43],[0.8,0.86],[0.807,0.31],[0.845,0.065],[0.93,0]])
    g.addColorStop(r,rgb(a))
  c.fillStyle = g
  c.fillRect(-1.2,-1.4,2.4,2.8)
  c.restore()
  c.beginPath()
  c.ellipse(0,0,rx,ry,0,0,tau)
  c.strokeStyle = enemy ? '#ffa18c' : '#ccfaff'
  c.shadowColor = rgb(1)
  c.shadowBlur = 14
  c.lineWidth = 2.6
  c.stroke()
  c.clip()
  c.globalCompositeOperation = 'lighter'
  const vertex = (a: number, d: number) => [rx*Math.cos(a)*d,ry*Math.sin(a)*d] as const
  for (let i = 0; i < 62; i++) {
    let a = rand()*tau, depth = 1
    c.beginPath()
    c.moveTo(...vertex(a,1))
    const span = rand() < 0.35 ? 9 : 4
    for (let j = 1; j <= span; j++) {
      a += 0.024 + rand() * 0.061
      depth = Math.min(1, depth + (rand()-0.57)*0.105)
      c.lineTo(...vertex(a,depth))
    }
    c.strokeStyle = rgb(0.17+rand()*0.42)
    c.lineWidth = rand()*1.6+0.35
    c.shadowBlur = 3
    c.stroke()
  }
  c.shadowBlur = 0
  for (let j = -6; j <= 6; j++) for (let i = -9; i <= 9; i++) {
    const x = 41.57 * (i + (j & 1) / 2), y = 36 * j
    const dist = Math.hypot(x/rx,y/ry)
    if (dist < 0.54 || dist > 1.2) continue
    c.beginPath()
    for (let k = 0; k <= 6; k++) c.lineTo(x+24*Math.sin(k*tau/6),y+24*Math.cos(k*tau/6))
    c.strokeStyle = rgb((dist-0.54)*rand()*0.39)
    c.lineWidth = 1.3
    c.stroke()
  }
}
