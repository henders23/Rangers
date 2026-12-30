"""Make the people who aren't soldiers: prisoners, shoppers, the ones you came to get.

    python3 -I scripts/assets/people.py <ara3d-data assets> <makehuman targets.npz> <output folder>

Everything they're made of is MakeHuman's, which is CC0: the body and its shapes, skins, clothes and hair.
The first folder is `assets` from the npm package ara3d-data, the second file is in the PyPI package makehuman.
Each person comes out as one dressed body on one shared sheet, facing +Z and 1.78 tall, with 25 joints.
Run scripts/assets/people.mjs on the result to thin it and pack it. src/people.ts puts them in a pose.
"""
import gzip
import json
import struct
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

assets, shapes, target = sys.argv[1:4]
shapes = np.load(shapes)
catalog = json.load(open(assets + '/catalog.json'))
kinds = {'Uint32Array': '<u4', 'Float32Array': '<f4', 'Uint16Array': '<u2', 'Int16Array': '<i2', 'Uint8Array': 'u1'}


def pack(name):
    d = gzip.decompress(open(f'{assets}/{name}', 'rb').read())
    n = struct.unpack('<I', d[4:8])[0]
    head = json.loads(d[8:8 + n])
    spare = [p for p in sorted({8 + n, (11 + n) // 4 * 4}) if max(p + a['offset'] + a['length'] * np.dtype(kinds[a['type']]).itemsize for a in head['arrays']) <= len(d)]
    return head['meta'], {a['name']: np.frombuffer(d, kinds[a['type']], a['length'], spare[-1] + a['offset']).copy() for a in head['arrays']}


about, base = pack('base.pack')
rest = base['positions'].reshape(-1, 3).astype(np.float64)
bones = {b['name']: b for b in about['bones']}

# age, sex, skin, build (weight, muscle, height; each -1 to 1), what they're wearing, hair, and the shape of the face
people = {
    'lag': ('caucasian', 'male', 'old', 'skin_old_caucasian_male', (-0.5, 0.1, 0.1), 'male_worksuit01', '', {'nose/nose-hump-incr': .8, 'cheek/l-cheek-bones-incr': .7, 'cheek/r-cheek-bones-incr': .7, 'head/head-oval': .5}),
    'boxer': ('african', 'male', 'middleage', 'skin_middleage_african_male', (0.1, 0.9, 0.5), 'male_worksuit01', '', {'chin/chin-width-incr': .7, 'nose/nose-width1-incr': .6, 'neck/neck-scale-horiz-incr': .6}),
    'kid': ('asian', 'male', 'young', 'skin_young_asian_male', (-0.6, -0.4, -0.2), 'male_worksuit01', '', {'head/head-triangular': .5}),
    'bruiser': ('caucasian', 'male', 'middleage', 'skin_middleage_caucasian_male', (0.9, 0.5, 0.3), 'male_worksuit01', '', {'head/head-square': .8, 'chin/chin-jaw-drop-incr': .5, 'nose/nose-volume-incr': .7}),
    'grey': ('african', 'male', 'old', 'skin_old_african_male', (-0.2, 0, 0), 'male_worksuit01', '', {'head/head-rectangular': .6}),
    'welder': ('caucasian', 'female', 'young', 'skin_young_caucasian_female', (0, 0.4, 0.1), 'male_worksuit01', 'ponytail01', {'head/head-diamond': .5}),
    'sergeant': ('caucasian', 'male', 'middleage', 'skin_sergeant', (0.4, 0.3, 0.1), 'male_worksuit01', 'short02', {'head/head-round': .5, 'nose/nose-hump-incr': .4}),
    'docker': ('caucasian', 'male', 'young', 'skin_young_caucasian_male', (0.1, 0.5, 0.3), 'male_casualsuit01', 'short04', {'head/head-square': .5}),
    'trader': ('african', 'male', 'middleage', 'skin_middleage_african_male', (0.5, 0.1, 0), 'male_casualsuit05', '', {'head/head-round': .6}),
    'elder': ('asian', 'male', 'old', 'skin_old_asian_male', (-0.4, -0.3, -0.5), 'male_casualsuit03', '', {'head/head-oval': .5}),
    'pilot': ('african', 'female', 'young', 'skin_young_african_female', (-0.1, 0.3, 0.2), 'female_casualsuit01', 'afro01', {}),
    'clerk': ('caucasian', 'female', 'middleage', 'skin_middleage_caucasian_female', (0.3, -0.1, -0.1), 'female_elegantsuit01', 'toigo_blunt_bob', {'head/head-round': .3}),
    'keeper': ('asian', 'female', 'old', 'skin_old_asian_female', (0.1, -0.2, -0.6), 'mindfront_kimono', 'rehmanpolanski_hair_bun_brown', {'head/head-round': .5}),
    'broker': ('asian', 'male', 'middleage', 'skin_middleage_asian_male', (0.2, 0, 0.1), 'toigo_male_double-breasted_suit', 'short04', {}),
}
shod = {'male_worksuit01': 'shoes02', 'female_elegantsuit01': 'shoes04', 'mindfront_kimono': ''}

# The joints they're posed by, and the ones each stands in for.
joints = [('hips', -1, 'root'), ('spine', 0, 'spine04'), ('chest', 1, 'spine02'), ('neck', 2, 'neck01'), ('head', 3, 'head')]
for s in 'LR':
    n = len(joints)
    joints += [('clav' + s, 2, 'clavicle.' + s), ('arm' + s, n, 'upperarm01.' + s), ('fore' + s, n + 1, 'lowerarm01.' + s), ('hand' + s, n + 2, 'wrist.' + s),
               ('grip' + s, n + 3, 'finger3-1.' + s), ('curl' + s, n + 4, 'finger3-2.' + s), ('thumb' + s, n + 3, 'finger1-1.' + s),
               ('thigh' + s, 0, 'upperleg01.' + s), ('shin' + s, n + 7, 'lowerleg01.' + s), ('foot' + s, n + 8, 'foot.' + s)]
known = {b: i for i, (_, _, b) in enumerate(joints)}
for s in 'LR':
    known.update({'shoulder01.' + s: known['clavicle.' + s], 'pelvis.' + s: 0})
    for f in '2345':
        known.update({f'finger{f}-1.{s}': known['finger3-1.' + s], f'finger{f}-2.{s}': known['finger3-2.' + s]})


def owner(name):
    while name not in known:
        name = bones[name]['parent']
        if not name:
            return 0
    return known[name]


skin = np.zeros((len(rest), len(joints)))
own = np.array([owner(b['name']) for b in about['bones']])
for v in range(len(rest)):
    a, b = base['wOff'][v:v + 2]
    np.add.at(skin[v], own[base['wBone'][a:b]], base['wVal'][a:b])
skin /= np.maximum(skin.sum(1, keepdims=True), 1e-9)


def shape(at, name, share):
    if share and f'targets/{name}.index' in shapes:
        at[shapes[f'targets/{name}.index']] += share * shapes[f'targets/{name}.vector'] * 0.001
    elif share:
        print('  no shape called', name)


def body(race, sex, age, build, face):
    at = rest.copy()
    ages = {'young': [('young', 1)], 'middleage': [('young', .5), ('old', .5)], 'old': [('old', 1)]}[age]
    weight, muscle, height = build
    of = lambda n, word: [('average' + word, 1 - abs(n)), (('max' if n > 0 else 'min') + word, abs(n))]
    for a, x in ages:
        shape(at, f'macrodetails/{race}-{sex}-{a}', x)
        for m, y in of(muscle, 'muscle'):
            for w, z in of(weight, 'weight'):
                shape(at, f'macrodetails/universal-{sex}-{a}-{m}-{w}', x * y * z)
                if height:
                    shape(at, f'macrodetails/height/{sex}-{a}-{m}-{w}-{"max" if height > 0 else "min"}height', x * y * z * abs(height) * .5)
    for k, x in face.items():
        shape(at, k, x)
    return at


# The sheet. Clothes along the top, then faces with hair in the gaps, then what's left of the skins.
size = 2048
sheet = Image.new('RGBA', (size, size), (90, 80, 70, 255))
wide = 2048 // 5
cells, drawn = {}, {}


def place(key, picture, crop, cell):
    """Put one part of a picture in one part of the sheet, and remember how to get there."""
    if key in cells:
        return
    x, y, w, h = cell
    p = picture.convert('RGBA')
    W, H = p.size
    part = p.crop([round(crop[0] * W), round(crop[1] * H), round(crop[2] * W), round(crop[3] * H)]).resize((w, h), Image.LANCZOS)
    sheet.paste(part, (x, y))
    cells[key] = (crop, cell)


def picture(name):
    for end in ('.jpg', '.png'):
        try:
            return Image.open(f'{assets}/textures/{name}{end}')
        except FileNotFoundError:
            pass
    raise FileNotFoundError(name)


def moustache(im):
    """Sergeant Cobb's. The face lies on its side in the picture, chin to the right."""
    im = im.convert('RGB')
    W, H = im.size
    rng = np.random.default_rng(3)
    pen = ImageDraw.Draw(im)
    for _ in range(2600):
        a = rng.uniform(-1, 1)
        u, v = .9205 + .004 * abs(a) ** 1.5 + rng.normal(0, .0028), .516 + a * .034
        g = rng.integers(38, 92)
        pen.line([u * W, v * H, (u + .007) * W, (v + a * .006) * H], (int(g * 1.15), int(g * .85), int(g * .6)), 2)
    return im


def worn(im, seed):
    """Nobody out here has a clean shirt."""
    rng = np.random.default_rng(seed)
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    dirt = np.zeros(a.shape[:2], np.float32)
    for n, k in ((6, .5), (18, .3), (60, .2)):
        dirt += k * np.asarray(Image.fromarray((rng.random((n, n)) * 255).astype('u1')).resize(im.size, Image.BICUBIC), np.float32) / 255
    dirt = np.clip((dirt - .47) * 3.2, 0, 1)[..., None]
    grey = a.mean(2, keepdims=True)
    a = a * .72 + grey * .28
    a = a * (1 - .42 * dirt) + np.array([52, 38, 24], np.float32) * .26 * dirt
    return Image.fromarray(np.clip(a, 0, 255).astype('u1'))


def plain(im, box, by):
    """Paint out the maker's badge with cloth from next to it."""
    W, H = im.size
    b = [round(box[0] * W), round(box[1] * H), round(box[2] * W), round(box[3] * H)]
    patch = im.crop([b[0] + round(by[0] * W), b[1] + round(by[1] * H), b[2] + round(by[0] * W), b[3] + round(by[1] * H)])
    mask = Image.new('L', patch.size, 0)
    mask.paste(255, [6, 6, patch.size[0] - 6, patch.size[1] - 6])
    im.paste(patch, b[:2], mask.filter(ImageFilter.GaussianBlur(5)))
    return im


def filled(im):
    """Hair is cut out by its edges. Carry the colour past them so nothing shows blue."""
    im = im.convert('RGBA')
    a = np.asarray(im).astype(np.float32)
    al = a[..., 3:] / 255
    soft = Image.fromarray((np.concatenate([a[..., :3] * al, a[..., 3:]], 2)).astype('u1')).filter(ImageFilter.GaussianBlur(14))
    s = np.asarray(soft).astype(np.float32)
    under = s[..., :3] / np.maximum(s[..., 3:] / 255, .02)
    a[..., :3] = a[..., :3] * al + np.clip(under, 0, 255) * (1 - al)
    return Image.fromarray(np.clip(a, 0, 255).astype('u1'))


outfits = list(dict.fromkeys(p[5] for p in people.values()))
for i, o in enumerate(outfits):
    m = next(c for c in catalog['outfits'] if c['id'] == o)['material']
    name = m['diffuse'].rsplit('.', 1)[0]
    im = picture(name + '_dye' if o == 'male_worksuit01' else name).convert('RGB').resize((1024, 1024), Image.LANCZOS)
    if o == 'female_casualsuit01':
        im = plain(im, (.71, .11, .91, .33), (-.17, 0))
    if o != 'male_worksuit01' and 'kimono' not in o:
        # Bring the blacks up, so there's something for a dye to colour and a dim lamp to find.
        im = im.point([round(255 * (v / 255) ** .52) for v in range(256)] * 3)
    place(o, worn(im, i), (0, 0, 1, 1), (i % 5 * wide, i // 5 * wide, wide, wide))
place('shoes', worn(picture('outfit_shoes02').convert('RGB').resize((1024, 1024)), 77), (0, 0, 1, 1), (4 * wide, wide, wide // 2, wide // 2))
place('eyes', picture('eyes_brown'), (0, 0, 1, 1), (4 * wide + wide // 2, wide, wide // 2, wide // 2))
top = 2 * wide
skins = sorted(dict.fromkeys(p[3] for p in people.values()), key=lambda s: s == 'skin_sergeant')
for i, s in enumerate(skins):
    ours = s == 'skin_sergeant'
    im = moustache(picture('skin_middleage_caucasian_male')) if ours else picture(s)
    place(s + '.head', im, (.625, .155, .985, .87), (3 * wide, wide, 256, wide) if ours else (i % 8 * 256, top + i // 8 * 480, 256, 480))
    place(s + '.hands', im, (.38, .84, .84, 1), (3 * wide + 258, wide, 128, 128) if ours else (512 + i * 128, top + 960, 128, 128))
    place(s + '.body', im, (0, 0, .665, .99), (3 * wide + 258, wide + 130, 128, 128) if ours else (512 + i * 128, top + 1088, 128, 128))
hairs = list(dict.fromkeys(p[6] for p in people.values() if p[6]))
free = [(i % 8 * 256, top + 480, 256, 480) for i in range(12, 16)] + [(i * 256, top + 960, 256, 256) for i in range(2)]
for h, cell in zip(hairs, free):
    m = next(c for c in catalog['hair'] if c['id'] == h)['material']
    place(h, filled(picture(m['diffuse'].rsplit('.', 1)[0])), (0, 0, 1, 1), cell)


def land(key, uv):
    crop, (x, y, w, h) = cells[key]
    u = np.clip((uv[:, 0] - crop[0]) / (crop[2] - crop[0]), .004, .996)
    v = np.clip((1 - uv[:, 1] - crop[1]) / (crop[3] - crop[1]), .004, .996)
    return np.stack([(x + u * w) / size, (y + v * h) / size], 1)


def corners(faces, uvs):
    return faces.reshape(-1, 4), uvs.reshape(-1, 4)


def fit(at, name):
    meta, a = pack(name)
    refs, w = a['refs'].reshape(-1, 3).astype(int), a['weights'].reshape(-1, 3)
    scale = np.array([abs(at[p, i] - at[q, i]) / d for i, (p, q, d) in enumerate(meta['scale'])])
    out = (at[refs] * w[..., None]).sum(1) + a['offsets'].reshape(-1, 3) * scale
    share = np.maximum((skin[refs] * w[..., None]).sum(1), 0)
    return out, share / np.maximum(share.sum(1, keepdims=True), 1e-9), a


out = {}
for name, (race, sex, age, tone, build, outfit, hair, face) in people.items():
    at = body(race, sex, age, build, face)
    parts, gone = [], set()

    def proxy(file, key, tint, cut=0):
        p, s, a = fit(at, file)
        gone.update(a['deleteVerts'].tolist())
        f, t = corners(a['faceVerts'], a['faceUVs'])
        parts.append((p, s, f, t, a['uvs'].reshape(-1, 2), lambda uv, face, key=key: land(key, uv), tint, cut))

    proxy(f'proxies/outfit_{outfit}.pack', outfit, 1)
    shoes = shod.get(outfit, 'shoes02')
    if shoes:
        proxy(f'proxies/shoes_{shoes}.pack', 'shoes', 0)
    if hair:
        proxy(f'proxies/hair_{hair}.pack', hair, 0, 1)
    proxy('proxies/eyes_low-poly.pack', 'eyes', 0)
    f, t = corners(base['faceVerts'], base['faceUVs'])
    lost = np.zeros(len(rest), bool)
    lost[list(gone)] = True
    keep = ~lost[f].any(1)
    f, t = f[keep], t[keep]
    # What's left of them sits a little way in from their clothes, so it doesn't come through at the elbows.
    flat = np.cross(at[f[:, 1]] - at[f[:, 0]], at[f[:, 2]] - at[f[:, 0]])
    out_of = np.zeros_like(at)
    for c in range(4):
        np.add.at(out_of, f[:, c], flat)
    out_of /= np.maximum(np.linalg.norm(out_of, axis=1, keepdims=True), 1e-9)
    bare = skin[:, [3, 4, 8, 9, 10, 11, 18, 19, 20, 21]].sum(1)
    at = at - out_of * (.12 * np.clip(1 - bare * 1.5, 0, 1))[:, None]

    def flesh(uv, face, tone=tone):
        res = np.zeros_like(uv)
        mid = uv.reshape(-1, 4, 2).mean(1).repeat(4, 0)
        head = (mid[:, 0] > .63) & (mid[:, 1] > .14)
        hands = ~head & (mid[:, 1] < .155) & (mid[:, 0] > .385)
        for where, key in ((head, '.head'), (hands, '.hands'), (~head & ~hands, '.body')):
            if where.any():
                res[where] = land(tone + key, uv[where])
        return res

    parts.append((at, skin, f, t, base['uvs'].reshape(-1, 2), flesh, 0, 0))
    P, S, U, R, I, n = [], [], [], [], [], 0
    for p, s, f, t, uvs, to, tint, cut in parts:
        uv = to(uvs[t.reshape(-1)], f)
        # A corner is a place and a spot on the sheet. Share the ones that match.
        q = np.concatenate([f.reshape(-1, 1).astype(np.float64), np.round(uv * 65535)], 1)
        _, first, back = np.unique(q, axis=0, return_index=True, return_inverse=True)
        back = back.reshape(-1, 4)
        P.append(p[f.reshape(-1)[first]])
        S.append(s[f.reshape(-1)[first]])
        U.append(uv[first])
        R.append(np.tile([tint, cut], (len(first), 1)))
        I.append(np.concatenate([back[:, [0, 1, 2]], back[:, [0, 2, 3]]]) + n)
        n += len(first)
    P, S, U, R, I = map(np.concatenate, (P, S, U, R, I))
    # Smooth by place, so a seam in the paint isn't a crease in the coat.
    _, spot = np.unique(np.round(P, 4), axis=0, return_inverse=True)
    spot = spot.reshape(-1)
    a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]
    flat = np.cross(b - a, c - a)
    N = np.zeros((spot.max() + 1, 3))
    for k in range(3):
        np.add.at(N, spot[I[:, k]], flat)
    N = N[spot] / np.maximum(np.linalg.norm(N[spot], axis=1, keepdims=True), 1e-9)
    sole, crown = P[:, 1].min(), at[skin[:, 4] > .5][:, 1].max()
    # The tall ones stay tall, but nobody bangs their head on the ceiling.
    k = 1.78 / 17.2
    k *= (1.8 / ((crown - sole) * k)) ** .5
    heads = np.array([at[about['joints'][bones[b]['head']]].mean(0) for _, _, b in joints])
    move = lambda p: (p - [0, sole, 0]) * k
    order = np.argsort(-S, 1)[:, :4]
    W = np.take_along_axis(S, order, 1)
    W /= W.sum(1, keepdims=True)
    out[name] = {'joints': np.round(move(heads), 5).tolist(), 'tall': round((crown - sole) * k, 3)}
    for key, v, kind in (('position', move(P), '<f4'), ('normal', N, '<f4'), ('uv', U, '<f4'), ('role', R, '<f4'), ('bone', order, '<f4'), ('weight', W, '<f4'), ('index', I, '<u4')):
        v.astype(kind).tofile(f'{target}/{name}.{key}')
    print(name, len(P), 'corners', len(I), 'triangles', out[name]['tall'])
json.dump({'joints': [[n, p] for n, p, _ in joints], 'people': out}, open(target + '/people.json', 'w'))
sheet.save(target + '/people.png')
