"""Hero sequence: a flat printed dieline folds itself into the Shakti box and lands on the studio floor.
Usage: python hero.py --aspect land|port --frames 100 [--only 0,0.5,1] [--scale 1] [--samples 64] [--glb path]"""
import bpy, math, json, os, sys, argparse
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib

ap = argparse.ArgumentParser()
ap.add_argument('--aspect', default='land'); ap.add_argument('--frames', type=int, default=100)
ap.add_argument('--only', default=''); ap.add_argument('--scale', type=float, default=1.0)
ap.add_argument('--samples', type=int, default=64); ap.add_argument('--out', default='')
ap.add_argument('--glb', default=''); ap.add_argument('--start', type=int, default=0)
A = ap.parse_args()
if A.aspect == 'port': A.samples = min(A.samples, 30)  # phone frames are small; the denoiser covers the rest

dims = json.load(open(os.path.join(lib.HERE, 'dims.json')))
W, D, H, T = dims['W'], dims['D'], dims['H'], dims['T']
TW, TH = 2 * W + 2 * D, T + 2 * D + H
TH_BOARD = 0.007
RES = {'land': (1280, 800), 'port': (640, 1120)}[A.aspect]
s = lib.reset(A.samples, (int(RES[0] * A.scale), int(RES[1] * A.scale)), exposure=-0.55)

# ---- studio ----
lib.cyc('#EDF0FB', back=4.5, radius=3.2)
lib.area('key', (-5.5, -6.5, 7.5), (0.3, 0.4, 1.0), 6, 1000, '#FFF8F0')
lib.area('fill', (6.5, -4.5, 2.6), (0.2, 0.3, 1.0), 5, 220, '#E6EBFF')
lib.area('rim', (2.0, 4.0, 6.5), (0, 0.3, 1.2), 4, 420, '#FFFFFF')
lib.area('top', (0, -1, 9), (0, 0.3, 0), 8, 160, '#FFFFFF')
lib.area('wall', (0, 2.2, 3.2), (0, 8, 2.5), 7, 1700, '#F4F6FF', size_y=4)  # lifts the backdrop towards white
lib.area('floor', (0, -9, 1.2), (0, 6, 0), 10, 800, '#F4F6FF', size_y=2)

# ---- carton ----
mprint = lib.material('print', tex='dieline.png', rough=0.5, spec=0.3, coat=0.06, coat_rough=0.3, bump=0.03, bump_scale=900)
mboard = lib.material('board', '#EEEBE3', rough=0.85, bump=0.08, bump_scale=700)

def uv(x, z):
    xl, yl = x + W / 2 + D, T + D + H - z
    return (xl / TW, 1 - yl / TH)

def panel(name, x0, x1, z0, z1):
    V = [(x0, 0, z0), (x1, 0, z0), (x1, 0, z1), (x0, 0, z1)]
    o = lib.mesh_obj(name, V, [(0, 1, 2, 3)], uvs=[uv(x0, z0), uv(x1, z0), uv(x1, z1), uv(x0, z1)], mats=[mprint, mboard])
    so = o.modifiers.new('solid', 'SOLIDIFY'); so.thickness = TH_BOARD; so.offset = -1; so.use_even_offset = True
    so.material_offset = 1; so.material_offset_rim = 1
    lib.bevel(o, 0.0018, 2, 30)
    return o

root = lib.empty('root', (0, D / 2, 0))
F = panel('front', -W / 2, W / 2, 0, H)
L = panel('left', -W / 2 - D, -W / 2, 0, H)
R = panel('right', W / 2, W / 2 + D, 0, H)
B = panel('back', W / 2 + D, W / 2 + D + W, 0, H)
xb = W / 2 + D + W / 2
LD = D - TH_BOARD * 1.6  # lid a hair shorter so the tuck slides just inside the front panel
LID = panel('lid', W / 2 + D, W / 2 + D + W, H, H + LD)
TUCK = panel('tuck', W / 2 + D + 0.01, W / 2 + D + W - 0.01, H + LD, H + LD + T)
BOT = panel('bottom', -W / 2, W / 2, -D, 0)
hL, hR, hB = lib.empty('hL', (-W / 2, 0, 0)), lib.empty('hR', (W / 2, 0, 0)), lib.empty('hB', (W / 2 + D, 0, 0))
hLid, hTuck, hBot = lib.empty('hLid', (xb, 0, H)), lib.empty('hTuck', (xb, 0, H + LD)), lib.empty('hBot', (0, 0, 0))
for c, p in [(F, root), (hL, root), (hR, root), (hBot, root), (L, hL), (R, hR), (hB, R), (B, hB), (hLid, B), (LID, hLid),
             (hTuck, LID), (TUCK, hTuck), (BOT, hBot)]:
    lib.parent_keep(c, p)
CARTON = [root, F, L, R, B, LID, TUCK, BOT, hL, hR, hB, hLid, hTuck, hBot]

def wpos(obj, local):
    bpy.context.view_layer.update(); return obj.matrix_world @ Vector(local)

# pick the fold direction of each hinge so the print ends up outside
HINGES = [  # (hinge, axis, probe obj, probe local point, test)
    (hL, 2, L, (-W / 2 - D, 0, H / 2), lambda p: p.y > D / 2 + 0.1),
    (hR, 2, R, (W / 2 + D, 0, H / 2), lambda p: p.y > D / 2 + 0.1),
    (hB, 2, B, (W / 2 + D + W, 0, H / 2), lambda p: p.x < -0.2),
    (hBot, 0, BOT, (0, 0, -D), lambda p: p.y > D / 2 + 0.1),
    (hLid, 0, LID, (xb, 0, H + LD), lambda p: abs(p.z - H) < 0.05 and p.y < D / 2),
    (hTuck, 0, TUCK, (xb, 0, H + LD + T), lambda p: p.z < H - 0.05 and p.y > 0),
]
SIGN = {}
bpy.context.view_layer.update()
LOCAL = [ob.matrix_world.inverted() @ Vector(pt) for _, _, ob, pt, _ in HINGES]  # probes are in flat world space
for (h, ax, ob, pt, test), local in zip(HINGES, LOCAL):
    for sg in (1, -1):
        h.rotation_euler[ax] = sg * math.pi / 2
        if test(wpos(ob, local)): SIGN[h.name] = sg; break
    else:
        raise SystemExit('no fold direction for ' + h.name)
for h, ax, *_ in HINGES: h.rotation_euler[ax] = 0
print('fold signs', SIGN)

# ---- animation ----
def clamp(v): return max(0.0, min(1.0, v))
def seg(t, a, b): return clamp((t - a) / (b - a))
def ease(x): return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2
def lerp(a, b, k): return a + (b - a) * k
def vlerp(a, b, k): return Vector(a).lerp(Vector(b), k)

cam = lib.camera(50, fstop=6.3)
CAM = {  # flat -> final: (az, el, dist, shift_x, shift_y)
    'land': ((-3, 4, 8.8, -0.11, 0.0), (5, 15, 5.4, -0.15, 0.02)),
    'port': ((-3, 4, 10.8, 0.0, 0.11), (5, 14, 5.6, 0.0, 0.12)),
}[A.aspect]

def pose(t):
    fold = {'hL': ease(seg(t, .10, .36)), 'hR': ease(seg(t, .10, .36)), 'hB': ease(seg(t, .26, .48)),
            'hBot': ease(seg(t, .34, .50)), 'hLid': ease(seg(t, .46, .64)), 'hTuck': ease(seg(t, .58, .70))}
    for h, ax, *_ in HINGES: h.rotation_euler[ax] = SIGN[h.name] * math.pi / 2 * fold[h.name]
    land = ease(seg(t, .52, .86))
    root.location = (0, D / 2, lerp(D + 0.28, 0.0, land))
    root.rotation_euler[2] = math.radians(lerp(-10, 32, ease(seg(t, .06, .96))))
    k = ease(seg(t, .08, .90))
    bpy.context.view_layer.update()
    tgt = root.matrix_world @ vlerp((W / 2 + 0.06, -D / 2, 0.80), (0, 0, H * 0.5), k)
    a, b = CAM
    lib.orbit(cam, tgt, lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k))
    cam.data.shift_x, cam.data.shift_y = lerp(a[3], b[3], k), lerp(a[4], b[4], k)

out = A.out or os.path.join(lib.HERE, 'out', 'hero-' + A.aspect)
os.makedirs(out, exist_ok=True)
if A.glb:
    pose(1.0); root.location = (0, 0, 0); root.rotation_euler[2] = 0
    bpy.ops.object.select_all(action='DESELECT')
    for o in CARTON: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=A.glb, use_selection=True, export_apply=True, export_format='GLB',
                              export_image_format='WEBP', export_image_quality=88, export_cameras=False, export_lights=False)
    print('glb', A.glb); sys.exit(0)
ts = [float(x) for x in A.only.split(',')] if A.only else [i / (A.frames - 1) for i in range(A.frames)]
for i, t in enumerate(ts):
    if not A.only and i < A.start: continue
    pose(t)
    s.render.filepath = os.path.join(out, (f'test-{t:.2f}' if A.only else f'{i:03d}') + '.png')
    bpy.ops.render.render(write_still=True)
    print('frame', i, t, flush=True)
