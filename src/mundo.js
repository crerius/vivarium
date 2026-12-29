// El planeta: relieve con continentes que derivan, clima y ecosistemas.
import { Azar, fbm } from './azar.js';

export const PW = 36, PH = 24, NP = PW * PH;       // parcelas (ecología)
export const CEL = 8, MW = PW * CEL, MH = PH * CEL; // celdas (relieve)
const NC = MW * MH, LC = 112; // lado del mapa local de cada cratón

export const BIOMAS = [
  { id: 'abismo', nombre: 'Abismo', agua: 1, prod: 0.06, quim: 0.28, color: [18, 52, 86] },
  { id: 'fumarola', nombre: 'Fumarolas', agua: 1, prod: 0.05, quim: 1.1, color: [92, 52, 74] },
  { id: 'mar', nombre: 'Mar abierto', agua: 1, prod: 0.55, quim: 0.06, color: [33, 98, 132] },
  { id: 'costa', nombre: 'Costa y arrecife', agua: 1, prod: 1.05, quim: 0.06, color: [78, 168, 170] },
  { id: 'pantano', nombre: 'Pantano', agua: 0.5, prod: 0.9, quim: 0.12, color: [74, 112, 82] },
  { id: 'selva', nombre: 'Selva', agua: 0, prod: 1.25, quim: 0.03, color: [40, 116, 62] },
  { id: 'bosque', nombre: 'Bosque templado', agua: 0, prod: 0.95, quim: 0.03, color: [82, 138, 74] },
  { id: 'pradera', nombre: 'Pradera', agua: 0, prod: 0.8, quim: 0.03, color: [158, 172, 84] },
  { id: 'desierto', nombre: 'Desierto', agua: 0, prod: 0.22, quim: 0.05, color: [221, 184, 118] },
  { id: 'tundra', nombre: 'Tundra', agua: 0, prod: 0.32, quim: 0.04, color: [146, 156, 138] },
  { id: 'montana', nombre: 'Montaña', agua: 0, prod: 0.32, quim: 0.06, color: [134, 122, 118] },
  { id: 'hielo', nombre: 'Hielo', agua: 0.5, prod: 0.07, quim: 0.04, color: [226, 238, 242] },
  { id: 'volcan', nombre: 'Tierra volcánica', agua: 0, prod: 0.16, quim: 0.7, color: [84, 58, 60] },
];
export const IB = Object.fromEntries(BIOMAS.map((b, i) => [b.id, i]));
const ARENA = [222, 200, 150];
const YERMO = [[150, 118, 92], [176, 138, 104], [128, 104, 90]];
const { abismo, fumarola, mar, costa, pantano, selva, bosque, pradera, desierto, tundra, montana, hielo, volcan } = IB;

// Tipos de planeta: grandes y chicos (cantidad y radio de los continentes), altura del fondo, temperatura, humedad y focos volcánicos
export const PLANETAS = {
  variado: { nombre: 'Variado', d: 'Un poco de todo: varios continentes y todos los climas.', g: [4, 40, 54], c: [5, 19, 32], fondo: 0, dT: 0, hum: 0, vol: 13 },
  pangea: { nombre: 'Supercontinente', d: 'Toda la tierra empieza unida y se irá partiendo.', g: [6, 38, 50], c: [2, 16, 24], fondo: -0.05, dT: 1, hum: -0.02, vol: 11, junto: 0.4 },
  islas: { nombre: 'Archipiélago', d: 'Cientos de costas y linajes aislados en cada isla.', g: [0, 0, 0], c: [17, 13, 23], fondo: 0.05, dT: 2, hum: 0.08, vol: 18 },
  oceano: { nombre: 'Mundo oceánico', d: 'Casi todo es mar. Salir del agua será una hazaña.', g: [1, 28, 34], c: [5, 14, 21], fondo: -0.04, dT: 1, hum: 0.06, vol: 17 },
  helado: { nombre: 'Mundo helado', d: 'Hielo hasta media latitud y un cinturón verde estrecho.', g: [4, 38, 50], c: [5, 18, 30], fondo: 0, dT: -9, hum: 0, vol: 17 },
  ardiente: { nombre: 'Mundo ardiente', d: 'Desiertos enormes, volcanes y mares calientes.', g: [5, 40, 54], c: [5, 20, 32], fondo: 0.02, dT: 7, hum: -0.14, vol: 26 },
};

export class Mundo {
  constructor(semilla, guardado, tipo = 'variado') {
    this.tipo = PLANETAS[guardado?.tipo ?? tipo] ? guardado?.tipo ?? tipo : 'variado'; const T = PLANETAS[this.tipo], cuantos = T.g[0] + T.c[0];
    this.semilla = semilla >>> 0;
    const r = new Azar(this.semilla ^ 0x9e3779b9);
    if (guardado) Object.assign(this, guardado);
    else {
      this.cratones = Array.from({ length: cuantos }, (_, i) => ({
        x: T.junto ? (MW * (0.5 + r.entre(-T.junto, T.junto) * 0.5) + MW) % MW : ((i + r.entre(-0.4, 0.4)) / cuantos * MW * 2.3) % MW, y: MH * r.entre(0.16, 0.84),
        vx: r.entre(0.1, 0.42) * (r.pasa(0.5) ? 1 : -1), vy: r.entre(-0.13, 0.13), R: i < T.g[0] ? r.entre(T.g[1], T.g[2]) : r.entre(T.c[1], T.c[2]), s: r.ent(1e6),
      }));
      this.calientes = Array.from({ length: T.vol }, () => ({ x: r.entre(0, MW), y: r.entre(MH * 0.08, MH * 0.92), r: r.entre(5, 8.5) }));
      this.marcas = []; // cráteres y volcanes nuevos
    }
    this.locales = this.cratones.map((c) => this.#relieveLocal(c));
    this.fondo = new Float32Array(NC); this.rugoso = new Float32Array(NC);
    for (let y = 0, i = 0; y < MH; y++) for (let x = 0; x < MW; x++, i++) {
      this.fondo[i] = -0.86 + T.fondo + fbm(x / 24, y / 24, this.semilla + 5, 4, MW / 24) * 0.98;
      this.rugoso[i] = fbm(x / 16, y / 16, this.semilla + 99, 4, MW / 16);
    }
    this.alt = new Float32Array(NC); this.bio = new Uint8Array(NC); this.tem = new Float32Array(NC);
    this.pBio = new Uint8Array(NP); this.pTem = new Float32Array(NP); this.pAgua = new Float32Array(NP); this.pAlt = new Float32Array(NP);
    this.version = 0;
  }
  datos() { return { tipo: this.tipo, cratones: this.cratones, calientes: this.calientes, marcas: this.marcas }; }

  #relieveLocal(c) {
    const m = new Float32Array(LC * LC), k = c.R * 1.45;
    for (let y = 0; y < LC; y++) for (let x = 0; x < LC; x++) {
      const u = (x / (LC - 1)) * 2 - 1, v = (y / (LC - 1)) * 2 - 1;
      const def = fbm(u * 2.2 + 9, v * 2.2 + 9, c.s, 5), sierra = 1 - Math.abs(fbm(u * 2 + 40, v * 2 + 40, c.s + 7, 4) * 2 - 1);
      const d = Math.hypot(u, v) * 1.45 + (def - 0.5) * 1.35;
      const f = Math.max(0, Math.min(1, (1.12 - d) / 0.42));
      m[y * LC + x] = f * f * (3 - 2 * f) * (0.72 + (def - 0.5) * 0.34 + Math.max(0, sierra - 0.8) * 1.9);
    }
    c.k = k; return m;
  }

  // Mueve las placas `ma` millones de años
  derivar(ma, r) {
    for (const c of this.cratones) {
      c.x = (((c.x + c.vx * ma) % MW) + MW) % MW; c.y += c.vy * ma;
      if (c.y < MH * 0.14) { c.y = MH * 0.14; c.vy = Math.abs(c.vy); } if (c.y > MH * 0.86) { c.y = MH * 0.86; c.vy = -Math.abs(c.vy); }
      const q = Math.sqrt(ma) * 0.012; c.vx = Math.max(-0.5, Math.min(0.5, c.vx + r.g() * q)); c.vy = Math.max(-0.18, Math.min(0.18, c.vy + r.g() * q * 0.5));
    }
    for (const h of this.calientes) h.x = (((h.x + 0.06 * ma) % MW) + MW) % MW;
    for (const m of this.marcas) { m.edad += ma; if (m.c >= 0) { const c = this.cratones[m.c]; m.x = (((c.x + m.dx) % MW) + MW) % MW; m.y = c.y + m.dy; } }
    this.marcas = this.marcas.filter((m) => m.edad < 90);
  }
  marcar(tipo, x, y, r) {
    let c = -1, mejor = 1; const w = (d) => ((d + MW * 1.5) % MW) - MW / 2;
    this.cratones.forEach((k, i) => { const d = Math.hypot(w(x - k.x), y - k.y) / k.R; if (d < mejor) { mejor = d; c = i; } });
    this.marcas.push({ tipo, x, y, r, c, dx: c < 0 ? 0 : w(x - this.cratones[c].x), dy: c < 0 ? 0 : y - this.cratones[c].y, edad: 0 });
  }

  // Recalcula relieve, temperatura y ecosistemas. clima: {dT, mar, hum}
  calcular(clima) {
    const { alt, bio, tem } = this;
    const tie = this.tie || (this.tie = new Float32Array(NC)); tie.fill(0);
    this.cratones.forEach((c, i) => {
      const L = this.locales[i], k = c.k, y0 = Math.max(0, Math.ceil(c.y - k)), y1 = Math.min(MH - 1, Math.floor(c.y + k)), e = (LC - 1.001) / (2 * k);
      for (let y = y0; y <= y1; y++) {
        const v = (y - c.y + k) * e, vi = v | 0, fv = v - vi;
        for (let x = Math.ceil(c.x - k), x1 = Math.floor(c.x + k); x <= x1; x++) {
          const u = (x - c.x + k) * e, ui = u | 0, fu = u - ui, p = vi * LC + ui; if (ui < 0) continue;
          const h = (L[p] * (1 - fu) + L[p + 1] * fu) * (1 - fv) + (L[p + LC] * (1 - fu) + L[p + LC + 1] * fu) * fv;
          if (h > 0) { const q = y * MW + (((x % MW) + MW) % MW); tie[q] += h * h; }
        }
      }
    });
    for (let i = 0; i < NC; i++) alt[i] = this.fondo[i] + Math.sqrt(tie[i]) * 1.08;
    const calor = this.calor || (this.calor = new Uint8Array(NC)); calor.fill(0);
    const sello = (x0, y0, r, f) => { for (let y = Math.max(0, Math.floor(y0 - r)); y <= Math.min(MH - 1, y0 + r); y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) { const q = y * MW + (((x % MW) + MW) % MW), d = Math.hypot(x - x0, y - y0) / r + (this.rugoso[q] - 0.5) * 1.5; if (d < 1) f(q, d); } };
    for (const h of this.calientes) sello(h.x, h.y, h.r, (q, d) => { calor[q] = 1; alt[q] += alt[q] < 0 ? (1 - d) * 0.12 : (1 - d) * 0.3; });
    for (const m of this.marcas) {
      const f = 1 - m.edad / 90;
      if (m.tipo === 'crater') sello(m.x, m.y, m.r, (q, d) => { alt[q] += (d > 0.68 ? 0.3 * (1 - d) / 0.32 : -0.42 * (1 - d)) * f; });
      else sello(m.x, m.y, m.r, (q, d) => { alt[q] += (1 - d) * 0.75 * f; if (m.edad < 30) calor[q] = 1; });
    }
    const nm = clima.mar || 0; this.nivelMar = nm;
    // Proximidad del mar por parcela, para la humedad
    const ag = this.pAgua; ag.fill(0);
    for (let y = 0, i = 0; y < MH; y++) for (let x = 0; x < MW; x++, i++) if (alt[i] < nm) ag[((y / CEL) | 0) * PW + ((x / CEL) | 0)] += 1 / (CEL * CEL);
    const hum = this.pHum || (this.pHum = new Float32Array(NP));
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { let s = 0, n = 0; for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const yy = y + j; if (yy < 0 || yy >= PH) continue; s += ag[yy * PW + ((x + k + PW) % PW)]; n++; } hum[y * PW + x] = s / n; }
    const cuenta = new Uint8Array(NP * 13); this.pTem.fill(0); this.pAlt.fill(0);
    for (let y = 0, i = 0; y < MH; y++) {
      const lat = Math.abs((y / (MH - 1)) * 2 - 1), tl = 29 - 47 * lat ** 1.75, banda = 0.24 * Math.cos((lat * Math.PI * 2) / 0.64), py = (y / CEL) | 0;
      for (let x = 0; x < MW; x++, i++) {
        const e = alt[i] - nm, p = py * PW + ((x / CEL) | 0), ru = this.rugoso[i]; let T = tl + clima.dT + (ru - 0.5) * 5, b;
        if (e < 0) {
          const prof = Math.min(1, -e / 0.42);
          if (T < -9 && e > -0.5) b = hielo;
          else if (calor[i] && e < -0.1) { b = fumarola; T = 45 + clima.dT * 0.25; }
          else if (e < -0.43) b = abismo; else if (e < -0.13) b = mar; else b = costa;
          if (b !== fumarola && b !== hielo) T = Math.max(-2, T) * (1 - prof * 0.72) + 4 * prof * 0.72;
        } else {
          T -= Math.max(0, e - 0.3) * 28;
          const h = 0.34 + banda + (ru - 0.5) * 0.95 + hum[p] * 0.42 + (clima.hum || 0);
          if (calor[i]) { b = volcan; T = Math.max(T, 34); }
          else if (T < -11) b = hielo; else if (e > 0.74) b = montana; else if (T < 1.5) b = tundra;
          else if (h > 0.6 && e < 0.26) b = pantano; else if (h < 0.3) b = desierto;
          else if (T > 19 && h > 0.5) b = selva; else if (h > 0.45) b = bosque; else b = pradera;
        }
        bio[i] = b; tem[i] = T; cuenta[p * 13 + b]++; this.pTem[p] += T / 64; this.pAlt[p] += e / 64;
      }
    }
    for (let p = 0; p < NP; p++) {
      let m = 0, mv = -1; for (let b = 0; b < 13; b++) { const v = cuenta[p * 13 + b] * (b === fumarola || b === volcan || b === costa ? 1.7 : 1); if (v > mv) { mv = v; m = b; } }
      this.pBio[p] = m; let s = 0, n = 0; const X = (p % PW) * CEL, Y = ((p / PW) | 0) * CEL;
      for (let y = 0; y < CEL; y += 2) for (let x = 0; x < CEL; x += 2) { const q = (Y + y) * MW + X + x; if (bio[q] === m) { s += tem[q]; n++; } } if (n) this.pTem[p] = s / n;
    }
    this.version++;
  }

  // Datos por celda para el terreno en WebGL: altura, plancton, color del suelo y pesos de bosque, arena, hielo y calor
  campos(o, verde, plancton) {
    const { alt, bio, rugoso } = this, nm = this.nivelMar, lim = (v, m) => (v < 0 ? 0 : v > m ? m : v);
    for (let y = 0, i = 0, q = 0; y < MH; y++) {
      const v = lim((y + 0.5) / CEL - 0.5, PH - 1.001), j = v | 0, g = v - j;
      for (let x = 0; x < MW; x++, i++, q += 12) {
        const u = (x + 0.5) / CEL - 0.5 + PW, ui = u | 0, f = u - ui, a = j * PW + (ui % PW), b2 = j * PW + ((ui + 1) % PW), W = (m) => (m[a] * (1 - f) + m[b2] * f) * (1 - g) + (m[a + PW] * (1 - f) + m[b2 + PW] * f) * g;
        const b = bio[i], e = alt[i] - nm, C = BIOMAS[b].color, agua = e < 0; let vv = agua ? 0 : W(verde); const k = b === desierto ? 0.75 + 0.25 * vv : Math.min(1, vv * 1.25), Y = agua ? ARENA : YERMO[b === montana ? 2 : b === desierto ? 1 : 0], D = agua || b === hielo || b === volcan ? Y : C;
        o[q] = lim((e + 1.2) / 2.8, 0.998); o[q + 1] = rugoso[i] * 255; o[q + 2] = lim(W(plancton), 1) * 255; o[q + 3] = Y[0] + (D[0] - Y[0]) * k; o[q + 4] = Y[1] + (D[1] - Y[1]) * k; o[q + 5] = Y[2] + (D[2] - Y[2]) * k;
        o[q + 6] = b === pantano ? 255 : 0; o[q + 7] = b === selva ? 255 * k : b === bosque ? 205 * k : b === pantano ? 120 * k : b === pradera ? 45 * k : 0; o[q + 8] = b === desierto ? 255 : 0; o[q + 9] = b === hielo ? 255 : b === tundra ? 90 : 0; o[q + 10] = b === volcan || b === fumarola ? 255 : 0;
      }
    }
  }

  // Pinta el mapa en un arreglo RGBA de MW×MH. verde: cobertura vegetal por parcela (0..1)
  pintar(px, verde, plancton, ceniza = 0) {
    const { alt, bio, rugoso } = this, nm = this.nivelMar, muestra = (a, x, y) => {
      const u = Math.max(0, Math.min(PW - 1.001, (x + 0.5) / CEL - 0.5)), v = Math.max(0, Math.min(PH - 1.001, (y + 0.5) / CEL - 0.5)), i = u | 0, j = v | 0, f = u - i, g = v - j, q = j * PW + i;
      return (a[q] * (1 - f) + a[q + 1] * f) * (1 - g) + (a[q + PW] * (1 - f) + a[q + PW + 1] * f) * g;
    };
    for (let y = 0, i = 0; y < MH; y++) for (let x = 0; x < MW; x++, i++) {
      const b = bio[i], C = BIOMAS[b].color, e = alt[i] - nm, ru = rugoso[i]; let r = C[0], g = C[1], z = C[2];
      const L = alt[y * MW + (x ? x - 1 : 0)], U = alt[(y ? y - 1 : 0) * MW + x];
      let s = (alt[i] - L + alt[i] - U);
      if (e < 0 && b !== hielo) {
        const k = muestra(plancton, x, y), d = Math.max(0, Math.min(1, 1 + e / 0.62));
        if (b !== fumarola) { r = 20 + 74 * d ** 3; g = 58 + 118 * d ** 1.6; z = 96 + 82 * d ** 1.1; }
        r += (58 - r) * k * 0.3; g += (150 - g) * k * 0.3; z += (112 - z) * k * 0.3; s *= 0.5;
        if (e > -0.022) { r += 60; g += 52; z += 34; }
      } else if (b !== hielo && b !== volcan) {
        const v = b === desierto ? 0.75 + 0.25 * muestra(verde, x, y) : Math.min(1, muestra(verde, x, y) * 1.25), Y = YERMO[b === montana ? 2 : b === desierto ? 1 : 0];
        r = Y[0] + (r - Y[0]) * v; g = Y[1] + (g - Y[1]) * v; z = Y[2] + (z - Y[2]) * v;
        if (b === montana && e > 0.9) { const n = Math.min(1, (e - 0.9) * 5); r += (240 - r) * n; g += (244 - g) * n; z += (246 - z) * n; }
        if (e < 0.03) { r += (232 - r) * 0.5; g += (208 - g) * 0.5; z += (158 - z) * 0.5; }
      } else if (b === volcan && ru > 0.6) { r = 214; g = 92; z = 44; } else if (b === fumarola && ru > 0.6) { r = 170; g = 84; z = 66; }
      const k = 1 + Math.max(-0.3, Math.min(0.32, s * 2.6)) + (ru - 0.5) * 0.14, q = i * 4, o = 1 - ceniza * 0.55, m = ceniza * 34;
      px[q] = r * k * o + m; px[q + 1] = g * k * o + m * 0.9; px[q + 2] = z * k * o + m * 0.9; px[q + 3] = 255;
    }
  }
}
