"""Small helper library for building Shakti Studio scenes in Blender (run with Blender's Python / the bpy module)."""
import bpy, bmesh, math, os
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, 'tex')
BLUE, NAVY = '#251FB3', '#0B1040'


def lin(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (*[f(v) for v in c], a)


def reset(samples=64, res=(1600, 1000), exposure=0.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module='cycles')
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.02
    s.cycles.use_denoising = True
    s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.max_bounces = 8; s.cycles.diffuse_bounces = 3; s.cycles.glossy_bounces = 3; s.cycles.transmission_bounces = 8
    s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False
    s.cycles.blur_glossy = 1.0
    s.render.resolution_x, s.render.resolution_y = res
    s.render.resolution_percentage = 100
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGB'
    try: s.view_settings.view_transform = 'Khronos PBR Neutral'  # keeps brand colours true
    except TypeError: s.view_settings.view_transform = 'AgX'
    s.view_settings.exposure = exposure
    w = bpy.data.worlds.new('world'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = lin('#F2F4FF')
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.25
    return s


def link(o):
    bpy.context.scene.collection.objects.link(o); return o


def look_at(o, target):
    d = Vector(target) - o.location
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def material(name, color='#ffffff', rough=0.5, metal=0.0, tex=None, coat=0.0, coat_rough=0.08, bump=0.0, bump_scale=600,
             transmission=0.0, ior=1.45, spec=0.5, sheen=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    if coat:
        b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = coat_rough
    if transmission:
        b.inputs['Transmission Weight'].default_value = transmission; b.inputs['IOR'].default_value = ior
    if sheen:
        b.inputs['Sheen Weight'].default_value = sheen
    if tex:
        im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(TEX, tex), check_existing=True)
        im.interpolation = 'Cubic'; im.extension = 'EXTEND'
        nt.links.new(im.outputs['Color'], b.inputs['Base Color'])
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bump_scale; n.inputs['Detail'].default_value = 6
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = 0.002
        nt.links.new(n.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def mesh_obj(name, verts, faces, uvs=None, mats=(), face_mats=None, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if uvs is not None:
        uv = me.uv_layers.new(name='UVMap')
        i = 0
        for p in me.polygons:
            for li in p.loop_indices:
                uv.data[li].uv = uvs[i]; i += 1
    for m in mats: me.materials.append(m)
    if face_mats:
        for p, mi in zip(me.polygons, face_mats): p.material_index = mi
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return link(bpy.data.objects.new(name, me))


def bevel(o, width=0.01, segments=3, angle=40):
    m = o.modifiers.new('bevel', 'BEVEL'); m.width = width; m.segments = segments
    m.limit_method = 'ANGLE'; m.angle_limit = math.radians(angle); m.harden_normals = False
    return m


def cyc(color='#EEF1FA', width=60, back=4.0, radius=3.0, height=20, front=30):
    """Seamless studio backdrop: a floor that curves up into a back wall."""
    prof = [(-front, 0.0), (back, 0.0)]
    for i in range(1, 25):
        a = i / 24 * math.pi / 2
        prof.append((back + radius * math.sin(a), radius - radius * math.cos(a)))
    prof.append((back + radius, height))
    verts, faces = [], []
    for x in (-width / 2, width / 2):
        for y, z in prof: verts.append((x, y, z))
    n = len(prof)
    for i in range(n - 1): faces.append((i, i + 1, n + i + 1, n + i))
    o = mesh_obj('cyc', verts, faces, mats=[material('cyc', color, rough=0.9, spec=0.2)], smooth=True)
    return o


def area(name, loc, target, size, power, color='#ffffff', size_y=None):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = power; l.color = lin(color)[:3]
    if size_y: l.shape = 'RECTANGLE'; l.size = size; l.size_y = size_y
    else: l.size = size
    o = link(bpy.data.objects.new(name, l)); o.location = loc; look_at(o, target); return o


def camera(lens=50, fstop=None):
    c = bpy.data.cameras.new('cam'); c.lens = lens; c.sensor_width = 36; c.clip_start = 0.05; c.clip_end = 200
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop
    o = link(bpy.data.objects.new('cam', c)); bpy.context.scene.camera = o; return o


def orbit(cam, target, az, el, dist):
    """Place the camera on a sphere around target. az=0 looks from -Y toward +Y; degrees."""
    a, e = math.radians(az), math.radians(el)
    t = Vector(target)
    cam.location = t + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist
    look_at(cam, t)
    if cam.data.dof.use_dof: cam.data.dof.focus_distance = dist


def empty(name, loc=(0, 0, 0)):
    o = link(bpy.data.objects.new(name, None)); o.location = loc; o.empty_display_size = 0.1; return o


def parent_keep(child, parent):
    bpy.context.view_layer.update()
    child.parent = parent; child.matrix_parent_inverse = parent.matrix_world.inverted()


# ---------------- product builders ----------------

def box(name, size, mats, loc=(0, 0, 0), rot=0.0, bev=0.012):
    """Box sitting on z=0. mats: dict front/back/left/right/top/bottom -> material; each face UV is its full 0..1 square."""
    w, d, h = size; x0, x1, y0, y1, z0, z1 = -w / 2, w / 2, -d / 2, d / 2, 0, h
    V = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    F = {'front': (0, 1, 5, 4), 'right': (1, 2, 6, 5), 'back': (2, 3, 7, 6), 'left': (3, 0, 4, 7), 'top': (4, 5, 6, 7), 'bottom': (3, 2, 1, 0)}
    order = ['front', 'right', 'back', 'left', 'top', 'bottom']
    uv4 = [(0, 0), (1, 0), (1, 1), (0, 1)]
    keys = []
    for k in order:
        m = mats.get(k) or mats.get('default')
        if m not in keys: keys.append(m)
    o = mesh_obj(name, V, [F[k] for k in order], uvs=uv4 * 6, mats=keys,
                 face_mats=[keys.index(mats.get(k) or mats.get('default')) for k in order])
    if bev: bevel(o, bev, 4)
    o.location = loc; o.rotation_euler[2] = math.radians(rot)
    return o


def lathe(name, prof, mat, seg=96, loc=(0, 0, 0), smooth=True, cap_top=True):
    """Revolve a profile [(r, z), ...] (bottom to top) around Z. Profile should start at r=0 for a closed bottom."""
    verts, faces = [], []
    n = len(prof)
    for s in range(seg):
        a = s / seg * 2 * math.pi
        for r, z in prof: verts.append((r * math.cos(a), r * math.sin(a), z))
    for s in range(seg):
        a0, a1 = s * n, ((s + 1) % seg) * n
        for i in range(n - 1): faces.append((a0 + i, a1 + i, a1 + i + 1, a0 + i + 1))
    o = mesh_obj(name, verts, faces, mats=[mat], smooth=smooth)
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o.location = loc
    return o


def band(name, r, z0, z1, mat, seg=128, loc=(0, 0, 0), u0=0.0):
    """Open cylinder (a wrap-around label) with UVs u = angle, v = height."""
    verts, faces, uvs = [], [], []
    for s in range(seg + 1):
        a = s / seg * 2 * math.pi + u0
        verts += [(r * math.sin(a), -r * math.cos(a), z0), (r * math.sin(a), -r * math.cos(a), z1)]
    for s in range(seg):
        i = s * 2; faces.append((i, i + 2, i + 3, i + 1))
        uvs += [(s / seg, 0), ((s + 1) / seg, 0), ((s + 1) / seg, 1), (s / seg, 1)]
    o = mesh_obj(name, verts, faces, uvs=uvs, mats=[mat], smooth=True); o.location = loc
    return o


def disc(name, r, z, mat, seg=96, loc=(0, 0, 0)):
    """Flat disc facing up with planar UVs (for lid prints)."""
    verts = [(0, 0, z)] + [(r * math.cos(s / seg * 2 * math.pi), r * math.sin(s / seg * 2 * math.pi), z) for s in range(seg)]
    faces, uvs = [], []
    for s in range(seg):
        a, b = 1 + s, 1 + (s + 1) % seg
        faces.append((0, a, b))
        for vi in (0, a, b): x, y, _ = verts[vi]; uvs.append((0.5 + x / (2 * r), 0.5 + y / (2 * r)))
    o = mesh_obj(name, verts, faces, uvs=uvs, mats=[mat]); o.location = loc
    return o


def pebble(name, loc, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale; o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth = True
    return o
