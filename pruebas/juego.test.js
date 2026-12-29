import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Vida } from '../src/vida.js';
import { Mundo } from '../src/mundo.js';
import { instante } from '../src/pelicula.js';
import { Metas, METAS } from '../src/metas.js';
import { CATACLISMOS } from '../src/cataclismos.js';

const raiz = new URL('..', import.meta.url).pathname, sonidos = new Set(fs.readdirSync(raiz + 'src/sonidos').map((f) => f.replace('.ogg', '')));

test('están todos los sonidos que el juego pide y son Ogg Opus', () => {
  const faltan = [], pide = new Set(['ui-era', 'ui-logro', 'na-calma', 'na-fin', 'na-origen']);
  for (const k in CATACLISMOS) { pide.add('ev-' + k); pide.add('na-' + k); }
  for (let e = 2; e <= 7; e++) pide.add('na-era' + e);
  const cod = fs.readFileSync(raiz + 'src/sonido.js', 'utf8') + fs.readFileSync(raiz + 'src/app.js', 'utf8');
  for (const m of cod.matchAll(/(?:toca\(|carga\(|\[)'((?:ui|vz|ev|na)-[a-z0-9]+)'/g)) pide.add(m[1]);
  for (const m of ['origen', 'vida', 'gigantes', 'crisis']) pide.add('mus-' + m);
  for (const a of ['mar', 'costa', 'pantano', 'selva', 'noche', 'pradera', 'desierto', 'hielo', 'volcan', 'espacio']) pide.add('amb-' + a);
  for (const n of pide) if (!sonidos.has(n)) faltan.push(n); assert.deepEqual(faltan, []);
  for (const n of sonidos) { const b = fs.readFileSync(`${raiz}src/sonidos/${n}.ogg`); assert.equal(b.toString('latin1', 0, 4), 'OggS', n); assert.ok(b.subarray(0, 80).includes('OpusHead'), n); }
});

test('la crónica distingue cataclismos, dones y balances', () => {
  const v = new Vida(5); for (let i = 0; i < 40; i++) v.paso(0.8); v.avisos.length = 0; v.lanzar('sequia'); v.lanzar('floracion');
  assert.deepEqual(v.avisos.map((a) => [a.tipo, a.cual]), [['cataclismo', 'sequia'], ['don', 'floracion']]);
  for (let i = 0; i < 60 && !v.cronica.some((c) => c.tipo === 'balance'); i++) v.paso(0.2);
  const b = v.cronica.find((c) => c.tipo === 'balance'); assert.equal(b.ev[0], 'sequia'); assert.ok(b.ev[2] >= b.ev[3]);
});

test('una crónica de la versión 1.1 se corrige al cargar', () => {
  const v = new Vida(5); for (let i = 0; i < 10; i++) v.paso(0.8); const g = JSON.parse(JSON.stringify(v.guardar())); g.cronica.push({ t: 1, tipo: 'meteorito', txt: 'x', id: null, peso: 3, natural: true });
  const c = new Vida(g.semilla, g).cronica.pop(); assert.equal(c.tipo, 'cataclismo'); assert.equal(c.cual, 'meteorito');
});

test('las metas empiezan sin cumplir, se cumplen una vez y se conservan', () => {
  const v = new Vida(5), M = new Metas(); assert.equal(new Set(METAS.map((m) => m.id)).size, METAS.length); assert.deepEqual(M.revisar(v), []);
  M.x.fichas = 1; assert.deepEqual(M.revisar(v).map((m) => m.id), ['mirada']); assert.deepEqual(M.revisar(v), []);
  while (v.t < 200) v.paso(0.8); assert.ok(M.revisar(v).some((m) => m.id === 'era3')); const N = new Metas(JSON.parse(JSON.stringify(M.datos()))); assert.deepEqual(N.revisar(v), []); assert.equal(N.cuantas, M.cuantas);
});

test('tras una gran extinción la meta de recuperarse exige volver al número anterior', () => {
  const M = new Metas(), v = { sp: { length: 50 } }, m = METAS.find((q) => q.id === 'renacer'); assert.equal(M.avance(m, v), 0); M.balance(['meteorito', 1, 100, 60]); assert.equal(M.x.peor, 60); assert.equal(M.avance(m, v), 0.5); v.sp.length = 100; assert.equal(M.avance(m, v), 1);
});

test('cada tipo de planeta se crea, se distingue y se conserva al guardar', async () => {
  const { PLANETAS, BIOMAS, Mundo } = await import('../src/mundo.js'), tierra = (v) => v.mundo.pBio.reduce((n, b) => n + (BIOMAS[b].agua < 1 ? 1 : 0), 0), T = {}, V = {};
  for (const id in PLANETAS) { const v = V[id] = new Vida(21, null, id); assert.equal(v.mundo.tipo, id); assert.ok(v.sp.length > 5, id); T[id] = v.mundo.pTem.reduce((a, b) => a + b) / 864; const c = new Vida(21, JSON.parse(JSON.stringify(v.guardar()))); assert.equal(c.mundo.tipo, id); assert.deepEqual([...c.mundo.pBio], [...v.mundo.pBio]); }
  assert.ok(tierra(V.oceano) < tierra(V.variado) * 0.6); assert.ok(T.helado < T.variado - 5 && T.ardiente > T.variado + 3);
  assert.equal(new Mundo(3, { cratones: V.variado.mundo.cratones, calientes: [], marcas: [] }).tipo, 'variado');
});

test('una favorita y su nombre propio sobreviven al guardado', () => {
  const v = new Vida(5); for (let i = 0; i < 20; i++) v.paso(0.8); const s = v.sp[0]; s.fav = true; s.favT = v.t; s.nombre = 'Lola'; const c = new Vida(5, JSON.parse(JSON.stringify(v.guardar()))).todas.get(s.id); assert.equal(c.nombre, 'Lola'); assert.equal(c.fav, true); assert.equal(c.favT, s.favT);
});

test('el narrador tiene grabada cada una de las 100 especies', () => {
  const faltan = []; for (let i = 0; i < 100; i++) if (!sonidos.has('es-' + i)) faltan.push(i); assert.deepEqual(faltan, []);
});

test('el álbum del planeta permite reconstruir el mapa y cabe en la partida', () => {
  const v = new Vida(5); while (v.t < 420) v.paso(0.8); assert.ok(v.album.length > 40 && v.album.length <= 151, `${v.album.length} fotos`);
  for (let i = 1; i < v.album.length; i++) assert.ok(v.album[i].t > v.album[i - 1].t); assert.ok(JSON.stringify(v.album).length < 260e3);
  const f = instante(v), m = new Mundo(v.semilla, { ...structuredClone(v.mundo.datos()), marcas: [] }); m.cratones.forEach((c, i) => { c.x = f.c[i * 2]; c.y = f.c[i * 2 + 1]; }); m.calientes.forEach((c, i) => { c.x = f.h[i]; }); m.marcas = structuredClone(v.mundo.marcas); m.calcular({ dT: f.k[0], mar: f.k[1], hum: f.k[2] });
  let ig = 0; v.mundo.calcular(v.clima); for (let i = 0; i < m.bio.length; i++) ig += m.bio[i] === v.mundo.bio[i]; assert.ok(ig / m.bio.length > 0.97, `coincide ${ig / m.bio.length}`);
  const w = new Vida(v.semilla, JSON.parse(JSON.stringify(v.guardar()))); assert.equal(w.album.length, v.album.length);
  const viejo = JSON.parse(JSON.stringify(v.guardar())); delete viejo.album; delete viejo.pasoAl; delete viejo.tAl; const z = new Vida(v.semilla, viejo); z.paso(0.8); assert.equal(z.album.length, 1);
});
