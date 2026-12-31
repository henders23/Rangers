// Build a single local file, including the two ships, decoder and typefaces.
import { shipEffects } from '../src/audio.ts'
import { build } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
const result = await build({
  configFile: false,
  logLevel: 'error',
  build: {
    write: false, modulePreload: false, assetsInlineLimit: 1_000_000,
    rolldownOptions: { input: 'dead-zone.html', output: { codeSplitting: false } },
  },
})
const chunks = result.output.filter(x=>x.type==='chunk')
const styles = result.output.find(x=>x.fileName.endsWith('.css'))
if (chunks.length!==1 || !styles || /url\(["']?\/assets/.test(styles.source)) throw Error('Unexpected duel assets')
const models = {}
for (const name of ['alien']) {
  models[name] = (await readFile('public/ships/'+name+'.glb')).toString('base64')
}
const hull = '/comic/kestrel-hull.webp', art = { [hull]: 'data:image/webp;base64,'+(await readFile('public'+hull)).toString('base64') }
const sounds = {}
for (const name of shipEffects) {
  const path = '/audio/'+name+'.mp3'
  sounds[path] = 'data:audio/mpeg;base64,'+(await readFile('public'+path)).toString('base64')
}
const notices = await readFile('public/THIRD-PARTY.txt','utf8')
const script = chunks[0].code.replace(/<\/script/gi,'<\\/script')
const html = (await readFile('dead-zone.html','utf8'))
  .replace('/ranger.svg','data:image/svg+xml;base64,'+(await readFile('public/ranger.svg')).toString('base64'))
  .replace('</head>',()=>'<style>'+styles.source+'</style><template>'+notices.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></head>')
  .replace('<script type="module" src="/src/duel/main.ts"></script>',()=>'<script type="module">const DUEL_MODELS='+JSON.stringify(models)+',RANGERS_ART='+JSON.stringify(art)+',RANGERS_AUDIO='+JSON.stringify(sounds)+';\n'+script+'</script>')
await mkdir('portable',{recursive:true})
await writeFile('portable/Kestrel-9-Dead-Zone.html',html)
console.log('Saved portable/Kestrel-9-Dead-Zone.html')
