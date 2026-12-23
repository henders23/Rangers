"""Prepare generated characters, weapons and helmets for the game in Blender.

    python3 -I scripts/assets/soldiers.py <decoded glb folder> <output folder> [name ...]

Characters arrive in a T pose, facing +X, with a 65-bone Mixamo skeleton. Each
is turned to face +Z, its hands are closed around a grip and the finger and
toe bones are folded into their parents, leaving 20 bones. The palm frame of
each hand is stored in the armature extras for the arm solver in src/soldier.ts.
Weapons point down +Z with the origin at the pistol grip.
Run scripts/assets/pack.mjs on the result to compress it.
"""
import math
import os
import sys

import bpy
from mathutils import Matrix, Quaternion, Vector

source, target = sys.argv[1:3]
only = sys.argv[3:]
characters = ['vale', 'kesh', 'ix7', 'rook', 'sira', 'ax4', 'dutch', 'ossa', 'psalm', 'juno', 'moth', 'mule', 'raider', 'veyri', 'titan']
# The comic squad arrives clean, glossy and dense, and is only built by name: name -> height above which skin starts, as a share of the body.
fresh = {'brack': 0.875, 'hask': 0.86, 'grist': 2, 'teller': 0.88}
# length, angle to turn, tilt correction, then points as (along the barrel, height)
weapons = {
    'rifle': (0.42, 180, 0, (-0.187, 0.13), (0.27, 0.285), (0.5, 0.31), None),
    'sniper': (0.6, 90, 5.7, (-0.30, 0.10), (0.10, 0.19), (0.5, 0.267), (0.06, 0.33, 0.155)),
    'cannon': (0.5, 90, 0, (-0.407, 0.09), (0.2, 0.19), (0.5, 0.26), None),
    'railgun': (0.52, 90, 0, (-0.232, 0.093), (0.22, 0.16), (0.5, 0.227), None),
    'pulse': (0.36, 180, 0, (-0.3, 0.151), (0.222, 0.318), (0.5, 0.39), None),
}
helmets = {'helmet1': 0.2, 'helmet2': 0.2}


def load(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=f'{source}/{name}.glb')
    for o in list(bpy.data.objects):
        if o.name.startswith('Icosphere'):
            bpy.data.objects.remove(o)
    mesh = next(o for o in bpy.data.objects if o.type == 'MESH')
    rig = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
    return mesh, rig


def activate(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


def bake(o, matrix):
    o.data.transform(matrix)


def three(v):
    """Blender's Z-up vector as a glTF Y-up list."""
    return [round(v.x, 5), round(v.z, 5), round(-v.y, 5)]


def weather(name, mesh, skin, budget=30000):
    """Bake dirt into the creases and wear onto the edges, take the shine off, then thin the mesh."""
    import numpy as np
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 10
    scene.render.bake.margin = 6
    # Lit by nothing: only the shapes matter here.
    mat = mesh.data.materials[0]
    tree = mat.node_tree
    out = next(n for n in tree.nodes if n.type == 'OUTPUT_MATERIAL')
    shaded = out.inputs[0].links[0].from_socket
    color, orm = (next(i for i in bpy.data.images if i.name.startswith(k)) for k in ('Color', 'ORM'))
    size = color.size[0]
    small = size // 2
    glow, combine, dirt, edge, place, split = (tree.nodes.new('ShaderNode' + k) for k in
                                               ('Emission', 'CombineColor', 'AmbientOcclusion', 'NewGeometry', 'TexCoord', 'SeparateXYZ'))
    dirt.inputs['Distance'].default_value = 0.035
    tree.links.new(dirt.outputs['AO'], combine.inputs[0])
    tree.links.new(edge.outputs['Pointiness'], combine.inputs[1])
    tree.links.new(place.outputs['Object'], split.inputs[0])
    tree.links.new(split.outputs[2], combine.inputs[2])
    tree.links.new(combine.outputs[0], glow.inputs[0])
    tree.links.new(glow.outputs[0], out.inputs[0])
    sheet = bpy.data.images.new('shape', small, small, float_buffer=True)
    sheet.colorspace_settings.name = 'Non-Color'
    target_node = tree.nodes.new('ShaderNodeTexImage')
    target_node.image = sheet
    tree.nodes.active = target_node
    activate(mesh)
    bpy.ops.object.bake(type='EMIT')
    pixels = lambda i, n: np.array(i.pixels[:], np.float32).reshape(n, n, 4)
    shape = pixels(sheet, small).repeat(size // small, 0).repeat(size // small, 1)
    ao, point, height = shape[..., 0], shape[..., 1], shape[..., 2]
    zs = [v.co.z for v in mesh.data.vertices]
    height = (height - min(zs)) / (max(zs) - min(zs))
    rng = np.random.default_rng(7)

    def cloud(cells):
        a = rng.random((cells, cells), np.float32)
        x = np.linspace(0, cells - 1.001, size)
        i = x.astype(int)
        f = x - i
        f = f * f * (3 - 2 * f)
        top = a[i][:, i] * (1 - f) + a[i][:, i + 1] * f
        low = a[i + 1][:, i] * (1 - f) + a[i + 1][:, i + 1] * f
        return top * (1 - f[:, None]) + low * f[:, None]

    grain = cloud(260) * 0.5 + cloud(90) * 0.3 + cloud(700) * 0.2
    c, o = pixels(color, size), pixels(orm, size)
    kit = np.clip((skin - height) / 0.012, 0, 1)
    crease = np.clip(1.05 - ao, 0, 1) ** 0.8
    grime = np.clip(crease * (0.75 + 0.6 * grain) + 0.35 * np.clip(0.3 - height, 0, 1) * grain, 0, 0.88)
    grime *= 0.55 + 0.45 * kit
    raw = c[..., :3].copy()
    c[..., :3] = c[..., :3] ** 1.22
    c[..., :3] = c[..., :3] * (1 - grime[..., None]) + np.array([0.075, 0.058, 0.045]) * grime[..., None]
    middle = np.median(point)
    wear = np.clip((point - middle - 0.035) / 0.05, 0, 1) * np.clip((grain - 0.42) * 7, 0, 1) * kit
    metal = np.clip(o[..., 2] * 1.4, 0, 1)
    bare = wear * (0.35 + 0.55 * metal)
    c[..., :3] = c[..., :3] * (1 - bare[..., None]) + np.array([0.52, 0.50, 0.46]) * bare[..., None]
    o[..., 1] = np.clip(np.maximum(o[..., 1], 0.6) + 0.22 * grime + 0.22 * (grain - 0.5) - 0.2 * wear, 0.42, 1)
    o[..., 2] = np.clip(o[..., 2] * 0.55 * (1 - grime), 0, 1)
    for image, data in ((color, c), (orm, o)):
        image.pixels.foreach_set(np.clip(data, 0, 1).ravel().astype(np.float32))
        image.update()
        image.pack()
    tree.links.new(shaded, out.inputs[0])
    # Lenses and eyes keep their own light.
    r, g, b = raw[..., 0], raw[..., 1], raw[..., 2]
    lit = {'grist': (r > 0.42) & (g < r * 0.32) & (b < r * 0.45), 'hask': (r > 0.3) & (r > b * 1.12) & (height > 0.9) & (height < 0.93)}.get(name)
    if lit is not None:
        lit = lit & (height > 0.86)
        lamp = np.ones((size, size, 4), np.float32)
        lamp[..., :3] = (raw if name == 'grist' else r[..., None] ** 0.5 * np.array([1.15, 0.62, 0.1])) * lit[..., None]
        lamp = np.clip(lamp, 0, 1).reshape(size // 4, 4, size // 4, 4, 4).mean((1, 3))
        image = bpy.data.images.new('Lamp', size // 4, size // 4)
        image.pixels.foreach_set(lamp.ravel().astype(np.float32))
        image.update()
        image.pack()
        node = tree.nodes.new('ShaderNodeTexImage')
        node.image = image
        body = next(n for n in tree.nodes if n.type == 'BSDF_PRINCIPLED')
        tree.links.new(node.outputs[0], body.inputs['Emission Color'])
        body.inputs['Emission Strength'].default_value = 1
        print('LAMP', name, int(lit.sum()))
    for n in (glow, combine, dirt, edge, place, split, target_node):
        tree.nodes.remove(n)
    bpy.data.images.remove(sheet)
    count = len(mesh.data.polygons)
    if count > budget:
        mod = mesh.modifiers.new('Thin', 'DECIMATE')
        mod.ratio = budget / count
        while mesh.modifiers[0] != mod:
            bpy.ops.object.modifier_move_up(modifier=mod.name)
        bpy.ops.object.modifier_apply(modifier=mod.name)


def save(name, mesh):
    for folder, ratio in (('', 1), ('light', 0.27)):
        if ratio < 1:
            activate(mesh)
            if len(mesh.data.polygons) < 9000:
                ratio = 0.4
            mod = mesh.modifiers.new('Reduce', 'DECIMATE')
            mod.ratio = ratio
            while mesh.modifiers[0] != mod:
                bpy.ops.object.modifier_move_up(modifier=mod.name)
            bpy.ops.object.modifier_apply(modifier=mod.name)
        os.makedirs(f'{target}/{folder}', exist_ok=True)
        bpy.ops.export_scene.gltf(filepath=f'{target}/{folder}/{name}.glb', export_format='GLB', export_extras=True,
                                  export_animations=False, export_image_format='AUTO', export_yup=True)
    print('PREPARED', name, len(mesh.data.polygons))


def character(name):
    mesh, rig = load(name)
    turn = Matrix.Rotation(-math.pi / 2, 4, 'Z')
    # Work in one space: apply every object transform to the data.
    world = mesh.matrix_world.copy()
    mesh.parent = None
    bake(mesh, turn @ world)
    mesh.matrix_world = Matrix()
    rig.data.transform(turn @ rig.matrix_world)
    rig.matrix_world = Matrix()
    for b in rig.data.bones:
        b.name = b.name.replace('mixamorig:', '')
    for g in mesh.vertex_groups:
        g.name = g.name.replace('mixamorig:', '')
    bones = rig.data.bones
    at = {b.name: b.head_local.copy() for b in bones}

    activate(rig)
    bpy.ops.object.mode_set(mode='POSE')
    for side, sign in (('Left', -1), ('Right', 1)):
        hand = at[side + 'Hand']
        forward = (at[side + 'HandMiddle1'] - hand).normalized()
        across = at[side + 'HandPinky1'] - at[side + 'HandIndex1']
        normal = (forward.cross(across) * sign).normalized()
        knuckle = (at[side + 'HandMiddle1'] - hand).length
        palm = hand + forward * knuckle * 0.72 + normal * knuckle * 0.3
        rig[side.lower() + 'Palm'] = three(palm)
        rig[side.lower() + 'Forward'] = three(forward)
        rig[side.lower() + 'Normal'] = three(normal)
        axis = forward.cross(normal)
        for finger in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
            angles = (48, 58, 42) if finger != 'Thumb' else (14, 26, 24)
            for i, angle in enumerate(angles, 1):
                if side == 'Right' and finger == 'Index':
                    angle *= 0.62
                pb = rig.pose.bones[f'{side}Hand{finger}{i}']
                rest = pb.bone.matrix_local.to_quaternion()
                local = rest.inverted() @ Quaternion(axis, math.radians(angle)) @ rest
                pb.rotation_mode = 'QUATERNION'
                pb.rotation_quaternion = local
    bpy.ops.object.mode_set(mode='OBJECT')
    activate(mesh)
    mod = next(m for m in mesh.modifiers if m.type == 'ARMATURE')
    mod.object = rig
    bpy.ops.object.modifier_apply(modifier=mod.name)
    activate(rig)
    bpy.ops.object.mode_set(mode='POSE')
    bpy.ops.pose.armature_apply()
    bpy.ops.object.mode_set(mode='OBJECT')

    # Fold small bones into their parents.
    keep = {'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'} | {
        s + p for s in ('Left', 'Right') for p in ('Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot')}
    owner = {}
    for b in bones:
        p = b
        while p and p.name not in keep:
            p = p.parent
        owner[b.name] = p.name if p else 'Hips'
    names = {g.index: g.name for g in mesh.vertex_groups}
    merged = []
    for v in mesh.data.vertices:
        w = {}
        for g in v.groups:
            k = owner.get(names[g.group], 'Hips')
            w[k] = w.get(k, 0) + g.weight
        merged.append(w)
    mesh.vertex_groups.clear()
    groups = {k: mesh.vertex_groups.new(name=k) for k in sorted(keep)}
    for i, w in enumerate(merged):
        total = sum(w.values()) or 1
        for k, x in w.items():
            groups[k].add([i], x / total, 'REPLACE')
    activate(rig)
    bpy.ops.object.mode_set(mode='EDIT')
    for b in list(rig.data.edit_bones):
        if b.name not in keep:
            rig.data.edit_bones.remove(b)
    bpy.ops.object.mode_set(mode='OBJECT')
    mesh.parent = rig
    mesh.modifiers.new('Armature', 'ARMATURE').object = rig
    if name in fresh:
        weather(name, mesh, fresh[name])
    rig.name = 'Rig'
    mesh.name = 'Body'
    save(name, mesh)


def weapon(name):
    mesh, _ = load(name)
    length, turn, tilt, grip, fore, muzzle, cut = weapons[name]
    bake(mesh, Matrix.Rotation(math.radians(turn), 4, 'Z') @ mesh.matrix_world)
    mesh.matrix_world = Matrix()
    if cut:
        # A folded bipod reads better on a soldier than a deployed one.
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(mesh.data)
        loose = [v for v in bm.verts if cut[0] < -v.co.y < cut[1] and v.co.z < cut[2]]
        bmesh.ops.delete(bm, geom=loose, context='VERTS')
        bm.to_mesh(mesh.data)
    point = lambda p: Vector((0, -p[0], p[1]))
    level = Matrix.Rotation(math.radians(tilt), 4, 'X')
    place = Matrix.Scale(length, 4) @ level @ Matrix.Translation(-point(grip))
    bake(mesh, place)
    mesh['fore'] = three(place @ point(fore))
    mesh['muzzle'] = three(place @ point(muzzle))
    mesh.name = 'Weapon'
    save(name, mesh)


def helmet(name):
    mesh, _ = load(name)
    bake(mesh, Matrix.Rotation(-math.pi / 2, 4, 'Z') @ mesh.matrix_world)
    mesh.matrix_world = Matrix()
    zs = [v.co.z for v in mesh.data.vertices]
    bake(mesh, Matrix.Translation(Vector((0, 0, -(min(zs) + max(zs)) / 2))))
    mesh.name = 'Helmet'
    save(name, mesh)


def drone():
    mesh, _ = load('drone')
    bake(mesh, Matrix.Rotation(-math.pi / 2, 4, 'Z') @ mesh.matrix_world)
    mesh.matrix_world = Matrix()
    mesh.name = 'Drone'
    save('drone', mesh)


for name in only or [*characters, *weapons, *helmets, 'drone']:
    if name in characters or name in fresh:
        character(name)
    elif name in weapons:
        weapon(name)
    elif name in helmets:
        helmet(name)
    else:
        drone()
