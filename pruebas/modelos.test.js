import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { DISENADAS, REGLAS } from '../src/catalogo.js';
const D = new URL('../src/modelos/', import.meta.url), L = JSON.parse(fs.readFileSync(new URL('indice.json', D)));
test('cada especie diseñada tiene su modelo 3D', () => { const ids = new Map(L.map((m) => [m.id, m])); for (const d of DISENADAS) assert.equal(ids.get('d' + d.base)?.forma, d.forma, d.nombre); });
test('cada forma tiene modelos para sus mutantes', () => { const f = new Set(L.map((m) => m.forma)); for (const k of Object.keys(REGLAS)) assert.ok(f.has(k), k); });
test('las tiras existen y miden lo que dice el índice', () => { for (const m of L) { const b = fs.readFileSync(new URL(m.id + '.webp', D)); assert.equal(b.toString('latin1', 12, 16), 'VP8 ', m.id); assert.equal(b.readUInt16LE(26) & 0x3fff, m.c[0] * 8, m.id); assert.equal(b.readUInt16LE(28) & 0x3fff, m.c[1] * 7, m.id); } });
test('una especie extinta no vuelve a aparecer', async () => { const { Vida } = await import('../src/vida.js'); const v = new Vida(7), n = new Map(); while (v.t < 330) v.paso(1); for (const s of v.todas.values()) if (s.base >= 0) n.set(s.base, (n.get(s.base) || 0) + 1); assert.ok([...n.values()].every((k) => k === 1)); });
