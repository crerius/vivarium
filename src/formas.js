// Dibujante de seres vivos. Cada forma se dibuja en un espacio de unos [-1,1],
// mirando a la derecha, con `t` (0..1) como fase de una animación en bucle.
const TAU = Math.PI * 2;

export function rgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
export function hex(r, g, b) {
  const f = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}
export function mezcla(a, b, k) {
  const A = rgb(a), B = rgb(b);
  return hex(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k);
}
// Mantiene los colores vivos tras muchas mutaciones
export function avivar(h) {
  const [r, g, b] = rgb(h).map((v) => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (d < 0.02) return h;
  const s = d / (1 - Math.abs(2 * l - 1)), S = Math.max(0.5, s), L = Math.max(0.36, Math.min(0.74, l)), C = (1 - Math.abs(2 * L - 1)) * S, k = (v) => ((v - m) / d) * C + L - C / 2;
  return hex(k(r) * 255, k(g) * 255, k(b) * 255);
}
const tinta = (c) => mezcla(c, '#120d14', 0.72);
const luz = (c, k = 0.35) => mezcla(c, '#fff6e0', k);
const sombra = (c, k = 0.3) => mezcla(c, '#1a1030', k);
const azar = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// Curva cerrada suave que pasa por los puntos
function suave(c, p) {
  const n = p.length;
  c.beginPath();
  c.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2);
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n];
    c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  }
  c.closePath();
}
// Contorno de un tubo: espina dorsal [x, y, radio]
function tubo(c, e) {
  const A = [], B = [];
  for (let i = 0; i < e.length; i++) {
    const p = e[Math.max(0, i - 1)], q = e[Math.min(e.length - 1, i + 1)];
    let dx = q[0] - p[0], dy = q[1] - p[1];
    const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    A.push([e[i][0] + dy * e[i][2], e[i][1] - dx * e[i][2]]);
    B.push([e[i][0] - dy * e[i][2], e[i][1] + dx * e[i][2]]);
  }
  suave(c, A.concat(B.reverse()));
}
const elipse = (c, x, y, a, b, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.abs(a), Math.abs(b), r, 0, TAU); };

function patron(c, g) {
  c.fillStyle = g.c3; c.strokeStyle = g.c3; c.globalAlpha = 0.75;
  if (g.patron === 'rayas') {
    c.lineWidth = 0.07;
    for (let x = -1.1; x < 1.2; x += 0.2) { c.beginPath(); c.moveTo(x, -1.1); c.quadraticCurveTo(x + 0.1, 0, x - 0.06, 0.14); c.stroke(); }
  } else if (g.patron === 'bandas') {
    for (let x = -1.1; x < 1.2; x += 0.4) c.fillRect(x, -1.2, 0.17, 2.4);
  } else if (g.patron === 'manchas') {
    for (let i = 0; i < 24; i++) { elipse(c, azar(i) * 2 - 1, azar(i + 50) * 1.6 - 0.95, 0.07 + azar(i + 9) * 0.08, 0.05 + azar(i + 7) * 0.05, i); c.fill(); }
  } else if (g.patron === 'puntos') {
    for (let i = 0; i < 90; i++) { elipse(c, ((i % 13) / 6 - 1) + (i % 2) * 0.04, Math.floor(i / 13) / 3.6 - 0.98, 0.032, 0.032); c.fill(); }
  }
  c.globalAlpha = 1;
}
// Rellena el trazo actual con volumen, patrón y contorno de tinta
function carne(c, g, trazo, o = {}) {
  const c1 = o.c1 || g.c1, c2 = o.c2 || g.c2;
  trazo();
  const gr = c.createLinearGradient(0, o.y0 ?? -0.6, 0, o.y1 ?? 0.6);
  gr.addColorStop(0, luz(c1, 0.22)); gr.addColorStop(0.45, c1); gr.addColorStop(1, c2);
  c.globalAlpha = o.alfa ?? 1; c.fillStyle = gr; c.fill(); c.globalAlpha = 1;
  if (!o.liso && g.patron !== 'liso') { c.save(); trazo(); c.clip(); patron(c, g); c.restore(); }
  trazo(); c.lineWidth = o.w ?? 0.045; c.strokeStyle = tinta(c1); c.lineJoin = 'round'; c.stroke();
}
function linea(c, p, w, col, borde = true) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  const tr = () => {
    c.beginPath(); c.moveTo(p[0][0], p[0][1]);
    if (p.length === 2) c.lineTo(p[1][0], p[1][1]);
    else {
      for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
      c.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
    }
  };
  if (borde) { tr(); c.lineWidth = w + 0.07; c.strokeStyle = tinta(col); c.stroke(); }
  tr(); c.lineWidth = w; c.strokeStyle = col; c.stroke();
}
function ojo(c, x, y, r) {
  elipse(c, x, y, r, r); c.fillStyle = '#fbf7e8'; c.fill(); c.lineWidth = 0.025; c.strokeStyle = '#161018'; c.stroke();
  elipse(c, x + r * 0.25, y, r * 0.58, r * 0.62); c.fillStyle = '#161018'; c.fill();
  elipse(c, x + r * 0.45, y - r * 0.3, r * 0.2, r * 0.2); c.fillStyle = '#fff'; c.fill();
}
function pata(c, x, y, l, w, paso, col, dobla = 0.12) {
  const px = x + Math.sin(paso) * l * 0.42, py = y + l - Math.max(0, Math.cos(paso)) * l * 0.16;
  linea(c, [[x, y], [(x + px) / 2 + dobla, (y + py) / 2], [px, py], [px + w * 0.7, py]], w, col);
}
// Adornos de cabeza
function adorno(c, g, x, y, s) {
  const a = g.adorno;
  if (a === 'cuernos') {
    for (const d of [0.1, -0.04]) linea(c, [[x + d * s, y], [x + (d + 0.1) * s, y - 0.3 * s], [x + (d - 0.1) * s, y - 0.55 * s]], 0.07 * s, luz(g.c3, 0.5));
  } else if (a === 'antenas') {
    for (const d of [0.32, 0.08]) { linea(c, [[x, y], [x + d * 0.6 * s, y - 0.4 * s], [x + d * 1.7 * s, y - 0.55 * s]], 0.03, tinta(g.c1), false); elipse(c, x + d * 1.7 * s, y - 0.55 * s, 0.045, 0.045); c.fillStyle = g.c3; c.fill(); }
  } else if (a === 'cresta') {
    carne(c, g, () => suave(c, [[x + 0.15 * s, y + 0.05], [x + 0.1 * s, y - 0.3 * s], [x - 0.15 * s, y - 0.42 * s], [x - 0.5 * s, y - 0.32 * s], [x - 0.25 * s, y + 0.05]]), { c1: g.c3, c2: g.c3, liso: true });
  } else if (a === 'penacho') {
    for (let i = 0; i < 4; i++) linea(c, [[x, y], [x - 0.1 * s - i * 0.06, y - 0.3 * s], [x - (0.1 + i * 0.14) * s, y - (0.5 - i * 0.09) * s]], 0.045, g.c3);
  } else if (a === 'colmillos') {
    linea(c, [[x + 0.18 * s, y + 0.32 * s], [x + 0.24 * s, y + 0.52 * s], [x + 0.36 * s, y + 0.6 * s]], 0.05, '#f6efd8');
  }
}
function espalda(c, g, pts) {
  if (g.adorno !== 'espinas' && g.adorno !== 'placas' && g.adorno !== 'vela') return;
  if (g.adorno === 'vela') {
    const n = pts.length;
    carne(c, g, () => suave(c, [...pts, ...pts.map((p, i) => [p[0] - 0.05, p[1] - 0.45 * Math.sin(Math.PI * (i + 0.6) / (n + 0.2))]).reverse()]), { c1: g.c3, c2: sombra(g.c3), liso: true });
    return;
  }
  const w = g.adorno === 'placas' ? 0.11 : 0.045, h = g.adorno === 'placas' ? 0.26 : 0.24;
  for (const [x, y] of pts) carne(c, g, () => { c.beginPath(); c.moveTo(x - w, y + 0.05); c.lineTo(x - 0.03, y - h); c.lineTo(x + w, y + 0.05); c.closePath(); }, { c1: g.c3, c2: g.c3, liso: true, w: 0.03 });
}
const N = (g, k, a, b) => a + (b - a) * (g[k] ?? 0.5);

// Interior de célula: núcleo y orgánulos
function organulos(c, g, x, y, r, nucleo) {
  for (let i = 0; i < 6; i++) { elipse(c, x + (azar(i) - 0.5) * r * 1.7, y + (azar(i + 20) - 0.5) * r * 1.1, 0.05, 0.035, i); c.fillStyle = luz(g.c3, 0.15); c.globalAlpha = 0.8; c.fill(); c.globalAlpha = 1; }
  if (nucleo) { elipse(c, x, y, r * 0.36, r * 0.33); c.fillStyle = g.c3; c.fill(); c.lineWidth = 0.03; c.strokeStyle = tinta(g.c3); c.stroke(); elipse(c, x + 0.04, y - 0.03, r * 0.13, r * 0.13); c.fillStyle = tinta(g.c3); c.fill(); }
}
function pelillos(c, g, a, b, n, l, t) {
  for (let i = 0; i < n; i++) {
    const q = (i / n) * TAU, on = Math.sin(TAU * t + i * 0.9) * 0.25;
    linea(c, [[Math.cos(q) * a, Math.sin(q) * b], [Math.cos(q + on) * (a + l), Math.sin(q + on) * (b + l)]], 0.028, tinta(g.c1), false);
  }
}
// Cuadrúpedo genérico: sirve a varios grupos
function bestia(c, g, t, o) {
  const L = N(g, 'largo', 0.36, 0.56), G = N(g, 'grosor', 0.17, 0.33), P = N(g, 'patas', 0.22, 0.6), K = N(g, 'cabeza', 0.15, 0.27), Q = N(g, 'cola', 0.1, 0.6);
  const b = Math.sin(TAU * t * 2) * 0.015, y = 0.72 - P - G * 0.55 + b, w = 0.09 + G * 0.22, osc = sombra(g.c1);
  pata(c, -L + 0.08, y + G * 0.4, P + G * 0.15, w, TAU * t + 2.6, osc, -0.06); pata(c, L - 0.05, y + G * 0.4, P + G * 0.15, w, TAU * t + 5.6, osc);
  linea(c, [[-L, y - G * 0.3], [-L - Q * 0.6, y - G * 0.4 + Math.sin(TAU * t) * 0.06], [-L - Q, y + Q * 0.35 + Math.sin(TAU * t) * 0.1]], o.cola ?? 0.07, g.c1);
  const hx = L + K * 0.9 + 0.08, hy = y - G * 0.8 - K * 0.35 - (o.cuello ?? 0);
  espalda(c, g, [-0.8, -0.4, 0, 0.4, 0.8].map((k) => [k * L, y - G * (1.02 - k * k * 0.15)]));
  carne(c, g, () => tubo(c, [[-L - 0.06, y, G * 0.5], [-L * 0.6, y - 0.02, G], [0, y + 0.02, G * 0.96], [L * 0.62, y - 0.03, G * 1.02], [L + 0.04, y - G * 0.5, G * 0.66], [hx - 0.03, hy + 0.03, K * 0.6]]), { y0: y - G, y1: y + G });
  pata(c, -L + 0.2, y + G * 0.45, P + G * 0.1, w, TAU * t, g.c1, -0.06); pata(c, L - 0.2, y + G * 0.45, P + G * 0.1, w, TAU * t + 3.1, g.c1);
  if (g.adorno === 'melena') carne(c, g, () => { const p = []; for (let i = 0; i < 18; i++) { const r = K * (i % 2 ? 1.75 : 1.4), a = (i / 18) * TAU; p.push([hx - 0.08 + Math.cos(a) * r, hy + 0.04 + Math.sin(a) * r]); } suave(c, p); }, { c1: g.c3, c2: sombra(g.c3), liso: true });
  adorno(c, g, hx, hy - K * 0.7, 0.65);
  o.orejas?.(hx, hy, K);
  carne(c, g, () => suave(c, [[hx - K, hy - K * 0.6], [hx, hy - K * 1.05], [hx + K * 0.8, hy - K * 0.5], [hx + K * (1.5 + (o.hocico ?? 0)), hy + K * 0.15], [hx + K * (1.4 + (o.hocico ?? 0)), hy + K * 0.72], [hx + K * 0.2, hy + K * 0.95], [hx - K * 0.9, hy + K * 0.6]]), { y0: hy - K, y1: hy + K, liso: true });
  elipse(c, hx + K * (1.25 + (o.hocico ?? 0)), hy + K * 0.12, 0.035, 0.028); c.fillStyle = tinta(g.c1); c.fill();
  ojo(c, hx + K * 0.35, hy - K * 0.2, 0.062);
}
function hojaP(c, g, x, y, l, a, w, col) {
  c.save(); c.translate(x, y); c.rotate(a);
  carne(c, g, () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.5, -w, l, 0); c.quadraticCurveTo(l * 0.5, w, 0, 0); c.closePath(); }, { c1: col || g.c1, c2: g.c2, liso: true, w: 0.03, y0: -w, y1: w });
  c.restore();
}
function copa(c, g, x, y, r, s) {
  const p = [];
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, q = r * (0.86 + 0.2 * azar(i + s)); p.push([x + Math.cos(a) * q * 1.12, y + Math.sin(a) * q * 0.9]); }
  carne(c, g, () => suave(c, p), { y0: y - r, y1: y + r });
}

export const FORMAS = {
  // ——— Unicelulares ———
  coco(c, g, t) {
    const n = 1 + Math.round(N(g, 'largo', 0, 5)), r = n === 1 ? 0.58 : n < 4 ? 0.38 : 0.31;
    const pos = [[[0, 0]], [[-0.34, 0.05], [0.34, -0.05]], [[-0.35, 0.22], [0.35, 0.22], [0, -0.34]], [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]], [[-0.52, 0.1], [-0.02, 0.38], [0.5, 0.1], [0.28, -0.42], [-0.28, -0.42]], [[0, 0], [0.56, 0], [0.18, 0.53], [-0.46, 0.33], [-0.46, -0.33], [0.18, -0.53]]][n - 1];
    if (g.adorno === 'espinas') pelillos(c, g, 0.72, 0.72, 18, 0.2, 0);
    pos.forEach(([x, y], i) => { const b = 1 + 0.05 * Math.sin(TAU * t + i); carne(c, g, () => elipse(c, x, y, r * b, r / b), { y0: y - r, y1: y + r, alfa: 0.92 }); elipse(c, x - r * 0.3, y - r * 0.35, r * 0.24, r * 0.14, -0.6); c.fillStyle = '#ffffff88'; c.fill(); });
  },
  bacilo(c, g, t) {
    const L = N(g, 'largo', 0.35, 0.68), G = N(g, 'grosor', 0.18, 0.36), nf = Math.round(N(g, 'cola', 0, 4));
    for (let i = 0; i < nf; i++) { const y = (i - (nf - 1) / 2) * 0.12; linea(c, [0, 1, 2, 3, 4].map((k) => [-L - k * 0.12, y + Math.sin(TAU * t + k * 1.6 + i) * 0.07 * k * 0.6]), 0.035, tinta(g.c1), false); }
    if (g.adorno === 'espinas') pelillos(c, g, L + G * 0.6, G, 22, 0.14, t);
    const e = []; for (let i = 0; i <= 6; i++) { const k = i / 6 * 2 - 1; e.push([k * (L + G * 0.5), Math.sin(TAU * t + k * 2) * 0.035, G * (Math.abs(k) === 1 ? 0.72 : 1)]); }
    carne(c, g, () => tubo(c, e), { y0: -G, y1: G, alfa: 0.94 }); organulos(c, g, 0, 0, G, false);
    linea(c, [[-L * 0.6, -G * 0.55], [L * 0.4, -G * 0.6]], 0.05, '#ffffff66', false);
  },
  espiral(c, g, t) {
    const v = N(g, 'largo', 2, 4.5), A = N(g, 'grosor', 0.14, 0.3), p = [];
    for (let i = 0; i <= 40; i++) { const k = i / 40; p.push([k * 1.7 - 0.85, Math.sin(k * v * TAU + TAU * t) * A]); }
    linea(c, p, 0.17, g.c1); linea(c, p.map(([x, y]) => [x, y - 0.035]), 0.05, luz(g.c1, 0.5), false);
    if (g.patron !== 'liso') for (let i = 2; i < 40; i += 4) { elipse(c, p[i][0], p[i][1], 0.04, 0.04); c.fillStyle = g.c3; c.fill(); }
  },
  filamento(c, g, t) {
    const n = Math.round(N(g, 'largo', 5, 10)), r = 0.85 / n * (0.95 + N(g, 'grosor', 0, 0.35));
    for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * 1.8 - 0.9, y = Math.sin(TAU * t + i * 0.7) * 0.12, esp = i % 4 === 2; carne(c, g, () => elipse(c, x, y, r * (esp ? 1.15 : 1), r * (esp ? 1.4 : 1.2)), { c1: esp ? g.c3 : g.c1, y0: y - r, y1: y + r, liso: true }); elipse(c, x - r * 0.25, y - r * 0.5, r * 0.25, r * 0.18); c.fillStyle = '#ffffff77'; c.fill(); }
  },
  ameba(c, g, t) {
    const p = [], n = 16, A = N(g, 'patas', 0.1, 0.36);
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, r = 0.56 + A * Math.sin(a * 3 + TAU * t) * 0.6 + A * 0.5 * Math.sin(a * 5 - TAU * t + 1); p.push([Math.cos(a) * r * N(g, 'largo', 0.95, 1.3), Math.sin(a) * r * N(g, 'grosor', 0.75, 1)]); }
    carne(c, g, () => suave(c, p), { alfa: 0.88 }); organulos(c, g, 0.02, 0.02, 0.5, true);
  },
  flagelado(c, g, t) {
    const L = N(g, 'largo', 0.36, 0.55), G = N(g, 'grosor', 0.2, 0.36), n = 1 + Math.round(N(g, 'cola', 0, 3));
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 0.13; linea(c, [0, 1, 2, 3, 4, 5].map((k) => [-L * 0.7 - k * 0.11, o + Math.sin(TAU * t + k * 1.3 + i * 2) * 0.05 * k]), 0.045, g.c3); }
    adorno(c, g, L * 0.8, -G * 0.4, 0.7);
    carne(c, g, () => tubo(c, [[-L * 0.95, 0, G * 0.25], [-L * 0.4, 0.02, G * 0.85], [0.1, 0, G], [L * 0.75, 0, G * 0.8], [L + 0.1, 0, G * 0.35]]), { y0: -G, y1: G, alfa: 0.94 });
    organulos(c, g, -0.05, 0.03, G * 0.95, true); elipse(c, L * 0.72, -G * 0.25, 0.055, 0.055); c.fillStyle = '#e8432e'; c.fill();
  },
  ciliado(c, g, t) {
    const L = N(g, 'largo', 0.48, 0.74), G = N(g, 'grosor', 0.27, 0.46);
    pelillos(c, g, L, G, 34, 0.13, t);
    carne(c, g, () => suave(c, [[-L, 0.05], [-L * 0.7, -G * 0.9], [0, -G * 1.05], [L * 0.7, -G * 0.8], [L * 1.08, 0], [L * 0.6, G * 0.95], [L * 0.1, G * 0.72], [-L * 0.6, G * 1.05]]), { y0: -G, y1: G, alfa: 0.93 });
    elipse(c, L * 0.3, G * 0.42, L * 0.3, G * 0.2, -0.25); c.fillStyle = sombra(g.c2, 0.4); c.fill(); organulos(c, g, -L * 0.25, -G * 0.1, G * 0.85, true);
  },
  diatomea(c, g, t) {
    const n = Math.round(N(g, 'largo', 3, 9)), G = N(g, 'grosor', 0.6, 0.8), p = [];
    c.save(); c.rotate(Math.sin(TAU * t) * 0.08);
    for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, r = G * (0.9 + 0.12 * Math.cos(a * n)); p.push([Math.cos(a) * r, Math.sin(a) * r]); }
    if (g.adorno === 'espinas') pelillos(c, g, G * 0.95, G * 0.95, n * 2, 0.22, 0);
    carne(c, g, () => suave(c, p), { alfa: 0.9 }); c.strokeStyle = tinta(g.c3); c.lineWidth = 0.03;
    for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI; c.beginPath(); c.moveTo(Math.cos(a) * 0.2, Math.sin(a) * 0.2); c.lineTo(Math.cos(a) * G * 0.72, Math.sin(a) * G * 0.72); c.stroke(); }
    elipse(c, 0, 0, 0.2, 0.2); c.fillStyle = g.c3; c.fill(); c.stroke(); c.restore();
  },
  volvox(c, g, t) {
    pelillos(c, g, 0.74, 0.74, 30, 0.08, t); carne(c, g, () => elipse(c, 0, 0, 0.74, 0.74), { alfa: 0.55, liso: true });
    for (let i = 0; i < 38; i++) { const k = i / 38, r = Math.sqrt(k) * 0.68, a = i * 2.4 + Math.sin(TAU * t) * 0.12; elipse(c, Math.cos(a) * r, Math.sin(a) * r, 0.05, 0.05); c.fillStyle = i % 5 ? g.c1 : g.c3; c.fill(); c.lineWidth = 0.02; c.strokeStyle = tinta(g.c1); c.stroke(); }
    const n = Math.round(N(g, 'cabeza', 1, 4)); for (let i = 0; i < n; i++) carne(c, g, () => elipse(c, Math.cos(i * 2.1 + 1) * 0.3, Math.sin(i * 2.1 + 1) * 0.3, 0.17, 0.17), { c1: g.c3, c2: g.c2, liso: true });
  },
  tapete(c, g, t) {
    const n = 2 + Math.round(N(g, 'largo', 0, 3)), H = N(g, 'grosor', 0.45, 0.95);
    for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * 1.6 - 0.8, h = H * (0.65 + 0.5 * azar(i + 3)), w = 0.85 / n + 0.08; for (let k = 0; k < 4; k++) carne(c, g, () => suave(c, [[x - w, 0.72], [x - w * 0.95, 0.72 - h * (1 - k * 0.24)], [x, 0.62 - h * (1.08 - k * 0.24)], [x + w * 0.95, 0.72 - h * (1 - k * 0.24)], [x + w, 0.72]]), { c1: k % 2 ? g.c2 : g.c1, c2: k % 2 ? sombra(g.c2) : g.c2, liso: k > 0, w: 0.035 }); }
    for (let i = 0; i < 4; i++) { const k = (t + i / 4) % 1; elipse(c, azar(i) * 1.2 - 0.6, 0.3 - k * 1.1, 0.04, 0.04); c.strokeStyle = '#ffffffaa'; c.globalAlpha = 1 - k; c.lineWidth = 0.02; c.stroke(); c.globalAlpha = 1; }
  },
  // ——— Flora y hongos ———
  alga(c, g, t) {
    const n = 2 + Math.round(N(g, 'grosor', 0, 4)), H = N(g, 'largo', 0.95, 1.6);
    for (let i = 0; i < n; i++) { const x0 = ((i + 0.5) / n - 0.5) * 0.8, p = [], h = H * (0.75 + 0.3 * azar(i)); for (let k = 0; k <= 7; k++) p.push([x0 * (1 + k * 0.08) + Math.sin(TAU * t + k * 0.7 + i) * 0.025 * k, 0.85 - (k / 7) * h, 0.03 + 0.09 * Math.sin((k / 7) * Math.PI * 0.95 + 0.15)]); if (g.adorno !== 'ninguno') p.slice(2).forEach((q, k) => hojaP(c, g, q[0], q[1], 0.26, k % 2 ? -0.5 : Math.PI + 0.5, 0.08)); carne(c, g, () => tubo(c, p), { c1: i % 2 ? sombra(g.c1, 0.15) : g.c1, y0: -0.7, y1: 0.85 }); }
  },
  musgo(c, g, t) {
    const n = 11; for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 1.5 - 0.75, h = N(g, 'largo', 0.3, 0.75) * (0.6 + 0.6 * azar(i)); linea(c, [[x, 0.7], [x + 0.03, 0.6 - h * 0.6], [x + Math.sin(TAU * t + i) * 0.03, 0.6 - h]], 0.03, g.c2, false); carne(c, g, () => elipse(c, x + Math.sin(TAU * t + i) * 0.03, 0.58 - h, 0.06, 0.09), { c1: g.c3, c2: g.c3, liso: true, w: 0.025 }); }
    carne(c, g, () => suave(c, [[-0.95, 0.8], [-0.8, 0.45], [-0.4, 0.3], [0, 0.38], [0.4, 0.26], [0.8, 0.45], [0.95, 0.8]]), { y0: 0.2, y1: 0.8 });
  },
  helecho(c, g, t) {
    const n = 5 + Math.round(N(g, 'grosor', 0, 4)), L = N(g, 'largo', 0.75, 1.15);
    for (let i = 0; i < n; i++) { const a = -Math.PI * (0.1 + 0.8 * (i / (n - 1))) + Math.sin(TAU * t + i) * 0.03, dx = Math.cos(a) * L, dy = Math.sin(a) * L; for (let k = 1; k < 8; k++) { const q = k / 8, x = dx * q, y = 0.75 + dy * q + q * q * 0.35, l = 0.24 * (1 - q * 0.75); hojaP(c, g, x, y, l, a + 1.1, 0.05); hojaP(c, g, x, y, l, a - 1.1, 0.05); } linea(c, [[0, 0.75], [dx * 0.5, 0.75 + dy * 0.5 + 0.03], [dx, 0.75 + dy + 0.35]], 0.03, sombra(g.c1), false); }
  },
  hierba(c, g, t) {
    const n = 9 + Math.round(N(g, 'grosor', 0, 6)); for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * 1.2, h = N(g, 'largo', 0.7, 1.5) * (0.6 + 0.45 * azar(i)), v = x * 0.5 + Math.sin(TAU * t + x * 2) * 0.07; linea(c, [[x * 0.6, 0.8], [x * 0.8, 0.8 - h * 0.6], [x + v, 0.8 - h]], 0.05, i % 2 ? g.c1 : g.c2); if (g.adorno !== 'ninguno' && i % 2) carne(c, g, () => elipse(c, x + v, 0.78 - h, 0.05, 0.13, v), { c1: g.c3, c2: g.c3, liso: true, w: 0.025 }); }
  },
  arbol(c, g, t) {
    const H = N(g, 'largo', 0.55, 1), R = N(g, 'grosor', 0.32, 0.52), s = Math.sin(TAU * t) * 0.02, y = 0.85 - H;
    linea(c, [[0, 0.88], [0.03, 0.4], [s, y]], N(g, 'patas', 0.1, 0.24), '#7a5236'); linea(c, [[0, 0.45], [0.25, y + 0.15]], 0.06, '#7a5236'); linea(c, [[0, 0.5], [-0.25, y + 0.2]], 0.06, '#7a5236');
    copa(c, g, -R * 0.75 + s, y + 0.08, R * 0.72, 1); copa(c, g, R * 0.75 + s, y + 0.05, R * 0.74, 5); copa(c, g, s * 2, y - R * 0.45, R * 0.85, 9);
    if (g.adorno !== 'ninguno') for (let i = 0; i < 9; i++) { elipse(c, (azar(i) - 0.5) * R * 2.4, y - 0.1 + (azar(i + 8) - 0.5) * R * 1.4, 0.055, 0.055); c.fillStyle = g.c3; c.fill(); c.lineWidth = 0.02; c.strokeStyle = tinta(g.c3); c.stroke(); }
  },
  conifera(c, g, t) {
    const n = 3 + Math.round(N(g, 'largo', 0, 2)), W = N(g, 'grosor', 0.32, 0.6); linea(c, [[0, 0.9], [0, 0.4]], 0.14, '#6b4630');
    for (let i = 0; i < n; i++) { const y = 0.62 - i * (1.25 / n), w = W * (1 - i / (n + 0.6)), s = Math.sin(TAU * t) * 0.012 * i; carne(c, g, () => { c.beginPath(); c.moveTo(s, y - 1.7 / n); c.quadraticCurveTo(w * 0.35, y - 0.2, w + s, y); for (let k = 1; k <= 6; k++) c.quadraticCurveTo(w - (k - 0.5) * w / 3 + s, y + 0.09, w - k * w / 3 + s, y); c.quadraticCurveTo(-w * 0.35, y - 0.2, s, y - 1.7 / n); c.closePath(); }, { y0: y - 0.5, y1: y + 0.1 }); }
  },
  palmera(c, g, t) {
    const H = N(g, 'largo', 0.8, 1.3), y = 0.88 - H, s = Math.sin(TAU * t) * 0.03; linea(c, [[-0.12, 0.88], [0.1, 0.4], [0.05 + s, y]], N(g, 'patas', 0.09, 0.18), '#a07a4c');
    for (let i = 0; i < 8; i++) { const a = -Math.PI * (i / 7) + Math.sin(TAU * t + i) * 0.04, l = N(g, 'grosor', 0.45, 0.75); c.save(); c.translate(0.05 + s, y); carne(c, g, () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a) * l * 0.7, Math.sin(a) * l * 0.7 - 0.2, Math.cos(a) * l, Math.sin(a) * l * 0.5 + 0.22); c.quadraticCurveTo(Math.cos(a) * l * 0.55, Math.sin(a) * l * 0.5, 0, 0.06); c.closePath(); }, { liso: true, w: 0.03 }); c.restore(); }
    for (const x of [-0.05, 0.08]) { elipse(c, x + 0.05 + s, y + 0.08, 0.07, 0.07); c.fillStyle = g.c3; c.fill(); }
  },
  flor(c, g, t) {
    const H = N(g, 'largo', 0.6, 1.15), n = 5 + Math.round(N(g, 'grosor', 0, 5)), R = N(g, 'cabeza', 0.24, 0.42), s = Math.sin(TAU * t) * 0.05, y = 0.85 - H;
    linea(c, [[0, 0.88], [0.06, 0.45], [s, y]], 0.06, g.c2); hojaP(c, g, 0.02, 0.6, 0.42, -0.5, 0.12, g.c2); hojaP(c, g, 0.02, 0.7, 0.42, Math.PI + 0.45, 0.12, g.c2);
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; carne(c, g, () => elipse(c, s + Math.cos(a) * R * 0.75, y + Math.sin(a) * R * 0.75, R * 0.55, R * 0.27, a), { c1: g.c1, c2: g.c1, w: 0.03, y0: y - R, y1: y + R }); }
    carne(c, g, () => elipse(c, s, y, R * 0.38, R * 0.38), { c1: g.c3, c2: g.c3, liso: true });
  },
  cactus(c, g, t) {
    const H = N(g, 'largo', 0.75, 1.4), W = N(g, 'grosor', 0.14, 0.28), y = 0.85 - H; const br = (p) => { linea(c, p, W * 1.15, g.c1); linea(c, p, W * 0.25, luz(g.c1), false); };
    br([[0, 0.45], [-0.5, 0.45], [-0.5, 0.05]]); br([[0, 0.25], [0.5, 0.25], [0.5, -0.2]]);
    carne(c, g, () => tubo(c, [[0, 0.9, W], [0, 0.5, W * 1.08], [0, y + 0.3, W], [0, y + 0.05, W * 0.75]]), { liso: true }); for (const x of [-0.4, 0, 0.4]) linea(c, [[x * W * 1.4, 0.8], [x * W * 1.4, y + 0.15]], 0.022, sombra(g.c1), false);
    for (let i = 0; i < 14; i++) { const q = 0.75 - i * H * 0.06, d = i % 2 ? 1 : -1; linea(c, [[d * W, q], [d * (W + 0.09), q - 0.04]], 0.02, '#f3e8c8', false); }
    if (g.adorno !== 'ninguno') for (let i = 0; i < 5; i++) { elipse(c, Math.cos(i * 1.25 + 3.2) * 0.12, y - 0.02 + Math.sin(i * 1.25 + 3.2) * 0.07, 0.08, 0.06, i); c.fillStyle = g.c3; c.fill(); }
  },
  hongo(c, g, t) {
    const una = (x, s, k) => { const H = N(g, 'largo', 0.5, 1.05) * s, R = N(g, 'cabeza', 0.36, 0.66) * s, y = 0.82 - H, d = Math.sin(TAU * t + k) * 0.015; carne(c, g, () => tubo(c, [[x, 0.86, 0.13 * s], [x, 0.6, 0.09 * s], [x + d, y, 0.1 * s]]), { c1: '#efe3cc', c2: g.c2, liso: true }); const h = N(g, 'grosor', 0.28, 0.65) * s; carne(c, g, () => suave(c, [[x - R, y + 0.06], [x - R * 0.85, y - h * 0.6], [x, y - h * 1.2], [x + R * 0.85, y - h * 0.6], [x + R, y + 0.06], [x, y + 0.12]]), { y0: y - h, y1: y + 0.1 }); }; una(-0.52, 0.5, 1); una(0.5, 0.62, 2); una(0, 1, 0);
  },
  // ——— Animales fijos ———
  esponja(c, g, t) {
    const n = 1 + Math.round(N(g, 'grosor', 0, 3)); for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : (i / (n - 1) - 0.5) * 1.05, H = N(g, 'largo', 0.75, 1.35) * (0.7 + 0.35 * azar(i + 2)), w = 0.42 - n * 0.045, b = Math.sin(TAU * t + i) * 0.015, y = 0.82 - H; carne(c, g, () => tubo(c, [[x * 0.6, 0.86, w * 0.7], [x * 0.85, 0.4, w * 0.9 + b], [x, y + 0.25, w + b], [x, y, w * 0.85]]), { y0: y, y1: 0.85 }); elipse(c, x, y - 0.02, w * 0.62, 0.09); c.fillStyle = tinta(g.c1); c.fill(); for (let k = 0; k < 7; k++) { elipse(c, x * 0.85 + (azar(k + i * 9) - 0.5) * w * 1.3, y + 0.25 + k * (H - 0.35) / 7, 0.035, 0.03); c.fillStyle = sombra(g.c1, 0.5); c.fill(); } }
  },
  coral(c, g, t) {
    const rama = (x, y, a, l, w, n) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; linea(c, [[x, y], [x2, y2]], w, n % 2 ? g.c1 : mezcla(g.c1, g.c2, 0.4)); if (n) { const d = N(g, 'cabeza', 0.3, 0.6); rama(x2, y2, a - d, l * 0.78, w * 0.78, n - 1); rama(x2, y2, a + d, l * 0.78, w * 0.78, n - 1); } else { for (let i = 0; i < 3; i++) linea(c, [[x2, y2], [x2 + Math.cos(a - 0.7 + i * 0.7) * 0.1, y2 + Math.sin(a - 0.7 + i * 0.7 + Math.sin(TAU * t) * 0.2) * 0.1]], 0.025, g.c3, false); elipse(c, x2, y2, 0.055, 0.055); c.fillStyle = g.c3; c.fill(); } };
    rama(0, 0.85, -Math.PI / 2, N(g, 'largo', 0.36, 0.5), N(g, 'grosor', 0.12, 0.24), 3);
  },
  anemona(c, g, t) {
    const n = 11, L = N(g, 'patas', 0.4, 0.85); for (let i = 0; i < n; i++) { const a = -Math.PI * (0.08 + 0.84 * i / (n - 1)), p = []; for (let k = 0; k <= 4; k++) p.push([Math.cos(a) * (0.2 + k * L / 4) + Math.sin(TAU * t + k + i) * 0.025 * k, 0.12 + Math.sin(a) * k * L / 4]); linea(c, p, 0.09, i % 2 ? g.c3 : luz(g.c3, 0.25)); }
    carne(c, g, () => suave(c, [[-0.5, 0.86], [-0.36, 0.5], [-0.42, 0.1], [0, 0], [0.42, 0.1], [0.36, 0.5], [0.5, 0.86]]), { y0: 0, y1: 0.86 });
  },
  // ——— Invertebrados ———
  medusa(c, g, t) {
    const p = Math.sin(TAU * t), R = N(g, 'grosor', 0.48, 0.74) * (1 + p * 0.06), n = 4 + Math.round(N(g, 'patas', 0, 5)), L = N(g, 'largo', 0.5, 1);
    for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * R * 1.6, q = []; for (let k = 0; k <= 5; k++) q.push([x + Math.sin(TAU * t + k * 1.1 + i) * 0.045 * k * 0.6, -0.1 + k * L / 5]); linea(c, q, 0.045, i % 2 ? g.c3 : g.c2, false); }
    carne(c, g, () => suave(c, [[-R, -0.02], [-R * 0.92, -0.45], [-R * 0.4, -0.86 - p * 0.03], [R * 0.4, -0.86 - p * 0.03], [R * 0.92, -0.45], [R, -0.02], [R * 0.5, -0.14], [0, -0.02], [-R * 0.5, -0.14]]), { y0: -0.85, y1: 0, alfa: 0.82 }); elipse(c, -R * 0.35, -0.55, R * 0.2, 0.08, -0.6); c.fillStyle = '#ffffff77'; c.fill();
  },
  gusano(c, g, t) {
    const G = N(g, 'grosor', 0.09, 0.2), L = N(g, 'largo', 0.62, 0.86), e = []; for (let i = 0; i <= 10; i++) { const k = i / 10; e.push([(k * 2 - 1) * L, Math.sin(k * TAU * 1.2 + TAU * t) * 0.17, G * (0.45 + 0.6 * Math.sin(Math.min(1, k * 1.25 + 0.1) * Math.PI * 0.62))]); }
    if (g.adorno === 'espinas') e.slice(1, -1).forEach(([x, y, r]) => { linea(c, [[x, y], [x - 0.05, y - r - 0.16]], 0.03, g.c3); linea(c, [[x, y], [x - 0.05, y + r + 0.12]], 0.03, g.c3); });
    const h = e[10]; adorno(c, g, h[0], h[1] - G * 0.5, 0.6); carne(c, g, () => tubo(c, e), { y0: -0.3, y1: 0.35 }); e.slice(1, 9).forEach(([x, y, r]) => { c.beginPath(); c.moveTo(x, y - r * 0.8); c.quadraticCurveTo(x + 0.05, y, x, y + r * 0.8); c.strokeStyle = sombra(g.c1, 0.45); c.lineWidth = 0.025; c.stroke(); }); ojo(c, h[0] - 0.03, h[1] - G * 0.2, 0.055);
  },
  trilobite(c, g, t) {
    const L = N(g, 'largo', 0.55, 0.82), G = N(g, 'grosor', 0.32, 0.52); for (let i = 0; i < 8; i++) { const x = -L * 0.7 + i * L * 0.19, a = Math.sin(TAU * t + i * 0.9) * 0.05; for (const d of [-1, 1]) linea(c, [[x, d * G * 0.6], [x - 0.06 + a, d * (G + 0.13)]], 0.04, g.c2); }
    adorno(c, { ...g, adorno: g.adorno === 'antenas' ? 'antenas' : 'ninguno' }, L * 0.8, -0.05, 0.8);
    if (g.adorno === 'espinas') for (const d of [-1, 1]) linea(c, [[L * 0.4, d * G * 0.9], [-L * 0.2, d * G * 1.25], [-L * 0.8, d * G * 1.3]], 0.05, g.c3);
    carne(c, g, () => suave(c, [[-L, 0], [-L * 0.75, -G * 0.62], [0, -G * 0.95], [L * 0.65, -G], [L, -G * 0.35], [L, G * 0.35], [L * 0.65, G], [0, G * 0.95], [-L * 0.75, G * 0.62]]), { y0: -G, y1: G });
    c.strokeStyle = sombra(g.c1, 0.5); c.lineWidth = 0.03; for (let i = 0; i < 7; i++) { const x = -L * 0.72 + i * L * 0.17; c.beginPath(); c.moveTo(x, -G * 0.8); c.quadraticCurveTo(x + 0.08, 0, x, G * 0.8); c.stroke(); } carne(c, g, () => elipse(c, -0.05, 0, L * 0.72, G * 0.24), { c2: g.c1, liso: true, w: 0.03 }); ojo(c, L * 0.62, -G * 0.45, 0.075); ojo(c, L * 0.62, G * 0.45, 0.075);
  },
  cangrejo(c, g, t) {
    const W = N(g, 'largo', 0.4, 0.58), H = N(g, 'grosor', 0.25, 0.4), P = N(g, 'patas', 0.26, 0.46), Z = N(g, 'cabeza', 0.13, 0.25);
    for (const d of [-1, 1]) { for (let i = 0; i < 3; i++) { const a = Math.sin(TAU * t + i * 2 + d) * 0.05; linea(c, [[d * W * 0.7, 0.15 + i * 0.07], [d * (W + P * 0.7), 0.02 + i * 0.16 + a], [d * (W + P * 0.85), 0.42 + i * 0.13 + a]], 0.07, g.c2); } linea(c, [[d * W * 0.75, 0], [d * (W + 0.22), -0.12], [d * (W + 0.1), -0.4]], 0.09, g.c1); const pz = d * (W + 0.08), ab = 0.07 + 0.04 * Math.sin(TAU * t); carne(c, g, () => elipse(c, pz - ab, -0.5, Z * 0.5, Z, -0.25), { c1: g.c3, c2: g.c3, liso: true }); carne(c, g, () => elipse(c, pz + ab, -0.5, Z * 0.42, Z * 0.9, 0.3), { c1: g.c3, c2: g.c3, liso: true }); linea(c, [[d * 0.14, -H * 0.4], [d * 0.16, -H - 0.12]], 0.045, g.c1); }
    espalda(c, g, [-0.6, -0.2, 0.2, 0.6].map((k) => [k * W, 0.1 - H * 0.9])); carne(c, g, () => suave(c, [[-W, 0.05], [-W * 0.7, -H * 0.9 + 0.08], [0, -H + 0.04], [W * 0.7, -H * 0.9 + 0.08], [W, 0.05], [W * 0.6, H + 0.1], [-W * 0.6, H + 0.1]]), { y0: -H, y1: H }); ojo(c, -0.16, -H - 0.13, 0.075); ojo(c, 0.16, -H - 0.13, 0.075);
  },
  escorpion(c, g, t) {
    const s = Math.sin(TAU * t) * 0.03, G = N(g, 'grosor', 0.14, 0.23), q = N(g, 'cola', 0.09, 0.15); for (let i = 0; i < 4; i++) { const x = -0.25 + i * 0.18, a = Math.sin(TAU * t + i * 1.7) * 0.06; linea(c, [[x, 0.35], [x + 0.05 + a, 0.2], [x + (i - 1.5) * 0.12 + a, 0.68]], 0.055, g.c2); }
    const T = [[-0.4, 0.32], [-0.68, 0.18], [-0.78, -0.1 + s], [-0.66, -0.36 + s], [-0.4, -0.48 + s]]; T.forEach(([x, y]) => carne(c, g, () => elipse(c, x, y, q, q * 0.9), { liso: true, y0: y - q, y1: y + q })); linea(c, [[-0.32, -0.5 + s], [-0.16, -0.48 + s], [-0.12, -0.3 + s]], 0.05, g.c3);
    linea(c, [[0.35, 0.35], [0.62, 0.42], [0.7, 0.18]], 0.08, g.c1); for (const d of [-0.07, 0.07]) carne(c, g, () => elipse(c, 0.76 + d, 0.06, 0.055, 0.16, d * 3), { c1: g.c3, c2: g.c3, liso: true }); carne(c, g, () => tubo(c, [[-0.42, 0.33, G * 0.6], [-0.1, 0.3, G], [0.25, 0.32, G * 0.95], [0.48, 0.34, G * 0.6]]), { y0: 0.1, y1: 0.55 }); ojo(c, 0.42, 0.25, 0.055);
  },
  insecto(c, g, t) {
    const L = N(g, 'largo', 0.32, 0.5), G = N(g, 'grosor', 0.2, 0.36), P = N(g, 'patas', 0.28, 0.5); for (let i = 0; i < 3; i++) for (const d of [0, 1]) { const x = -0.2 + i * 0.24, a = Math.sin(TAU * t + i * 2 + d * 3) * 0.07; linea(c, [[x, 0.22], [x + (i - 1) * 0.12 + a, 0.16], [x + (i - 1) * 0.26 + a, 0.28 + P]], 0.05, d ? g.c2 : sombra(g.c2)); }
    const hx = L + 0.2; adorno(c, g, hx + 0.03, -0.05, g.adorno === 'cuernos' ? 0.9 : 0.7); carne(c, g, () => elipse(c, hx, 0.08, 0.17 + N(g, 'cabeza', 0, 0.07), 0.16), { c1: g.c2, liso: true }); carne(c, g, () => suave(c, [[-L - 0.18, 0.2], [-L, -G * 0.6], [-0.05, -G - 0.05], [L * 0.8, -G * 0.6], [L + 0.05, 0.2], [0, 0.32]]), { y0: -G, y1: 0.3 }); c.beginPath(); c.moveTo(-L - 0.1, 0.16); c.quadraticCurveTo(0, 0.02, L * 0.55, -G * 0.62); c.strokeStyle = tinta(g.c1); c.lineWidth = 0.035; c.stroke(); ojo(c, hx + 0.07, 0.03, 0.06);
  },
  mariposa(c, g, t) {
    const a = 0.72 + 0.28 * Math.sin(TAU * t), W = N(g, 'grosor', 0.36, 0.6); for (const d of [0.75, 1]) { const cc = d < 1 ? sombra(g.c1, 0.2) : g.c1; carne(c, g, () => suave(c, [[0.08, -0.02], [0.45 * d, -W * 1.35 * a], [-0.05, -W * 1.65 * a], [-0.45, -W * 0.9 * a], [-0.12, 0.02]]), { c1: cc, y0: -0.9, y1: 0.1 }); carne(c, g, () => suave(c, [[0, 0], [-0.35, -0.3 * a], [-0.78 * d, -0.12 * a], [-0.62, 0.28 * a], [-0.15, 0.14]]), { c1: g.c3, c2: g.c2, y0: -0.4, y1: 0.3, liso: true }); }
    const L = N(g, 'largo', 0.4, 0.75); adorno(c, { ...g, adorno: 'antenas' }, 0.36, -0.02, 0.6); carne(c, g, () => tubo(c, [[-L, 0.16, 0.035], [-0.2, 0.08, 0.075], [0.15, 0.03, 0.1], [0.38, 0.02, 0.09]]), { c1: g.c2, liso: true }); ojo(c, 0.38, 0, 0.055);
  },
  arana(c, g, t) {
    const P = N(g, 'patas', 0.35, 0.62), A = N(g, 'grosor', 0.24, 0.4); for (let i = 0; i < 4; i++) for (const d of [-1, 1]) { const a = Math.sin(TAU * t + i * 1.9 + d) * 0.05, x = d * 0.12 + (i - 1.5) * 0.07; linea(c, [[x, 0.1], [x + d * P * (0.45 + i * 0.12), -0.3 + i * 0.08 + a], [x + d * P * (0.85 + i * 0.22), 0.55 + a * 0.5]], 0.045, d > 0 ? g.c2 : sombra(g.c2)); }
    carne(c, g, () => elipse(c, -0.28, 0.02, A * 1.05, A), { y0: -A, y1: A }); carne(c, g, () => elipse(c, 0.18, 0.12, 0.2, 0.17), { liso: true }); ojo(c, 0.28, 0.06, 0.055); ojo(c, 0.18, 0.03, 0.045); linea(c, [[0.34, 0.2], [0.38, 0.32]], 0.045, g.c3);
  },
  caracol(c, g, t) {
    const s = Math.sin(TAU * t) * 0.03, R = N(g, 'grosor', 0.32, 0.5), L = N(g, 'largo', 0.55, 0.75); carne(c, g, () => suave(c, [[-L - 0.12 - s, 0.66], [-L * 0.4, 0.42], [L * 0.45, 0.4], [L * 0.75, 0.05], [L + 0.12, 0.05], [L + 0.17 + s, 0.4], [L + 0.05, 0.68], [0, 0.7]]), { c1: g.c2, c2: sombra(g.c2, 0.15), y0: 0, y1: 0.7, liso: true }); for (const d of [0, 0.14]) { linea(c, [[L * 0.85 + d, 0.1], [L * 0.88 + d * 1.6, -0.18 + s]], 0.045, g.c2); ojo(c, L * 0.88 + d * 1.6, -0.2 + s, 0.055); }
    const x = -0.12, y = 0.5 - R; if (g.adorno === 'espinas') for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + i * 0.15); linea(c, [[x + Math.cos(a) * R * 0.9, y + Math.sin(a) * R * 0.9], [x + Math.cos(a) * R * 1.35, y + Math.sin(a) * R * 1.35]], 0.05, g.c3); } carne(c, g, () => elipse(c, x, y, R * 1.05, R), { y0: y - R, y1: y + R }); c.beginPath(); for (let i = 0; i < 44; i++) { const a = i * 0.32, r = R * 0.88 * (1 - i / 46); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.strokeStyle = tinta(g.c1); c.lineWidth = 0.045; c.stroke();
  },
  calamar(c, g, t) {
    const L = N(g, 'largo', 0.4, 0.72), G = N(g, 'grosor', 0.2, 0.38), P = N(g, 'patas', 0.4, 0.75); for (let i = 0; i < 6; i++) { const y = (i - 2.5) * G * 0.3, p = []; for (let k = 0; k <= 5; k++) p.push([-0.05 - k * P / 5, y * (1 + k * 0.16) + Math.sin(TAU * t + k * 1.1 + i * 0.6) * 0.03 * k]); linea(c, p, 0.085 - Math.abs(i - 2.5) * 0.008, i % 2 ? g.c1 : g.c2); }
    if (g.adorno !== 'ninguno') carne(c, g, () => suave(c, [[L * 0.7, -G * 0.5], [L + 0.05, -G * 1.7], [L + 0.27, 0], [L + 0.05, G * 1.7], [L * 0.7, G * 0.5]]), { c1: g.c3, c2: g.c3, liso: true }); carne(c, g, () => tubo(c, [[-0.12, 0, G * 0.75], [0.08, 0, G * 0.85], [L * 0.6, 0, G], [L, 0, G * 0.75], [L + 0.22, 0, G * 0.2]]), { y0: -G, y1: G }); ojo(c, 0.02, -G * 0.22, 0.12);
  },
  estrella(c, g, t) {
    const n = 5 + Math.round(N(g, 'patas', 0, 4)), r = N(g, 'grosor', 0.22, 0.42), R = N(g, 'largo', 0.72, 0.92), p = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU - Math.PI / 2 + Math.sin(TAU * t + i) * 0.05; p.push([Math.cos(a - 0.13) * R, Math.sin(a - 0.13) * R], [Math.cos(a + 0.13) * R, Math.sin(a + 0.13) * R], [Math.cos(a + Math.PI / n) * r, Math.sin(a + Math.PI / n) * r]); } if (g.adorno === 'espinas') pelillos(c, g, r + 0.1, r + 0.1, n * 5, 0.18, 0);
    carne(c, g, () => suave(c, p), { y0: -R, y1: R }); for (let i = 0; i < n; i++) for (let k = 1; k < 4; k++) { const a = (i / n) * TAU - Math.PI / 2; elipse(c, Math.cos(a) * R * k * 0.23, Math.sin(a) * R * k * 0.23, 0.04, 0.04); c.fillStyle = luz(g.c3, 0.3); c.fill(); }
  },
  // ——— Vertebrados ———
  pez(c, g, t) {
    const L = N(g, 'largo', 0.45, 0.72), G = N(g, 'grosor', 0.17, 0.48), Q = N(g, 'cola', 0.18, 0.42), s = Math.sin(TAU * t) * 0.09; carne(c, g, () => suave(c, [[-L * 0.8, s * 0.4], [-L - Q * 0.7, -Q + s], [-L - Q * 0.45, s], [-L - Q * 0.7, Q + s]]), { c1: g.c3, c2: g.c3, liso: true }); if (g.adorno === 'vela' || g.adorno === 'espinas' || g.adorno === 'placas') espalda(c, g, [-0.6, -0.25, 0.1, 0.45].map((k) => [k * L, -G * (0.95 - k * k * 0.7)])); else carne(c, g, () => suave(c, [[-L * 0.45, -G * 0.6], [-L * 0.3, -G - 0.2], [L * 0.05, -G - 0.12], [L * 0.35, -G * 0.7]]), { c1: g.c3, c2: g.c3, liso: true });
    carne(c, g, () => tubo(c, [[-L - 0.04, s * 0.5, G * 0.16], [-L * 0.55, s * 0.2, G * 0.6], [0, 0, G], [L * 0.6, 0, G * 0.86], [L + 0.12, 0.03, G * 0.32]]), { y0: -G, y1: G }); carne(c, g, () => suave(c, [[0.12, G * 0.25], [-0.12, G * 0.2], [-0.27, G * 0.6 + s * 0.8], [0, G * 0.62]]), { c1: g.c3, c2: g.c3, liso: true, w: 0.03 }); if (g.adorno === 'antenas') { linea(c, [[L * 0.6, -G * 0.6], [L * 0.8, -G - 0.4], [L + 0.25, -G - 0.18]], 0.035, tinta(g.c1), false); elipse(c, L + 0.25, -G - 0.16, 0.08, 0.08); c.fillStyle = g.c3; c.fill(); } if (g.adorno === 'colmillos') for (let i = 0; i < 3; i++) linea(c, [[L * 0.75 + i * 0.09, 0.08], [L * 0.75 + i * 0.09, 0.18]], 0.03, '#fff', false); else { c.beginPath(); c.moveTo(L + 0.12, 0.09); c.lineTo(L * 0.78, 0.12); c.strokeStyle = tinta(g.c1); c.lineWidth = 0.03; c.stroke(); } ojo(c, L * 0.66, -G * 0.24, 0.055 + N(g, 'cabeza', 0.01, 0.06));
  },
  anfibio(c, g, t) {
    const G = N(g, 'grosor', 0.2, 0.36), Q = N(g, 'cola', 0, 0.75), s = Math.sin(TAU * t) * 0.03, P = N(g, 'patas', 0.18, 0.34); if (Q > 0.12) carne(c, g, () => tubo(c, [[-0.25, 0.3, G * 0.7], [-0.4 - Q * 0.3, 0.38 + s, G * 0.38], [-0.4 - Q * 0.75, 0.42 - s, 0.03]]), { y0: 0, y1: 0.6 }); linea(c, [[-0.3, 0.35], [-0.5, 0.2 + s], [-0.38, 0.7], [-0.2, 0.72]], 0.12, g.c1); linea(c, [[0.28, 0.4], [0.26, 0.4 + P], [0.4, 0.72]], 0.09, g.c1); adorno(c, g, 0.35, -0.05, 0.6);
    carne(c, g, () => suave(c, [[-0.5, 0.42], [-0.35, 0.28 - G], [0.05, 0.2 - G * 1.1], [0.42, -0.02 - G * 0.5], [0.72, 0.16], [0.6, 0.42], [0.1, 0.4 + G * 0.6], [-0.3, 0.62]]), { y0: -0.2, y1: 0.6 }); c.beginPath(); c.moveTo(0.7, 0.2); c.quadraticCurveTo(0.5, 0.32, 0.32, 0.22); c.strokeStyle = tinta(g.c1); c.lineWidth = 0.035; c.stroke(); ojo(c, 0.42, -0.02 - G * 0.35, 0.1);
  },
  lagarto(c, g, t) {
    const L = N(g, 'largo', 0.32, 0.48), G = N(g, 'grosor', 0.12, 0.24), P = N(g, 'patas', 0.16, 0.36), Q = N(g, 'cola', 0.35, 0.65), K = N(g, 'cabeza', 0.11, 0.19), y = 0.68 - P, s = Math.sin(TAU * t) * 0.05; const o = sombra(g.c1); pata(c, -L + 0.12, y, P, 0.09, TAU * t + 2.8, o, -0.1); pata(c, L - 0.05, y, P, 0.09, TAU * t + 6, o, -0.08); espalda(c, g, [-1.2, -0.75, -0.3, 0.15, 0.6].map((k) => [k * L, y - G * (0.9 - Math.max(0, -k - 0.6) * 0.5)])); const hx = L + 0.24; carne(c, g, () => tubo(c, [[-L - Q, y + 0.1 + s, 0.02], [-L - Q * 0.5, y + 0.06 - s, G * 0.4], [-L, y, G * 0.8], [0, y - 0.02, G], [L, y - 0.04, G * 0.72], [hx, y - 0.12, K], [hx + K * 1.3, y - 0.07, K * 0.45]]), { y0: y - G, y1: y + G }); adorno(c, g, hx - 0.04, y - 0.1 - K * 0.8, 0.55); pata(c, -L + 0.22, y + 0.03, P, 0.1, TAU * t, g.c1, -0.1); pata(c, L - 0.16, y + 0.03, P, 0.1, TAU * t + 3.1, g.c1, -0.08); ojo(c, hx + 0.02, y - 0.17, 0.05); c.beginPath(); c.moveTo(hx + K * 1.5, y - 0.05); c.lineTo(hx - 0.02, y - 0.03); c.strokeStyle = tinta(g.c1); c.lineWidth = 0.025; c.stroke();
  },
  serpiente(c, g, t) {
    const G = N(g, 'grosor', 0.08, 0.16), v = N(g, 'largo', 1, 1.8), e = []; for (let i = 0; i <= 16; i++) { const k = i / 16, a = k > 0.8 ? (k - 0.8) * 2.4 : 0; e.push([(k * 2 - 1) * 0.78, 0.45 + Math.sin(k * v * TAU + TAU * t) * 0.17 * (1 - a) - a * 0.75, G * (0.15 + Math.min(1, k * 3) * 0.85)]); } carne(c, g, () => tubo(c, e), { y0: 0, y1: 0.8 }); const h = e[16]; if (g.adorno === 'cresta') carne(c, g, () => elipse(c, h[0] - 0.1, h[1], G * 1.6, G * 2.4), { c1: g.c3, c2: g.c3, liso: true }); else adorno(c, g, h[0], h[1] - G, 0.5); linea(c, [[h[0] + 0.18, h[1] + 0.02], [h[0] + 0.3, h[1] + 0.03 + Math.sin(TAU * t * 2) * 0.03]], 0.025, '#d63a3a', false); carne(c, g, () => elipse(c, h[0] + 0.06, h[1], G * 1.45, G * 1.05), { liso: true, y0: h[1] - G, y1: h[1] + G }); ojo(c, h[0] + 0.1, h[1] - G * 0.3, 0.05);
  },
  tortuga(c, g, t) {
    const R = N(g, 'largo', 0.44, 0.62), H = N(g, 'grosor', 0.36, 0.62), s = Math.sin(TAU * t) * 0.04, K = N(g, 'cabeza', 0.12, 0.2); pata(c, -R * 0.6, 0.35, 0.33, 0.16, TAU * t, g.c2, 0); pata(c, R * 0.6, 0.35, 0.33, 0.16, TAU * t + 3, g.c2, 0); carne(c, g, () => tubo(c, [[R * 0.6, 0.3, 0.12], [R + 0.12, 0.18 + s, 0.09], [R + 0.25, 0.08 + s, K], [R + 0.36, 0.1 + s, K * 0.6]]), { c1: g.c2, liso: true, y0: 0, y1: 0.4 }); ojo(c, R + 0.27, 0.03 + s, 0.05); espalda(c, g, [-0.5, 0, 0.5].map((k) => [k * R, 0.36 - H * (1.05 - k * k * 0.6)])); carne(c, g, () => suave(c, [[-R - 0.08, 0.42], [-R * 0.85, 0.36 - H * 0.6], [-R * 0.3, 0.32 - H * 1.08], [R * 0.3, 0.32 - H * 1.08], [R * 0.85, 0.36 - H * 0.6], [R + 0.08, 0.42]]), { y0: 0.3 - H, y1: 0.45 }); c.strokeStyle = tinta(g.c1); c.lineWidth = 0.03; for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(k * R * 0.6, 0.36 - H * 0.95); c.lineTo(k * R * 1.2, 0.4); c.stroke(); } c.beginPath(); c.moveTo(-R * 0.85, 0.16); c.quadraticCurveTo(0, 0.02, R * 0.85, 0.16); c.stroke();
  },
  saurio(c, g, t) {
    const G = N(g, 'grosor', 0.16, 0.28), P = N(g, 'patas', 0.36, 0.58), K = N(g, 'cabeza', 0.13, 0.25), Q = N(g, 'cola', 0.4, 0.7), y = 0.8 - P - G * 0.5, s = Math.sin(TAU * t) * 0.04; pata(c, -0.08, y + 0.05, P + G * 0.3, 0.13, TAU * t + 3.1, sombra(g.c1), 0.13); espalda(c, g, [-0.4, -0.2, 0, 0.18].map((x) => [x, y - G * 0.9 - Math.max(0, x) * 0.6])); const hx = N(g, 'largo', 0.38, 0.55), hy = y - 0.42 - G * 0.2; carne(c, g, () => tubo(c, [[-0.3 - Q, y - 0.12 + s, 0.02], [-0.3 - Q * 0.4, y - 0.04 - s, G * 0.42], [-0.15, y, G], [0.15, y - 0.06, G * 0.92], [0.32, y - 0.26, G * 0.5], [hx, hy, K * 0.7]]), { y0: y - 0.5, y1: y + G }); adorno(c, g, hx, hy - K * 0.6, 0.65); carne(c, g, () => suave(c, [[hx - K * 0.9, hy - K * 0.5], [hx, hy - K], [hx + K * 1.2, hy - K * 0.5], [hx + K * 1.75, hy + K * 0.1], [hx + K * 1.5, hy + K * 0.65], [hx, hy + K * 0.8]]), { liso: true, y0: hy - K, y1: hy + K }); linea(c, [[hx + K * 1.6, hy + K * 0.25], [hx + K * 0.4, hy + K * 0.32]], 0.03, tinta(g.c1), false); linea(c, [[0.26, y - 0.05], [0.4, y + 0.06 + s], [0.48, y - 0.02 + s]], 0.06, g.c1); pata(c, 0.02, y + 0.08, P + G * 0.2, 0.15, TAU * t, g.c1, 0.13); ojo(c, hx + K * 0.35, hy - K * 0.3, 0.055);
  },
  cuellilargo(c, g, t) {
    const G = N(g, 'grosor', 0.2, 0.31), C = N(g, 'cabeza', 0.6, 0.95), P = N(g, 'patas', 0.28, 0.42), y = 0.76 - P - G * 0.4, s = Math.sin(TAU * t) * 0.025; for (const [x, f] of [[-0.3, 2.8], [0.14, 5.8]]) pata(c, x, y + 0.1, P + 0.05, 0.15, TAU * t + f, sombra(g.c1), 0); espalda(c, g, [-0.35, -0.15, 0.05].map((x) => [x, y - G * 0.95])); carne(c, g, () => tubo(c, [[-0.95, y + 0.25 + s, 0.02], [-0.65, y + 0.1 - s, G * 0.35], [-0.3, y, G * 0.95], [0.02, y, G], [0.26, y - 0.13, G * 0.6], [0.4, y - C * 0.55, 0.1], [0.5 + s, y - C * 0.95, 0.075]]), { y0: y - C, y1: y + G }); adorno(c, g, 0.53 + s, y - C * 1.03, 0.4); carne(c, g, () => tubo(c, [[0.45 + s, y - C, 0.08], [0.58 + s, y - C, 0.1], [0.75 + s, y - C + 0.04, 0.055]]), { liso: true, y0: y - C - 0.1, y1: y - C + 0.1 }); ojo(c, 0.58 + s, y - C - 0.03, 0.045); for (const [x, f] of [[-0.2, 0], [0.22, 3]]) pata(c, x, y + 0.12, P + 0.04, 0.16, TAU * t + f, g.c1, 0);
  },
  cuadrupedo(c, g, t) {
    bestia(c, g, t, { cola: 0.07, hocico: 0.1, orejas: (x, y, K) => { for (const d of [-0.45, 0.05]) carne(c, g, () => { c.beginPath(); c.moveTo(x + K * d - 0.06, y - K * 0.7); c.lineTo(x + K * d - 0.02, y - K * 1.65); c.lineTo(x + K * d + 0.1, y - K * 0.8); c.closePath(); }, { liso: true, w: 0.035 }); } });
  },
  coloso(c, g, t) {
    bestia(c, { ...g, grosor: 0.6 + 0.4 * (g.grosor ?? 0.5), adorno: g.adorno === 'colmillos' ? 'ninguno' : g.adorno }, t, { cola: 0.05, orejas: (x, y, K) => { if (g.adorno === 'colmillos') { linea(c, [[x + K, y + K * 0.3], [x + K * 1.7, y + K], [x + K * 1.4, y + K * 2.4 + Math.sin(TAU * t) * 0.05]], 0.12, g.c1); linea(c, [[x + K * 0.7, y + K * 0.7], [x + K * 1.5, y + K * 1.7], [x + K * 2.2, y + K * 1.1]], 0.055, '#f6efd8'); } carne(c, g, () => elipse(c, x - K * 0.7, y, K * 0.6, K * 0.9), { c1: sombra(g.c1, 0.15), liso: true }); } });
  },
  ave(c, g, t) {
    const G = N(g, 'grosor', 0.19, 0.32), L = N(g, 'largo', 0.3, 0.45), A = N(g, 'patas', 0.35, 0.75), Q = N(g, 'cola', 0.2, 0.55), K = N(g, 'cabeza', 0.13, 0.21), f = Math.sin(TAU * t); const ala = (o, col) => carne(c, g, () => suave(c, [[0.18 + o, -0.05], [0.05 + o, -A * 0.9 * f - 0.1], [-0.25 + o, -A * 1.25 * f - 0.05], [-0.48 + o, -A * 0.7 * f + 0.05], [-0.22 + o, 0.1]]), { c1: col, c2: g.c3, liso: true }); ala(0.12, sombra(g.c1)); for (const d of [-0.12, 0, 0.12]) hojaP(c, g, -L * 0.8, 0.05, Q + 0.1, Math.PI + d * 2, 0.08, g.c3); linea(c, [[-0.05, G * 0.8], [-0.12, G + 0.2]], 0.04, '#d98a2b'); linea(c, [[0.07, G * 0.8], [0.02, G + 0.2]], 0.04, '#d98a2b'); const hx = L + 0.13, hy = -0.17; adorno(c, g, hx, hy - K * 0.7, 0.55); carne(c, g, () => { c.beginPath(); c.moveTo(hx + K * 0.7, hy - 0.06); c.lineTo(hx + K + 0.21, hy + 0.04); c.lineTo(hx + K * 0.7, hy + 0.09); c.closePath(); }, { c1: '#e9a23a', c2: '#c9741d', liso: true, w: 0.03 }); carne(c, g, () => tubo(c, [[-L - 0.08, 0.03, G * 0.3], [-L * 0.4, 0.03, G * 0.9], [0.08, 0.03, G], [L * 0.8, -0.07, G * 0.75], [hx, hy, K]]), { y0: -0.35, y1: G }); ala(-0.02, g.c1); ojo(c, hx + 0.05, hy - 0.03, 0.055);
  },
  ballena(c, g, t) {
    const G = N(g, 'grosor', 0.22, 0.4), L = N(g, 'largo', 0.5, 0.68), s = Math.sin(TAU * t) * 0.08; carne(c, g, () => suave(c, [[-L * 0.95, 0.02 + s * 0.6], [-L - 0.3, -0.2 + s], [-L - 0.16, 0.02 + s], [-L - 0.3, 0.2 + s]]), { liso: true }); if (g.adorno !== 'ninguno') carne(c, g, () => suave(c, [[-0.25, -G * 0.7], [-0.25, -G - 0.24], [0.02, -G * 0.8]]), { c1: g.c3, c2: g.c1, liso: true }); carne(c, g, () => tubo(c, [[-L - 0.08, s * 0.6, 0.05], [-L * 0.6, s * 0.3, G * 0.5], [-0.1, 0, G * 0.95], [L * 0.6, 0, G], [L + 0.18, 0.05, G * 0.6]]), { y0: -G, y1: G * 0.8 }); carne(c, g, () => suave(c, [[0.25, G * 0.5], [0.05, G * 0.55], [-0.12, G + 0.22 + s], [0.14, G + 0.1 + s]]), { c1: sombra(g.c1, 0.15), liso: true }); c.beginPath(); c.moveTo(L + 0.24, 0.1); c.quadraticCurveTo(L * 0.8, 0.22, L * 0.45, 0.08); c.strokeStyle = tinta(g.c1); c.lineWidth = 0.035; c.stroke(); ojo(c, L * 0.5, -0.03, 0.055);
  },
  primate(c, g, t) {
    const G = N(g, 'grosor', 0.19, 0.3), K = N(g, 'cabeza', 0.2, 0.3), P = N(g, 'patas', 0.32, 0.5), Q = N(g, 'cola', 0, 0.8), y = 0.78 - P - G * 0.7, s = Math.sin(TAU * t) * 0.05; if (Q > 0.2) linea(c, [[-G * 0.8, y + 0.1], [-G - Q * 0.45, y + 0.2], [-G - Q * 0.55, y - 0.25 + s], [-G - Q * 0.25, y - 0.35 + s]], 0.07, g.c1); linea(c, [[-0.02, y - G], [0.3, y - 0.05 + s], [0.42, y + 0.22 - s]], 0.1, sombra(g.c1)); pata(c, 0.05, y + G * 0.7, P, 0.13, TAU * t + 3.1, sombra(g.c1), 0.05); carne(c, g, () => tubo(c, [[0, y + G * 1.15, G * 0.7], [0, y + G * 0.3, G], [0.03, y - G * 0.7, G * 0.92], [0.06, y - G * 1.35, G * 0.5]]), { y0: y - G, y1: y + G }); pata(c, -0.05, y + G * 0.7, P, 0.14, TAU * t, g.c1, 0.05); const hx = 0.1, hy = y - G * 1.3 - K * 0.75; if (g.adorno === 'melena') carne(c, g, () => elipse(c, hx - 0.05, hy, K * 1.45, K * 1.4), { c1: g.c3, c2: g.c3, liso: true }); else adorno(c, g, hx, hy - K * 0.8, 0.6); carne(c, g, () => elipse(c, hx - K * 0.75, hy + 0.02, K * 0.33, K * 0.36), { liso: true }); carne(c, g, () => elipse(c, hx, hy, K, K * 0.95), { liso: true, c2: g.c1 }); carne(c, g, () => elipse(c, hx + K * 0.38, hy + K * 0.2, K * 0.66, K * 0.62), { c1: g.c2, c2: g.c2, liso: true, w: 0.025 }); ojo(c, hx + K * 0.3, hy, 0.055); ojo(c, hx + K * 0.75, hy, 0.05); linea(c, [[-0.05, y - G * 0.95], [-0.26, y + s], [-0.2, y + 0.34 + s]], 0.12, g.c1);
  },
};

export const ADORNOS = ['ninguno', 'cuernos', 'cresta', 'antenas', 'espinas', 'vela', 'melena', 'colmillos', 'placas', 'penacho'];
export const PATRONES = ['liso', 'rayas', 'manchas', 'puntos', 'bandas'];
export const FIJAS = new Set(['tapete', 'alga', 'musgo', 'helecho', 'hierba', 'arbol', 'conifera', 'palmera', 'flor', 'cactus', 'hongo', 'esponja', 'coral', 'anemona']);

export function dibujar(c, forma, g, t) {
  c.save();
  if (g.brillo) {
    const gr = c.createRadialGradient(0, 0, 0.2, 0, 0, 1.15);
    gr.addColorStop(0, luz(g.c3, 0.3) + 'aa'); gr.addColorStop(1, g.c3 + '00');
    c.fillStyle = gr; c.fillRect(-1.2, -1.2, 2.4, 2.4);
  }
  (FORMAS[forma] || FORMAS.coco)(c, g, t);
  c.restore();
}
