// Generador con semilla cuyo estado se puede guardar
export class Azar {
  constructor(s) { this.s = s >>> 0; }
  n() { this.s = (this.s + 0x6d2b79f5) >>> 0; let t = this.s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  entre(a, b) { return a + (b - a) * this.n(); }
  ent(n) { return Math.floor(this.n() * n); }
  de(a) { return a[this.ent(a.length)]; }
  g() { return (this.n() + this.n() + this.n() + this.n() - 2) * 1.7; }
  pasa(p) { return this.n() < p; }
}
const h2 = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// Ruido de valor en [0,1]; perX lo hace periódico en x
export function ruido(x, y, s, perX = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), m = (k) => (perX ? ((k % perX) + perX) % perX : k);
  const a = h2(m(xi), yi, s), b = h2(m(xi + 1), yi, s), c = h2(m(xi), yi + 1, s), d = h2(m(xi + 1), yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, s, oct = 4, perX = 0) {
  let r = 0, a = 0.5, t = 0;
  for (let i = 0; i < oct; i++) { r += a * ruido(x, y, s + i * 17, perX); t += a; a *= 0.5; x *= 2; y *= 2; perX *= 2; }
  return r / t;
}
