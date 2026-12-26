// Photographs one set of comic pages as the game shows them, without playing up to it.
// Start the game with `npx vite --port 5199`, then for example:
//   node art/tools/pages.cjs act3 forge
//   node art/tools/pages.cjs act3 drift lent
// The first word is the file in src, the second is the set, and the third is the choice, for sets that depend on one.
// Pictures land in the folder named by OUT, or in the system's temporary folder. Needs Playwright.
const { chromium } = require('playwright')
const [file, set, choice] = process.argv.slice(2)
const out = process.env.OUT || require('os').tmpdir()
;(async () => {
  const browser = await chromium.launch()
  for (const [width, height] of [[1280, 720], [1920, 1080]]) {
    const page = await browser.newPage({ viewport: { width, height } })
    page.on('response', (r) => r.status() > 399 && console.log('missing', r.url()))
    await page.goto(process.env.GAME || 'http://localhost:5199/')
    await page.waitForSelector('.cover')
    const count = await page.evaluate(async ([file, set, choice]) => {
      const P = await import('/src/pages.ts'), { profiles } = await import('/src/roster.ts')
      const found = (await import('/src/' + file + '.ts'))[set]
      const beats = (typeof found === 'function' ? found(choice) : found).filter((b) => !('panels' in b) || b.shown === b.panels.length - 1)
      const art = (name) => name && '/comic/' + name + '.webp'
      const tools = '<span class="folio">10 / 12</span><button>Back</button><button data-act="pauseScene">Pause</button><button>Skip [Esc]</button><button data-act="nextScene">Next</button>'
      const still = document.createElement('style')
      still.textContent = '#ui * { animation: none !important }'
      document.head.append(still)
      window.show = (i) => {
        const b = beats[i]
        document.querySelector('#ui').innerHTML =
          'panels' in b ? P.speechPage(b.panels.map((p) => ({ ...p, art: art(p.art) })), b.shown, tools, b.all)
          : 'caption' in b ? P.captionPage(b.caption, art(b.picture) || '', tools, '', b.lowLines, b.faction)
          : b.illustration ? P.illustratedPage(b.illustration, art(b.illustration), b.lines, tools)
          : P.talkPage(b.cast.map((who) => ({ name: typeof who === 'number' ? profiles[who].name : who, art: art(P.portrait(who)) })), b.lines.map(([who, text]) => ({ side: who === b.cast[0] ? 0 : 1, text })), tools)
      }
      return beats.length
    }, [file, set, choice])
    for (let i = 0; i < count; i++) {
      await page.evaluate((i) => window.show(i), i)
      await page.waitForFunction(() => [...document.querySelectorAll('#ui img')].every((x) => x.complete))
      const path = require('path').join(out, `${set}${choice ? '-' + choice : ''}-${i + 1}-${width}.png`)
      await page.screenshot({ path })
      console.log(path)
    }
  }
  await browser.close()
})()
