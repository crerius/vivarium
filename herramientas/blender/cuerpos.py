# Los 46 cuerpos. Cada función recibe un Ser y coloca sus piezas; s.t (0..1) anima en bucle.
from taller import *
C = {}
def forma(f): C[f.__name__] = f; return f
def pared(s, a, b, n, l, w=.013, mat='c2', y=0):
    for i in range(n): q = TAU * i / n; o = sin(TAU * s.t + i * 1.7) * .22; s.pon(tubo([(cos(q) * a * .95, y, sin(q) * b * .95, w), (cos(q + o * .4) * (a + l * .55), y, sin(q + o * .4) * (b + l * .55), w), (cos(q + o) * (a + l), y, sin(q + o) * (b + l), w * .6)], seg=6, sub=3), mat)
def pata(s, x, y, z, l, w, f, dob=.1, dedos=0, mat=None, pie=1.25):
    px = x + sin(f) * l * .4; pz = z - l + max(0, cos(f)) * l * .16; m = [tubo([(x, y, z, w * 1.25), ((x + px) / 2 + dob, y, z - l * .5, w * .95), (px, y, pz + w * .7, w * .85)]), bola(px + w * .45, y, pz + w * .55, w * pie, w * 1.05, w * .75)]
    for d in range(dedos): s.pon(bola(px + w * 1.55, y + (d - (dedos - 1) / 2) * w * .75, pz + w * .32, w * .3, seg=10), 'hueso')
    return m
def boca(s, p, w=.014): s.pon(tubo([(*q, w) for q in p], seg=8), 'negro')

# ——— Unicelulares ———
@forma
def coco(s):
    s.pitch = 0; s.giro = 0; s.piel = 'liso'; s.celula = (0, 0, 0); n = 1 + round(s.n('largo', 0, 5)); r = .62 if n == 1 else .4 if n < 4 else .34
    P = [[(0, 0)], [(-.34, -.05), (.34, .05)], [(-.35, -.22), (.35, -.22), (0, .36)], [(-.33, .33), (.33, .33), (-.33, -.33), (.33, -.33)], [(-.55, -.1), (0, -.4), (.55, -.1), (.32, .45), (-.32, .45)], [(0, 0), (.58, 0), (.2, -.55), (-.48, -.35), (-.48, .35), (.2, .55)]][n - 1]
    if s.g['adorno'] == 'espinas': pared(s, .72, .72, 20, .24, .018, 'c3', .1)
    s.funde([bola(x, sin(i * 2) * .1, z, r * (1 + .04 * sin(TAU * s.t + i)), r, r * (1 - .04 * sin(TAU * s.t + i))) for i, (x, z) in enumerate(P)], voxel=.028, suave=7)
@forma
def bacilo(s):
    s.pitch = 0; s.giro = 0; s.piel = 'liso'; s.celula = (0, 0, 0); L = s.n('largo', .35, .7); G = s.n('grosor', .2, .38); nf = round(s.n('cola', 0, 4))
    for i in range(nf): z = (i - (nf - 1) / 2) * .13; s.pon(tubo([(-L - k * .13, .05 * i, z + sin(TAU * s.t + k * 1.6 + i) * .05 * k, .026 - k * .004) for k in range(5)], seg=8), 'c3')
    if s.g['adorno'] == 'espinas': pared(s, L + G * .8, G, 30, .15)
    s.funde([tubo([(k * (L + G * .3), 0, sin(TAU * s.t + k * 2) * .04, G * (1.02 - .06 * k * k)) for k in (-1, -.6, -.2, .2, .6, 1)], seg=24)], voxel=.028, suave=5)
@forma
def espiral(s):
    s.pitch = 0; s.giro = 0; s.piel = 'liso'; v = s.n('largo', 2, 4); A = s.n('grosor', .15, .3)
    s.funde([tubo([(k / 44 * 1.75 - .875, sin(k / 44 * v * TAU + TAU * s.t) * A * .9, cos(k / 44 * v * TAU + TAU * s.t) * A, .105 * min(1, .45 + min(k, 44 - k) * .16)) for k in range(45)], sub=2)], voxel=.022, suave=3)
@forma
def filamento(s):
    s.pitch = 0; s.giro = 0; s.piel = 'liso'; n = round(s.n('largo', 5, 9)); r = .9 / n * (.95 + s.n('grosor', 0, .4)); l = []
    for i in range(n):
        x = (i + .5) / n * 1.8 - .9; z = sin(TAU * s.t + i * .7) * .13; e = i % 4 == 2
        if e: s.pon(bola(x, 0, z, r * 1.12, r * 1.3, r * 1.35), 'c3')
        else: l.append(bola(x, 0, z, r * 1.08, r * 1.15, r * 1.15))
    s.funde(l, voxel=.02, suave=3)
@forma
def tapete(s):
    s.pitch = 24; s.giro = -12; n = 3 + round(s.n('largo', 0, 3)); H = s.n('grosor', .45, .95)
    for i in range(n):
        x = (i + .5) / n * 1.6 - .8; h = H * (.6 + .5 * az(i + 3)); w = .75 / n + .12; y = (az(i + 9) - .5) * .5
        for k in range(5): s.pon(bola(x, y, -.72 + h * k * .2, w * (1 - k * .13), w * (1 - k * .13), h * .26), 'c2' if k % 2 else 'c1')
    for i in range(9): s.pon(bola(az(i) * 1.7 - .85, -.45 - az(i + 5) * .25, -.72, .08 + az(i + 7) * .09, None, .07), 'c1')
@forma
def ameba(s):
    s.pitch = 0; s.giro = 0; s.piel = 'liso'; A = s.n('patas', .2, .5); X = s.n('largo', .95, 1.25); Z = s.n('grosor', .78, 1); s.celula = (.03, .02, .2); l = [bola(0, 0, 0, .52 * X, .3, .5 * Z)]
    for i in range(7): a = TAU * i / 7 + .3; r = .5 + A * (.55 + .45 * sin(TAU * s.t + i * 2.1)); l.append(tubo([(0, 0, 0, .28), (cos(a) * r * .65 * X, 0, sin(a) * r * .65 * Z, .19), (cos(a + .16) * r * X, 0, sin(a + .16) * r * Z, .1)]))
    s.funde(l, voxel=.03, suave=14)
@forma
def flagelado(s):
    s.pitch = 0; s.giro = 0; s.piel = 'liso'; L = s.n('largo', .38, .58); G = s.n('grosor', .22, .38); n = 1 + round(s.n('cola', 0, 3)); s.celula = (-.06, 0, G * .42)
    for i in range(n): o = (i - (n - 1) / 2) * .14; s.pon(tubo([(-L * .8 - k * .115, i * .04, o + sin(TAU * s.t + k * 1.3 + i * 2) * .045 * k, .036 - k * .005) for k in range(6)], seg=8), 'c3')
    s.adorno(L * .6, G * .6, .8); s.funde([tubo([(-L, 0, 0, G * .35), (-L * .45, 0, 0, G * .88), (.1, 0, 0, G), (L * .7, 0, 0, G * .8), (L, 0, 0, G * .45)], seg=24, ay=.85)], voxel=.028); s.pon(bola(L * .66, -G * .72, G * .28, .07, .05, .07), 'c2')
@forma
def ciliado(s):
    s.pitch = 0; s.giro = 0; s.piel = 'liso'; L = s.n('largo', .5, .76); G = s.n('grosor', .3, .48); s.celula = (-L * .3, .04, G * .4); pared(s, L, G, 40, .15, .013, 'c2')
    s.funde([bola(0, 0, 0, L, G * .85, G), bola(-L * .4, 0, -.02, L * .5, G * .8, G * .98), bola(L * .55, 0, .03, L * .45, G * .7, G * .75)], voxel=.028, suave=10); s.pon(bola(L * .42, -G * .72, -G * .3, L * .3, .07, G * .17, -.2), 'negro')
@forma
def diatomea(s):
    s.pitch = 0; s.giro = 0; s.piel = 'liso'; n = round(s.n('largo', 3, 9)); G = s.n('grosor', .66, .84); gi = sin(TAU * s.t) * .1
    if s.g['adorno'] == 'espinas': pared(s, G * .9, G * .9, n * 2, .26, .02, 'c3')
    p = [(cos(a + gi) * G * (.9 + .12 * cos(a * n)), sin(a + gi) * G * (.9 + .12 * cos(a * n))) for a in [TAU * i / 56 for i in range(56)]]; s.pon(lamina(p, 0, .16, 1), 'c1'); s.pon(tubo([(x * 1.0, -.03, z * 1.0, .045) for x, z in p + p[:1]], sub=1), 'c2')
    for i in range(n * 2): a = TAU * i / n / 2 + gi; s.pon(tubo([(cos(a) * .22, -.17, sin(a) * .22, .03), (cos(a) * G * .74, -.15, sin(a) * G * .74, .018)], seg=8), 'c3'); s.pon(bola(cos(a) * G * .76, -.15, sin(a) * G * .76, .038, seg=10), 'c2')
    s.pon(bola(0, -.12, 0, .2, .13, .2), 'c3')
@forma
def volvox(s):
    s.pitch = 0; s.giro = 0; s.piel = 'liso'; s.pon(bola(0, 0, 0, .74), 'c1'); N = 70
    for i in range(N):
        z = 1 - 2 * (i + .5) / N; q = math.sqrt(1 - z * z); a = i * 2.39996 + sin(TAU * s.t) * .2; x, y = cos(a) * q, sin(a) * q
        if y < .3: s.pon(bola(x * .76, y * .76, z * .76, .052, seg=10), 'c2' if i % 4 else 'c3')
    for i in range(round(s.n('cabeza', 1, 4))): s.pon(bola(cos(i * 2.1 + 1) * .3, -.62, sin(i * 2.1 + 1) * .3, .17, .16, .17), 'c3')

# ——— Flora y hongos ———
def hoja(s, x, y, z, l, a, w, mat='c1', gy=0): s.pon(mueve(lamina([(0, 0), (l * .3, w), (l * .7, w * .8), (l, 0), (l * .7, -w * .8), (l * .3, -w)], 0, .02, 3), (x, y, z), ((0, 1, 0), -a)) if not gy else mueve(mueve(lamina([(0, 0), (l * .3, w), (l * .7, w * .8), (l, 0), (l * .7, -w * .8), (l * .3, -w)], 0, .02, 3), rot=((0, 1, 0), -a)), (x, y, z), ((0, 0, 1), gy)), mat)
@forma
def alga(s):
    s.giro = 0; s.piel = 'liso'; n = 3 + round(s.n('grosor', 0, 4)); H = s.n('largo', 1, 1.65)
    for i in range(n):
        x0 = ((i + .5) / n - .5) * .95; y = (az(i + 4) - .5) * .5; h = H * (.72 + .33 * az(i)); w = .085 + .05 * az(i + 2); L = []; R = []
        for k in range(9): q = k / 8; cx = x0 * (1 + q * .35) + sin(TAU * s.t + k * .75 + i) * .028 * k; z = -.85 + q * h; ww = w * (sin(min(1, q * .92 + .1) * pi) ** .7) * (1 + .22 * sin(k * 2.4 + i)) + .012; L.append((cx - ww, z)); R.append((cx + ww, z))
        s.pon(lamina(L + R[::-1], y, .03, 2), 'c1' if i % 3 else 'c2'); s.pon(tubo([((a[0] + b[0]) / 2, y - .03, a[1], .016) for a, b in zip(L, R)], seg=6, sub=2), 'c3')
        if s.g['adorno'] != 'ninguno':
            for k in (3, 5, 7): s.pon(bola(R[k][0] + .02, y, R[k][1], .055), 'c3')
@forma
def musgo(s):
    s.pitch = 26; s.piel = 'follaje'; s.funde([bola(((i % 7) - 3) * .22 + (i // 7 % 2) * .11 + (az(i) - .5) * .1, (i // 7 - 1.5) * .22, -.74, .13 + az(i + 9) * .07, None, .11 + az(i + 5) * .13 + .1 * cos(((i % 7) - 3) * .45)) for i in range(28)], voxel=.022, suave=1)
    for i in range(15): x = (i / 14 - .5) * 1.45; y = (az(i + 3) - .5) * .7 - .1; h = s.n('largo', .3, .7) * (.6 + .5 * az(i)); v = sin(TAU * s.t + i) * .035; s.pon(tubo([(x, y, -.6, .013), (x + .02, y, -.5 + h * .5, .012), (x + v, y, -.45 + h, .012)], seg=6), 'c2'); s.pon(bola(x + v, y, -.41 + h, .05, None, .08), 'c3')
@forma
def helecho(s):
    s.pitch = 20; s.giro = 0; s.piel = 'liso'; n = 8 + round(s.n('grosor', 0, 3)); L = s.n('largo', .78, 1.02)
    for i in range(n):
        a = TAU * i / n + .2; p = []; o = sin(TAU * s.t + i) * .03
        for k in range(13): q = k / 12; r = L * q; p.append((cos(a) * r, sin(a) * r * .8, -.8 + sin(q * 2.2) * L * (.95 + .3 * az(i)) + o * q, .022 * (1 - q * .7)))
        s.pon(tubo(p, seg=6, sub=2), 'c2')
        for k in range(2, 13):
            q = k / 12; l = .27 * L * (1.08 - q * .85); x, y, z, _ = p[k]
            for d in (-1, 1): e = np.array((cos(a + d * 1.25), sin(a + d * 1.25) * .8, -.18)); s.pon(tubo([(x, y, z, .026), (x + e[0] * l * .5, y + e[1] * l * .5, z + e[2] * l * .3, .046), (x + e[0] * l, y + e[1] * l, z + e[2] * l, .006)], seg=6, sub=2), 'c1' if (k + i) % 5 else 'c2')
    s.pon(bola(0, 0, -.74, .1), 'c3')
@forma
def hierba(s):
    s.giro = 0; s.piel = 'liso'; n = 17 + round(s.n('grosor', 0, 9))
    for i in range(n):
        x = ((i + .5) / n - .5) * .95; y = (az(i + 5) - .5) * .45; h = s.n('largo', .75, 1.5) * (.55 + .45 * az(i)); v = x * .75 + sin(TAU * s.t + x * 2) * .08; s.pon(tubo([(x * .55, y, -.84, .034), (x * .75 + v * .2, y, -.84 + h * .55, .032), (x + v, y, -.84 + h, .006)], seg=6), ('c1', 'c1', 'c2')[i % 3])
        if i % 3 == 0: s.pon(tubo([(x + v * .85, y, -.84 + h * .92, .02), (x + v * 1.0, y, -.78 + h, .05), (x + v * 1.15, y, -.62 + h, .014)], seg=8), 'c3')
def madera(s, p): s.funde([tubo(q) for q in p], 'madera', .02, 2)
@forma
def arbol(s):
    s.piel = 'follaje'; H = s.n('largo', .6, .95); R = s.n('grosor', .34, .5); w = s.n('patas', .08, .16); v = s.on * .018; y = -.86 + H
    madera(s, [[(0, 0, -.88, w * 1.5), (.02, 0, -.5, w), (v, 0, y + .1, w * .7)], [(0, 0, -.45, w * .6), (.26, -.05, y, .045)], [(0, 0, -.5, w * .6), (-.28, .05, y - .02, .045)], [(0, 0, -.86, w), (.24, -.12, -.9, .03)], [(0, 0, -.86, w), (-.22, -.12, -.9, .03)]])
    s.funde([bola(x * R + v, yy * R, y + z * R, R * r) for x, yy, z, r in ((-.85, 0, .1, .66), (.85, .1, .12, .68), (0, -.4, .2, .72), (0, .4, .3, .7), (-.4, -.1, .75, .7), (.45, 0, .8, .66), (0, 0, 1.15, .62), (-1.15, -.1, -.1, .4), (1.2, 0, -.08, .42), (.4, -.5, -.05, .45), (-.4, -.5, 0, .45))], voxel=.035, suave=2)
    if s.g['adorno'] != 'ninguno':
        for i in range(11): a = i * 2.4; s.pon(bola(cos(a) * R * (.5 + .6 * az(i)) + v, -R * 1.05 + abs(cos(a)) * .16, y + R * .45 + sin(a) * R * .7, .055), 'c3')
@forma
def conifera(s):
    s.piel = 'follaje'; n = 4 + round(s.n('largo', 0, 2)); W = s.n('grosor', .36, .6); madera(s, [[(0, 0, -.9, .1), (0, 0, -.3, .07)]])
    for i in range(n):
        q = i / n; w = W * (1 - q * .82); z = -.6 + q * 1.45; h = 1.0 / n + .16; v = []; f = []; K = 28; o = s.on * .014 * i
        for a, (r, dz) in enumerate(((.02, h * 1.25), (.42, h * .62), (.8, h * .16), (1, -.03), (.82, -.06), (.1, .04))):
            for k in range(K): rr = w * r * (1 + (.09 if a in (2, 3) else .03) * (1 if k % 2 else -1)); zz = z + dz - (.05 if k % 2 and a == 3 else 0); v.append((cos(TAU * k / K) * rr + o, sin(TAU * k / K) * rr, zz))
            if a: b = (a - 1) * K; f += [(b + k, b + K + k, b + K + (k + 1) % K, b + (k + 1) % K) for k in range(K)]
        s.pon((np.array(v), f), 'c1')
    if s.g['adorno'] != 'ninguno':
        for i in range(8): q = .1 + i * .1; a = i * 2.2 - 1.6; w = W * (1 - q * .82) * .85; s.pon(bola(cos(a) * w, -abs(sin(a)) * w, -.6 + q * 1.45, .045, None, .065), 'c3')
@forma
def palmera(s):
    s.piel = 'liso'; H = s.n('largo', .85, 1.2); y = -.88 + H; v = s.on * .03; w = s.n('patas', .06, .1); madera(s, [[(-.12, 0, -.9, w * 1.5), (-.02, 0, -.5, w), (.08, 0, -.88 + H * .6, w * .85), (.05 + v, 0, y, w * .8)]])
    for i in range(10):
        a = TAU * i / 10 + .15; l = s.n('grosor', .55, .8); p = [(.05 + v + cos(a) * l * q, sin(a) * l * q, y + .04 + sin(q * 2.6) * .24 - q * q * .28 + sin(TAU * s.t + i) * .02 * q) for q in (0, .25, .5, .75, 1)]; s.pon(tubo([(*q, .02) for q in p], seg=6), 'c2')
        for k in range(1, 15):
            q = k / 14; j = min(3, int(q * 4)); u = q * 4 - j; c = np.array(p[j]) * (1 - u) + np.array(p[j + 1]) * u; ll = .21 * sin(min(1, q + .12) * pi * .9) + .04
            for d in (-1, 1): e = np.array((cos(a + d * 1.0), sin(a + d * 1.0), -.55)); s.pon(tubo([(*c, .02), (*(c + e * ll * .5), .022), (*(c + e * ll), .006)], seg=5, sub=1), 'c1')
    for i in range(4): a = i * 1.6 - 2.6; s.pon(bola(.05 + v + cos(a) * .1, sin(a) * .1, y - .05, .075), 'c3')
@forma
def flor(s):
    s.piel = 'liso'; s.giro = -8; H = s.n('largo', .7, 1.1); n = 6 + round(s.n('grosor', 0, 5)); R = s.n('cabeza', .3, .46); v = s.on * .05; z = -.85 + H; s.pon(tubo([(0, 0, -.88, .045), (.06, 0, -.88 + H * .5, .035), (v, 0, z, .032)]), 'c2')
    for d, a in ((1, .55), (-1, .4)): s.pon(mueve(lamina([(0, 0), (d * .16, .12), (d * .36, .14), (d * .5, .04), (d * .34, -.03), (d * .15, -.04)], 0, .03, 4), (.02, -.02, -.6 + a * .2)), 'c2')
    for capa in (0, 1):
        for i in range(n): a = TAU * (i + capa * .5) / n; r = R * (1 - capa * .28); m = bola(0, 0, 0, r * .5, .045, r * .25); s.pon(mueve(mueve(m, (r * .62, -capa * .05, 0)), (v, -.04, z), ((0, 1, 0), -a)), 'c1')
    s.pon(bola(v, -.1, z, R * .33, .1, R * .33), 'c3')
    for i in range(12): a = i * 2.4; s.pon(bola(v + cos(a) * R * .2, -.2, z + sin(a) * R * .2, .022, seg=8), 'c2')
@forma
def cactus(s):
    s.piel = 'liso'; H = s.n('largo', .85, 1.4); W = s.n('grosor', .17, .3); y = -.86 + H
    def col(p, w, k=12):
        e = _cat(p); v = []; f = []; K = k * 6
        for i, (x, yy, z, r, tx, tz) in enumerate(e):
            for q in range(K): a = TAU * q / K; rr = w * r * (1 + .1 * cos(a * k)); v.append((x + cos(a) * rr * tz, yy + sin(a) * rr, z - cos(a) * rr * tx))
            if i: b = (i - 1) * K; f += [(b + q, b + (q + 1) % K, b + K + (q + 1) % K, b + K + q) for q in range(K)]
        return np.array(v), f
    def _cat(p):
        from taller import _catmull
        e = _catmull(p, 5); t = np.gradient(e[:, :3], axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; n = len(e); o = []
        for i in range(n): k = min(i, n - 1 - i); r = min(1, .5 + i * .2) if i < 3 else math.sqrt(max(0, 1 - max(0, 1 - (n - 1 - i) / 5) ** 2)); o.append((*e[i, :3], max(.02, r), t[i, 0], t[i, 2]))
        return o
    s.pon(col([(0, 0, -.9), (0, 0, -.5), (0, 0, y - .3), (0, 0, y)], W), 'c1'); z1, z2 = -.86 + H * .32, -.86 + H * .45
    s.pon(col([(0, 0, z1), (-W - .16, 0, z1), (-W - .27, 0, z1 + .14), (-W - .27, 0, z1 + .42)], W * .6, 9), 'c1'); s.pon(col([(0, 0, z2), (W + .14, 0, z2), (W + .25, 0, z2 + .13), (W + .25, 0, z2 + .36)], W * .55, 9), 'c1')
    for i in range(34): a = -pi * az(i); q = az(i + 60); r = W * 1.08; x, yy, z = cos(a) * r, sin(a) * r, -.75 + q * (H - .25); s.pon(tubo([(x, yy, z, .012), (x * 1.5, yy * 1.5, z + .03, .004)], seg=5, sub=1), 'hueso')
    if s.g['adorno'] != 'ninguno':
        for i in range(7): a = TAU * i / 7; s.pon(mueve(bola(.1, 0, .03, .1, .055, .03), (0, 0, y + .02), ((0, 0, 1), a)), 'c3')
        s.pon(bola(0, 0, y + .05, .05), 'c2')
@forma
def hongo(s):
    s.pitch = 12; s.piel = 'liso'
    def una(x, yy, k, i):
        H = s.n('largo', .55, 1.0) * k; R = s.n('cabeza', .4, .64) * k; h = s.n('grosor', .3, .62) * k; z = -.84 + H; d = s.on * .015; s.funde([tubo([(x, yy, -.88, .15 * k), (x, yy, -.6, .095 * k), (x + d, yy, z, .11 * k)])], 'hueso', .02, 2); v = []; f = []; K = 30
        for a, (r, dz) in enumerate(((.02, h), (.35, h * .93), (.66, h * .72), (.88, h * .4), (1, .06), (.99, -.02), (.9, -.03), (.2, .05))):
            for q in range(K): v.append((x + d + cos(TAU * q / K) * R * r, yy + sin(TAU * q / K) * R * r, z + dz))
            if a: b = (a - 1) * K; f += [(b + q, b + K + q, b + K + (q + 1) % K, b + (q + 1) % K) for q in range(K)]
        s.pon((np.array(v), f), 'c1')
        for q in range(9): a = -pi * (q + .5) / 9; r = (.42, .72, .86)[q % 3]; hh = h * math.sqrt(max(0, 1 - r * r)) * 1.02; s.pon(bola(x + d + cos(a) * R * r * .97, yy + sin(a) * R * r * .97, z + hh * .93, .075 * k * (1 + az(q)), None, .06 * k), 'hueso' if s.g['adorno'] == 'ninguno' else 'c3')
        s.pon(tubo([(x + cos(a) * .12 * k, yy + sin(a) * .12 * k, z - .12 * k, .025 * k) for a in [TAU * j / 12 for j in range(13)]], seg=6, sub=1), 'hueso')
    una(-.52, .15, .5, 1); una(.52, -.12, .6, 2); una(0, .1, 1, 0)

# ——— Animales fijos ———
@forma
def esponja(s):
    s.pitch = 26; s.giro = 0; n = 2 + round(s.n('grosor', 0, 3))
    for i in range(n):
        x = (i / (n - 1) - .5) * 1.05; yy = (az(i + 3) - .5) * .4; H = s.n('largo', .75, 1.25) * (.68 + .35 * az(i + 2)); w = .33 - n * .022; b = sin(TAU * s.t + i) * .012; v = []; f = []; K = 26
        for a, (q, r) in enumerate(((0, .75), (.25, .9), (.55, 1), (.85, 1.06), (.97, 1.02), (1, .9), (.97, .72), (.75, .6), (.5, .4))):
            for k in range(K): rr = (w * r + b) * (1 + .05 * sin(k * 5 + a * 2)); v.append((x * (.65 + .4 * q) + cos(TAU * k / K) * rr, yy + sin(TAU * k / K) * rr, -.88 + H * q))
            if a: c = (a - 1) * K; f += [(c + k, c + (k + 1) % K, c + K + (k + 1) % K, c + K + k) for k in range(K)]
        s.pon((np.array(v), f), 'c1'); s.pon(tubo([(x * 1.05 + cos(a) * w * .95, yy + sin(a) * w * .95, -.88 + H * .985, .04) for a in [TAU * j / 16 for j in range(17)]], sub=1), 'c3')
        for k in range(16): a = -pi * az(k + i * 7); q = .1 + .75 * az(k + i * 11); r = w * (.8 + q * .27); s.pon(bola(x * (.65 + .4 * q) + cos(a) * r, yy + sin(a) * r, -.88 + H * q, .032, None, .038, seg=10), 'c2')
@forma
def coral(s):
    s.piel = 'poros'; l = []; pt = []; D = s.n('cabeza', .32, .58)
    def rama(p, a, b, L, w, n):
        q = (p[0] + cos(a) * L, p[1] + sin(b) * L * .6, p[2] + sin(a) * L); l.append(tubo([(*p, w), (*q, w * .85)]))
        if n:
            for k, d in enumerate((-D, D) if n % 2 else (-D * .9, .05, D * 1.05)): rama(q, a + d, b + (k - .5) * .9, L * .74, w * .78, n - 1)
        else: pt.append(q)
    rama((0, 0, -.88), pi / 2, 0, s.n('largo', .36, .46), s.n('grosor', .085, .14), 3); s.funde(l + [bola(0, 0, -.88, .26, None, .1)], voxel=.024, suave=3)
    for i, (x, y, z) in enumerate(pt):
        s.pon(bola(x, y, z, .068), 'c3')
        for k in range(5): a = TAU * k / 5 + s.on * .15; s.pon(tubo([(x, y, z, .014), (x + cos(a) * .09, y + sin(a) * .09, z + .09, .008)], seg=5, sub=1), 'c2')
@forma
def anemona(s):
    s.pitch = 26; s.piel = 'liso'; L = s.n('patas', .45, .8)
    for i in range(26):
        a = i * 2.39996; r = .1 + .3 * math.sqrt(i / 26); o = sin(TAU * s.t + i * .8); p = [(cos(a) * (r + k * L * .16 * (r * 2 + .3)) + o * .018 * k, sin(a) * (r + k * L * .16 * (r * 2 + .3)), -.02 + k * L * .22 * (1.25 - r) - .012 * k * k, .062 - .006 * k) for k in range(5)]; s.pon(tubo(p, seg=10, sub=3), 'c3'); s.pon(bola(*p[-1][:3], .05, seg=12), 'c2')
    s.funde([tubo([(0, 0, -.86, .5), (0, 0, -.6, .36), (0, 0, -.25, .37), (0, 0, 0, .42)], seg=26)], voxel=.03)

# ——— Invertebrados ———
@forma
def medusa(s):
    s.pitch = 10; s.giro = 0; s.piel = 'liso'; p = s.on; R = s.n('grosor', .5, .72) * (1 + p * .06); n = 7 + round(s.n('patas', 0, 6)); L = s.n('largo', .55, .95); v = []; f = []; K = 40
    for a, (r, z) in enumerate(((.02, .86 + p * .02), (.35, .82), (.68, .64), (.9, .36), (1, .08), (.98, -.02), (.9, .02), (.5, .22), (.05, .28))):
        for k in range(K): q = TAU * k / K; w = .035 * cos(q * 10) if a in (4, 5) else 0; v.append((cos(q) * R * (r + w), sin(q) * R * (r + w) * .95, z + w))
        if a: b = (a - 1) * K; f += [(b + k, b + K + k, b + K + (k + 1) % K, b + (k + 1) % K) for k in range(K)]
    s.pon((np.array(v), f), 'c1')
    for i in range(n): q = TAU * i / n; x, y = cos(q) * R * .88, sin(q) * R * .8; s.pon(tubo([(x + sin(TAU * s.t + k * 1.1 + i) * .03 * k, y, .02 - k * L / 5, .024 - .003 * k) for k in range(6)], seg=6, sub=3), 'c3' if i % 2 else 'c2')
    for i in range(4): s.pon(tubo([((i - 1.5) * .11 + sin(TAU * s.t + k + i) * .03 * k, -.05, .2 - k * L / 6, .075 - .01 * k + .015 * (k % 2)) for k in range(6)], seg=10, sub=3), 'c2')
    for i in range(5): a = -pi * (i + .5) / 5; s.pon(bola(cos(a) * R * .55, sin(a) * R * .55, .68, .085, .085, .05), 'c3')
@forma
def gusano(s):
    s.pitch = 30; s.giro = -8; G = s.n('grosor', .11, .2); L = s.n('largo', .64, .84); e = []
    for i in range(13): k = i / 12; e.append(((k * 2 - 1) * L, sin(k * TAU * 1.1 + TAU * s.t) * .16, -.3 + max(0, k - .8) * .5, G * (.35 + .68 * sin(min(1, k * 1.15 + .12) * pi * .58))))
    from taller import _catmull
    E = _catmull(e, 3); l = [bola(x, y, z, r * .62, r * 1.02, r) for x, y, z, r in E]; s.funde(l, voxel=.02, suave=2)
    if s.g['adorno'] == 'espinas':
        for x, y, z, r in E[3:-3:2]:
            for d in (-1, 0, 1): s.pon(tubo([(x, y + d * r * .8, z + r * (.9 - abs(d) * .5), .024), (x - .06, y + d * r * 1.7, z + r + .17 - abs(d) * .1, .005)], seg=6, sub=2), 'c3')
    for x, y, z, r in E[4:-4:4]: s.pon(tubo([(x, y + cos(a) * r * 1.0, z + sin(a) * r * 1.0, .02) for a in [pi * j / 8 for j in range(9)]], seg=6, sub=1), 'c2')
    x, y, z, r = e[-1]; s.adorno(x, z + r * .7, .6); s.ojo(x + .04, y - r * .7, z + r * .45, .07); s.ojo(x + .04, y + r * .7, z + r * .45, .07, (.45, .75, .12)); boca(s, [(x + r * .8, y - r * .5, z - .03), (x + r * 1.02, y, z - .06), (x + r * .8, y + r * .5, z - .03)])
    if s.g['adorno'] == 'colmillos': pass
@forma
def trilobite(s):
    s.pitch = 48; s.giro = -30; s.piel = 'liso'; L = s.n('largo', .58, .82); G = s.n('grosor', .36, .54)
    for i in range(9):
        k = i / 8; x = -L * .85 + k * L * 1.15; w = G * (.5 + .55 * sin((k * .8 + .15) * pi * .75)); m = 'c1' if i % 2 else 'c1'; s.pon(bola(x, 0, -.28, L * .1, w, .13 + .05 * k), m); s.pon(bola(x, 0, -.19, L * .095, w * .33, .13 + .04 * k), 'c2')
        for d in (-1, 1): o = sin(TAU * s.t + i * .9) * .05; s.pon(tubo([(x, d * w * .85, -.3, .03), (x - .05 + o, d * (w + .1), -.36, .022), (x - .12 + o, d * (w + .2), -.42, .008)], seg=6), 'c2')
        if s.g['adorno'] == 'espinas':
            for d in (-1, 1): s.pon(tubo([(x, d * w * .9, -.24, .03), (x - .16, d * (w + .2), -.24, .006)], seg=6), 'c3')
    s.funde([bola(L * .62, 0, -.27, L * .42, G * 1.12, .2), bola(L * .72, 0, -.16, L * .26, G * .42, .2)], voxel=.024); s.adorno(L * .85, -.18, .8)
    for d in (-1, 1): s.ojo(L * .66, d * G * .62, -.1, .1, (.6, -.5, .5)); s.pon(tubo([(L * .5, d * G * 1.02, -.3, .045), (0, d * G * 1.28, -.32, .035), (-L * .4, d * G * 1.32, -.34, .01)], seg=8), 'c3')
@forma
def cangrejo(s):
    s.pitch = 34; s.giro = 0; s.piel = 'liso'; W = s.n('largo', .42, .56); H = s.n('grosor', .22, .34); P = s.n('patas', .24, .4); Z = s.n('cabeza', .13, .22)
    for d in (-1, 1):
        for i in range(4): a = sin(TAU * s.t + i * 2 + d) * .05; y = .28 - i * .17; s.pon(tubo([(d * W * .75, y, -.38, .06), (d * (W + P * .75), y * 1.5, -.18 + a, .055), (d * (W + P * 1.15), y * 1.9, -.42, .035), (d * (W + P * 1.3), y * 2.1, -.74, .012)], seg=10), 'c2')
        ab = .06 + .05 * sin(TAU * s.t + d); x = d * (W + .12); s.pon(tubo([(d * W * .7, -.3, -.3, .08), (d * (W + .2), -.5, -.22, .075), (x, -.68, -.02, .08)]), 'c1'); s.funde([bola(x, -.72, .12, Z * 1.05, Z * .75, Z * 1.1), tubo([(x - d * .06, -.74, .2, Z * .55), (x - d * (.1 + ab), -.78, .42, Z * .35), (x - d * .02, -.8, .56, .02)]), tubo([(x + d * .08, -.74, .2, Z * .45), (x + d * (.13 + ab * .5), -.78, .4, Z * .28), (x + d * .06, -.8, .52, .02)])], 'c3', .02, 4)
        s.pon(tubo([(d * .15, -.42, -.18, .035), (d * .17, -.46, .08, .03)], seg=8), 'c1'); s.ojo(d * .17, -.47, .13, .1, (0, -1, .15))
    s.funde([bola(0, 0, -.3, W, W * .82, H), bola(0, -.12, -.24, W * .8, W * .66, H)], voxel=.026); s.lomo([(-.3, -.03), (-.1, .02), (.1, .02), (.3, -.03)]); boca(s, [(-.12, -W * .84, -.31), (0, -W * .87, -.35), (.12, -W * .84, -.31)], .018)
@forma
def escorpion(s):
    s.pitch = 34; s.giro = -32; s.piel = 'liso'; o = s.on * .03; G = s.n('grosor', .16, .24); q = s.n('cola', .09, .13)
    for i in range(4):
        for d in (-1, 1): a = sin(TAU * s.t + i * 1.7 + d) * .05; x = -.2 + i * .17; s.pon(tubo([(x, d * G * .8, -.48, .045), (x + (i - 1.5) * .1, d * (G + .22), -.3 + a, .04), (x + (i - 1.5) * .2, d * (G + .42), -.8, .012)], seg=8), 'c2')
    T = [(-.52, -.48), (-.72, -.38), (-.84, -.16 + o), (-.82, .1 + o), (-.68, .3 + o), (-.48, .4 + o)]
    for x, z in T: s.pon(bola(x, 0, z, q, q * .9, q), 'c1')
    s.pon(tubo([(-.4, 0, .4 + o, .08), (-.24, 0, .38 + o, .05), (-.17, 0, .22 + o, .008)]), 'c3')
    for i in range(6): s.pon(bola(-.42 + i * .13, 0, -.46, .1, G * (.75 + .3 * sin(i / 5 * pi)), G * .72), 'c1')
    s.funde([bola(.4, 0, -.45, .2, G * .95, G * .75)], voxel=.022)
    for d in (-1, 1):
        x, y = .8, d * .34; s.pon(tubo([(.45, d * G * .7, -.46, .05), (.62, d * .4, -.4, .055), (x, y, -.36, .05)]), 'c1'); s.funde([bola(x + .08, y, -.35, .13, .1, .1), tubo([(x + .15, y - .05, -.35, .06), (x + .33, y - .07, -.33, .012)]), tubo([(x + .15, y + .06, -.35, .05), (x + .3, y + .02, -.35, .012)])], 'c3', .018, 2)
    s.ojos(.5, -.3, .09, .062, (.7, -.5, .3))
@forma
def insecto(s):
    s.pitch = 28; s.giro = -30; s.piel = 'liso'; L = s.n('largo', .36, .52); G = s.n('grosor', .24, .38); P = s.n('patas', .3, .46); z = -.72 + P + .08
    for i in range(3):
        for d in (-1, 1): a = sin(TAU * s.t + i * 2 + d * 1.5) * .07; x = -.18 + i * .24; s.pon(tubo([(x, d * G * .6, z, .045), (x + (i - 1) * .12 + a, d * (G + .18), z + .1, .042), (x + (i - 1) * .24 + a, d * (G + .3), z - P * .6, .03), (x + (i - 1) * .3 + a, d * (G + .36), z - P - .06, .012)], seg=8), 'c2')
    s.funde([bola(-.06, 0, z + .06, L + .06, G * 1.02, G * .95)], voxel=.024); s.pon(tubo([(-L - .08, -.0, z + .1, .012), (-.1, 0, z + G + .035, .016), (L * .75, 0, z + G * .72, .014)], seg=6), 'negro'); s.funde([bola(L * .92, 0, z + .03, .17, G * .78, G * .62)], 'c2', .024)
    k = s.n('cabeza', .15, .21); hx = L + .27; s.funde([bola(hx, 0, z, k, k * 1.05, k * .95)], 'c2', .02); s.adorno(hx, z + k * .75, .95 if s.g['adorno'] == 'cuernos' else .8); s.ojos(hx + k * .45, z + k * .22, k * .8, .085, (.6, -.7, .2))
    for d in (-1, 1): s.pon(tubo([(hx + k * .7, d * .05, z - k * .4, .03), (hx + k * 1.15, d * .06, z - k * .6, .008)], seg=6), 'negro')
@forma
def mariposa(s):
    s.pitch = 42; s.giro = -28; s.piel = 'liso'; W = s.n('grosor', .55, .8); a = .45 + .5 * s.on; L = s.n('largo', .4, .62)
    for d in (-1, 1):
        R = lambda m: mueve(m, (0, 0, 0), ((1, 0, 0), d * a), 1, (0, 0, 0)); al = [(.08, .04), (.32, W * .7), (.3, W * 1.05), (-.02, W * 1.12), (-.22, W * .8), (-.1, .05)]; ba = [(-.02, .04), (-.18, W * .7), (-.42, W * .82), (-.66, W * .55), (-.5, W * .16), (-.12, .02)]
        def ala(p, h, g): v, f = lamina([(x, y) for x, y in p], h, g, 5); w = v[:, [0, 2, 1]].copy(); w[:, 1] *= d; return R((w, f if d > 0 else [q[::-1] for q in f]))
        s.pon(ala(al, .02, .02), 'c1'); s.pon(ala(ba, 0, .018), 'c3'); esc = lambda p, k: [(np.mean([q[0] for q in p]) + (x - np.mean([q[0] for q in p])) * k, np.mean([q[1] for q in p]) + (y - np.mean([q[1] for q in p])) * k) for x, y in p]; s.pon(ala(esc(al, .45), .035, .02), 'c3'); s.pon(ala(esc(ba, .42), .022, .02), 'c2')
    s.funde([tubo([(-L, 0, 0, .035), (-.25, 0, 0, .075), (0, 0, .01, .09), (.2, 0, .01, .1), (.36, 0, .02, .1)])], 'c2', .02, 3); s.g = {**s.g, 'adorno': 'antenas'}; s.adorno(.4, .08, .8); s.ojos(.42, .06, .075, .065, (.6, -.7, .2))
@forma
def arana(s):
    s.pitch = 36; s.giro = -30; P = s.n('patas', .4, .62); A = s.n('grosor', .27, .4); s.piel = 'pelo'
    for i in range(4):
        for d in (-1, 1): a = sin(TAU * s.t + i * 1.9 + d) * .05; e = (i - 1.5) * .62; x, y = .15 + sin(e) * .12, d * .12; s.pon(tubo([(x, y, -.4, .045), (x + sin(e) * P * .7, y + d * cos(e) * P * .6, -.02 + a, .04), (x + sin(e) * P * 1.15, y + d * cos(e) * P * 1.05, -.35, .03), (x + sin(e) * P * 1.35, y + d * cos(e) * P * 1.25, -.78, .01)], seg=8), 'c2' if i % 2 else 'c1')
    s.funde([bola(-.34, 0, -.25, A * 1.15, A * .95, A * .92), bola(.0, 0, -.38, .1)], voxel=.026); s.funde([bola(.2, 0, -.36, .22, .19, .16)], 'c2', .022); s.pon(bola(-.4, 0, -.25 + A * .86, A * .42, A * .3, .06), 'c3')
    s.ojos(.36, -.27, .07, .075, (.7, -.4, .3)); s.ojos(.31, -.2, .15, .048, (.6, -.7, .3))
    for d in (-1, 1): s.pon(tubo([(.38, d * .06, -.42, .045), (.45, d * .06, -.55, .01)], seg=8), 'c3')
@forma
def caracol(s):
    s.pitch = 18; s.giro = -26; s.piel = 'liso'; o = s.on * .03; R = s.n('grosor', .34, .5); L = s.n('largo', .56, .72)
    s.funde([tubo([(-L - .1 - o, 0, -.74, .05), (-L * .5, 0, -.68, .13), (.1, 0, -.67, .17), (L * .55, 0, -.6, .17), (L * .82, 0, -.4, .14), (L * .95 + o, 0, -.24, .15)], ay=1.25), bola(0, 0, -.76, L, .24, .07)], 'c2', .024)
    x0, z0 = -.13, -.55 + R * .95; m = []
    for i in range(30): k = i / 29; a = .55 - k * TAU * 2.15; r = R * (1 - k) ** 1.15 * .62; w = R * .5 * (1 - k) ** 1.05 + .025; m.append((x0 + cos(a) * r, -k * R * .55 + .05, z0 + sin(a) * r, w))
    s.pon(tubo(m, seg=22, sub=3, ay=1), 'c1'); s.pon(tubo([(x + (x - x0) * .0, y - w * .97, z, .012 + w * .09) for x, y, z, w in m[2:]], seg=8, sub=3), 'c3')
    if s.g['adorno'] == 'espinas':
        for i in range(8): a = .5 + i * .36; s.pon(tubo([(x0 + cos(a) * R * .95, 0, z0 + sin(a) * R * .95, .06), (x0 + cos(a) * R * 1.42, 0, z0 + sin(a) * R * 1.42, .008)], seg=10), 'c3')
    for d in (-1, 1): s.pon(tubo([(L * .95, d * .07, -.18, .035), (L * 1.02 + o, d * .13, .1, .028)], seg=8), 'c2'); s.ojo(L * 1.03 + o, d * .13, .14, .08, (.6, -.7, .1))
    boca(s, [(L * .95 + .13, -.08, -.3), (L * .95 + .16, 0, -.33), (L * .95 + .13, .08, -.3)])
@forma
def calamar(s):
    s.pitch = 14; s.giro = -20; s.piel = 'liso'; L = s.n('largo', .42, .7); G = s.n('grosor', .22, .36); P = s.n('patas', .42, .7)
    for i in range(8): a = TAU * i / 8; s.pon(tubo([(-.08 - k * P / 5, cos(a) * G * (.5 + k * .09), sin(a) * G * (.5 + k * .1) + sin(TAU * s.t + k * 1.1 + i * .6) * .03 * k, .062 - .009 * k) for k in range(6)], seg=8, sub=4), 'c1' if i % 2 else 'c2')
    if s.g['adorno'] != 'ninguno':
        for d in (-1, 1): s.pon(lamina([(L * .55, d * G * .5), (L * .7, d * G * 1.5), (L + .1, d * G * 1.45), (L + .3, 0), (L * .8, 0)], 0, .03), 'c3')
    s.funde([tubo([(-.14, 0, 0, G * .72), (.02, 0, 0, G * .85), (.16, 0, 0, G * .8), (L * .55, 0, 0, G), (L * .95, 0, 0, G * .72), (L + .22, 0, 0, G * .2)], seg=22)], voxel=.026); s.ojos(.0, .03, G * .78, .125, (-.1, -1, .05))
@forma
def estrella(s):
    s.pitch = 62; s.giro = 10; n = 5 + round(s.n('patas', 0, 3)); r = s.n('grosor', .13, .2); R = s.n('largo', .78, .95); l = [bola(0, 0, -.1, r * 1.7, None, r * 1.1)]
    for i in range(n):
        a = TAU * i / n + pi / 2 + sin(TAU * s.t + i) * .06; l.append(tubo([(cos(a) * R * k, sin(a) * R * k, -.12 + (.07 * sin(TAU * s.t + i) if k == 1 else 0), r * w) for k, w in ((0, 1.1), (.35, 1), (.7, .72), (1, .36))], ay=1))
        for k in range(1, 6):
            q = k / 6; m = tubo([(cos(a) * R * q, sin(a) * R * q, -.12 + r * (1.05 - q * .5), .032), (cos(a) * R * q, sin(a) * R * q, -.12 + r * (1.05 - q * .5) + .16, .006)], seg=6, sub=1) if s.g['adorno'] == 'espinas' else bola(cos(a) * R * q, sin(a) * R * q, -.12 + r * (1.02 - q * .5), .045, seg=10); s.pon(m, 'c3')
    s.funde(l, voxel=.028, suave=6); s.pon(bola(0, 0, -.1 + r * 1.1, .07), 'c3')

# ——— Vertebrados ———
@forma
def pez(s):
    s.pitch = 12; s.giro = -26; s.piel = 'escamas'; L = s.n('largo', .48, .7); G = s.n('grosor', .19, .46); Q = s.n('cola', .22, .42); o = s.on * .1; E = lambda x: o * max(0, -x) * 1.2
    v, f = lamina([(-L * .85, 0), (-L - Q * .55, Q * .95), (-L - Q * .95, Q), (-L - Q * .5, 0), (-L - Q * .95, -Q), (-L - Q * .55, -Q * .95)], 0, .028); v[:, 1] += np.array([o * (abs(x) ** 2) * 1.3 for x in v[:, 0]]); s.pon((v, f), 'c3')
    if s.g['adorno'] in ('vela', 'espinas', 'placas'): s.lomo([(k * L, G * (.93 - k * k * .6)) for k in (-.6, -.3, 0, .3, .55)])
    else: s.pon(lamina([(-L * .55, G * .55), (-L * .5, G + .14), (-L * .2, G + .24), (L * .15, G + .17), (L * .42, G * .75)], 0, .028), 'c3')
    s.pon(lamina([(-L * .55, -G * .5), (-L * .5, -G - .12), (-L * .3, -G - .14), (-L * .1, -G * .85)], 0, .025), 'c3')
    s.funde([tubo([(-L - .03, E(-L), 0, G * .17), (-L * .55, E(-L * .55), 0, G * .6), (0, 0, 0, G), (L * .55, 0, 0, G * .88), (L + .06, 0, -.03, G * .42)], seg=24, ay=.62)], voxel=.024)
    for d in (-1, 1): s.pon(mueve(lamina([(0, .05), (-.16, .1), (-.34, .02), (-.3, -.12), (-.08, -.06)], 0, .022), (.14, d * G * .6, -G * .25), ((0, 0, 1), d * (.55 + o))), 'c3')
    a = s.g['adorno']; ex = L * .68
    if a == 'antenas': s.pon(tubo([(L * .55, 0, G * .7, .026), (L * .8, 0, G + .36, .02), (L + .28, 0, G + .22, .014)], seg=8), 'c2'); s.pon(bola(L + .3, 0, G + .17, .095), 'c3')
    if a == 'colmillos':
        for i in range(4):
            for d in (-1, 1): s.pon(tubo([(L * .72 + i * .08, d * (.12 - i * .025), -.1, .022), (L * .74 + i * .08, d * (.12 - i * .025), -.2, .004)], seg=6), 'hueso')
    boca(s, [(L * .72, -G * .5, -.12), (L + .02, -G * .32, -.1), (L + .06 + G * .4, 0, -.07), (L + .02, G * .32, -.1), (L * .72, G * .5, -.12)], .016); s.ojos(ex, G * .22, G * .5, .075 + s.n('cabeza', 0, .055))
@forma
def anfibio(s):
    s.pitch = 18; s.giro = -30; G = s.n('grosor', .24, .36); Q = s.n('cola', 0, .75); P = s.n('patas', .2, .32); o = s.on * .03; l = [bola(-.08, 0, -.42, .46, G * 1.05, G * .95), bola(-.3, 0, -.5, .3, G, G * .75), bola(.38, 0, -.24, .32, G * .98, G * .72)]
    if Q > .12: l.append(tubo([(-.35, 0, -.5, G * .65), (-.5 - Q * .3, o * 2, -.6, G * .36), (-.45 - Q * .75, -o * 3, -.68, .03)]))
    for d in (-1, 1):
        l += [tubo([(-.35, d * G * .8, -.5, .14), (-.18, d * (G + .2), -.38 + o, .11), (-.42, d * (G + .2), -.72, .06)]), bola(-.3, d * (G + .24), -.78, .16, .1, .045), tubo([(.28, d * G * .75, -.42, .085), (.3, d * (G + .1), -.42 - P * .6, .065), (.32, d * (G + .1), -.76, .055)]), bola(.4, d * (G + .12), -.79, .11, .09, .04)]; l.append(bola(.42, d * G * .55, -.24 + G * .62, .125))
    s.funde(l, voxel=.024, suave=5); s.ojos(.46, -.2 + G * .66, G * .72, .11, (.45, -.8, .1)); s.adorno(.25, -.24 + G * .6, .7); h = G * .72
    boca(s, [(.4, -G * .96, -.27), (.62, -G * .62, -.3), (.71, 0, -.29), (.62, G * .62, -.3), (.4, G * .96, -.27)], .016)
@forma
def lagarto(s):
    s.pitch = 22; s.giro = -28; s.piel = 'escamas'; L = s.n('largo', .34, .48); G = s.n('grosor', .14, .23); P = s.n('patas', .18, .32); Q = s.n('cola', .4, .62); K = s.n('cabeza', .13, .19); z = -.74 + P; o = s.on * .07; hx = L + .2
    l = [tubo([(-L - Q, o * 1.5, z + .02, .02), (-L - Q * .55, -o, z - .02, G * .4), (-L, 0, z, G * .78), (0, o * .3, z, G), (L, 0, z + .02, G * .74), (hx, 0, z + .1, K * .85)]), bola(hx + .06, 0, z + .13, K * 1.15, K * .95, K * .8), bola(hx + K * 1.25, 0, z + .08, K * .8, K * .62, K * .5)]
    for d in (-1, 1):
        for x, f in ((-L + .08, 0), (L - .08, 3.1)): a = TAU * s.t + f + (3.1 if d > 0 else 0); px = x + sin(a) * .11; l += [tubo([(x, d * G * .6, z, .075), (x + .02, d * (G + .16), z - .02 + max(0, cos(a)) * .05, .058), (px, d * (G + .22), -.72, .045)]), bola(px + .06, d * (G + .25), -.75, .09, .06, .035)]
    s.funde(l, voxel=.02, suave=4); s.lomo([(k * L, z + G * (.95 - max(0, -k - .5) * .35)) for k in (-1.1, -.7, -.3, .1, .5)]); s.adorno(hx, z + .1 + K * .75, .65); s.ojos(hx + .1, z + .19, K * .78, .07); boca(s, [(hx + K * .3, -K * .82, z + .06), (hx + K * 1.3, -K * .5, z + .05), (hx + K * 2.02, 0, z + .06), (hx + K * 1.3, K * .5, z + .05)], .012)
@forma
def serpiente(s):
    s.pitch = 30; s.giro = -12; s.piel = 'escamas'; G = s.n('grosor', .085, .15); v = s.n('largo', 1.1, 1.7); e = []
    for i in range(19): k = i / 18; sub = max(0, k - .78) / .22; e.append(((k * 2 - 1) * .78, sin(k * v * TAU + TAU * s.t) * .3 * (1 - sub), -.6 + sub * sub * .75, G * (.15 + min(1, k * 2.6) * .85)))
    x, y, z, _ = e[-1]; s.funde([tubo(e, sub=4), bola(x + .1, y, z + .06, G * 1.75, G * 1.45, G * 1.02)], voxel=.02, suave=4)
    if s.g['adorno'] == 'cresta': s.pon(lamina([(x - .02, z - .3), (x - .06, z - .1), (x - .04, z + .16), (x + .04, z + .2), (x + .06, z - .1)], 0, G * 2.4, 4), 'c3')
    else: s.adorno(x + .06, z + .06 + G, .55)
    s.ojos(x + .16, z + .1, G * 1.15, .068); s.pon(tubo([(x + .24, y, z + .02, .014), (x + .36, y, z + s.on * .02, .01)], seg=6), 'c3'); boca(s, [(x + .08, -G * 1.4, z + .02), (x + .24, -G * .8, z + .02), (x + .1 + G * 1.75, 0, z + .03)], .011)
@forma
def tortuga(s):
    s.pitch = 18; s.giro = -28; s.piel = 'escamas'; R = s.n('largo', .46, .58); H = s.n('grosor', .36, .58); K = s.n('cabeza', .13, .19); o = s.on * .03; hx = R + .26
    l = [tubo([(R * .6, 0, -.44, .12), (R + .1, 0, -.36 + o, .1), (hx, 0, -.24 + o, K * .8)]), bola(hx + .05, 0, -.2 + o, K * 1.1, K * .92, K * .9)]
    for d in (-1, 1):
        for x, f in ((-R * .58, 0), (R * .55, 3.1)): l += pata(s, x, d * R * .62, -.46, .34, .105, TAU * s.t + f + (3.1 if d > 0 else 0), 0, 3, pie=1.15)
    s.funde(l, 'c2', .022, 4); s.pon(tubo([(-R, 0, -.5, .06), (-R - .16, 0, -.58, .01)]), 'c2'); s.funde([bola(0, 0, -.42, R * 1.04, R * .86, .1), bola(0, 0, -.42, R * .98, R * .8, H)], voxel=.024, suave=4)
    s.pon(tubo([(cos(a) * R * 1.05, sin(a) * R * .87, -.42, .05) for a in [TAU * j / 28 for j in range(29)]], sub=1), 'c3')
    for i in range(6): a = -pi * (i + .5) / 6; s.pon(tubo([(cos(a) * R * .97, sin(a) * R * .79, -.34, .016), (cos(a) * R * .75, sin(a) * R * .62, -.42 + H * .68, .016), (cos(a) * R * .4, sin(a) * R * .33, -.42 + H * .93, .016)], seg=6), 'c3')
    s.pon(tubo([(cos(a) * R * .4, sin(a) * R * .33, -.42 + H * .935, .016) for a in [TAU * j / 12 for j in range(13)]], seg=6, sub=1), 'c3'); s.lomo([(k * R, -.42 + H * (1 - k * k * .5)) for k in (-.5, 0, .5)]); s.ojos(hx + .1, -.15 + o, K * .75, .065); boca(s, [(hx + .05, -K * .88, -.26 + o), (hx + K * 1.05, -.03, -.25 + o)], .011)
@forma
def saurio(s):
    s.pitch = 14; s.giro = -30; s.piel = 'escamas'; G = s.n('grosor', .18, .27); P = s.n('patas', .38, .54); K = s.n('cabeza', .14, .23); Q = s.n('cola', .42, .66); z = -.8 + P + G * .55; o = s.on * .05; hx = s.n('largo', .38, .5); hz = z + .42 + G * .2
    l = [tubo([(-.3 - Q, o * 2, z + .1, .02), (-.3 - Q * .5, -o, z + .05, G * .4), (-.15, 0, z, G), (.14, 0, z + .05, G * .95), (.3, 0, z + .24, G * .56), (hx - .02, 0, hz - .02, K * .72)]), bola(hx + K * .1, 0, hz + K * .08, K * 1.05, K * .8, K * .82), tubo([(hx + K * .5, 0, hz + K * .05, K * .6), (hx + K * 1.55, 0, hz - K * .08, K * .4)], ay=.85), tubo([(hx + K * .4, 0, hz - K * .5, K * .36), (hx + K * 1.4, 0, hz - K * .6, K * .24)], ay=.85)]
    for d in (-1, 1): f = TAU * s.t + (3.1 if d > 0 else 0); l += [bola(0, d * G * .62, z - .03, G * .75, G * .42, G * .85)] + pata(s, 0, d * G * .8, z - .05, P + G * .45, .085, f, .13, 3, pie=1.5); l.append(tubo([(.26, d * G * .55, z + .06, .05), (.36, d * G * .7, z - .06 + o * .4, .04), (.46, d * G * .7, z + o * .4, .028)]))
    s.funde(l, voxel=.02, suave=4); s.lomo([(x, z + G * .92 + max(0, x) * .5) for x in (-.5, -.3, -.1, .08, .22)]); s.adorno(hx, hz + K * .75, .75); s.ojos(hx + K * .35, hz + K * .42, K * .68, .068)
    for i in range(5):
        for d in (-1, 1): x = hx + K * (.75 + i * .2); s.pon(tubo([(x, d * K * (.42 - i * .035), hz - K * .22, .018), (x, d * K * (.42 - i * .035), hz - K * .42, .003)], seg=6, sub=1), 'hueso')
@forma
def cuellilargo(s):
    s.pitch = 14; s.giro = -26; s.piel = 'escamas'; G = s.n('grosor', .22, .3); N = s.n('cabeza', .65, .92); P = s.n('patas', .3, .4); z = -.8 + P + G * .45; o = s.on * .03
    l = [tubo([(-.98, o * 2, z - .22, .02), (-.7, -o, z - .08, G * .32), (-.34, 0, z, G * .92), (0, 0, z + .01, G), (.24, 0, z + .13, G * .62), (.38, 0, z + N * .55, .1), (.5 + o, 0, z + N * .95, .085)], ay=.95), bola(.56 + o, 0, z + N, .12, .095, .09), bola(.68 + o, 0, z + N - .03, .09, .075, .06)]
    for d in (-1, 1):
        for x, f in ((-.28, 0), (.12, 3)): l += pata(s, x, d * G * .58, z - .06, P + G * .35, .1, TAU * s.t + f + (3.1 if d > 0 else 0), .01, 3, pie=1.1)
    s.funde(l, voxel=.022, suave=4); s.lomo([(x, z + G * (.97 - abs(x + .12) * .3)) for x in (-.5, -.3, -.12, .06)]); s.adorno(.54 + o, z + N + .07, .5); s.ojos(.6 + o, z + N + .045, .085, .056); boca(s, [(.62 + o, -.085, z + N - .05), (.76 + o, 0, z + N - .05)], .01)
def bestia(s, hoc=.1, cu=0, pelo='pelo', ore=1, gor=1, trompa=False):
    s.pitch = 16; s.giro = -30; s.piel = pelo; L = s.n('largo', .36, .5); G = s.n('grosor', .19, .3) * gor; P = s.n('patas', .28, .52); K = s.n('cabeza', .17, .25); Q = s.n('cola', .15, .5); b = sin(TAU * s.t * 2) * .012; z = -.8 + P + G * .55 + b; w = .06 + G * .18; hx = L + K * .75 + .06; hz = z + G * .72 + K * .35 + cu
    l = [tubo([(-L - .04, 0, z, G * .6), (-L * .6, 0, z + .02, G), (0, 0, z, G * .92), (L * .6, 0, z + .03, G * 1.02), (L + .02, 0, z + G * .45, G * .66), (hx - .04, 0, hz - .04, K * .66)], seg=20, ay=.92), bola(hx, 0, hz, K, K * .88, K * .9), bola(hx + K * (.85 + hoc), 0, hz - K * .25, K * .62, K * .5, K * .45)]
    for d in (-1, 1):
        for x, f in ((-L + .1, 0), (L - .1, 3.1)): l += [bola(x, d * G * .45, z - G * .2, G * .6, G * .45, G * .7)] + pata(s, x, d * G * .56, z - G * .3, P + G * .25, w, TAU * s.t + f + (3.1 if d > 0 else 0), -.04 if f == 0 else .02, 3 if trompa else 0, pie=1.15)
        if ore: l.append(tubo([(hx - K * .2, d * K * .55, hz + K * .6, K * .3), (hx - K * .3, d * K * .72, hz + K * 1.2, K * .17), (hx - K * .32, d * K * .78, hz + K * 1.5, .012)]))
    if trompa: l.append(tubo([(hx + K * .8, 0, hz - K * .1, K * .45), (hx + K * 1.55, 0, hz - K * .8, K * .32), (hx + K * 1.6, 0, hz - K * 1.9, K * .22), (hx + K * 1.95 + s.on * .03, 0, hz - K * 2.5, K * .17)]))
    s.funde(l, voxel=.022, suave=4); s.pon(tubo([(-L - .04, 0, z + G * .4, .045), (-L - Q * .55, s.on * .05, z + G * .35, .04), (-L - Q * .85, s.on * .1, z - Q * .35, .05), (-L - Q * .9, s.on * .12, z - Q * .55, .015)]), 'c1')
    s.lomo([(k * L, z + G * (.98 - k * k * .1)) for k in (-.8, -.45, -.1, .25, .6)])
    if s.g['adorno'] == 'melena':
        for i in range(34): a = i * 2.39996; r = K * (.75 + .8 * math.sqrt(i / 34)); s.pon(tubo([(hx - K * .35, cos(a) * r * .55, hz + sin(a) * r * .55, K * .28), (hx - K * .6 - r * .3, cos(a) * r * 1.05, hz + sin(a) * r * 1.1 - .03, .012)], seg=7, sub=2), 'c3')
    if s.g['adorno'] == 'colmillos' and trompa:
        for d in (-1, 1): s.pon(tubo([(hx + K * .75, d * K * .42, hz - K * .5, .05), (hx + K * 1.4, d * K * .62, hz - K * 1.3, .042), (hx + K * 2.1, d * K * .55, hz - K * 1.1, .01)]), 'hueso')
    else: s.adorno(hx - K * .05, hz + K * .72, .8)
    if not trompa: s.pon(bola(hx + K * (1.42 + hoc), 0, hz - K * .12, K * .16, K * .2, K * .13), 'negro'); boca(s, [(hx + K * (.7 + hoc), -K * .48, hz - K * .46), (hx + K * (1.3 + hoc), -K * .24, hz - K * .43), (hx + K * (1.46 + hoc), 0, hz - K * .32)], .011)
    s.ojos(hx + K * .52, hz + K * .24, K * .64, .066); return hx, hz, K
@forma
def cuadrupedo(s): bestia(s)
@forma
def coloso(s):
    tr = s.g['adorno'] == 'colmillos'; hx, hz, K = bestia(s, .12, -.04, 'pelo', not tr, 1.22, tr)
    if tr:
        for d in (-1, 1): s.pon(mueve(bola(0, 0, 0, K * .62, .04, K * .85), (hx - K * .55, d * K * 1.05, hz), ((0, 0, 1), d * .75)), 'c1')
@forma
def ave(s):
    s.pitch = 18; s.giro = -28; s.piel = 'pelo'; G = s.n('grosor', .2, .3); L = s.n('largo', .32, .44); A = s.n('patas', .55, .85); Q = s.n('cola', .25, .5); K = s.n('cabeza', .15, .21); f = s.on
    s.funde([tubo([(-L - .1, 0, .02, G * .3), (-L * .4, 0, -.02, G * .9), (.08, 0, -.02, G), (L * .75, 0, .08, G * .74), (L + .12, 0, .2, K * .85)], ay=.95), bola(L + .15, 0, .23, K)], voxel=.022, suave=4); hx, hz = L + .15, .23
    for i in range(5): s.pon(mueve(lamina([(0, .04), (-Q * .6, .075), (-Q - .12, .05), (-Q - .16, 0), (-Q * .6, -.05), (0, -.04)], 0, .018, 3), (-L * .85, 0, .02), ((0, 0, 1), (i - 2) * .2)), 'c3' if i % 2 else 'c1')
    for d in (-1, 1):
        al = .15 + f * .75
        for i in range(9):
            q = i / 8; l = A * (.45 + .55 * q); b = np.array((.22 - q * .34, d * (G * .7 + q * A * .5 * cos(al)), .1 + q * A * .5 * sin(al))); u = np.array((-.55 - .25 * (1 - q), d * cos(al * 1.15) * (.25 + q * .8), sin(al * 1.15) * (.25 + q * .8))); u /= np.linalg.norm(u); s.pon(tubo([(*b, .045), (*(b + u * l * .55), .062), (*(b + u * l), .014)], seg=8, sub=4), 'c3' if q > .55 else 'c1')
        s.funde([tubo([(.2, d * G * .55, .08, .1), (.12, d * (G * .7 + A * .28 * cos(al)), .12 + A * .28 * sin(al), .08), (-.08, d * (G * .7 + A * .52 * cos(al)), .12 + A * .52 * sin(al), .045)])], 'c1', .022, 3); s.pon(tubo([(-.08, d * .08, -G * .85, .025), (-.16, d * .08, -G - .22, .018)], seg=6), 'hueso')
    s.pon(tubo([(hx + K * .7, 0, hz - .01, K * .42), (hx + K * 1.35, 0, hz - .03, K * .24), (hx + K * 1.9, 0, hz - .1, .012)]), 'c2'); s.ojos(hx + K * .42, hz + K * .25, K * .72, .068); s.adorno(hx, hz + K * .75, .75)
@forma
def ballena(s):
    s.pitch = 12; s.giro = -26; s.piel = 'liso'; G = s.n('grosor', .25, .38); L = s.n('largo', .52, .66); o = s.on * .09
    v, f = lamina([(0, .06), (-.12, .3), (-.32, .42), (-.24, .12), (-.2, 0), (-.24, -.12), (-.32, -.42), (-.12, -.3), (0, -.06)], 0, .035); s.pon((v[:, [0, 2, 1]] + np.array((-L - .1, 0, o)), [q[::-1] for q in f]), 'c1')
    s.funde([tubo([(-L - .14, 0, o, .045), (-L * .6, 0, o * .4, G * .45), (-.1, 0, 0, G * .95), (L * .5, 0, 0, G), (L + .12, 0, -.02, G * .7)], seg=24, ay=.92)], voxel=.026)
    if s.g['adorno'] != 'ninguno': s.pon(lamina([(-.32, G * .72), (-.38, G + .16), (-.36, G + .24), (-.2, G + .12), (-.05, G * .85)], 0, .035), 'c3')
    for d in (-1, 1): s.pon(mueve(lamina([(0, .08), (-.16, .05), (-.4, -.1), (-.42, -.18), (-.2, -.12), (0, -.08)], 0, .035), (.2, d * G * .85, -G * .4), ((1, .3, 0), d * (.8 + s.on * .15))), 'c1')
    for i in range(5):
        for d in (-1, 1): a = .3 + i * .2; s.pon(tubo([(L + .1 - .02 * i, d * G * .8 * cos(a), -G * .72 * sin(a) - .03, .011), (L * .4, d * G * .97 * cos(a), -G * 1.0 * sin(a), .012), (0, d * G * .97 * cos(a), -G * .98 * sin(a), .008)], seg=5, sub=3), 'c3')
    boca(s, [(L * .5, -G * .93, -.02), (L * .85, -G * .8, .03), (L + .12 + G * .6, 0, .06), (L * .85, G * .8, .03)], .014); s.ojos(L * .55, G * .16, G * .9, .07)
@forma
def primate(s):
    s.pitch = 12; s.giro = -30; s.piel = 'pelo'; G = s.n('grosor', .2, .28); K = s.n('cabeza', .22, .28); P = s.n('patas', .32, .44); Q = s.n('cola', 0, .8); z = -.8 + P + G * .5; o = s.on * .05; hx = .06; hz = z + G * 2.35 + K * .5
    l = [tubo([(0, 0, z, G * .85), (0, 0, z + G * .8, G), (.03, 0, z + G * 1.7, G * .88), (.05, 0, z + G * 2.2, G * .5)], ay=1.1), bola(hx, 0, hz, K, K * .95, K * .95)]
    for d in (-1, 1): f = TAU * s.t + (3.1 if d > 0 else 0); l += pata(s, 0, d * G * .55, z - .02, P + G * .3, .08, f, .05, pie=1.4); l += [tubo([(.03, d * G * .9, z + G * 1.7, .085), (-.04 + sin(f) * .05, d * (G + .16), z + G * .7, .065), (.12 - sin(f) * .1, d * (G + .12), z - .06, .055)]), bola(.14 - sin(f) * .11, d * (G + .12), z - .11, .075), bola(hx - .03, d * K * 1.0, hz, K * .3, K * .12, K * .34)]
    if Q > .2: l.append(tubo([(-G * .6, 0, z, .05), (-G - Q * .35, 0, z - .02, .045), (-G - Q * .6, 0, z + .28 + o, .04), (-G - Q * .35, 0, z + .5 + o, .035), (-G - Q * .15, 0, z + .4 + o, .025)]))
    s.funde(l, voxel=.022, suave=4); s.funde([bola(hx + K * .52, 0, hz - K * .02, K * .56, K * .74, K * .66), bola(hx + K * .82, 0, hz - K * .38, K * .42, K * .5, K * .36)], 'c2', .02, 4); s.funde([bola(G * .5, 0, z + G * .9, G * .62, G * .75, G * .85)], 'c2', .024)
    if s.g['adorno'] == 'melena':
        for i in range(30): a = i * 2.39996; r = K * (.7 + .75 * math.sqrt(i / 30)); s.pon(tubo([(hx - K * .2, cos(a) * r * .6, hz + sin(a) * r * .6, K * .26), (hx - K * .5, cos(a) * r * 1.2, hz + sin(a) * r * 1.2, .012)], seg=7, sub=2), 'c3')
    else: s.adorno(hx, hz + K * .8, .75)
    s.ojos(hx + K * .88, hz + K * .14, K * .34, .075, (.85, -.35, .05)); boca(s, [(hx + K * 1.08, -K * .28, hz - K * .45), (hx + K * 1.22, 0, hz - K * .5), (hx + K * 1.08, K * .28, hz - K * .45)], .013)
    for d in (-1, 1): s.pon(bola(hx + K * 1.2, d * K * .09, hz - K * .22, .015, seg=8), 'negro')
