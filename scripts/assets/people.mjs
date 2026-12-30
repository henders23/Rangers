// Thin the people from people.py and pack them for the web: one file, one picture, and three triangle lists each,
// for a close-up, for the board and for a face in a crowd. They share their corners, and the lists sit one after another.
// Needs @gltf-transform/{core,extensions,functions}, meshoptimizer and sharp.
// node scripts/assets/people.mjs <output of people.py> public/kit
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { quantize, textureCompress } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'
import { mkdirSync, readFileSync } from 'node:fs'

const [from, to] = process.argv.slice(2)
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
const about = JSON.parse(readFileSync(from + '/people.json'))
const floats = (file) => { const b = readFileSync(from + '/' + file); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }
for (const folder of ['', 'light/']) {
  mkdirSync(to + '/' + folder, { recursive: true })
  const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene()
  const mat = doc.createMaterial('people').setBaseColorTexture(doc.createTexture('color').setMimeType('image/png').setImage(readFileSync(from + '/people.png'))).setRoughnessFactor(0.8).setMetallicFactor(0)
  scene.setExtras({ joints: about.joints })
  for (const [name, { joints, tall }] of Object.entries(about.people)) {
    const at = floats(name + '.position'), normal = floats(name + '.normal'), uv = floats(name + '.uv'), role = floats(name + '.role'), bone = floats(name + '.bone'), weight = floats(name + '.weight')
    const all = new Uint32Array(floats(name + '.index').buffer), n = at.length / 3, looks = new Float32Array(n * 5)
    for (let i = 0; i < n; i++) looks.set([normal[i * 3], normal[i * 3 + 1], normal[i * 3 + 2], uv[i * 2], uv[i * 2 + 1]], i * 5)
    // A face is worth more corners than its size, and fingers are worth fewer.
    const head = about.joints.findIndex(([n]) => n === 'head'), felt = at.slice(), small = new Set(about.joints.flatMap(([n], i) => /^(grip|curl|thumb)/.test(n) ? [i] : []))
    for (let i = 0; i < n; i++) {
      let face = 0, finger = 0
      for (let k = 0; k < 4; k++) if (bone[i * 4 + k] === head) face += weight[i * 4 + k]; else if (small.has(bone[i * 4 + k])) finger += weight[i * 4 + k]
      const at0 = joints[face ? head : about.joints.findIndex(([n]) => n === (at[i * 3] > 0 ? 'handL' : 'handR'))], by = face ? 1 + 1.6 * face : 1 - 0.45 * finger
      if (face || finger) for (let k = 0; k < 3; k++) felt[i * 3 + k] = at0[k] + (at[i * 3 + k] - at0[k]) * by
    }
    const thin = (list, many, error, weights) => MeshoptSimplifier.simplifyWithAttributes(list, felt, 3, looks, 5, weights, null, many * 3, error, [])[0]
    const near = thin(all, folder ? 2200 : 3400, 1, [0.3, 0.3, 0.3, 0.8, 0.8])
    const board = thin(all, folder ? 950 : 1350, 1, [0.2, 0.2, 0.2, 0.5, 0.5])
    const far = thin(all, 320, 1, [0.05, 0.05, 0.05, 0.2, 0.2])
    // Only the corners somebody uses.
    const was = [], now = new Map(), list = []
    for (const i of [...near, ...board, ...far]) {
      if (!now.has(i)) now.set(i, was.push(i) - 1)
      list.push(now.get(i))
    }
    const pick = (from, each, Kind, scale = 1) => { const out = new Kind(was.length * each); was.forEach((i, k) => { for (let e = 0; e < each; e++) out[k * each + e] = Kind === Float32Array ? from[i * each + e] : Math.round(from[i * each + e] * scale) }); return out }
    const paint = new Uint8Array(was.length * 4)
    was.forEach((i, k) => paint.set([role[i * 2] * 255, role[i * 2 + 1] * 255, 0, 255], k * 4))
    const weights = pick(weight, 4, Uint8Array, 255)
    for (let i = 0; i < was.length; i++) weights[i * 4] += 255 - (weights[i * 4] + weights[i * 4 + 1] + weights[i * 4 + 2] + weights[i * 4 + 3])
    const row = (type, array, normalized = false) => doc.createAccessor().setType(type).setArray(array).setNormalized(normalized).setBuffer(buffer)
    const p = doc.createPrimitive().setMaterial(mat).setIndices(row('SCALAR', new Uint16Array(list)))
      .setAttribute('POSITION', row('VEC3', pick(at, 3, Float32Array))).setAttribute('NORMAL', row('VEC3', pick(normal, 3, Float32Array))).setAttribute('TEXCOORD_0', row('VEC2', pick(uv, 2, Float32Array)))
      .setAttribute('COLOR_0', row('VEC4', paint, true)).setAttribute('JOINTS_0', row('VEC4', pick(bone, 4, Uint8Array))).setAttribute('WEIGHTS_0', row('VEC4', weights, true))
    scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(p)).setExtras({ name, joints, tall, lists: [near.length, board.length, far.length] }))
    const sewn = (l) => { let k = 0; for (let i = 0; i < l.length; i += 3) k += role[l[i] * 2]; return k }
    console.log(folder + name, was.length, 'corners', [near, board, far].map((l) => l.length / 3 + ' (' + sewn(l) + ' cloth)').join(' '))
  }
  await doc.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: folder ? [1024, 1024] : [2048, 2048], quality: 86 }), quantize({ quantizeWeight: 8 }))
  // The lists have to stay in the order they were written, so nothing here may shuffle the triangles.
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
  await io.write(`${to}/${folder}people.glb`, doc)
}
