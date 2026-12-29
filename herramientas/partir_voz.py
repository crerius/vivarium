#!/usr/bin/env python3
"""Parte grabaciones con varias especies seguidas: python3 herramientas/partir_voz.py <textos.json> <salida> <primera>:<archivo> ...
textos.json es la lista de textos en orden; cada archivo trae 10 especies separadas por silencios largos."""
import json, subprocess, sys
import numpy as np

SR, V = 48000, 480


def tramos(f, n, largos):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', 'highpass=f=70', '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32); m = len(x) // V; e = np.sqrt(np.mean(x[:m * V].reshape(m, V) ** 2, 1)); voz = e > np.percentile(e, 95) * .035
    idx = np.where(voz)[0]; ini, fin = idx[0], idx[-1]; huecos = []; k = ini
    while k < fin:
        if not voz[k]:
            j = k
            while not voz[j]: j += 1
            if j - k > 25: huecos.append((k, j))
            k = j
        else: k += 1
    # Elige los n-1 cortes cuyo reparto de tiempo se parece más al reparto de letras, prefiriendo silencios largos
    T = (fin - ini) / sum(largos); INF = 1e18; H = [(ini, ini)] + huecos + [(fin, fin)]; M = len(H)
    D = np.full((n + 1, M), INF); D[0, 0] = 0; P = np.zeros((n + 1, M), int)
    for i in range(1, n + 1):
        for b in range(1, M):
            for a in range(b):
                if D[i - 1, a] >= INF: continue
                dur = H[b][0] - H[a][1]; esp = largos[i - 1] * T * .92; c = D[i - 1, a] + ((dur - esp) / esp) ** 2 - (0 if b == M - 1 else min(2.5, (H[b][1] - H[b][0]) / 100) * .5)
                if c < D[i, b]: D[i, b] = c; P[i, b] = a
    cor = [M - 1]
    for i in range(n, 0, -1): cor.append(P[i, cor[-1]])
    cor = cor[::-1]; return x, [((H[cor[i]][1]) * V, (H[cor[i + 1]][0]) * V, (H[cor[i + 1]][1] - H[cor[i + 1]][0]) / 100) for i in range(n)]


textos = json.load(open(sys.argv[1])); sal = sys.argv[2]
for a in sys.argv[3:]:
    p, f = a.split(':', 1); p = int(p); t = textos[p:p + 10]; x, tr = tramos(f, len(t), [len(q) for q in t])
    for i, (a0, b0, h) in enumerate(tr):
        d = (b0 - a0) / SR; print(f'{p + i:3d} {d:5.1f} s  {len(t[i]) / d:4.1f} letras/s  silencio {h:.2f}  {t[i][:28]}')
        y = np.concatenate([np.zeros(960), x[max(0, a0 - 1440):b0 + 4800], np.zeros(960)]).astype(np.float32)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', f'{sal}/es-{p + i}.wav'], input=y.tobytes(), check=True)
