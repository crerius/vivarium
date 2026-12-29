# Reduce los pases renderizados y los guarda como tiras WebP: empacar.py carpeta_render salida
# Tira: 8 columnas (cuadros) × 7 filas: luz, brillo, alfa, color2, color3, fijo, patrones (2×2: rayas, manchas, puntos, bandas)
import sys, json, os, numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
AQ = os.path.dirname(os.path.abspath(__file__)); R, O = sys.argv[1:3]; NC = 8; BORR = 'BORRADOR' in os.environ; T = 192; CAL = int(os.environ.get('CALIDAD', 62))
def lee(p): i = Image.open(p).convert('RGB'); return np.asarray(i, dtype=np.float32) / 255
def mitad(a): h, w = a.shape[:2]; k = h // T; return a.reshape(T, k, T, k, -1).mean((1, 3))
def borroso(a, s): # tres medias móviles ≈ gaussiana
    r = max(1, round(s)); 
    for _ in range(3):
        for e in (0, 1): c = np.cumsum(np.pad(a, [(r + 1, r) if k == e else (0, 0) for k in range(3)]), e, dtype=np.float64); n = a.shape[e]; a = ((c[2 * r + 1:] - c[:n]) if e == 0 else (c[:, 2 * r + 1:] - c[:, :n])).astype(np.float32) / (2 * r + 1)
    return a
def modelo(m):
    d = f'{R}/{m["id"]}/'; F = []
    for k in range(NC):
        a, b, c, e = [lee(f'{d}{0 if BORR else k}_{q}0001.png') for q in 'abcd']; al = mitad(a[..., 2:3]); x = mitad(np.concatenate([a[..., :2] ** 2.2, b, c, e[..., :1]], -1))
        p, w = x.copy(), al.copy(); q = np.where(al > .02, x / np.maximum(al, .02), 0); peso = (al > .02).astype(np.float32)
        for s in (1.5, 5, 16): bw = borroso(peso, s); r = borroso(q * peso, s) / np.maximum(bw, 1e-4); lleno = (peso < .5) & (bw > .02); q = np.where(lleno, r, q); peso = np.maximum(peso, lleno)
        q[..., :2] = np.clip(q[..., :2], 0, 1) ** (1 / 2.2); F.append((q, al[..., 0]))
    M = np.max([f[1] for f in F], 0) > .02; ys, xs = np.where(M); x0, x1, y0, y1 = max(0, xs.min() - 2), min(T, xs.max() + 3), max(0, ys.min() - 2), min(T, ys.max() + 3); w, h = ((x1 - x0 + 3) // 4) * 4, ((y1 - y0 + 3) // 4) * 4; x0 = min(x0, T - w); y0 = min(y0, T - h)
    Z = np.zeros((h * 7, w * NC), np.float32); chico = lambda a: a.reshape(h // 2, 2, w // 2, 2).mean((1, 3))
    for k, (q, al) in enumerate(F):
        q = q[y0:y0 + h, x0:x0 + w]; al = al[y0:y0 + h, x0:x0 + w]; X = slice(k * w, k * w + w)
        for j, c in enumerate((q[..., 0], q[..., 1], al, q[..., 2], q[..., 3], q[..., 4])): Z[j * h:j * h + h, X] = c
        a, b, c, e = [chico(q[..., j]) for j in (5, 6, 7, 8)]; Z[6 * h:, X] = np.block([[a, b], [c, e]])
    os.makedirs(O, exist_ok=True); f = f'{O}/{m["id"]}.webp'; Image.fromarray((np.clip(Z, 0, 1) * 255 + .5).astype(np.uint8)).save(f, quality=CAL, method=6); return {**m, 'c': [int(v) for v in (w, h, x0, y0)]}, os.path.getsize(f)
if __name__ == '__main__':
    L = [m for m in json.load(open(AQ + '/../../src/modelos.json')) if all(os.path.exists(f'{R}/{m["id"]}/{k}_d0001.png') for k in range(1 if BORR else NC))]
    with ProcessPoolExecutor(int(os.environ.get('NP', 4))) as ex: S = list(ex.map(modelo, L))
    open(O + '/indice.json', 'w').write('[\n' + ',\n'.join(json.dumps(s[0], separators=(',', ':')) for s in S) + '\n]\n'); print(len(S), 'modelos', sum(s[1] for s in S) // 1024, 'KB')
