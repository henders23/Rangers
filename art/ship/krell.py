# Kestrel 9 after Mission 6, wearing what was left of Vohn's fleet. The plates are cut from the three Krell warships in public/ships/art,
# which run along the same line as she does, so they only need leaning a little. Writes public/comic/kestrel-*-krell.webp.
# Run it from the top of the repository. Each piece is (ship, outline on that ship, three points there, where they go on Kestrel 9).
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H = 1680, 1117
ships = {n: Image.open(f'public/ships/art/krell-{n}.webp').convert('RGBA') for n in ('ironclad', 'dread-fortress', 'blood-fang')}
pieces = [
    # The flagship's broadside, along the bow.
    ('dread-fortress', [(321, 541), (330, 535), (470, 460), (512, 436), (594, 400), (640, 424), (690, 443), (690, 470), (668, 500), (672, 512), (668, 536), (668, 556), (616, 590), (603, 580), (546, 612), (528, 632), (500, 634), (372, 682), (364, 676), (362, 588)],
     [(322, 541), (594, 402), (372, 680)], [(1240, 322), (1530, 140), (1300, 502)]),
    # Straps and blisters off an ironclad, amidships.
    ('ironclad', [(432, 394), (452, 392), (540, 344), (552, 350), (598, 405), (622, 412), (622, 504), (600, 520), (560, 540), (500, 570), (496, 454)],
     [(436, 394), (546, 346), (498, 570)], [(934, 630), (1092, 498), (996, 758)]),
    # A winglet with teeth, over the one that never matched.
    ('blood-fang', [(278, 598), (322, 580), (322, 562), (340, 552), (380, 527), (410, 532), (450, 578), (470, 588), (490, 580), (478, 604), (482, 636), (462, 652), (432, 668), (392, 668), (320, 686), (374, 650), (386, 642), (280, 612)],
     [(278, 600), (410, 533), (390, 668)], [(492, 950), (640, 868), (612, 1040)]),
]
def lean(src, dst):
    a = np.array([[x, y, 1] for x, y in dst], float); s = np.array(src, float)
    return np.concatenate([np.linalg.solve(a, s[:, 0]), np.linalg.solve(a, s[:, 1])])
def fit(ship, outline, src, dst):
    big = ships[ship]; mask = Image.new('L', (big.width * 4, big.height * 4))
    ImageDraw.Draw(mask).polygon([(x * 4, y * 4) for x, y in outline], fill=255)
    part = np.asarray(big, np.uint8).copy(); part[..., 3] = np.minimum(part[..., 3], np.asarray(mask.resize(big.size, Image.LANCZOS)))
    # Premultiplied, or the magenta nobody can see gets into the edges.
    pre = part.astype(np.float32); pre[..., :3] *= pre[..., 3:] / 255
    k = lean(src, dst)
    chans = [np.asarray(Image.fromarray(pre[..., c]).transform((W, H), Image.AFFINE, tuple(k), Image.BICUBIC)) for c in range(4)]
    a = np.clip(chans[3], 0, 255); rgb = np.stack(chans[:3], -1) / np.maximum(a, 1)[..., None] * 255
    return np.clip(rgb, 0, 255), a / 255
def lay(base, alpha, rgb, a):
    # An ink line round each piece, and the shadow it throws on her.
    m = Image.fromarray((a * 255).astype(np.uint8)); line = np.asarray(m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.6)), np.float32) / 255
    dark = np.asarray(m.filter(ImageFilter.GaussianBlur(7)), np.float32) / 255; dark = np.roll(dark, (9, 5), (0, 1)) * .55
    out = base * (1 - dark[..., None]); out = out * (1 - line[..., None]) + np.array([12, 11, 14]) * line[..., None]
    out = out * (1 - a[..., None]) + rgb * a[..., None]
    return out, np.maximum(alpha, line)
hull = np.asarray(Image.open('public/comic/kestrel-hull.webp').convert('RGBA'), np.float32)
for name in ('hull', 'cutaway'):
    px = np.asarray(Image.open(f'public/comic/kestrel-{name}.webp').convert('RGBA'), np.float32); out, alpha = px[..., :3].copy(), px[..., 3] / 255
    off = np.abs(hull[..., :3] - out).max(-1) > 40
    for piece in pieces:
        rgb, a = fit(*piece)
        # With her side off, whatever was bolted to that side is off too.
        if off[a > .5].mean() > .3: print(name, 'without', piece[0]); continue
        out, alpha = lay(out, alpha, rgb * np.array([1.06, 1.05, 1.03]) + 5, a)
    Image.fromarray(np.dstack([np.clip(out, 0, 255), alpha * 255]).astype(np.uint8), 'RGBA').save(f'public/comic/kestrel-{name}-krell.webp', quality=82, method=6)
# The hold on the day Munoz brings them in: the same plates, stood on the deck under the lamp.
def bring(im, ship, outline, src, dst, warm):
    global W, H
    W, H = im.size; rgb, a = fit(ship, outline, src, dst); W, H = 1680, 1117
    px = np.asarray(im.convert('RGB'), np.float32)
    # Inked like the room is: harder blacks, and what light there is comes from the lamp up on the right.
    l = rgb @ np.array([.3, .59, .11]); lit = np.clip((l / 255 - .1) * 2.4, 0, 1.15)[..., None]
    out = (rgb * .75 + l[..., None] * np.array([1.05, .8, .55]) * .25) * lit * np.array(warm)
    big = Image.fromarray((a * 255).astype(np.uint8)); line = np.asarray(big.filter(ImageFilter.MaxFilter(7)), np.float32)[..., None] / 255
    dark = np.roll(np.asarray(big.filter(ImageFilter.GaussianBlur(22)), np.float32), (22, -16), (0, 1))[..., None] / 255 * .75
    px = px * (1 - dark) * (1 - line) + 5 * line
    return Image.fromarray(np.clip(px * (1 - a[..., None]) + out * a[..., None], 0, 255).astype(np.uint8))
hold = Image.open('public/comic/room-hold.webp').convert('RGB')
bow, side, wing = pieces
# The big one's still on the hoist.
def chain(im, x, y):
    d = ImageDraw.Draw(im)
    for n, top in enumerate(range(y, -20, -17)):
        box = (x - (6 if n % 2 else 3), top - 21, x + (6 if n % 2 else 3), top)
        d.rounded_rectangle([box[0] - 3, box[1] - 3, box[2] + 3, box[3] + 3], 6, fill=(6, 5, 6)); d.rounded_rectangle(box, 5, outline=(150, 112, 70), width=4)
for x, y in ((690, 480), (1105, 285)): chain(hold, x, y)
hold = bring(hold, *bow[:3], [(530, 545), (1150, 255), (622, 800)], [1.25, 1.12, .95])
hold = bring(hold, *wing[:3], [(30, 700), (400, 560), (330, 880)], [1.1, 1.0, .85])
hold.save('public/comic/krell-plates.webp', quality=82, method=6)
