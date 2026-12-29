// El mapa vivo: cámara, terreno, individuos y efectos.
import { MW, MH, PW, PH, NP, CEL, BIOMAS, IB } from './mundo.js';
import { FIJAS } from './formas.js';
import { cuadro, preparado, CUADROS as FR, PROPS } from './modelos3d.js';
import { Relieve } from './relieve.js';
import { fbm } from './azar.js';
import { REGLAS } from './catalogo.js';
import { claseTam } from './vida.js';
import { CATACLISMOS, envolvente } from './cataclismos.js';

const TAU = Math.PI * 2, mod = (a, n) => ((a % n) + n) % n, az = (a, b) => a + Math.random() * (b - a);
const MICRO = new Set(['coco', 'bacilo', 'espiral', 'filamento', 'ameba', 'flagelado', 'ciliado', 'diatomea', 'volvox']);
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Accidente de cada ecosistema: modelo, frecuencia, tamaño y humo
const UTIL = { montana: ['monte1', 0.3, 12], volcan: ['volcan', 0.34, 9.5, 0.42], fumarola: ['fumarola', 0.4, 5, 0.3], hielo: ['iceberg', 0.22, 5], desierto: ['rocas', 0.13, 3.6], tundra: ['piedras', 0.16, 3.2], pantano: ['juncos', 0.42, 3.4] };
const dx0 = (d) => mod(d + MW / 2, MW) - MW / 2;

class Sprites {
  constructor() { this.m = new Map(); this.n = 0; this.cupo = 0; }
  // Devuelve el cuadro pedido; tiñe pocos por fotograma para no trabar
  pide(s, f, px) {
    const g = px > 118; let e = this.m.get(s.id); if (!e) { e = { q: new Array(FR), g }; this.m.set(s.id, e); }
    if (g && !e.g && this.cupo > 0) { this.n -= e.q.filter(Boolean).length; e.a = e.q.find(Boolean); e.q = new Array(FR); e.g = true; }
    e.u = performance.now(); if (e.q[f]) return e.q[f]; const nuevo = !e.a && !e.q.some(Boolean); if ((nuevo ? this.cupoN : this.cupo) > 0 && preparado(s)) { if (nuevo) this.cupoN--; else this.cupo--; const t0 = performance.now(), im = cuadro(s, f, e.g ? 1 : 0.5); if ((this.gasto += performance.now() - t0) > 7) this.cupo = this.cupoN = 0; if (im) { e.q[f] = im; if ((this.n += e.g ? 4 : 1) > 2600) this.#suelta(); return im; } }
    for (let d = 1; d < FR; d++) { const q = e.q[(f - d + FR) % FR]; if (q) return q; } return e.a || null;
  }
  #suelta() { const v = [...this.m].sort((a, b) => a[1].u - b[1].u).slice(0, this.m.size >> 1); for (const [k, i] of v) { this.n -= i.q.filter(Boolean).length * (i.g ? 4 : 1); this.m.delete(k); } }
}

// Sombra de bordes suaves, dibujada una sola vez
let sombra = null;
const SOMBRA = () => { if (sombra) return sombra; sombra = document.createElement('canvas'); sombra.width = sombra.height = 64; const x = sombra.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(8,16,14,1)'); g.addColorStop(0.45, 'rgba(8,16,14,.62)'); g.addColorStop(1, 'rgba(8,16,14,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return sombra; };

// Formas que brillan en la oscuridad y formas que viven en grupo
const BRILLA = { medusa: '120,225,255', calamar: '150,170,255', coco: '130,235,215', espiral: '120,205,255', flagelado: '120,240,230', ciliado: '150,235,255', diatomea: '170,240,170', volvox: '150,250,160', ameba: '130,200,255', filamento: '110,220,190', anemona: '255,150,215', hongo: '130,255,190' };
const GRUPO = new Set(['pez', 'ave', 'cuadrupedo', 'cuellilargo', 'mariposa', 'calamar', 'medusa', 'ballena', 'primate', 'coloso']);
const suav = (x, a, b) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
const halos = new Map(), halo = (col) => { let h = halos.get(col); if (h) return h; h = lienzo(64, 64); const x = h.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${col},.5)`); g.addColorStop(0.3, `rgba(${col},.26)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); halos.set(col, h); return h; };
export const DIA = 260; // segundos que dura un día al mirar de cerca

export class Escena {
  constructor(cv, suelo) {
    try { if (suelo && !/[?&]plano/.test(location.search)) this.rel = new Relieve(suelo); } catch (e) { console.warn('Terreno sencillo:', e.message); }
    this.cv = cv; this.c = cv.getContext('2d'); this.cam = { x: MW / 2, y: MH / 2, z: 6 }; this.dest = null;
    this.cru = lienzo(MW, MH); this.ter = lienzo(MW * 3, MH * 3); this.terAnt = lienzo(MW * 3, MH * 3); this.img = new ImageData(MW, MH); this.ver = -1; this.fundido = 1; this.tPinta = 0;
    this.sp = new Sprites(); this.ag = []; this.part = []; this.ondas = []; this.sel = null; this.sigue = null; this.capa = lienzo(PW, PH); this.tCapa = 0;
    this.sacude = 0; this.destello = null; this.tPob = 0; this.t = 0; this.rotulos = []; this.hora = 0.12; this.noche = 0; this.luz = { noche: 0, ocaso: 0 }; this.diaNoche = true; this.margen = { arriba: 0, abajo: 0, derecha: 0 };
    this.grano = this.#hacerGrano(); this.nubes = this.#hacerNubes(); this.deco = this.#hacerDeco(); this.medir();
  }
  medir() { const d = Math.min(window.devicePixelRatio || 1, 2.5); this.d = d; this.w = this.cv.clientWidth; this.h = this.cv.clientHeight; this.cv.width = this.w * d; this.cv.height = this.h * d; this.zmin = this.h / MH; this.cam.z = Math.max(this.cam.z, this.zmin); this.rel?.medir(this.w, this.h, d); this.#acotar(); }
  poner(vida, centrar) {
    this.v = vida; this.ver = -1; this.ag = []; this.part = []; this.ondas = []; this.sp = new Sprites(); this.sel = null; this.sigue = null; this.fundido = 1;
    if (centrar) { let b = 0, bp = 0; const m = vida.mundo; for (let p = 0; p < NP; p++) { const y = (p / PW) | 0, x = p % PW; if (y < 6 || y > 17) continue; let s = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const q = (y + j) * PW + mod(x + i, PW); if (m.pBio[q] === IB.costa || m.pBio[q] === IB.pantano) s += 2; if (m.pBio[q] === IB.fumarola) s++; } if (s > b) { b = s; bp = p; } } this.cam = { x: (bp % PW + 0.5) * CEL, y: ((bp / PW) | 0) * CEL + 4, z: Math.max(this.zmin * 1.75, 6) }; this.#acotar(); }
  }
  #acotar() { const k = this.cam; k.z = Math.max(this.zmin, Math.min(46, k.z)); const m = this.h / 2 / k.z; k.x = mod(k.x, MW); k.y = Math.max(m, Math.min(MH - m, k.y)); }
  aMundo(px, py) { return [mod(this.cam.x + (px - this.w / 2) / this.cam.z, MW), this.cam.y + (py - this.h / 2) / this.cam.z]; }
  aPant(x, y) { return [this.w / 2 + dx0(x - this.cam.x) * this.cam.z, this.h / 2 + (y - this.cam.y) * this.cam.z]; }
  mover(dx, dy) { this.dest = null; this.sigue = null; this.cam.x -= dx / this.cam.z; this.cam.y -= dy / this.cam.z; this.#acotar(); }
  zoom(f, px, py) { const [a, b] = [(px - this.w / 2), (py - this.h / 2)], z0 = this.cam.z; this.dest = null; const z = Math.max(this.zmin, Math.min(46, z0 * f)); if (!this.sigue) { this.cam.x += a / z0 - a / z; this.cam.y += b / z0 - b / z; } this.cam.z = z; this.#acotar(); }
  ir(x, y, z) { this.dest = { x, y, z: z || Math.max(this.cam.z, this.zmin * 2.4) }; }

  #hacerGrano() { const c = lienzo(256, 256), x = c.getContext('2d'), i = x.createImageData(256, 256); for (let k = 0; k < 65536; k++) { const v = Math.random(), q = k * 4; i.data[q] = i.data[q + 1] = i.data[q + 2] = v > 0.5 ? 255 : 0; i.data[q + 3] = Math.abs(v - 0.5) * 46; } x.putImageData(i, 0, 0); const d = lienzo(512, 512), y = d.getContext('2d'); y.imageSmoothingEnabled = true; y.drawImage(c, 0, 0, 512, 512); y.globalAlpha = 0.7; y.drawImage(c, 0, 0, 128, 128, 0, 0, 512, 512); return d; }
  #hacerNubes() {
    return Array.from({ length: 11 }, (_, n) => {
      const w = 256, h = 144, c = lienzo(w, h), so = lienzo(w, h), x = c.getContext('2d'), i = x.createImageData(w, h), j = x.createImageData(w, h), F = (a, b) => fbm(a / 46 + n * 9, b / 34, 300 + n, 5);
      for (let y = 0, q = 0; y < h; y++) for (let k = 0; k < w; k++, q += 4) { const u = (k / w) * 2 - 1, v = (y / h) * 2 - 1, d = Math.max(0, 1 - Math.hypot(u, v * 1.05)), a = Math.max(0, Math.min(1, (F(k, y) - 0.62 + d * 0.62) * 3.4)) * Math.min(1, d * 5), l = Math.max(0, Math.min(1, 0.62 + (F(k, y) - F(k + 5, y + 6)) * 5)); i.data[q] = 205 + 50 * l; i.data[q + 1] = 216 + 39 * l; i.data[q + 2] = 232 + 23 * l; i.data[q + 3] = a * 235; j.data[q] = 6; j.data[q + 1] = 20; j.data[q + 2] = 34; j.data[q + 3] = a * 105; }
      x.putImageData(i, 0, 0); so.getContext('2d').putImageData(j, 0, 0); return { c, so, x: az(0, MW), y: az(8, MH - 8), v: az(0.4, 1.1), e: az(0.2, 0.42) };
    });
  }
  // Pequeños trazos de cartografía para cada ecosistema
  #hacerDeco() {
    const T = (f) => { const c = lienzo(64, 64), x = c.getContext('2d'); x.translate(32, 32); x.lineWidth = 3; x.lineCap = 'round'; x.lineJoin = 'round'; f(x); return c; }, on = (col, y) => (x) => { x.strokeStyle = col; for (const q of y) { x.beginPath(); x.moveTo(-18 + q, q); x.quadraticCurveTo(-9 + q, q - 8, q, q); x.quadraticCurveTo(9 + q, q + 8, 18 + q, q); x.stroke(); } };
    const mat = (col, n, h) => (x) => { x.strokeStyle = col; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5); x.beginPath(); x.moveTo(a * 14, 10); x.quadraticCurveTo(a * 20, -h / 2, a * 34, 6 - h); x.stroke(); } };
    const pico = (col, nv) => (x) => { x.fillStyle = col; x.strokeStyle = 'rgba(30,20,30,.45)'; x.beginPath(); x.moveTo(-22, 16); x.lineTo(-4, -18); x.lineTo(5, -4); x.lineTo(10, -10); x.lineTo(24, 16); x.closePath(); x.fill(); x.stroke(); if (nv) { x.fillStyle = '#f4f7f7'; x.beginPath(); x.moveTo(-11, -5); x.lineTo(-4, -18); x.lineTo(3, -7); x.lineTo(-3, -3); x.closePath(); x.fill(); } };
    return { abismo: T(on('rgba(150,200,225,.22)', [0])), mar: T(on('rgba(200,235,240,.4)', [-5, 7])), costa: T(on('rgba(235,255,250,.6)', [0])), fumarola: T((x) => { x.fillStyle = 'rgba(40,22,34,.7)'; x.beginPath(); x.moveTo(-10, 16); x.lineTo(-4, -6); x.lineTo(5, -6); x.lineTo(11, 16); x.fill(); x.fillStyle = 'rgba(255,150,90,.55)'; for (const [a, b, r] of [[0, -11, 5], [5, -20, 7], [-3, -26, 5]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } }), pantano: T((x) => { on('rgba(180,220,190,.5)', [8])(x); mat('rgba(40,70,45,.7)', 4, 20)(x); }), selva: T(mat('rgba(18,70,38,.65)', 5, 16)), bosque: T(mat('rgba(35,82,40,.6)', 4, 13)), pradera: T(mat('rgba(100,112,40,.65)', 5, 11)), desierto: T((x) => { x.strokeStyle = 'rgba(160,110,60,.55)'; for (const [a, b] of [[-6, -4], [6, 8]]) { x.beginPath(); x.moveTo(a - 16, b); x.quadraticCurveTo(a, b - 13, a + 16, b); x.stroke(); } }), tundra: T((x) => { x.fillStyle = 'rgba(238,244,244,.65)'; for (const [a, b, r] of [[-9, 4, 7], [6, -4, 5], [9, 9, 4]]) { x.beginPath(); x.ellipse(a, b, r * 1.4, r * 0.7, 0, 0, TAU); x.fill(); } }), montana: T(pico('rgba(112,98,98,.95)', true)), hielo: T((x) => { x.strokeStyle = 'rgba(130,170,190,.55)'; x.beginPath(); x.moveTo(-18, 8); x.lineTo(-5, -5); x.lineTo(6, 3); x.lineTo(18, -9); x.stroke(); }), volcan: T(pico('rgba(52,34,40,.95)', false)) };
  }

  #terreno(ahora) {
    const v = this.v, m = v.mundo; if (this.ver === m.version && ahora - this.tPinta < 900) return; if (ahora - this.tPinta < 140) return;
    this.terAnt.getContext('2d').drawImage(this.ter, 0, 0); let ce = 0; for (const e of v.eventos) if (e.tipo === 'meteorito' || e.tipo === 'supervolcan') ce = Math.max(ce, envolvente((v.t - e.t) / e.dur) * e.fz);
    this.ceniza = ce; if (this.rel && !this.rel.roto) { this.rel.datos(m, v.verde, v.plancton); this.ver = m.version; this.tPinta = ahora; return; }
    m.pintar(this.img.data, v.verde, v.plancton, ce); this.cru.getContext('2d').putImageData(this.img, 0, 0); const x = this.ter.getContext('2d'); x.imageSmoothingQuality = 'high'; x.filter = 'none'; x.drawImage(this.cru, 0, 0, MW * 3, MH * 3); x.filter = 'blur(1.5px)'; x.drawImage(this.cru, 0, 0, MW * 3, MH * 3); x.filter = 'none'; this.fundido = this.ver < 0 ? 1 : 0; this.ver = m.version; this.tPinta = ahora;
  }

  // ——— Individuos ———
  radio(s) { const k = Math.pow(this.cam.z / 6, 0.62); return (9 + Math.pow(Math.max(0, s.tam + 13), 0.95) * 0.98) * k; }
  #cabe(s, x, y) { if (y < 1 || y > MH - 1) return false; const m = this.v.mundo, i = (y | 0) * MW + (mod(x, MW) | 0), b = m.bio[i]; return s.afin[b] > 0.04 || (s.pop && s.pop[this.v.parcela(x, y)] > 0 && BIOMAS[b].agua === BIOMAS[m.pBio[this.v.parcela(x, y)]].agua); }
  #poblar() {
    const v = this.v, k = this.cam, hw = this.w / 2 / k.z + 3, hh = this.h / 2 / k.z + 3, ps = [];
    for (let y = Math.max(0, ((k.y - hh) / CEL) | 0); y <= Math.min(PH - 1, ((k.y + hh) / CEL) | 0); y++) for (let x = Math.floor((k.x - hw) / CEL); x <= Math.floor((k.x + hw) / CEL); x++) ps.push(y * PW + mod(x, PW));
    const area = (this.w * this.h) / 5200, ar = hw * hh, meta = Math.max(this.foco ? 10 : 18, Math.min(170, Math.max(50, area * 1.75)) / Math.max(1, k.z / 9) ** 0.95 * (this.foco ? 0.6 : 1)); let W = 0; const de = new Map();
    for (const s of v.sp) { const q = ps.filter((p) => s.pop[p] > 0); if (!q.length) continue; const w = Math.min(4, Math.sqrt(q.length)) * (s.nivel < 3 && v.era > 3 ? 0.55 : 1) * (s === this.sel ? 3 : 1); de.set(s.id, { s, q, w }); W += w; }
    // Al alejar el mapa, reparte a los individuos por la nueva vista
    if (this.arAnt && ar > this.arAnt * 1.12) { const q = this.arAnt / ar; for (const a of this.ag) if (a !== this.sigue && a !== this.marca && Math.random() > q) a.muere = 1; } this.arAnt = ar;
    const cta = new Map(); for (const a of this.ag) if (!a.muere) cta.set(a.s.id, (cta.get(a.s.id) || 0) + 1);
    for (const a of this.ag) { if (a.muere) continue; const [px, py] = this.aPant(a.x, a.y), d = de.get(a.s.id); if (px < -90 || px > this.w + 90 || py < -90 || py > this.h + 90) { a.fuera = true; continue; } if (a.s.muere !== null) { a.muere = 1; this.#polvo(a, '#d9cfc0', 6); } else if (!d || !(a.s.pop[v.parcela(a.x, a.y)] > 0)) { if (Math.random() < 0.3) a.muere = 1; } else { const n = Math.max(1, Math.round((meta * d.w) / W)); if (cta.get(a.s.id) > n + 2) { a.muere = 1; cta.set(a.s.id, cta.get(a.s.id) - 1); } } }
    if (this.ag.length > meta * 1.25) { let n = Math.ceil((this.ag.length - meta) / 5); for (const a of this.ag) if (n > 0 && !a.muere && a !== this.sigue && a !== this.marca && Math.random() < 0.3) { a.muere = 1; n--; } }
    this.ag = this.ag.filter((a) => !a.fuera); let total = this.ag.length, nuevos = this.ag.length < meta * 0.4 ? 60 : 7;
    const l = [...de.values()].sort(() => Math.random() - 0.5); for (const { s, q, w } of l) { if (total >= meta || nuevos <= 0) break; const n = Math.max(1, Math.round((meta * w) / W)); for (let c = cta.get(s.id) || 0; c < n && nuevos > 0 && total < meta; c++) { const p = q[(Math.random() * q.length) | 0]; const he = GRUPO.has(s.forma) && Math.random() < 0.8 ? this.ag.find((b) => b.s === s && !b.muere) : null; for (let i = 0; i < 7; i++) { const x = he ? he.x + az(-3.5, 3.5) : (p % PW) * CEL + az(0, CEL), y = he ? he.y + az(-2.5, 2.5) : ((p / PW) | 0) * CEL + az(0, CEL); if (this.#cabe(s, x, y)) { this.ag.push(this.#ser(s, x, y)); total++; nuevos--; break; } } } }
  }
  #ser(s, x, y, cria) { return { s, x, y, a: az(0, TAU), v: 0, mira: Math.random() < 0.5 ? 1 : -1, f: Math.random(), ed: cria ? 0 : az(6, 40), vida: az(38, 95), cre: cria ? 0.35 : 1, op: cria ? 1 : 0, muere: 0, hambre: az(0, 12), celo: az(6, 34), obj: null, tObj: 0, come: 0, fija: FIJAS.has(s.forma) }; }
  #polvo(a, col, n) { for (let i = 0; i < n; i++) this.part.push({ x: a.x, y: a.y, vx: az(-1, 1), vy: az(-1.4, 0.3), t: 0, d: az(0.4, 0.9), c: col, r: az(1.4, 3.6) }); }
  #vivir(dt) {
    const L = this.ag, esc = 6 / Math.pow(this.cam.z / 6, 0.4) / 6;
    for (let i = L.length - 1; i >= 0; i--) {
      const a = L[i], s = a.s; a.f = (a.f + dt * (a.fija ? 0.28 : 0.45 + s.vel * 0.7 + a.v * 0.25)) % 1; a.ed += dt; a.cre = Math.min(1, a.cre + dt / 9);
      if (a.muere) { a.op -= dt * 1.4; if (a.op <= 0) L.splice(i, 1); continue; } a.op = Math.min(1, a.op + dt * 1.6); a.come = Math.max(0, a.come - dt); a.hambre += dt; a.celo -= dt;
      if (a.ed > a.vida && a !== this.sigue) { a.muere = 1; continue; }
      const ra = this.radio(s) / this.cam.z;
      if (a.celo < 0 && a.cre >= 1 && L.length < 200) { a.celo = az(16, 50) * (1.3 - s.fert * 0.6); a.parte = 1; if (this.#cabe(s, a.x + ra, a.y)) { L.push(this.#ser(s, a.x + (a.fija ? az(-2, 2) * ra * 1.6 : ra * 0.5), a.y + (a.fija ? az(-1, 1) * ra : ra * 0.3), true)); if (!MICRO.has(s.forma) && !a.fija) this.part.push({ x: a.x, y: a.y - ra, vx: 0, vy: -0.8, t: 0, d: 1.3, cor: 1, r: 5 }); } }
      if (a.parte) a.parte = Math.max(0, a.parte - dt * 1.2); if (a.fija) continue;
      a.tObj -= dt; const cl = claseTam(s.tam);
      if (a.tObj <= 0) {
        a.tObj = az(0.9, 2.6); a.obj = null; a.huye = null; let md = 90;
        for (const b of L) { if (b === a || b.muere || b.s === s) continue; const d2 = dx0(b.x - a.x) ** 2 + (b.y - a.y) ** 2, cb = claseTam(b.s.tam);
          if ((b.s.gremio === 5 || b.s.gremio === 6) && !b.fija && cb >= cl && b.s.tam > s.tam - 0.5 && b.hambre > 7 && d2 < 26) { a.huye = b; a.tObj = 0.7; break; }
          if (a.hambre > 7 && d2 < md) { const g = s.gremio, pres = b.s.gremio > 1 && cb <= cl && b.s.tam < s.tam + 1.2 && (cl === 0 || cb >= cl - 1), pla = b.s.gremio === 0 && (cl > 0 || cb === 0); if ((g === 5 && pres) || (g === 4 && pla) || (g === 6 && (pres || pla)) || (g === 2 && b.fija)) { md = d2; a.obj = b; } } }
        const enTierra = this.noche > 0.7 && !MICRO.has(s.forma) && s.nivel > 4 && !a.huye && BIOMAS[this.v.mundo.bio[(a.y | 0) * MW + (a.x | 0)]].agua < 1; a.duerme = enTierra && (s.id * 7) % 10 < 7;
        if (a.duerme) { a.obj = null; a.tObj = az(2, 4); if (Math.random() < 0.6) this.part.push({ x: a.x + ra * 0.5, y: a.y - ra * 0.7, vx: 0.25, vy: -0.6, t: 0, d: 2.2, z: 1, r: az(10, 15) }); }
        else if (!a.obj && !a.huye) {
          a.a += az(-1.3, 1.3);
          if (GRUPO.has(s.forma)) { let n = 0, X = 0, Y = 0, C = 0, S = 0; for (const b of L) if (b !== a && b.s === s && !b.muere) { const dx = dx0(b.x - a.x), dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 > 260) continue; n++; X += dx; Y += dy; C += Math.cos(b.a); S += Math.sin(b.a); } if (n) { const lejos = Math.hypot(X, Y) / n > ra * 3.2 ? 1.4 : 0.15, R = Math.hypot(X, Y) || 1; a.a = Math.atan2(S / n + (Y / R) * lejos, C / n + (X / R) * lejos) + az(-0.35, 0.35); a.tObj = az(0.6, 1.4); } }
        }
      }
      let vel = (0.35 + s.vel * 1.5) * esc * (a.come > 0 ? 0.1 : a.duerme ? 0.02 : 1) * (0.6 + a.cre * 0.4);
      if (a.huye) { a.a = Math.atan2(a.y - a.huye.y, -dx0(a.huye.x - a.x)); vel *= 2.1; }
      else if (a.obj && !a.obj.muere) { const d = dx0(a.obj.x - a.x), e = a.obj.y - a.y; a.a = Math.atan2(e, d); if (Math.hypot(d, e) < ra * 0.95) { const o = a.obj; if (o.s.gremio > 1 && s.gremio !== 2) { o.muere = 1; this.oir?.(o); o.op = 0.5; this.#polvo(o, o.s.look.c1, 9); } else { this.#polvo(o, o.s.look.c3, 3); if (o.s.gremio === 0 && MICRO.has(o.s.forma)) o.muere = 1; else o.mordido = 1; } a.hambre = az(-9, 0); a.come = 1.3; a.obj = null; } else if (s.gremio >= 5) vel *= 1.75; }
      a.v += (vel - a.v) * Math.min(1, dt * 3); const nx = a.x + Math.cos(a.a) * a.v * dt, ny = a.y + Math.sin(a.a) * a.v * dt * 0.8;
      if (this.#cabe(s, nx, ny)) { a.x = mod(nx, MW); a.y = ny; } else { a.a += Math.PI * az(0.6, 1.4); a.obj = null; a.tObj = az(0.5, 1.5); if (!this.#cabe(s, a.x, a.y)) { a.perdido = (a.perdido || 0) + dt; if (a.perdido > 2.5) a.muere = 1; } }
      const cx = Math.cos(a.a); if (Math.abs(cx) > 0.25) a.mira += (Math.sign(cx) - a.mira) * Math.min(1, dt * 7);
    }
  }
  tocar(px, py) { let m = null, md = 1e9; for (const a of this.ag) { if (a.muere) continue; const [x, y] = this.aPant(a.x, a.y), r = Math.max(20, this.radio(a.s) * 1.05), d = Math.hypot(x - px, y - py); if (d < r && d < md) { md = d; m = a; } } return m; }
  seleccionar(s, a) { this.sel = s; this.tCapa = 0; if (a) this.marca = a; else this.marca = null; }
  seguir(s) { let a = this.ag.find((q) => q.s === s && !q.muere); if (!a && s.pop) { let b = 0, p = -1; for (let i = 0; i < NP; i++) if (s.pop[i] > b) { b = s.pop[i]; p = i; } if (p < 0) return false; let x = (p % PW) * CEL + 4, y = ((p / PW) | 0) * CEL + 4; for (let i = 0; i < 30 && !this.#cabe(s, x, y); i++) { x = (p % PW) * CEL + az(0, 8); y = ((p / PW) | 0) * CEL + az(0, 8); } a = this.#ser(s, x, y); this.ag.push(a); } if (!a) return false; a.vida = 1e9; this.sigue = a; this.marca = a; this.ir(a.x, a.y, Math.max(this.cam.z, 15)); return true; }
  rotular(s) { let b = 0, p = -1; if (!s?.pop) return; for (let i = 0; i < NP; i++) if (s.pop[i] > b) { b = s.pop[i]; p = i; } if (p >= 0) { const x = (p % PW) * CEL + 4, y = ((p / PW) | 0) * CEL + 4; this.rotulos.push({ x, y, t: 0, txt: s.nombre, c: s.look.c1 }); this.ondas.push({ x, y, t: 0, c: '#d7f07a', r: 9, d: 1.8 }); if (this.rotulos.length > 5) this.rotulos.shift(); } }

  efecto(e) {
    const T = e.tipo; if (T === 'meteorito') { this.bola = { x: e.x, y: e.y, t: 0 }; } else if (T === 'supervolcan') { this.sacude = 1.6; this.ondas.push({ x: e.x, y: e.y, t: 0, c: '#ff8a3c', r: 40, d: 2.4 }); for (let i = 0; i < 70; i++) this.part.push({ x: e.x, y: e.y, vx: az(-5, 5), vy: az(-9, -1), g: 5, t: -az(0, 1.2), d: az(1, 2.4), c: Math.random() < 0.5 ? '#ff7a2e' : '#3a2b30', r: az(2, 7) }); }
    else if (T === 'gamma') this.destello = { c: '205,180,255', t: 0, d: 2.2, m: 0.95 }; else if (T === 'panspermia') { this.ondas.push({ x: e.x, y: e.y, t: 0, c: '#b9d65a', r: 14, d: 2 }); this.destello = { c: '200,240,150', t: 0, d: 0.7, m: 0.35 }; } else if (T === 'pandemia') { for (const a of this.ag) if (a.s.forma === e.forma) this.#polvo(a, '#9bdc4a', 8); }
    if (e.x !== undefined && !e.natural) this.ir(e.x, e.y, Math.max(this.zmin * 1.5, this.cam.z * 0.9));
  }

  cuadro(ahora, dt) {
    const { c, d, v } = this, k = this.cam; this.t += dt; this.#terreno(ahora); this.sp.cupo = 3; this.sp.cupoN = 5; this.sp.gasto = 0; this.#horas(dt); this.#tiempo(dt);
    if (this.sigue) { if (this.sigue.muere || !this.ag.includes(this.sigue)) { const s = this.sigue.s; this.sigue = null; if (s.pop) this.seguir(s); } else { const q = Math.min(1, dt * 3); k.x += dx0(this.sigue.x - k.x) * q; k.y += (this.sigue.y + (this.margen.abajo / 2) / k.z - k.y) * q; if (this.dest) { k.z += (this.dest.z - k.z) * q; if (Math.abs(this.dest.z - k.z) < 0.1) this.dest = null; } this.#acotar(); } }
    else if (this.dest) { const q = Math.min(1, dt * 3.2), D = this.dest; k.z += (D.z - k.z) * q; k.x += dx0(D.x - k.x) * q; k.y += (D.y + (this.margen.abajo / 2) / k.z - k.y) * q; const an = k.y; this.#acotar(); if (Math.abs(D.z - k.z) < 0.05 && Math.abs(dx0(D.x - k.x)) < 0.1) this.dest = null; }
    if (ahora - this.tPob > 260) { this.tPob = ahora; this.#poblar(); } this.#vivir(dt);
    c.setTransform(d, 0, 0, d, 0, 0); let sx = 0, sy = 0; if (this.sacude > 0) { this.sacude -= dt; const f = Math.min(1, this.sacude) * 7; sx = az(-f, f); sy = az(-f, f); c.translate(sx, sy); }
    // Terreno (el mundo da la vuelta en horizontal)
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; const w = MW * k.z, h = MH * k.z, y0 = this.h / 2 - k.y * k.z; let x0 = this.w / 2 - k.x * k.z; while (x0 > 0) x0 -= w; this.fundido = Math.min(1, this.fundido + dt * 2.6);
    const gl = this.rel && !this.rel.roto; if (gl) { this.cen = (this.cen || 0) + ((this.ceniza || 0) - (this.cen || 0)) * Math.min(1, dt * 2); this.rel.pintar(k, this.t, dt, this.cen, sx, sy, this.luz); c.clearRect(-20, -20, this.w + 40, this.h + 40); } else for (let x = x0; x < this.w + 10; x += w) { if (this.fundido < 1) { c.drawImage(this.terAnt, x, y0, w + 1, h); c.globalAlpha = this.fundido; } c.drawImage(this.ter, x, y0, w + 1, h); c.globalAlpha = 1; }
    const gs = Math.max(0.9, k.z / 9); if (!gl) { c.save(); c.translate(mod(x0, 512 * gs) - 512 * gs, mod(y0, 512 * gs) - 512 * gs); c.scale(gs, gs); c.globalAlpha = 0.55; c.fillStyle = this.pat || (this.pat = c.createPattern(this.grano, 'repeat')); c.fillRect(0, 0, this.w / gs + 1100, this.h / gs + 1100); c.restore(); }
    this.#adornar(); this.#nublar(0, true); if (this.sel) this.#territorio(ahora);
    this.ag.sort((a, b) => a.y - b.y); const micro = [], rest = []; for (const a of this.ag) (MICRO.has(a.s.forma) ? micro : rest).push(a); for (const a of micro) this.#pinta(a); const pro = this.foco && this.sigue; for (const a of rest) if (a !== pro) this.#pinta(a); if (pro) this.#pinta(pro); this.#anochecer(gl);
    this.#nublar(dt); this.#efectos(dt); this.#clima(); c.setTransform(d, 0, 0, d, 0, 0);
    if (this.agua > 0.02 || this.copos > 0.02) this.#caer(d);
    if (this.destello) { const f = this.destello; f.t += dt; const a = Math.max(0, 1 - f.t / f.d) * f.m; c.fillStyle = `rgba(${f.c},${a})`; c.fillRect(0, 0, this.w, this.h); if (f.t > f.d) this.destello = null; }
  }
  #adornar() {
    const { c } = this, k = this.cam; if (k.z < 5) return; if (this.rel && !this.rel.roto) return this.#paisaje(); const paso = 4, hw = this.w / 2 / k.z + 3, hh = this.h / 2 / k.z + 3, m = this.v.mundo, L = Math.min(30, 9 + k.z * 0.7), alfa = Math.min(1, (k.z - 5) / 4); c.globalAlpha = alfa * 0.85;
    const sal = k.z > 11 ? 1 : 2;
    for (let gy = Math.max(0, Math.floor((k.y - hh) / paso)); gy <= Math.min(MH / paso - 1, (k.y + hh) / paso); gy++) for (let gx = Math.floor((k.x - hw) / paso); gx <= (k.x + hw) / paso; gx++) {
      const wx = mod(gx, MW / paso), n = Math.sin(wx * 91.7 + gy * 47.3) * 9137.7, r = n - Math.floor(n); if (r > 0.55 / sal) continue; const x = wx * paso + r * 5 % paso, y = gy * paso + (r * 17) % paso, i = Math.min(MH - 1, y | 0) * MW + (x | 0), b = m.bio[i]; const id = BIOMAS[b].id;
      if (b >= 4 && b <= 8 && b !== IB.desierto && this.v.verde[this.v.parcela(x, y)] < 0.25) continue; if (b === IB.montana && (r > 0.2 || m.alt[i] < 0.8)) continue; const [px, py] = this.aPant(x, y), l = L * (id === 'montana' || id === 'volcan' ? 2.3 : 1) * (0.8 + r); c.drawImage(this.deco[id], px - l / 2, py - l / 2 + (b < 4 ? Math.sin(this.t * 0.9 + n) * 1.5 : 0), l, l);
    } c.globalAlpha = 1;
  }
  // Picos, volcanes, chimeneas, icebergs y rocas modelados en Blender
  #paisaje() {
    const { c } = this, k = this.cam, m = this.v.mundo, paso = 5, NX = Math.floor(MW / paso), hw = this.w / 2 / k.z + 6, hh = this.h / 2 / k.z + 6, alfa = Math.min(1, (k.z - 5) / 2.5);
    if (!this.props) { this.props = {}; for (const n in PROPS) { const i = new Image(); i.src = PROPS[n]; this.props[n] = i; } }
    for (let gy = Math.max(0, Math.floor((k.y - hh) / paso)); gy <= Math.min(MH / paso - 1, (k.y + hh) / paso); gy++) for (let gx = Math.floor((k.x - hw) / paso); gx <= (k.x + hw) / paso; gx++) {
      const wx = mod(gx, NX), n = Math.sin(wx * 91.7 + gy * 47.3) * 9137.7, r = n - Math.floor(n), r2 = (r * 37.7) % 1, x = (wx + r2) * paso, y = (gy + (r * 91.3) % 1) * paso, i = Math.min(MH - 1, y | 0) * MW + Math.min(MW - 1, x | 0), U = UTIL[BIOMAS[m.bio[i]].id]; if (!U || r > U[1]) continue; const e = m.alt[i] - m.nivelMar; if (U[0] === 'monte1' && e < 0.8) continue; if (U[0] === 'iceberg' && e > -0.06) continue;
      const im = this.props[U[0] === 'monte1' && r2 > 0.5 ? 'monte2' : U[0]]; if (!im.width) continue; const [px, py] = this.aPant(x, y), l = U[2] * k.z ** 0.8 * (0.75 + r2 * 0.5); if (px < -l || px > this.w + l) continue; c.globalAlpha = alfa; c.save(); c.translate(px, py); if ((r * 13) % 1 > 0.5 && U[0] !== 'volcan') c.scale(-1, 1); c.drawImage(im, -l / 2, -l * 0.72 + (U[0] === 'iceberg' ? Math.sin(this.t * 0.8 + n) * 1.2 : 0), l, l); c.restore();
      if (U[3]) for (let j = 0; j < 5; j++) { const q = (this.t * 0.16 + j / 5 + r) % 1, s = Math.sin(q * 5 + n); c.globalAlpha = alfa * U[3] * Math.sin(q * Math.PI); c.fillStyle = U[0] === 'volcan' ? '#6e6466' : '#cfd8d2'; c.beginPath(); c.arc(px + s * l * 0.05 + q * l * 0.12, py - l * (0.42 + q * 0.6), l * (0.04 + q * 0.1), 0, TAU); c.fill(); }
    } c.globalAlpha = 1;
  }
  // La luz del día solo cambia al mirar de cerca: desde lejos el planeta se ve siempre iluminado
  #horas(dt) {
    this.hora = (this.hora + dt / DIA) % 1; const h = this.hora, cerca = this.diaNoche && !this.sel ? suav(this.cam.z / this.zmin, 1.5, 2.6) : 0, q = Math.min(1, dt * 1.5), noche = suav(h, 0.56, 0.64) * (1 - suav(h, 0.9, 0.97)) * cerca, ocaso = Math.max(suav(h, 0.47, 0.56) * (1 - suav(h, 0.58, 0.64)), suav(h, 0.91, 0.95) * (1 - suav(h, 0.96, 1))) * cerca;
    this.luz.noche += (noche - this.luz.noche) * q; this.luz.ocaso += (ocaso - this.luz.ocaso) * q; this.noche = this.luz.noche;
  }
  // Aguaceros y nevadas pasajeras según el ecosistema que hay bajo la cámara
  #tiempo(dt) {
    this.tLluvia = (this.tLluvia ?? az(25, 60)) - dt; if (this.tLluvia < 0) { this.llueve = !this.llueve; this.tLluvia = this.llueve ? az(18, 34) : az(50, 120); }
    const k = this.cam, cerca = suav(k.z / this.zmin, 1.7, 2.8), b = BIOMAS[this.v.mundo.bio[Math.min(MH - 1, Math.max(0, k.y | 0)) * MW + (mod(k.x, MW) | 0)]].id, q = Math.min(1, dt * 0.5);
    const a = this.llueve ? { selva: 1, pantano: 0.9, bosque: 0.8, pradera: 0.6, costa: 0.6, mar: 0.5 }[b] || 0 : 0, n = this.llueve ? { hielo: 1, tundra: 0.9, montana: 0.7 }[b] || 0 : 0; this.agua = (this.agua || 0) + (a * cerca - (this.agua || 0)) * q; this.copos = (this.copos || 0) + (n * cerca - (this.copos || 0)) * q;
  }
  #caer(d) {
    const { c, w, h, t } = this, A = this.agua, N = this.copos; c.setTransform(d, 0, 0, d, 0, 0);
    if (A > 0.02) {
      c.fillStyle = `rgba(22,38,56,${0.2 * A})`; c.fillRect(0, 0, w, h); c.strokeStyle = '#d4e6f2'; c.lineWidth = 1.3; c.globalAlpha = 0.5 * A; c.beginPath(); const n = Math.round(120 * A);
      for (let i = 0; i < n; i++) { const r = (Math.sin(i * 91.3) * 9999) % 1, u = Math.abs(r), l = 11 + u * 13, x = mod(u * 7919 + i * 37 - t * 120, w + 40) - 20, y = mod(i * 61.7 + t * (720 + u * 260), h + 40) - 20; c.moveTo(x, y); c.lineTo(x - 2.6, y + l); } c.stroke();
      // Salpicaduras donde caen las gotas
      c.globalAlpha = 0.3 * A; c.beginPath(); for (let i = 0; i < 26 * A; i++) { const f = t * 1.9 + i * 0.377, u = Math.abs(Math.sin((Math.floor(f) * 13 + i * 71.7)) * 9999) % 1, e = Math.abs(Math.sin((Math.floor(f) * 29 + i * 17.3)) * 7777) % 1, q = f % 1, R = 1 + q * 7; c.moveTo(u * w + R, e * h); c.ellipse(u * w, e * h, R, R * 0.5, 0, 0, TAU); } c.stroke();
    }
    if (N > 0.02) { c.fillStyle = `rgba(70,92,124,${0.26 * N})`; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.globalAlpha = 0.8 * N; c.beginPath(); for (let i = 0; i < 70 * N; i++) { const u = Math.abs(Math.sin(i * 78.2) * 999) % 1, x = mod(u * 3131 + i * 97 + Math.sin(t * 0.8 + i) * 16 + t * 9, w), y = mod(i * 53.7 + t * (28 + u * 40), h), r = 1 + u * 2; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); } c.globalAlpha = 1;
  }
  #anochecer(gl) {
    const { c } = this, { noche: N, ocaso: O } = this.luz, k = this.cam; if (N < 0.01 && O < 0.01) return;
    c.globalCompositeOperation = gl ? 'source-atop' : 'source-over'; if (O > 0.01) { c.fillStyle = `rgba(255,140,60,${O * 0.13})`; c.fillRect(-20, -20, this.w + 40, this.h + 40); } if (N > 0.01) { c.fillStyle = `rgba(10,22,58,${N * (gl ? 0.6 : 0.5)})`; c.fillRect(-20, -20, this.w + 40, this.h + 40); }
    if (N > 0.05) {
      c.globalCompositeOperation = 'lighter'; const m = this.v.mundo;
      for (const a of this.ag) { const s = a.s, col = BRILLA[s.forma]; if (!col || a.op <= 0) continue; const [x, y] = this.aPant(a.x, a.y), r = this.radio(s) * a.cre * 2.1; if (x < -r || x > this.w + r || y < -r || y > this.h + r) continue; if (BIOMAS[m.bio[(a.y | 0) * MW + (a.x | 0)]].agua < 1 && s.forma !== 'hongo') continue; c.globalAlpha = N * a.op * (a.vis ?? 1) * (0.62 + 0.38 * Math.sin(this.t * 1.7 + a.f * 40)); c.drawImage(halo(col), x - r, y - r, r * 2, r * 2); }
      // Luciérnagas sobre bosques, praderas y pantanos; destellos de plancton en la costa
      const paso = 3, hw = this.w / 2 / k.z, hh = this.h / 2 / k.z; let n = 0;
      for (let gy = Math.max(0, Math.floor((k.y - hh) / paso)); gy <= Math.min(MH / paso - 1, (k.y + hh) / paso); gy++) for (let gx = Math.floor((k.x - hw) / paso); gx <= (k.x + hw) / paso && n < 90; gx++) {
        const wx = mod(gx, MW / paso), z = Math.sin(wx * 12.9 + gy * 78.2) * 4375.5, r = z - Math.floor(z); if (r > 0.6) continue; const x = wx * paso + ((r * 17) % 1) * paso, y = gy * paso + ((r * 53) % 1) * paso, b = m.bio[Math.min(MH - 1, y | 0) * MW + Math.min(MW - 1, x | 0)], tierra = b >= IB.pantano && b <= IB.pradera; if (!tierra && b !== IB.costa) continue; if (tierra && this.v.verde[this.v.parcela(x, y)] < 0.3) continue;
        const f = Math.max(0, Math.sin(this.t * (0.7 + r) + r * 60)); if (f < 0.05) continue; const [px, py] = this.aPant(x + Math.sin(this.t * 0.5 + r * 30) * 0.7, y + Math.cos(this.t * 0.4 + r * 50) * 0.5), l = (tierra ? 7 : 5) + k.z * 0.25; c.globalAlpha = N * f * 0.9; c.drawImage(halo(tierra ? '225,255,120' : '120,220,255'), px - l, py - l, l * 2, l * 2); n++;
      }
    } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  #territorio(ahora) { const { c } = this, s = this.sel; if (!s.pop) return; if (ahora - this.tCapa > 500) { this.tCapa = ahora; const x = this.capa.getContext('2d'), i = x.createImageData(PW, PH); for (let p = 0; p < NP; p++) { const hay = s.pop[p] > 0; i.data[p * 4] = hay ? 228 : 8; i.data[p * 4 + 1] = hay ? 250 : 20; i.data[p * 4 + 2] = hay ? 130 : 26; i.data[p * 4 + 3] = hay ? 60 + Math.min(70, s.pop[p] * 700) : 150; } x.putImageData(i, 0, 0); } const k = this.cam, w = MW * k.z; let x0 = this.w / 2 - k.x * k.z; while (x0 > 0) x0 -= w; c.globalAlpha = 0.75 + 0.25 * Math.sin(this.t * 2.4); for (let x = x0; x < this.w; x += w) c.drawImage(this.capa, x, this.h / 2 - k.y * k.z, w, MH * k.z); c.globalAlpha = 1; }
  #pinta(a) {
    const { c } = this, [x, y] = this.aPant(a.x, a.y), s = a.s, r = this.radio(s) * a.cre * (a.mordido ? 1 - (a.mordido = Math.max(0, a.mordido - 0.02)) * 0.18 : 1); if (x < -r * 2 || x > this.w + r * 2 || y < -r * 2 || y > this.h + r * 2) return;
    const F = this.foco && this.sigue, tapa = F && F !== a && Math.hypot(dx0(a.x - F.x), a.y - F.y) * this.cam.z < (r + this.radio(F.s)) * 0.85 ? 0.12 : 1; a.vis = (a.vis ?? 1) + (tapa - (a.vis ?? 1)) * 0.08; const op = a.op * a.vis;
    const im = this.sp.pide(s, Math.floor(a.f * FR) % FR, r * 2.5 * this.d); if (!im) return; const agua = BIOMAS[this.v.mundo.bio[(a.y | 0) * MW + (a.x | 0)]].agua, vuela = REGLAS[s.forma].v, mic = MICRO.has(s.forma);
    if (!mic && agua < 1) { const sw = r * (vuela ? 0.62 : 0.98), sh = r * 0.27; c.globalAlpha = (vuela ? 0.34 : 0.5) * op; c.drawImage(SOMBRA(), x - sw, y + r * (vuela ? 1.35 : 0.76) - sh, sw * 2, sh * 2); }
    c.globalAlpha = op * (agua === 1 && !mic && s.nivel > 2 ? 0.94 : 1); c.save(); c.translate(x, y + (vuela ? Math.sin(this.t * 2 + a.vida) * 3 - r * 0.4 : 0)); const est = a.parte ? 1 + Math.sin(a.parte * Math.PI) * 0.3 : a.come ? 1 + Math.sin(a.come * 16) * 0.06 : 1; if (mic) c.rotate(a.a + (a.mira < 0 ? 0 : 0)); else if (!a.fija) c.scale(a.mira || 0.01, 1); c.scale(est, 2 - est); c.drawImage(im, -r * 1.25, -r * 1.25, r * 2.5, r * 2.5); c.restore(); c.globalAlpha = 1;
    if (s.fav && a.op > 0.5) { const l = 5 + r * 0.1, h = y - r * 1.25; c.globalAlpha = op * 0.95; c.fillStyle = '#ff7d95'; c.beginPath(); c.moveTo(x, h + l); c.bezierCurveTo(x - l * 1.8, h - l * 0.4, x - l * 0.8, h - l * 1.6, x, h - l * 0.5); c.bezierCurveTo(x + l * 0.8, h - l * 1.6, x + l * 1.8, h - l * 0.4, x, h + l); c.fill(); c.globalAlpha = 1; }
    if (a === this.marca) { c.strokeStyle = '#e8ff9a'; c.lineWidth = 2; c.setLineDash([6, 5]); c.lineDashOffset = -this.t * 12; c.beginPath(); c.arc(x, y, r * 1.35, 0, TAU); c.stroke(); c.setLineDash([]); }
  }
  #nublar(dt, sombra) { const { c } = this, k = this.cam, a = Math.max(0, 1 - (k.z / this.zmin - 1) / 3.2); for (const n of this.nubes) { if (!sombra) n.x = mod(n.x + n.v * dt, MW); if (a <= 0) continue; const [x, y] = this.aPant(n.x, n.y), w = 220 * n.e * k.z * 0.85, h = w * 0.56, o = sombra ? k.z * 3.2 : 0; if (x < -w || x > this.w + w) continue; c.globalAlpha = 0.85 * a; c.drawImage(sombra ? n.so : n.c, x - w / 2 + o, y - h / 2 + o * 1.3, w, h); } c.globalAlpha = 1; }
  #efectos(dt) {
    const { c } = this;
    if (this.bola) { const b = this.bola; b.t += dt; const [x, y] = this.aPant(b.x, b.y), q = Math.min(1, b.t / 1.1), e = 1 - q; const px = x + e * this.w * 0.8, py = y - e * this.h * 0.8, R = 10 + q * 12; const g = c.createLinearGradient(px, py, px + 150, py - 150); g.addColorStop(0, 'rgba(255,190,90,.95)'); g.addColorStop(1, 'rgba(255,80,30,0)'); c.strokeStyle = g; c.lineWidth = R * 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 150, py - 150); c.stroke(); c.fillStyle = '#fff3c9'; c.beginPath(); c.arc(px, py, R, 0, TAU); c.fill(); if (q >= 1) { this.bola = null; this.sacude = 1.8; this.destello = { c: '255,240,205', t: 0, d: 1.5, m: 1 }; for (let i = 0; i < 3; i++) this.ondas.push({ x: b.x, y: b.y, t: -i * 0.25, c: '#ffb066', r: 90, d: 2.6 }); for (let i = 0; i < 90; i++) this.part.push({ x: b.x, y: b.y, vx: az(-11, 11), vy: az(-11, 5), g: 4, t: 0, d: az(0.7, 2), c: Math.random() < 0.5 ? '#ff9a4a' : '#5b4038', r: az(2, 8) }); } }
    for (let i = this.ondas.length - 1; i >= 0; i--) { const o = this.ondas[i]; o.t += dt; if (o.t > o.d) { this.ondas.splice(i, 1); continue; } if (o.t < 0) continue; const [x, y] = this.aPant(o.x, o.y), q = o.t / o.d; c.globalAlpha = (1 - q) * 0.8; c.strokeStyle = o.c; c.lineWidth = 2 + (1 - q) * 5; c.beginPath(); c.ellipse(x, y, q * o.r * this.cam.z * 0.6 + 4, q * o.r * this.cam.z * 0.5 + 4, 0, 0, TAU); c.stroke(); }
    for (let i = this.part.length - 1; i >= 0; i--) { const p = this.part[i]; p.t += dt; if (p.t > p.d) { this.part.splice(i, 1); continue; } if (p.t < 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; const [x, y] = this.aPant(p.x, p.y); c.globalAlpha = 1 - p.t / p.d; if (p.z) { c.fillStyle = '#e6eeff'; c.font = `italic 700 ${p.r}px Alegreya, Georgia, serif`; c.fillText('z', x, y); } else if (p.cor) { c.fillStyle = '#ff7d8a'; const r = p.r; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.8, y - r * 0.4, x - r * 0.8, y - r * 1.6, x, y - r * 0.5); c.bezierCurveTo(x + r * 0.8, y - r * 1.6, x + r * 1.8, y - r * 0.4, x, y + r); c.fill(); } else { c.fillStyle = p.c; c.beginPath(); c.arc(x, y, p.r, 0, TAU); c.fill(); } }
    c.textAlign = 'center'; c.font = 'italic 600 15px Alegreya, Georgia, serif'; for (let i = this.rotulos.length - 1; i >= 0; i--) { const o = this.rotulos[i]; o.t += dt; if (o.t > 4.5) { this.rotulos.splice(i, 1); continue; } const [x, y] = this.aPant(o.x, o.y); c.globalAlpha = Math.min(1, o.t * 3, (4.5 - o.t) * 1.2); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = 'rgba(10,26,28,.8)'; c.strokeText(o.txt, x, y - 22); c.fillStyle = '#f2f7d5'; c.fillText(o.txt, x, y - 22); } c.globalAlpha = 1;
  }
  // Atmósfera de los eventos activos
  #clima() {
    const { c, v } = this; for (const e of v.eventos) { const k = envolvente((v.t - e.t) / e.dur) * e.fz, T = e.tipo; if (k <= 0) continue; const vel = { meteorito: '58,34,30,.36', supervolcan: '70,40,36,.34', glaciacion: '190,220,240,.2', invernadero: '255,120,40,.17', anoxia: '70,30,90,.2', gamma: '150,110,230,.17', pandemia: '120,150,40,.12', sequia: '226,160,70,.2', diluvio: '40,80,120,.25', floracion: '190,235,120,.1', mutagenos: '230,90,190,.12' }[T]; if (vel) { const p = vel.split(','); c.fillStyle = `rgba(${p[0]},${p[1]},${p[2]},${+p[3] * k})`; c.fillRect(-10, -10, this.w + 20, this.h + 20); }
      const n = { glaciacion: 80, meteorito: 60, supervolcan: 60, diluvio: 90, mutagenos: 40, floracion: 34 }[T]; if (!n) continue; c.fillStyle = { glaciacion: '#fff', meteorito: '#6d5a55', supervolcan: '#5b4a4c', mutagenos: '#ff9be0', floracion: '#e9ffb0' }[T] || '#bfe0ff'; c.strokeStyle = c.fillStyle; c.globalAlpha = 0.7 * k; c.lineWidth = 1.2;
      for (let i = 0; i < n; i++) { const a = Math.sin(i * 78.2) * 999, b = a - Math.floor(a), s = T === 'diluvio' ? 620 : 36 + b * 46, x = mod(b * 3131 + i * 97 + this.t * (T === 'diluvio' ? -90 : 16 * Math.sin(i)), this.w), y = mod(i * 53.7 + this.t * s * (T === 'floracion' ? -0.5 : 1), this.h); if (T === 'diluvio') { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y + 15); c.stroke(); } else { c.beginPath(); c.arc(x, y, 1 + b * 2.2, 0, TAU); c.fill(); } } c.globalAlpha = 1; }
  }
}
