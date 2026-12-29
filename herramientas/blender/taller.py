# Taller: primitivas, materiales, luces y pases. X derecha, Z arriba, la cámara mira desde -Y.
import bpy, math, numpy as np
from mathutils import Vector, Matrix
TAU = math.tau
sin, cos, pi = math.sin, math.cos, math.pi

def az(i): s = math.sin(i * 127.1 + 311.7) * 43758.5453; return s - math.floor(s)

# ——— Mallas ———
def _catmull(p, sub):
    p = np.asarray(p, float); n = len(p)
    if n == 2: return np.array([p[0] + (p[1] - p[0]) * i / sub for i in range(sub + 1)])
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); o = []
    for i in range(1, n):
        a, b, c, d = q[i - 1], q[i], q[i + 1], q[i + 2]
        for k in range(sub): t = k / sub; o.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    o.append(p[-1]); return np.array(o)

def tubo(pts, seg=16, sub=6, ay=1.0):
    """Tubo suave: puntos (x, y, z, radio). ay aplana en profundidad."""
    e = _catmull([list(p) for p in pts], sub); e[:, 3] = np.maximum(e[:, 3], .008)
    c, r = e[:, :3], e[:, 3]; t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9
    C, R, T = [], [], []
    for a in (80, 60, 40, 20): a = math.radians(a); C.append(c[0] - t[0] * r[0] * sin(a)); R.append(r[0] * cos(a)); T.append(t[0])
    C += list(c); R += list(r); T += list(t)
    for a in (20, 40, 60, 80): a = math.radians(a); C.append(c[-1] + t[-1] * r[-1] * sin(a)); R.append(r[-1] * cos(a)); T.append(t[-1])
    u = np.cross(T[0], [0, 1, 0]); u = u if np.linalg.norm(u) > .1 else np.cross(T[0], [1, 0, 0]); u /= np.linalg.norm(u); v = []; f = []
    for i, (cc, rr, tt) in enumerate(zip(C, R, T)):
        u = u - tt * np.dot(u, tt); u /= np.linalg.norm(u) + 1e-9; w = np.cross(tt, u)
        for k in range(seg): a = TAU * k / seg; d = (u * cos(a) + w * sin(a)) * rr; d[1] *= ay; v.append(cc + d)
        if i: b = (i - 1) * seg; f += [(b + k, b + (k + 1) % seg, b + seg + (k + 1) % seg, b + seg + k) for k in range(seg)]
    n = len(C); f.append(tuple(range(seg))[::-1]); f.append(tuple((n - 1) * seg + k for k in range(seg)))
    return np.array(v), f

def bola(x, y, z, rx, ry=None, rz=None, rot=0, seg=24):
    ry = rx if ry is None else ry; rz = rx if rz is None else rz; an = seg // 2; v = []; f = []
    for i in range(an + 1):
        a = pi * i / an
        for k in range(seg): b = TAU * k / seg; X, Y, Z = rx * sin(a) * cos(b), ry * sin(a) * sin(b), rz * cos(a); v.append((x + X * cos(rot) - Z * sin(rot), y + Y, z + X * sin(rot) + Z * cos(rot)))
        if i: q = (i - 1) * seg; f += [(q + k, q + seg + k, q + seg + (k + 1) % seg, q + (k + 1) % seg) for k in range(seg)]
    return np.array(v), f

def lamina(pts, y=0, g=.03, n=5, giro=None, pivote=(0, 0, 0)):
    """Silueta (x, z) inflada: aletas, alas, crestas y hojas. giro=(eje, ángulo)"""
    p = np.asarray(pts, float); m = len(p); s = []
    for i in range(m):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % m], p[(i + 2) % m]
        for k in range(n): t = k / n; s.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    s = np.array(s); cen = s.mean(0); M = len(s); v = []; f = []; an = [(1, 0), (.93, .55), (.72, .85), (.4, 1), (.1, 1)]
    for lado in (-1, 1):
        for i, (k, h) in enumerate(an):
            for q in s: w = cen + (q - cen) * k; v.append((w[0], y + lado * g * h, w[1]))
            if i:
                b = (0 if lado < 0 else len(an) * M) + (i - 1) * M
                for j in range(M): q = (b + j, b + (j + 1) % M, b + M + (j + 1) % M, b + M + j); f.append(q if lado < 0 else q[::-1])
        b = (0 if lado < 0 else len(an) * M) + (len(an) - 1) * M; q = tuple(range(b, b + M)); f.append(q if lado < 0 else q[::-1])
    v = np.array(v)
    if giro: R = np.array(Matrix.Rotation(giro[1], 3, Vector(giro[0]))); v = (v - pivote) @ R.T + pivote
    return v, f

def mueve(m, d=(0, 0, 0), rot=None, esc=1, piv=(0, 0, 0)):
    v, f = m; v = (v - np.array(piv)) * esc
    if rot: v = v @ np.array(Matrix.Rotation(rot[1], 3, Vector(rot[0]))).T
    return v + np.array(piv) + np.array(d), f

class Ser:
    """Reúne las piezas de un cuerpo antes de fundirlas."""
    def __init__(s, g, t):
        s.g = g; s.t = t; s.piezas = []; s.on = sin(TAU * t); s.pitch = 17; s.giro = -24; s.piel = 'poros'
    def n(s, k, a, b): return a + (b - a) * s.g.get(k, .5)
    def funde(s, l, mat='c1', voxel=.022, suave=5): s.piezas.append((l, mat, voxel, suave))
    def pon(s, m, mat='c1'): s.piezas.append(([m], mat, 0, 0))
    def ojo(s, x, y, z, r, mira=(.45, -.75, .12), parpado=True):
        s.pon(bola(x, y, z, r), 'blanco'); d = np.array(mira); d = d / np.linalg.norm(d)
        s.pon(bola(x + d[0] * r * .42, y + d[1] * r * .42, z + d[2] * r * .42, r * .68), 'negro')
        b = d + np.array((-.32, 0, .42)); b /= np.linalg.norm(b); s.pon(bola(*(np.array((x, y, z)) + b * r * 1.04), r * .17, seg=10), 'brillo')
    def ojos(s, x, z, sep, r, mira=(.45, -.75, .12)):
        s.ojo(x, -sep, z, r, mira); s.ojo(x, sep, z, r, (mira[0], -mira[1], mira[2]))
    def adorno(s, x, z, k, y=0):
        a = s.g['adorno']
        if a == 'cuernos':
            for d in (-1, 1): s.pon(tubo([(x, d * .09 * k, z - .03, .062 * k), (x + .06 * k, d * .2 * k, z + .24 * k, .045 * k), (x - .06 * k, d * .24 * k, z + .52 * k, .012)]), 'c3')
        elif a == 'antenas':
            for d in (-1, 1): s.pon(tubo([(x, d * .06 * k, z, .02), (x + .16 * k, d * .16 * k, z + .34 * k, .016), (x + .4 * k, d * .24 * k, z + .44 * k, .013)], seg=8), 'c3'); s.pon(bola(x + .42 * k, d * .24 * k, z + .45 * k, .045), 'c3')
        elif a == 'cresta': s.pon(lamina([(x + .16 * k, z - .06), (x + .14 * k, z + .2 * k), (x, z + .38 * k), (x - .14 * k, z + .24 * k), (x - .28 * k, z + .34 * k), (x - .36 * k, z + .12 * k), (x - .34 * k, z - .08)], y, .035), 'c3')
        elif a == 'penacho':
            for i in range(5): s.pon(tubo([(x - .02 * i, (i - 2) * .025, z - .02, .022), (x - .12 * k - i * .05 * k, (i - 2) * .05, z + (.36 - i * .03) * k, .038), (x - (.22 + i * .11) * k, (i - 2) * .07, z + (.46 - i * .09) * k, .012)], seg=8), 'c3')
        elif a == 'colmillos':
            for d in (-1, 1): s.pon(tubo([(x + .26 * k, d * .1 * k, z - .42 * k, .035 * k), (x + .36 * k, d * .13 * k, z - .62 * k, .03 * k), (x + .5 * k, d * .13 * k, z - .7 * k, .01)], seg=10), 'hueso')
    def lomo(s, pts):
        a = s.g['adorno']
        if a == 'espinas':
            for x, z in pts: s.pon(tubo([(x, 0, z - .05, .05), (x - .03, 0, z + .1, .03), (x - .08, 0, z + .24, .008)], seg=10), 'c3')
        elif a == 'placas':
            for i, (x, z) in enumerate(pts):
                d = (i % 2 - .5) * .1; s.pon(lamina([(x - .1, z - .06), (x - .13, z + .1), (x - .02, z + .29), (x + .11, z + .1), (x + .09, z - .06)], d, .028), 'c3')
        elif a == 'vela':
            n = len(pts); sup = [(x - .04, z + .46 * sin(pi * (i + .7) / (n + .4))) for i, (x, z) in enumerate(pts)]; s.pon(lamina(list(pts) + sup[::-1], 0, .022), 'c3')
            for (x, z), (u, w) in zip(pts, sup): s.pon(tubo([(x, 0, z - .03, .026), (u, 0, w - .02, .014)], seg=8), 'c2')

# ——— Escena, materiales y pases ———
AOV_C = ['masc', 'patr']; AOV_V = ['band', 'alb']
def _nodo(nt, tipo, **k):
    n = nt.nodes.new(tipo)
    for a, b in k.items(): setattr(n, a, b)
    return n

def material(nombre, w2=0, w3=0, fijo=0, alb=1, rug=.42, cuerpo=False, piel='poros', celula=False, clear=.25):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    b.inputs['Base Color'].default_value = (.8, .8, .8, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Coat Weight'].default_value = clear; b.inputs['Coat Roughness'].default_value = .18
    tc = _nodo(nt, 'ShaderNodeTexCoord'); geo = _nodo(nt, 'ShaderNodeNewGeometry'); masc = _nodo(nt, 'ShaderNodeOutputAOV', name='masc'); patr = _nodo(nt, 'ShaderNodeOutputAOV', name='patr'); band = _nodo(nt, 'ShaderNodeOutputAOV', name='band'); al = _nodo(nt, 'ShaderNodeOutputAOV', name='alb'); al.inputs['Value'].default_value = alb
    cc = _nodo(nt, 'ShaderNodeCombineXYZ'); cc.inputs[0].default_value = w2; cc.inputs[1].default_value = w3; cc.inputs[2].default_value = fijo; L(cc.outputs[0], masc.inputs['Color'])
    def mate(op, x, y=None, clamp=False):
        n = _nodo(nt, 'ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, q in enumerate((x, y)):
            if q is None: continue
            if isinstance(q, (int, float)): n.inputs[i].default_value = q
            else: L(q, n.inputs[i])
        return n.outputs[0]
    # Relieve de la piel
    if piel == 'escamas': tx = _nodo(nt, 'ShaderNodeTexVoronoi'); tx.inputs['Scale'].default_value = 17; h = tx.outputs['Distance']; fu = .55
    elif piel == 'pelo': tx = _nodo(nt, 'ShaderNodeTexNoise'); mp = _nodo(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (9, 14, 34); L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], tx.inputs['Vector']); tx.inputs['Scale'].default_value = 1.6; tx.inputs['Detail'].default_value = 4; h = tx.outputs['Fac']; fu = .5
    elif piel == 'corteza': tx = _nodo(nt, 'ShaderNodeTexNoise'); mp = _nodo(nt, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (22, 22, 5); L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], tx.inputs['Vector']); tx.inputs['Scale'].default_value = 1; tx.inputs['Detail'].default_value = 5; h = tx.outputs['Fac']; fu = .9
    else: tx = _nodo(nt, 'ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = {'follaje': 13}.get(piel, 9); tx.inputs['Detail'].default_value = 4; h = tx.outputs['Fac']; fu = {'follaje': 1, 'liso': .04}.get(piel, .22)
    if piel not in ('pelo', 'corteza'): L(tc.outputs['Object'], tx.inputs['Vector'])
    bp = _nodo(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = fu; bp.inputs['Distance'].default_value = .035; L(h, bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal'])
    if cuerpo:
        sn = _nodo(nt, 'ShaderNodeSeparateXYZ'); L(geo.outputs['Normal'], sn.inputs[0]); so = _nodo(nt, 'ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], so.inputs[0]); x, y, z = so.outputs
        def paso(v, a, c): n = _nodo(nt, 'ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); L(v, n.inputs[0]); n.inputs[1].default_value = a; n.inputs[2].default_value = c; return n.outputs[0]
        barriga = mate('ADD', paso(mate('MULTIPLY', sn.outputs[2], -1), -.12, .72), mate('MULTIPLY', paso(mate('MULTIPLY', z, -1), .1, .95), .3), True); L(barriga, cc.inputs[0])
        ru = _nodo(nt, 'ShaderNodeTexNoise'); ru.inputs['Scale'].default_value = 2.4; L(tc.outputs['Object'], ru.inputs['Vector'])
        arriba = mate('SUBTRACT', 1, mate('MULTIPLY', barriga, .85))
        def raya(fr, a, c, d): return mate('MULTIPLY', paso(mate('SINE', mate('ADD', mate('MULTIPLY', x, fr), mate('MULTIPLY', ru.outputs['Fac'], d))), a, c), arriba)
        v1 = _nodo(nt, 'ShaderNodeTexVoronoi'); v1.inputs['Scale'].default_value = 3.6; L(tc.outputs['Object'], v1.inputs['Vector']); v2 = _nodo(nt, 'ShaderNodeTexVoronoi'); v2.inputs['Scale'].default_value = 7.5; v2.inputs['Randomness'].default_value = .35; L(tc.outputs['Object'], v2.inputs['Vector'])
        man = mate('MULTIPLY', paso(mate('ADD', v1.outputs['Distance'], mate('MULTIPLY', ru.outputs['Fac'], .25)), .56, .44), arriba); pun = mate('MULTIPLY', paso(v2.outputs['Distance'], .32, .22), arriba)
        cp = _nodo(nt, 'ShaderNodeCombineXYZ'); L(raya(26, .15, .5, 7), cp.inputs[0]); L(man, cp.inputs[1]); L(pun, cp.inputs[2]); L(cp.outputs[0], patr.inputs['Color']); L(raya(11.5, -.05, .15, 1.2), band.inputs['Value'])
        if celula: # Núcleo y orgánulos difusos, como vistos a través de la membrana
            nx, nz, nr = celula; d = mate('SQRT', mate('ADD', mate('POWER', mate('SUBTRACT', x, nx), 2), mate('POWER', mate('SUBTRACT', z, nz), 2))); nuc = paso(d, nr * 1.12, nr * .82) if nr else 0
            pl = _nodo(nt, 'ShaderNodeCombineXYZ'); L(x, pl.inputs[0]); L(z, pl.inputs[1]); vo = _nodo(nt, 'ShaderNodeTexVoronoi', voronoi_dimensions='2D'); vo.inputs['Scale'].default_value = 5.2; L(pl.outputs[0], vo.inputs['Vector']); borde = _nodo(nt, 'ShaderNodeLayerWeight'); borde.inputs[0].default_value = .35
            org = mate('MULTIPLY', mate('MULTIPLY', paso(vo.outputs['Distance'], .27, .15), .6), mate('SUBTRACT', 1, mate('MULTIPLY', borde.outputs['Facing'], 1.6), True)); L(mate('MAXIMUM', nuc, org), cc.inputs[1])
    return m

def escena(px=176, muestras=28):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = muestras; c.use_adaptive_sampling = False; c.use_denoising = False; c.max_bounces = 3; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.caustics_reflective = c.caustics_refractive = False
    s.render.threads_mode = 'FIXED'; s.render.threads = 1; s.render.resolution_x = s.render.resolution_y = px; s.render.film_transparent = True; s.view_settings.view_transform = 'Raw'; s.render.use_persistent_data = False
    w = bpy.data.worlds.new('m'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .3
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 2.5; co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); s.camera = co
    for n, pos, en, tam in (('k', (-2.6, -3.0, 4.4), 250, 1.5), ('f', (3.6, -3, .8), 24, 3), ('r', (2.4, 3.6, 3.2), 210, 1.3)):
        l = bpy.data.lights.new(n, 'AREA'); l.energy = en; l.size = tam; o = bpy.data.objects.new(n, l); o.location = pos; o.rotation_euler = (Vector((0, 0, 0)) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o)
    v = s.view_layers[0]
    for p in ('diffuse_direct', 'diffuse_indirect', 'glossy_direct', 'glossy_indirect'): setattr(v, 'use_pass_' + p, True)
    v.use_pass_normal = True
    for n in AOV_C: a = v.aovs.add(); a.name = n; a.type = 'COLOR'
    for n in AOV_V: a = v.aovs.add(); a.name = n; a.type = 'VALUE'
    s.use_nodes = True; nt = s.node_tree; nt.nodes.clear(); L = nt.links.new; R = nt.nodes.new('CompositorNodeRLayers'); O = R.outputs
    def mix(op, a, b): n = nt.nodes.new('CompositorNodeMixRGB'); n.blend_type = op; L(a, n.inputs[1]); (L(b, n.inputs[2]) if hasattr(b, 'node') else setattr(n.inputs[2], 'default_value', b)); return n.outputs[0]
    def gris(a): n = nt.nodes.new('CompositorNodeRGBToBW'); L(a, n.inputs[0]); return n.outputs[0]
    def den(a): return a
    def mt(op, a, b): n = nt.nodes.new('CompositorNodeMath'); n.operation = op; n.use_clamp = True; L(a, n.inputs[0]); (L(b, n.inputs[1]) if hasattr(b, 'node') else setattr(n.inputs[1], 'default_value', b)); return n.outputs[0]
    luz = gris(den(mix('ADD', O['DiffDir'], O['DiffInd']))); glo = gris(den(mix('ADD', O['GlossDir'], O['GlossInd'])))
    luz = mt('POWER', mt('MULTIPLY', mt('MULTIPLY', luz, O['alb']), .4), .4545); glo = mt('POWER', mt('MULTIPLY', glo, .62), .4545)
    def junta(a, b, c): n = nt.nodes.new('CompositorNodeCombineColor'); L(a, n.inputs[0]); L(b, n.inputs[1]); L(c, n.inputs[2]); return n.outputs[0]
    fo = nt.nodes.new('CompositorNodeOutputFile'); fo.name = 'salida'; fo.format.file_format = 'PNG'; fo.format.color_depth = '8'; fo.format.compression = 5; fo.format.color_mode = 'RGB'; fo.file_slots.clear()
    for n, q in (('a', junta(luz, glo, O['Alpha'])), ('b', O['masc']), ('c', O['patr']), ('d', junta(O['band'], O['band'], O['band']))): fo.file_slots.new(n); L(q, fo.inputs[n])
    return s

def materiales(ser):
    p = ser.piel; cel = getattr(ser, 'celula', False)
    return dict(c1=material('c1', cuerpo=True, piel=p, celula=cel, clear=.6 if cel else .12, rug=.3 if cel else .5), c2=material('c2', w2=1, piel=p), c3=material('c3', w3=1, piel='liso' if p != 'follaje' else 'follaje'), blanco=material('b', fijo=1, alb=1, piel='liso', rug=.15, clear=1), negro=material('n', fijo=1, alb=.035, piel='liso', rug=.08, clear=1), brillo=material('w', fijo=1, alb=1.6, piel='liso'), hueso=material('h', fijo=1, alb=.86, piel='liso'), madera=material('m', fijo=.5, piel='corteza', rug=.8, clear=0), roca=material('r', fijo=1, alb=.4, piel='corteza', rug=.9, clear=0))

def construye(ser):
    """Convierte las piezas en objetos de Blender."""
    s = bpy.context.scene; raiz = bpy.data.objects.new('raiz', None); s.collection.objects.link(raiz); M = materiales(ser); dg = None
    for l, mat, vox, sua in ser.piezas:
        V = []; F = []; b = 0
        for v, f in l: V.append(v); F += [tuple(i + b for i in q) for q in f]; b += len(v)
        me = bpy.data.meshes.new('p'); me.from_pydata(np.vstack(V).tolist(), [], F); me.validate(); o = bpy.data.objects.new('p', me); s.collection.objects.link(o); o.parent = raiz
        if vox: r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = vox; r.use_smooth_shade = True; q = o.modifiers.new('s', 'SMOOTH'); q.factor = .5; q.iterations = sua
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(M[mat])
    raiz.rotation_euler = (0, 0, math.radians(ser.giro)); a = math.radians(ser.pitch); s.camera.location = (0, -6 * cos(a), 6 * sin(a)); s.camera.rotation_euler = (pi / 2 - a, 0, 0)

def limpia():
    for o in list(bpy.data.objects):
        if o.name.startswith(('p', 'raiz')): bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
    for m in list(bpy.data.materials): bpy.data.materials.remove(m)
