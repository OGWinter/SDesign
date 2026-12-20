"""Product photography for the four sample projects (Cycles stills).
Usage: python products.py [--only aranya:0,kalam:1] [--scale 0.5] [--samples 96]"""
import bpy, math, os, sys, random, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import material as M, BLUE, NAVY

ap = argparse.ArgumentParser()
ap.add_argument('--only', default=''); ap.add_argument('--scale', type=float, default=1.0)
ap.add_argument('--samples', type=int, default=96); ap.add_argument('--out', default=os.path.join(lib.HERE, 'out', 'work'))
A = ap.parse_args()
RES = (1600, 1100)


def lights(k=1.0):
    lib.area('key', (-5.5, -6.5, 7.5), (0.2, 0.3, 0.6), 6, 1000 * k, '#FFF8F0')
    lib.area('fill', (6.5, -4.5, 2.6), (0.2, 0.3, 0.5), 5, 220 * k, '#E6EBFF')
    lib.area('rim', (2.0, 4.0, 6.5), (0, 0.3, 0.8), 4, 420 * k, '#FFFFFF')
    lib.area('top', (0, -1, 9), (0, 0.3, 0), 8, 160 * k, '#FFFFFF')
    lib.area('wall', (0, 2.2, 3.2), (0, 8, 2.5), 7, 1700 * k, '#F4F6FF', size_y=4)
    lib.area('floor', (0, -9, 1.2), (0, 6, 0), 10, 800 * k, '#F4F6FF', size_y=2)


def setup(bg, k=1.0):
    s = lib.reset(A.samples, (int(RES[0] * A.scale), int(RES[1] * A.scale)), exposure=-0.55)
    lib.cyc(bg, back=3.0, radius=2.6); lights(k); return s


def bag(name, w, d, h, tex, rot=0.0, loc=(0, 0, 0)):
    """Block-bottom coffee bag: rounded-rectangle rings that flatten into a heat seal at the top."""
    NZ, NP, n = 64, 160, 5.0
    sm = lambda x: x * x * (3 - 2 * x)
    def prof(t):
        dd = d if t < 0.62 else (0.018 + (d - 0.018) * (1 - sm(min(1, (t - 0.62) / 0.28))))
        ww = w * (1 + 0.035 * math.sin(math.pi * min(t / 0.9, 1)))
        return ww / 2, dd / 2
    verts, faces, uvs = [], [], []
    ring = []
    for k in range(NZ + 1):
        t = k / NZ; a, b = prof(t); pts = []
        for i in range(NP + 1):
            th = -3 * math.pi / 4 + i / NP * 2 * math.pi
            c, s_ = math.cos(th), math.sin(th)
            pts.append((a * math.copysign(abs(c) ** (2 / n), c), b * math.copysign(abs(s_) ** (2 / n), s_), t * h))
        L = [0.0]
        for i in range(1, NP + 1):
            L.append(L[-1] + math.dist(pts[i][:2], pts[i - 1][:2]))
        ring.append([(p, L[i] / L[-1]) for i, p in enumerate(pts)])
    idx = {}
    for k in range(NZ + 1):
        for i in range(NP + 1):
            idx[k, i] = len(verts); verts.append(ring[k][i][0])
    for k in range(NZ):
        for i in range(NP):
            faces.append((idx[k, i], idx[k, i + 1], idx[k + 1, i + 1], idx[k + 1, i]))
            uvs += [(ring[k][i][1], k / NZ), (ring[k][i + 1][1], k / NZ), (ring[k + 1][i + 1][1], (k + 1) / NZ), (ring[k + 1][i][1], (k + 1) / NZ)]
    # caps
    cb = len(verts); verts.append((0, 0, 0)); ct = len(verts); verts.append((0, 0, h))
    for i in range(NP):
        faces.append((cb, idx[0, i + 1], idx[0, i])); uvs += [(0.5, 0.0), (0.5, 0.0), (0.5, 0.0)]
        faces.append((ct, idx[NZ, i], idx[NZ, i + 1])); uvs += [(0.5, 1.0), (0.5, 1.0), (0.5, 1.0)]
    o = lib.mesh_obj(name, verts, faces, uvs=uvs, mats=[M(name, tex=tex, rough=0.55, spec=0.35, bump=0.05, bump_scale=500)], smooth=True)
    me = o.data
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o.location = loc; o.rotation_euler[2] = math.radians(rot)
    return o


def group(objs, loc=(0, 0, 0), rot=0.0):
    e = lib.empty('g')
    for o in objs: lib.parent_keep(o, e)
    e.location = loc; e.rotation_euler[2] = math.radians(rot)
    return e


def shoot(cam, tgt, az, el, dist, lens=50, fstop=None):
    cam.data.lens = lens
    if fstop: cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = fstop
    else: cam.data.dof.use_dof = False
    lib.orbit(cam, tgt, az, el, dist)


# ---------------- scenes ----------------

def aranya():
    setup('#EEF1FA')
    side, top = M('a-side', tex='aranya-side.png', rough=0.5, spec=0.3), M('a-top', tex='aranya-top.png', rough=0.5, spec=0.3)
    deep = M('a-deep', '#1d189a', rough=0.5, spec=0.3)
    sz = (0.42, 0.26, 0.66)
    for i, (t, x, y, r) in enumerate([('turmeric', -0.52, 0.12, 18), ('chilli', 0.0, -0.05, -6), ('pepper', 0.5, 0.2, -24)]):
        lib.box('box-' + t, sz, {'front': M('a-' + t, tex=f'aranya-{t}.png', rough=0.5, spec=0.3, bump=0.03), 'left': side, 'right': side,
                                 'top': top, 'default': deep}, loc=(x, y, 0), rot=r, bev=0.008)
    tin = M('tin-body', '#ffffff', rough=0.35, spec=0.5)
    metal = M('tin-metal', '#C9CCD8', rough=0.28, metal=1.0)
    lbl = M('tin-label', tex='aranya-tin.png', rough=0.45, spec=0.35)
    r, h = 0.19, 0.44
    parts = [lib.lathe('tin', [(0, 0.004), (r - 0.01, 0.004), (r, 0.014), (r, h - 0.07), (0, h - 0.07)], tin),
             lib.band('tin-label', r + 0.0015, 0.05, 0.05 + 2 * math.pi * r / 3.94, lbl, u0=-math.pi / 2),
             lib.lathe('tin-lid', [(0, h - 0.075), (r + 0.008, h - 0.075), (r + 0.01, h - 0.07), (r + 0.01, h - 0.008), (r, h), (0, h)], metal)]
    group(parts, (0.55, -0.48, 0), -18)
    rnd = random.Random(3)
    turm, chil = M('turm', '#D99A00', rough=0.85), M('chil', '#A8231B', rough=0.55, spec=0.4)
    for i in range(60):
        m = turm if i % 3 else chil
        x, y = rnd.gauss(-0.35, 0.18), rnd.gauss(-0.55, 0.08)
        o = lib.pebble(f'p{i}', (x, y, 0.008), (0.012 + rnd.random() * 0.01, 0.01 + rnd.random() * 0.006, 0.008), m); o.rotation_euler[2] = rnd.uniform(0, 3.14)
    cam = lib.camera()
    return cam, [((0.05, -0.1, 0.33), -12, 12, 4.2, 50, 5.6), ((0.3, -0.3, 0.3), 12, 10, 2.9, 85, 3.2)]


def kalam():
    setup('#E9ECF7')
    pages = M('pages', '#F4F4F0', rough=0.8)
    lib.box('sheet', (0.84, 1.19, 0.003), {'top': M('sheet', tex='kalam-sheet.png', rough=0.7, spec=0.3, bump=0.06), 'default': pages}, loc=(-0.55, 0.15, 0), rot=8, bev=0)
    lib.box('notebook', (0.74, 1.02, 0.045), {'top': M('nb', tex='kalam-notebook.png', rough=0.55, spec=0.3, bump=0.04), 'default': pages}, loc=(0.45, 0.05, 0), rot=-10, bev=0.012)
    cf, cb = M('cf', tex='kalam-card-front.png', rough=0.5, spec=0.3, bump=0.03), M('cb', tex='kalam-card-back.png', rough=0.6, spec=0.3, bump=0.04)
    white = M('cw', '#FDFDFD', rough=0.7)
    lib.box('card1', (0.36, 0.205, 0.004), {'top': cb, 'default': white}, loc=(-0.12, -0.62, 0.0), rot=-14, bev=0.001)
    lib.box('card2', (0.36, 0.205, 0.004), {'top': cf, 'default': M('cblue', BLUE, rough=0.5)}, loc=(0.05, -0.75, 0.004), rot=6, bev=0.001)
    lib.box('card3', (0.36, 0.205, 0.004), {'top': cf, 'default': M('cblue2', BLUE, rough=0.5)}, loc=(0.06, -0.745, 0.008), rot=9, bev=0.001)
    paint, wood, lead = M('paint', BLUE, rough=0.3, spec=0.5, coat=0.4), M('wood', '#E3C08E', rough=0.7), M('lead', '#2A2A30', rough=0.4, metal=0.4)
    p = [lib.lathe('pencil', [(0, 0), (0.019, 0), (0.019, 0.82), (0, 0.82)], paint, seg=6, smooth=False),
         lib.lathe('tip', [(0.0165, 0.82), (0.0045, 0.9), (0, 0.9)], wood, seg=48),
         lib.lathe('lead', [(0.0046, 0.899), (0.0008, 0.918), (0, 0.918)], lead, seg=24)]
    g = group(p, (0.05, -0.32, 0.019), 0); g.rotation_euler = (math.radians(90), 0, math.radians(62))
    cam = lib.camera()
    return cam, [((0.0, -0.05, 0.0), 0, 72, 3.6, 50, None), ((0.0, -0.68, 0.0), -18, 26, 1.5, 85, 2.8)]


def veda():
    setup('#F1F2F8')
    bag('bag', 0.56, 0.32, 0.92, 'veda-bag.png', rot=14, loc=(-0.3, 0.12, 0))
    cer = M('ceramic', '#FBFAF7', rough=0.18, spec=0.6, coat=0.6)
    r, h = 0.17, 0.3
    cup = [lib.lathe('cup', [(0, 0.004), (r - 0.012, 0.004), (r, 0.018), (r, h), (r - 0.012, h), (r - 0.012, 0.03), (0, 0.03)], cer),
           lib.band('cup-print', r + 0.001, 0.03, 0.03 + 2 * math.pi * r / 5.12, M('cupprint', tex='veda-cup.png', rough=0.2, spec=0.6, coat=0.6), u0=-math.pi / 3),
           lib.disc('coffee', r - 0.012, h - 0.03, M('coffee', '#2B160B', rough=0.08, spec=0.7))]
    group(cup, (0.22, -0.32, 0), 8)
    rnd = random.Random(7); bean = M('bean', '#4A2A16', rough=0.35, spec=0.5, coat=0.3)
    for i in range(34):
        o = lib.pebble(f'b{i}', (rnd.uniform(-0.6, 0.9), rnd.uniform(-0.75, -0.5) + rnd.uniform(-0.1, 0.1), 0.014), (0.032, 0.022, 0.015), bean)
        o.rotation_euler[2] = rnd.uniform(0, 3.14)
    cam = lib.camera()
    return cam, [((-0.05, -0.1, 0.38), -10, 12, 3.0, 50, 5.6), ((0.18, -0.35, 0.16), 14, 14, 1.7, 85, 2.8)]


def nila():
    setup('#E8ECFA')
    frost = M('frost', '#E4E9F8', rough=0.32, spec=0.5, transmission=0.0, coat=0.3)
    blue = M('nila-blue', BLUE, rough=0.22, spec=0.6, coat=0.5)
    r = 0.15
    bot = [lib.lathe('bottle', [(0, 0.004), (r - 0.015, 0.004), (r, 0.025), (r, 0.5), (r - 0.02, 0.56), (0.045, 0.6), (0.045, 0.64), (0, 0.64)], frost),
           lib.band('bottle-label', r + 0.0015, 0.06, 0.06 + 2 * math.pi * r / 2.93, M('nlabel', tex='nila-bottle.png', rough=0.4, spec=0.4), u0=-math.pi / 2),
           lib.lathe('collar', [(0, 0.62), (0.06, 0.62), (0.06, 0.7), (0, 0.7)], blue, seg=64),
           lib.lathe('stem', [(0, 0.7), (0.012, 0.7), (0.012, 0.76), (0, 0.76)], blue, seg=32),
           lib.lathe('head', [(0, 0.755), (0.034, 0.755), (0.036, 0.775), (0.034, 0.8), (0, 0.8)], blue, seg=48)]
    nozzle = lib.box('nozzle', (0.02, 0.09, 0.018), {'default': blue}, loc=(0, -0.06, 0.765), bev=0.006)
    group(bot + [nozzle], (-0.3, 0.08, 0), -12)
    jr = 0.2
    jar = [lib.lathe('jar', [(0, 0.004), (jr - 0.015, 0.004), (jr, 0.02), (jr, 0.26), (0, 0.26)], frost),
           lib.band('jar-label', jr + 0.0015, 0.008, 0.008 + 2 * math.pi * jr / 4.88, M('jlabel', tex='nila-jar.png', rough=0.4, spec=0.4), u0=-math.pi / 3),
           lib.lathe('lid', [(0, 0.255), (jr + 0.006, 0.255), (jr + 0.008, 0.26), (jr + 0.008, 0.34), (jr - 0.004, 0.348), (0, 0.348)], blue),
           lib.disc('lid-top', jr - 0.03, 0.3485, M('lidtop', tex='nila-lid.png', rough=0.3, spec=0.5, coat=0.4))]
    group(jar, (0.3, -0.32, 0), -6)
    lib.box('nila-box', (0.3, 0.2, 0.6), {'front': M('nbox', tex='nila-box.png', rough=0.5, spec=0.3, bump=0.03), 'default': M('nbs', BLUE, rough=0.5, spec=0.3)},
            loc=(0.42, 0.45, 0), rot=-28, bev=0.008)
    lib.pebble('pb', (-0.7, -0.45, 0.05), (0.12, 0.1, 0.05), M('pebble', '#FFFFFF', rough=0.4))
    cam = lib.camera()
    return cam, [((0.05, 0.0, 0.32), -8, 13, 3.3, 50, 5.6), ((0.3, -0.32, 0.22), 6, 36, 1.8, 85, 2.8)]


SCENES = {'aranya': aranya, 'kalam': kalam, 'veda': veda, 'nila': nila}
jobs = [j.split(':') for j in A.only.split(',')] if A.only else [(k, str(i)) for k in SCENES for i in (0, 1)]
os.makedirs(A.out, exist_ok=True)
built = None
for sid, shot in jobs:
    if built != sid:
        cam, shots = SCENES[sid](); built = sid
    tgt, az, el, dist, lens, fstop = shots[int(shot)]
    shoot(cam, tgt, az, el, dist, lens, fstop)
    bpy.context.scene.render.filepath = os.path.join(A.out, f'{sid}-{shot}.png')
    bpy.ops.render.render(write_still=True); print('shot', sid, shot, flush=True)
