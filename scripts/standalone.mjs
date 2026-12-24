// Produce a portable WebGL build with no network or local server dependency.
import { build } from 'vite'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { ships } from '../src/campaign.ts'

const embedded = {}
const data = (mime, bytes) => 'data:' + mime + ';base64,' + Buffer.from(bytes).toString('base64')
for (const folder of ['', 'light/'])
  for (const name of ships) {
    const path = '/ships/' + folder + name + '.glb'
    embedded[path] = data('model/gltf-binary', await readFile('public' + path))
  }
// Recordings, soldiers and weapons are looked up by the same paths the web build requests.
const embed = async (folder, extension, mime) =>
  Object.fromEntries(await Promise.all(
    (await readdir('public' + folder)).filter((f) => f.endsWith(extension))
      .map(async (f) => [folder + f, data(mime, await readFile('public' + folder + f))])))
const recordings = await embed('/audio/', '.mp3', 'audio/mpeg')
const soldiers = {
  ...(await embed('/soldiers/', '.glb', 'model/gltf-binary')),
  ...(await embed('/soldiers/light/', '.glb', 'model/gltf-binary')),
}
const result = await build({
  configFile: false,
  logLevel: 'error',
  build: { write: false, modulePreload: false, rolldownOptions: { output: { codeSplitting: false } } },
})
const out = result.output
const css = out.find((x) => x.fileName.endsWith('.css'))
const app = out.find((x) => x.type === 'chunk' && x.isEntry)
if (out.filter((x) => x.type === 'chunk').length !== 1 || !app || !css)
  throw Error('Expected one script and a stylesheet')
let styles = css.source
for (const x of out.filter((x) => /\.woff2?$/.test(x.fileName))) {
  styles = styles.replaceAll('/' + x.fileName, data('font/' + x.fileName.split('.').at(-1), x.source))
}
for (const image of ['orbit', 'orbit1', 'orbit2', 'orbit3', 'orbit4', 'orbit5', 'rangers', 'recruits', 'stills', 'stills2', 'officers', 'envoys', 'armoury', 'dock', 'council']) {
  // Each picture is stored once, however many rules use it.
  const path = '/' + image + '.webp'
  const uses = new RegExp('url\\(["\']?' + path.replace('.', '\\.') + '["\']?\\)', 'g')
  if (!uses.test(styles)) continue
  styles = styles.replace(uses, 'var(--art-' + image + ')') + ':root{--art-' + image + ':url(' + data('image/webp', await readFile('public' + path)) + ')}'
}
// Pictures hung inside a 3D scene, and the comic pages.
const art = { '/dock.webp': data('image/webp', await readFile('public/dock.webp')), ...(await embed('/comic/', '.webp', 'image/webp')), ...(await embed('/ships/art/', '.webp', 'image/webp')) }
const icon = data('image/svg+xml', await readFile('public/ranger.svg'))
const js = app.code.replaceAll('/ranger.svg', icon).replace(/<\/script/gi, '<\\/script')
const notices = await readFile('public/THIRD-PARTY.txt', 'utf8')
const html = (await readFile('index.html', 'utf8'))
  .replace('/ranger.svg', icon)
  .replace(
    '</head>',
    () =>
      '<style>' +
      styles +
      '</style><template id="notices">' +
      notices.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
      '</template></head>',
  )
  .replace(
    '<script type="module" src="/src/main.ts"></script>',
    () => '<script type="module">const RANGERS_SHIPS=' + JSON.stringify(embedded) + ',RANGERS_AUDIO=' + JSON.stringify(recordings) +
      ',RANGERS_ART=' + JSON.stringify(art) +
      ',RANGERS_SOLDIERS=' + JSON.stringify(soldiers) + ';\n' + js + '</script>',
  )
await mkdir('portable', { recursive: true })
await writeFile('portable/The-Coyotes-of-Kestrel-9.html', html)
console.log('Saved portable/The-Coyotes-of-Kestrel-9.html')
