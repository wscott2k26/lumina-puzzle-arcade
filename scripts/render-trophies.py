"""
Lumina trophy asset factory — renders the 20 trophy-case pieces (plus
the certificate seal) as dimensional, glossy, lit PNG assets in
Blender/Cycles, in the Royal Match material class the owner demands:
chunky bevelled shapes, saturated metals, gem insets, soft shadows.

Usage:
  blender --background --python scripts/render-trophies.py -- [names...]
  (no names = render everything)

Output: public/trophies/<trophy-id>.png (512x512, transparent).
Post-processed to .webp by scripts/finish-trophy-assets.sh.
"""
import bpy
import math
import os
import sys
from mathutils import Vector

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "trophies")
OUT_DIR = os.path.normpath(OUT_DIR)

# ---------------------------------------------------------------- setup

def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 96
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.device = "CPU"
    scene.render.resolution_x = 512
    scene.render.resolution_y = 512
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.compression = 60
    try:
        scene.view_settings.view_transform = "AgX"
        scene.view_settings.look = "Punchy"
    except Exception:
        pass
    world = bpy.data.worlds.new("World")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.012, 0.02, 0.05, 1)
    bg.inputs[1].default_value = 0.55
    return scene


def make_mat(name, color, metallic=0.0, roughness=0.35, coat=0.0, emission=None, emission_strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    for key in ("Coat Weight", "Clearcoat", "Clearcoat Weight"):
        if key in bsdf.inputs:
            bsdf.inputs[key].default_value = coat
            break
    if emission is not None:
        for key in ("Emission Color", "Emission"):
            if key in bsdf.inputs:
                bsdf.inputs[key].default_value = (*emission, 1.0)
                break
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return m


# Metals — saturated, warm-lit, clay-gloss (never mirror-chrome).
GOLD = None
SILVER = None
BRONZE = None
PLATINUM = None
MINT = None


def materials():
    global GOLD, SILVER, BRONZE, PLATINUM, MINT
    GOLD = make_mat("gold", (1.0, 0.52, 0.02), metallic=0.92, roughness=0.36, coat=0.5)
    SILVER = make_mat("silver", (0.72, 0.82, 0.97), metallic=0.92, roughness=0.3, coat=0.5)
    BRONZE = make_mat("bronze", (0.6, 0.22, 0.04), metallic=0.92, roughness=0.46, coat=0.5)
    PLATINUM = make_mat("platinum", (0.5, 0.85, 0.97), metallic=0.9, roughness=0.26, coat=0.6)
    MINT = make_mat("mint", (0.3, 0.92, 0.68), metallic=0.85, roughness=0.34, coat=0.5)


def enamel(color, roughness=0.22):
    return make_mat(f"enamel-{color}", color, metallic=0.05, roughness=roughness, coat=0.7)


def gem(color):
    return make_mat(f"gem-{color}", color, metallic=0.1, roughness=0.1, coat=1.0,
                    emission=color, emission_strength=0.04)


# ---------------------------------------------------------------- helpers

def link(obj, mat=None, smooth=True):
    bpy.context.collection.objects.link(obj)
    if mat is not None:
        obj.data.materials.append(mat)
    if smooth:
        for poly in obj.data.polygons:
            poly.use_smooth = True
    return obj


def bevel(obj, width=0.035, segments=3):
    mod = obj.modifiers.new("chunky-bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    wn = obj.modifiers.new("weighted-normal", "WEIGHTED_NORMAL")
    wn.keep_sharp = True
    return obj


def sph(name, r, loc, mat, scale=(1, 1, 1), segments=40):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=segments, ring_count=segments // 2)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    if mat is not None:
        obj.data.materials.append(mat)
    return obj


def cyl(name, r_top, r_bottom, depth, loc, mat, vertices=40, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r_bottom, depth=depth, location=loc, vertices=vertices, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    if mat is not None:
        obj.data.materials.append(mat)
    # Smooth the SIDES only — smoothing the flat caps makes discs
    # shade like cushions (learned the hard way on the coin).
    for poly in obj.data.polygons:
        poly.use_smooth = abs(poly.normal.z) < 0.5
    return obj


def disc(name, r, thickness, loc, mat, rim=0.035):
    """A camera-facing coin/medallion: a lathe with a rounded rim,
    rotated to face the viewer. Far more reliable than a cylinder."""
    t = thickness / 2
    profile = [(0.0, -t), (r - rim, -t), (r, -t + rim), (r, t - rim), (r - rim, t), (0.0, t)]
    obj = lathe(name, profile, mat)
    obj.rotation_euler = (math.radians(90), 0, 0)
    obj.location = loc
    return obj


def cone(name, r1, r2, depth, loc, mat, vertices=40, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=depth, location=loc, vertices=vertices, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    if mat is not None:
        obj.data.materials.append(mat)
    return obj


def box(name, size, loc, mat, bevel_w=0.05, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(scale=True)
    if mat is not None:
        obj.data.materials.append(mat)
    bevel(obj, bevel_w, 3)
    return obj


def torus(name, major, minor, loc, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, location=loc,
                                     major_segments=48, minor_segments=20, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    if mat is not None:
        obj.data.materials.append(mat)
    return obj


def lathe(name, profile, mat, segments=56):
    """Spin a (radius, z) profile around Z. Profile runs bottom -> top."""
    verts = []
    faces = []
    n = len(profile)
    for r, z in profile:
        for j in range(segments):
            a = 2 * math.pi * j / segments
            verts.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(n - 1):
        for j in range(segments):
            j2 = (j + 1) % segments
            faces.append((i * segments + j, i * segments + j2, (i + 1) * segments + j2, (i + 1) * segments + j))
    # caps
    bottom_center = len(verts)
    verts.append((0, 0, profile[0][1]))
    top_center = len(verts)
    verts.append((0, 0, profile[-1][1]))
    for j in range(segments):
        j2 = (j + 1) % segments
        faces.append((bottom_center, j2, j))
        faces.append((top_center, (n - 1) * segments + j, (n - 1) * segments + j2))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    return link(obj, mat)


def extrude(name, points, depth, mat, bevel_w=0.045, z_base=0.0):
    """Extrude a 2D (x, z) silhouette along Y, chunky-bevelled."""
    n = len(points)
    verts = [(x, -depth / 2, z + z_base) for x, z in points] + [(x, depth / 2, z + z_base) for x, z in points]
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    for i in range(n):
        i2 = (i + 1) % n
        faces.append((i, i2, n + i2, n + i))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    link(obj, mat, smooth=False)
    bevel(obj, bevel_w, 3)
    return obj


def star_points(cx, cz, r_out, r_in, points=5, rot=-math.pi / 2):
    pts = []
    for i in range(points * 2):
        r = r_out if i % 2 == 0 else r_in
        a = rot + i * math.pi / points
        pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return pts


def base_disc(mat=GOLD, r=0.8):
    """The shared chunky plinth every standing trophy sits on."""
    disc = lathe("plinth", [(0.0, 0.0), (r, 0.0), (r, 0.07), (r * 0.88, 0.13), (r * 0.88, 0.2), (0.0, 0.2)],
                 enamel((0.02, 0.04, 0.13), 0.32))
    torus("plinth-trim", r * 0.94, 0.028, (0, 0, 0.1), mat)
    return disc


def stage():
    """Lights, reflection cards, camera, shadow catcher."""
    # reflection / light cards (invisible to camera, visible to rays)
    def card(name, loc, size, color, energy, rot):
        bpy.ops.mesh.primitive_plane_add(location=loc, rotation=rot)
        obj = bpy.context.active_object
        obj.name = name
        obj.dimensions = (size, size * 0.7, 0)
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        emit = m.node_tree.nodes.new("ShaderNodeEmission")
        emit.inputs[0].default_value = (*color, 1)
        emit.inputs[1].default_value = energy
        m.node_tree.links.new(emit.outputs[0], m.node_tree.nodes["Material Output"].inputs[0])
        obj.data.materials.append(m)
        obj.visible_camera = False
        return obj

    card("key-card", (3.2, -1.5, 4.2), 5.0, (1.0, 0.93, 0.8), 5.5, (math.radians(55), 0, math.radians(35)))
    card("rim-card", (-3.6, 0.8, 3.0), 4.2, (0.55, 0.72, 1.0), 4.5, (math.radians(60), 0, math.radians(-55)))
    card("top-card", (0, 0.5, 5.2), 5.5, (1, 1, 1), 3.2, (0, 0, 0))
    card("front-card", (0, -4.6, 1.6), 4.0, (0.9, 0.95, 1.0), 1.6, (math.radians(80), 0, 0))

    def area(name, loc, color, energy, size, target=(0, 0, 1.0)):
        data = bpy.data.lights.new(name, "AREA")
        data.energy = energy
        data.shape = "DISK"
        data.size = size
        data.color = color
        obj = bpy.data.objects.new(name, data)
        bpy.context.collection.objects.link(obj)
        obj.location = loc
        direction = Vector(target) - Vector(loc)
        obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        return obj

    area("key", (2.6, -3.0, 4.4), (1.0, 0.9, 0.75), 850, 3.0)
    area("rim", (-3.2, -0.6, 3.2), (0.55, 0.72, 1.0), 650, 2.4)
    area("fill", (0, -4.4, 1.2), (1, 1, 1), 220, 3.4)

    # No shadow catcher: a lit floor baked a visible grey band
    # into the transparent renders (read as a grey box at icon
    # size). The app grounds each piece with CSS drop-shadow.

    cam_data = bpy.data.cameras.new("cam")
    cam_data.lens = 58
    cam = bpy.data.objects.new("cam", cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = (0, -4.3, 1.95)
    direction = Vector((0, 0, 1.0)) - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam


def render(name):
    scene = bpy.context.scene
    scene.render.filepath = os.path.join(OUT_DIR, f"{name}.png")
    bpy.ops.render.render(write_still=True)
    print(f"RENDERED {name}")


# ---------------------------------------------------------------- trophies
# Every builder works in a stage ~2.3 units tall, centred on origin,
# standing on the shared plinth (top at z=0.2) unless it floats.

CUP_PROFILE = [(0.0, 0.2), (0.4, 0.2), (0.42, 0.27), (0.22, 0.36), (0.17, 0.52),
               (0.3, 0.66), (0.55, 0.84), (0.64, 1.06), (0.65, 1.44), (0.6, 1.5),
               (0.55, 1.14), (0.45, 0.9), (0.0, 0.84)]


def build_cup(mat, name="cup", with_star=False, gem_mat=None):
    base_disc(mat)
    lathe(name, CUP_PROFILE, mat)
    torus(f"{name}-rim", 0.63, 0.05, (0, 0, 1.47), mat)
    for side in (-1, 1):
        handle = torus(f"{name}-handle-{side}", 0.26, 0.065, (side * 0.67, 0, 1.16), mat,
                       rot=(0, math.radians(90), 0))
        handle.scale = (1, 1, 1.2)
    if with_star:
        star = extrude(f"{name}-star", star_points(0, 1.08, 0.27, 0.112), 0.1, gem_mat or GOLD, bevel_w=0.02)
        star.location.y = -0.6
    if gem_mat is not None and not with_star:
        gem_obj = sph(f"{name}-gem", 0.12, (0, -0.58, 1.1), gem_mat, scale=(0.78, 0.5, 1.15))
        return gem_obj
    return None


def t_grand_cup():
    build_cup(GOLD, "grand-cup", with_star=True, gem_mat=gem((0.9, 0.08, 0.25)))


def t_prism():
    # A cut gem cradled in a gold collar cup — bipyramid from two cones.
    base_disc(GOLD, r=0.66)
    lathe("gem-cup", [(0.0, 0.2), (0.3, 0.2), (0.32, 0.26), (0.16, 0.34), (0.13, 0.46),
                      (0.3, 0.56), (0.42, 0.66), (0.44, 0.72), (0.3, 0.68), (0.0, 0.6)], GOLD)
    violet = gem((0.3, 0.02, 0.78))
    cone("gem-bottom", 0.02, 0.5, 0.55, (0, 0, 0.95), violet, vertices=8)
    cone("gem-top", 0.5, 0.02, 0.72, (0, 0, 1.58), violet, vertices=8)
    torus("gem-collar", 0.51, 0.05, (0, 0, 1.22), GOLD)


CROWN_SPIKES = [(-0.8, 0.62), (-0.62, 1.02), (-0.44, 0.8), (-0.22, 1.24), (0.0, 0.84),
                (0.22, 1.24), (0.44, 0.8), (0.62, 1.02), (0.8, 0.62)]


def crown_body(mat, name="crown"):
    extrude(name, CROWN_SPIKES, 0.34, mat, bevel_w=0.05)
    box(f"{name}-band", (1.68, 0.4, 0.26), (0, 0, 0.5), mat, bevel_w=0.06)


def t_flame_crown():
    crown_body(GOLD)
    flame = enamel((1.0, 0.34, 0.02), 0.16)
    # Centre candle flame rising from the middle valley.
    sph("flame-c-bulb", 0.15, (0, 0, 1.0), flame, scale=(1, 0.7, 1.5))
    cone("flame-c-tip", 0.11, 0.01, 0.46, (0, 0, 1.36), flame, vertices=20)
    # Two smaller flames licking off the tall side spikes.
    for x in (-0.22, 0.22):
        sph(f"flame-s-bulb-{x}", 0.09, (x, 0, 1.24), flame, scale=(1, 0.7, 1.3))
        cone(f"flame-s-tip-{x}", 0.065, 0.01, 0.28, (x, 0, 1.46), flame, vertices=16)
    sph("crown-gem", 0.15, (0, -0.22, 0.5), gem((0.9, 0.08, 0.25)), scale=(0.8, 0.5, 1.15))
    base_disc(GOLD)


def medallion(mat, sprout=False, sunrise=False):
    """A standing medal disc on the plinth, with ribbon tails."""
    base_disc(mat, r=0.72)
    disc("medal-disc", 0.52, 0.13, (0, 0, 1.18), mat)
    torus("medal-rim", 0.52, 0.042, (0, -0.03, 1.18), mat, rot=(math.radians(90), 0, 0))
    ribbon = enamel((0.85, 0.15, 0.3), 0.3)
    box("ribbon-l", (0.21, 0.06, 0.4), (-0.13, 0.07, 0.6), ribbon, bevel_w=0.02, rot=(0, 0, math.radians(19)))
    box("ribbon-r", (0.21, 0.06, 0.4), (0.13, 0.07, 0.6), ribbon, bevel_w=0.02, rot=(0, 0, math.radians(-19)))
    if sprout:
        leaf = enamel((0.04, 0.48, 0.16), 0.25)
        cyl("stem", 0.045, 0.045, 0.5, (0, -0.1, 1.08), leaf, vertices=16)
        sph("leaf-l", 0.23, (-0.18, -0.1, 1.36), leaf, scale=(1.15, 0.35, 0.7))
        sph("leaf-r", 0.2, (0.17, -0.1, 1.48), leaf, scale=(1.1, 0.35, 0.65))
    if sunrise:
        sph("sun", 0.31, (0, -0.1, 1.16), GOLD, scale=(1, 0.55, 1))
        box("horizon", (0.86, 0.13, 0.17), (0, -0.11, 1.05), mat, bevel_w=0.03)


def t_first_steps():
    medallion(BRONZE, sprout=True)


def t_first_workout():
    medallion(BRONZE, sunrise=True)


def t_orbs():
    base_disc(SILVER, r=0.7)
    for x, h, r in ((-0.42, 0.55, 0.17), (0.0, 0.95, 0.23), (0.44, 1.4, 0.29)):
        cyl(f"stem-{x}", 0.03, 0.045, h, (x, 0, 0.2 + h / 2), GOLD, vertices=12)
        sph(f"orb-{x}", r, (x, 0, 0.2 + h + r * 0.8), SILVER)


def t_laurel():
    base_disc(GOLD, r=0.72)
    torus("wreath", 0.52, 0.06, (0, 0, 1.2), GOLD, rot=(math.radians(90), 0, 0))
    leaf_mat = enamel((0.02, 0.33, 0.09), 0.26)
    for i in range(16):
        a = math.radians(205 - i * (290 / 15))
        x, z = 0.51 * math.cos(a), 1.2 + 0.51 * math.sin(a)
        leaf = sph(f"leaf-{i}", 0.12, (x, -0.03, z), leaf_mat, scale=(0.5, 0.3, 1.05))
        leaf.rotation_euler = (0, -a + math.radians(90), 0)
    sph("pearl", 0.23, (0, -0.02, 1.2), enamel((0.95, 0.93, 0.88), 0.12))
    cone("bow-l", 0.09, 0.02, 0.22, (-0.14, 0, 0.62), enamel((0.85, 0.15, 0.3), 0.3), rot=(0, math.radians(35), 0))
    cone("bow-r", 0.09, 0.02, 0.22, (0.14, 0, 0.62), enamel((0.85, 0.15, 0.3), 0.3), rot=(0, math.radians(-35), 0))


SHIELD_PTS = [(-0.56, 1.72), (0.56, 1.72), (0.56, 1.02), (0.42, 0.58), (0.0, 0.36), (-0.42, 0.58), (-0.56, 1.02)]


def flame_at(x, z, s=1.0, y=0.0):
    flame = make_mat("flame", (1.0, 0.3, 0.0), metallic=0.05, roughness=0.18, coat=0.7,
                     emission=(1.0, 0.32, 0.0), emission_strength=0.3)
    sph(f"flame-bulb-{x}-{z}", 0.14 * s, (x, y, z), flame, scale=(1, 0.7, 1.3))
    cone(f"flame-tip-{x}-{z}", 0.1 * s, 0.01, 0.4 * s, (x, y, z + 0.26 * s), flame, vertices=20)


def t_flame_badge():
    base_disc(BRONZE, r=0.72)
    extrude("shield", SHIELD_PTS, 0.22, BRONZE, bevel_w=0.06)
    flame_at(0, 0.98, 1.95, y=-0.19)


def t_flame_cup():
    build_cup(SILVER, "flame-cup")
    flame_at(0, 1.52, 1.1)


def t_sun():
    base_disc(PLATINUM, r=0.7)
    cyl("sun-stem", 0.05, 0.07, 0.55, (0, 0, 0.45), PLATINUM, vertices=16)
    sph("sun-core", 0.4, (0, 0, 1.2), PLATINUM)
    sph("sun-face", 0.3, (0, -0.14, 1.2), GOLD, scale=(1, 0.55, 1))
    ray = enamel((1.0, 0.6, 0.1), 0.25)
    for i in range(10):
        a = i * math.pi / 5 + 0.31
        x, z = 0.62 * math.cos(a), 1.2 + 0.62 * math.sin(a)
        c = cone(f"ray-{i}", 0.075, 0.01, 0.34, (x, 0, z), ray, vertices=14)
        direction = Vector((math.cos(a), 0, math.sin(a)))
        c.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()


CHALICE_PROFILE = [(0.0, 0.2), (0.34, 0.2), (0.36, 0.26), (0.15, 0.34), (0.11, 0.72),
                   (0.17, 0.98), (0.4, 1.18), (0.46, 1.48), (0.47, 1.78), (0.43, 1.82),
                   (0.38, 1.44), (0.27, 1.24), (0.0, 1.16)]


def t_star_chalice():
    base_disc(SILVER)
    lathe("chalice", CHALICE_PROFILE, SILVER)
    torus("chalice-rim", 0.45, 0.04, (0, 0, 1.8), SILVER)
    star = extrude("chalice-star", star_points(0, 1.42, 0.22, 0.092), 0.09, GOLD, bevel_w=0.02)
    star.location.y = -0.4


def t_star_crown():
    extrude("crown", CROWN_SPIKES, 0.36, GOLD, bevel_w=0.065)
    box("crown-band", (1.68, 0.42, 0.36), (0, 0, 0.52), GOLD, bevel_w=0.07)
    for x, z, c in ((-0.62, 1.14, (0.1, 0.35, 0.95)), (-0.22, 1.36, (0.92, 0.05, 0.22)),
                    (0.22, 1.36, (0.05, 0.75, 0.35)), (0.62, 1.14, (0.5, 0.15, 0.9))):
        sph(f"jewel-{x}", 0.105, (x, 0, z), gem(c))
    # A row of jewels across the band — the universal "crown" read.
    for x, c in ((-0.45, (0.1, 0.35, 0.95)), (0.45, (0.05, 0.75, 0.35))):
        sph(f"band-jewel-{x}", 0.095, (x, -0.24, 0.52), gem(c))
    star = extrude("crown-star", star_points(0, 0.52, 0.21, 0.086), 0.09, gem((0.92, 0.05, 0.22)), bevel_w=0.018)
    star.location.y = -0.25
    base_disc(GOLD)


def t_tower():
    base_disc(GOLD, r=0.78)
    box("t1", (0.95, 0.7, 0.36), (0, 0, 0.38), GOLD, bevel_w=0.05)
    box("t2", (0.72, 0.55, 0.34), (0, 0, 0.72), GOLD, bevel_w=0.05)
    box("t3", (0.5, 0.42, 0.32), (0, 0, 1.04), GOLD, bevel_w=0.05)
    cyl("flag-pole", 0.028, 0.028, 0.5, (0, 0, 1.42), SILVER, vertices=10)
    box("flag", (0.36, 0.03, 0.2), (0.19, 0, 1.58), enamel((0.9, 0.15, 0.3), 0.3), bevel_w=0.015)


def tile_box(name, size, loc, mat, rot):
    return box(name, size, loc, mat, bevel_w=0.07, rot=rot)


def t_tiles():
    base_disc(SILVER, r=0.74)
    tile_box("tile-a", (0.66, 0.66, 0.66), (-0.2, 0.05, 0.62), SILVER, (0, math.radians(-16), 0))
    tile_box("tile-b", (0.6, 0.6, 0.6), (0.3, -0.05, 1.14), SILVER, (0, math.radians(20), 0))
    star = extrude("tile-star", star_points(0, 1.14, 0.17, 0.07), 0.08, GOLD, bevel_w=0.015)
    star.location = (0.3, -0.38, 0)


def t_tiles_star():
    base_disc(GOLD, r=0.78)
    tile_box("tt-a", (0.6, 0.6, 0.6), (-0.38, 0.08, 0.6), GOLD, (0, math.radians(-22), 0))
    tile_box("tt-b", (0.6, 0.6, 0.6), (0.38, 0.08, 0.6), GOLD, (0, math.radians(22), 0))
    tile_box("tt-c", (0.64, 0.64, 0.64), (0, -0.02, 1.12), GOLD, (0, 0, 0))
    star = extrude("tt-star", star_points(0, 1.12, 0.2, 0.082), 0.09, gem((0.9, 0.08, 0.25)), bevel_w=0.015)
    star.location.y = -0.36


def t_eye():
    base_disc(SILVER, r=0.7)
    cyl("eye-stem-l", 0.035, 0.035, 0.6, (-0.3, 0, 0.45), GOLD, vertices=10, rot=(0, math.radians(18), 0))
    cyl("eye-stem-r", 0.035, 0.035, 0.6, (0.3, 0, 0.45), GOLD, vertices=10, rot=(0, math.radians(-18), 0))
    sph("eye-white", 0.52, (0, 0, 1.15), enamel((0.96, 0.97, 1.0), 0.15), scale=(1.25, 0.5, 0.78))
    disc("iris", 0.21, 0.1, (0, -0.24, 1.15), gem((0.05, 0.7, 0.75)))
    sph("pupil", 0.1, (0, -0.3, 1.15), enamel((0.02, 0.03, 0.08), 0.1))
    sph("eye-glint", 0.045, (-0.08, -0.36, 1.28), enamel((1, 1, 1), 0.05))


def t_target():
    base_disc(GOLD, r=0.74)
    box("target-leg", (0.7, 0.12, 0.62), (0, 0.14, 0.5), GOLD, bevel_w=0.04, rot=(math.radians(-12), 0, 0))
    disc("ring-red", 0.56, 0.1, (0, -0.02, 1.2), enamel((0.9, 0.15, 0.2), 0.25))
    disc("ring-white", 0.4, 0.11, (0, -0.035, 1.2), enamel((0.96, 0.95, 0.92), 0.25))
    disc("ring-core", 0.23, 0.12, (0, -0.05, 1.2), GOLD)
    cyl("arrow-shaft", 0.03, 0.03, 0.7, (0.42, -0.1, 1.62), SILVER, vertices=10,
        rot=(math.radians(50), 0, math.radians(-38)))
    cone("arrow-tip", 0.07, 0.01, 0.2, (0.18, -0.14, 1.38), GOLD, vertices=12,
         rot=(math.radians(-50), 0, math.radians(38)))


BOLT_PTS = [(0.16, 2.0), (-0.3, 0.98), (-0.02, 0.98), (-0.2, 0.3), (0.34, 1.1), (0.04, 1.1)]


def t_bolt():
    base_disc(GOLD, r=0.66)
    bolt = extrude("bolt", BOLT_PTS, 0.24, GOLD, bevel_w=0.05)
    bolt.rotation_euler = (0, math.radians(-10), math.radians(4))
    bolt.location = (0, 0, -0.12)


def t_moon():
    base_disc(SILVER, r=0.7)
    cyl("moon-stem", 0.045, 0.06, 0.5, (0, 0, 0.42), SILVER, vertices=12)
    moon = sph("moon", 0.52, (0.02, 0, 1.22), SILVER)
    cutter = sph("moon-cutter", 0.46, (0.34, -0.06, 1.38), None)
    bpy.context.view_layer.objects.active = moon
    mod = moon.modifiers.new("crescent", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = cutter
    bpy.ops.object.modifier_apply(modifier="crescent")
    bpy.data.objects.remove(cutter, do_unlink=True)
    star = extrude("moon-star", star_points(0.44, 1.52, 0.14, 0.058), 0.07, GOLD, bevel_w=0.015)
    star.location.y = -0.1
    sph("moon-dot", 0.05, (-0.42, -0.1, 1.62), GOLD)


def t_orbit():
    base_disc(PLATINUM, r=0.66)
    cyl("orbit-stem", 0.04, 0.055, 0.62, (0, 0, 0.5), PLATINUM, vertices=12)
    sph("orbit-core", 0.3, (0, 0, 1.18), GOLD)
    torus("orbit-ring-a", 0.58, 0.032, (0, 0, 1.18), PLATINUM, rot=(math.radians(68), 0, math.radians(24)))
    torus("orbit-ring-b", 0.58, 0.032, (0, 0, 1.18), PLATINUM, rot=(math.radians(68), 0, math.radians(-38)))
    sph("sat-a", 0.095, (0.5, -0.28, 1.42), gem((0.1, 0.75, 0.8)))
    sph("sat-b", 0.085, (-0.52, 0.2, 0.98), gem((0.95, 0.35, 0.3)))
    sph("sat-c", 0.075, (0.1, 0.42, 1.5), gem((0.6, 0.3, 0.95)))


def t_seal():
    """Certificate seal — a facing gold medallion with ribbons, no plinth."""
    disc("seal-disc", 0.8, 0.17, (0, 0, 1.15), GOLD, rim=0.05)
    torus("seal-rim", 0.66, 0.035, (0, -0.09, 1.15), GOLD, rot=(math.radians(90), 0, 0))
    star = extrude("seal-star", star_points(0, 1.15, 0.38, 0.155), 0.1, GOLD, bevel_w=0.03)
    star.location.y = -0.11
    ribbon = enamel((0.85, 0.15, 0.3), 0.3)
    box("seal-rib-l", (0.26, 0.07, 0.62), (-0.24, 0.07, 0.42), ribbon, bevel_w=0.02, rot=(0, 0, math.radians(16)))
    box("seal-rib-r", (0.26, 0.07, 0.62), (0.24, 0.07, 0.42), ribbon, bevel_w=0.02, rot=(0, 0, math.radians(-16)))


def t_coin():
    """Reward-chip coin for Phase 2 object chips and counters."""
    disc("coin-disc", 0.62, 0.17, (0, 0, 1.05), GOLD)
    torus("coin-rim", 0.5, 0.028, (0, -0.09, 1.05), GOLD, rot=(math.radians(90), 0, 0))
    star = extrude("coin-star", star_points(0, 1.05, 0.33, 0.135), 0.09,
                   make_mat("coin-star", (1.0, 0.44, 0.0), metallic=0.92, roughness=0.34, coat=0.5), bevel_w=0.025)
    star.location.y = -0.11


def t_lumen():
    """Reward-chip gem for Phase 2 object chips and counters."""
    violet = gem((0.55, 0.08, 0.98))
    cone("lumen-top", 0.44, 0.03, 0.42, (0, 0, 1.32), violet, vertices=8)
    cone("lumen-bottom", 0.03, 0.44, 0.6, (0, 0, 0.82), violet, vertices=8)
    torus("lumen-belt", 0.45, 0.035, (0, 0, 1.11), GOLD)


def t_gift_chest():
    """Her Daily Gift — a chunky garden chest: warm wood, gold
    straps, a ruby clasp, coins leaning at its foot. No plinth:
    in the room it stands on the wooden shelf itself."""
    wood = enamel((0.3, 0.12, 0.03), 0.42)
    wood_dark = enamel((0.18, 0.07, 0.02), 0.46)
    # body + arched lid (the cylinder's flat side hides inside the body)
    box("chest-body", (1.5, 0.86, 0.74), (0, 0, 0.57), wood, bevel_w=0.06)
    lid = cyl("chest-lid", 0.46, 0.46, 1.5, (0, 0, 0.94), wood_dark, vertices=36,
              rot=(0, math.radians(90), 0))
    lid.scale = (1, 1, 0.82)
    bpy.ops.object.transform_apply(scale=True)
    # gold straps over lid and body, plus the seam trim
    for x in (-0.46, 0.46):
        box(f"chest-strap-{x}", (0.17, 0.92, 0.78), (x, 0, 0.57), GOLD, bevel_w=0.03)
        strap = cyl(f"chest-strap-lid-{x}", 0.485, 0.485, 0.17, (x, 0, 0.94), GOLD,
                    vertices=36, rot=(0, math.radians(90), 0))
        strap.scale = (1, 1, 0.84)
        bpy.ops.object.transform_apply(scale=True)
    box("chest-seam", (1.44, 0.88, 0.1), (0, 0, 0.94), GOLD, bevel_w=0.03)
    # clasp + ruby heart of the chest
    box("chest-clasp", (0.3, 0.1, 0.36), (0, -0.45, 0.88), GOLD, bevel_w=0.03)
    sph("chest-gem", 0.13, (0, -0.5, 0.92), gem((0.9, 0.08, 0.25)), scale=(0.8, 0.45, 1.1))
    # coins leaning at its foot — the promise of what's inside
    for i, (x, tilt) in enumerate(((-0.52, -14), (-0.3, 10), (0.55, 16))):
        coin = disc(f"chest-coin-{i}", 0.17, 0.05, (x, -0.52, 0.17), GOLD, rim=0.015)
        coin.rotation_euler = (math.radians(90 + tilt), 0, math.radians(tilt * 0.6))


def t_weekly_medal():
    """Weekly Challenge medallion — a facing gold medal with a
    garden-green enamel heart, a gold star, and seven gem dots
    around the rim: one for every day of the week."""
    disc("weekly-disc", 0.82, 0.18, (0, 0, 1.12), GOLD, rim=0.05)
    torus("weekly-rim", 0.68, 0.035, (0, -0.1, 1.12), GOLD, rot=(math.radians(90), 0, 0))
    disc("weekly-heart", 0.58, 0.1, (0, -0.06, 1.12), enamel((0.05, 0.35, 0.22), 0.24), rim=0.04)
    star = extrude("weekly-star", star_points(0, 1.12, 0.34, 0.14), 0.1, GOLD, bevel_w=0.028)
    star.location.y = -0.13
    dot_mats = [gem((0.3, 0.9, 0.5)), gem((0.2, 0.7, 1.0)), gem((0.98, 0.6, 0.1)),
                gem((0.9, 0.3, 0.6)), gem((0.6, 0.4, 1.0)), gem((0.95, 0.85, 0.2)),
                gem((0.4, 0.95, 0.85))]
    for i, mat in enumerate(dot_mats):
        a = math.radians(90 - i * (360 / 7))
        sph(f"weekly-dot-{i}", 0.055, (0.74 * math.cos(a), -0.1, 1.12 + 0.74 * math.sin(a)), mat)
    ribbon = enamel((0.1, 0.45, 0.25), 0.3)
    box("weekly-rib-l", (0.26, 0.07, 0.6), (-0.24, 0.07, 0.4), ribbon, bevel_w=0.02, rot=(0, 0, math.radians(16)))
    box("weekly-rib-r", (0.26, 0.07, 0.6), (0.24, 0.07, 0.4), ribbon, bevel_w=0.02, rot=(0, 0, math.radians(-16)))


BUILDERS = {
    "coin": t_coin,
    "lumen": t_lumen,
    "first-steps": t_first_steps,
    "first-workout": t_first_workout,
    "games-25": t_orbs,
    "games-100": t_grand_cup,
    "wins-25": t_laurel,
    "streak-3": t_flame_badge,
    "streak-7": t_flame_cup,
    "streak-30": t_flame_crown,
    "streak-100": t_sun,
    "level-5": t_star_chalice,
    "level-10": t_star_crown,
    "all-rounder": t_prism,
    "block-1000": t_tower,
    "tile-512": t_tiles,
    "tile-1024": t_tiles_star,
    "memory-14": t_eye,
    "focus-1000": t_target,
    "speed-550": t_bolt,
    "days-30": t_moon,
    "balance-50": t_orbit,
    "seal": t_seal,
    "gift-chest": t_gift_chest,
    "weekly-medal": t_weekly_medal,
}


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    wanted = argv or list(BUILDERS.keys())
    os.makedirs(OUT_DIR, exist_ok=True)
    for name in wanted:
        if name not in BUILDERS:
            print(f"SKIP unknown {name}")
            continue
        reset_scene()
        materials()
        BUILDERS[name]()
        stage()
        if name in ("coin", "lumen", "seal", "weekly-medal"):
            cam = bpy.context.scene.camera
            cam.location = (0, -3.05, 1.72)
            direction = Vector((0, 0, 1.02)) - cam.location
            cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        if name == "gift-chest":
            # a touch further back so the coins at its foot stay in frame
            cam = bpy.context.scene.camera
            cam.location = (0, -3.55, 1.85)
            direction = Vector((0, 0, 0.82)) - cam.location
            cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        render(name)


if __name__ == "__main__":
    main()
