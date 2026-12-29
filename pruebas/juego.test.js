import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Vida } from '../src/vida.js';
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
