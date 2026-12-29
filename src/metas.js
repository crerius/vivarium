// Metas: hitos que se cumplen observando. Valen para todos los planetas y se guardan en el teléfono.
import { REGLAS } from './catalogo.js';

const si = (b) => [b ? 1 : 0, 1];
const algun = (v, f) => { for (const s of v.sp) if (f(s)) return true; return false; };
const maximo = (l, f) => { let m = 0; for (const s of l) m = Math.max(m, f(s)); return m; };
// n nombre · d qué hay que lograr · f(vida, extra) → [progreso, objetivo] · u unidad
export const METAS = [
  { id: 'mirada', n: 'Primera mirada', d: 'Toca un ser y abre su ficha', f: (v, x) => [x.fichas, 1] },
  { id: 'sombra', n: 'Como su sombra', d: 'Sigue a un mismo ser durante 30 segundos', f: (v, x) => [x.sigue, 30], u: 's' },
  { id: 'era2', n: 'Una dentro de otra', d: 'Llega a la era de las células complejas', f: (v) => si(v.era >= 2) },
  { id: 'era3', n: 'Mejor juntas', d: 'Llega a la era de los primeros cuerpos', f: (v) => si(v.era >= 3) },
  { id: 'era5', n: 'Tierra firme', d: 'La vida sale del agua', f: (v) => si(v.era >= 5) },
  { id: 'era6', n: 'Tiembla el suelo', d: 'Llega a la era de los gigantes', f: (v) => si(v.era >= 6) },
  { id: 'era7', n: 'Un mundo conocido', d: 'Llega a la era moderna', f: (v) => si(v.era >= 7) },
  { id: 'aire', n: 'Aire respirable', d: 'El oxígeno llega al 21 %, como en la Tierra', f: (v) => [v.oxA, 21], u: '%' },
  { id: 'vuelo', n: 'A volar', d: 'Aparece el primer animal que vuela', f: (v) => si(algun(v, (s) => REGLAS[s.forma].v)) },
  { id: 'coloso', n: 'Peso pesado', d: 'Un animal supera las 10 toneladas', f: (v) => si(algun(v, (s) => s.gremio > 2 && s.tam >= 7)) },
  { id: 'primate', n: 'Alguien te mira', d: 'Aparece un primate', f: (v) => si(algun(v, (s) => s.forma === 'primate')) },
  { id: 'cien', n: 'Bullicio', d: '100 especies vivas a la vez', f: (v) => [v.sp.length, 100] },
  { id: 'doscientas', n: 'Planeta rebosante', d: '200 especies vivas a la vez', f: (v) => [v.sp.length, 200] },
  { id: 'col25', n: 'Naturalista', d: 'Descubre 25 especies de la colección en un planeta', f: (v) => [v.vistas.size, 25] },
  { id: 'col50', n: 'Gran naturalista', d: 'Descubre 50 especies de la colección en un planeta', f: (v) => [v.vistas.size, 50] },
  { id: 'col75', n: 'Enciclopedia', d: 'Descubre 75 especies de la colección en un planeta', f: (v) => [v.vistas.size, 75] },
  { id: 'col90', n: 'Obra de una vida', d: 'Descubre 90 especies de la colección en un planeta', f: (v) => [v.vistas.size, 90] },
  { id: 'dinastia', n: 'Dinastía', d: 'Una especie da origen a otras 12', f: (v) => [maximo(v.todas.values(), (s) => s.hijos), 12] },
  { id: 'fosil', n: 'Fósil viviente', d: 'Una especie dura 300 millones de años', f: (v) => [maximo(v.sp, (s) => v.t - s.nace), 300], u: 'M' },
  { id: 'prueba', n: 'La mano del destino', d: 'Lanza un cataclismo', f: (v, x) => [x.lanzados, 1] },
  { id: 'masiva', n: 'Extinción masiva', d: 'Un cataclismo acaba con la mitad de las especies', f: (v, x) => [x.peor, 50], u: '%' },
  { id: 'renacer', n: 'Volver a empezar', d: 'Recupera la diversidad perdida en una gran extinción', f: (v, x) => (x.debe ? [v.sp.length, x.debe] : [0, 1]) },
  { id: 'milmillones', n: 'Mil millones', d: 'Tu planeta cumple mil millones de años', f: (v) => [v.t, 1000], u: 'M' },
  { id: 'foto', n: 'Para el recuerdo', d: 'Toma una foto de tu planeta', f: (v, x) => [x.fotos, 1] },
  { id: 'padrino', n: 'Con el corazón', d: 'Haz favorita a una especie desde su ficha', f: (v, x) => [x.fav, 1] },
  { id: 'bautizo', n: 'Bautizo', d: 'Ponle nombre a una especie surgida por mutación', f: (v, x) => [x.bautizo, 1] },
  { id: 'fiel', n: 'Contra todo pronóstico', d: 'Una favorita sobrevive 100 millones de años desde que la elegiste', f: (v) => [maximo(v.sp, (s) => (s.fav ? v.t - s.favT : 0)), 100], u: 'M' },
  { id: 'noche', n: 'Luces en la noche', d: 'Mira de cerca el planeta de noche durante 20 segundos', f: (v, x) => [x.noche, 20], u: 's' },
  { id: 'mundos', n: 'Otros mundos', d: 'La vida sale del agua en tres tipos de planeta distintos', f: (v, x) => [x.tipos.length, 3] },
  { id: 'cine', n: 'Buena butaca', d: 'Mira el modo documental durante 3 minutos', f: (v, x) => [x.cine, 180], u: 's' },
];

export class Metas {
  constructor(datos) { this.hechas = datos?.hechas || {}; this.x = { fichas: 0, sigue: 0, lanzados: 0, peor: 0, debe: 0, cine: 0, fav: 0, bautizo: 0, fotos: 0, noche: 0, tipos: [], ...datos?.x }; }
  datos() { return { hechas: this.hechas, x: this.x }; }
  // Un cataclismo terminó: [tipo, t, antes, muertas]
  balance([, , antes, muertas]) { if (antes < 20) return; const p = (muertas / antes) * 100; this.x.peor = Math.max(this.x.peor, Math.round(p)); if (p >= 35) this.x.debe = antes; }
  nuevoPlaneta() { this.x.debe = 0; }
  avance(m, v) { if (this.hechas[m.id]) return 1; const [a, b] = m.f(v, this.x); return Math.max(0, Math.min(1, a / b)); }
  revisar(v) { const l = []; for (const m of METAS) if (!this.hechas[m.id] && this.avance(m, v) >= 1) { this.hechas[m.id] = { t: +v.t.toFixed(1), s: v.semilla }; if (m.id === 'renacer') this.x.debe = 0; l.push(m); } return l; }
  get cuantas() { return Object.keys(this.hechas).length; }
}
