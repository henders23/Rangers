// Pack the set from kit.py for the web: one file a sheet, with its three pictures inside.
// Needs @gltf-transform/{core,extensions,functions}, meshoptimizer and sharp.
// node scripts/assets/packkit.mjs <blender output> public/kit
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, meshopt, prune, simplifyPrimitive, textureCompress, weld } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'
import { mkdirSync, readFileSync } from 'node:fs'

const [from, to] = process.argv.slice(2)
await MeshoptEncoder.ready
await MeshoptSimplifier.ready
// How much of each piece to keep. The ribs and the stones are drawn a hundred at a time, and Laptop graphics sees everything small.
// Floors and stairs keep every corner: thinned out, the light rolls over them as if they were cushions.
const keep = (name, light) => (name === 'wall.ribs' ? 0.42 : /^prop.(rock|boulder)$/.test(name) ? 0.5 : 1) * (light && /^(prop|far|wall)/.test(name) ? 0.6 : 1)
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
await Promise.all(['', 'light/'].flatMap((folder) => ['set', 'props'].map(async (sheet) => {
  mkdirSync(to + '/' + folder, { recursive: true })
  const doc = await io.read(`${from}/${sheet}.glb`)
  const picture = (kind) => doc.createTexture(kind).setMimeType('image/png').setImage(readFileSync(`${from}/${sheet}.${kind}.png`))
  const [mat] = doc.getRoot().listMaterials()
  // Roughness and metal are where glTF looks for them. How much paint is left rides along in the red.
  mat.setBaseColorTexture(picture('color')).setMetallicRoughnessTexture(picture('data')).setMetallicFactor(1).setRoughnessFactor(1)
  if (!folder) mat.setNormalTexture(picture('normal'))
  const size = (n) => ({ encoder: sharp, targetFormat: 'webp', resize: [n, n] })
  await doc.transform(dedup(), weld(), prune({ keepAttributes: true }))
  for (const mesh of doc.getRoot().listMeshes()) {
    const ratio = keep(mesh.getName(), !!folder)
    if (ratio < 1) for (const p of mesh.listPrimitives()) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio, error: folder ? 0.02 : 0.03 })
  }
  await doc.transform(
    textureCompress({ ...size(folder ? 1024 : 2048), slots: /baseColor/, quality: 86 }),
    textureCompress({ ...size(folder ? 512 : 1024), slots: /metallicRoughness/, quality: 82 }),
    textureCompress({ ...size(1024), slots: /normal/, quality: 82 }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  )
  await io.write(`${to}/${folder}${sheet}.glb`, doc)
})))
