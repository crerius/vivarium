#!/usr/bin/env python3
"""Prepara los audios del juego: python3 herramientas/audio.py <carpeta con mp3> src/sonidos
Recorta silencios, iguala el volumen, cierra los bucles y comprime a Opus. Necesita ffmpeg y numpy."""
import glob, os, subprocess, sys
import numpy as np

SR = 48000
# prefijo: (volumen objetivo en dB, canales, kbps, recorta silencio)
TIPOS = {'amb': (-24, 2, 56, False), 'ev': (-15, 2, 64, True), 'ui': (-19, 1, 56, True),
         'vz': (-20, 1, 48, True), 'na': (-17, 1, 40, True), 'es': (-17, 1, 26, True), 'mus': (-19, 2, 72, False)}


def lee(f, filtro):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', filtro, '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)


def fuerza(x):
    """Volumen percibido aproximado: media de las ventanas de 0,4 s que más suenan."""
    n = int(.4 * SR); m = x.mean(1); v = [np.mean(m[i:i + n] ** 2) for i in range(0, max(1, len(m) - n), n // 2)] or [np.mean(m ** 2)]
    v = np.sort(v)[::-1]; return 10 * np.log10(np.mean(v[:max(1, len(v) // 3)]) + 1e-12)


def limita(x, techo=.89):
    a = np.abs(x); b = techo * .8; y = np.where(a > b, b + (techo - b) * np.tanh((a - b) / (techo - b)), a); return np.sign(x) * y


def main(origen, destino):
    os.makedirs(destino, exist_ok=True); total = 0
    for f in sorted(glob.glob(origen + '/*.mp3') + glob.glob(origen + '/*.wav')):
        n = os.path.basename(f)[:-4]; obj, can, kbps, corta = TIPOS[n.split('-')[0]]
        x = lee(f, 'highpass=f=%d' % (70 if n[:2] in ('na', 'es', 'vz', 'ui') else 32))
        if corta:
            m = np.abs(x).max(1); hay = np.where(m > m.max() * .012)[0]; x = x[max(0, hay[0] - 240):hay[-1] + int(.05 * SR)]
            c = min(len(x) // 3, int((.9 if n[:2] == 'ev' else .06) * SR)); x[-c:] *= np.linspace(1, 0, c)[:, None] ** 1.5; x[:96] *= np.linspace(0, 1, 96)[:, None]
        if n.startswith('amb'):  # bucle: funde el final con el principio
            c = int(1.2 * SR); t = np.linspace(0, np.pi / 2, c)[:, None]; x = np.concatenate([x[:c] * np.sin(t) + x[-c:] * np.cos(t), x[c:-c]])
        x = limita(x * 10 ** ((obj - fuerza(x)) / 20)); y = x if can == 2 else x.mean(1, keepdims=True); s = f'{destino}/{n}.ogg'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(can), '-i', '-', '-c:a', 'libopus', '-b:a', f'{kbps}k', '-map_metadata', '-1', s], input=y.astype(np.float32).tobytes(), check=True)
        total += os.path.getsize(s); print(f'{n:16s} {len(y) / SR:6.2f} s  pico {np.abs(y).max():.2f}  {os.path.getsize(s) // 1024:4d} KB')
    print(f'Total {total / 1048576:.1f} MB')


main(sys.argv[1], sys.argv[2])
