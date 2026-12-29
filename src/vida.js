// Motor evolutivo. Cada especie tiene una población por parcela; la selección,
// la dispersión, la especiación y la extinción salen de la competencia por nichos.
import { instante, aclara } from './pelicula.js';
import { Azar } from './azar.js';
import { Mundo, PW, PH, NP, MW, MH, CEL, BIOMAS, IB, PLANETAS } from './mundo.js';
import { DISENADAS, REGLAS, GREMIOS, FORMA_NOMBRE } from './catalogo.js';
import { CATACLISMOS, envolvente } from './cataclismos.js';
import { mezcla, avivar } from './formas.js';

const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const CUPO = [0, 22, 26, 34, 42, 50, 60, 70]; // especies que caben por nivel
const CUPO_G = [46, 18, 30, 24, 44, 46, 28]; // y por gremio
const EXPT = new Float32Array(1025); for (let i = 0; i < 1025; i++) EXPT[i] = Math.exp(-i / 128);
const MAXV = 170, REQ = [0, 0, 0.7, 3.2, 6.2, 8.8, 11.2, 13.4]; // oxígeno mínimo por nivel
export const REQ_OX = REQ;
export const claseTam = (t) => (t < -4 ? 0 : t < 1 ? 1 : t < 4.5 ? 2 : 3);
const ACUA = new Set(['abismo', 'fumarola', 'mar', 'costa', 'pantano', 'hielo'].map((b) => IB[b]));
const TERR = new Set(['costa', 'pantano', 'selva', 'bosque', 'pradera', 'desierto', 'tundra', 'montana', 'hielo', 'volcan'].map((b) => IB[b]));
const permite = (forma, b) => { const m = REGLAS[forma].med; return m === 'X' || (m === 'L' ? TERR.has(b) : m === 'A' ? ACUA.has(b) && b !== IB.hielo : TERR.has(b) && b !== IB.costa) || (m === 'T' && b === IB.costa && forma === 'palmera'); };
// Ecosistemas parecidos: quien vive en uno conserva algo de aptitud para el otro
const AFINES = Object.entries({ abismo: 'mar fumarola', fumarola: 'abismo volcan', mar: 'costa abismo', costa: 'mar pantano', pantano: 'costa selva bosque', selva: 'bosque pantano', bosque: 'selva pradera tundra', pradera: 'bosque desierto tundra', desierto: 'pradera volcan montana', tundra: 'hielo montana bosque', montana: 'tundra bosque desierto', hielo: 'tundra montana', volcan: 'desierto montana' }).map(([, v]) => v.split(' ').map((b) => IB[b]));
const vecinos = Array.from({ length: NP }, (_, p) => { const x = p % PW, y = (p / PW) | 0, v = [y * PW + ((x + 1) % PW), y * PW + ((x + PW - 1) % PW)]; if (y) v.push(p - PW); if (y < PH - 1) v.push(p + PW); return v; });

const EPI = { abismo: ['abyssalis', 'profundus', 'nocturnus'], fumarola: ['thermophilus', 'sulfureus', 'vulcani'], mar: ['pelagicus', 'oceanicus', 'undarum'], costa: ['litoralis', 'marginatus', 'arenarius'], pantano: ['palustris', 'limosus', 'uliginosus'], selva: ['silvestris', 'umbrosus', 'tropicus'], bosque: ['nemoralis', 'boscanus', 'frondosus'], pradera: ['campestris', 'pratensis', 'vagans'], desierto: ['deserti', 'aridus', 'solaris'], tundra: ['borealis', 'glacialis', 'brumalis'], montana: ['montanus', 'alpinus', 'rupestris'], hielo: ['nivalis', 'gelidus', 'polaris'], volcan: ['igneus', 'cinereus', 'volcanicus'] };
const RAIZ = { coco: 'coccus', bacilo: 'bacter', espiral: 'spira', filamento: 'nema', tapete: 'strata', ameba: 'moeba', flagelado: 'monas', ciliado: 'tricha', diatomea: 'ella', volvox: 'sphaera', alga: 'phycus', esponja: 'spongia', coral: 'cora', anemona: 'anthus', medusa: 'medusa', hongo: 'myces', gusano: 'vermis', musgo: 'bryum', trilobite: 'lobus', caracol: 'concha', estrella: 'aster', cangrejo: 'carcinus', calamar: 'teuthis', escorpion: 'scorpio', helecho: 'pteris', pez: 'ichthys', anfibio: 'batrachus', insecto: 'ptera', arana: 'arachne', conifera: 'strobus', palmera: 'phoenix', cactus: 'cereus', lagarto: 'saurus', tortuga: 'chelys', serpiente: 'ophis', saurio: 'raptor', cuellilargo: 'titan', mariposa: 'psyche', flor: 'flora', hierba: 'gramen', arbol: 'dendron', cuadrupedo: 'therium', coloso: 'mastus', ave: 'ornis', ballena: 'cetus', primate: 'pithecus' };
const PREF = 'Aeo Allo Ambi Astro Brachy Calo Cera Chryso Crypto Cyano Dino Dory Echi Eo Erythro Eu Gala Glypto Hali Helio Hetero Iso Kai Lepto Litho Lopho Macro Mega Melano Meso Micro Neo Noto Oro Ortho Pachy Para Phae Platy Poly Proto Rhodo Schizo Steno Tachy Tetra Thala Tri Vela Xeno Xantho Zeno'.split(' ');
const ADJ = { abismo: ['de las profundidades', 'sin luz'], fumarola: ['de azufre', 'de fumarola'], mar: ['de altamar', 'errante'], costa: ['de marea', 'de arrecife'], pantano: ['del fango', 'de ciénaga'], selva: ['de selva', 'de la umbría'], bosque: ['del bosque', 'de hojarasca'], pradera: ['de llanura', 'de pradera'], desierto: ['de las dunas', 'del desierto'], tundra: ['boreal', 'de tundra'], montana: ['de cumbre', 'de ladera'], hielo: ['de los hielos', 'polar'], volcan: ['de lava', 'de ceniza'] };
const RASGO = { cuernos: 'cornudo', cresta: 'crestado', antenas: 'antenado', espinas: 'espinoso', vela: 'velado', melena: 'melenudo', colmillos: 'colmilludo', placas: 'acorazado', penacho: 'emplumado', rayas: 'rayado', manchas: 'moteado', puntos: 'punteado', bandas: 'bandeado' };
const FEM = new Set(['ameba', 'diatomea', 'volvox', 'alga', 'esponja', 'anemona', 'medusa', 'estrella', 'arana', 'conifera', 'palmera', 'tortuga', 'serpiente', 'mariposa', 'flor', 'hierba', 'ave']);
const PALETA = ['#e4572e', '#f3a712', '#a8c686', '#669bbc', '#29335c', '#d7263d', '#1b998b', '#f46036', '#c5d86d', '#5f0f40', '#fb8b24', '#0f4c5c', '#e36fae', '#7b5ea7', '#f7e1a0', '#3ec1d3', '#ff9a76', '#b8336a', '#4f9d69', '#f4f1de', '#8d5a3a', '#33415c'];

const ZONA = { abismo: 'el abismo', fumarola: 'las fumarolas', mar: 'el mar abierto', costa: 'la costa', pantano: 'el pantano', selva: 'la selva', bosque: 'el bosque', pradera: 'la pradera', desierto: 'el desierto', tundra: 'la tundra', montana: 'las montañas', hielo: 'los hielos', volcan: 'la tierra volcánica' };
export const ERAS = [null, 'Era de los microbios', 'Era de las células complejas', 'Era de los primeros cuerpos', 'Era de los invertebrados', 'Era de los colonizadores', 'Era de los gigantes', 'Era moderna'];

export class Vida {
  constructor(semilla, g, tipo) {
    this.semilla = semilla >>> 0; this.r = new Azar(this.semilla ^ 0x51ed270b);
    this.t = 0; this.ox = 0; this.eventos = []; this.cronica = []; this.sp = []; this.todas = new Map();
    this.sigId = 1; this.era = 1; this.vistas = new Set(); this.extintas = 0; this.nacidas = 0; this.hist = []; this.pasoHist = 0.5; this.tHist = 0; this.album = []; this.pasoAl = 1; this.tAl = 0; this.evAl = null;
    this.natural = true; this.tDeriva = 0; this.avisos = [];
    const f = () => new Float32Array(NP);
    this.verde = f(); this.plancton = f(); this.densidad = f(); this.fotoT = 0;
    this.prod = new Float32Array(NP * 4); this.ani = new Float32Array(NP * 4); this.tot = f(); this.sw = new Float32Array(NP * 28); this.K = new Float32Array(NP * 28);
    this.W = new Float32Array((MAXV + 60) * NP); this.Fi = new Float32Array((MAXV + 60) * NP);
    if (g) this.#cargar(g);
    else {
      this.mundo = new Mundo(this.semilla, null, tipo); this.clima = this.#clima(); this.mundo.calcular(this.clima);
      for (const d of DISENADAS) if (d.nivel === 1) this.#sembrarBase(d);
      this.anotar('origen', `Aparecen los primeros ${this.sp.length} microbios en un planeta de roca desnuda y agua.`, null, 2);
      for (let i = 0; i < 6; i++) this.#ecologia(0.01);
    }
  }

  // ——— Creación de especies ———
  #nueva(d, padre) {
    const s = { ...d, id: this.sigId++, look: { ...d.look }, padre: padre ? padre.id : 0, nace: this.t, muere: null, pop: new Float32Array(NP), total: 0, pico: 0, cel: 0, hist: [], pasoH: 0.25, tH: -1, causa: null, hijos: 0 };
    if (!s.afin) { s.afin = new Float32Array(13); d.biomas.forEach((b, i) => { s.afin[IB[b]] = i ? 0.75 : 1; }); }
    s.afin = Float32Array.from(s.afin); delete s.biomas;
    this.sp.push(s); this.todas.set(s.id, s); this.nacidas++; if (padre) padre.hijos++;
    if (s.base >= 0) this.vistas.add(s.base);
    return s;
  }
  #sembrarBase(d) {
    const s = this.#nueva(d), m = this.mundo; let n = 0;
    for (let p = 0; p < NP; p++) if (s.afin[m.pBio[p]] > 0 && Math.abs(m.pTem[p] - s.temp) < s.tol * 1.3 && this.r.pasa(0.3)) { s.pop[p] = 0.02; n++; }
    if (!n) for (let i = 0; i < NP && n < 8; i++) { const p = this.r.ent(NP); if (permite(s.forma, m.pBio[p])) { s.pop[p] = 0.02; s.afin[m.pBio[p]] = 1; s.temp = m.pTem[p]; n++; } }
    s.total = n * 0.02; return s;
  }
  nombrar(s, p, padre, nuevoGenero) {
    const r = this.r, b = BIOMAS[this.mundo.pBio[p]].id;
    let gen = !nuevoGenero && padre ? padre.latin.split(' ')[0] : r.de(PREF) + RAIZ[s.forma]; gen = gen[0].toUpperCase() + gen.slice(1).toLowerCase();
    const usados = this._lat || (this._lat = new Set([...this.todas.values()].map((x) => x.latin)));
    let lat = `${gen} ${r.de(EPI[b])}`;
    for (let i = 0; usados.has(lat) && i < 30; i++) { gen = i > 4 ? r.de(PREF) + RAIZ[s.forma] : gen; gen = gen[0].toUpperCase() + gen.slice(1).toLowerCase(); lat = `${gen} ${r.de(EPI[r.pasa(0.5) ? b : r.de(Object.keys(EPI))])}`; }
    usados.add(lat); s.latin = lat;
    const op = [s.look.adorno, s.look.patron].filter((k) => RASGO[k]); let ra = op.length ? RASGO[r.de(op)] : ''; if (ra && FEM.has(s.forma)) ra = ra.replace(/o$/, 'a').replace(/r$/, 'ra');
    s.nombre = `${FORMA_NOMBRE[s.forma]} ${ra && r.pasa(0.75) ? ra + ' ' : ''}${r.de(ADJ[b])}`;
  }
  #mutante(a, p, forma) {
    const r = this.r, m = this.mundo, b = m.pBio[p], salto = forma !== a.forma, R = REGLAS[forma], k = salto ? 0.22 : 0.1;
    const l = { ...a.look }; for (const q of ['largo', 'grosor', 'cabeza', 'patas', 'cola']) l[q] = lim(l[q] + r.g() * k * 1.6, 0, 1);
    for (const q of ['c1', 'c2', 'c3']) if (r.pasa(salto ? 0.7 : 0.4)) l[q] = avivar(mezcla(l[q], r.de(PALETA), r.entre(0.25, salto ? 0.85 : 0.55)));
    if (r.pasa(0.2)) l.patron = r.de(['liso', 'rayas', 'manchas', 'puntos', 'bandas']); if (r.pasa(0.22)) l.adorno = r.de(['ninguno', 'cuernos', 'cresta', 'antenas', 'espinas', 'vela', 'melena', 'colmillos', 'placas', 'penacho']);
    l.brillo = b === IB.abismo ? r.pasa(0.6) : l.brillo && r.pasa(0.4);
    let g = a.gremio; if (!R.g.includes(g)) g = r.de(R.g); else if (g > 1 && r.pasa(0.18)) g = r.de(R.g.filter((x) => x > 1));
    const afin = new Float32Array(13); for (let i = 0; i < 13; i++) if (permite(forma, i)) afin[i] = a.afin[i] * r.entre(0.3, 0.8); afin[b] = 1;
    for (const v of vecinos[p]) if (permite(forma, m.pBio[v])) afin[m.pBio[v]] = Math.max(afin[m.pBio[v]], 0.45);
    const x = (v, d = k) => lim(v + r.g() * d, 0, 1);
    return { base: -1, nivel: Math.max(a.nivel, R.niv), forma, gremio: g, look: l, afin, temp: a.temp + (m.pTem[p] - a.temp) * r.entre(0.5, 1) + r.g(), tol: lim(a.tol + r.g() * 1.5, 5, 24), tam: lim((salto && a.tam < R.tam[0] ? R.tam[0] + r.n() * (R.tam[1] - R.tam[0]) * 0.5 : a.tam) + r.g() * 0.8, R.tam[0], R.tam[1]), vel: x(a.vel), def: x(a.def), atk: x(a.atk), fert: x(a.fert), desc: '' };
  }
  // Valor esperado de un candidato en una parcela: así actúa la selección
  #valor(d, p) {
    const c = claseTam(d.tam), n = d.gremio * 4 + c, i = p * 28 + n, f = this.#ajuste(d, p); if (f < 0.05) return 0;
    const w = (f * this.#comp(d)) ** 5; return (this.K[i] * f * w) / (this.sw[i] + w + 0.006);
  }
  #comp(s) { const ed = s.nace === undefined ? 0 : this.t - s.nace; return 0.7 + 0.05 * s.nivel + 0.1 * s.fert + 0.1 * s.def + (s.gremio === 5 ? 0.15 * s.atk + 0.05 * s.vel : 0) - Math.min(0.3, ed / (s.nivel < 2 ? 2600 : s.nivel < 4 ? 900 : 480)); }
  #ajuste(s, p) {
    const m = this.mundo, b = m.pBio[p], a = s.afin[b]; if (a < 0.04) return 0;
    const d = (m.pTem[p] - s.temp) / s.tol; let f = a * Math.exp(-d * d) * (1.18 - s.tol * 0.016);
    const falta = REQ[s.nivel] * 0.8 - this.oxEf(b); if (falta > 0) f *= Math.max(0, 1 - falta / 5);
    return f;
  }
  // Daño que los cataclismos activos causan a una especie (0..1)
  estres(s) { if (!s.golpes) return 0; let v = 0; for (const e of this.eventos) { const g = s.golpes[e.k]; if (g) v = 1 - (1 - v) * (1 - Math.min(0.97, g * envolvente((this.t - e.t) / e.dur))); } return v; }
  #vulnerable(s, tipo) {
    const m = s.afin, agua = (m[0] + m[1] + m[2] + m[3]) / (s.sa || 1), cuerpo = s.nivel < 2 ? 0.28 : s.nivel < 3 ? 0.5 : 0.85 + 0.05 * s.nivel, talla = lim(0.75 + s.tam * 0.07, 0.35, 1.3), hondo = (m[0] + m[1]) / (s.sa || 1);
    const q = { meteorito: talla * (1 - hondo * 0.45), supervolcan: talla * (1 - hondo * 0.3) * 0.9, glaciacion: lim(0.35 + s.temp / 32, 0.1, 1.15) * (1 - hondo * 0.6), invernadero: lim(1.05 - s.temp / 42, 0.25, 1.2) * (1 - hondo * 0.4), anoxia: agua * (s.nivel < 2 ? 0.3 : 1.15), gamma: 1.05 - hondo * 0.9 - s.def * 0.25, pandemia: 0.12, sequia: (m[4] + m[5] + m[6]) / (s.sa || 1) + 0.12, diluvio: (1 - agua) * 0.75 }[tipo] ?? 0;
    return q * cuerpo * (1.3 - s.tol / 40 - s.fert * 0.25);
  }
  oxEf(b) { return this.clima.anox && BIOMAS[b].agua === 1 ? this.oxA * (1 - this.clima.anox) : this.oxA; }

  #especiar(a, innova = false) {
    const r = this.r, m = this.mundo; let p = -1, mejor = -1;
    // Origen: preferir bordes del territorio, donde la especie está peor adaptada
    for (let i = 0; i < 60; i++) { const q = r.ent(NP); if (a.pop[q] > 0) { const v = r.n() + (1 - this.#ajuste(a, q)) * 0.7; if (v > mejor) { mejor = v; p = q; } } }
    if (p < 0) return null;
    if (r.pasa(0.35)) { const v = r.de(vecinos[p]); if (a.pop[v] === 0) p = v; } // salto al ecosistema de al lado
    const abre = (q) => REGLAS[a.forma].a.reduce((z, f) => z + (REGLAS[f].niv > a.nivel && this.ox >= REQ[REGLAS[f].niv] && permite(f, m.pBio[q]) ? 1 : 0), 0);
    if (innova) {
      const z = new Set(); for (let q = 0; q < NP; q++) if (a.pop[q] > 0) { z.add(q); for (const v of vecinos[q]) z.add(v); }
      const ok = [...z].filter((q) => REGLAS[a.forma].a.some((f) => f !== a.forma && this.ox >= REQ[REGLAS[f].niv] && permite(f, m.pBio[q]))); if (!ok.length) return null;
      // Mejor la frontera más rara: así se coloniza tierra firme
      const tipo = r.de([...new Set(ok.map((q) => m.pBio[q]))]); p = r.de(ok.filter((q) => m.pBio[q] === tipo));
    } else if (!abre(p)) { const v = vecinos[p].filter(abre); if (v.length) p = r.de(v); }
    const b = m.pBio[p], formas = REGLAS[a.forma].a.filter((f) => f !== a.forma && this.ox >= REQ[REGLAS[f].niv] && permite(f, b) && (a.gremio < 1 ? REGLAS[f].g.includes(0) || r.pasa(0.06) : a.gremio === 1 ? r.pasa(0.4) : REGLAS[f].g.some((x) => x > 1)));
    const libres = (f) => DISENADAS.filter((d) => d.forma === f && !this.vistas.has(d.base) && this.ox >= REQ[d.nivel] && (d.gremio === 0) === (a.gremio === 0 || !REGLAS[f].g.some((x) => x > 1)));
    const sube = formas.filter((f) => REGLAS[f].niv > a.nivel), nuevoNivel = sube.some((f) => REGLAS[f].niv > this.era);
    const novedad = innova ? formas.filter((f) => REGLAS[f].niv > a.nivel || libres(f).length) : null; if (innova && !novedad.length) return null;
    let forma = a.forma; if (innova) { const con = novedad.filter((f) => libres(f).length); forma = this.#rara(con.length ? con : novedad); } else if (formas.length && r.pasa(nuevoNivel ? 0.6 : sube.length ? 0.45 : formas.some((f) => libres(f).length) ? 0.42 : 0.2)) { const c = nuevoNivel ? sube : formas, con = c.filter((f) => libres(f).length); forma = this.#rara(con.length && r.pasa(0.85) ? con : c); }
    let d = null;
    const lib = libres(forma); if (lib.length && r.pasa(forma !== a.forma ? 0.95 : 0.55)) {
      // Una especie diseñada aparece solo donde de verdad puede vivir
      let mv = 3e-5, mp = p; const zona = [p, ...vecinos[p]]; for (let i = 0; i < 40; i++) { const q = r.ent(NP); if (a.pop[q] > 0) zona.push(q, r.de(vecinos[q])); }
      for (const x of lib) for (const q of zona) { if (!x.biomas.includes(BIOMAS[m.pBio[q]].id)) continue; const c = { ...x, temp: x.temp + (m.pTem[q] - x.temp) * 0.7, afin: Float32Array.from(BIOMAS, (y) => (x.biomas.includes(y.id) ? 0.9 : 0)) }, v = this.#valor(c, q) * r.entre(0.6, 1.4); if (v > mv) { mv = v; mp = q; d = c; } }
      p = mp;
    }
    if (!d) { let mv = 0; for (let i = 0; i < 4; i++) { const c = this.#mutante(a, p, forma), v = this.#valor(c, p) * r.entre(0.7, 1.3); if (v > mv) { mv = v; d = c; } } if (!d) return null; }
    return this.#fundar(a, d, p);
  }
  #fundar(a, d, p) {
    const r = this.r, m = this.mundo, forma = d.forma, s = this.#nueva(d, a); if (s.base < 0) this.nombrar(s, p, a, forma !== a.forma);
    // La población fundadora ocupa la zona de origen
    const cola = [p], vis = new Set(cola), n = 5 + r.ent(14); let k = 0; while (cola.length && k < n) { const q = cola.shift(); if (s.afin[m.pBio[q]] > 0.04 || q === p) { if (q === p) s.afin[m.pBio[q]] = Math.max(0.6, s.afin[m.pBio[q]]); s.pop[q] = Math.max(0.004, a.pop[q] * 0.5); if (s.gremio === a.gremio) a.pop[q] *= 0.6; k++; } for (const v of vecinos[q]) if (!vis.has(v)) { vis.add(v); cola.push(v); } }
    s.total = 0.01; s.gracia = this.t + 0.6;
    if (s.nivel > this.era) { this.era = s.nivel; this.anotar('era', `${ERAS[s.nivel]}: ${s.nombre} es la primera de su clase.`, s.id, 3); }
    else if (s.base >= 0) this.anotar('nace', `Aparece ${s.nombre} en ${ZONA[BIOMAS[m.pBio[p]].id]}, descendiente de ${a.nombre}.`, s.id, 2);
    else this.anotar('nace', `${a.nombre} da origen a ${s.nombre}.`, s.id, forma !== a.forma ? 1 : 0);
    return s;
  }

  // Radiación adaptativa: un nicho vacío atrae a algún linaje cercano
  #radiar() {
    const r = this.r, m = this.mundo; let mejor = 0, p = -1, n = 0;
    for (let i = 0; i < 40; i++) { const q = r.ent(NP), j = q * 28, solo = this.densidad[q] < 0.02 ? 4 : BIOMAS[m.pBio[q]].agua < 1 || m.pBio[q] === IB.costa ? 1.6 : 1; for (const k of [1, 2, 3, 9, 10, 13, 14, 15, 17, 18, 19, 21, 22, 23, 25, 26, 27]) { const v = (this.K[j + k] / (k < 4 ? (solo > 3 ? 1 : 9) : 1)) * solo * r.entre(0.3, 1); if (this.sw[j + k] < 0.004 && v > mejor) { mejor = v; p = q; n = k; } } }
    if (p < 0 || mejor < 6e-4) return;
    const g = n >> 2, cl = n & 3, b = m.pBio[p], px = p % PW, py = (p / PW) | 0, rt = [[-13, -4.05], [-4, 0.95], [1, 4.45], [4.5, 8.3]][cl], sirve = (f) => { const R = REGLAS[f]; return this.ox >= REQ[R.niv] && permite(f, b) && R.g.includes(g) && R.tam[0] < rt[1] && R.tam[1] > rt[0]; };
    const cand = [];
    for (const a of this.sp) {
      if ((a.gremio < 2) !== (g < 2) || a.nivel < 2) continue; const fs = [a.forma, ...REGLAS[a.forma].a].filter((f, i, l) => sirve(f) && l.indexOf(f) === i); if (!fs.length) continue;
      let cerca = false; for (let dy = -3; dy <= 3 && !cerca; dy++) for (let dx = -3; dx <= 3; dx++) { const y = py + dy; if (y >= 0 && y < PH && a.pop[y * PW + ((px + dx + PW) % PW)] > 0) { cerca = true; break; } } if (cerca) for (const f of fs) cand.push([a, f]);
    }
    if (!cand.length) return;
    const dis = []; for (const [a, f] of cand) for (const d of DISENADAS) if (d.forma === f && d.gremio === g && claseTam(d.tam) === cl && !this.vistas.has(d.base) && d.biomas.includes(BIOMAS[b].id) && this.ox >= REQ[d.nivel]) dis.push([a, d]);
    let a, d; if (dis.length) { [a, d] = r.de(dis); d = { ...d, temp: d.temp + (m.pTem[p] - d.temp) * 0.8 }; }
    else { const f = this.#rara(cand.map((c) => c[1])); a = r.de(cand.filter((c) => c[1] === f))[0]; const T = REGLAS[f].tam; d = this.#mutante(a, p, f); d.gremio = g; d.temp = m.pTem[p] + r.g(); d.tam = lim(d.tam, Math.max(T[0], rt[0]), Math.min(T[1], rt[1])); }
    this.#fundar(a, d, p);
  }
  #rara(l) { const w = l.map((f) => 1 / (1 + (this.nf?.[f] || 0))); let t = w.reduce((a, b) => a + b, 0) * this.r.n(); for (let i = 0; i < l.length; i++) if ((t -= w[i]) <= 0) return l[i]; return l[l.length - 1]; }

  // ——— Clima y eventos ———
  #clima() {
    const c = { dT: 3 * Math.sin(this.t / 23 + this.semilla) + 1.8 * Math.sin(this.t / 6.1), mar: 0.025 * Math.sin(this.t / 31 + 2), hum: 0.04 * Math.sin(this.t / 17), luz: 1, ox: 0, mut: 1, uv: 0, anox: 0, fert: 0 };
    for (const e of this.eventos) { const k = envolvente((this.t - e.t) / e.dur) * e.fz, ef = CATACLISMOS[e.tipo].ef; for (const q in ef) c[q] += ef[q] * k; }
    const T = PLANETAS[this.mundo?.tipo || 'variado']; c.dT += T.dT; c.hum += T.hum; c.luz = Math.max(0.08, c.luz); c.anox = Math.min(1, c.anox); this.oxA = Math.max(0, this.ox + c.ox); return c;
  }
  lanzar(tipo, x, y, fz = 1, natural = false) {
    const C = CATACLISMOS[tipo], r = this.r, e = { tipo, t: this.t, dur: C.dur * r.entre(0.85, 1.2), fz, x, y, natural, antes: this.sp.length, muertas: 0 }; let lugar = '';
    if (C.lugar) { if (x === undefined) { e.x = x = r.entre(0, MW); e.y = y = r.entre(MH * 0.12, MH * 0.88); } lugar = ZONA[BIOMAS[this.mundo.pBio[this.parcela(x, y)]].id]; }
    const cx = x / CEL, cy = y / CEL, dist = (p) => { const dx = Math.abs((p % PW) + 0.5 - cx); return Math.hypot(Math.min(dx, PW - dx), ((p / PW) | 0) + 0.5 - cy); };
    let grupo = '';
    if (tipo === 'meteorito' || tipo === 'supervolcan') {
      const R = tipo === 'meteorito' ? 6.5 * fz : 5 * fz; this.mundo.marcar(tipo === 'meteorito' ? 'crater' : 'volcan', x, y, R * 2.1);
      for (const s of this.sp) { const g = s.tam > 3.8 ? 0.72 : s.tam > 1 ? 0.35 : 0.08; for (let p = 0; p < NP; p++) if (s.pop[p]) { const d = dist(p); if (d < R * 0.55 && s.nivel > 1) s.pop[p] = 0; else if (d < R) s.pop[p] *= s.nivel > 1 ? 0.06 : 0.5; else s.pop[p] *= 1 - g * fz * r.n(); if (s.pop[p] && r.pasa(g * 0.45 * fz)) s.pop[p] = 0; } }
    } else if (tipo === 'gamma') {
      for (const s of this.sp) for (let p = 0; p < NP; p++) if (s.pop[p]) { const b = this.mundo.pBio[p], ex = b === IB.abismo || b === IB.fumarola ? 0.05 : b === IB.mar ? 0.4 : 0.85; if (r.pasa(ex * fz * (s.nivel < 3 ? 0.35 : 1) * (1 - s.def * 0.35))) s.pop[p] = 0; }
    } else if (tipo === 'pandemia') {
      const cnt = {}; for (const s of this.sp) if (s.nivel > 1) cnt[s.forma] = (cnt[s.forma] || 0) + s.cel; const f = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || 'coco'; e.forma = f; grupo = ` el grupo ${FORMA_NOMBRE[f].toLowerCase()}`;
      for (const s of this.sp) if (s.forma === f || (REGLAS[f].a.includes(s.forma) && r.pasa(0.4))) for (let p = 0; p < NP; p++) if (r.pasa(s.forma === f ? 0.9 : 0.55)) s.pop[p] = 0;
    } else if (tipo === 'panspermia') {
      const p = this.parcela(x, y), b = this.mundo.pBio[p], forma = r.de(['coco', 'bacilo', 'espiral', 'filamento', 'tapete']), d = r.de(DISENADAS.filter((q) => q.forma === forma)), s = { ...this.#mutante({ ...d, afin: new Float32Array(13).fill(0.2) }, p, forma) };
      s.gremio = BIOMAS[b].quim > BIOMAS[b].prod ? 1 : 0; const n = this.#nueva(s); this.nombrar(n, p, null, true); n.pop[p] = 0.03; for (const v of vecinos[p]) if (n.afin[this.mundo.pBio[v]] > 0.04) n.pop[v] = 0.03; n.total = 0.05; n.gracia = this.t + 1; e.sp = n.id;
    }
    if (!C.don) { e.k = `${tipo}@${this.t.toFixed(2)}`; for (const s of this.sp) { const g = this.#vulnerable(s, tipo) * fz * r.entre(0.35, 1.25); if (g > 0.08) (s.golpes ||= {})[e.k] = +g.toFixed(2); } }
    this.eventos.push(e); this.sucio = true; this.clima = this.#clima();
    this.anotar(C.don ? 'don' : 'cataclismo', `${C.frase}${lugar ? ' ' + lugar : ''}${grupo}.`, e.sp || null, 3, { cual: tipo, natural }); if (!C.don) { this.evAl = tipo; this.tAl = Math.min(this.tAl, this.t + e.dur * 0.35); } return e;
  }
  parcela(x, y) { return lim((y / CEL) | 0, 0, PH - 1) * PW + ((((x / CEL) | 0) % PW) + PW) % PW; }
  anotar(tipo, txt, id, peso, mas) { const n = { t: this.t, tipo, txt, id, peso, ...mas }; if (peso > 0 || this.cronica.length < 40) this.cronica.push(n); if (this.cronica.length > 420) { const i = this.cronica.findIndex((c) => c.peso < 2); this.cronica.splice(i < 0 ? 1 : i, 1); } this.avisos.push(n); if (this.avisos.length > 40) this.avisos.shift(); }

  // ——— Un paso de `dt` millones de años ———
  paso(dt) {
    this.t += dt; const r = this.r;
    for (const e of this.eventos) if (this.t - e.t >= e.dur && !e.fin) { e.fin = true; if (!CATACLISMOS[e.tipo].don) this.anotar('balance', e.muertas ? `Pasa ${CATACLISMOS[e.tipo].causa}. Se extinguieron ${e.muertas} de ${e.antes} especies.` : `Pasa ${CATACLISMOS[e.tipo].causa} sin extinciones.`, null, 2, { ev: [e.tipo, +e.t.toFixed(3), e.antes, e.muertas] }); }
    const habia = this.eventos.length; if (this.eventos.some((e) => e.fin)) { this.eventos = this.eventos.filter((e) => !e.fin); if (!this.eventos.length) for (const s of this.sp) delete s.golpes; }
    if (this.natural && !this.eventos.length && this.t > 30 && r.pasa(1 - Math.exp(-dt / 85))) this.lanzar(r.de(['meteorito', 'supervolcan', 'supervolcan', 'glaciacion', 'glaciacion', 'invernadero', 'invernadero', 'anoxia', 'gamma', 'pandemia', 'pandemia', 'sequia', 'diluvio']), undefined, undefined, r.entre(0.4, 1), true);
    this.clima = this.#clima(); this.tDeriva += dt;
    const v = this.clima, u = this._cl || {}, cambio = Math.abs(v.dT - (u.dT ?? 99)) > 0.6 || Math.abs(v.mar - (u.mar ?? 9)) > 0.008 || Math.abs(v.hum - (u.hum ?? 9)) > 0.02;
    if (this.tDeriva > 1 || cambio || this.sucio || habia !== this.eventos.length) { this.mundo.derivar(this.tDeriva, r); this.tDeriva = 0; this.mundo.calcular(v); this._cl = { ...v }; this.sucio = false; }
    this.#ecologia(dt);
    // Oxígeno: lo producen los fotosintéticos y lo consumen rocas y seres
    this.ox = lim(this.ox + dt * (0.042 * Math.min(1.35, 0.35 + this.fotoT / 110) - 0.0011 * this.ox), 0, 32);
    this.#evolucion(dt);
    if (this.t >= this.tHist) { this.hist.push([+this.t.toFixed(2), this.sp.length, +(15 + v.dT).toFixed(1), +this.ox.toFixed(1)]); this.tHist = this.t + this.pasoHist; if (this.hist.length > 700) { this.hist = this.hist.filter((_, i) => i % 2 === 0); this.pasoHist *= 2; } }
    if (this.t >= this.tAl) { this.album.push(instante(this, this.evAl)); this.evAl = null; const n = this.album.length; this.album = aclara(this.album); if (this.album.length < n) this.pasoAl *= 2; this.tAl = this.t + this.pasoAl; }
  }

  #ecologia(dt) {
    const { mundo: m, sp, prod, ani, tot, sw, K, clima: c, r } = this, n = sp.length, W = this.W, Fi = this.Fi;
    prod.fill(0); ani.fill(0); tot.fill(0);
    for (const s of sp) { const k = claseTam(s.tam), A = s.gremio < 2 ? prod : s.gremio === 2 ? null : ani; for (let p = 0; p < NP; p++) { const v = s.pop[p]; if (v) { tot[p] += v; if (A) A[p * 4 + k] += v; } } }
    // Capacidad de cada nicho (gremio × talla) en cada parcela
    for (let p = 0; p < NP; p++) {
      const B = BIOMAS[m.pBio[p]], T = m.pTem[p], i = p * 28, j = p * 4, cal = lim((T + 26) / 38, 0.15, 1.05), P = B.prod * c.luz * cal * (1 + c.fert) * (1 - 0.3 * c.uv * (B.agua < 1 ? 1 : 0)), q = B.quim * (1 + c.fert * 0.5), hu = B.agua === 1;
      K[i] = P * 0.36; K[i + 1] = P * 0.22; K[i + 2] = P * (hu ? 0.14 : 0.26); K[i + 3] = hu ? P * 0.05 : P * 0.36;
      K[i + 4] = q * 0.5; K[i + 5] = K[i + 6] = K[i + 7] = 0;
      const mic = prod[j], ver = prod[j + 1] + prod[j + 2] + prod[j + 3], de = tot[p] * 0.12 + 0.02 * (1 + c.uv * 2);
      K[i + 8] = de * 0.5; K[i + 9] = de * 0.3; K[i + 10] = de * 0.2; K[i + 11] = de * 0.05;
      const fi = hu ? mic * 0.32 : 0; K[i + 12] = fi * 0.2; K[i + 13] = fi * 0.35; K[i + 14] = fi * 0.3; K[i + 15] = fi * 0.2;
      const he = mic * 0.16 + ver * 0.52; K[i + 16] = mic * 0.24; K[i + 17] = he * 0.32; K[i + 18] = he * 0.36; K[i + 19] = ver * 0.12;
      const a0 = ani[j], a1 = ani[j + 1], a2 = ani[j + 2], a3 = ani[j + 3]; K[i + 20] = (a0 + mic * 0.35) * 0.16; K[i + 21] = a0 * 0.2 + a1 * 0.3; K[i + 22] = a1 * 0.28 + a2 * 0.34; K[i + 23] = a2 * 0.22 + a3 * 0.3;
      for (let k = 0; k < 4; k++) K[i + 24 + k] = (K[i + 16 + k] + K[i + 20 + k]) * 0.42;
    }
    sw.fill(0); const fb = new Float32Array(13);
    for (let x = 0; x < n; x++) {
      const s = sp[x], k = s.gremio * 4 + claseTam(s.tam), co = this.#comp(s) * (1 + r.g() * 0.02), o = x * NP, pop = s.pop, esp = 1 / Math.max(1, s.sa ?? 1) ** 0.3, it = 1 / s.tol;
      for (let b = 0; b < 13; b++) { const falta = REQ[s.nivel] * 0.8 - this.oxEf(b); fb[b] = s.afin[b] < 0.04 ? 0 : (1 - this.estres(s)) * s.afin[b] * (1.18 - s.tol * 0.016) * esp * (falta > 0 ? Math.max(0, 1 - falta / 5) : 1); }
      for (let p = 0; p < NP; p++) {
        let hay = pop[p] > 0; if (!hay) { const v = vecinos[p]; for (let q = 0; q < v.length; q++) if (pop[v[q]] > 0.0005) { hay = true; break; } }
        if (!hay) { W[o + p] = 0; continue; }
        const af = fb[m.pBio[p]]; let f = 0; if (af > 0) { const d = (m.pTem[p] - s.temp) * it, e = d * d * 128; if (e < 1024) f = af * EXPT[e | 0]; }
        const u = f * co, w = f > 0.03 ? u * u * u * u * u : 0; Fi[o + p] = f; W[o + p] = w; sw[p * 28 + k] += w;
      }
    }
    const años = dt * 1e6, umbral = 0.07 + 0.13 * (n / MAXV) ** 2;
    this.densidad.fill(0); this.verde.fill(0); this.plancton.fill(0); this.fotoT = 0;
    for (let x = 0; x < n; x++) {
      const s = sp[x], cl = claseTam(s.tam), k = s.gremio * 4 + cl, o = x * NP, pop = s.pop, min = [2e-5, 4e-5, 1e-4, 2.2e-4][cl];
      const sube = 1 - Math.exp(-años / [500, 1500, 5000, 9000][cl]), baja = 1 - Math.exp(-años / [900, 1200, 2500, 4000][cl]), azar = 1 + r.g() * 0.07;
      const disp = 1 - Math.exp(-años / (3000 / (0.25 + s.vel))); let T = 0, cel = 0, st = 0, kk = 0, ff = 0, sh = 0; const bw = new Float32Array(13);
      for (let p = 0; p < NP; p++) {
        const w = W[o + p]; let v = pop[p]; if (v === 0 && (w === 0 || !r.pasa(disp * 0.6))) continue;
        const i = p * 28 + k, f = Fi[o + p]; let obj = 0; const pio = f < 0.42 && !s.golpes ? (f / 0.42) ** 5 : 1, parte = w / (sw[i] + 0.004 * pio);
        if (w > 0 && parte > umbral) { obj = K[i] * Math.min(1, f * 1.15) * parte * azar; if (s.gremio > 1) { const j = p * 4, dep = ani[j + cl] + (cl < 3 ? ani[j + cl + 1] : 0); obj *= 1 - 0.22 * Math.min(1, dep / (v * 8 + 1e-3)) * (1 - s.def); } }
        if (v === 0) v = Math.min(obj * 0.12, 0.004); else v += (obj - v) * (obj > v ? sube : baja);
        if (v < min) v = 0; pop[p] = v;
        if (v) { T += v; cel++; st += m.pTem[p] * v; const b = m.pBio[p]; bw[b] += v; this.densidad[p] += v; if (s.gremio === 0) { this.fotoT += v; if (BIOMAS[b].agua === 1) this.plancton[p] += v * 1.6; else this.verde[p] += v * (cl === 0 ? 0.7 : 1.9) / (0.22 + BIOMAS[b].prod); } }
        kk += K[i]; ff += f; sh += parte;
      }
      s.antes = s.total; s.total = T; s.cel = cel; if (T > s.pico) s.pico = T; const q = Math.max(1, ff ? 1 : 1);
      s.diag = { k: kk / q, f: ff, sh }; let sa = 0;
      if (T > 0) {
        const mt = st / T, ra = 1 - Math.exp(-dt / (0.25 + s.nivel * 0.22)); s.temp += lim(mt - s.temp, -4, 4) * ra; let mx = 0;
        for (let b = 0; b < 13; b++) { const q = bw[b] / T, obj = q > 0.03 ? Math.min(1, 0.25 + Math.sqrt(q) * 1.15) : s.afin[b] * 0.6; s.afin[b] += (obj - s.afin[b]) * ra * 0.35; if (!permite(s.forma, b)) s.afin[b] = 0; else s.afin[b] = Math.max(s.afin[b], AFINES[b].some((c) => bw[c] / T > 0.12) ? 0.34 : 0.1); if (s.afin[b] > mx) mx = s.afin[b]; }
        if (mx > 0) for (let b = 0; b < 13; b++) { s.afin[b] /= mx; sa += s.afin[b]; }
      } else for (let b = 0; b < 13; b++) sa += s.afin[b];
      s.sa = sa;
    }
    for (let p = 0; p < NP; p++) { this.verde[p] = Math.min(1, this.verde[p]); this.plancton[p] = Math.min(1, this.plancton[p]); }
  }

  #evolucion(dt) {
    const r = this.r;
    for (let i = this.sp.length - 1; i >= 0; i--) { const s = this.sp[i]; if (s.total <= 0) this.#extinguir(s, i); else if (this.t >= s.tH) { s.hist.push([+this.t.toFixed(2), +s.total.toPrecision(3)]); s.tH = this.t + s.pasoH; if (s.hist.length > 90) { s.hist = s.hist.filter((_, k) => k % 2 === 0); s.pasoH *= 2; } } }
    const n = this.sp.length, cupo = Math.max(0, 1 - n / MAXV), prisa = n < 45 ? 2 : 1;
    const sube = (s) => (s.nivel < 7 && this.ox >= REQ[s.nivel + 1] ? (s.nivel === this.era ? 0.45 : 0.12) : 0.015);
    const lista = [...this.sp], pn = new Array(8).fill(0), pg = new Array(7).fill(0); for (const s of lista) { pn[s.nivel]++; pg[s.gremio]++; }
    const nf = this.nf = {}; for (const s of lista) nf[s.forma] = (nf[s.forma] || 0) + 1;
    for (const s of lista) {
      const lam = (0.05 * prisa * cupo * this.clima.mut * (1 + this.clima.fert * 2) * (0.35 + Math.min(1.4, s.cel / 70))) * Math.max(sube(s), Math.max(0, 1 - nf[s.forma] / 15) * (1 - pn[s.nivel] / CUPO[s.nivel]) * Math.max(0, 1 - pg[s.gremio] / CUPO_G[s.gremio]));
      if (r.pasa(1 - Math.exp(-lam * dt)) && this.sp.length < MAXV) this.#especiar(s);
      // Innovación: saltos a cuerpos nuevos, aunque el mundo esté lleno
      if (r.pasa(1 - Math.exp(-0.008 * this.clima.mut * dt)) && this.sp.length < MAXV + 30 && pg[s.gremio] < CUPO_G[s.gremio] * 1.15) this.#especiar(s, true);
      // Balsas y vuelos: colonias lejanas
      if (r.pasa(1 - Math.exp(-dt * (REGLAS[s.forma].v ? 1.2 : 0.12)))) { const p = r.ent(NP); if (!s.pop[p] && this.#ajuste(s, p) > 0.25) s.pop[p] = 0.002; }
    }
    if (this.sp.length < MAXV + 45 && r.pasa(1 - Math.exp(-0.55 * Math.min(3, this.clima.mut) * dt))) this.#radiar();
    if (this.todas.size > 2600) this.#podar();
  }
  #extinguir(s, i) {
    this.sp.splice(i, 1); s.muere = this.t; this.extintas++;
    const ev = this.eventos.filter((e) => !CATACLISMOS[e.tipo].don), e = ev[ev.length - 1];
    s.causa = e ? CATACLISMOS[e.tipo].causa : s.diag && s.diag.f < 0.6 ? 'la pérdida de su hábitat' : s.diag && s.diag.k < 0.05 ? 'la falta de alimento' : 'la competencia con otras especies';
    if (e) e.muertas++; delete s.pop; delete s.diag; delete s.golpes; s.total = 0;
    this.anotar('muere', `Se extingue ${s.nombre} por ${s.causa}.`, s.id, s.base >= 0 ? 1 : 0);
    if (!this.sp.length) this.anotar('fin', 'No queda nada vivo. Siembra una semilla de vida para volver a empezar.', null, 3);
  }
  #podar() { const hay = new Set(); for (const s of this.todas.values()) hay.add(s.padre); let n = 0; for (const [id, s] of this.todas) if (s.muere !== null && s.base < 0 && !s.fav && !s.propio && !hay.has(id) && s.muere - s.nace < 12) { this.todas.delete(id); if (++n > 500) break; } if (n < 100) for (const [id, s] of this.todas) if (s.muere !== null && s.base < 0 && !s.fav && !s.propio && !hay.has(id)) { this.todas.delete(id); if (++n > 300) break; } }

  // ——— Guardado ———
  guardar() {
    const cod = (s) => { const o = { ...s, afin: [...s.afin].map((v) => +v.toFixed(2)) }; delete o.diag; delete o.desc; if (s.base < 0) o.desc = undefined; if (s.pop) { o.pop = Array.from(s.pop, (v) => String.fromCharCode(v ? lim(Math.round(Math.log(v / 1e-5) * 7) + 40, 40, 125) : 39)).join(''); } else { o.hist = s.hist.filter((_, i, h) => i % Math.ceil(h.length / 12) === 0); } return o; };
    return { v: 1, semilla: this.semilla, r: this.r.s, t: this.t, ox: this.ox, eventos: this.eventos, cronica: this.cronica, sigId: this.sigId, era: this.era, vistas: [...this.vistas], extintas: this.extintas, nacidas: this.nacidas, hist: this.hist, pasoHist: this.pasoHist, tHist: this.tHist, album: this.album, pasoAl: this.pasoAl, tAl: this.tAl, natural: this.natural, mundo: this.mundo.datos(), sp: [...this.todas.values()].map(cod) };
  }
  #cargar(g) {
    for (const k of ['t', 'ox', 'eventos', 'cronica', 'sigId', 'era', 'extintas', 'nacidas', 'hist', 'pasoHist', 'tHist', 'natural', 'album', 'pasoAl', 'tAl']) if (g[k] !== undefined) this[k] = g[k]; this.r.s = g.r; this.vistas = new Set(g.vistas);
    for (const c of this.cronica) if (CATACLISMOS[c.tipo]) { c.cual = c.tipo; c.tipo = CATACLISMOS[c.cual].don ? 'don' : 'cataclismo'; } // partidas de la 1.1
    for (const o of g.sp) { o.afin = Float32Array.from(o.afin); o.desc = o.base >= 0 ? DISENADAS[o.base].desc : ''; if (o.pop) { const f = new Float32Array(NP); for (let p = 0; p < NP; p++) { const c = o.pop.charCodeAt(p); if (c > 39) f[p] = Math.exp((c - 40) / 7) * 1e-5; } o.pop = f; this.sp.push(o); } this.todas.set(o.id, o); }
    this.mundo = new Mundo(this.semilla, g.mundo); this.clima = this.#clima(); this.mundo.calcular(this.clima); this.#ecologia(1e-6);
  }
}
