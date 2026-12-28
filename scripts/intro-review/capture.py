"""Capture the built intro with all lettering visible and game controls hidden."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys

output = Path(__file__).parent / 'frames'
output.mkdir(exist_ok=True)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/chromium', args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1600,'height':900}, reduced_motion='reduce')
    page.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/')
    page.locator('[data-act=watchIntro]').evaluate('b=>b.click()')
    page.locator('[data-act=pauseScene]').evaluate('b=>b.click()')
    page.add_style_tag(content='.openingTools{visibility:hidden!important} *{animation-delay:-30s!important;animation-duration:0s!important}')
    for i in range(len(page.request.get(page.url + 'review/notes').json()['panels'])):
        page.evaluate('async()=>{await document.fonts.ready;await document.querySelector(".page img").decode()}')
        image = page.locator('.page img').get_attribute('src').split('/')[-1].split('.')[0]
        print(i+1, image,flush=True)
        page.locator('.page').screenshot(path=output / (image+'.jpg'),quality=94)
        page.locator('[data-act=nextScene]').evaluate('b=>b.click()')
    browser.close()
