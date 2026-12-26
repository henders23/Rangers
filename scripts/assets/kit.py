"""Build the set the squad fights on, in Blender.

    python3 scripts/assets/kit.py <output folder> [texture size] [piece ...]

Every piece is made from bevelled solids, one tile to a unit, standing on y = 0. The paint, rust, chipped
edges, contact shadows and ink are worked out by Cycles and baked into two shared sheets, so a whole deck
is a handful of draw calls. The two sheets can be built at once by naming their pieces. Then run scripts/assets/packkit.mjs on the result.

Each face carries what it's made of. `tint` says who decides the colour in the game: 0 is as painted here,
1 is the walls' colour, 2 is the trim's. `glow` is lamps and screens. Needs the bpy package (Blender 5).
"""
import math
import os
import random
import sys

import bpy
import bmesh
from mathutils.bvhtree import BVHTree
from mathutils import Euler, Matrix, Vector

out = sys.argv[1]
size = int(sys.argv[2]) if len(sys.argv) > 2 else 2048
only = sys.argv[3:]
os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# What things are made of: colour, roughness, metal, tint, glow.
rgb = lambda h: tuple(((c / 255 + 0.055) / 1.055) ** 2.4 if c > 10 else c / 255 / 12.92 for c in ((h >> 16) & 255, (h >> 8) & 255, h & 255))
stuff = {
    'clad': (0xd2d2ce, 0.55, 0.1, 1, 0), 'trim': (0xd2d2ce, 0.5, 0.1, 2, 0),
    'steel': (0x8a8f92, 0.42, 0.8, 0, 0), 'dark': (0x34373a, 0.6, 0.5, 0, 0), 'black': (0x17181a, 0.7, 0.2, 0, 0),
    'deck': (0xb9b9b6, 0.6, 0.35, 1, 0), 'rubber': (0x202123, 0.9, 0, 0, 0), 'brass': (0xb08a45, 0.38, 0.85, 0, 0),
    'copper': (0x9a5a38, 0.42, 0.8, 0, 0), 'orange': (0xd0671f, 0.55, 0.05, 0, 0), 'yellow': (0xd9a024, 0.55, 0.05, 0, 0),
    'red': (0xa62f1d, 0.5, 0.05, 0, 0), 'olive': (0x6c7347, 0.65, 0.05, 0, 0), 'tan': (0xa98757, 0.75, 0, 0, 0),
    'teal': (0x3f7672, 0.55, 0.05, 0, 0), 'cream': (0xdccfae, 0.7, 0, 0, 0), 'wood': (0x7c5232, 0.7, 0, 0, 0),
    'cloth': (0x8a5a42, 0.95, 0, 0, 0), 'cloth2': (0x5c6f6a, 0.95, 0, 0, 0), 'cloth3': (0x8c7d58, 0.95, 0, 0, 0),
    'rock': (0xa39a8e, 0.95, 0, 1, 0), 'ice': (0xa9d2e2, 0.22, 0, 0, 0), 'leaf': (0x86ad58, 0.95, 0, 0, 0), 'leaf2': (0x5f8f4e, 0.95, 0, 0, 0),
    'flesh': (0x7a5a90, 0.5, 0, 1, 0), 'crystal': (0x8c74e0, 0.25, 0.1, 0, 0.25), 'paper': (0xd9ceb0, 0.9, 0, 0, 0),
    'lamp': (0xffffff, 0.4, 0, 2, 1), 'amber': (0xffb03a, 0.4, 0, 0, 1), 'cyan': (0x7fe6ff, 0.4, 0, 0, 1), 'green': (0x6dffb0, 0.4, 0, 0, 1),
    'hot': (0xff5a1c, 0.4, 0, 0, 1), 'violet': (0xb18cff, 0.4, 0, 0, 1),
}
pieces = {}


class Piece:
    """Coordinates are the game's: x across, y up, z towards you."""

    def __init__(self, name, sheet):
        self.name, self.sheet = name, sheet
        self.bm = bmesh.new()
        lay = self.bm.faces.layers
        self.col = lay.float_vector.new('paint')
        self.kind = lay.float_vector.new('kind')
        self.role = lay.float_vector.new('role')
        self.pivot = Matrix()
        self.shift = 0

    def add(self, source, mat, at, turn=(0, 0, 0), shade=1.0, smooth=False):
        color, rough, metal, tint, glow = stuff[mat]
        m = self.pivot @ Matrix.Translation(at) @ Euler(turn, 'XYZ').to_matrix().to_4x4()
        flip = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
        source.transform(flip @ m)
        table = {}
        for v in source.verts:
            table[v] = self.bm.verts.new(v.co)
        for f in source.faces:
            try:
                g = self.bm.faces.new([table[v] for v in f.verts])
            except ValueError:
                continue
            g[self.col] = Vector(c * shade for c in rgb(color))
            g[self.kind] = Vector((rough, metal, glow))
            g[self.role] = Vector((tint, glow, 1 if smooth else 0))
        source.free()

    def box(self, x, y, z, w, h, d, mat='clad', bevel=0.012, turn=(0, 0, 0), shade=1.0, taper=1.0, cuts=1):
        b = bmesh.new()
        bmesh.ops.create_cube(b, size=1)
        for v in b.verts:
            k = taper if v.co.y > 0 else 1
            v.co = Vector((v.co.x * w * k, v.co.y * h, v.co.z * d * k))
        bevel = min(bevel, 0.45 * min(w, h, d))
        if bevel > 0.002:
            bmesh.ops.bevel(b, geom=b.edges[:], offset=bevel, segments=cuts, affect='EDGES', profile=0.5)
        self.add(b, mat, (x, y, z), turn, shade)

    def tube(self, x, y, z, r, long, mat='steel', axis='y', sides=14, r2=None, bevel=0.0, turn=None, shade=1.0):
        b = bmesh.new()
        bmesh.ops.create_cone(b, cap_ends=True, segments=sides, radius1=r, radius2=r if r2 is None else r2, depth=long)
        if bevel:
            bmesh.ops.bevel(b, geom=[e for e in b.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-5], offset=bevel, segments=1, affect='EDGES')
        b.transform(Matrix.Rotation(-math.pi / 2, 4, 'X'))
        spin = turn or {'x': (0, 0, math.pi / 2), 'y': (0, 0, 0), 'z': (math.pi / 2, 0, 0)}[axis]
        self.add(b, mat, (x, y, z), spin, shade, True)

    def ball(self, x, y, z, w, h, d, mat='steel', rough=0.0, seed=0, detail=2, turn=(0, 0, 0), shade=1.0):
        b = bmesh.new()
        bmesh.ops.create_icosphere(b, subdivisions=detail, radius=0.5)
        rnd = random.Random(seed)
        off = [rnd.random() * 9 for _ in range(6)]
        for v in b.verts:
            p = v.co.copy()
            if rough:
                n = math.sin(p.x * 7 + off[0]) * math.sin(p.y * 8 + off[1]) * math.sin(p.z * 7 + off[2]) + 0.5 * math.sin(p.x * 17 + off[3]) * math.sin(p.y * 15 + off[4]) * math.sin(p.z * 16 + off[5])
                p *= 1 + rough * n
                # Strata: it breaks along flats.
                p.y += rough * 0.4 * (round(p.y * 5) / 5 - p.y)
            v.co = Vector((p.x * w, p.y * h, p.z * d))
        self.add(b, mat, (x, y, z), turn, shade, not rough)

    def bolts(self, points, r=0.014, mat='steel', up=(0, 1, 0), high=0.012):
        for p in points:
            turn = (0, 0, 0) if up[1] else ((math.pi / 2, 0, 0) if up[2] else (0, 0, math.pi / 2))
            self.tube(*p, r, high, mat, sides=6, turn=turn)

    def pipe(self, path, r, mat='steel', sides=10):
        """A run of pipe with a collar at each bend."""
        for a, b in zip(path, path[1:]):
            a, b = Vector(a), Vector(b)
            way = b - a
            q = Vector((0, 1, 0)).rotation_difference(way.normalized()).to_euler('XYZ')
            mid = (a + b) / 2
            self.tube(mid.x, mid.y, mid.z, r, way.length, mat, sides=sides, turn=q)
        for p in path[1:-1]:
            self.ball(*p, r * 2.3, r * 2.3, r * 2.3, mat, detail=2)

    def place(self, x=0, y=0, z=0, turn=0):
        self.pivot = Matrix.Translation((x, y, z)) @ Matrix.Rotation(turn, 4, 'Y')


def piece(name, sheet='set'):
    def wrap(fn):
        if only and not any(name.startswith(o) for o in only):
            return fn
        p = Piece(name, sheet)
        fn(p)
        pieces[name] = p
        return fn
    return wrap


pi = math.pi
ring = lambda n, r, y, phase=0.0: [(r * math.cos(phase + i * 2 * pi / n), y, r * math.sin(phase + i * 2 * pi / n)) for i in range(n)]

# ---- Floors. The top of the plate is y = 0, with a gap round it that reads as a seam. ----
base = lambda p, mat='black': p.box(0, -0.06, 0, 1, 0.03, 1, mat, 0)


def seam(p):
    for s in (-1, 1):
        p.box(0, -0.06, s * 0.48, 1, 0.03, 0.04, 'black', 0)
        p.box(s * 0.48, -0.06, 0, 0.04, 0.03, 0.92, 'black', 0)


@piece('floor.plate')
def _(p):
    seam(p)
    p.box(0, -0.022, 0, 0.986, 0.044, 0.986, 'deck', 0.014)
    p.bolts([(sx * 0.43, 0, sz * 0.43) for sx in (-1, 1) for sz in (-1, 1)], 0.017, 'steel', high=0.01)


@piece('floor.quad')
def _(p):
    base(p)
    for sx in (-1, 1):
        for sz in (-1, 1):
            p.box(sx * 0.2455, -0.022, sz * 0.2455, 0.482, 0.044, 0.482, 'deck', 0.012, shade=0.95 + 0.07 * (sx == sz))
            p.bolts([(sx * 0.44, 0, sz * 0.44)], 0.014, 'steel', high=0.008)


@piece('floor.long')
def _(p):
    base(p)
    for i, w in enumerate((0.36, 0.24, 0.36)):
        z = (-0.309, 0, 0.309)[i]
        p.box(0, -0.022, z, 0.986, 0.044, w - 0.008, 'deck', 0.012, shade=(1, 0.86, 1)[i])
    for x in (-0.36, -0.12, 0.12, 0.36):
        p.box(x, 0.0005, 0, 0.12, 0.007, 0.05, 'dark', 0.003)


@piece('floor.tread')
def _(p):
    seam(p)
    p.box(0, -0.024, 0, 0.986, 0.042, 0.986, 'deck', 0.012, shade=0.86)
    for i in range(9):
        for j in range(9):
            if (i + j) % 2 == 0:
                p.box((i - 4) * 0.104, -0.002, (j - 4) * 0.104, 0.078, 0.009, 0.02, 'steel', 0.004, turn=(0, pi / 4 if i % 2 else -pi / 4, 0), shade=0.95)


@piece('floor.grate')
def _(p):
    base(p)
    p.pipe([(-0.5, -0.05, -0.2), (0.5, -0.05, -0.2)], 0.035, 'copper')
    p.pipe([(-0.5, -0.05, 0.14), (0.5, -0.05, 0.14)], 0.05, 'dark')
    for s in (-1, 1):
        p.box(0, -0.02, s * 0.458, 0.986, 0.04, 0.062, 'deck', 0.01)
        p.box(s * 0.458, -0.02, 0, 0.062, 0.04, 0.86, 'deck', 0.01)
    for i in range(11):
        p.box(0, -0.012, (i - 5) * 0.077, 0.86, 0.024, 0.017, 'steel', 0.003)
    for x in (-0.22, 0.22):
        p.box(x, -0.016, 0, 0.02, 0.022, 0.85, 'steel', 0.003)


@piece('floor.vent')
def _(p):
    seam(p)
    p.box(0, -0.024, 0, 0.986, 0.04, 0.986, 'deck', 0.012)
    p.box(0, 0.0, 0, 0.62, 0.01, 0.5, 'dark', 0.004)
    for i in range(7):
        p.box(0, 0.006, (i - 3) * 0.064, 0.56, 0.012, 0.03, 'steel', 0.004, turn=(0.5, 0, 0))
    p.bolts([(sx * 0.28, 0.006, sz * 0.225) for sx in (-1, 1) for sz in (-1, 1)], 0.012)


@piece('floor.hatch')
def _(p):
    seam(p)
    p.box(0, -0.024, 0, 0.986, 0.04, 0.986, 'deck', 0.012)
    p.tube(0, 0.0, 0, 0.36, 0.014, 'dark', sides=28, bevel=0.004)
    p.tube(0, 0.006, 0, 0.31, 0.016, 'trim', sides=28, bevel=0.005)
    p.bolts(ring(10, 0.335, 0.008), 0.012)
    p.box(0, 0.016, 0, 0.22, 0.016, 0.035, 'steel', 0.006)
    for s in (-1, 1):
        p.box(s * 0.12, 0.014, 0, 0.03, 0.02, 0.07, 'dark', 0.005)


@piece('floor.cable')
def _(p):
    base(p)
    for s in (-1, 1):
        p.box(0, -0.022, s * 0.32, 0.986, 0.044, 0.33, 'deck', 0.012)
    for i, m in enumerate(('rubber', 'copper', 'rubber', 'red', 'rubber')):
        p.pipe([(-0.5, -0.03, (i - 2) * 0.05), (0.5, -0.03, (i - 2) * 0.05)], 0.021, m, 8)
    for x in (-0.3, 0.3):
        p.box(x, -0.008, 0, 0.05, 0.022, 0.31, 'steel', 0.005)


@piece('floor.tile')
def _(p):
    base(p, 'dark')
    for i in range(4):
        for j in range(4):
            p.box((i - 1.5) * 0.249, -0.02, (j - 1.5) * 0.249, 0.24, 0.04, 0.24, 'deck', 0.008, shade=0.66 if (i + j) % 2 else 1.05)


@piece('floor.plank')
def _(p):
    seam(p)
    for i in range(6):
        cut = ((i * 7) % 5 - 2) * 0.13
        z = (i - 2.5) * 0.1655
        for a, b in ((-0.495, cut), (cut, 0.495)):
            p.box((a + b) / 2, -0.02, z, b - a - 0.007, 0.04, 0.158, 'deck', 0.006, shade=0.82 + 0.09 * ((i * 3 + (a < -0.4)) % 4))


@piece('floor.scale')
def _(p):
    base(p)
    for j in range(-1, 5):
        for i in range(-1, 5):
            x, z = (i - 1.5 + 0.5 * (j % 2)) * 0.29, (j - 1.5) * 0.25
            if abs(x) < 0.39 and abs(z) < 0.41:
                p.tube(x, -0.018, z, 0.162, 0.04, 'flesh', sides=6, r2=0.135, bevel=0.01, shade=0.8 + 0.12 * ((i * 2 + j) % 3))
    for s in (-1, 1):
        p.box(0, -0.034, s * 0.47, 0.99, 0.03, 0.05, 'flesh', 0.01, shade=0.6)
        p.box(s * 0.47, -0.034, 0, 0.05, 0.03, 0.99, 'flesh', 0.01, shade=0.6)


@piece('floor.earth')
def _(p):
    b = bmesh.new()
    bmesh.ops.create_grid(b, x_segments=8, y_segments=8, size=0.5)
    for v in b.verts:
        x, y = v.co.x, v.co.y
        inside = max(0, 1 - max(abs(x), abs(y)) * 2)
        v.co = Vector((x, 0.028 * inside * (math.sin(x * 9 + 1) * math.sin(y * 8) + 0.5 * math.sin(x * 23) * math.sin(y * 19)) - 0.004, -y))
    p.add(b, 'rock', (0, 0, 0), smooth=True)
    rnd = random.Random(4)
    for i in range(9):
        s = 0.02 + 0.05 * rnd.random() ** 2
        p.ball(rnd.uniform(-0.43, 0.43), 0.004, rnd.uniform(-0.43, 0.43), s * 1.5, s, s * 1.2, 'rock', 0.3, i, 1, shade=0.8)


# ---- Walls. `high` is where the planning board slices them; the uppers go on top when the camera's down there. ----
high = 1.0


def skin(p, mat='dark', tall=high):
    p.box(0, tall / 2, -0.03, 1, tall, 0.05, mat, 0)


def footing(p):
    p.box(0, 0.06, 0.03, 1, 0.12, 0.08, 'dark', 0.012)
    p.box(0, 0.965, 0.026, 1, 0.07, 0.07, 'steel', 0.012)


@piece('wall.panel')
def _(p):
    skin(p)
    footing(p)
    p.box(-0.245, 0.51, 0.018, 0.47, 0.76, 0.05, 'clad', 0.018)
    p.box(0.245, 0.67, 0.018, 0.47, 0.44, 0.05, 'clad', 0.018)
    p.box(0.245, 0.28, 0.012, 0.47, 0.29, 0.04, 'clad', 0.014, shade=0.78)
    p.bolts([(x, y, 0.045) for x in (-0.44, -0.05) for y in (0.17, 0.51, 0.85)] + [(x, y, 0.045) for x in (0.05, 0.44) for y in (0.49, 0.85)], 0.012, up=(0, 0, 1))
    for i in range(4):
        p.box(0.245, 0.19 + i * 0.05, 0.036, 0.36, 0.02, 0.02, 'black', 0.003)


@piece('wall.pipes')
def _(p):
    skin(p, 'black')
    footing(p)
    for y, r, m in ((0.2, 0.05, 'copper'), (0.33, 0.032, 'steel'), (0.47, 0.066, 'trim'), (0.63, 0.032, 'steel'), (0.77, 0.056, 'dark'), (0.88, 0.028, 'copper')):
        p.pipe([(-0.5, y, 0.04), (0.5, y, 0.04)], r, m, 12)
    for x in (-0.36, 0.36):
        p.box(x, 0.54, 0.06, 0.05, 0.8, 0.09, 'steel', 0.01)
        p.bolts([(x, y, 0.108) for y in (0.2, 0.54, 0.88)], 0.012, up=(0, 0, 1))
    p.tube(0.04, 0.47, 0.13, 0.085, 0.022, 'red', 'z', 16, bevel=0.006)
    p.tube(0.04, 0.47, 0.1, 0.02, 0.07, 'steel', 'z', 8)


@piece('wall.locker')
def _(p):
    skin(p)
    footing(p)
    for i in range(3):
        x = (i - 1) * 0.325
        p.box(x, 0.525, 0.03, 0.305, 0.78, 0.075, 'trim' if i != 1 else 'clad', 0.014)
        for k in range(3):
            p.box(x, 0.8 - k * 0.035, 0.069, 0.16, 0.014, 0.008, 'black', 0.002)
        p.box(x + 0.1, 0.53, 0.075, 0.022, 0.1, 0.02, 'steel', 0.005)
        p.box(x - 0.02, 0.68, 0.069, 0.11, 0.045, 0.006, 'paper', 0.002)


@piece('wall.vent')
def _(p):
    skin(p)
    footing(p)
    p.box(0, 0.52, 0.012, 0.96, 0.8, 0.04, 'clad', 0.016)
    p.box(0, 0.6, 0.03, 0.62, 0.5, 0.05, 'steel', 0.018)
    p.box(0, 0.6, 0.052, 0.54, 0.42, 0.012, 'black', 0.004)
    for i in range(8):
        p.box(0, 0.42 + i * 0.052, 0.06, 0.52, 0.03, 0.012, 'steel', 0.004, turn=(0.6, 0, 0))
    p.bolts([(sx * 0.42, y, 0.034) for sx in (-1, 1) for y in (0.17, 0.52, 0.87)], 0.014, up=(0, 0, 1))
    p.box(0, 0.24, 0.036, 0.5, 0.07, 0.012, 'yellow', 0.003)
    for i in range(5):
        p.box((i - 2) * 0.1, 0.24, 0.043, 0.035, 0.07, 0.004, 'black', 0, turn=(0, 0, 0.5))


@piece('wall.screen')
def _(p):
    skin(p)
    footing(p)
    p.box(0, 0.52, 0.012, 0.96, 0.8, 0.04, 'clad', 0.016)
    p.box(-0.12, 0.62, 0.05, 0.56, 0.42, 0.08, 'dark', 0.02)
    p.box(-0.12, 0.62, 0.09, 0.48, 0.34, 0.008, 'cyan', 0.002, shade=0.5)
    for i in range(6):
        p.box(-0.29 + (i * 0.37) % 0.1, 0.75 - i * 0.05, 0.096, 0.09 + 0.14 * ((i * 5) % 4) / 3, 0.015, 0.003, 'cyan', 0)
    p.box(0.33, 0.62, 0.04, 0.2, 0.42, 0.06, 'steel', 0.012)
    for i in range(3):
        for j in range(4):
            p.box(0.27 + i * 0.06, 0.5 + j * 0.08, 0.074, 0.035, 0.035, 0.014, ('amber', 'dark', 'red', 'green', 'dark')[(i * 3 + j * 2) % 5], 0.004)
    p.pipe([(-0.3, 0.42, 0.05), (-0.3, 0.2, 0.05), (0.33, 0.2, 0.05), (0.33, 0.42, 0.05)], 0.02, 'rubber', 8)


@piece('wall.lamp')
def _(p):
    skin(p)
    footing(p)
    for x in (-0.33, 0.33):
        p.box(x, 0.52, 0.02, 0.3, 0.8, 0.05, 'clad', 0.018)
        p.bolts([(x + s * 0.11, y, 0.047) for s in (-1, 1) for y in (0.17, 0.87)], 0.012, up=(0, 0, 1))
    p.box(0, 0.52, 0.0, 0.32, 0.8, 0.03, 'dark', 0.01)
    p.box(0, 0.55, 0.03, 0.13, 0.6, 0.05, 'steel', 0.018)
    p.box(0, 0.55, 0.055, 0.07, 0.52, 0.022, 'lamp', 0.008)
    for y in (0.4, 0.55, 0.7):
        p.box(0, y, 0.07, 0.14, 0.014, 0.018, 'dark', 0.004)


@piece('wall.sheet')
def _(p):
    skin(p, 'black')
    for i in range(8):
        p.tube((i - 3.5) * 0.125, 0.5, 0.0, 0.056, 0.98, 'clad', sides=10, shade=(1, 0.8, 0.95, 1, 0.7, 1, 0.9, 0.85)[i])
    p.box(0.14, 0.44, 0.064, 0.44, 0.36, 0.018, 'trim', 0.006, turn=(0, 0, 0.12))
    p.bolts([(0.14 + sx * 0.17, 0.44 + sy * 0.14, 0.076) for sx in (-1, 1) for sy in (-1, 1)], 0.012, up=(0, 0, 1))
    for y in (0.12, 0.86):
        p.box(0, y, 0.062, 1, 0.06, 0.022, 'dark', 0.006)


@piece('wall.ribs')
def _(p):
    p.box(0, 0.5, -0.03, 1, 1, 0.05, 'flesh', 0, shade=0.3)
    for i in range(5):
        x = (i - 2) * 0.205
        p.ball(x, 0.42, 0.0, 0.2, 1.1, 0.2, 'flesh', detail=3, shade=0.8 + 0.2 * (i % 2))
        p.ball(x, 0.95, 0.01, 0.17, 0.3, 0.16, 'flesh', detail=2, shade=0.6)
    for x in (-0.103, 0.31):
        p.ball(x, 0.5, 0.05, 0.03, 0.5, 0.05, 'lamp', detail=2)


@piece('wall.fort')
def _(p):
    skin(p, 'dark')
    p.box(0, 0.62, 0.0, 1, 0.76, 0.07, 'clad', 0.02)
    for x in (-0.46, 0.46):
        p.box(x, 0.5, 0.03, 0.09, 1, 0.1, 'steel', 0.014)
    for i in range(3):
        for j in range(2 + (i == 0)):
            p.ball(-0.32 + j * 0.31 + 0.12 * (i % 2), 0.08 + i * 0.13, 0.09 - i * 0.02, 0.36, 0.17, 0.24, 'tan', 0.0, i + j, 2, shade=0.75 + 0.12 * ((i + j) % 3))
    p.box(0.1, 0.8, 0.042, 0.3, 0.1, 0.014, 'black', 0.004)


def upper(p, kind):
    p.box(0, 0.5, -0.03, 1, 1, 0.05, 'dark', 0)
    p.box(0, 0.93, 0.05, 1, 0.12, 0.12, 'dark', 0.02)
    if kind:
        p.box(0, 0.42, 0.012, 0.96, 0.76, 0.05, 'clad', 0.02)
        p.box(0, 0.62, 0.04, 0.66, 0.16, 0.05, 'steel', 0.012)
        p.box(0, 0.62, 0.062, 0.56, 0.07, 0.02, 'lamp', 0.006)
        p.bolts([(sx * 0.42, y, 0.04) for sx in (-1, 1) for y in (0.1, 0.72)], 0.014, up=(0, 0, 1))
    else:
        for s in (-1, 1):
            p.box(s * 0.245, 0.42, 0.012, 0.465, 0.76, 0.05, 'clad', 0.02, shade=0.92)
        p.pipe([(-0.5, 0.76, 0.1), (0.5, 0.76, 0.1)], 0.045, 'copper')
        p.pipe([(-0.5, 0.65, 0.08), (0.5, 0.65, 0.08)], 0.028, 'steel')
        for x in (-0.3, 0.3):
            p.box(x, 0.7, 0.1, 0.04, 0.24, 0.09, 'dark', 0.008)


piece('upper.pipes')(lambda p: upper(p, 0))
piece('upper.lamp')(lambda p: upper(p, 1))


@piece('wall.post')
def _(p):
    p.box(0, 0.5, 0, 0.17, 1, 0.17, 'steel', 0.025, shade=0.8)
    p.box(0, 0.07, 0, 0.21, 0.14, 0.21, 'dark', 0.02)
    p.box(0, 0.965, 0, 0.21, 0.07, 0.21, 'dark', 0.018)


# What a wall looks like cut through: a lit rim is added by the game.
def cap(p):
    p.box(0, 0.985, 0, 1, 0.03, 1, 'black', 0)


# Paint wears off anything with less than 0.03 under it, so keep the painted parts thicker than that.
@piece('cap.plain')
def _(p):
    cap(p)
    p.box(0, 1.0, 0, 1, 0.07, 0.66, 'clad', 0.012, shade=0.62)
    p.box(-0.24, 1.04, 0, 0.4, 0.062, 0.5, 'clad', 0.012, shade=0.8)
    p.box(0.24, 1.04, 0, 0.4, 0.062, 0.5, 'clad', 0.012, shade=0.72)
    p.bolts([(x, 1.071, z) for x in (-0.4, -0.08, 0.08, 0.4) for z in (-0.2, 0.2)], 0.013)


@piece('cap.pipes')
def _(p):
    cap(p)
    p.box(0, 1.0, 0, 1, 0.03, 0.7, 'dark', 0.01)
    for z, r, m in ((-0.24, 0.05, 'copper'), (-0.12, 0.034, 'steel'), (0.0, 0.062, 'trim'), (0.14, 0.04, 'steel'), (0.25, 0.046, 'dark')):
        p.pipe([(-0.5, 1.03 + r * 0.4, z), (0.5, 1.03 + r * 0.4, z)], r, m, 10)
    p.box(0.22, 1.07, 0, 0.05, 0.05, 0.66, 'steel', 0.01)


@piece('cap.duct')
def _(p):
    cap(p)
    p.box(0, 1.03, 0, 1, 0.09, 0.56, 'clad', 0.02, shade=0.7)
    for x in (-0.49, 0.0, 0.49):
        p.box(x, 1.03, 0, 0.035, 0.11, 0.6, 'steel', 0.008)
    p.box(-0.24, 1.078, 0, 0.32, 0.012, 0.36, 'black', 0.003)
    for i in range(6):
        p.box(-0.24, 1.083, (i - 2.5) * 0.058, 0.3, 0.014, 0.026, 'steel', 0.004)


@piece('cap.boards')
def _(p):
    cap(p)
    for i, cut in enumerate((-0.18, 0.26, 0.02)):
        for a, b in ((-0.5, cut), (cut, 0.5)):
            p.box((a + b) / 2, 1.01, (i - 1) * 0.215, b - a - 0.012, 0.07, 0.2, 'clad', 0.008, shade=0.6 + 0.11 * ((i * 2 + (a < -0.4)) % 4))
    for s in (-1, 1):
        p.box(0, 1.03, s * 0.37, 1, 0.08, 0.075, 'trim', 0.012, shade=0.8)


@piece('cap.grate')
def _(p):
    cap(p)
    p.pipe([(-0.5, 1.0, -0.12), (0.5, 1.0, -0.12)], 0.045, 'copper', 8)
    p.pipe([(-0.5, 1.0, 0.13), (0.5, 1.0, 0.13)], 0.035, 'dark', 8)
    for s in (-1, 1):
        p.box(0, 1.025, s * 0.335, 1, 0.07, 0.08, 'trim', 0.012)
    for i in range(8):
        p.box((i - 3.5) * 0.125, 1.044, 0, 0.026, 0.022, 0.6, 'steel', 0)


@piece('cap.tray')
def _(p):
    cap(p)
    p.box(0, 1.0, 0, 1, 0.02, 0.62, 'dark', 0)
    for s in (-1, 1):
        p.box(0, 1.03, s * 0.32, 1, 0.085, 0.085, 'clad', 0.01)
    for i, m in enumerate(('rubber', 'red', 'rubber', 'copper', 'teal', 'rubber')):
        z = (i - 2.5) * 0.09
        p.pipe([(-0.5, 1.03, z), (0.5, 1.03, z)], 0.036, m, 7)
    p.box(0.25, 1.068, 0, 0.09, 0.04, 0.6, 'trim', 0.006)


@piece('cap.band')
def _(p):
    cap(p)
    p.box(0, 1.0, 0, 1, 0.07, 0.7, 'clad', 0.014, shade=0.72)
    p.box(0, 1.02, 0, 1, 0.045, 0.36, 'dark', 0)
    for i in range(4):
        p.box((i - 1.5) * 0.25, 1.05, 0, 0.11, 0.055, 0.3, 'trim', 0, turn=(0, 0.6, 0))


@piece('cap.flesh')
def _(p):
    p.box(0, 0.96, 0, 1, 0.06, 1, 'flesh', 0, shade=0.3)
    for i in range(3):
        p.ball(0, 0.98, (i - 1) * 0.3, 1.1, 0.12, 0.3, 'flesh', detail=3, shade=0.65 + 0.12 * i)


# ---- Doors, stairs and the edges of things. Doors run along x. ----
def frame(p):
    for s in (-1, 1):
        p.box(s * 0.445, 0.5, 0, 0.11, 1, 0.5, 'steel', 0.02)
        p.box(s * 0.445, 0.5, 0, 0.125, 0.7, 0.36, 'trim', 0.02)
        p.bolts([(s * 0.445, y, 0.255) for y in (0.08, 0.92)], 0.016, up=(0, 0, 1))
        p.bolts([(s * 0.445, y, -0.255) for y in (0.08, 0.92)], 0.016, up=(0, 0, 1))
    p.box(0, 0.006, 0, 0.8, 0.014, 0.44, 'dark', 0.004)
    for i in range(6):
        for s in (-1, 1):
            p.box((i - 2.5) * 0.13, 0.013, s * 0.16, 0.05, 0.006, 0.09, 'yellow', 0, turn=(0, 0.6, 0))


@piece('door.open')
def _(p):
    frame(p)
    for s in (-1, 1):
        p.box(s * 0.37, 0.45, 0, 0.05, 0.86, 0.14, 'clad', 0.012)
        p.box(s * 0.385, 0.82, 0.2, 0.014, 0.05, 0.05, 'green', 0.004)
        p.box(s * 0.385, 0.82, -0.2, 0.014, 0.05, 0.05, 'green', 0.004)


@piece('door.shut')
def _(p):
    frame(p)
    for s in (-1, 1):
        p.box(s * 0.199, 0.45, 0, 0.39, 0.88, 0.17, 'clad', 0.022)
        p.box(s * 0.21, 0.62, 0, 0.26, 0.3, 0.2, 'trim', 0.03)
        p.box(s * 0.21, 0.2, 0, 0.28, 0.16, 0.19, 'yellow', 0.012)
        for z in (-1, 1):
            for i in range(3):
                p.box(s * (0.11 + i * 0.1), 0.2, z * 0.0965, 0.035, 0.16, 0.004, 'black', 0, turn=(0, 0, 0.5))
            p.box(s * 0.035, 0.45, z * 0.1, 0.03, 0.2, 0.03, 'steel', 0.006)
            p.box(s * 0.385, 0.82, z * 0.2, 0.014, 0.05, 0.05, 'amber', 0.004)
    p.box(0, 0.93, 0, 0.8, 0.07, 0.22, 'steel', 0.015)
    for z in (-1, 1):
        p.box(0, 0.93, z * 0.113, 0.3, 0.03, 0.01, 'amber', 0.003)


@piece('stairs')
def _(p):
    # Up to the right, 0.48 a tile, two tiles to a flight.
    rise = 0.48
    for i in range(5):
        x, y = (i - 2) * 0.2, (i - 2) * rise / 5
        p.box(x + 0.004, y + 0.03, 0, 0.215, 0.036, 0.84, 'steel', 0.008)
        for k in range(5):
            p.box(x, y + 0.05, (k - 2) * 0.16, 0.13, 0.006, 0.07, 'dark', 0.002)
        p.box(x - 0.094, y + 0.05, 0, 0.022, 0.012, 0.82, 'yellow', 0.003)
        p.box(x + 0.1, y - 0.03, 0, 0.012, 0.1, 0.82, 'black', 0)
    lean = math.atan2(rise, 1)
    for s in (-1, 1):
        p.box(0, 0.0, s * 0.455, 1.12, 0.15, 0.05, 'trim', 0.012, turn=(0, 0, lean))
        p.pipe([(-0.5, 0.26 - rise / 2, s * 0.455), (0.5, 0.26 + rise / 2, s * 0.455)], 0.018, 'steel', 8)
        for x in (-0.4, 0.1):
            p.pipe([(x, x * rise, s * 0.455), (x, x * rise + 0.26, s * 0.455)], 0.014, 'steel', 6)


@piece('loft.edge')
def _(p):
    # The outside of the upper deck. It faces +z, and hangs from y = 0 down to the floor.
    p.box(0, -0.06, 0.475, 1, 0.12, 0.07, 'steel', 0.012)
    p.box(0, -0.5, 0.42, 1, 0.86, 0.04, 'black', 0)
    for x in (-0.44, 0.44):
        p.box(x, -0.5, 0.45, 0.1, 0.9, 0.1, 'trim', 0.014)
        p.box(x, -0.9, 0.46, 0.14, 0.1, 0.13, 'dark', 0.012)
    for s in (-1, 1):
        p.box(s * 0.01, -0.5, 0.45, 0.05, 1.02, 0.035, 'steel', 0.008, turn=(0, 0, s * 0.72))
    p.tube(0, -0.5, 0.47, 0.07, 0.03, 'steel', 'z', 12, bevel=0.005)
    p.box(0, -0.105, 0.51, 0.5, 0.025, 0.012, 'lamp', 0.004)
    for i in range(8):
        p.box((i - 3.5) * 0.125, 0.003, 0.43, 0.055, 0.007, 0.11, 'yellow', 0, turn=(0, 0.6, 0))


@piece('loft.rail')
def _(p):
    for x in (-0.48, 0, 0.48):
        p.box(x, 0.13, 0.465, 0.03, 0.27, 0.03, 'dark', 0.006)
    p.pipe([(-0.5, 0.27, 0.465), (0.5, 0.27, 0.465)], 0.021, 'yellow', 8)
    p.pipe([(-0.5, 0.15, 0.465), (0.5, 0.15, 0.465)], 0.012, 'steel', 6)


@piece('rim')
def _(p):
    # The lip of the playable deck. It faces +z.
    p.box(0, -0.05, 0.06, 1, 0.1, 0.12, 'steel', 0.018)
    p.box(0, -0.3, 0.04, 1, 0.42, 0.06, 'dark', 0.01)
    p.pipe([(-0.5, -0.2, 0.1), (0.5, -0.2, 0.1)], 0.036, 'copper')
    p.pipe([(-0.5, -0.31, 0.1), (0.5, -0.31, 0.1)], 0.05, 'dark')
    for s in (-1, 1):
        p.box(s * 0.4, -0.25, 0.1, 0.09, 0.4, 0.1, 'trim', 0.014)
    for i in range(4):
        p.box((i - 1.5) * 0.16, 0.003, 0.06, 0.08, 0.008, 0.05, 'black', 0.002)


# ---- Things to hide behind. All within a tile, and all between waist and chest. ----
P = 'props'


def crate(p, x, y, z, w, h, d, mat, turn=0.0, lid='steel'):
    p.pivot = Matrix.Translation((x, y, z)) @ Matrix.Rotation(turn, 4, 'Y')
    p.box(0, h / 2, 0, w, h, d, mat, 0.02)
    for s in (-1, 1):
        for q in (-1, 1):
            p.box(s * (w / 2 - 0.03), h / 2, q * (d / 2 - 0.03), 0.075, h + 0.012, 0.075, lid, 0.012)
        p.box(s * w * 0.22, h / 2, 0, 0.045, h + 0.016, d + 0.016, 'dark', 0.006)
        p.box(0, h * 0.55, s * (d / 2 + 0.004), w * 0.26, h * 0.3, 0.012, 'black', 0.004)
        p.box(0, h * 0.62, s * (d / 2 + 0.014), w * 0.2, 0.022, 0.02, 'steel', 0.005)
    p.box(0, h + 0.004, 0, w * 0.34, 0.012, d * 0.7, mat, 0.005, shade=1.2)
    p.pivot = Matrix()


@piece('prop.crate', P)
def _(p):
    crate(p, 0, 0, 0, 0.8, 0.5, 0.66, 'olive')
    p.box(0.1, 0.53, 0.04, 0.3, 0.05, 0.24, 'tan', 0.012, turn=(0, 0.4, 0))


@piece('prop.stack', P)
def _(p):
    crate(p, -0.19, 0, 0.06, 0.48, 0.38, 0.62, 'tan', 0.05)
    crate(p, 0.26, 0, -0.1, 0.4, 0.33, 0.48, 'olive', -0.12)
    crate(p, -0.12, 0.392, 0.0, 0.42, 0.26, 0.4, 'orange', 0.32)
    p.tube(0.27, 0.08, 0.32, 0.08, 0.16, 'steel', sides=14, bevel=0.01)


@piece('prop.drums', P)
def _(p):
    for x, z, m, k in ((-0.21, 0.14, 'teal', 1), (0.2, 0.2, 'red', 0.96), (0.02, -0.22, 'olive', 1.05)):
        h = 0.56 * k
        p.tube(x, h / 2, z, 0.19, h, m, sides=20, bevel=0.012)
        for y in (0.03, h * 0.36, h * 0.67, h - 0.025):
            p.tube(x, y, z, 0.198, 0.024, m, sides=20, bevel=0.008, shade=0.75)
        p.tube(x + 0.09, h + 0.006, z, 0.03, 0.02, 'steel', sides=8)
    p.box(0.0, 0.02, 0.0, 0.88, 0.04, 0.84, 'wood', 0.01)


@piece('prop.barrier', P)
def _(p):
    p.box(0, 0.07, 0, 0.96, 0.14, 0.52, 'dark', 0.03)
    p.box(0, 0.32, 0, 0.94, 0.42, 0.34, 'clad', 0.03, taper=0.72)
    p.box(0, 0.54, 0, 0.92, 0.06, 0.26, 'steel', 0.018)
    for s in (-1, 1):
        for i in range(6):
            p.box((i - 2.5) * 0.15, 0.28, s * 0.157, 0.07, 0.17, 0.012, 'yellow', 0.002, turn=(-s * 0.11, 0, 0.45))
        p.box(s * 0.44, 0.3, 0, 0.09, 0.5, 0.42, 'steel', 0.018)
        p.tube(s * 0.3, 0.6, 0, 0.022, 0.1, 'dark', 'x', 8)


@piece('prop.console', P)
def _(p):
    p.box(0, 0.2, -0.04, 0.9, 0.4, 0.5, 'clad', 0.025)
    p.box(0, 0.05, -0.02, 0.94, 0.1, 0.56, 'dark', 0.015)
    p.box(0, 0.44, 0.06, 0.88, 0.05, 0.42, 'dark', 0.015, turn=(0.32, 0, 0))
    p.box(0, 0.6, -0.2, 0.86, 0.3, 0.12, 'steel', 0.022, turn=(-0.16, 0, 0))
    for i in range(3):
        p.box((i - 1) * 0.275, 0.61, -0.135, 0.24, 0.21, 0.012, ('cyan', 'amber', 'cyan')[i], 0.003, turn=(-0.16, 0, 0), shade=0.6)
        for k in range(3):
            p.box((i - 1) * 0.275 - 0.03, 0.66 - k * 0.045, -0.122, 0.13 - 0.03 * ((i + k) % 3), 0.013, 0.004, ('cyan', 'amber', 'cyan')[i], 0, turn=(-0.16, 0, 0), shade=1.2)
    for i in range(10):
        for j in range(3):
            p.box((i - 4.5) * 0.078, 0.485 - j * 0.03, 0.0 + j * 0.09, 0.045, 0.02, 0.04, ('steel', 'black', 'red', 'steel', 'amber')[(i * 3 + j) % 5], 0.005, turn=(0.32, 0, 0))
    for s in (-1, 1):
        p.box(s * 0.455, 0.36, -0.03, 0.05, 0.66, 0.5, 'trim', 0.018)
    p.box(0, 0.2, 0.215, 0.5, 0.24, 0.014, 'black', 0.004)


@piece('prop.server', P)
def _(p):
    for s in (-1, 1):
        p.box(s * 0.225, 0.36, 0, 0.42, 0.7, 0.66, 'dark', 0.02)
        for q in (-1, 1):
            for k in range(5):
                p.box(s * 0.225, 0.1 + k * 0.13, q * 0.335, 0.36, 0.105, 0.016, 'steel' if (k + s) % 3 else 'clad', 0.005)
                for j in range(3):
                    p.box(s * 0.225 - 0.13 + j * 0.05, 0.1 + k * 0.13, q * 0.346, 0.022, 0.022, 0.006, ('green', 'amber', 'dark', 'hot', 'green')[(k * 2 + j + s) % 5], 0)
        p.box(s * 0.225, 0.722, 0, 0.34, 0.03, 0.52, 'steel', 0.008)
    p.pipe([(-0.22, 0.75, 0.1), (0.0, 0.78, 0.1), (0.22, 0.75, 0.1)], 0.025, 'rubber', 8)
    p.pipe([(-0.22, 0.75, -0.08), (0.0, 0.8, -0.08), (0.22, 0.75, -0.08)], 0.02, 'red', 8)


@piece('prop.cart', P)
def _(p):
    p.box(0, 0.32, 0, 0.8, 0.4, 0.5, 'red', 0.025)
    for q in (-1, 1):
        for k in range(3):
            p.box(0, 0.2 + k * 0.125, q * 0.255, 0.7, 0.105, 0.018, 'red', 0.006, shade=1.15)
            p.box(0, 0.23 + k * 0.125, q * 0.274, 0.42, 0.014, 0.02, 'steel', 0.004)
    p.box(0, 0.54, 0, 0.84, 0.04, 0.54, 'dark', 0.012)
    p.box(-0.2, 0.62, -0.02, 0.28, 0.13, 0.22, 'yellow', 0.018, turn=(0, 0.25, 0))
    p.pipe([(-0.3, 0.7, -0.05), (-0.1, 0.7, 0.02)], 0.014, 'dark', 6)
    p.tube(0.14, 0.58, 0.08, 0.03, 0.3, 'steel', turn=(pi / 2, 0.5, 0), sides=8)
    p.box(0.26, 0.58, -0.1, 0.12, 0.05, 0.2, 'steel', 0.012, turn=(0, -0.3, 0))
    for sx in (-1, 1):
        for sz in (-1, 1):
            p.tube(sx * 0.3, 0.065, sz * 0.2, 0.065, 0.045, 'rubber', 'z', 14, bevel=0.01)
    p.pipe([(0.41, 0.5, -0.2), (0.48, 0.62, -0.2), (0.48, 0.62, 0.2), (0.41, 0.5, 0.2)], 0.018, 'steel', 8)


@piece('prop.engine', P)
def _(p):
    p.box(0, 0.06, 0, 0.92, 0.12, 0.72, 'dark', 0.02)
    p.tube(0, 0.36, 0, 0.25, 0.7, 'clad', 'x', 20, bevel=0.02)
    for x in (-0.3, -0.12, 0.06, 0.24):
        p.tube(x, 0.36, 0, 0.272, 0.05, 'steel', 'x', 20, bevel=0.01)
    p.tube(0.4, 0.36, 0, 0.17, 0.12, 'dark', 'x', 16, bevel=0.02)
    p.tube(0.47, 0.36, 0, 0.1, 0.03, 'steel', 'x', 12)
    p.box(-0.1, 0.63, 0, 0.32, 0.1, 0.24, 'trim', 0.02)
    p.pipe([(-0.38, 0.3, 0.2), (-0.42, 0.14, 0.3), (0.2, 0.14, 0.32), (0.2, 0.3, 0.26)], 0.03, 'copper', 10)
    p.pipe([(-0.2, 0.66, -0.05), (-0.42, 0.62, -0.1), (-0.42, 0.2, -0.28), (0.3, 0.16, -0.32)], 0.024, 'rubber', 8)
    for s in (-1, 1):
        p.box(s * 0.3, 0.16, 0, 0.1, 0.2, 0.6, 'steel', 0.015)


@piece('prop.valve', P)
def _(p):
    p.box(0, 0.05, 0, 0.9, 0.1, 0.5, 'dark', 0.015)
    p.pipe([(-0.48, 0.3, 0), (0.48, 0.3, 0)], 0.13, 'clad', 16)
    for x in (-0.4, -0.18, 0.18, 0.4):
        p.tube(x, 0.3, 0, 0.17, 0.05, 'steel', 'x', 16, bevel=0.01)
    p.tube(0, 0.46, 0, 0.07, 0.24, 'steel', sides=12)
    p.tube(0, 0.6, 0, 0.17, 0.028, 'red', sides=18, bevel=0.01)
    p.tube(0, 0.62, 0, 0.12, 0.03, 'black', sides=18)
    for i in range(3):
        p.box(0, 0.625, 0, 0.3, 0.022, 0.03, 'red', 0.006, turn=(0, i * pi / 3, 0))
    for x in (-0.29, 0.29):
        p.box(x, 0.16, 0, 0.08, 0.24, 0.34, 'dark', 0.015)
    p.tube(0.29, 0.5, 0.06, 0.055, 0.04, 'cream', 'z', 14, bevel=0.005)
    p.pipe([(0.29, 0.4, 0.05), (0.29, 0.5, 0.05)], 0.012, 'brass', 6)


@piece('prop.sacks', P)
def _(p):
    rnd = random.Random(8)
    for row, n in enumerate((3, 3, 2)):
        for d in ((-0.17, 0.17) if row < 2 else (0,)):
            for i in range(n):
                p.ball((i - (n - 1) / 2) * 0.3 + 0.05 * (row % 2), 0.09 + row * 0.155, d * (1 - 0.2 * row), 0.36, 0.2, 0.33, 'tan', 0.0, i, 2, turn=(0, rnd.uniform(-0.2, 0.2), rnd.uniform(-0.06, 0.06)), shade=rnd.uniform(0.7, 1.05))


@piece('prop.pod', P)
def _(p):
    p.tube(0, 0.07, 0, 0.42, 0.14, 'clad', sides=24, bevel=0.025)
    p.tube(0, 0.17, 0, 0.36, 0.07, 'dark', sides=24, bevel=0.012)
    p.tube(0, 0.4, 0, 0.27, 0.42, 'green', sides=24, shade=0.28)
    p.tube(0, 0.63, 0, 0.34, 0.08, 'clad', sides=24, bevel=0.02)
    p.tube(0, 0.69, 0, 0.2, 0.05, 'steel', sides=16, bevel=0.012)
    for i in range(4):
        a = i * pi / 2 + pi / 4
        p.box(math.cos(a) * 0.3, 0.4, math.sin(a) * 0.3, 0.06, 0.46, 0.05, 'steel', 0.01, turn=(0, -a, 0))
    p.ball(0.03, 0.38, 0.02, 0.17, 0.3, 0.15, 'green', 0.35, 3, 2, shade=0.9)


@piece('prop.bench', P)
def _(p):
    p.box(0, 0.38, 0, 0.94, 0.05, 0.56, 'cream', 0.014)
    p.box(0, 0.19, 0, 0.84, 0.32, 0.46, 'clad', 0.02)
    p.box(-0.22, 0.5, -0.08, 0.26, 0.2, 0.22, 'steel', 0.03)
    p.tube(-0.22, 0.63, -0.02, 0.045, 0.14, 'dark', sides=12, turn=(0.5, 0, 0))
    for i in range(4):
        p.tube(0.1 + i * 0.09, 0.47, 0.13, 0.028, 0.13, ('green', 'cyan', 'amber', 'green')[i], sides=10, shade=0.5)
        p.tube(0.1 + i * 0.09, 0.545, 0.13, 0.03, 0.025, 'dark', sides=10)
    p.box(0.23, 0.43, 0.13, 0.4, 0.045, 0.1, 'steel', 0.008)
    p.box(0.25, 0.46, -0.14, 0.24, 0.1, 0.2, 'teal', 0.018)


@piece('prop.drawers', P)
def _(p):
    for s in (-1, 1):
        p.box(s * 0.225, 0.33, 0, 0.42, 0.66, 0.7, 'clad', 0.016)
        for q in (-1, 1):
            for k in range(4):
                pull = 0.16 if (q, s, k) == (1, 1, 2) else 0
                p.box(s * 0.225, 0.11 + k * 0.15, q * (0.352 + pull / 2), 0.37, 0.13, 0.02 + pull, 'clad', 0.007, shade=1.1)
                p.box(s * 0.225, 0.12 + k * 0.15, q * (0.37 + pull), 0.13, 0.03, 0.02, 'brass', 0.006)
                if pull:
                    for i in range(5):
                        p.box(s * 0.225 - 0.12 + i * 0.06, 0.18 + k * 0.15, 0.43, 0.012, 0.09, 0.1, 'paper', 0, turn=(0, 0.1 * (i - 2), 0))
    p.box(-0.2, 0.69, 0.05, 0.28, 0.06, 0.34, 'paper', 0.006, turn=(0, 0.2, 0))
    p.box(-0.18, 0.735, 0.03, 0.26, 0.035, 0.32, 'red', 0.006, turn=(0, -0.15, 0))
    p.box(0.23, 0.675, -0.1, 0.24, 0.03, 0.3, 'paper', 0.004, turn=(0, 0.5, 0))


@piece('prop.sofa', P)
def _(p):
    p.box(0, 0.05, 0, 0.92, 0.06, 0.6, 'brass', 0.012)
    for s in (-1, 1):
        p.box(s * 0.2, 0.2, 0.05, 0.4, 0.22, 0.5, 'cream', 0.05, cuts=2)
        p.box(s * 0.445, 0.26, 0.02, 0.1, 0.38, 0.6, 'wood', 0.03, cuts=2)
    p.box(0, 0.4, -0.23, 0.82, 0.42, 0.15, 'cream', 0.05, turn=(-0.12, 0, 0), cuts=2)
    p.box(-0.18, 0.36, 0.0, 0.24, 0.22, 0.1, 'red', 0.04, turn=(-0.4, 0.2, 0.2), cuts=2)


@piece('prop.plinth', P)
def _(p):
    p.box(0, 0.06, 0, 0.66, 0.12, 0.66, 'wood', 0.02)
    p.box(0, 0.26, 0, 0.5, 0.34, 0.5, 'wood', 0.02, shade=0.8)
    p.box(0, 0.45, 0, 0.6, 0.05, 0.6, 'brass', 0.014)
    p.tube(0, 0.56, 0, 0.1, 0.18, 'cream', r2=0.17, sides=18)
    p.tube(0, 0.68, 0, 0.17, 0.07, 'cream', r2=0.12, sides=18)
    for i in range(9):
        a = i * 0.698
        p.ball(math.cos(a) * 0.13, 0.78, math.sin(a) * 0.13, 0.06, 0.24, 0.14, ('leaf', 'leaf2')[i % 2], turn=(math.sin(a) * 0.7, -a, -math.cos(a) * 0.7), detail=1)


@piece('prop.bedding', P)
def _(p):
    crate(p, 0, 0, 0, 0.82, 0.24, 0.56, 'wood', 0.05, 'dark')
    for k, m in enumerate(('cloth', 'cloth3', 'cloth2')):
        p.box(0.02 * (k - 1), 0.31 + k * 0.105, 0.01, 0.9, 0.115, 0.6, m, 0.045, turn=(0, (0.08, -0.1, 0.05)[k], 0.02 * (k - 1)), cuts=2)
    p.box(0.18, 0.575, 0.02, 0.4, 0.035, 0.66, 'cream', 0.012, turn=(0, 0.1, 0))
    p.tube(-0.26, 0.62, 0.05, 0.035, 0.1, 'amber', sides=10)
    p.tube(-0.26, 0.685, 0.05, 0.045, 0.03, 'dark', sides=10, r2=0.02)


@piece('prop.crystal', P)
def _(p):
    p.ball(0, 0.04, 0, 0.9, 0.26, 0.86, 'flesh', 0.3, 5, 3, shade=0.6)
    rnd = random.Random(3)
    for i in range(9):
        a, r = i * 2.4, 0.06 + 0.032 * i
        tall = 0.8 - 0.055 * i
        lean = (math.sin(a) * r * 1.6, a, -math.cos(a) * r * 1.6)
        p.tube(math.cos(a) * r, tall * 0.42, math.sin(a) * r, 0.085 - 0.004 * i, tall, 'crystal', sides=5, r2=0.055, turn=lean, shade=rnd.uniform(0.6, 1.1))
        top = Euler(lean, 'XYZ').to_matrix() @ Vector((0, tall / 2 + 0.04, 0))
        p.tube(math.cos(a) * r + top.x, tall * 0.42 + top.y, math.sin(a) * r + top.z, 0.055, 0.085, 'crystal', sides=5, r2=0.004, turn=lean, shade=1.2)


# Black glass, and somebody in it. One each way, so there's always a face turned towards you.
@piece('prop.voice', P)
def _(p):
    p.ball(0, 0.03, 0, 0.84, 0.2, 0.84, 'flesh', 0.3, 8, 2, shade=0.55)
    p.tube(0, 0.48, 0, 0.29, 0.84, 'crystal', sides=8, r2=0.23, shade=0.07)
    p.tube(0, 0.97, 0, 0.23, 0.16, 'crystal', sides=8, r2=0.05, shade=0.2)
    for i in range(4):
        a, y = i * pi / 2, 0.6 - 0.07 * (i % 2)
        def at(x, up, out):
            return (math.cos(a) * x + math.sin(a) * out, y + up, -math.sin(a) * x + math.cos(a) * out)
        # Pressed up against the glass from inside: brow, nose, two hollows and a mouth that's stuck open.
        p.ball(*at(0, 0, 0.222), 0.23, 0.46, 0.15, 'crystal', detail=2, turn=(0, a, 0), shade=0.4)
        p.ball(*at(0, 0.085, 0.272), 0.2, 0.05, 0.07, 'crystal', detail=1, turn=(0, a, 0), shade=0.7)
        p.ball(*at(0, 0.0, 0.29), 0.04, 0.15, 0.06, 'crystal', detail=1, turn=(0, a, 0), shade=0.7)
        for x in (-0.052, 0.052):
            p.ball(*at(x, 0.035, 0.277), 0.068, 0.075, 0.05, 'crystal', detail=1, turn=(0, a, 0), shade=0.015)
        p.ball(*at(0, -0.13, 0.267), 0.075, 0.15 if i % 2 else 0.1, 0.06, 'crystal', detail=1, turn=(0, a, 0), shade=0.015)
    for i in range(5):
        a = i * 1.257 + 0.6
        p.tube(math.cos(a) * 0.33, 0.13, math.sin(a) * 0.33, 0.05, 0.26, 'crystal', sides=5, r2=0.004, turn=(math.sin(a) * 0.35, a, -math.cos(a) * 0.35), shade=0.7)


@piece('prop.rock', P)
def _(p):
    for x, z, w, h, s in ((-0.16, 0.05, 0.66, 0.86, 1), (0.24, -0.1, 0.5, 0.6, 2), (0.14, 0.26, 0.42, 0.42, 3), (-0.3, -0.24, 0.34, 0.36, 4)):
        p.ball(x, h * 0.3, z, w, h, w * 0.92, 'rock', 0.26, s * 7, 3, turn=(0, s, 0.1), shade=0.85 + 0.06 * s)


@piece('prop.boulder', P)
def _(p):
    p.ball(0, 0.42, 0, 1.24, 1.3, 1.2, 'rock', 0.2, 11, 4)
    p.ball(0.3, 0.12, 0.34, 0.5, 0.4, 0.42, 'rock', 0.26, 13, 3, shade=0.85)


@piece('prop.scrap', P)
def _(p):
    rnd = random.Random(21)
    p.ball(0, 0.02, 0, 0.92, 0.3, 0.8, 'dark', 0.3, 9, 2)
    for i in range(16):
        a, r = rnd.uniform(0, 6.28), 0.34 * rnd.random() ** 0.6
        p.box(math.cos(a) * r, 0.1 + 0.36 * (1 - r / 0.36) * rnd.random() + 0.05, math.sin(a) * r, rnd.uniform(0.12, 0.4), rnd.uniform(0.02, 0.09), rnd.uniform(0.1, 0.26), rnd.choice(('steel', 'clad', 'trim', 'dark', 'copper', 'steel')), 0.008, turn=(rnd.uniform(-0.8, 0.8), a, rnd.uniform(-0.8, 0.8)), shade=rnd.uniform(0.6, 1))
    p.pipe([(-0.3, 0.05, 0.1), (0.05, 0.62, -0.02)], 0.03, 'copper', 8)
    p.pipe([(0.3, 0.05, -0.2), (0.12, 0.5, 0.12)], 0.022, 'steel', 8)
    p.tube(0.16, 0.2, 0.22, 0.13, 0.09, 'steel', sides=14, turn=(0.9, 0.3, 0.2), bevel=0.012)


@piece('prop.debris', P)
def _(p):
    rnd = random.Random(5)
    for i in range(18):
        a, r, s = rnd.uniform(0, 6.28), 0.44 * rnd.random() ** 0.7, 0.03 + 0.1 * rnd.random() ** 2
        p.box(math.cos(a) * r, s * 0.3 + 0.004, math.sin(a) * r, s * 2, s * 0.5, s * 1.3, rnd.choice(('dark', 'steel', 'black', 'black')), 0.004, turn=(rnd.uniform(-0.3, 0.3), a, rnd.uniform(-0.3, 0.3)), shade=0.7)


@piece('prop.tank', P)
def _(p):
    p.tube(0, 0.035, 0, 0.35, 0.07, 'dark', sides=20, bevel=0.01)
    p.tube(0, 0.32, 0, 0.27, 0.5, 'red', sides=24, bevel=0.03)
    for y in (0.12, 0.32, 0.52):
        p.tube(0, y, 0, 0.285, 0.035, 'steel', sides=24, bevel=0.008)
    p.tube(0, 0.6, 0, 0.13, 0.1, 'dark', sides=14, bevel=0.015)
    p.tube(0, 0.68, 0, 0.09, 0.03, 'yellow', sides=14, bevel=0.008)
    for i in range(4):
        a = i * pi / 2 + pi / 4
        p.box(math.cos(a) * 0.3, 0.34, math.sin(a) * 0.3, 0.05, 0.62, 0.05, 'yellow', 0.01, turn=(0, -a, 0))
    for i in range(4):
        a = i * pi / 2
        p.box(math.cos(a) * 0.272, 0.22, math.sin(a) * 0.272, 0.014, 0.14, 0.16, 'amber', 0.004, turn=(0, -a, 0), shade=0.8)
    p.pipe([(0, 0.62, 0), (0.24, 0.66, 0.0), (0.33, 0.5, 0.0), (0.33, 0.08, 0)], 0.022, 'rubber', 8)


@piece('prop.generator', P)
def _(p):
    p.box(0, 0.07, 0, 0.88, 0.14, 0.84, 'dark', 0.025)
    p.tube(0, 0.36, 0, 0.29, 0.46, 'hot', sides=24, shade=0.8)
    for k in range(6):
        p.tube(0, 0.18 + k * 0.075, 0, 0.325, 0.034, 'copper', sides=24, bevel=0.01)
    p.box(0, 0.66, 0, 0.8, 0.13, 0.76, 'orange', 0.03)
    p.box(0, 0.745, 0, 0.4, 0.05, 0.36, 'dark', 0.015)
    for i in range(3):
        p.box(0, 0.775, (i - 1) * 0.1, 0.3, 0.016, 0.04, 'hot', 0.004)
    for sx in (-1, 1):
        for sz in (-1, 1):
            p.box(sx * 0.35, 0.36, sz * 0.33, 0.1, 0.56, 0.1, 'orange', 0.018)
            p.bolts([(sx * 0.35, 0.73, sz * 0.33)], 0.022)


@piece('prop.terminal', P)
def _(p):
    p.box(0, 0.05, -0.2, 0.64, 0.1, 0.4, 'dark', 0.02)
    p.box(0, 0.26, -0.24, 0.44, 0.44, 0.24, 'clad', 0.03)
    p.box(0, 0.5, -0.16, 0.62, 0.05, 0.36, 'steel', 0.015, turn=(0.4, 0, 0))
    p.box(0, 0.532, -0.15, 0.52, 0.016, 0.27, 'amber', 0.004, turn=(0.4, 0, 0), shade=0.7)
    for i in range(4):
        p.box(-0.08 + 0.05 * (i % 2), 0.57 - i * 0.024, -0.23 + i * 0.056, 0.26 - 0.04 * i, 0.006, 0.02, 'amber', 0, turn=(0.4, 0, 0), shade=1.3)
    for s in (-1, 1):
        p.box(s * 0.34, 0.36, -0.22, 0.06, 0.6, 0.3, 'trim', 0.02)
        p.tube(s * 0.34, 0.7, -0.22, 0.03, 0.08, 'amber', sides=10)


@piece('prop.case', P)
def _(p):
    p.box(0, 0.19, 0, 0.66, 0.32, 0.44, 'orange', 0.03)
    p.box(0, 0.3, 0, 0.68, 0.05, 0.46, 'dark', 0.012)
    for s in (-1, 1):
        p.box(s * 0.22, 0.2, 0, 0.07, 0.36, 0.47, 'steel', 0.012)
        p.box(0, 0.2, s * 0.226, 0.14, 0.09, 0.02, 'steel', 0.006)
    p.pipe([(-0.12, 0.36, 0), (-0.1, 0.44, 0), (0.1, 0.44, 0), (0.12, 0.36, 0)], 0.02, 'black', 8)
    p.box(0, 0.357, 0.13, 0.2, 0.012, 0.06, 'amber', 0.003)


@piece('prop.fuse', P)
def _(p):
    p.box(0, 0.05, 0, 0.5, 0.1, 0.34, 'dark', 0.015)
    p.box(0, 0.4, 0, 0.44, 0.62, 0.22, 'clad', 0.025)
    p.box(0.16, 0.42, 0.2, 0.02, 0.5, 0.3, 'clad', 0.008, turn=(0, 0.35, 0))
    p.box(-0.02, 0.42, 0.112, 0.34, 0.5, 0.01, 'black', 0.003)
    for i in range(3):
        for j in range(4):
            p.box(-0.12 + i * 0.1, 0.25 + j * 0.115, 0.125, 0.06, 0.08, 0.03, ('cyan', 'dark', 'cyan', 'amber')[(i + j * 2) % 4], 0.006)
    p.pipe([(-0.1, 0.71, 0), (-0.1, 0.85, 0)], 0.03, 'steel', 8)
    p.pipe([(0.08, 0.71, 0), (0.08, 0.85, 0)], 0.022, 'copper', 8)


@piece('prop.wagon', P)
def _(p):
    p.box(0, 0.17, 0, 0.94, 0.08, 0.66, 'wood', 0.015)
    for s in (-1, 1):
        p.box(0, 0.17, s * 0.33, 0.98, 0.1, 0.05, 'steel', 0.012)
        for x in (-0.3, 0.3):
            p.tube(x, 0.085, s * 0.25, 0.085, 0.05, 'dark', 'z', 16, bevel=0.012)
    p.box(0, 0.64, 0, 0.84, 0.84, 0.56, 'ice', 0.07, cuts=2)
    p.ball(0.12, 1.06, -0.04, 0.6, 0.24, 0.42, 'ice', 0.24, 6, 3)
    for x in (-0.24, 0.24):
        p.box(x, 0.64, 0, 0.05, 0.87, 0.59, 'dark', 0.01)


@piece('prop.track', P)
def _(p):
    for k in (-1, 0, 1):
        p.box(k * 0.33, 0.012, 0, 0.12, 0.024, 0.74, 'wood', 0.006, shade=0.6)
    for s in (-1, 1):
        p.box(0, 0.04, s * 0.24, 1, 0.045, 0.05, 'steel', 0.008)


@piece('prop.fern', P)
def _(p):
    # Broad blades, each one strip folded over at the top. Thin ones bake black and look like spiders.
    rnd = random.Random(2)
    for i in range(16):
        l, lean, w = rnd.uniform(0.5, 0.85), 0.1 + 0.045 * i, rnd.uniform(0.05, 0.075)
        b, rows, x, y = bmesh.new(), [], 0.03 + 0.007 * i, -0.02
        for k, wide in enumerate((0.5, 1, 0.85, 0)):
            t = lean * (1 + 0.8 * k)
            rows.append([b.verts.new((x + math.cos(t) * u, y - math.sin(t) * u, v * w * wide)) for u, v in ((0, -1), (-0.016 * wide, 0), (0, 1), (0.016 * wide, 0))] if wide else [b.verts.new((x, y, 0))])
            x, y = x + math.sin(t) * l * 0.36, y + math.cos(t) * l * 0.36
        for a, c in zip(rows, rows[1:]):
            for n in range(4):
                m = (n + 1) % 4
                b.faces.new((a[n], a[m], c[m], c[n]) if len(c) > 1 else (a[n], a[m], c[0]))
        bmesh.ops.recalc_face_normals(b, faces=b.faces)
        p.add(b, ('leaf', 'leaf2')[i % 2], (0, 0, 0), (0, i * 2.4, 0), rnd.uniform(0.8, 1.25))


# ---- Bigger things, for beyond the edge of the deck. ----
@piece('far.container', P)
def _(p):
    p.box(0, 0.75, 0, 3.2, 1.4, 1.3, 'trim', 0.03)
    for i in range(20):
        for s in (-1, 1):
            p.box((i - 9.5) * 0.155, 0.76, s * 0.66, 0.08, 1.2, 0.05, 'trim', 0.012, shade=0.9)
    for sx in (-1, 1):
        for sz in (-1, 1):
            p.box(sx * 1.58, 0.75, sz * 0.63, 0.12, 1.46, 0.12, 'dark', 0.02)
    for y in (0.06, 1.44):
        for s in (-1, 1):
            p.box(0, y, s * 0.63, 3.2, 0.1, 0.12, 'dark', 0.02)
    p.box(0.4, 0.95, 0.695, 0.9, 0.4, 0.01, 'cream', 0)


@piece('far.tank', P)
def _(p):
    p.tube(0, 0.95, 0, 0.8, 1.7, 'clad', sides=28, bevel=0.08)
    for y in (0.3, 0.95, 1.6):
        p.tube(0, y, 0, 0.83, 0.07, 'steel', sides=28, bevel=0.015)
    p.tube(0, 1.86, 0, 0.5, 0.14, 'dark', sides=20, bevel=0.03)
    p.pipe([(0.0, 1.9, 0), (0, 2.1, 0), (0.95, 2.1, 0), (0.95, 0, 0)], 0.09, 'copper', 12)
    for s in (-1, 1):
        p.box(s * 0.16, 1.0, 0.86, 0.03, 1.9, 0.03, 'yellow', 0.005)
    for i in range(9):
        p.box(0, 0.2 + i * 0.2, 0.86, 0.32, 0.025, 0.025, 'yellow', 0.004)


@piece('far.turbine', P)
def _(p):
    p.box(0, 0.12, 0, 3.0, 0.24, 1.7, 'dark', 0.03)
    p.tube(-0.2, 1.0, 0, 0.8, 2.1, 'clad', 'x', 28, bevel=0.06)
    for x in (-1.1, -0.65, -0.2, 0.25, 0.7):
        p.tube(x, 1.0, 0, 0.84, 0.09, 'steel', 'x', 28, bevel=0.02)
    p.tube(1.05, 1.0, 0, 0.62, 0.5, 'trim', 'x', 24, r2=0.4, bevel=0.03)
    p.tube(1.34, 1.0, 0, 0.3, 0.2, 'hot', 'x', 18, shade=0.6)
    for x in (-0.9, 0.5):
        p.box(x, 0.4, 0, 0.3, 0.6, 1.5, 'steel', 0.03)
    p.pipe([(-0.8, 1.8, 0.0), (-0.8, 2.1, 0.0), (0.4, 2.1, 0), (0.4, 1.8, 0)], 0.12, 'copper', 12)
    p.pipe([(-1.2, 0.5, 0.75), (1.3, 0.5, 0.75)], 0.08, 'steel', 10)


@piece('far.rack', P)
def _(p):
    for sx in (-1, 0, 1):
        for sz in (-1, 1):
            p.box(sx * 1.15, 0.95, sz * 0.36, 0.08, 1.9, 0.08, 'orange', 0.01)
    for y in (0.12, 0.75, 1.38):
        p.box(0, y, 0, 2.4, 0.06, 0.78, 'steel', 0.01)
    rnd = random.Random(12)
    for y in (0.15, 0.78, 1.41):
        x = -1.0
        while x < 1.0:
            w = rnd.uniform(0.22, 0.5)
            h = rnd.uniform(0.2, 0.46)
            p.box(x + w / 2, y + h / 2, rnd.uniform(-0.05, 0.05), w - 0.03, h, rnd.uniform(0.4, 0.62), rnd.choice(('tan', 'olive', 'teal', 'red', 'clad', 'wood', 'dark')), 0.018)
            x += w


@piece('far.pipes', P)
def _(p):
    for z, y, r, m in ((-0.4, 0.3, 0.2, 'clad'), (0.05, 0.26, 0.13, 'copper'), (0.38, 0.22, 0.09, 'steel'), (-0.2, 0.72, 0.1, 'trim'), (0.2, 0.6, 0.07, 'rubber')):
        p.pipe([(-1.5, y, z), (1.5, y, z)], r, m, 14)
        for x in (-1.2, 0, 1.2):
            p.tube(x, y, z, r * 1.22, 0.07, 'dark', 'x', 14, bevel=0.01)
    for x in (-0.9, 0.9):
        p.box(x, 0.4, 0, 0.1, 0.8, 1.2, 'dark', 0.015)


@piece('far.bay', P)
def _(p):
    # Two tiles of bulkhead with the machinery showing. It faces +z.
    p.box(0, 0.75, -0.2, 2, 1.5, 0.2, 'black', 0)
    for s in (-1, 1):
        p.box(s * 0.95, 0.78, 0, 0.18, 1.56, 0.4, 'trim', 0.03)
    p.box(-0.42, 0.5, -0.04, 0.8, 0.9, 0.14, 'clad', 0.03)
    p.box(0.42, 0.42, -0.04, 0.8, 0.72, 0.14, 'clad', 0.03, shade=0.85)
    p.box(0, 0.06, 0.02, 1.8, 0.12, 0.3, 'dark', 0.02)
    p.box(0, 1.47, 0.0, 2, 0.1, 0.36, 'steel', 0.02)
    p.pipe([(-1, 1.26, 0.02), (1, 1.26, 0.02)], 0.08, 'copper', 12)
    p.pipe([(-1, 1.08, 0.02), (0.3, 1.08, 0.02), (0.3, 0.8, 0.06)], 0.045, 'steel', 10)
    p.box(0.42, 0.98, 0.0, 0.5, 0.12, 0.08, 'steel', 0.015)
    p.box(0.42, 0.98, 0.04, 0.4, 0.05, 0.02, 'lamp', 0.006)
    p.bolts([(x, y, 0.035) for x in (-0.74, -0.1) for y in (0.14, 0.86)], 0.022, up=(0, 0, 1))


# ---- Paint, wear and ink. ----
def shader(mode, image):
    """One material that prints a chosen channel as light, so a bake with a few samples is exact."""
    m = bpy.data.materials.new('kit.' + mode)
    if hasattr(m, 'use_nodes'):
        m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N, L = nt.nodes.new, nt.links.new
    def attr(name):
        a = N('ShaderNodeAttribute')
        a.attribute_name = name
        return a.outputs['Vector']
    def math_(op, a, b=0.0, c=0.0, clamp=False):
        n = N('ShaderNodeMath')
        n.operation, n.use_clamp = op, clamp
        for i, v in enumerate((a, b, c)):
            if hasattr(v, 'links'):
                L(v, n.inputs[i])
            else:
                n.inputs[i].default_value = v
        return n.outputs[0]
    def step(x, a, b, lo=0.0, hi=1.0):
        n = N('ShaderNodeMapRange')
        n.interpolation_type = 'SMOOTHSTEP'
        L(x, n.inputs['Value'])
        for k, v in (('From Min', a), ('From Max', b), ('To Min', lo), ('To Max', hi)):
            n.inputs[k].default_value = v
        return n.outputs[0]
    def mix(k, a, b, how='MIX'):
        n = N('ShaderNodeMix')
        n.data_type, n.blend_type = 'RGBA', how
        for s, v in ((n.inputs[0], k), (n.inputs[6], a), (n.inputs[7], b)):
            if hasattr(v, 'links'):
                L(v, s)
            elif isinstance(v, tuple):
                s.default_value = (*v, 1)
            else:
                s.default_value = v
        return n.outputs[2]
    def split(v):
        n = N('ShaderNodeSeparateXYZ')
        L(v, n.inputs[0])
        return n.outputs
    geo = N('ShaderNodeNewGeometry')
    def noise(scale, detail=5.0, stretch=None, rough=0.6):
        n = N('ShaderNodeTexNoise')
        at = geo.outputs['Position']
        if stretch:
            v = N('ShaderNodeVectorMath')
            v.operation = 'MULTIPLY'
            L(at, v.inputs[0])
            v.inputs[1].default_value = stretch
            at = v.outputs[0]
        L(at, n.inputs['Vector'])
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value, n.inputs['Roughness'].default_value = scale, detail, rough
        return n.outputs['Fac'] if 'Fac' in n.outputs else n.outputs[0]
    def shadow(distance, inside=False, samples=24):
        n = N('ShaderNodeAmbientOcclusion')
        n.samples, n.inside, n.only_local = samples, inside, True
        n.inputs['Distance'].default_value = distance
        return n.outputs['AO']
    paint, kind, role = attr('paint'), split(attr('kind')), split(attr('role'))
    rough, metal, glow = kind[0], kind[1], kind[2]
    broad, fine, grain = noise(2.3), noise(11), noise(46, 3)
    up = split(geo.outputs['Normal'])[2]
    side = step(math_('ABSOLUTE', up), 0.75, 0.35)
    lit = step(glow, 0.1, 0.3)
    dull = math_('SUBTRACT', 1.0, lit)
    # Edges that get knocked, worn back to bright metal with a dark ring of old primer round the chip.
    edge = step(shadow(0.028, True), 0.93, 0.62)
    knock = math_('ADD', edge, math_('MULTIPLY', math_('SUBTRACT', fine, 0.5), 1.7))
    scab = step(math_('ADD', broad, math_('MULTIPLY', math_('SUBTRACT', grain, 0.5), 0.35)), 0.66, 0.7)
    chip = math_('MULTIPLY', math_('MAXIMUM', step(knock, 0.66, 0.74), scab), dull)
    halo = math_('MULTIPLY', math_('MAXIMUM', step(knock, 0.5, 0.66), step(broad, 0.6, 0.68)), dull)
    runs = math_('MULTIPLY', step(noise(1.0, 4, (13, 13, 1.1)), 0.54, 0.72), side)
    rust = math_('MULTIPLY', math_('MAXIMUM', math_('MULTIPLY', runs, 0.62), math_('MULTIPLY', step(broad, 0.56, 0.7), 0.6)), dull)
    wide, near, line = shadow(0.42), shadow(0.1), shadow(0.022)
    worn = math_('MULTIPLY', chip, step(rough, 0.86, 0.7))
    if mode == 'color':
        c = mix(math_('MULTIPLY', step(broad, 0.32, 0.7), 1.0), mix(1.0, paint, (0.8, 0.79, 0.77), 'MULTIPLY'), mix(1.0, paint, (1.16, 1.14, 1.1), 'MULTIPLY'))
        c = mix(math_('MULTIPLY', step(fine, 0.42, 0.7), 0.16), c, (0.05, 0.04, 0.032))
        c = mix(rust, c, mix(fine, (0.055, 0.022, 0.01), (0.27, 0.095, 0.028)))
        c = mix(math_('MULTIPLY', halo, 0.62), c, (0.035, 0.026, 0.022))
        c = mix(worn, c, mix(grain, (0.17, 0.165, 0.16), (0.5, 0.48, 0.45)))
        # A bright hand-drawn line along the top edges, and ink where two things meet.
        c = mix(math_('MULTIPLY', math_('MULTIPLY', step(edge, 0.25, 0.8), dull), 0.15), c, (0.7, 0.66, 0.58))
        c = mix(1.0, c, mix(step(wide, 0.25, 0.95), (0.3, 0.29, 0.34), (1, 1, 1)), 'MULTIPLY')
        c = mix(1.0, c, mix(step(near, 0.3, 0.9), (0.42, 0.4, 0.42), (1, 1, 1)), 'MULTIPLY')
        ink = math_('MULTIPLY', step(line, 0.86, 0.5), 0.92)
        c = mix(math_('MULTIPLY', ink, dull), c, (0.006, 0.005, 0.008))
        out_ = mix(lit, c, paint)
    elif mode == 'data':
        r = math_('ADD', rough, math_('ADD', math_('MULTIPLY', rust, 0.34), math_('MULTIPLY', math_('SUBTRACT', fine, 0.5), 0.34)), clamp=True)
        r = math_('SUBTRACT', r, math_('MULTIPLY', worn, 0.16), clamp=True)
        mt = math_('MAXIMUM', math_('MULTIPLY', metal, math_('SUBTRACT', 1.0, math_('MULTIPLY', rust, 0.9))), math_('MULTIPLY', worn, 0.8), clamp=True)
        n = N('ShaderNodeCombineXYZ')
        # Red: how much of the paint is left. Green and blue are where glTF keeps roughness and metal.
        L(math_('MULTIPLY', math_('SUBTRACT', 1.0, worn), math_('SUBTRACT', 1.0, math_('MULTIPLY', rust, 0.8)), clamp=True), n.inputs[0])
        L(r, n.inputs[1])
        L(mt, n.inputs[2])
        out_ = n.outputs[0]
    if mode == 'normal':
        s = N('ShaderNodeBsdfPrincipled')
        b = N('ShaderNodeBump')
        b.inputs['Strength'].default_value = 0.5
        b.inputs['Distance'].default_value = 0.01
        h = math_('ADD', math_('MULTIPLY', worn, -0.55), math_('ADD', math_('MULTIPLY', fine, 0.8), math_('MULTIPLY', noise(5, 2), 1.4)))
        L(h, b.inputs['Height'])
        L(b.outputs[0], s.inputs['Normal'])
        surface = s.outputs[0]
    else:
        e = N('ShaderNodeEmission')
        L(out_, e.inputs[0])
        surface = e.outputs[0]
    o = N('ShaderNodeOutputMaterial')
    L(surface, o.inputs[0])
    t = N('ShaderNodeTexImage')
    t.image = image
    nt.nodes.active = t
    return m


def finish(p, x):
    mesh = bpy.data.meshes.new(p.name)
    bm = p.bm
    # Nobody ever sees the bottom of anything.
    low = min(v.co.z for v in bm.verts)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z < -0.98 and f.calc_center_median().z < low + 0.02], context='FACES')
    # Nor the back of a wall, nor anything buried in something else. They'd only take up room on the sheet.
    if p.name.startswith(('wall.', 'upper.')) and p.name != 'wall.post':
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.y > 0.98 and f.calc_center_median().y > 0.03], context='FACES')
    bm.normal_update()
    tree = BVHTree.FromBMesh(bm)
    rnd = random.Random(1)
    buried = []
    for f in bm.faces:
        mid = f.calc_center_median()
        spots = [mid] + [v.co.lerp(mid, 0.04) for v in f.verts] + [(a.co + b.co).lerp(mid * 2, 0.04) / 2 for a, b in ((e.verts[0], e.verts[1]) for e in f.edges)]
        for e in f.edges:
            for k in (0.25, 0.75):
                spots += [e.verts[0].co.lerp(e.verts[1].co, k).lerp(mid, 0.04), e.verts[0].co.lerp(e.verts[1].co, k).lerp(mid, 0.5)]
        def sees(at):
            for _ in range(9):
                way = (f.normal * 1.05 + Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized()).normalized()
                if tree.ray_cast(at + f.normal * 0.0008, way, 0.5)[0] is None:
                    return True
            return False
        if not any(sees(s) for s in spots):
            buried.append(f)
    bmesh.ops.delete(bm, geom=buried, context='FACES')
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    for f in bm.faces:
        f.smooth = True
    bm.normal_update()
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.link_faces[0].normal.angle(e.link_faces[1].normal, 0) > math.radians(50):
            e.smooth = False
    bm.to_mesh(mesh)
    bm.free()
    o = bpy.data.objects.new(p.name, mesh)
    o.location.x = x
    scene.collection.objects.link(o)
    n = o.modifiers.new('n', 'WEIGHTED_NORMAL')
    n.keep_sharp = True
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.modifier_apply(modifier='n')
    return o


scene.render.engine = 'CYCLES'
scene.cycles.use_denoising = False
scene.render.bake.margin = 6
scene.render.bake.use_clear = False
for sheet in ('set', 'props'):
    group = [p for p in pieces.values() if p.sheet == sheet]
    if not group:
        continue
    bpy.ops.object.select_all(action='DESELECT')
    objects = [finish(p, 5.37 * i) for i, p in enumerate(group)]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:
        o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0, area_weight=0.0)
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    # Floors and walls are what you look at. The scenery out in the dark can make do with less.
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in objects:
        share = next((k for n, k in (('floor.', 2.1), ('wall.', 1.4), ('far.', 0.42)) if o.name.startswith(n)), 1)
        for l in o.data.uv_layers.active.data:
            l.uv *= share
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=2.2 / size, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')
    for mode, samples in (('color', 6), ('data', 4), ('normal', 4)):
        image = bpy.data.images.new(f'{sheet}.{mode}', size, size, alpha=False, float_buffer=False)
        image.colorspace_settings.name = 'sRGB' if mode == 'color' else 'Non-Color'
        image.generated_color = (0.5, 0.5, 1, 1) if mode == 'normal' else (0, 0, 0, 1)
        m = shader(mode, image)
        for o in objects:
            o.data.materials.clear()
            o.data.materials.append(m)
        scene.cycles.samples = samples
        bpy.ops.object.bake(type='NORMAL' if mode == 'normal' else 'EMIT')
        image.filepath_raw = f'{out}/{sheet}.{mode}.png'
        image.file_format = 'PNG'
        image.save()
        print('baked', sheet, mode, flush=True)
    # The game wants the role and the glow at each corner, as a colour.
    plain = bpy.data.materials.new(sheet)
    for o in objects:
        mesh = o.data
        mesh.materials.clear()
        mesh.materials.append(plain)
        o.location.x = 0
        role = mesh.attributes['role'].data
        c = mesh.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
        for f in mesh.polygons:
            tint, glow, _ = role[f.index].vector
            for i in f.loop_indices:
                c.data[i].color = (tint / 2, glow, 0, 1)
        for name in ('paint', 'kind', 'role'):
            mesh.attributes.remove(mesh.attributes[name])
        print(o.name, sum(len(f.vertices) - 2 for f in mesh.polygons), 'triangles')
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f'{out}/{sheet}.glb', use_selection=True, export_format='GLB', export_yup=True,
                              export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_apply=False, export_materials='EXPORT', export_attributes=False)
    for o in objects:
        bpy.data.objects.remove(o)
