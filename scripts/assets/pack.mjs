// Compress models from soldiers.py for the web.
// Needs @gltf-transform/{core,extensions,functions}, meshoptimizer and sharp.
// node scripts/assets/pack.mjs <blender output> public/soldiers
// Then run thin.mjs on the result: the game expects the shorter triangle lists it adds.
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, meshopt, prune, textureCompress, weld } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'
import sharp from 'sharp'
import { mkdirSync, readdirSync } from 'node:fs'

const [from, to] = process.argv.slice(2)
await MeshoptEncoder.ready
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
for (const folder of ['', 'light/']) {
  mkdirSync(to + '/' + folder, { recursive: true })
  await Promise.all(readdirSync(from + '/' + folder).filter((f) => f.endsWith('.glb')).map(async (file) => {
    const doc = await io.read(from + '/' + folder + file)
    if (folder)
      for (const mat of doc.getRoot().listMaterials())
        mat.setNormalTexture(null).setMetallicRoughnessTexture(null).setMetallicFactor(0.15).setRoughnessFactor(0.68)
    const size = (n) => ({ encoder: sharp, targetFormat: 'webp', resize: [n, n] })
    await doc.transform(
      dedup(), weld(), prune({ keepExtras: true }),
      textureCompress({ ...size(folder ? 512 : 1024), slots: /baseColor/, quality: 84 }),
      textureCompress({ ...size(1024), slots: /normal/, quality: 80 }),
      textureCompress({ ...size(512), slots: /metallicRoughness/, quality: 76 }),
      textureCompress({ ...size(256), slots: /emissive/, quality: 80 }),
      meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
    )
    await io.write(to + '/' + folder + file, doc)
  }))
}
