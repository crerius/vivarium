import { Vida, ERAS } from './vida.js';
import { Escena } from './escena.js';
import { CATACLISMOS } from './cataclismos.js';
import * as P from './paneles.js';
import { cuadro } from './modelos3d.js';

const $ = (id) => document.getElementById(id), CLAVE = 'vivarium.1';
const VEL = [[0, '', 'pausa'], [1e3, '1 mil', 'años/s'], [25e3, '25 mil', 'años/s'], [25e4, '250 mil', 'años/s'], [1e6, '1 M', 'años/s'], [5e6, '5 M', 'años/s']];
const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
let aj = { vel: 3, ausente: true, avisos: true, ...leer(CLAVE + '.aj') }, vida, esc, panel = null, listo = false, apunta = null, sinSitio = false;

function guardar() { if (!vida || !listo) return; try { localStorage.setItem(CLAVE, JSON.stringify({ g: vida.guardar(), real: Date.now(), cam: esc.cam })); localStorage.setItem(CLAVE + '.aj', JSON.stringify(aj)); } catch (e) { if (!sinSitio) { sinSitio = true; aviso({ txt: 'No se pudo guardar: falta espacio en el teléfono.', peso: 3 }); } } }

// ——— Panel ———
const op = {
  panel(n, x) { abrir(n, () => (n === 'especies' ? P.especies(op, vida, x) : n === 'linaje' ? P.linaje(op, vida) : n === 'cronica' ? P.cronica(op, vida) : n === 'cataclismos' ? P.cataclismos(op) : P.ajustes(op, vida, aj)), panel?.n === n); },
  especie(s) { abrir('especie', () => P.especie(op, vida, s)); if (s.pop) esc.seleccionar(s, esc.ag.find((a) => a.s === s && a === esc.marca)); },
  pista(d) { abrir('pista', () => P.pista(op, d)); },
  seguir(s) { cerrar(true); esc.seleccionar(null); if (esc.seguir(s)) { $('sigue').hidden = false; document.body.classList.add('sigue'); $('sg-ver').textContent = `Siguiendo a ${s.nombre}`; $('sg-ver').onclick = () => op.especie(s); } },
  territorio(s) { cerrar(true); esc.seleccionar(s); esc.sigue = null; esc.ir(esc.cam.x, 96, esc.zmin); $('sigue').hidden = false; document.body.classList.add('sigue'); $('sg-ver').textContent = `Territorio de ${s.nombre}`; $('sg-ver').onclick = () => op.especie(s); },
  lanzar(k) { const C = CATACLISMOS[k]; cerrar(true); soltar(); if (C.lugar) { apunta = k; $('ap-txt').textContent = `${C.nombre}: toca el mapa`; $('apunta').hidden = false; document.body.classList.add('apunta'); } else lanzar(k); },
  guardar, ajuste(k, x) { aj[k] = x; guardar(); }, nuevo() { cerrar(true); soltar(); nacer(); },
};
const pila = [];
function abrir(n, f, igual) { if (panel && !igual && n !== 'especies' && panel.n !== n || panel?.n === 'especie') pila.push(panel); if (['especies', 'linaje', 'cronica', 'cataclismos', 'ajustes'].includes(n)) pila.length = 0; panel = { n, f }; pintar(); }
function pintar() { const c = $('cuerpo'); c.replaceChildren(panel.f()); c.scrollTop = panel.y || 0; $('hoja').classList.add('on'); $('hoja').setAttribute('aria-hidden', 'false'); document.body.classList.add('hoja'); esc.margen.abajo = innerWidth < 820 ? $('hoja').offsetHeight : 0; document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.p === panel.n)); }
function cerrar(todo) { if (!panel) return false; if (!todo && pila.length) { panel = pila.pop(); pintar(); return true; } pila.length = 0; panel = null; $('hoja').classList.remove('on'); $('hoja').setAttribute('aria-hidden', 'true'); document.body.classList.remove('hoja'); esc.margen.abajo = 0; if ($('sigue').hidden) esc.seleccionar(null); document.querySelectorAll('#nav button').forEach((b) => b.classList.remove('on')); return true; }
function soltar() { if ($('sigue').hidden) return false; $('sigue').hidden = true; document.body.classList.remove('sigue'); if (esc.sigue) esc.sigue.vida = esc.sigue.ed + 40; esc.sigue = null; esc.seleccionar(null); return true; }
function noApunta() { if (!apunta) return false; apunta = null; $('apunta').hidden = true; document.body.classList.remove('apunta'); return true; }
// Botón atrás de Android: devuelve true si había algo que cerrar
window.atras = () => noApunta() || cerrar(false) || soltar(); window.guardarPartida = guardar;

function lanzar(k, x, y) { const e = vida.lanzar(k, x, y, 1); esc.efecto(e); if (!aj.vel) velocidad(3); avisar(); guardar(); }

// ——— Avisos ———
function aviso(a) { const d = P.el(`<div class="aviso p${a.peso} ${a.tipo || ''}"></div>`); d.textContent = a.txt; if (a.id) d.onclick = () => { const s = vida.todas.get(a.id); if (s) op.especie(s); }; const A = $('avisos'); A.append(d); while (A.children.length > 2) A.firstChild.remove(); setTimeout(() => { d.classList.add('sale'); setTimeout(() => d.remove(), 500); }, a.peso > 2 ? 6500 : 3800); }
let tAviso = 0;
function avisar() {
  const ahora = performance.now(), l = vida.avisos.splice(0); for (const a of l) { if (a.tipo === 'cataclismo' && a.natural) { const e = vida.eventos[vida.eventos.length - 1]; if (e) esc.efecto(e); } }
  const s = l.filter((a) => a.tipo === 'nace' || a.tipo === 'era').slice(-2); for (const a of s) esc.rotular(vida.todas.get(a.id));
  if (!aj.avisos) { l.filter((a) => a.peso > 2).slice(-2).forEach(aviso); return; } const imp = l.filter((a) => a.peso > 1); if (imp.length) { imp.slice(-2).forEach(aviso); tAviso = ahora; } else if (l.length && ahora - tAviso > 4200) { tAviso = ahora; aviso(l[l.length - 1]); }
}

// ——— Tiempo ———
function velocidad(i) { aj.vel = i; [...$('vel').children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-checked', k === i); }); }
VEL.forEach(([v, a, b], i) => { const x = P.el(`<button role="radio" aria-label="${v ? a + ' ' + b : 'Pausa'}">${v ? `${a}<small>${b}</small>` : '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4.500" height="14" rx="1"/><rect x="13.500" y="5" width="4.500" height="14" rx="1"/></svg>'}</button>`); x.onclick = () => { velocidad(i); guardar(); }; $('vel').append(x); });
let acum = 0, lento = 0;
function avanzar(dt) {
  let v = VEL[aj.vel][0] / 1e6; if (!v) return; let tope = Infinity; for (const e of vida.eventos) if (e.tipo !== 'panspermia') tope = Math.min(tope, e.dur / 16);
  const fr = v > tope; $('vel').classList.toggle('lento', fr); v = Math.min(v, tope); acum += dt; const cada = lento > 26 ? 0.2 : 0.1; if (acum < cada) return;
  const t0 = performance.now(); vida.paso(v * Math.min(acum, 0.4)); acum = 0; lento += (performance.now() - t0 - lento) * 0.1; avisar();
}
let tCab = 0;
function cabecera(ahora) {
  if (ahora - tCab < 120) return; tCab = ahora; const a = P.reloj(vida.t).split(' '); $('t-num').textContent = a[0]; $('t-uni').textContent = a.slice(1).join(' '); $('era').textContent = vida.sp.length ? ERAS[vida.era] : 'Planeta sin vida'; $('c-viv').textContent = vida.sp.length; $('c-ext').textContent = vida.extintas.toLocaleString('es-CO'); $('c-ox').textContent = `${vida.oxA.toLocaleString('es-CO', { maximumFractionDigits: 1 })} %`; $('c-tem').textContent = `${Math.round(15 + vida.clima.dT)} °C`;
  const e = vida.eventos.filter((x) => x.tipo !== 'panspermia').pop(), E = $('evento'); E.hidden = !e; if (e) { E.className = CATACLISMOS[e.tipo].don ? 'don' : ''; $('ev-nom').textContent = CATACLISMOS[e.tipo].nombre + (e.muertas ? `: ${e.muertas} ${e.muertas === 1 ? 'extinción' : 'extinciones'}` : ''); $('ev-barra').style.transform = `scaleX(${Math.max(0, 1 - (vida.t - e.t) / e.dur)})`; }
}
let ant = 0;
function bucle(n) { const dt = Math.min(0.1, (n - ant) / 1000 || 0); ant = n; if (listo && !document.hidden) { avanzar(dt); esc.cuadro(n, dt); cabecera(n); } requestAnimationFrame(bucle); }

// ——— Gestos ———
function gestos() {
  const cv = $('mapa'), d = new Map(); let mov = 0, dist = 0, vx = 0, vy = 0, ult = 0; const pos = (e) => [e.clientX, e.clientY];
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); d.set(e.pointerId, pos(e)); if (d.size === 1) { mov = 0; vx = vy = 0; } dist = 0; });
  cv.addEventListener('pointermove', (e) => { if (!d.has(e.pointerId)) return; const a = d.get(e.pointerId), b = pos(e); d.set(e.pointerId, b); const dx = b[0] - a[0], dy = b[1] - a[1]; mov += Math.abs(dx) + Math.abs(dy);
    if (d.size === 1) { if (mov > 9) { if (esc.sigue) soltar(); esc.mover(dx, dy); vx = dx; vy = dy; ult = e.timeStamp; } } else if (d.size === 2) { const [p, q] = [...d.values()], D = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dist) esc.zoom(D / dist, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); if (!esc.sigue) esc.mover(dx / 2, dy / 2); dist = D; mov = 99; } });
  const fin = (e) => { if (!d.has(e.pointerId)) return; d.delete(e.pointerId); dist = 0; if (e.type === 'pointerup' && mov <= 9 && !d.size) toque(e.clientX, e.clientY); else if (!d.size && e.timeStamp - ult < 60 && Math.hypot(vx, vy) > 3) { const roza = () => { if (d.size || Math.hypot(vx, vy) < 0.4) return; esc.mover(vx, vy); vx *= 0.93; vy *= 0.93; requestAnimationFrame(roza); }; roza(); } };
  cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin); cv.addEventListener('wheel', (e) => { e.preventDefault(); esc.zoom(Math.exp(-e.deltaY * 0.0014), e.clientX, e.clientY); }, { passive: false });
  let y0 = null; const A = $('asa'); A.addEventListener('pointerdown', (e) => { y0 = e.clientY; A.setPointerCapture(e.pointerId); }); A.addEventListener('pointermove', (e) => { if (y0 !== null) $('hoja').style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; }); A.addEventListener('pointerup', (e) => { $('hoja').style.transform = ''; if (y0 !== null && e.clientY - y0 > 70) cerrar(true); y0 = null; }); A.addEventListener('pointercancel', () => { $('hoja').style.transform = ''; y0 = null; });
}
function toque(x, y) {
  const [mx, my] = esc.aMundo(x, y); if (my < 0 || my >= 192) return; if (apunta) { const k = apunta; noApunta(); lanzar(k, mx, my); return; }
  const a = esc.tocar(x, y); if (panel && !a) { cerrar(true); return; } soltar(); if (a) { esc.seleccionar(a.s, a); op.especie(a.s); esc.marca = a; } else { const p = vida.parcela(mx, my), b = vida.mundo.bio[(my | 0) * 288 + (mx | 0)]; abrir('eco', () => P.ecosistema(op, vida, p, b === vida.mundo.pBio[p] ? undefined : vida.mundo.pBio[p])); }
}

// ——— Arranque ———
const espera = () => new Promise((r) => setTimeout(r, 16));
function descubrir() { listo = true; $('velo').classList.add('no'); }
function nacer(sem = (Math.random() * 1e6) | 0) { listo = false; vida = new Vida(sem); esc.poner(vida, true); vida.avisos.length = 0; listo = true; velocidad(3); guardar(); }
async function arrancar() {
  esc = new Escena($('mapa'), $('suelo')); gestos(); addEventListener('resize', () => esc.medir()); document.querySelectorAll('#nav button').forEach((b) => { b.onclick = () => (panel?.n === b.dataset.p ? cerrar(true) : op.panel(b.dataset.p)); }); $('b-ajustes').onclick = () => (panel?.n === 'ajustes' ? cerrar(true) : op.panel('ajustes')); $('cierra').onclick = () => cerrar(false); $('ap-no').onclick = noApunta; $('sg-no').onclick = soltar;
  await espera(); const g = leer(CLAVE), sem = new URLSearchParams(location.search).get('semilla'); let hecho = false;
  if (g && !sem) try {
    vida = new Vida(g.g.semilla, g.g); esc.poner(vida, false); Object.assign(esc.cam, g.cam); esc.medir(); velocidad(aj.vel); const seg = (Date.now() - g.real) / 1000; hecho = true;
    if (aj.ausente && seg > 90 && aj.vel) { const ma = Math.min(40, seg * 0.001), a = { v: vida.nacidas, e: vida.extintas }, n = Math.ceil(ma / 0.3); let t = performance.now(); for (let i = 0; i < n; i++) { vida.paso(ma / n); if (performance.now() - t > 40) { $('velo-txt').textContent = `Mientras no estabas… ${P.edad(ma * (i + 1) / n)}`; await espera(); t = performance.now(); } }
      const cat = vida.avisos.filter((x) => x.tipo === 'cataclismo'); vida.avisos.length = 0; esc.poner(vida, false); $('velo-txt').textContent = `Mientras no estabas pasaron ${P.edad(ma)}. Surgieron ${vida.nacidas - a.v} especies y se extinguieron ${vida.extintas - a.e}.${cat.length ? ' ' + cat[cat.length - 1].txt : ''}`; $('velo-b').hidden = false; $('velo-b').onclick = descubrir; requestAnimationFrame(bucle); return; }
  } catch (e) { console.error(e); hecho = false; }
  if (!hecho) { nacer(sem ? +sem : undefined); listo = false; $('velo-txt').textContent = 'Un planeta joven, veinte microbios y todo el tiempo del mundo. Obsérvalos, síguelos o ponlos a prueba.'; $('velo-b').hidden = false; $('velo-b').onclick = descubrir; } else descubrir();
  requestAnimationFrame(bucle);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) guardar(); }); addEventListener('pagehide', guardar); setInterval(guardar, 30000);
window.__v = { cuadro, get vida() { return vida; }, get esc() { return esc; }, op, toque, velocidad };
arrancar();
