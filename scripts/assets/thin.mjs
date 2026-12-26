// Give every packed soldier and gun shorter triangle lists for when it's small on the screen, and for its shadow.
// They share the model's corners, so they cost a few kilobytes and move with it. The lists sit one after another
// in the one index, and `lists` on the mesh says how long each is: [all of it, on the board, its shadow].
// Run after pack.mjs. Safe to run twice.
// node scripts/assets/thin.mjs public/soldiers <out>
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { mkdirSync, readdirSync } from 'node:fs'

const [from, to] = process.argv.slice(2)
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
const floats = (a, n) => {
  const out = new Float32Array(a.getCount() * n), el = []
  for (let i = 0; i < a.getCount(); i++) out.set(a.getElement(i, el).slice(0, n), i * n)
  return out
}
for (const folder of ['', 'light/']) {
  mkdirSync(to + '/' + folder, { recursive: true })
  for (const file of readdirSync(from + '/' + folder).filter((f) => f.endsWith('.glb'))) {
    const doc = await io.read(from + '/' + folder + file)
    for (const mesh of doc.getRoot().listMeshes()) {
      const [p] = mesh.listPrimitives(), was = mesh.getExtras().lists
      const all = new Uint32Array(p.getIndices().getArray()).slice(0, was ? was[0] : undefined)
      const at = floats(p.getAttribute('POSITION'), 3), normal = floats(p.getAttribute('NORMAL'), 3), uv = floats(p.getAttribute('TEXCOORD_0'), 2)
      const looks = new Float32Array(at.length / 3 * 5)
      for (let i = 0; i < at.length / 3; i++) looks.set([normal[i * 3], normal[i * 3 + 1], normal[i * 3 + 2], uv[i * 2], uv[i * 2 + 1]], i * 5)
      const fewer = (share, error, weights) => MeshoptSimplifier.simplifyWithAttributes(all, at, 3, looks, 5, weights, null, Math.floor(all.length * share / 3) * 3, error)[0]
      const board = fewer(folder ? 0.55 : 0.33, 0.02, [0.4, 0.4, 0.4, 0.6, 0.6])
      // Only the outline matters here.
      const shadow = fewer(folder ? 0.4 : 0.12, 0.03, [0, 0, 0, 0, 0])
      const joined = new Uint16Array(all.length + board.length + shadow.length)
      joined.set(all), joined.set(board, all.length), joined.set(shadow, all.length + board.length)
      p.getIndices().setArray(joined)
      mesh.setExtras({ ...mesh.getExtras(), lists: [all.length, board.length, shadow.length] })
      console.log(folder + file, [all, board, shadow].map((l) => l.length / 3).join(' '))
    }
    await io.write(to + '/' + folder + file, doc)
  }
}
