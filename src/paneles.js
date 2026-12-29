// Contenido de los paneles
import { mezcla } from './formas.js';
import { retratar, CUADROS } from './modelos3d.js';
import { BIOMAS, NP, PW, MW, MH, Mundo, PLANETAS } from './mundo.js';
import { DISENADAS, GREMIO_NOMBRE, NIVELES, FORMA_NOMBRE } from './catalogo.js';
import { CATACLISMOS } from './cataclismos.js';
import { ERAS } from './vida.js';
import { METAS } from './metas.js';
import { Pelicula } from './pelicula.js';

export const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const nf = (n, d = 0) => n.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });
export const edad = (ma) => reloj(ma).replace(',0 ', ' ');
export function reloj(ma) { const a = Math.max(0, ma) * 1e6; if (a < 1e4) return `${nf(Math.round(a))} años`; if (a < 9.995e5) return `${nf(Math.round(a / 1e3))} mil años`; if (a < 1e9) { const v = a / 1e6; return `${nf(v, v < 100 ? 1 : 0)} ${v < 1.05 ? 'millón' : 'millones'} de años`; } return `${nf(a / 1e6)} millones de años`; }
export const corto = (ma) => (ma < 1 ? `${nf(Math.round(ma * 1000))} mil` : `${nf(ma, ma < 100 ? 1 : 0)} M`);
export function talla(t) { // log10 de gramos → longitud aproximada y masa
  const m = 10 ** t; if (t < -3) { const um = Math.cbrt((m * 6) / Math.PI) * 1e4; return um < 1 ? 'menos de una micra' : um < 1000 ? `${nf(um, um < 10 ? 1 : 0)} micras` : `${nf(um / 1000, 1)} mm`; }
  return m < 1 ? `${nf(m * 1000, m < 0.01 ? 1 : 0)} mg` : m < 1000 ? `${nf(m, m < 10 ? 1 : 0)} g` : m < 1e6 ? `${nf(m / 1000, m < 1e4 ? 1 : 0)} kg` : `${nf(m / 1e6, m < 1e7 ? 1 : 0)} toneladas`;
}
function poblacion(s) { const n = s.total * 10 ** (15.5 - (s.tam + 13) * 0.55); const e = [[1e18, 'trillones'], [1e12, 'billones'], [1e6, 'millones']].find(([v]) => n >= v); return e ? `${nf(n / e[0], n / e[0] < 10 ? 1 : 0)} ${e[1]}` : nf(Math.round(n / 100) * 100); }
const CORAZON = '<svg class="cor" viewBox="0 0 24 24"><path d="M12 20.500C5 15.500 2.500 12 2.500 8.300 2.500 5.500 4.600 3.500 7.200 3.500c2 0 3.700 1.100 4.800 3 1.100-1.900 2.800-3 4.800-3 2.600 0 4.700 2 4.700 4.800 0 3.700-2.500 7.200-9.500 12.200z"/></svg>';
const retrato = (cv, s, px, t = 0.2) => retratar(cv, s, px, Math.floor(t * CUADROS) % CUADROS);
const fondoDe = (s) => { let b = 0; for (let i = 0; i < 13; i++) if (s.afin[i] > s.afin[b]) b = i; const c = BIOMAS[b].color; return `rgb(${c.map((v) => Math.round(v * 0.62 + 40)).join()})`; };
const tendencia = (s) => { const h = s.hist, a = h[Math.max(0, h.length - 6)]; if (!a || h.length < 3) return 0; const k = s.total / (a[1] || 1); return k > 1.12 ? 1 : k < 0.88 ? -1 : 0; };
function chip(s, op) { const b = el(`<button class="chip${s.muere !== null ? ' x' : ''}"><canvas></canvas><span></span></button>`); b.lastChild.textContent = s.nombre + (s.muere !== null ? ' †' : ''); retrato(b.firstChild, s, 36); b.onclick = () => op.especie(s); return b; }

export function especies(op, v, tab = 'vivas') {
  const r = el(`<div><h2>Especies</h2><div class="pest"></div><div class="rejilla"></div></div>`), P = r.querySelector('.pest'), G = r.querySelector('.rejilla');
  const ext = [...v.todas.values()].filter((s) => s.muere !== null).sort((a, b) => b.muere - a.muere);
  for (const [k, t] of [['vivas', `Vivas ${v.sp.length}`], ['cien', `Colección ${v.vistas.size}/100`], ['ext', `Extintas ${v.extintas}`]]) { const b = el(`<button class="${k === tab ? 'on' : ''}">${t}</button>`); b.onclick = () => op.panel('especies', k); P.append(b); }
  const pinta = (s, sub, falta, fn) => { const b = el(`<button class="${falta ? 'falta' : ''}"><canvas></canvas><span></span><small></small></button>`); b.children[1].textContent = falta ? 'Sin descubrir' : s.nombre; b.children[2].textContent = sub; b.onclick = fn; cola.push([b.firstChild, s]); if (s.fav) b.insertAdjacentHTML('beforeend', CORAZON); return b; }, cola = [];
  if (tab === 'cien') { const por = new Map(); for (const s of v.todas.values()) if (s.base >= 0 && !por.has(s.base)) por.set(s.base, s); for (const d of DISENADAS) { const s = por.get(d.base), hay = v.vistas.has(d.base); G.append(pinta(s || d, hay ? (s && s.muere === null ? 'viva' : 'extinta') : ERAS[d.nivel].replace('Era de los ', '').replace('Era de las ', '').replace('Era ', ''), !hay, () => (s ? op.especie(s) : op.pista(d)))); } }
  else { const l = tab === 'vivas' ? [...v.sp].sort((a, b) => !!b.fav - !!a.fav || b.nivel - a.nivel || b.tam - a.tam) : ext.slice(0, 160); for (const s of l) { const q = tendencia(s); G.append(pinta(s, tab === 'vivas' ? (q > 0 ? 'en aumento' : q < 0 ? 'en declive' : FORMA_NOMBRE[s.forma]) : `duró ${corto(s.muere - s.nace)}`, false, () => op.especie(s))); } if (!l.length) G.replaceWith(el(`<p class="tenue">${tab === 'ext' ? 'Todavía no se ha extinguido nadie.' : 'No queda nada vivo. Usa «Semilla de vida» en Cataclismos.'}</p>`)); }
  const paso = () => { for (let i = 0; i < 8 && cola.length; i++) { const [c, s] = cola.shift(); retrato(c, s, 88); } if (cola.length && (r.isConnected || !paso.ya)) requestAnimationFrame(paso); paso.ya = 1; }; requestAnimationFrame(paso); return r;
}

export function pista(op, d) { const r = el(`<div><h2>Sin descubrir</h2><p class="desc"></p></div>`); r.querySelector('p').textContent = `Esta especie pertenece a la ${ERAS[d.nivel].toLowerCase().replace('era', 'era')} y vive en ${d.biomas.map((b) => BIOMAS.find((x) => x.id === b).nombre.toLowerCase()).join(', ')}. Aparecerá si un linaje cercano llega hasta ahí con oxígeno suficiente.`; return r; }

export function especie(op, v, s) {
  const viva = s.muere === null, q = tendencia(s), est = viva ? v.estres(s) : 0;
  const r = el(`<div><div class="ficha"><canvas id="rt"></canvas><div><h2></h2><div class="latin"></div><div class="estado"></div></div></div><p class="desc"></p><div class="acc"></div><dl class="datos"></dl><h3>Población</h3><canvas class="graf b"></canvas><h3>Dónde vive bien</h3><div class="bio"></div><h3>Temperatura que tolera</h3><div class="termo"><div class="r"></div><div class="q"></div></div><div class="fam"></div></div>`), $ = (k) => r.querySelector(k);
  $('h2').textContent = s.nombre; $('.latin').textContent = s.latin; if (op.tieneVoz(s)) { const b = el('<button class="oye" aria-label="Escuchar al narrador"><svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>Escuchar</button>'); b.onclick = () => op.escuchar(s); $('.estado').after(b); } const E = $('.estado');
  E.textContent = !viva ? `Extinta hace ${edad(v.t - s.muere)}, por ${s.causa}` : est > 0.25 ? 'Lucha por sobrevivir al cataclismo' : q < 0 ? 'En declive' : q > 0 ? 'En aumento' : 'Estable'; if (!viva || est > 0.25 || q < 0) E.classList.add('mal');
  const bi = [...s.afin].map((a, i) => [a, i]).filter(([a]) => a > 0.08).sort((a, b) => b[0] - a[0]);
  $('.desc').textContent = s.desc || `${GREMIO_NOMBRE[s.gremio]} que surgió por mutación${v.todas.get(s.padre) ? ' de ' + v.todas.get(s.padre).nombre : ''}. ${s.vel > 0.6 ? 'Es veloz' : s.def > 0.6 ? 'Está bien protegido contra depredadores' : s.fert > 0.65 ? 'Se reproduce muy rápido' : 'Se especializa'}${s.vel > 0.6 || s.def > 0.6 || s.fert > 0.65 ? ' y vive' : ''} en ${bi.slice(0, 2).map(([, i]) => BIOMAS[i].nombre.toLowerCase()).join(' y ') || 'refugios aislados'}.`;
  if (viva) { const a = el('<button class="boton">Seguir en el mapa</button>'); a.onclick = () => op.seguir(s); const b = el('<button class="boton b">Ver territorio</button>'); b.onclick = () => op.territorio(s); const f = el(`<button class="boton b fav" aria-pressed="${!!s.fav}">${CORAZON}<span></span></button>`), tx = () => { f.setAttribute('aria-pressed', !!s.fav); f.lastChild.textContent = s.fav ? 'Es tu favorita' : 'Hacerla favorita'; }; tx(); f.onclick = () => { op.favorita(s); tx(); }; $('.acc').append(a, b, f);
    if (s.base < 0) { const n = el('<button class="boton b">Ponerle nombre</button>'); n.onclick = () => { const F = el('<form class="nombra"><input maxlength="28" autocomplete="off" aria-label="Nombre de la especie"><button class="boton">Guardar</button></form>'), i = F.firstChild; i.value = s.nombre; F.onsubmit = (e) => { e.preventDefault(); const t = i.value.replace(/\s+/g, ' ').trim(); if (t) { op.nombrar(s, t); $('h2').textContent = s.nombre; } F.replaceWith(n); }; n.replaceWith(F); i.focus(); i.select(); }; $('.acc').append(n); } }
  const D = [['Alimento', GREMIO_NOMBRE[s.gremio]], ['Clase', `${FORMA_NOMBRE[s.forma]}, nivel ${s.nivel}: ${NIVELES[s.nivel].toLowerCase()}`], ['Tamaño', talla(s.tam)], ...(viva ? [['Individuos', poblacion(s)]] : []), [viva ? 'Antigüedad' : 'Duró', edad((viva ? v.t : s.muere) - s.nace)], ['Especies hijas', s.hijos]]; for (const [k, x] of D) $('.datos').append(el(`<dt>${k}</dt>`), el(`<dd>${x}</dd>`));
  for (const [a, i] of bi) $('.bio').append(el(`<div class="barra" style="--v:${Math.round(a * 100)}%;--c:rgb(${BIOMAS[i].color.map((c) => Math.round(c * 0.75 + 64)).join()})"><span>${BIOMAS[i].nombre}</span><i></i></div>`));
  const pc = (t) => Math.max(0, Math.min(100, ((t + 30) / 95) * 100)), a = s.temp - s.tol, b = s.temp + s.tol, T = $('.termo'); T.querySelector('.q').style.cssText = `left:${pc(a)}%;width:${pc(b) - pc(a)}%`; for (const t of [a, b]) T.append(el(`<span style="left:${Math.max(5, Math.min(95, pc(t)))}%">${Math.round(t)} °C</span>`));
  const F = $('.fam'), pa = v.todas.get(s.padre), hj = [...v.todas.values()].filter((x) => x.padre === s.id); if (pa) { const l = [s]; for (let p = pa; p && l.length < 200; p = v.todas.get(p.padre)) l.unshift(p); F.append(el('<h3>De dónde viene</h3>'), el(`<p class="tenue">${l.length > 2 ? `${l.length - 1} antepasados en ${edad(s.nace - l[0].nace)}, desde ${l[0].nombre}.` : `Desciende directamente de ${pa.nombre}.`}</p>`)); const c = el('<div class="linea"></div>'); l.forEach((x) => { const b = el(`<button class="${x === s ? 'yo' : ''}${x.muere !== null ? ' x' : ''}"><canvas></canvas><span></span><small>${corto(x.nace)}</small></button>`); b.children[1].textContent = x.nombre; b.disabled = x === s; b.onclick = () => op.especie(x); c.append(b); }); F.append(c); requestAnimationFrame(() => { [...c.children].forEach((b, i) => retrato(b.firstChild, l[i], 56)); c.scrollLeft = c.scrollWidth; }); } if (hj.length) { F.append(el('<h3>Dio origen a</h3>')); const c = el('<div class="chips"></div>'); hj.slice(-14).reverse().forEach((x) => c.append(chip(x, op))); F.append(c); }
  const rt = $('#rt'); rt.style.background = fondoDe(s); let t0 = performance.now(); const anim = (n) => { if (!r.isConnected && n - t0 > 400) return; retrato(rt, s, 128, ((n - t0) / 1700) % 1); requestAnimationFrame(anim); }; requestAnimationFrame(anim);
  requestAnimationFrame(() => linea($('.graf'), s.hist, 1, '#c3e065')); return r;
}
function lienzoDe(cv) { const d = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; cv.width = w * d; cv.height = h * d; const c = cv.getContext('2d'); c.scale(d, d); return [c, w, h]; }
function linea(cv, h, k, col, marcas = []) {
  if (!cv.isConnected) return; const [c, w, H] = lienzoDe(cv); if (h.length < 2) { c.fillStyle = '#a9bdb6'; c.font = '15px "Alegreya Sans"'; c.fillText('Aún no hay datos suficientes.', 0, 22); return; }
  const t0 = h[0][0], t1 = h[h.length - 1][0] || 1, mx = Math.max(...h.map((x) => x[k])) * 1.08 || 1, X = (t) => ((t - t0) / (t1 - t0 || 1)) * w, Y = (y) => H - 16 - (y / mx) * (H - 22);
  for (const m of marcas) { if (m.t < t0) continue; c.fillStyle = '#ff7a5555'; c.fillRect(X(m.t) - 1, 4, 2, H - 20); }
  c.beginPath(); c.moveTo(0, H - 16); h.forEach((x) => c.lineTo(X(x[0]), Y(x[k]))); c.lineTo(w, H - 16); c.fillStyle = col + '2e'; c.fill(); c.beginPath(); h.forEach((x, i) => c[i ? 'lineTo' : 'moveTo'](X(x[0]), Y(x[k]))); c.strokeStyle = col; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
  c.fillStyle = '#a9bdb6'; c.font = '12.5px "Alegreya Sans"'; c.fillText(`hace ${corto(t1 - t0)}`, 0, H - 2); c.textAlign = 'right'; c.fillText('ahora', w, H - 2);
}

export function ecosistema(op, v, p, celda) {
  const m = v.mundo, b = celda ?? m.pBio[p], B = BIOMAS[b], l = v.sp.filter((s) => s.pop[p] > 0).sort((a, c) => c.pop[p] - a.pop[p]);
  const r = el(`<div><h2>${B.nombre}</h2><p class="tenue">${Math.round(m.pTem[p])} °C de media. ${l.length === 1 ? 'Una especie vive' : `${l.length || 'Ninguna'} especie${l.length === 1 ? '' : 's'} ${l.length ? 'viven' : 'vive'}`} en este lugar.</p></div>`);
  const grupos = [['Producen alimento', (s) => s.gremio < 2], ['Comen plantas, algas o plancton', (s) => s.gremio === 4 || s.gremio === 3], ['Cazan', (s) => s.gremio === 5 || s.gremio === 6], ['Reciclan los restos', (s) => s.gremio === 2]];
  for (const [t, f] of grupos) { const q = l.filter(f); if (!q.length) continue; r.append(el(`<h3>${t}</h3>`)); const c = el('<div class="chips"></div>'); q.slice(0, 16).forEach((s) => c.append(chip(s, op))); r.append(c); } return r;
}

export function linaje(op, v) {
  const r = el(`<div><h2>Árbol de la vida</h2><p class="tenue">Cada línea es una especie, del origen (izquierda) a hoy (derecha). Las franjas rojas son cataclismos. Toca una línea para abrirla.</p><canvas id="arbol"></canvas></div>`), cv = r.querySelector('canvas');
  // Vivas, sus antepasados y las extintas más relevantes
  const incl = new Set(), sube = (s) => { while (s && !incl.has(s.id)) { incl.add(s.id); s = v.todas.get(s.padre); } }; for (const s of v.sp) sube(s); [...v.todas.values()].filter((s) => s.muere !== null).sort((a, b) => (b.base >= 0) * 50 + b.hijos * 8 + b.muere - b.nace - ((a.base >= 0) * 50 + a.hijos * 8 + a.muere - a.nace)).slice(0, 90).forEach(sube);
  const hijos = new Map(), raiz = []; for (const id of incl) { const s = v.todas.get(id); if (incl.has(s.padre)) { if (!hijos.has(s.padre)) hijos.set(s.padre, []); hijos.get(s.padre).push(s); } else raiz.push(s); }
  const orden = [], pila = raiz.sort((a, b) => a.nace - b.nace).reverse(); while (pila.length) { const s = pila.pop(); orden.push(s); (hijos.get(s.id) || []).sort((a, b) => a.nace - b.nace).forEach((h) => pila.push(h)); }
  const A = 17; cv.style.height = orden.length * A + 30 + 'px'; const fila = new Map(orden.map((s, i) => [s.id, i]));
  requestAnimationFrame(() => {
    if (!cv.isConnected) return; const d = Math.min(devicePixelRatio || 1, orden.length * A > 5000 ? 1.5 : 2.5), w = cv.clientWidth, h = cv.clientHeight; cv.width = w * d; cv.height = h * d; const c = cv.getContext('2d'); c.scale(d, d); const an = w - 128, X = (t) => 2 + (t / (v.t || 1)) * an, Y = (i) => 24 + i * A;
    const paso = [1, 2, 5, 10, 25, 50, 100, 200, 250, 500, 1000, 2500].find((p) => v.t / p < 5) || 5000; c.font = '12px "Alegreya Sans"'; c.fillStyle = '#a9bdb6'; for (let t = 0; t <= v.t; t += paso) { c.fillStyle = '#2b4a4c'; c.fillRect(X(t), 14, 1, h); c.fillStyle = '#a9bdb6'; c.fillText(t ? `${t} M` : 'origen', X(t), 10); }
    for (const e of v.cronica) if (e.tipo === 'cataclismo') { c.fillStyle = '#ff7a5538'; c.fillRect(X(e.t) - 1.5, 14, 3, h); }
    for (const s of orden) { const i = fila.get(s.id), y = Y(i), x = X(s.nace), z = X(s.muere ?? v.t), col = mezcla(s.look.c1, '#f0ead9', 0.25), viva = s.muere === null; c.globalAlpha = viva ? 1 : 0.5; if (fila.has(s.padre)) { c.strokeStyle = '#5f7f7c'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, Y(fila.get(s.padre))); c.lineTo(x, y); c.stroke(); } c.strokeStyle = col; c.lineWidth = viva ? 3 : 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(Math.max(z, x + 2), y); c.stroke(); if (!viva) { c.fillStyle = col; c.fillRect(z - 1, y - 4, 2, 8); } else { c.fillStyle = '#f0ead9'; c.font = `${s.base >= 0 ? 700 : 500} 12.5px "Alegreya Sans"`; let n = s.nombre; while (c.measureText(n).width > 120) n = n.slice(0, -2); c.fillText(n === s.nombre ? n : n + '…', an + 8, y + 4); } } c.globalAlpha = 1;
  });
  cv.onclick = (e) => { const s = orden[Math.round((e.offsetY - 24) / A)]; if (s) op.especie(s); }; return r;
}

export function cronica(op, v) {
  const cat = v.cronica.filter((c) => c.tipo === 'cataclismo'), r = el(`<div><h2>Crónica del planeta</h2><button class="verpeli"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><span><b>La película del planeta</b><small>Todo lo que ha pasado, desde el origen, en medio minuto</small></span></button><h3>Especies vivas</h3><canvas class="graf" data-k="1"></canvas><h3>Oxígeno en el aire (%)</h3><canvas class="graf b" data-k="3"></canvas><h3>Temperatura media (°C)</h3><canvas class="graf b" data-k="2"></canvas><h3>Lo que ha pasado</h3><ul class="lista"></ul></div>`), U = r.querySelector('ul');
  const pe = r.querySelector('.verpeli'); pe.hidden = v.album.length < 6; pe.onclick = () => op.pelicula();
  const col = ['', '#c3e065', '#ffb066', '#6cc3cf']; requestAnimationFrame(() => r.querySelectorAll('.graf').forEach((g) => linea(g, v.hist, +g.dataset.k, col[g.dataset.k], cat)));
  for (const e of [...v.cronica].reverse().slice(0, 170)) { const li = el(`<li><time>${corto(e.t)}</time></li>`), s = e.id && v.todas.get(e.id), x = el(s || e.ev ? '<button></button>' : '<span></span>'); x.textContent = e.txt; if (e.tipo === 'cataclismo' || e.tipo === 'fin') x.className = 'f'; if (e.tipo === 'era' || e.tipo === 'don') x.className = 'v'; if (s) x.onclick = () => op.especie(s); else if (e.ev) { x.className = 'ev'; x.onclick = () => op.balance(e.ev); } li.append(x); U.append(li); } return r;
}

const ICO = { meteorito: '<circle cx="8.5" cy="15.500" r="5"/><path d="M12.500 11.500L21 3M9 7l5-5M17 15l5-5"/>', supervolcan: '<path d="M2 21l6-11h8l6 11zM9 7c0-3 3-2 3-5M14 7c0-2 2-2 2-4"/>', glaciacion: '<path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10M12 6l-2.500-2M12 6l2.500-2M12 18l-2.500 2M12 18l2.500 2"/>', invernadero: '<circle cx="12" cy="12" r="4.500"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', anoxia: '<path d="M2 7c3-3 5 3 8 0s5 3 8 0 3 1 4 0M7 13l5 5M12 13l-5 5M15 14h5"/>', gamma: '<path d="M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z"/>', pandemia: '<circle cx="12" cy="12" r="5"/><path d="M12 7V3M12 21v-4M7 12H3M21 12h-4M8.500 8.500L5.500 5.500M18.500 18.500l-3-3M15.500 8.500l3-3M5.500 18.500l3-3"/>', sequia: '<path d="M2 9h20M7 9l3 5-3 7M10 14h6l2 7M15 9l1 5"/>', diluvio: '<path d="M2 14c3-3 5 3 8 0s5 3 8 0 3 1 4 0M2 19c3-3 5 3 8 0s5 3 8 0 3 1 4 0M12 9V2M8.500 5L12 1.500 15.500 5"/>', floracion: '<path d="M12 22V11M12 15c-4 0-6-2-6-5 4 0 6 2 6 5zM12 12c0-4 2-7 6-8 0 5-2 8-6 8z"/>', mutagenos: '<path d="M7 2c0 7 10 5 10 11S7 16 7 22M17 2c0 7-10 5-10 11s10 3 10 9M8.500 5h7M8.500 19h7"/>', panspermia: '<circle cx="12" cy="13" r="7"/><circle cx="12" cy="13" r="2.200"/><path d="M18 4l3-2M20 8l2-1"/>' };
// Reproductor de la película: mapa, seres de cada época y una barra para ir a cualquier momento
export function pelicula(op, v) {
  const P = new Pelicula(v), r = el(`<div class="peli"><h2>La película del planeta</h2><div class="mapa"><canvas></canvas><p></p></div><div class="pie"><b></b><span></span></div><div class="mando"><button aria-label="Pausa"><svg viewBox="0 0 24 24"></svg></button><input type="range" min="0" max="1000" value="0" aria-label="Momento"></div><h3>Vivían entonces</h3><div class="linea"></div></div>`), $ = (k) => r.querySelector(k), cv = $('canvas'), i = $('input'), D = 32;
  let q = 0, va = true, an = 0, hechos = '', tS = -1e9, sucio = true; const icono = () => { $('.mando svg').innerHTML = va ? '<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/>' : '<path d="M8 5v14l11-7z"/>'; $('.mando button').setAttribute('aria-label', va ? 'Pausa' : 'Reproducir'); };
  const pinta = (n) => {
    const t = P.ini + (P.fin - P.ini) * q; if (!cv.width || cv._w !== cv.clientWidth) { cv._w = cv.clientWidth; const w = Math.min(1080, Math.round(cv.clientWidth * Math.min(2.5, devicePixelRatio || 1))); cv.width = w; cv.height = Math.round(w * MH / MW); }
    const k = P.pinta(t, cv); $('.pie b').textContent = reloj(t); $('.pie span').textContent = `${k} especie${k === 1 ? '' : 's'}`; i.value = q * 1000; i.style.setProperty('--v', q * 100 + '%'); const e = P.suceso(t), c = $('.mapa p'), re = e && t - e.t < (P.fin - P.ini) * 0.07; c.classList.toggle('on', !!re); if (re && c.textContent !== e.txt) { c.textContent = e.txt; c.classList.toggle('f', e.tipo === 'cataclismo' || e.tipo === 'fin'); }
    if (n - tS > 650 || !va) { const l = P.vivian(t), id = l.map((s) => s.id).join(); tS = n; if (id !== hechos) { hechos = id; const L = $('.linea'); L.replaceChildren(...l.map((s) => { const b = el('<button><canvas></canvas><span></span></button>'); b.children[1].textContent = s.nombre; b.onclick = () => op.especie(s); return b; })); l.forEach((s, j) => retrato(L.children[j].firstChild, s, 56)); } }
  };
  const paso = (n) => { if (!r.isConnected) { if (n - r._t0 > 500) return; } else if (n - an > 45) { const dt = Math.min(0.2, (n - an) / 1000); an = n; if (va) { q = Math.min(1, q + dt / D); sucio = true; if (q >= 1) { va = false; icono(); } } if (sucio) { sucio = false; pinta(n); } } requestAnimationFrame(paso); };
  i.oninput = () => { q = i.value / 1000; va = false; icono(); sucio = true; }; $('.mando button').onclick = () => { va = !va; if (va && q >= 1) q = 0; icono(); }; icono(); requestAnimationFrame((n) => { r._t0 = an = n; paso(n); }); return r;
}

export function cataclismos(op) {
  const r = el('<div><h2>Cataclismos</h2><p class="tenue">El tiempo se frena para que veas quién resiste.</p><div class="d1"></div><h3 style="margin-top:26px">Dones</h3><div class="d2"></div></div>');
  for (const [k, C] of Object.entries(CATACLISMOS)) { const b = el(`<button class="cat${C.don ? ' don' : ''}"><svg viewBox="0 0 24 24">${ICO[k]}</svg><div><b>${C.nombre}</b><span>${C.desc}</span></div></button>`); b.onclick = () => op.lanzar(k); r.querySelector(C.don ? '.d2' : '.d1').append(b); } return r;
}
export function ajustes(op, v, aj) {
  const r = el(`<div><h2>Ajustes</h2><div style="height:12px"></div></div>`), fila = (t, s, on, fn) => { const b = el(`<button class="fila${on ? ' on' : ''}" role="switch" aria-checked="${on}"><div>${t}<small>${s}</small></div><div class="sw"></div></button>`); b.onclick = () => { const x = b.classList.toggle('on'); b.setAttribute('aria-checked', x); fn(x); }; r.append(b); };
  fila('Desastres naturales', 'El planeta sufre cataclismos por su cuenta', v.natural, (x) => { v.natural = x; op.guardar(); });
  fila('El tiempo sigue sin ti', 'Al volver, habrán pasado mil años por cada segundo de ausencia', aj.ausente, (x) => op.ajuste('ausente', x));
  fila('Avisos de especies nuevas', 'Mensajes sobre el mapa cuando algo nace o se extingue', aj.avisos, (x) => op.ajuste('avisos', x));
  const son = el('<div class="sonido"><h3>Sonido</h3></div>'); for (const [k, t] of [['musica', 'Música'], ['efectos', 'Ambiente y efectos'], ['voz', 'Narrador']]) { const f = el(`<label class="desliza"><span>${t}</span><input type="range" min="0" max="1" step="0.05" value="${aj[k]}" aria-label="${t}"></label>`), i = f.querySelector('input'), p = () => i.style.setProperty('--v', i.value * 100 + '%'); p(); i.oninput = () => { p(); op.ajuste(k, +i.value); }; i.onchange = () => op.prueba(k); son.append(f); } r.querySelector('h2').after(son);
  fila('Día y noche', 'La luz cambia cuando miras de cerca', aj.dia, (x) => op.ajuste('dia', x));
  fila('Vibración', 'El teléfono vibra con los cataclismos y los logros', aj.vibra, (x) => op.ajuste('vibra', x));
  const g = el('<button class="boton b" style="margin-top:16px">Ver la guía otra vez</button>'); g.onclick = () => op.guia(); r.append(g);
  r.append(el(`<p class="tenue" style="margin:16px 0">Planeta número ${v.semilla}, ${PLANETAS[v.mundo.tipo].nombre.toLowerCase()}. Han surgido ${nf(v.nacidas)} especies y se han extinguido ${nf(v.extintas)}.</p>`)); const b = el('<button class="boton r">Crear otro planeta</button>'); b.onclick = () => op.planetas(); r.append(b); return r;
}

export function metas(op, v, M) {
  const r = el(`<div><h2>Metas</h2><p class="tenue">${M.cuantas} de ${METAS.length} cumplidas. Las conservas aunque crees otro planeta.</p><div class="metas"></div></div>`), G = r.querySelector('.metas');
  const l = METAS.map((m) => ({ m, h: M.hechas[m.id], a: M.avance(m, v) })).sort((a, b) => !!a.h - !!b.h || (a.h ? 0 : b.a - a.a));
  for (const { m, h, a } of l) { const [q, z] = m.f(v, M.x), d = el(`<div class="meta${h ? ' ok' : ''}"><svg viewBox="0 0 24 24">${h ? '<circle cx="12" cy="12" r="9"/><path d="M7.5 12.500l3 3 6-6.500"/>' : '<circle cx="12" cy="12" r="9"/>'}</svg><div><b>${m.n}</b><span>${m.d}</span>${h ? `<small>A los ${edad(h.t)}, en el planeta ${h.s}</small>` : z > 1 ? `<i style="--v:${Math.round(a * 100)}%"></i><small>${nf(Math.floor(Math.min(q, z)))} de ${nf(z)}${m.u ? ' ' + m.u : ''}</small>` : ''}</div></div>`); G.append(d); } return r;
}

// Quién cayó y quién resistió en un cataclismo: ev = [tipo, t, especies antes, extintas]
export function balance(op, v, ev) {
  const [tipo, t, antes, muertas] = ev, C = CATACLISMOS[tipo], p = antes ? muertas / antes : 0, fin = t + C.dur + 0.5, todas = [...v.todas.values()];
  const caidas = todas.filter((s) => s.muere !== null && s.muere >= t - 0.001 && s.muere <= fin).sort((a, b) => (b.base >= 0) - (a.base >= 0) || b.nivel - a.nivel), firmes = v.sp.filter((s) => s.nace < t).sort((a, b) => b.nivel - a.nivel || b.total - a.total), nuevas = v.sp.filter((s) => s.nace >= t).sort((a, b) => b.nivel - a.nivel);
  const r = el(`<div><h2>Después de: ${C.nombre.toLowerCase()}</h2><p class="desc"></p><div class="saldo" style="--v:${Math.round(p * 100)}%"><i></i></div><div class="pies"><span>${muertas} ${muertas === 1 ? 'extinta' : 'extintas'}</span><span>${Math.max(0, antes - muertas)} resistieron</span></div></div>`);
  r.querySelector('.desc').textContent = p >= 0.5 ? 'Fue una extinción masiva. Los nichos vacíos son una oportunidad para quien siga en pie.' : p >= 0.25 ? 'Fue un golpe muy duro. Harán falta millones de años para recuperar esta diversidad.' : p >= 0.08 ? 'La vida aguantó, aunque con pérdidas.' : 'Casi nadie cayó: la vida estaba preparada.';
  const grupo = (x, l) => { if (!l.length) return; r.append(el(`<h3>${x}</h3>`)); const c = el('<div class="chips"></div>'); l.slice(0, 18).forEach((s) => c.append(chip(s, op))); if (l.length > 18) c.append(el(`<span class="tenue mas">y ${l.length - 18} más</span>`)); r.append(c); };
  grupo('No lo lograron', caidas); grupo('Siguen aquí', firmes); grupo('Aparecieron después', nuevas); return r;
}

// Una frase corta para el modo documental
export function frase(v, s) { if (s.desc) return s.desc; const p = v.todas.get(s.padre), a = v.t - s.nace; return `${GREMIO_NOMBRE[s.gremio]}${p ? `, desciende de ${p.nombre}` : ''}. ${a < 1 ? 'Acaba de aparecer' : `Lleva ${edad(a)} en el planeta`} y ${tendencia(s) < 0 ? 'cada vez quedan menos' : tendencia(s) > 0 ? 'su población crece' : 'se mantiene estable'}.`; }

// Elegir planeta: cada tarjeta enseña el mapa que de verdad se va a crear
export function planetas(op, v) {
  const r = el('<div><h2>Elige tu próximo planeta</h2><p class="tenue">Al crearlo se borra el planeta actual. Tus metas se conservan.</p><div class="mundos"></div><button class="boton b">Mostrar otros mapas</button></div>'), G = r.querySelector('.mundos'); let turno = 0;
  const llena = () => {
    const yo = ++turno, cola = []; G.replaceChildren();
    for (const [id, T] of Object.entries(PLANETAS)) { const sem = (Math.random() * 1e6) | 0, b = el(`<button><canvas width="${MW}" height="${MH}"></canvas><b>${T.nombre}</b><span>${T.d}</span></button>`); let seg = false; const s = b.querySelector('span'); b.onclick = () => { if (seg) return op.nuevo(sem, id); seg = true; b.classList.add('seg'); s.textContent = 'Toca otra vez para crear este planeta y borrar el actual.'; setTimeout(() => { seg = false; b.classList.remove('seg'); s.textContent = T.d; }, 5000); }; G.append(b); cola.push([b.firstChild, sem, id, T]); }
    const paso = () => { if (yo !== turno || !cola.length || (!r.isConnected && paso.ya)) return; paso.ya = r.isConnected; const [cv, sem, id, T] = cola.shift(), m = new Mundo(sem, null, id), i = new ImageData(MW, MH); m.calcular({ dT: T.dT, mar: 0, hum: T.hum }); m.pintar(i.data, new Float32Array(NP).fill(0.8), new Float32Array(NP).fill(0.15)); cv.getContext('2d').putImageData(i, 0, 0); cv.classList.add('on'); setTimeout(paso, 30); }; setTimeout(paso, 60);
  };
  r.querySelector('.boton').onclick = llena; llena(); return r;
}
