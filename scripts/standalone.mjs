// Produce a portable WebGL build with no network or local server dependency.
import { build } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { ships } from '../src/campaign.ts'

const embedded = {}
const data = (mime, bytes) => 'data:' + mime + ';base64,' + Buffer.from(bytes).toString('base64')
for (const folder of ['', 'light/'])
  for (const name of ships) {
    const path = '/ships/' + folder + name + '.glb'
    embedded[path] = data('model/gltf-binary', await readFile('public' + path))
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
for (const image of ['orbit', 'orbit1', 'orbit2', 'orbit3', 'orbit4', 'orbit5', 'rangers', 'officers', 'envoys']) {
  const path = '/' + image + '.webp'
  styles = styles.replaceAll(path, data('image/webp', await readFile('public' + path)))
}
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
    () => '<script type="module">const RANGERS_SHIPS=' + JSON.stringify(embedded) + ';\n' + js + '</script>',
  )
await mkdir('portable', { recursive: true })
await writeFile('portable/Rangers.html', html)
console.log('Saved portable/Rangers.html')
