"""Render the site's artwork: sheer blue cloth, phones, and the pearl mark.

Everything is path traced in one lighting setup, so the light on a phone comes
from the same lamps as the light in the cloth behind it. The screens are the
app's own captures, in `screens/` beside this file.

Setup and use:
    python3.11 -m venv .venv && .venv/bin/pip install "bpy==4.5.*" \
        --extra-index-url https://download.blender.org/pypi/
    .venv/bin/python scripts/art/render.py OUT_DIR JOB [preview]

JOB is one of the names in `JOBS`. Run `scripts/pictures.mjs` afterwards to turn
the renders into the files the site serves.
"""

import math
import os
import sys

import bpy  # Has to come first: it provides bmesh and mathutils.
import bmesh
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
SCREENS = os.path.join(HERE, "screens")
MARK = os.path.join(HERE, "..", "..", "public", "brand", "mark.svg")
sin = np.sin

# The color of the cloth along its length.
CLOTH_LIGHT = [(0, "#A6EEF6"), (0.3, "#22B4F2"), (0.52, "#0688E8"), (0.74, "#2CB6F4"), (1, "#A2ECF6")]
CLOTH_PALE = [(0, "#8FEAF6"), (0.3, "#79C4FF"), (0.52, "#3F8BF7"), (0.74, "#8ACBFF"), (1, "#B8F3FA")]
CLOTH_DARK = [(0, "#5BD8EC"), (0.3, "#2B86F2"), (0.52, "#1656D6"), (0.74, "#3A9AF5"), (1, "#7FE6F2")]


# Scene helpers


def linear(code):
    """Convert a hex color to the linear RGBA values Blender expects."""
    channels = [int(code[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels) + (1,)


def reset(width, height, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    cycles = bpy.context.preferences.addons["cycles"].preferences
    cycles.compute_device_type = "METAL"
    cycles.get_devices()
    for device in cycles.devices:
        device.use = device.type == "METAL"
    scene.cycles.device = "GPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 10
    scene.cycles.transparent_max_bounces = 14
    scene.render.resolution_x, scene.render.resolution_y = width, height
    # The page supplies the background, so every picture has an alpha channel.
    scene.render.film_transparent = True
    # The screens have to keep the app's exact colors.
    scene.view_settings.view_transform = "Standard"
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"


def sky(top, bottom, strength):
    world = bpy.data.worlds.new("sky")
    bpy.context.scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    coordinates = nodes.new("ShaderNodeTexCoord")
    split = nodes.new("ShaderNodeSeparateXYZ")
    ramp = nodes.new("ShaderNodeValToRGB")
    spread = nodes.new("ShaderNodeMapRange")
    spread.inputs[1].default_value, spread.inputs[2].default_value = -1, 1
    links.new(coordinates.outputs["Generated"], split.inputs[0])
    links.new(split.outputs["Z"], spread.inputs[0])
    links.new(spread.outputs[0], ramp.inputs[0])
    ramp.color_ramp.elements[0].color = linear(bottom)
    ramp.color_ramp.elements[1].color = linear(top)
    links.new(ramp.outputs[0], nodes["Background"].inputs[0])
    nodes["Background"].inputs[1].default_value = strength


def aim(item, target):
    item.rotation_euler = (Vector(target) - item.location).to_track_quat("-Z", "Y").to_euler()


def lamp(location, size, power, color, target=(0, 0, 0), height=None):
    data = bpy.data.lights.new("lamp", "AREA")
    data.energy, data.color, data.size = power, linear(color)[:3], size
    if height:
        data.shape, data.size_y = "RECTANGLE", height
    item = bpy.data.objects.new("lamp", data)
    bpy.context.collection.objects.link(item)
    item.location = location
    aim(item, target)
    item.visible_camera = False


def camera(lens, location=(0, -14, 0), target=(0, 0, 0)):
    data = bpy.data.cameras.new("camera")
    data.lens = lens
    # Lens lengths below assume the wider side of the frame.
    data.sensor_fit = "HORIZONTAL"
    item = bpy.data.objects.new("camera", data)
    bpy.context.collection.objects.link(item)
    item.location = location
    aim(item, target)
    bpy.context.scene.camera = item


def studio(dark, side=1.5):
    if dark:
        sky("#24407F", "#0A1430", 0.5)
        lamp((-3, -6, 5), 4, 260, "#BFD6FF")
        lamp((4, 6, 4), 5, 900, "#9FE6FF")
        lamp((-5, 5, -4), 5, 260, "#5C8CFF")
        lamp((side + 3, -1.5, 1), 1.6, 120, "#DDEBFF", (side, 0, 0), 5)
    else:
        sky("#FFFFFF", "#B5D4FF", 0.8)
        lamp((-4, -7, 7), 6, 620, "#FFFFFF")
        lamp((4, 6, 5), 5, 1400, "#D5F6FF")
        lamp((-5, 5, -4), 5, 420, "#93CAFF")
        lamp((side + 4, -1.5, 1), 2, 120, "#FFFFFF", (side, 0, 0), 6)


# Cloth


def cloth(path, width, pleat, frequency, seed, dark, fade, base=0.08, gain=1.02, power=1.6, hidden=False,
          colors=None):
    """Hang a strip of cloth along `path`, which maps -1..1 to x, y, and z.

    `pleat` is the depth of the folds and `frequency` how many there are.
    `fade` lists (position, opacity) along the length.
    """
    count_u, count_v = 1200, 760
    u, v = np.meshgrid(np.linspace(-1, 1, count_u), np.linspace(-1, 1, count_v), indexing="ij")
    x, y, z = path(u)
    ahead_x, _, ahead_z = path(u + 1e-3)
    along_x, along_z = (ahead_x - x) * 1e3, (ahead_z - z) * 1e3
    length = np.hypot(along_x, along_z) + 1e-6
    across_x, across_z = -along_z / length, along_x / length

    # The strip twists slowly along its length, and pleats run down it.
    twist = 0.7 * sin(u * 2.2 + seed) + 0.45 * sin(u * 3.9 + 2 + seed)
    breadth = width * (0.78 + 0.32 * sin(u * 1.6 + seed * 0.7 + 1))
    phase = v * frequency + 1.3 * sin(v * 2.1 + u * 1.7 + seed) + u * 2.4
    folds = pleat * (sin(phase) + 0.4 * sin(phase * 2.1 + u * 3) + 0.16 * sin(phase * 4.3 - u * 5))
    folds *= 0.6 + 0.4 * sin(u * 2.3 + v + seed)
    offset = v * breadth * 0.5 * np.cos(twist) - folds * sin(twist) * 0.6
    points = np.stack(
        [x + offset * across_x, y + v * breadth * 0.5 * sin(twist) + folds, z + offset * across_z], -1
    ).reshape(-1, 3)

    row = np.arange(count_u - 1)[:, None] * count_v + np.arange(count_v - 1)[None]
    faces = np.stack([row, row + count_v, row + count_v + 1, row + 1], -1).reshape(-1, 4)
    mesh = bpy.data.meshes.new("cloth")
    mesh.from_pydata(points.tolist(), [], faces.tolist())
    corners = np.empty(len(mesh.loops), int)
    mesh.loops.foreach_get("vertex_index", corners)
    position = np.stack([(u.ravel()[corners] + 1) / 2, (v.ravel()[corners] + 1) / 2], -1)
    mesh.uv_layers.new().data.foreach_set("uv", position.ravel().astype("f"))
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.materials.append(sheer(colors or (CLOTH_DARK if dark else CLOTH_LIGHT), fade, base, gain, power, 0.16 if dark else 0.12))
    item = bpy.data.objects.new("cloth", mesh)
    bpy.context.collection.objects.link(item)
    item.visible_camera = not hidden


def ramp_node(nodes, stops):
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "EASE"
    elements = ramp.color_ramp.elements
    while len(elements) < len(stops):
        elements.new(0.5)
    for element, (position, color) in zip(elements, stops):
        element.position, element.color = position, color
    return ramp


def sheer(colors, fade, base, gain, power, glow):
    """Organza: clear where it faces the camera, dense where it turns away."""
    material = bpy.data.materials.new("sheer")
    material.use_nodes = True
    nodes, links = material.node_tree.nodes, material.node_tree.links
    nodes.clear()
    uv = nodes.new("ShaderNodeUVMap")
    split = nodes.new("ShaderNodeSeparateXYZ")
    links.new(uv.outputs[0], split.inputs[0])

    color = ramp_node(nodes, [(p, linear(c)) for p, c in colors])
    links.new(split.outputs["X"], color.inputs[0])
    weave = nodes.new("ShaderNodeBsdfPrincipled")
    links.new(color.outputs[0], weave.inputs["Base Color"])
    links.new(color.outputs[0], weave.inputs["Emission Color"])
    weave.inputs["Emission Strength"].default_value = glow
    weave.inputs["Roughness"].default_value = 0.35
    weave.inputs["Sheen Weight"].default_value = 0.5
    weave.inputs["Sheen Tint"].default_value = linear("#DDF6FF")
    weave.inputs["Specular IOR Level"].default_value = 0.45
    through = nodes.new("ShaderNodeBsdfTranslucent")
    links.new(color.outputs[0], through.inputs[0])
    lit = nodes.new("ShaderNodeMixShader")
    lit.inputs[0].default_value = 0.5
    links.new(weave.outputs[0], lit.inputs[1])
    links.new(through.outputs[0], lit.inputs[2])

    facing = nodes.new("ShaderNodeLayerWeight")
    curve = nodes.new("ShaderNodeMath")
    curve.operation, curve.inputs[1].default_value = "POWER", power
    links.new(facing.outputs["Facing"], curve.inputs[0])
    density = nodes.new("ShaderNodeMath")
    density.operation, density.use_clamp = "MULTIPLY_ADD", True
    density.inputs[1].default_value, density.inputs[2].default_value = gain, base
    links.new(curve.outputs[0], density.inputs[0])
    opacity = density.outputs[0]
    # Fade the ends as given, and both long edges so that the cloth has no hem.
    for axis, stops in (("X", fade), ("Y", [(0, 0), (0.1, 1), (0.9, 1), (1, 0)])):
        ramp = ramp_node(nodes, [(p, (a, a, a, 1)) for p, a in stops])
        links.new(split.outputs[axis], ramp.inputs[0])
        product = nodes.new("ShaderNodeMath")
        product.operation = "MULTIPLY"
        links.new(opacity, product.inputs[0])
        links.new(ramp.outputs[0], product.inputs[1])
        opacity = product.outputs[0]

    clear = nodes.new("ShaderNodeBsdfTransparent")
    surface = nodes.new("ShaderNodeMixShader")
    links.new(opacity, surface.inputs[0])
    links.new(clear.outputs[0], surface.inputs[1])
    links.new(lit.outputs[0], surface.inputs[2])
    links.new(surface.outputs[0], nodes.new("ShaderNodeOutputMaterial").inputs[0])
    return material


# Phone. One unit is 50 millimeters.


def outline(width, height, radius, steps=26, power=2.35):
    """Return a rounded rectangle whose corners ease into the sides."""
    points = []
    corners = ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270))
    for side_x, side_y, start in corners:
        for step in range(steps + 1):
            angle = math.radians(start + 90 * step / steps)
            c, s = math.cos(angle), math.sin(angle)
            points.append(
                (
                    side_x * (width / 2 - radius) + radius * math.copysign(abs(c) ** (2 / power), c),
                    side_y * (height / 2 - radius) + radius * math.copysign(abs(s) ** (2 / power), s),
                )
            )
    return points


def solid(levels, width, height, radius, material, parent, at=(0, 0, 0)):
    """Join outlines at each (depth, inset) level into a closed body."""
    points, faces, count = [], [], 0
    for depth, inset in levels:
        ring = outline(width - 2 * inset, height - 2 * inset, max(radius - inset, 0.004))
        count = len(ring)
        points += [(x, depth, z) for x, z in ring]
    for level in range(len(levels) - 1):
        for i in range(count):
            j = (i + 1) % count
            a, b = level * count, (level + 1) * count
            faces.append((a + i, a + j, b + j, b + i))
    faces.append(tuple(range(count)))
    faces.append(tuple(reversed(range((len(levels) - 1) * count, len(levels) * count))))
    mesh = bpy.data.meshes.new("solid")
    mesh.from_pydata(points, [], faces)
    mesh.polygons.foreach_set("use_smooth", [len(p.vertices) == 4 for p in mesh.polygons])
    mesh.materials.append(material)
    body = bmesh.new()
    body.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(body, faces=body.faces)
    body.to_mesh(mesh)
    body.free()
    item = bpy.data.objects.new("solid", mesh)
    bpy.context.collection.objects.link(item)
    item.parent, item.location = parent, at


def finish(color, metallic, roughness, coat=0.0):
    material = bpy.data.materials.new("finish")
    material.use_nodes = True
    shader = material.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = linear(color)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Coat Weight"].default_value = coat
    shader.inputs["Coat Roughness"].default_value = 0.05
    return material


def phone(capture, dark, location=(0, 0, 0), turn=(0, 0, 0), scale=1.0):
    holder = bpy.data.objects.new("phone", None)
    bpy.context.collection.objects.link(holder)
    holder.location, holder.scale = location, (scale,) * 3
    holder.rotation_euler = [math.radians(a) for a in turn]
    width, height, depth, radius = 1.438, 3.0, 0.172, 0.262
    metal = finish("#8FA3C7" if dark else "#C9D5E8", 1, 0.24)
    glass = finish("#04060B", 0, 0.12, 0.3)

    edge = 0.030
    front = [
        (-depth / 2 + edge * (1 - math.cos(a)), edge * (1 - math.sin(a)))
        for a in [math.pi / 2 * k / 8 for k in range(9)]
    ]
    solid(front + [(-y, inset) for y, inset in reversed(front)], width, height, radius, metal, holder)
    solid(
        [(-depth / 2 - 0.004, 0.026), (-depth / 2 - 0.0005, 0.022), (-depth / 2 + 0.01, 0.022)],
        width, height, radius, glass, holder,
    )
    for x, z, length in ((width / 2, 0.42, 0.30), (-width / 2, 0.86, 0.11), (-width / 2, 0.58, 0.20), (-width / 2, 0.33, 0.20)):
        solid([(-0.022, 0.004), (-0.018, 0), (0.018, 0), (0.022, 0.004)], 0.030, length, 0.012, metal, holder, (x, 0, z))

    bezel = 0.050
    screen_width, screen_height = width - 2 * bezel, height - 2 * bezel
    ring = outline(screen_width, screen_height, radius - bezel)
    mesh = bpy.data.meshes.new("screen")
    mesh.from_pydata([(x, -depth / 2 - 0.0062, z) for x, z in ring], [], [tuple(reversed(range(len(ring))))])
    layer = mesh.uv_layers.new()
    for loop in mesh.loops:
        x, z = ring[loop.vertex_index]
        layer.data[loop.index].uv = (x / screen_width + 0.5, z / screen_height + 0.5)
    item = bpy.data.objects.new("screen", mesh)
    bpy.context.collection.objects.link(item)
    item.parent = holder

    material = bpy.data.materials.new("screen")
    material.use_nodes = True
    nodes, links = material.node_tree.nodes, material.node_tree.links
    nodes.clear()
    image = nodes.new("ShaderNodeTexImage")
    image.image, image.interpolation = bpy.data.images.load(capture), "Cubic"
    light = nodes.new("ShaderNodeEmission")
    links.new(image.outputs[0], light.inputs[0])
    shine = nodes.new("ShaderNodeBsdfGlossy")
    shine.inputs["Roughness"].default_value = 0.06
    mix = nodes.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = 0.012 if dark else 0.02
    links.new(light.outputs[0], mix.inputs[1])
    links.new(shine.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], nodes.new("ShaderNodeOutputMaterial").inputs[0])
    mesh.materials.append(material)

    # The captures leave a gap in the status bar for the camera housing.
    solid(
        [(-depth / 2 - 0.0072, 0), (-depth / 2 - 0.0066, 0)],
        0.352, 0.104, 0.0519, finish("#020308", 0, 0.5), holder, (0, 0, screen_height / 2 - 0.118),
    )


# The mark


def mark(location, size, turn):
    """Inflate the flat mark into round pearl tubes."""
    before = set(bpy.data.objects)
    bpy.ops.preferences.addon_enable(module="io_curve_svg")
    bpy.ops.import_curve.svg(filepath=os.path.abspath(MARK))
    curves = [item for item in bpy.data.objects if item not in before and item.type == "CURVE"]
    pearl = finish("#EEF5FF", 0, 0.2, 1.0)
    shader = pearl.node_tree.nodes["Principled BSDF"]
    shader.inputs["Sheen Weight"].default_value = 0.4
    shader.inputs["Sheen Tint"].default_value = linear("#8FD9FF")
    shader.inputs["Subsurface Weight"].default_value = 0.35
    shader.inputs["Subsurface Radius"].default_value = (0.05, 0.12, 0.3)
    shader.inputs["Subsurface Scale"].default_value = 0.1
    corners = [item.matrix_world @ Vector(c) for item in curves for c in item.bound_box]
    low = Vector([min(c[k] for c in corners) for k in range(3)])
    high = Vector([max(c[k] for c in corners) for k in range(3)])
    span = max(high.x - low.x, high.y - low.y)
    tube = span * 0.0245
    holder = bpy.data.objects.new("mark", None)
    bpy.context.collection.objects.link(holder)
    for item in curves:
        item.data.dimensions, item.data.fill_mode = "2D", "BOTH"
        item.data.bevel_depth, item.data.bevel_resolution, item.data.offset = tube, 10, -tube * 0.86
        item.data.resolution_u = 24
        item.data.materials.clear()
        item.data.materials.append(pearl)
        item.location -= (low + high) / 2
        item.parent = holder
    holder.location, holder.scale = location, (size / span,) * 3
    holder.rotation_euler = [math.radians(90 + turn[0]), math.radians(turn[1]), math.radians(turn[2])]


# Pictures


def hero_cloth(dark, hidden=False):
    """Rise from the lower left, pass behind the phone, and leave upper right."""
    cloth(
        lambda t: (3.9 * t + 0.3, 1.3 + 0.5 * sin(t * 2.6 + 2.6),
                   -0.70 + 1.35 * t + 0.30 * sin(t * 2.4 + 2.6) + 0.55 * np.maximum(t, 0) ** 2),
        2.7, 0.22, 9, 2.6, dark, [(0, 0), (0.2, 0.42), (0.48, 1), (1, 1)], hidden=hidden,
    )


def hero_front(dark):
    """A second strip crosses in front of the phone's lower edge."""
    cloth(
        lambda t: (1.7 + 3.0 * t, -0.75 + 0.2 * sin(t * 3), -1.76 + 0.40 * t + 0.16 * sin(t * 3 + 1)),
        0.85, 0.07, 8, 0.9, dark, [(0, 0), (0.3, 0.9), (1, 1)], base=0.06, gain=0.85, power=1.8,
    )


def job_hero_cloth(dark, screens):
    studio(dark)
    hero_cloth(dark)
    camera(85)


def job_hero_phone(dark, screens):
    # The cloth behind is hidden from the camera and still lights the phone.
    studio(dark)
    hero_cloth(dark, hidden=True)
    phone(screens("home"), dark, (1.42, 0, -0.04), (2, 1.5, -21))
    hero_front(dark)
    camera(85)


def job_hero_small(dark, screens):
    studio(dark, 0.6)
    cloth(
        lambda t: (2.7 * t, 1.2 + 0.4 * sin(t * 2.6), -0.25 + 0.95 * t + 0.35 * sin(t * 2.8 + 2.4)),
        2.4, 0.2, 9, 2.6, dark, [(0, 0.5), (0.4, 1), (1, 1)],
    )
    phone(screens("home"), dark, (0, 0, -0.02), (2, 1, -15))
    cloth(
        lambda t: (2.4 * t, -0.75, -1.60 + 0.30 * t + 0.10 * sin(t * 3 + 1)),
        0.7, 0.06, 8, 0.9, dark, [(0, 0.3), (0.3, 0.9), (1, 1)], base=0.06, gain=0.85, power=1.8,
    )
    camera(178)


def job_night(dark, screens):
    """The backdrop of the Motion Coach chapter."""
    studio(True)
    cloth(
        lambda t: (4.4 * t, 1.6 + 0.6 * sin(t * 2.2), 0.95 - 0.75 * t + 0.4 * sin(t * 2.6 + 0.4)),
        3.0, 0.26, 9, 0.7, True, [(0, 0), (0.3, 0.5), (0.7, 1), (1, 1)],
    )
    cloth(
        lambda t: (4.4 * t, 2.4, -1.35 + 0.35 * t + 0.35 * sin(t * 2.4 + 2)),
        2.0, 0.18, 8, 3.4, True, [(0, 0.8), (0.4, 0.5), (0.8, 0.1), (1, 0)],
    )
    camera(85)


def job_coach_phones(dark, screens):
    """Feedback during an exercise, with the results behind it."""
    studio(True, 0.8)
    phone(screens("report-light"), True, (0.74, 0.75, 0.14), (1, 1, -17))
    phone(screens("feedback"), True, (-0.62, 0, -0.08), (1, -1, 13))
    cloth(
        lambda t: (3.0 * t, -0.8, -1.60 + 0.30 * t + 0.14 * sin(t * 3 + 1)),
        0.8, 0.07, 8, 0.9, True, [(0, 0.2), (0.3, 0.9), (0.8, 0.9), (1, 0)], base=0.06, gain=0.85, power=1.8,
    )
    camera(134)


def job_closing(dark, screens):
    """The mark in pale cloth. The page puts cobalt behind it."""
    sky("#D8EEFF", "#1B4BC0", 0.75)
    lamp((-4, -7, 6), 4, 520, "#FFFFFF")
    lamp((5, -4, 2), 3, 220, "#8FEAFF", height=6)
    lamp((3, 6, 5), 5, 900, "#BDEBFF")
    lamp((-5, 5, -4), 5, 300, "#5B9BFF")
    cloth(
        lambda t: (4.6 * t, 1.3 + 0.5 * sin(t * 2.4), 0.15 + 0.5 * sin(t * 2.7 + 0.5) + 0.25 * t),
        2.6, 0.24, 9, 4.2, True, [(0, 0.7), (0.3, 1), (0.7, 1), (1, 0.7)], colors=CLOTH_PALE,
    )
    cloth(
        lambda t: (4.6 * t, 2.2, 0.1 - 0.45 * sin(t * 2.3 + 0.9) - 0.2 * t),
        1.8, 0.14, 10, 1.1, True, [(0, 0.8), (0.3, 0.7), (0.7, 0.8), (1, 1)], base=0.06, gain=0.85, power=1.7,
        colors=CLOTH_PALE,
    )
    mark((0, -0.4, 0.42), 0.92, (4, 0, -16))
    camera(85)


def single(capture, turn):
    def job(dark, screens):
        studio(dark, 0)
        cloth(
            lambda t: (2.6 * t, 1.2, 0.05 - 0.55 * turn / abs(turn) * t + 0.35 * sin(t * 2.6 + turn)),
            2.0, 0.18, 9, turn / 9, dark, [(0, 0), (0.3, 0.9), (0.7, 0.9), (1, 0)],
        )
        phone(screens(capture), dark, (0, 0, 0), (2, 1, turn))
        camera(172)

    return job


JOBS = {
    "hero-cloth": (job_hero_cloth, (2400, 1500), True),
    "hero-phone": (job_hero_phone, (2400, 1500), True),
    "hero-small": (job_hero_small, (1200, 1380), True),
    "night": (job_night, (2400, 1500), False),
    "coach-phones": (job_coach_phones, (1800, 1560), False),
    "closing": (job_closing, (2400, 1000), False),
    "symptoms": (single("log-symptom", -18), (1200, 1380), True),
    "medications": (single("health", 18), (1200, 1380), True),
    "practice": (single("practice", -18), (1200, 1380), True),
    "coach": (single("feedback", 18), (1200, 1380), True),
}


def screen(name, dark):
    """Return the path of a capture, in the version for the theme if it has one."""
    themed = os.path.join(SCREENS, f"{name}-{'dark' if dark else 'light'}.webp")
    return themed if os.path.exists(themed) else os.path.join(SCREENS, f"{name}.webp")


def main():
    out, name = sys.argv[1:3]
    preview = "preview" in sys.argv[3:]
    job, (width, height), themed = JOBS[name]
    for dark in (False, True) if themed else (True,):
        shrink = 2 if preview else 1
        reset(width // shrink, height // shrink, 48 if preview else 220)
        job(dark, lambda capture: screen(capture, dark))
        suffix = ("-dark" if dark else "-light") if themed else ""
        bpy.context.scene.render.filepath = os.path.join(os.path.abspath(out), f"{name}{suffix}.png")
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
