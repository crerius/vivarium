// Las 100 especies diseñadas y las reglas de cada forma corporal.
import a from './especies/a-procariotas.json' with { type: 'json' };
import b from './especies/b-protistas.json' with { type: 'json' };
import c from './especies/c-multicelulares.json' with { type: 'json' };
import d from './especies/d-colonizadores.json' with { type: 'json' };
import e from './especies/e-dominantes.json' with { type: 'json' };

export const GREMIOS = ['fotosintetico', 'quimiosintetico', 'descomponedor', 'filtrador', 'herbivoro', 'carnivoro', 'omnivoro'];
export const GREMIO_NOMBRE = ['Fotosintético', 'Quimiosintético', 'Descomponedor', 'Filtrador', 'Herbívoro', 'Carnívoro', 'Omnívoro'];
export const NIVELES = [null, 'Procariota', 'Célula compleja', 'Multicelular', 'Invertebrado o musgo', 'Colonizador', 'Reptil, insecto o conífera', 'Fauna y flora moderna'];

// Exagera un poco las proporciones para que especies con la misma forma se distingan
const jit = (s) => { let h = 7; for (const ch of s) h = Math.imul(h, 31) + ch.charCodeAt(0) | 0; const r = Math.sin(h) * 1e4; return r - Math.floor(r); };
const REM = ['largo', 'grosor', 'cabeza', 'patas', 'cola'];
export const DISENADAS = [a, b, c, d, e].flat().map((s, i) => {
  const look = { ...s.look };
  for (const k of REM) look[k] = Math.max(0, Math.min(1, 0.5 + (look[k] - 0.5) * 1.35 + (jit(s.id + k) - 0.5) * 0.45));
  return { ...s, base: i, look, gremio: GREMIOS.indexOf(s.gremio) };
});

const F = 0, Q = 1, D = 2, L = 3, H = 4, C = 5, O = 6;
// niv: nivel evolutivo; med: A agua, T tierra, X ambos, L tierra y orilla; g: gremios posibles; tam: rango de log10(g); v: vuela; a: formas a las que puede dar lugar
export const REGLAS = {
  coco: { niv: 1, med: 'X', g: [F, Q, D], tam: [-13, -9], a: ['ameba', 'volvox', 'diatomea', 'bacilo', 'filamento'] },
  bacilo: { niv: 1, med: 'X', g: [F, Q, D], tam: [-13, -9], a: ['ciliado', 'flagelado', 'ameba', 'espiral', 'filamento'] },
  espiral: { niv: 1, med: 'X', g: [F, Q, D, C], tam: [-13, -9], a: ['flagelado', 'ciliado', 'bacilo'] },
  filamento: { niv: 1, med: 'X', g: [F, Q, D], tam: [-12, -8], a: ['diatomea', 'volvox', 'ameba', 'tapete'] },
  tapete: { niv: 1, med: 'X', g: [F, Q, D], tam: [-12.5, -8], a: ['volvox', 'diatomea', 'ameba', 'filamento'] },
  ameba: { niv: 2, med: 'X', g: [D, H, C, O], tam: [-9, -3.5], a: ['hongo', 'esponja', 'anemona', 'ciliado'] },
  flagelado: { niv: 2, med: 'X', g: [F, D, H, C], tam: [-9, -4], a: ['esponja', 'medusa', 'alga', 'coral', 'hongo', 'volvox'] },
  ciliado: { niv: 2, med: 'X', g: [D, H, C, O], tam: [-9, -4], a: ['gusano', 'medusa', 'anemona', 'ameba'] },
  diatomea: { niv: 2, med: 'X', g: [F], tam: [-9, -4.5], a: ['alga', 'volvox'] },
  volvox: { niv: 2, med: 'X', g: [F, H], tam: [-8, -3], a: ['alga', 'esponja', 'coral', 'medusa'] },
  alga: { niv: 3, med: 'A', g: [F], tam: [-4, 5], a: ['musgo', 'alga', 'helecho'] },
  esponja: { niv: 3, med: 'A', g: [L, C], tam: [-2, 4], a: ['coral', 'estrella', 'anemona', 'caracol'] },
  coral: { niv: 3, med: 'A', g: [L, C], tam: [-2, 4], a: ['anemona', 'medusa', 'estrella'] },
  anemona: { niv: 3, med: 'A', g: [C, L], tam: [-2, 3], a: ['medusa', 'estrella', 'calamar', 'coral'] },
  medusa: { niv: 3, med: 'A', g: [C, L], tam: [-3, 4.5], a: ['calamar', 'anemona', 'gusano'] },
  hongo: { niv: 3, med: 'T', g: [D], tam: [-3, 5.5], a: ['hongo'] },
  gusano: { niv: 3, med: 'X', g: [D, C, H, O], tam: [-4, 3], a: ['trilobite', 'caracol', 'cangrejo', 'escorpion', 'pez', 'insecto'] },
  musgo: { niv: 4, med: 'T', g: [F], tam: [-4, 1], a: ['helecho'] },
  trilobite: { niv: 4, med: 'A', g: [H, O, D, C], tam: [-2, 3.5], a: ['insecto', 'arana', 'cangrejo', 'escorpion'] },
  caracol: { niv: 4, med: 'X', g: [H, O, C, D], tam: [-2, 3.5], a: ['calamar', 'caracol'] },
  estrella: { niv: 4, med: 'A', g: [C, O, L], tam: [-1, 3.5], a: ['pez', 'estrella'] },
  cangrejo: { niv: 4, med: 'L', g: [O, C, H, D], tam: [-1, 4.5], a: ['arana', 'insecto', 'cangrejo', 'escorpion'] },
  calamar: { niv: 4, med: 'A', g: [C], tam: [0, 5.8], a: ['calamar', 'caracol'] },
  escorpion: { niv: 4, med: 'L', g: [C], tam: [-1, 3.5], a: ['arana', 'insecto'] },
  helecho: { niv: 5, med: 'T', g: [F], tam: [0, 6], a: ['conifera', 'palmera', 'cactus'] },
  pez: { niv: 5, med: 'A', g: [C, H, L, O], tam: [-0.5, 7], a: ['anfibio', 'pez'] },
  anfibio: { niv: 5, med: 'L', g: [C, H, O], tam: [0, 5.5], a: ['lagarto', 'tortuga', 'serpiente'] },
  insecto: { niv: 5, med: 'T', g: [H, D, C, O], tam: [-3, 2.5], a: ['mariposa', 'insecto'] },
  arana: { niv: 5, med: 'T', g: [C], tam: [-2.5, 2.5], a: ['arana'] },
  conifera: { niv: 6, med: 'T', g: [F], tam: [1, 7.5], a: ['arbol', 'flor', 'cactus'] },
  palmera: { niv: 6, med: 'T', g: [F], tam: [2, 7], a: ['hierba', 'flor'] },
  cactus: { niv: 6, med: 'T', g: [F], tam: [0, 6.5], a: ['flor', 'cactus'] },
  lagarto: { niv: 6, med: 'T', g: [C, H, O], tam: [0, 5.5], a: ['saurio', 'cuellilargo', 'serpiente', 'cuadrupedo', 'tortuga'] },
  tortuga: { niv: 6, med: 'L', g: [H, O], tam: [1.5, 6], a: ['tortuga'] },
  serpiente: { niv: 6, med: 'L', g: [C], tam: [0.5, 5], a: ['serpiente'] },
  saurio: { niv: 6, med: 'T', g: [C, O, H], tam: [2, 7.3], a: ['ave', 'saurio', 'cuellilargo'] },
  cuellilargo: { niv: 6, med: 'T', g: [H], tam: [5, 7.9], a: ['cuellilargo'] },
  mariposa: { niv: 6, med: 'T', g: [H], tam: [-2, 1.5], v: 1, a: ['mariposa'] },
  flor: { niv: 7, med: 'T', g: [F], tam: [-2, 4], a: ['hierba', 'arbol', 'flor'] },
  hierba: { niv: 7, med: 'T', g: [F], tam: [-2.5, 3], a: ['hierba', 'flor'] },
  arbol: { niv: 7, med: 'T', g: [F], tam: [4, 7.8], a: ['arbol'] },
  cuadrupedo: { niv: 7, med: 'T', g: [H, C, O], tam: [1, 6], a: ['coloso', 'ballena', 'primate', 'cuadrupedo'] },
  coloso: { niv: 7, med: 'T', g: [H], tam: [5.5, 7.5], a: ['coloso'] },
  ave: { niv: 7, med: 'T', g: [C, H, O], tam: [0.5, 5], v: 1, a: ['ave'] },
  ballena: { niv: 7, med: 'A', g: [L, C], tam: [5, 8.3], a: ['ballena'] },
  primate: { niv: 7, med: 'T', g: [O, H], tam: [2, 5.5], a: ['primate'] },
};
export const FORMA_NOMBRE = { coco: 'Coco', bacilo: 'Bacilo', espiral: 'Espirilo', filamento: 'Filamento', tapete: 'Tapete', ameba: 'Ameba', flagelado: 'Flagelado', ciliado: 'Ciliado', diatomea: 'Diatomea', volvox: 'Colonia', alga: 'Alga', esponja: 'Esponja', coral: 'Coral', anemona: 'Anémona', medusa: 'Medusa', hongo: 'Hongo', gusano: 'Gusano', musgo: 'Musgo', trilobite: 'Trilobite', caracol: 'Caracol', estrella: 'Estrella', cangrejo: 'Cangrejo', calamar: 'Calamar', escorpion: 'Escorpión', helecho: 'Helecho', pez: 'Pez', anfibio: 'Anfibio', insecto: 'Insecto', arana: 'Araña', conifera: 'Conífera', palmera: 'Palmera', cactus: 'Cactus', lagarto: 'Lagarto', tortuga: 'Tortuga', serpiente: 'Serpiente', saurio: 'Saurio', cuellilargo: 'Cuellilargo', mariposa: 'Mariposa', flor: 'Flor', hierba: 'Hierba', arbol: 'Árbol', cuadrupedo: 'Cuadrúpedo', coloso: 'Coloso', ave: 'Ave', ballena: 'Cetáceo', primate: 'Primate' };
