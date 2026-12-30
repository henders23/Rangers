// Saves the Kestrel 9 built in src/hulk.ts as the models that ship fights and maps load, so she's one ship everywhere.
// Run it after changing her there:
//   npm run dev                                   (in another window)
//   npm i --prefix /tmp/gltf @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer sharp playwright
//   NODE_PATH=/tmp/gltf/node_modules node art/tools/kestrel.cjs http://localhost:5173
const { chromium } = require('playwright'), { Document, NodeIO } = require('@gltf-transform/core'), { EXTMeshoptCompression, KHRMeshQuantization } = require('@gltf-transform/extensions')
const { weld, reorder, quantize, dedup } = require('@gltf-transform/functions'), { MeshoptEncoder } = require('meshoptimizer'), sharp = require('sharp'), path = require('path')
const site = process.argv[2] || 'http://localhost:5173', out = path.join(__dirname, '../../public/ships')

async function shape(page, light) {
  return page.evaluate(async (light) => {
    const { Hulk } = await import('/src/hulk.ts')
    const ship = new Hulk().aloft(light), parts = []
    ship.traverse((o) => {
      if (!o.isMesh || o.geometry.type === 'CircleGeometry') return
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, a = g.attributes, m = o.material
      parts.push({ position: [...a.position.array], normal: [...a.normal.array], uv: m.map ? [...a.uv.array] : null, color: !m.map && m.vertexColors ? [...a.color.array] : null, map: m.map ? m.map.image.toDataURL('image/png') : null, lamp: o.material.isMeshBasicMaterial })
    })
    // Seams, rivets and streaks for everything bolted on, in greys, so each piece keeps its own paint.
    const c = document.createElement('canvas'), p = c.getContext('2d')
    c.width = c.height = 512
    let n = 7
    const next = () => (n = Math.imul(n, 1664525) + 1013904223 >>> 0) / 4294967296
    p.fillStyle = '#dcdcd8'
    p.fillRect(0, 0, 512, 512)
    for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512;) {
      const w = Math.min(512 - x, 52 + 90 * next())
      p.fillStyle = ['#dcdcd8', '#c4c6c4', '#efefe8', '#b4b2aa', '#d6cfc4'][Math.floor(next() * 5)]
      p.fillRect(x, y, w, 64)
      p.fillStyle = '#0000009a'
      p.fillRect(x, y, 3, 64); p.fillRect(x, y, w, 3)
      p.fillStyle = '#00000070'
      for (let r = 9; r < w - 5; r += 14) p.fillRect(x + r, y + 7, 3, 3)
      x += w
    }
    for (let i = 0; i < 150; i++) {
      const x = next() * 512, y = next() * 512, long = 12 + 70 * next(), run = p.createLinearGradient(0, y, 0, y + long)
      run.addColorStop(0, i % 3 ? '#8a4a2888' : '#1a100a88'); run.addColorStop(1, '#8a4a2800')
      p.fillStyle = run
      p.fillRect(x, y, 2 + 6 * next(), long)
    }
    return { parts, plating: c.toDataURL('image/png') }
  }, light)
}
const png = (url) => Buffer.from(url.split(',')[1], 'base64')

async function save(page, light) {
  const { parts, plating } = await shape(page, light)
  let lo = Infinity, hi = -Infinity
  for (const { position } of parts) for (let i = 0; i < position.length; i += 3) { lo = Math.min(lo, position[i]); hi = Math.max(hi, position[i]) }
  // One long, bow towards +z. The yard needed her stretched along it. Under way she's the drawing's proportions.
  const scale = 1 / (hi - lo), stout = 1.25, middle = (lo + hi) / 2
  const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene(), wide = light ? 1024 : 2048
  const texture = async (url, w, quality) => doc.createTexture().setMimeType('image/jpeg').setImage(await sharp(png(url)).resize(w).jpeg({ quality }).toBuffer())
  const tile = await texture(plating, light ? 256 : 512, 82)
  const mesh = doc.createMesh('kestrel')
  const accessor = (type, list) => doc.createAccessor().setType(type).setArray(new Float32Array(list)).setBuffer(buffer)
  const lamps = { position: [], normal: [], uv: [] }
  const add = (part, material) => {
    const at = [], normal = [], uv = part.uv ? part.uv.map((v, i) => (i % 2 ? 1 - v : v)) : []
    for (let i = 0; i < part.position.length; i += 3) {
      const [x, y, z] = part.position.slice(i, i + 3), [a, b, c] = part.normal.slice(i, i + 3)
      at.push(-z * scale * stout, y * scale * stout, (x - middle) * scale)
      const n = [-c / stout, b / stout, a], long = Math.hypot(...n) || 1
      normal.push(...n.map((v) => v / long))
    }
    if (part.color) for (let i = 0; i < part.position.length; i += 9) {
      const face = part.normal.slice(i, i + 3).map(Math.abs), flat = face.indexOf(Math.max(...face))
      for (let k = 0; k < 9; k += 3) { const [x, y, z] = part.position.slice(i + k, i + k + 3); uv.push(...(flat === 0 ? [z, y] : flat === 1 ? [x, z] : [x, y]).map((v) => v / 4.2)) }
    }
    const prim = doc.createPrimitive().setMaterial(material).setAttribute('POSITION', accessor('VEC3', at)).setAttribute('NORMAL', accessor('VEC3', normal))
    if (uv.length) prim.setAttribute('TEXCOORD_0', accessor('VEC2', uv))
    if (part.color) prim.setAttribute('COLOR_0', accessor('VEC3', part.color))
    mesh.addPrimitive(prim)
  }
  for (const part of parts) {
    if (part.lamp) { lamps.position.push(...part.position); lamps.normal.push(...part.normal); lamps.uv.push(...Array(part.position.length / 3 * 2).fill(0.05)); continue }
    const material = doc.createMaterial().setMetallicFactor(0.35).setRoughnessFactor(0.65).setDoubleSided(true)
    material.setBaseColorTexture(part.map ? await texture(part.map, wide, 84) : tile)
    add(part, material)
  }
  add(lamps, doc.createMaterial().setBaseColorTexture(tile).setBaseColorFactor([0.9, 0.62, 0.3, 1]).setEmissiveFactor([1, 0.62, 0.24]).setRoughnessFactor(1).setMetallicFactor(0))
  scene.addChild(doc.createNode('kestrel').setMesh(mesh))
  await MeshoptEncoder.ready
  await doc.transform(dedup(), weld(), reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeTexcoord: 14 }))
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
  const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
  const file = path.join(out, light ? 'light' : '', 'vanguard.glb')
  await io.write(file, doc)
  console.log(file, Math.round(parts.reduce((n, p) => n + p.position.length / 9, 0)), 'triangles', require('fs').statSync(file).size, 'bytes, scale', scale, 'middle', middle)
}
;(async () => {
  const browser = await chromium.launch(), page = await browser.newPage()
  await page.goto(site + '/dead-zone.html')
  await save(page, false)
  await save(page, true)
  await browser.close()
})()
