# One face, pressed against glass with its mouth open, as a picture of how far each bit sticks out.
# Shapes are MakeHuman's (CC0). Run it like people.py: python3 -I face.py <assets> <targets.npz> <src/faceShape.ts>
import base64
import os
import re
import sys

import numpy as np

here = os.path.dirname(os.path.abspath(__file__))
target = sys.argv[3]
# The first part of people.py loads everybody and knows how to shape them.
code = open(here + '/people.py').read()
exec(compile(code[:code.index('# The sheet.')], 'people.py', 'exec'))

at = body('caucasian', 'male', 'old', (-0.7, 0, 0), {'cheek/l-cheek-bones-incr': .9, 'cheek/r-cheek-bones-incr': .9, 'head/head-oval': .6})
for k, x in {'mouth-open': 1.1, 'eyebrows-left-inner-up': .8, 'eyebrows-right-inner-up': .8}.items():
    shape(at, 'expression/units/caucasian/' + k, x)
quads = base['faceVerts'].reshape(-1, 4).astype(int)
quads = quads[(skin[quads, 4].min(1) > .5)]
tris = np.concatenate([quads[:, [0, 1, 2]], quads[:, [0, 2, 3]]])
head = at[np.unique(quads)]
mid, top = head[:, 0].mean(), head[:, 1].max()
front = head[head[:, 2] > np.quantile(head[:, 2], .72)]
low = np.quantile(head[head[:, 2] > np.quantile(head[:, 2], .5)][:, 1], .01)
across, down = 40, 60
# Not much of the top of their head: it's the eyes and the mouth that matter, and we're looking down at them.
top -= (top - low) * .2
tall = (top - low) * 1.02
wide = tall / 1.5
deep = np.full((down, across), -9.0)
xs, ys = mid + (np.arange(across) / (across - 1) - .5) * wide, top - np.arange(down) / (down - 1) * tall
for t in at[tris]:
    a, b, c = t
    d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
    if abs(d) < 1e-14:
        continue
    for j in np.where((ys >= t[:, 1].min()) & (ys <= t[:, 1].max()))[0]:
        for i in np.where((xs >= t[:, 0].min()) & (xs <= t[:, 0].max()))[0]:
            u = ((xs[i] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (ys[j] - a[1])) / d
            v = ((b[0] - a[0]) * (ys[j] - a[1]) - (xs[i] - a[0]) * (b[1] - a[1])) / d
            if u >= -1e-6 and v >= -1e-6 and u + v <= 1 + 1e-6:
                deep[j, i] = max(deep[j, i], a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2]))
most = deep.max()
span = tall * .42
flat = np.clip((deep - most) / span + 1, 0, 1)
# Nothing behind the eyes, and nothing behind the mouth.
_, eyes = pack('proxies/eyes_low-poly.pack')
eyes = at[eyes['refs'].reshape(-1, 3).astype(int)].mean(1)
gx, gy = np.meshgrid(xs, ys)
for s in (-1, 1):
    e = eyes[(eyes[:, 0] - mid) * s > 0].mean(0)
    flat -= .34 * np.exp(-((gx - e[0]) / (wide * .1)) ** 2 - ((gy - e[1]) / (tall * .038)) ** 2)
    print('eye', (e[0] - mid) / wide, (top - e[1]) / tall)
flat = np.clip(flat, 0, 1)
print(np.array2string((flat[::4, ::4] * 9).astype(int)), 'tall', tall, 'wide', wide)
data = base64.b64encode((flat * 255).round().astype(np.uint8).tobytes()).decode()
open(target, 'w').write(f"""// Made by scripts/assets/face.py from MakeHuman's shapes (CC0): how far a face sticks out, {across} across and {down} down.
export const across = {across}, down = {down}
export const far = '{data}'
""")
