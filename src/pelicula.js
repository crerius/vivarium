// La película del planeta. El álbum guarda, cada cierto tiempo, dónde estaba cada placa, el clima y cuánta vegetación había;
// con eso se vuelve a calcular el mapa de cualquier época, también entre dos fotos.
import { Mundo, MW, MH, NP } from './mundo.js';

const TOPE = 150, vuelta = (d) => ((d + MW * 1.5) % MW) - MW / 2, mod = (a, n) => ((a % n) + n) % n;
const codifica = (a) => (a.some((v) => v > 0.03) ? Array.from(a, (v) => String.fromCharCode(48 + Math.round(Math.min(1, Math.max(0, v)) * 40))).join('') : '');
const descodifica = (s, o) => { for (let i = 0; i < NP; i++) o[i] = s ? (s.charCodeAt(i) - 48) / 40 : 0; return o; };

export function instante(v, ev) {
  const m = v.mundo, k = v.clima, n1 = (x) => +x.toFixed(1); let pl = 0; for (const x of v.plancton) pl += x / NP;
  return { t: +v.t.toFixed(3), c: m.cratones.flatMap((c) => [n1(c.x), n1(c.y)]), h: m.calientes.map((c) => n1(c.x)), m: m.marcas.map((q) => [q.tipo === 'crater' ? 0 : 1, n1(q.x), n1(q.y), n1(q.r), n1(q.edad)]), k: [n1(k.dT), +(k.mar || 0).toFixed(3), +(k.hum || 0).toFixed(3)], v: codifica(v.verde), p: +pl.toFixed(2), n: v.sp.length, ...(ev && { ev }) };
}
// Al llenarse, el álbum suelta una de cada dos fotos, salvo las de los cataclismos
export const aclara = (A) => { if (A.length <= TOPE) return A; const B = A.filter((a, i) => i % 2 === 0 || a.ev); return B.length <= TOPE * 0.8 ? B : A.filter((_, i) => i % 2 === 0); };

export class Pelicula {
  constructor(v) {
    this.v = v; this.A = [...v.album.filter((a) => a.t < v.t), instante(v)]; this.ini = this.A[0].t; this.fin = v.t; const c = (l) => l.map((o) => ({ ...o }));
    this.m = new Mundo(v.semilla, { tipo: v.mundo.tipo, cratones: c(v.mundo.cratones), calientes: c(v.mundo.calientes), marcas: [] });
    this.img = new ImageData(MW, MH); this.cv = document.createElement('canvas'); this.cv.width = MW; this.cv.height = MH; this.x = this.cv.getContext('2d');
    this.a = new Float32Array(NP); this.b = new Float32Array(NP); this.verde = new Float32Array(NP); this.pl = new Float32Array(NP);
    this.seres = [...v.todas.values()].filter((s) => s.pico > 0); this.sucesos = v.cronica.filter((c) => c.tipo === 'cataclismo' || c.tipo === 'era' || c.tipo === 'origen' || c.tipo === 'fin');
  }
  // Calcula el mapa del momento t y lo pinta en el lienzo
  pinta(t, cv) {
    const { A, m } = this; let i = 0; while (i < A.length - 2 && A[i + 1].t <= t) i++; const a = A[i], b = A[Math.min(i + 1, A.length - 1)], f = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 0, mez = (x, y) => x + (y - x) * f;
    m.cratones.forEach((c, j) => { c.x = mod(a.c[j * 2] + vuelta(b.c[j * 2] - a.c[j * 2]) * f, MW); c.y = mez(a.c[j * 2 + 1], b.c[j * 2 + 1]); }); m.calientes.forEach((h, j) => { h.x = mod(a.h[j] + vuelta(b.h[j] - a.h[j]) * f, MW); });
    m.marcas = a.m.map(([q, x, y, r, e]) => ({ tipo: q ? 'volcan' : 'crater', x, y, r, edad: e + Math.max(0, t - a.t), c: -1 })).filter((q) => q.edad < 90); m.calcular({ dT: mez(a.k[0], b.k[0]), mar: mez(a.k[1], b.k[1]), hum: mez(a.k[2], b.k[2]) });
    descodifica(a.v, this.a); descodifica(b.v, this.b); for (let p = 0; p < NP; p++) this.verde[p] = mez(this.a[p], this.b[p]); this.pl.fill(mez(a.p, b.p));
    const humo = (q) => (q.ev === 'meteorito' || q.ev === 'supervolcan' ? 0.75 : 0); m.pintar(this.img.data, this.verde, this.pl, mez(humo(a), humo(b))); this.x.putImageData(this.img, 0, 0);
    const c = cv.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(this.cv, 0, 0, cv.width, cv.height); return Math.round(mez(a.n, b.n));
  }
  // Los seres más representativos que vivían en ese momento, sin repetir forma
  vivian(t, n = 5) {
    const l = this.seres.filter((s) => s.nace <= t && (s.muere === null || s.muere > t)).sort((x, y) => y.nivel - x.nivel || (y.base >= 0) - (x.base >= 0) || y.pico - x.pico), f = new Set(), r = []; for (const s of l) if (!f.has(s.forma)) { f.add(s.forma); r.push(s); if (r.length === n) break; } return r;
  }
  suceso(t) { let r = null; for (const e of this.sucesos) if (e.t <= t) r = e; else break; return r; }
}
