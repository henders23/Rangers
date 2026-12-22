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
    if name in characters:
        character(name)
    elif name in weapons:
        weapon(name)
    elif name in helmets:
        helmet(name)
    else:
        drone()
