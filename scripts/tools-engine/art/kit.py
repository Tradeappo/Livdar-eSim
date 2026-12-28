"""Shapes, materials, light and camera for the Toolkit illustrations.

Everything is built from simple solids in Blender (pip install bpy), CPU only.
A prop is a function decorated with @prop: it is called with a position on the
floor, a turn in degrees and a scale, and builds its parts around the origin,
facing the camera (which looks along +y, from above and well to the right: a three-quarter view).
"""
import functools, math
import bpy
from mathutils import Matrix, Vector

GREEN, DEEP, MINT = '#12A150', '#0E7A4F', '#8FD3AE'
CREAM, WHITE, PAPER = '#F3E3C8', '#F7F6F2', '#FBF4E4'
RED, ORANGE, GOLD, YELLOW = '#D9402F', '#EE8130', '#F2B01E', '#FFC93C'
BLUE, SKY, NAVY, PURPLE, PINK = '#3E7FD6', '#8EC5E8', '#27406B', '#8779D9', '#F29BA8'
GREY, MID, DARK = '#B9BCC0', '#8B9197', '#3A3F45'
WOOD, WALNUT, CARD = '#A9683B', '#7E4A28', '#D2A26B'

TURN = 30  # degrees the camera stands to the right of the scene

_materials, _parents = {}, []


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _materials.clear()
    _parents.clear()


def _linear(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c] + [1]


def _shade(h, f):
    return '#' + ''.join(f'{max(0, min(255, round(int(h[i:i + 2], 16) * f))):02X}' for i in (1, 3, 5))


def tex(colour, dark=None, rough=.4, scale=2.5, bump=.05, grain=None, metal=0, coat=0, stretch=(1, 1, 1), leather=False, glow=0):
    """A surface that is not one flat colour: soft patches of two tones, and a fine relief.

    scale: size of the patches (higher is smaller); grain: size of the relief;
    stretch: (6, 6, .6) makes the pattern run along z, as in wood.
    """
    key = ('tex', colour, dark, rough, scale, bump, grain, metal, coat, stretch, leather, glow)
    if key in _materials:
        return _materials[key]
    m = bpy.data.materials.new('tex')
    m.use_nodes = True
    nodes, link = m.node_tree.nodes, m.node_tree.links.new
    b = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
    where, mapping = nodes.new('ShaderNodeTexCoord'), nodes.new('ShaderNodeMapping')
    mapping.inputs['Scale'].default_value = stretch
    link(where.outputs['Object'], mapping.inputs[0])
    patches = nodes.new('ShaderNodeTexNoise')
    patches.inputs['Scale'].default_value, patches.inputs['Detail'].default_value = scale, 6
    link(mapping.outputs[0], patches.inputs['Vector'])
    ramp = nodes.new('ShaderNodeValToRGB')
    lo, hi = ramp.color_ramp.elements
    lo.position, hi.position = .3, .72
    lo.color, hi.color = _linear(dark or _shade(colour, .84)), _linear(colour)
    link(patches.outputs[0], ramp.inputs[0])
    link(ramp.outputs[0], b.inputs['Base Color'])
    relief = nodes.new('ShaderNodeTexVoronoi' if leather else 'ShaderNodeTexNoise')
    relief.inputs['Scale'].default_value = grain or scale * 6
    link((where.outputs['Object'] if leather else mapping.outputs[0]), relief.inputs['Vector'])
    height = nodes.new('ShaderNodeBump')
    height.inputs['Strength'].default_value, height.inputs['Distance'].default_value = bump, .02
    link(relief.outputs[0], height.inputs['Height'])
    link(height.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = rough, metal
    b.inputs['Coat Weight'].default_value, b.inputs['Coat Roughness'].default_value = coat, .08
    if glow:
        b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = _linear(colour), glow
    _materials[key] = m
    return m


def film(colour, opacity, rough=.03):
    """A clear film for glass. Real refraction turns black or grainy on a transparent background."""
    key = ('film', colour, opacity, rough)
    if key not in _materials:
        m = bpy.data.materials.new('film')
        m.use_nodes = True
        b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
        b.inputs['Base Color'].default_value = _linear(colour)
        b.inputs['Roughness'].default_value, b.inputs['Alpha'].default_value = rough, opacity
        _materials[key] = m
    return _materials[key]


def has_glass():
    return any(m.name.startswith('film') and m.users for m in bpy.data.materials)


def wood(c='#A5683B', d='#74421F'): return tex(c, d, .5, 3, .4, stretch=(6, 6, .7))
def planks(c='#A5683B', d='#74421F'): return tex(c, d, .5, 3, .4, stretch=(.7, 6, 6))
def painted(c):
    """Painted wood: the grain shows through the colour. For learning blocks, charts and flat shapes."""
    return tex(c, _shade(c, .73), .5, 3.2, .7, 9, coat=.12, stretch=(.8, 7, 7))
def leather(c='#8A4B28', d=None): return tex(c, d or _shade(c, .6), .42, 3, .5, 70, coat=.15, leather=True)
def cardboard(): return tex('#D9A86C', '#BF8A4E', .8, 4, .3, 50)
def paper(c='#FFFCF4'): return tex(c, _shade(c, .95), .75, 2, .06, 90)
def rubber(c='#2B2F33'): return tex(c, None, .55, 6, .2, 80)
def plastic(c, rough=.32): return tex(c, _shade(c, .88), rough, 1.6, .03, 120, coat=.45)
def stone(c='#CFC5B5'): return tex(c, _shade(c, .78), .8, 6, .5, 40)


_by_colour = {WOOD: wood, WALNUT: lambda: wood('#7E4A28', '#54301A'), CARD: cardboard, DARK: rubber,
              WHITE: lambda: plastic('#F9F9F6', .4), PAPER: paper, CREAM: lambda: paper('#F8EBD0')}


def mat(colour, rough=.42, metal=0, glow=0):
    if metal or glow or colour not in _by_colour:
        return tex(colour, _shade(colour, .88), rough, 1.8, .03 if rough < .6 else .25, 120 if rough < .6 else 40, metal, .35 if rough < .5 and not metal else 0, glow=glow)
    return _by_colour[colour]()


def M(c):
    return mat(c) if isinstance(c, str) else c


def block(x, y, z, sx, sy, sz, c, bevel=.04):
    """A wooden block with a painted plate on each face, so that its edges stay bare wood."""
    m = painted(c)
    e, t = min(sx, sy, sz) * .07 + .012, .012
    box(x, y, z, sx - t, sy - t, sz - t, wood('#E2BB84', '#B98549'), min(bevel, min(sx, sy, sz) * .12))
    box(x, y, z, sx + t, sy - 2 * e, sz - 2 * e, m, t * .5)
    box(x, y, z, sx - 2 * e, sy + t, sz - 2 * e, m, t * .5)
    box(x, y, z, sx - 2 * e, sy - 2 * e, sz + t, m, t * .5)


def coin_gold(): return tex('#F2B632', '#D98F14', .24, 3, .08, metal=.75)
def coin_core(): return tex('#E3A021', '#C98412', .3, 3, .08, metal=.75)
def steel(): return tex('#CDD3D8', '#A7AEB4', .24, 3, .03, metal=.8)
def glass(tint='#DDF3EA'): return film(tint, .24)
def pane(c='#6FA9CF'): return tex(c, _shade(c, .8), .06, 1, 0, coat=.6)


def _place(o, x, y, z, rot):
    o.location = (x, y, z)
    o.rotation_euler = [math.radians(a) for a in rot]
    o.parent = _parents[-1] if _parents else None
    return o


def _mesh(vertices, faces, m, bevel, x, y, z, rot, smooth=True, subdivide=0):
    me = bpy.data.meshes.new('m')
    me.from_pydata(vertices, [], faces)
    me.update()
    o = bpy.data.objects.new('m', me)
    bpy.context.scene.collection.objects.link(o)
    return _finish(_place(o, x, y, z, rot), M(m), bevel, smooth, subdivide)


def _finish(o, m, bevel=.03, smooth=True, subdivide=0):
    o.data.materials.append(m)
    if subdivide:
        s = o.modifiers.new('s', 'SUBSURF')
        s.levels = s.render_levels = subdivide
    if bevel:
        b = o.modifiers.new('b', 'BEVEL')
        b.width, b.segments, b.limit_method, b.angle_limit = bevel, 5, 'ANGLE', math.radians(40)
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
        if bevel:
            o.modifiers.new('w', 'WEIGHTED_NORMAL')
    return o


class group:
    """Parts built inside `with group(...)` move, turn and scale together."""

    def __init__(self, x=0, y=0, z=0, rot=(0, 0, 0), s=1):
        self.o = bpy.data.objects.new('g', None)
        bpy.context.scene.collection.objects.link(self.o)
        _place(self.o, x, y, z, rot)
        self.o.scale = (s, s, s) if isinstance(s, (int, float)) else s

    def __enter__(self):
        _parents.append(self.o)
        return self.o

    def __exit__(self, *_):
        _parents.pop()


def prop(f):
    @functools.wraps(f)
    def build(x=0, y=0, rz=0, s=1, z=0, tilt=0, lean=0, **options):
        with group(x, y, z, (tilt, lean, rz), s):
            f(**options)
    return build


def box(x, y, z, sx, sy, sz, m, bevel=.04, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.data.transform(Matrix.Diagonal((sx, sy, sz, 1)))
    return _finish(_place(o, x, y, z, rot), M(m), bevel)


def cyl(x, y, z, r, h, m, bevel=.02, rot=(0, 0, 0), v=64, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=v)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, vertices=v)
    return _finish(_place(bpy.context.object, x, y, z, rot), M(m), bevel)


def disc(x, y, z, r, h, m, bevel=.02):
    """A cylinder whose round face looks at the camera."""
    return cyl(x, y, z, r, h, m, bevel, (90, 0, 0), 96)


def torus(x, y, z, big, small, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=big, minor_radius=small, major_segments=72, minor_segments=20)
    return _finish(_place(bpy.context.object, x, y, z, rot), M(m), 0)


def ball(x, y, z, r, m, squash=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=48, ring_count=24)
    o = bpy.context.object
    o.data.transform(Matrix.Diagonal((*squash, 1)))
    return _finish(_place(o, x, y, z, rot), M(m), 0)


def tube(points, r, m, closed=False):
    cu = bpy.data.curves.new('t', 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = '3D', r, 8, True
    sp = cu.splines.new('POLY')
    sp.points.add(len(points) - 1)
    for q, v in zip(sp.points, points):
        q.co = (*v, 1)
    sp.use_cyclic_u = closed
    o = bpy.data.objects.new('t', cu)
    bpy.context.scene.collection.objects.link(o)
    cu.materials.append(M(m))
    return _place(o, 0, 0, 0, (0, 0, 0))


def arrow(points, r, m=GREEN, head=2.6):
    """A tube along the points with a cone at its end."""
    tube(points, r, m)
    d = (Vector(points[-1]) - Vector(points[-2])).normalized()
    c = cyl(0, 0, 0, r * head, r * head * 1.7, m, r * .3, r2=r * .2)
    c.location = Vector(points[-1]) + d * r * head * .7
    c.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()


def arc(cx, cz, rx, rz, a0, a1, y=0, n=36):
    """Points on an ellipse facing the camera; 0 degrees is right, 90 is up."""
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y,
             cz + rz * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def shape(outlines, depth, m, bevel=.03, x=0, y=0, z=0, rot=(0, 0, 0), flat=False):
    """Outlines in the plane facing the camera (or on the floor with flat=True), given thickness; an outline inside another is a hole."""
    if isinstance(outlines[0][0], (int, float)):
        outlines = [outlines]
    cu = bpy.data.curves.new('s', 'CURVE')
    cu.dimensions, cu.fill_mode = '2D', 'BOTH'
    cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.offset = max(depth / 2 - bevel, .001), bevel, 4, -bevel
    for pts in outlines:
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for q, (a, b) in zip(sp.points, pts):
            q.co = (a, b, 0, 1)
        sp.use_cyclic_u = True
    cu.materials.append(M(m))
    o = bpy.data.objects.new('s', cu)
    bpy.context.scene.collection.objects.link(o)
    if flat:
        return _place(o, x, y, z, rot)
    with group(x, y, z, rot):
        return _place(o, 0, 0, 0, (90, 0, 0))


def circle(r, cx=0, cz=0, n=64, a0=0, a1=360):
    k = n if a1 - a0 >= 360 else n + 1
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(k)]


def rounded(w, h, r, cx=0, cz=0):
    out = []
    for sx, sz, a in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        out += circle(r, cx + sx * (w / 2 - r), cz + sz * (h / 2 - r), 8, a, a + 90)
    return out


def smooth(points, n=8, closed=True):
    """A Catmull-Rom curve through the points."""
    k, out = len(points), []
    for i in range(k if closed else k - 1):
        p = [points[(i + j) % k] if closed else points[min(max(i + j, 0), k - 1)] for j in (-1, 0, 1, 2)]
        for t in (q / n for q in range(n)):
            out.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(*p)))
    return out if closed else out + [tuple(points[-1])]


def lathe(profile, m, x=0, y=0, z=0, rot=(0, 0, 0), n=72, closed=False):
    """A (radius, height) profile turned around the vertical axis."""
    k = len(profile)
    vs = [(max(r, .001) * math.cos(2 * math.pi * i / n), max(r, .001) * math.sin(2 * math.pi * i / n), h) for i in range(n) for r, h in profile]
    fs = [(i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(n) for j in range(k if closed else k - 1)]
    return _mesh(vs, fs, m, 0, x, y, z, rot)


def loft(sections, m, power=2.6, n=32, x=0, y=0, z=0, rot=(0, 0, 0)):
    """A soft body along x; each section is (x, half width, bottom, top)."""
    vs = []
    for sx, w, lo, hi in sections:
        for i in range(n):
            a = 2 * math.pi * i / n
            c, s = math.cos(a), math.sin(a)
            vs.append((sx, w * math.copysign(abs(c) ** (2 / power), c), (lo + hi) / 2 + (hi - lo) / 2 * math.copysign(abs(s) ** (2 / power), s)))
    k = len(sections)
    fs = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)]
    fs += [tuple(reversed(range(n))), tuple(range((k - 1) * n, k * n))]
    return _mesh(vs, fs, m, 0, x, y, z, rot, subdivide=2)


def stage():
    """Floor that only catches shadow, the three lights of the approved art and a soft white room."""
    sc = bpy.context.scene
    bpy.ops.mesh.primitive_plane_add(size=60)
    bpy.context.object.is_shadow_catcher = True
    bpy.context.object['floor'] = True
    for loc, size, energy in (((-5, -5, 8), 5, 750), ((6, -6, 4), 6, 220), ((1, 6, 6), 4, 250)):
        l = bpy.data.lights.new('l', 'AREA')
        l.size, l.energy = size, energy
        o = bpy.data.objects.new('l', l)
        sc.collection.objects.link(o)
        o.location = loc
        o.rotation_euler = (Vector((.4, 0, .8)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value, bg.inputs[1].default_value = (1, 1, 1, 1), .55


def frame(fill=.94, turn=TURN):
    """Points the camera at the objects, from `turn` degrees to their right, and moves it until they fill the 4:3 frame."""
    sc = bpy.context.scene
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    pts = []
    for o in sc.objects:
        if o.type in ('MESH', 'CURVE') and not o.get('floor'):
            e = o.evaluated_get(deps)
            me = e.to_mesh()
            step = max(1, len(me.vertices) // 400)
            pts += [e.matrix_world @ v.co for v in list(me.vertices)[::step]]
            e.to_mesh_clear()
    cam = bpy.data.cameras.new('c')
    cam.lens = 85
    co = bpy.data.objects.new('c', cam)
    sc.collection.objects.link(co)
    sc.camera = co
    a = math.radians(turn)
    d = Vector((math.sin(a), -math.cos(a), .4)).normalized()
    for o in sc.objects:
        if o.type == 'LIGHT':
            o.matrix_world = Matrix.Rotation(a, 4, 'Z') @ o.matrix_world
    q = (-d).to_track_quat('-Z', 'Y')
    co.rotation_euler = q.to_euler()
    right, up = q @ Vector((1, 0, 0)), q @ Vector((0, 1, 0))
    target, dist = sum(pts, Vector()) / len(pts), 14
    half = 18 / 85  # half the sensor width over the lens
    for _ in range(12):
        pos = target + d * dist
        u, v = [], []
        for p in pts:
            r = p - pos
            depth = r.dot(-d)
            u.append(r.dot(right) / depth / half)
            v.append(r.dot(up) / depth / half / .75)
        size = max((max(u) - min(u)) / 2, (max(v) - min(v)) / 2)
        target = target + right * ((max(u) + min(u)) / 2 * half * dist) + up * ((max(v) + min(v)) / 2 * half * .75 * dist)
        dist *= size / fill
    co.location = target + d * dist


def render(out, width=800, samples=64):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    c = sc.cycles
    c.device, c.samples, c.use_denoising, c.transparent_max_bounces = 'CPU', samples, True, 24
    sc.render.film_transparent = True
    sc.view_settings.view_transform, sc.view_settings.exposure = 'Standard', -.12
    r = sc.render
    r.resolution_x, r.resolution_y, r.filepath = width, width * 3 // 4, out
    r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'
    bpy.ops.render.render(write_still=True)
