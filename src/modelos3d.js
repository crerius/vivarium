// Seres modelados en Blender. Cada tira trae luz y máscaras; aquí se tiñen con los colores de cada especie.
import { MODELOS } from 'virtual:modelos';
import { dibujar } from './formas.js';

export { PROPS } from 'virtual:modelos';
export const CUADROS = 8, LADO = 192;
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const porForma = new Map(); for (const m of MODELOS) { if (!porForma.has(m.forma)) porForma.set(m.forma, []); porForma.get(m.forma).push(m); }
const RASGOS = ['largo', 'grosor', 'cabeza', 'patas', 'cola'], LIN = new Float32Array(256), GAM = new Uint8ClampedArray(4097); for (let i = 0; i < 256; i++) LIN[i] = (i / 255) ** 2.2; for (let i = 0; i <= 4096; i++) GAM[i] = Math.round(255 * (i / 4096) ** (1 / 2.2));
const hex = (h) => [1, 3, 5].map((i) => LIN[parseInt(h.substr(i, 2), 16)]), PAT = { rayas: 0, manchas: 1, puntos: 2, bandas: 3 };

// El modelo más parecido al cuerpo de la especie
export function modeloDe(s) {
  if (s.forma !== s._mf) { Object.defineProperty(s, '_mf', { value: s.forma, enumerable: false, writable: true, configurable: true }); let b = null, bd = 1e9; const L = porForma.get(s.forma) || []; for (const m of L) { let d = m.look.adorno === s.look.adorno ? 0 : 0.7; if (s.base >= 0 && m.id === 'd' + s.base) d = -1; for (const k of RASGOS) d += (m.look[k] - s.look[k]) ** 2; if (d < bd) { bd = d; b = m; } } Object.defineProperty(s, '_mod', { value: b, enumerable: false, writable: true, configurable: true }); }
  return s._mod;
}
let bajando = 0;
function lista(m) { if (m.img) return m.img.listo; if (bajando > 5) return false; bajando++; const i = m.img = new Image(); i.listo = false; i.onload = () => { i.listo = true; bajando--; }; i.onerror = () => { bajando--; m.falla = true; }; i.src = m.url || 'data:image/webp;base64,' + m.d; return false; }
export const preparado = (s) => { const m = modeloDe(s); return !m || m.falla || lista(m); };

let mesa = null;
// Pinta un cuadro en un lienzo nuevo de LADO×LADO; null si la imagen aún se está abriendo
export function cuadro(s, f, esc = 1) {
  const m = modeloDe(s); if (!m || m.falla) { const c = lienzo(LADO, LADO), x = c.getContext('2d'); x.translate(LADO / 2, LADO / 2); x.scale(LADO / 2.5, LADO / 2.5); dibujar(x, s.forma, s.look, f / CUADROS); return c; }
  if (!lista(m)) return null; const [w, h, x0, y0] = m.c, N = w * h; if (!mesa) mesa = lienzo(LADO, LADO * 7).getContext('2d', { willReadFrequently: true }); mesa.globalCompositeOperation = 'copy'; mesa.drawImage(m.img, f * w, 0, w, h * 7, 0, 0, w, h * 7);
  const D = mesa.getImageData(0, 0, w, h * 7).data, G = s.look, [a, b, c] = [hex(G.c1), hex(G.c2), hex(G.c3)], p = PAT[G.patron], o = new ImageData(w, h), O = o.data, w2 = w >> 1, px = p === undefined ? -1 : (p & 1) * w2, py = p === undefined ? 0 : 6 * h + (p >> 1) * (h >> 1), br = G.brillo ? 0.16 : 0;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const al = D[(2 * N + i) * 4]; if (al < 6) continue; const l = LIN[D[i * 4]] * 2.2 + br, g = Math.max(0, LIN[D[(N + i) * 4]] - 0.08) * 0.46, k2 = D[(3 * N + i) * 4] / 255, k3 = D[(4 * N + i) * 4] / 255, fx = D[(5 * N + i) * 4] / 255, t = px < 0 ? 0 : (D[((py + (y >> 1)) * w + px + (x >> 1)) * 4] / 255) * 0.62;
    for (let q = 0; q < 3; q++) { let v = a[q] + (c[q] - a[q]) * t; v += (b[q] - v) * k2; v += (c[q] - v) * k3; v = 0.012 + v * 0.988; v += ((q === 2 ? 0.86 : q ? 0.9 : 0.93) - v) * fx; v = v * l + g; v = v > 0.72 ? 0.72 + (v - 0.72) / (1 + (v - 0.72) * 2.4) : v; O[i * 4 + q] = GAM[v > 1 ? 4096 : (v * 4096) | 0]; } O[i * 4 + 3] = al;
  }
  for (let i = 0; i < N * 4; i += 4) if (O[i + 3]) { const m = O[i] * 0.3 + O[i + 1] * 0.59 + O[i + 2] * 0.11; O[i] = m + (O[i] - m) * 1.2; O[i + 1] = m + (O[i + 1] - m) * 1.2; O[i + 2] = m + (O[i + 2] - m) * 1.2; }
  const t = lienzo(w, h); t.getContext('2d').putImageData(o, 0, 0); const r = lienzo(LADO * esc, LADO * esc), x = r.getContext('2d'); x.scale(esc, esc); x.imageSmoothingQuality = 'high';
  if (G.brillo) { const g = x.createRadialGradient(LADO / 2, y0 + h / 2, 0, LADO / 2, y0 + h / 2, LADO / 2); g.addColorStop(0, G.c3 + '88'); g.addColorStop(1, G.c3 + '00'); x.fillStyle = g; x.fillRect(0, 0, LADO, LADO); }
  x.shadowColor = 'rgba(6,18,22,.8)'; x.shadowBlur = 5 * esc; x.drawImage(t, x0, y0); return r;
}

// Retrato encuadrado en el cuerpo; reintenta mientras se abre la imagen
const fotos = new WeakMap();
export function retratar(cv, s, px, f = 1) {
  const d = Math.min(3, window.devicePixelRatio || 1), n = Math.round(px * d); let q = fotos.get(s); if (!q) fotos.set(s, q = []); const im = q[f] || (q[f] = cuadro(s, f)); if (!im) { if (!cv._esp) { cv._esp = 1; const va = () => { cv._esp = 0; retratar(cv, s, px, f); }; setTimeout(va, 60); } return; }
  if (cv.width !== n || cv.height !== n) cv.width = cv.height = n; else cv.getContext('2d').clearRect(0, 0, n, n); const c = cv.getContext('2d'), m = modeloDe(s), [w, h, x, y] = m?.c || [LADO, LADO, 0, 0], l = Math.min(LADO, Math.max(w, h) + 14), cx = Math.max(l / 2, Math.min(LADO - l / 2, x + w / 2)), cy = Math.max(l / 2, Math.min(LADO - l / 2, y + h / 2)); c.imageSmoothingQuality = 'high'; c.drawImage(im, cx - l / 2, cy - l / 2, l, l, 0, 0, n, n);
}
