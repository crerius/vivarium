# blender -b --python render.py -- modelos.json carpeta cuadros px parte partes [forma,forma]
import sys, json, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taller import *; import cuerpos
a = sys.argv[sys.argv.index('--') + 1:]; mods = json.load(open(a[0])); out = a[1]; nc, px, parte, partes = map(int, a[2:6])
if len(a) > 6: mods = [m for m in mods if m['forma'] in a[6].split(',')]
s = escena(px, 22); t0 = time.time(); fo = s.node_tree.nodes['salida']; s.render.filepath = out + '/_x%d' % parte; n = 0
for k in range(nc): # primero el cuadro 0 de todos: así se puede revisar pronto
    for i, m in enumerate(mods):
        if i % partes != parte: continue
        d = f'{out}/{m["id"]}'; os.makedirs(d, exist_ok=True)
        if os.path.exists(f'{d}/{k}_d0001.png'): continue
        try:
            ser = Ser(m['look'], k / nc if nc > 1 else .15); cuerpos.C[m['forma']](ser); construye(ser); fo.base_path = d
            for q in fo.file_slots: q.path = f'{k}_{q.path[-1] if q.path[-1] in "abcd" else q.path}'
            s.frame_set(1); bpy.ops.render.render(); n += 1
        except Exception as e: import traceback; print('FALLO', m['id'], traceback.format_exc()[-500:])
        limpia()
print('LISTO', parte, n, 'cuadros', round(time.time() - t0), 's')
