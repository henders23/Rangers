"""Cuts the versions of the comic pictures that leave somebody out, for when they've died.
Nothing is drawn: each is a crop of a picture we have, or has a shadow painted over whoever was at the back.
Run from the repository root: python3 art/tools/without.py"""
from PIL import Image, ImageDraw, ImageFilter, ImageOps

here = 'public/comic/'
full, big, wide, small, tall = 1560 / 854, 917 / 854, 917 / 417, 623 / 417, 770 / 854
# name: picture, shape of its panel, left and right edge, and how far down the middle is.
cuts = {
    'graves-sira': ('graves', small, .41, 1, .42),
    'watchers-two': ('watchers', wide, 0, .655, .63),
    'redline-teller': ('redline', full, .485, 1, .5),
    'redline-grist': ('redline', full, 0, .6, .45),
    'radio-brack': ('radio', full, .5, 1, .42),
    'underice-brack': ('underice', full, .45, 1, .45),
    'glass-teller': ('glass', full, 0, .745, .4),
    'glass-grist': ('glass', full, .18, 1, .4),
    'glass-alone': ('glass', full, .2, .75, .35),
    'haven-market-crowd': ('haven-market', full, .4, 1, .5),
    'bake-dovi': ('bake', tall, 0, .37, .42),
    'bake-sira': ('bake', tall, .69, 1, .45),
    'yale-door': ('yale', small, 0, .86, .45),
    'whistle-two': ('whistle', wide, 0, .655, .34),
    'alone-brack': ('alone', big, .1, .6, .63),
    'lookback-bunks': ('lookback', small, .43, 1, .45),
    'lookback-hask': ('lookback', small, 0, .5, .33),
    'lookback-brack': ('lookback', small, .675, .872, .6),
    'chart-sira': ('chart', full, .47, 1, .27),
    'kit-brack': ('kit', full, .37, 1, .42),
    'cleaning-three': ('cleaning', full, 0, .64, .42),
    'cleaning-brack': ('cleaning', full, 0, .385, .42),
    'tally-alone': ('tally', small, .44, .76, .62),
    'receipts-two': ('receipts', small, .315, 1, .42),
    'rusk-three': ('rusk', big, 0, .71, .5),
    'vohn-alone': ('vohn', small, 0, .66, .4),
    'listening-two': ('listening', tall, 0, .49, .58),
    'faces-hask': ('faces', .6, 0, .2, .4), 'faces-sira': ('faces', .6, .205, .397, .36), 'faces-moth': ('faces', .6, .4, .59, .42),
    'faces-teller': ('faces', .6, .575, .79, .42), 'faces-grist': ('faces', .6, .775, 1, .42),
    'slice-sira': ('slice', tall, .02, .51, .5),
    'scouts-ax4': ('scouts', full, .32, 1, .5),
    'scouts-vohn': ('scouts', full, 0, .72, .5),
    'scouts-window': ('scouts', full, .28, .74, .5),
    'invoices-assessor': ('invoices', small, 0, .5, .3),
    'borrow-assessor': ('borrow', small, 0, .56, .4),
    'ladder-two': ('ladder', big, .43, .98, .27),
    'castigondoor-dutch': ('castigondoor', wide, .455, 1, .42),
    'castigondoor-moth': ('castigondoor', wide, 0, .435, .4),
    'castigondoor-door': ('castigondoor', wide, .74, 1, .38),
    'turnguns-juno': ('turnguns', small, 0, .62, .45),
    'tidying-pell': ('tidying', wide, 0, .665, .45),
    'facing-wray': ('facing', full, .43, 1, .5),
    'quarter-screen': ('quarter', full, .02, .5, .38),
    'namesread-grist': ('namesread', full, 0, .53, .32),
    'drumdoor-brack': ('drumdoor', tall, 0, .38, .22),
    'hears-hask': ('hears', tall, 0, .44, .3),
    'war-drum-krell': ('war-drum', tall, .5, 1, .6),
    'allradios-brack': ('allradios', tall, .13, .47, .42),
    'stairs-wray': ('stairs', 1.25, 0, .5, .4),
    'rota-brack': ('rota', 1.25, 0, .45, .27),
    'cheering-juno': ('cheering', 1.25, .27, .72, .45),
    'speech-brack': ('speech', 1.25, .33, 1, .45),
}
def cut(source, shape, left, right, middle):
    im = Image.open(here + source + '.webp').convert('RGB')
    w, h = im.size
    x0, x1 = left * w, right * w
    tall_ = (x1 - x0) / shape
    if tall_ > h:  # Too tall for the picture, so take the full height and as much of the width as fits.
        mid, tall_ = (x0 + x1) / 2, h
        x0, x1 = mid - h * shape / 2, mid + h * shape / 2
        if left == 0: x0, x1 = 0, h * shape
        if right == 1: x0, x1 = w - h * shape, w
    y = min(max(middle * h - tall_ / 2, 0), h - tall_)
    return im.crop(tuple(round(v) for v in (x0, y, x1, y + tall_)))
def shade(source, shapes, soft=26):
    """Whoever's standing at the back is in shadow."""
    im = Image.open(here + source + '.webp').convert('RGB')
    mask = Image.new('L', im.size, 0)
    for s in shapes: ImageDraw.Draw(mask).polygon(s, fill=255)
    im.paste((3, 3, 4), mask=mask.filter(ImageFilter.GaussianBlur(soft)))
    return im
def bridge():
    """The bridge with nobody leaning on the rail. The other end of it, turned round, and more of the console."""
    im = Image.open(here + 'bridge.webp').convert('RGBA')
    w, h = im.size
    end = ImageOps.mirror(im.crop((0, 0, 250, 500)))
    im.paste(end.crop((0, 340, 250, 500)), (w - 21 - 250, 340))
    im.paste(ImageOps.mirror(im.crop((1420, 340, 1479, 500))), (1479 - 38, 340))
    desk = im.crop((1000, 500, 1105, h))
    im.paste(desk, (1000, 500))
    for i in range(5):
        im.paste(ImageOps.mirror(desk) if i % 2 == 0 else desk, (1105 + i * 105, 500))
    return im
if __name__ == '__main__':
    for name, spec in cuts.items(): cut(*spec).save(here + name + '.webp', quality=88, method=6)
    shade('tally', [[(125, 60), (420, 60), (420, 330), (395, 425), (250, 440), (125, 440)], [(1185, 80), (1400, 80), (1500, 300), (1490, 590), (1330, 600), (1150, 640), (1085, 540), (1085, 380)]]).save(here + 'tally-two.webp', quality=88, method=6)
    bridge().save(here + 'bridge-three.webp', quality=90, method=6)
