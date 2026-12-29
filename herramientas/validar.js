// node herramientas/validar.js [archivo.json]  — sin argumento valida el conjunto completo
import fs from 'node:fs';
import { FORMAS, ADORNOS, PATRONES } from '../src/formas.js';
const dir = new URL('../src/especies/', import.meta.url).pathname;
const uno = process.argv[2];
const archivos = uno ? [uno] : fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => dir + f);
const BIOMAS = 'abismo fumarola mar costa pantano selva bosque pradera desierto tundra montana hielo volcan'.split(' ');
const GREMIOS = 'fotosintetico quimiosintetico descomponedor filtrador herbivoro carnivoro omnivoro'.split(' ');
const todas = archivos.flatMap((a) => JSON.parse(fs.readFileSync(a, 'utf8')));
const err = []; const ids = new Set(), nom = new Set(), lat = new Set();
const rango = (e, k, v, a, b) => { if (typeof v !== 'number' || !(v >= a && v <= b)) err.push(`${e.id}: ${k}=${v} fuera de ${a}..${b}`); };
for (const e of todas) {
  for (const [s, k] of [[ids, 'id'], [nom, 'nombre'], [lat, 'latin']]) { if (!e[k]) err.push(`${e.id}: falta ${k}`); if (s.has(e[k])) err.push(`${e.id}: ${k} repetido`); s.add(e[k]); }
  if (!/^[a-z0-9-]+$/.test(e.id)) err.push(`${e.id}: id solo con a-z, 0-9 y guion`);
  if (!/^[A-Z][a-z]+ [a-z]+$/.test(e.latin)) err.push(`${e.id}: latin debe ser "Genero especie" sin tildes`);
  if (!FORMAS[e.forma]) err.push(`${e.id}: forma ${e.forma}`);
  if (!GREMIOS.includes(e.gremio)) err.push(`${e.id}: gremio ${e.gremio}`);
  if (!Array.isArray(e.biomas) || !e.biomas.length || e.biomas.length > 4 || e.biomas.some((b) => !BIOMAS.includes(b))) err.push(`${e.id}: biomas ${e.biomas}`);
  rango(e, 'nivel', e.nivel, 1, 7); rango(e, 'temp', e.temp, -25, 60); rango(e, 'tol', e.tol, 5, 25); rango(e, 'tam', e.tam, -13, 8.5);
  for (const k of ['vel', 'def', 'atk', 'fert']) rango(e, k, e[k], 0, 1);
  const l = e.look || {}; for (const k of ['c1', 'c2', 'c3']) if (!/^#[0-9a-f]{6}$/i.test(l[k])) err.push(`${e.id}: look.${k}`);
  for (const k of ['largo', 'grosor', 'cabeza', 'patas', 'cola']) rango(e, 'look.' + k, l[k], 0, 1);
  if (!PATRONES.includes(l.patron)) err.push(`${e.id}: patron ${l.patron}`); if (!ADORNOS.includes(l.adorno)) err.push(`${e.id}: adorno ${l.adorno}`);
  if (typeof l.brillo !== 'boolean') err.push(`${e.id}: brillo`); if (!e.desc || e.desc.length > 170) err.push(`${e.id}: desc (${e.desc?.length})`);
}
if (!uno && todas.length !== 100) err.push(`hay ${todas.length} especies, deben ser 100`);
console.log(err.length ? err.join('\n') : `Bien: ${todas.length} especies válidas`); process.exit(err.length ? 1 : 0);
