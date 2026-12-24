"""Run a real-time, offline four-gun duel. Requires Playwright and Chromium."""
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright


def report(label, intervals):
    frames = sorted(intervals)
    if not frames:
        raise RuntimeError('Missing frames during ' + label)
    fps = len(frames) * 1000 / sum(frames)
    p95 = frames[int(len(frames) * .95)]
    print(f'{label}: {fps:.1f} fps, p95 {p95:.1f} ms, {sum(t > 34 for t in frames)} frames over 34 ms')


def benchmark(path):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=shutil.which('chromium'),
            args=['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
                  '--autoplay-policy=no-user-gesture-required'],
        )
        page = browser.new_page(viewport={'width': 1280, 'height': 720}, reduced_motion='no-preference')
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))

        def block(route):
            errors.append('Unexpected network request ' + route.request.url[:100])
            route.abort()

        # Supply just the saved HTML from disk, with no server or additional assets.
        url = 'http://127.0.0.1/duel.html'
        page.route('**/*', block)
        page.route(url, lambda route: route.fulfill(path=path, content_type='text/html; charset=utf-8'))
        page.add_init_script("""
          window.get = selector => document.body.shadowRoot?.querySelector(selector)
          window.played = 0
          window.tones = 0
          const start = AudioBufferSourceNode.prototype.start
          AudioBufferSourceNode.prototype.start = function (...args) {
            if (this.buffer) played++
            return start.apply(this, args)
          }
          const makeTone = AudioContext.prototype.createOscillator
          AudioContext.prototype.createOscillator = function (...args) {
            tones++
            return makeTone.apply(this, args)
          }
        """)
        page.goto(url)
        page.wait_for_function("get('#load')?.hidden", polling=200, timeout=60000)
        page.wait_for_timeout(650)
        frames, played, tones = page.evaluate("""async () => {
          get('#pin0-Weapons').click()
          get('#pin1-Reactor').click()
          for (const lock of get('#guns').querySelectorAll('.auto')) lock.click()
          const frames = []
          const begin = performance.now()
          let previous
          while (get('#overlay').hidden) {
            const now = await new Promise(requestAnimationFrame)
            if (now - begin > 120000) throw Error('Duel timed out')
            if (previous) frames.push([now - previous, get('#battle').classList.contains('ending')])
            previous = now
          }
          return [frames, played, tones]
        }""")
        report('Weapons', [t for t, final in frames if not final])
        report('Destruction', [t for t, final in frames if final])
        report('Full duel', [t for t, _ in frames])
        print(f'{played} recorded sounds, {tones} oscillators')
        browser.close()
        if errors or not played or tones:
            raise RuntimeError(errors or 'Expected recorded effects only')


if __name__ == '__main__':
    benchmark(Path(sys.argv[1] if len(sys.argv) > 1 else 'portable/Kestrel-9-Dead-Zone.html'))
