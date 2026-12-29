# Accidentes del terreno, a color: blender -b --python paisaje.py -- carpeta
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller import *; from mathutils import noise
out = sys.argv[sys.argv.index('--') + 1]; os.makedirs(out, exist_ok=True)
def monte(sem, R=.95, H=1.25, pico=1.5, crater=0, n=110, pts=((0, 0, 1),)):
    v = []; f = []
    for j in range(n + 1):
        for i in range(n + 1):
            x, y = (i / n * 2 - 1) * R, (j / n * 2 - 1) * R; h = 0
            for a, b, k in pts: d = math.hypot(x - a, y - b) / (R * (.55 + .4 * k)); d *= 1 + .28 * noise.noise(Vector((x * 1.6, y * 1.6, sem))); q = max(0, 1 - d); w = q ** pico * k; h = max(h, w)
            h *= min(1, max(0, (1 - math.hypot(x, y) / R) * 3.2))
            if crater and h > crater: h = crater - (h - crater) * 1.3
            r = abs(noise.fractal(Vector((x * 2.4, y * 2.4, sem + 5)), 1, 2, 5)); h2 = h * H - r * .34 * min(1, h * 3) * (1 - .4 * h); v.append((x, y, h2 - .75)); 
    for j in range(n):
        for i in range(n): b = j * (n + 1) + i; q = (b, b + 1, b + n + 2, b + n + 1); (max(v[k][2] for k in q) > -.735) and f.append(q)
    return np.array(v), f
def mat(nombre, rampa, campo='z', rug=.85, bump=.5, esc=7, emi=None, pend=0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new; b.inputs['Roughness'].default_value = rug
    tc = _nodo(nt, 'ShaderNodeTexCoord'); ru = _nodo(nt, 'ShaderNodeTexNoise'); ru.inputs['Scale'].default_value = esc; ru.inputs['Detail'].default_value = 6; L(tc.outputs['Object'], ru.inputs['Vector']); se = _nodo(nt, 'ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], se.inputs[0]); no = _nodo(nt, 'ShaderNodeSeparateXYZ'); g = _nodo(nt, 'ShaderNodeNewGeometry'); L(g.outputs['Normal'], no.inputs[0])
    def mt(op, x, y): n = _nodo(nt, 'ShaderNodeMath', operation=op); [L(q, n.inputs[i]) if hasattr(q, 'node') else setattr(n.inputs[i], 'default_value', q) for i, q in enumerate((x, y))]; return n.outputs[0]
    k = mt('ADD', mt('MULTIPLY', mt('ADD', se.outputs[2], .75), .8), mt('MULTIPLY', mt('SUBTRACT', ru.outputs['Fac'], .5), .55)); k = mt('ADD', k, mt('MULTIPLY', mt('SUBTRACT', no.outputs[2], .6), pend)); cr = _nodo(nt, 'ShaderNodeValToRGB'); e = cr.color_ramp; e.elements[0].position = rampa[0][0]; e.elements[0].color = (*rampa[0][1], 1); e.elements[1].position = rampa[-1][0]; e.elements[1].color = (*rampa[-1][1], 1)
    for p, c in rampa[1:-1]: q = e.elements.new(p); q.color = (*c, 1)
    L(k, cr.inputs[0]); L(cr.outputs[0], b.inputs['Base Color']); bp = _nodo(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .06; L(ru.outputs['Fac'], bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal'])
    if emi: b.inputs['Emission Color'].default_value = (*emi, 1); b.inputs['Emission Strength'].default_value = 2.4
    return m
from taller import _nodo
G1, G2, NV = (.10, .085, .08), (.25, .20, .175), (.86, .92, .97)
PIEDRA = lambda: mat('pi', [(0, (.12, .10, .085)), (.22, G2), (.40, (.30, .25, .22)), (.48, NV), (1, NV)], pend=.35)
VOLC = lambda: mat('vo', [(0, (.055, .035, .035)), (.5, (.11, .07, .065)), (.85, (.20, .09, .06)), (1, (.3, .1, .05))])
LAVA = lambda: mat('la', [(0, (1, .25, .03)), (1, (1, .5, .1))], emi=(1, .22, .02))
def bl(sem, x, y, z, r, a=1): v, f = bola(0, 0, 0, r, r * .9, r * a, seg=28); v = np.array([p * (1 + .42 * noise.noise(Vector(p * (1.3 / r) + np.array((sem, 0, 0)))) + .16 * noise.noise(Vector(p * (3.1 / r) + np.array((0, sem, 0))))) for p in v]); return v + np.array((x, y, z)), f
def pr_monte1(): return [(monte(3, pts=((0, 0, 1), (-.42, .1, .62), (.46, -.08, .5)), H=1.5), PIEDRA())]
def pr_monte2(): return [(monte(11, pts=((-.2, 0, .85), (.32, .12, .95), (.05, -.3, .5)), H=1.35), PIEDRA())]
def pr_volcan():
    l = [(monte(21, R=.95, H=1.25, pico=1.15, crater=.72), VOLC()), (bola(0, 0, .02, .2, .2, .05), LAVA())]; L = LAVA()
    for a, k in ((-1.9, .55), (-1.2, .42), (-2.6, .36)): l.append((tubo([(cos(a) * r, sin(a) * r, .13 - (r - .2) * 1.12, .035 * (1.3 - r)) for r in (.2, .3, .4, .5, .6) if r < k + .15]), L))
    return l
def pr_fumarola():
    M = mat('fu', [(0, (.05, .035, .04)), (.6, (.16, .10, .09)), (1, (.42, .28, .14))], esc=11, bump=.9); l = []
    for x, y, h, r in ((-.05, .05, 1.15, .2), (.34, -.05, .72, .15), (-.38, -.1, .56, .14)): l.append((tubo([(x, y, -.78, r * 1.7), (x + .02, y, -.78 + h * .4, r * 1.05), (x - .02, y, -.78 + h * .8, r * .8), (x, y, -.78 + h, r * .72)], seg=26), M)); l.append((bola(x, y, -.77 + h + r * .55, r * .42, None, r * .25), LAVA()))
    return l + [(bl(i, cos(i * 1.3) * .55, sin(i * 1.3) * .3, -.75, .15), M) for i in range(6)]
def pr_iceberg(): M = mat('ic', [(0, (.18, .50, .66)), (.3, (.50, .78, .88)), (.5, NV), (1, (.95, .98, 1))], rug=.3, bump=.25, esc=3); return [(monte(33, R=.8, H=1.3, pico=.62, pts=((-.15, 0, .9), (.35, .1, .55)), n=60), M)]
def pr_rocas(): M = mat('ro', [(0, (.20, .12, .07)), (.4, (.42, .26, .15)), (1, (.62, .43, .27))], bump=.8, esc=5); return [(bl(1, -.15, .1, -.42, .42, 1.1), M), (bl(4, .42, -.05, -.6, .26, .9), M), (bl(9, -.55, -.12, -.66, .17), M), (bl(13, .1, -.35, -.72, .12), M)]
def pr_piedras(): M = mat('pd', [(0, (.12, .12, .11)), (.45, (.26, .26, .25)), (.62, (.34, .36, .33)), (.7, NV), (1, NV)], bump=.7, esc=6); return [(bl(2, .1, .05, -.52, .34, .85), M), (bl(6, -.42, -.05, -.62, .22), M), (bl(8, .5, -.15, -.68, .15), M)]
def pr_juncos():
    M = mat('ju', [(0, (.05, .12, .04)), (1, (.32, .42, .12))], bump=.1); K = mat('ka', [(0, (.16, .07, .03)), (1, (.24, .11, .05))]); l = []
    for i in range(24): x, y = (az(i) - .5) * .9, (az(i + 9) - .5) * .5; h = .7 + az(i + 3) * .7; v = (az(i + 5) - .5) * .5; l.append((tubo([(x, y, -.85, .028), (x + v * .3, y, -.85 + h * .6, .022), (x + v, y, -.85 + h, .005)], seg=6), M)); (i % 4 == 0) and l.append((tubo([(x + .02, y, -.4 + h * .5, .05), (x + .03, y, -.2 + h * .5, .05)]), K))
    return l
s = escena(384, 48); nt = s.node_tree; nt.nodes.clear(); s.use_nodes = False; s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.world.node_tree.nodes['Background'].inputs[0].default_value = (.62, .76, 1, 1); s.world.node_tree.nodes['Background'].inputs[1].default_value = .55; s.render.threads = 4
for l in bpy.data.lights: l.energy *= .72
c = s.camera; a = math.radians(34); c.location = (0, -6 * cos(a), 6 * sin(a)); c.rotation_euler = (pi / 2 - a, 0, 0)
for n, f in [(k[3:], v) for k, v in list(globals().items()) if k.startswith('pr_')]:
    for (v, F), M in f(): me = bpy.data.meshes.new('p'); me.from_pydata(np.asarray(v).tolist(), [], F); o = bpy.data.objects.new('p', me); s.collection.objects.link(o); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(M)
    s.render.filepath = f'{out}/{n}.png'; bpy.ops.render.render(write_still=True); limpia()
# Deja lista la versión del juego: 256 px y la base del monte desvanecida para que se funda con el suelo
import subprocess; subprocess.run(['python3', '-c', '''
import sys, glob, os, numpy as np; from PIL import Image
for p in glob.glob(sys.argv[1] + '/*.png'):
    n = os.path.basename(p)[:-4]; a = np.asarray(Image.open(p).resize((256, 256), Image.LANCZOS)).astype(float).copy()
    if n.startswith(('monte', 'volcan', 'iceberg')):
        for x in range(256):
            y = np.where(a[:, x, 3] > 20)[0]
            if len(y): d = y[-1] - np.arange(256); k = 46 if n != 'iceberg' else 14; a[:, x, 3] *= np.clip(d / k, 0, 1) ** .8 * min(1, len(y) / 30)
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(sys.argv[2] + '/' + n + '.webp', quality=86, method=6)
''', out, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/modelos/paisaje')], check=True)
print('LISTO')
