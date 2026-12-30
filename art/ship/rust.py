# Kestrel 9 before anybody's looked after her: the same two drawings, gone to rust, with plates missing and others welded over.
# Writes public/comic/kestrel-*-rust.webp. Run it from the top of the repository. The ink's never touched, so everything else still lines up.
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H = 1680, 1117
rng = np.random.default_rng(9)
def noise(cell, stretch=1):
    small = Image.fromarray((rng.random((H // cell + 3, W // (cell * stretch) + 3)) * 255).astype(np.uint8))
    return np.asarray(small.resize((W, H), Image.BICUBIC), np.float32) / 255
def clouds(cells): return sum(noise(c) * 2.0 ** -i for i, c in enumerate(cells)) / sum(2.0 ** -i for i in range(len(cells)))
step = lambda a, lo, hi: np.clip((a - lo) / (hi - lo), 0, 1)
soft = lambda a, r: np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
field = clouds([110, 46, 18, 7]); fine = clouds([9, 4]); drip = noise(5) * .6 + noise(11) * .4
# Where it starts, and where the wet's carried it: straight down, thinner as it goes.
seed = step(field + .14 * fine, .59, .61)
run = np.zeros_like(seed); carry = np.zeros(W, np.float32)
long = np.interp(np.arange(W), np.arange(0, W + 7, 7), rng.random(len(np.arange(0, W + 7, 7))) ** 2)
for y in range(H):
    carry = np.maximum(seed[y], carry * (.86 + .115 * long))
    run[y] = carry
run = step(run * (.55 + .9 * noise(4, 1)), .42, .52)
deep = step(field + .16 * fine, .665, .69)
def ramp(l, stops):
    xs = [s[0] for s in stops]
    return np.stack([np.interp(l, xs, [s[1][c] for s in stops]) for c in range(3)], -1)
rust = [(0, (6, 4, 4)), (.25, (62, 30, 20)), (.5, (108, 58, 36)), (.75, (150, 92, 60)), (1, (200, 150, 112))]
old = [(0, (4, 3, 4)), (.25, (34, 18, 16)), (.5, (74, 36, 24)), (.75, (112, 60, 38)), (1, (160, 100, 70))]
# Plates that have gone, and plates off some other ship. Corners go round the edge.
gone = [[(1250, 326), (1318, 291), (1323, 344), (1263, 372)], [(1030, 672), (1090, 652), (1090, 704), (1030, 732)], [(196, 640), (262, 600), (318, 622), (250, 664)], [(452, 960), (494, 935), (494, 1010), (452, 1040)]]
welded = [([(1445, 130), (1520, 98), (1552, 118), (1476, 152)], (118, 74, 54)), ([(1118, 470), (1180, 436), (1186, 486), (1124, 520)], (92, 112, 122)), ([(772, 786), (824, 783), (822, 832), (774, 834)], (138, 130, 98)), ([(880, 415), (935, 390), (962, 410), (905, 436)], (92, 112, 122))]
for name, keep in (('hull', None), ('cutaway', 'open')):
    im = Image.open(f'public/comic/kestrel-{name}.webp').convert('RGBA'); px = np.asarray(im, np.float32); rgb, a = px[..., :3], px[..., 3:]
    l = (rgb @ np.array([.3, .59, .11], np.float32)) / 255
    # With her side off there are rooms in there. They're dark, not rusty.
    inside = np.zeros((H, W), np.float32)
    if keep:
        hull = np.asarray(Image.open('public/comic/kestrel-hull.webp').convert('RGB'), np.float32)
        inside = step(soft(np.abs(hull - rgb).max(-1) / 255 * 1.6, 9), .16, .24)
    out = rgb * .82 + (l[..., None] * np.array([150, 138, 122], np.float32) + 6) * .18
    mask = run[..., None] * .86; out = out * (1 - mask) + ramp(l, rust) * mask
    mask = deep[..., None] * .92; out = out * (1 - mask) + ramp(l * 1.05, old) * mask
    # Soot over the engines, and up the sides behind them.
    yy, xx = np.mgrid[0:H, 0:W]; soot = np.clip(1 - np.hypot((xx - 170) / 420, (yy - 900) / 330), 0, 1) * (.6 + .7 * field)
    out *= (1 - .62 * np.clip(soot, 0, 1))[..., None]
    out *= (.8 + .28 * step(field, .35, .7))[..., None]
    room = rgb * np.array([.64, .58, .54], np.float32) + l[..., None] * np.array([10, 9, 14], np.float32)
    out = out * (1 - inside[..., None]) + room * inside[..., None]
    pic = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)); big = 3
    def lay(quad, fill, draw):
        xs, ys = zip(*quad); box = (min(xs) - 12, min(ys) - 12, max(xs) + 12, max(ys) + 12)
        if inside[min(ys):max(ys), min(xs):max(xs)].mean() > .25: return
        part = pic.crop(box).resize(((box[2] - box[0]) * big, (box[3] - box[1]) * big), Image.LANCZOS)
        draw(ImageDraw.Draw(part, 'RGBA'), [((x - box[0]) * big, (y - box[1]) * big) for x, y in quad], fill)
        pic.paste(part.resize((box[2] - box[0], box[3] - box[1]), Image.LANCZOS), box[:2])
    at = lambda q, u, v: tuple((q[0][i] * (1 - u) + q[1][i] * u) * (1 - v) + (q[3][i] * (1 - u) + q[2][i] * u) * v for i in (0, 1))
    def hole(d, q, _):
        # Torn, not cut. The ribs are the bits nobody wanted.
        torn = [at(q, *p) for p in [(0, 0), (.3, .05), (.42, -.02), (.7, .04), (1, 0), (.95, .35), (1, .6), (1, 1), (.66, .93), (.5, 1.01), (.2, .95), (0, 1), (.05, .6), (0, .3)]]
        d.polygon(torn, fill=(13, 11, 14, 255))
        for u in (.3, .72):
            d.line([at(q, u, .1), at(q, u, .92)], fill=(66, 42, 32, 255), width=20); d.line([at(q, u + .035, .1), at(q, u + .035, .92)], fill=(24, 16, 15, 255), width=9)
        d.line([at(q, .04, .52), at(q, .96, .47)], fill=(58, 37, 29, 255), width=13)
        d.line(torn + torn[:2], fill=(7, 6, 7, 255), width=9, joint='curve')
    def patch(d, q, c):
        d.polygon(q, fill=(*c, 205)); d.polygon([at(q, 0, 0), at(q, 1, 0), at(q, .72, .4), at(q, 0, .62)], fill=(255, 240, 215, 26))
        d.line(q + [q[0], q[1]], fill=(12, 10, 10, 255), width=8, joint='curve')
        for u, v in [(u, v) for u in (.1, .37, .63, .9) for v in (.12, .88)] + [(.07, .5), (.93, .5)]:
            x, y = at(q, u, v); d.ellipse((x - 6, y - 6, x + 6, y + 6), fill=(24, 18, 16, 255)); d.ellipse((x - 5, y - 6, x + 1, y - 1), fill=(190, 168, 140, 255))
        # A weld bead that wandered.
        for i in range(26):
            x, y = at(q, i / 25, 1.02); d.arc((x - 7, y - 6, x + 7, y + 8), 200, 20, fill=(188, 176, 160, 210), width=3)
    for q in gone: lay(q, None, hole)
    for q, c in welded: lay(q, c, patch)
    result = np.dstack([np.asarray(pic, np.uint8), a[..., 0].astype(np.uint8)])
    Image.fromarray(result, 'RGBA').save(f'public/comic/kestrel-{name}-rust.webp', quality=82, method=6)
