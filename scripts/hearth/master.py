"""Editable attachment reference for Blender. 5 views x 8 actions x 6 keys."""

import sys, json

sys.path.insert(0, "scripts/hearth")
from people import (
    rig,
    human,
    tunic,
    face,
    locks,
    headband,
    args,
    tr,
    V,
    sin,
    cos,
    tube,
    orb,
    ink,
    hide,
    undyed,
    suede,
    skin,
)
import foundry as F
import bpy
from mathutils import Matrix
from pathlib import Path

role = int(args[0]) if args else 0
weapon = [5, 3, 7, 2, 10, 1][role]
atlas = json.load(open("public/wardrobe.json"))
colors = "253148 b77934 983519 feca67 bda57e ab5233 e8a671 512d21 386986 77c8dc 9e6d4d 603426".split()
materials = []
for color in colors:
    m = bpy.data.materials.new(color)
    m.diffuse_color = [(v / 255) ** 2.2 for v in bytes.fromhex(color)] + [1]
    materials.append(m)


def joints(d, p, i):
    j = dict(rig(role, d, p, i))
    # Match the original weapon hand in projection. Collapse is a final 2D transform.
    if p != 6:
        a = atlas["grip" + str(weapon) + "0"]
        k = ((d + 2) * 48 + p * 6 + i) * 6
        x, y = a[k + 4] + a[k + 2] // 2 - 48, a[k + 5] + a[k + 3] // 2 - 72
        j["hand1"] = tr(x, 1, (sin(0.34) - y) / cos(0.34))
        center = (j["hand1"].translation + j["shoulder1"].translation) * 0.5
        j["elbow1"] = tr(*(center + V((1, -1, -1))))
    for s in ["-1", "1"]:
        for a, b in [("thigh", "knee"), ("knee", "foot"), ("shoulder", "elbow"), ("elbow", "hand")]:
            u = j[a + s].translation
            delta = j[b + s].translation - u
            j[a + s] = (
                tr(*u)
                @ delta.to_track_quat("Y", "Z").to_matrix().to_4x4()
                @ Matrix.Diagonal((1, delta.length, 1, 1))
            )
    return j


scene = bpy.context.scene
rest = joints(2, 0, 0)
links = {"chest": "hip", "head": "chest"}
for s in ["-1", "1"]:
    for a, b in [
        ("hip", "thigh"),
        ("thigh", "knee"),
        ("knee", "foot"),
        ("chest", "shoulder"),
        ("shoulder", "elbow"),
        ("elbow", "hand"),
    ]:
        links[b + s] = a if a in ("hip", "chest") else a + s
arm = bpy.data.armatures.new("Hearth")
body = bpy.data.objects.new("Traveller", arm)
scene.collection.objects.link(body)
bpy.context.view_layer.objects.active = body
body.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
for name, m in rest.items():
    bone = arm.edit_bones.new(name)
    bone.inherit_scale = "NONE"
    bone.head = m.translation
    bone.tail = m @ V((0, 1, 0))
    bone.align_roll(m.to_3x3() @ V((0, 0, 1)))
    if name in links:
        bone.parent = arm.edit_bones[links[name]]
bpy.ops.object.mode_set(mode="OBJECT")


def mount(name, key, fn, *vals):
    fn(*vals)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(F.verts, [], F.faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    for mat in materials:
        obj.data.materials.append(mat)
    for poly, num in zip(mesh.polygons, F.mats):
        poly.material_index = num
    obj.parent = body
    obj.parent_type = "BONE"
    obj.parent_bone = key
    obj.matrix_parent_inverse = tr(0, -arm.bones[key].length, 0)
    F.verts.clear()
    F.faces.clear()
    F.mats.clear()
    return obj


mount("Body", "chest", human, role)
mount("Tunic", "chest", tunic, role, 0, 1, False, 0)
mount("Face", "head", face, role)
mount("Hair", "head", locks, role, 0, 0)
mount("Scarf", "head", headband)
for s in ["-1", "1"]:
    for a, r, m in [
        ("thigh", 2.6, ink),
        ("knee", 2.2, hide),
        ("shoulder", 2.52, undyed),
        ("elbow", 2.1, suede),
    ]:
        mount(a + s, a + s, tube, [(0, 0, 0, r), (0, arm.bones[a + s].length, 0, r * 0.79)], m)
    mount("Palm" + s, "hand" + s, orb, 0, 0, 0, 1.85, 1.83, 2.1, skin)
    mount("Boot" + s, "foot" + s, orb, 0, 1.1, 2, 2.3, 3.4, 2, hide)

labels = ["Idle", "Run", "Wind", "Attack", "Dash", "Hurt", "CollapsePivot", "Cast"]
scene.frame_end = 240
for d in range(-2, 3):
    for p in range(8):
        for i in range(6):
            f = (d + 2) * 48 + p * 6 + i + 1
            if i == 0:
                scene.timeline_markers.new(str(d) + " " + labels[p], frame=f)
            data = joints(d, p, i)
            for name, m in data.items():
                b = body.pose.bones[name]
                local = b.bone.matrix_local
                target = m @ Matrix.Diagonal((1, 1 / arm.bones[name].length, 1, 1))
                parent = links.get(name)
                inherited = {}
                if parent:
                    inherited = dict(
                        parent_matrix=data[parent]
                        @ Matrix.Diagonal((1, 1 / arm.bones[parent].length, 1, 1)),
                        parent_matrix_local=arm.bones[parent].matrix_local,
                    )
                b.matrix_basis = b.bone.convert_local_to_pose(target, local, invert=True, **inherited)
                for prop in ("location", "rotation_quaternion", "scale"):
                    b.keyframe_insert(data_path=prop, frame=f, group=name)
for curve in body.animation_data.action.fcurves:
    for pt in curve.keyframe_points:
        pt.interpolation = "CONSTANT"
for f in range(1, 241):
    scene.frame_set(f)
    keys = joints((f - 1) // 48 - 2, (f - 1) % 48 // 6, (f - 1) % 6)
    for name, b in keys.items():
        assert (body.pose.bones[name].head - b.translation).length < 0.001, (name, f)
scene.frame_set(193)
scene.render.fps = 12
bpy.ops.object.camera_add(location=(0, cos(0.34) * 140, sin(0.34) * 140 + 14))
cam = bpy.context.object
cam.data.type = "ORTHO"
cam.data.ortho_scale = 64
cam.rotation_euler = (V((0, 0, 14)) - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = cam
scene.render.engine = "BLENDER_WORKBENCH"
scene.render.resolution_x = scene.render.resolution_y = 512
scene.render.resolution_percentage = 100
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.light = "STUDIO"
scene.display.shading.show_cavity = True
scene.display.shading.cavity_type = "BOTH"
scene.render.filepath = str(F.out / "reference.png")
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(
    filepath=str(Path(args[1] if len(args) > 1 else "scripts/hearth/Traveller.blend").resolve()),
    compress=True,
)
