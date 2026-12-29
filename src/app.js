import { Vida, ERAS } from './vida.js';
import { Escena } from './escena.js';
import { CATACLISMOS } from './cataclismos.js';
import * as P from './paneles.js';
import { cuadro, retratar } from './modelos3d.js';
import { Sonido, NARRA } from './sonido.js';
import { Metas } from './metas.js';
import { NP, PW, CEL, BIOMAS } from './mundo.js';

const $ = (id) => document.getElementById(id), CLAVE = 'vivarium.1';
const VEL = [[0, '', 'pausa'], [1e3, '1 mil', 'años/s'], [25e3, '25 mil', 'años/s'], [25e4, '250 mil', 'años/s'], [1e6, '1 M', 'años/s'], [5e6, '5 M', 'años/s']];
const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
let aj = { vel: 3, ausente: true, avisos: true, vibra: true, dia: true, musica: 0.7, efectos: 0.8, voz: 0.9, guia: false, ...leer(CLAVE + '.aj') }, vida, esc, panel = null, listo = false, apunta = null, sinSitio = false;
const son = new Sonido(aj), M = new Metas(leer(CLAVE + '.metas')), vibra = (p) => { if (aj.vibra) try { navigator.vibrate?.(p); } catch { /* sin vibración */ } };

function guardar() { if (!vida || !listo) return; try { localStorage.setItem(CLAVE, JSON.stringify({ g: vida.guardar(), real: Date.now(), cam: esc.cam })); localStorage.setItem(CLAVE + '.aj', JSON.stringify(aj)); localStorage.setItem(CLAVE + '.metas', JSON.stringify(M.datos())); } catch (e) { if (!sinSitio) { sinSitio = true; aviso({ txt: 'No se pudo guardar: falta espacio en el teléfono.', peso: 3 }); } } }

// ——— Panel ———
const op = {
  panel(n, x) { if (panel?.n !== n) son.toca('ui-abre', { v: 0.3 }); abrir(n, () => (n === 'especies' ? P.especies(op, vida, x) : n === 'linaje' ? P.linaje(op, vida) : n === 'cronica' ? P.cronica(op, vida) : n === 'cataclismos' ? P.cataclismos(op) : n === 'metas' ? P.metas(op, vida, M) : P.ajustes(op, vida, aj)), panel?.n === n); },
  especie(s) { M.x.fichas++; son.voz(s, { v: 0.5 }); abrir('especie', () => P.especie(op, vida, s)); if (s.pop) esc.seleccionar(s, esc.ag.find((a) => a.s === s && a === esc.marca)); },
  balance(ev) { abrir('balance', () => P.balance(op, vida, ev)); },
  guia() { cerrar(true); guia.poner(0); }, prueba(k) { if (k === 'efectos') son.toca('ui-nace', { v: 0.6 }); if (k === 'voz') { son.tNar = 0; son.narra('calma'); } },
  pista(d) { abrir('pista', () => P.pista(op, d)); },
  seguir(s) { cerrar(true); esc.seleccionar(null); if (esc.seguir(s)) { mirada = s.id; $('sigue').hidden = false; document.body.classList.add('sigue'); $('sg-ver').textContent = `Siguiendo a ${s.nombre}`; $('sg-ver').onclick = () => op.especie(s); } },
  territorio(s) { cerrar(true); esc.seleccionar(s); mirada = s.id; esc.sigue = null; esc.ir(esc.cam.x, 96, esc.zmin); $('sigue').hidden = false; document.body.classList.add('sigue'); $('sg-ver').textContent = `Territorio de ${s.nombre}`; $('sg-ver').onclick = () => op.especie(s); },
  lanzar(k) { const C = CATACLISMOS[k]; cerrar(true); soltar(); if (C.lugar) { apunta = k; $('ap-txt').textContent = `${C.nombre}: toca el mapa`; $('apunta').hidden = false; document.body.classList.add('apunta'); } else lanzar(k); },
  guardar, ajuste(k, x) { aj[k] = x; esc.diaNoche = aj.dia; son.volumen(); clearTimeout(tAj); tAj = setTimeout(guardar, 300); }, pelicula() { abrir('pelicula', () => P.pelicula(op, vida)); }, planetas() { abrir('planetas', () => P.planetas(op, vida)); }, nuevo(sem, tipo) { cerrar(true); soltar(); M.nuevoPlaneta(); nacer(sem, tipo); origen(); },
  escuchar(s) { son.presenta(s.base, true); }, tieneVoz: (s) => son.tieneVoz(s),
  favorita(s) { s.fav = !s.fav; s.favT = s.fav ? vida.t : undefined; if (s.fav) { M.x.fav = 1; son.toca('ui-nace', { v: 0.5, ton: 1.2 }); } guardar(); }, nombrar(s, t) { s.nombre = t; s.propio = true; M.x.bautizo = 1; guardar(); },
};
let tAj = 0, mirada = 0;
const pila = [];
function abrir(n, f, igual) { if (panel && !igual && n !== 'especies' && panel.n !== n || panel?.n === 'especie') pila.push(panel); if (['especies', 'linaje', 'cronica', 'cataclismos', 'ajustes', 'metas'].includes(n)) pila.length = 0; panel = { n, f }; pintar(); }
function pintar() { const c = $('cuerpo'); c.replaceChildren(panel.f()); c.scrollTop = panel.y || 0; $('hoja').classList.add('on'); $('hoja').setAttribute('aria-hidden', 'false'); document.body.classList.add('hoja'); esc.margen.abajo = innerWidth < 820 ? $('hoja').offsetHeight : 0; document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.p === panel.n)); }
function cerrar(todo) { if (!panel) return false; son.callar(); if (!todo && pila.length) { panel = pila.pop(); pintar(); return true; } pila.length = 0; panel = null; $('hoja').classList.remove('on'); $('hoja').setAttribute('aria-hidden', 'true'); document.body.classList.remove('hoja'); esc.margen.abajo = 0; if ($('sigue').hidden) esc.seleccionar(null); document.querySelectorAll('#nav button').forEach((b) => b.classList.remove('on')); return true; }
function soltar() { if ($('sigue').hidden) return false; $('sigue').hidden = true; document.body.classList.remove('sigue'); if (esc.sigue) esc.sigue.vida = esc.sigue.ed + 40; esc.sigue = null; esc.seleccionar(null); return true; }
function noApunta() { if (!apunta) return false; apunta = null; $('apunta').hidden = true; document.body.classList.remove('apunta'); return true; }
// Botón atrás de Android: devuelve true si había algo que cerrar
window.atras = () => salirCine() || noApunta() || cerrar(false) || soltar(); window.guardarPartida = guardar; window.pausar = (si) => { if (si) guardar(); son.pausa(si || document.hidden); };

function lanzar(k, x, y) { M.x.lanzados++; const e = vida.lanzar(k, x, y, 1); suceso(e); if (!aj.vel) velocidad(3); avisar(); guardar(); }

// Un cataclismo empieza: imagen, sonido, voz y vibración
function suceso(e) { const C = CATACLISMOS[e.tipo]; esc.efecto(e); son.evento(e, C); if (e.tipo === 'meteorito') setTimeout(() => vibra([260, 60, 160, 80, 90]), 1100); else if (!C.don) vibra([90, 70, 90]); else vibra(35); if (cine.on && e.x !== undefined) { cine.t = 9; cine.lugar = [e.x, e.y]; } }

// ——— Cartelas: comienzo y cambios de era ———
let tCartel = 0, finCartel = 0;
function cartel({ sup, tit, txt, s, d }) { finCartel = performance.now() + d * 1000; $('ca-sup').textContent = sup; $('ca-tit').textContent = tit; $('ca-txt').textContent = txt; const c = $('ca-rt'); c.hidden = !s; if (s) retratar(c, s, 150, 2); $('cartel').classList.add('on'); document.body.classList.add('cartel'); clearTimeout(tCartel); tCartel = setTimeout(() => { tCartel = 0; $('cartel').classList.remove('on'); document.body.classList.remove('cartel'); }, d * 1000); }
function origen() { cartel({ sup: `Planeta ${vida.semilla}`, tit: 'El origen', txt: NARRA.origen, d: 11.5 }); son.tNar = 0; son.narra('origen', 0.8); }

// ——— Avisos ———
function aviso(a) { if (tCartel) { if (a.peso > 2) setTimeout(() => aviso(a), Math.max(0, finCartel - performance.now()) + 500); return; } const d = P.el(`<div class="aviso p${a.peso} ${a.tipo || ''}"></div>`); d.textContent = a.txt; if (a.tit) d.prepend(P.el(`<b>${a.tit}</b>`)); if (a.ver) d.append(P.el(`<u>${a.ver}</u>`)); const su = a.id && a.peso > 1 && vida.todas.get(a.id); if (su) { const t = P.el('<div></div>'), cv = P.el('<canvas></canvas>'); t.append(...d.childNodes); d.append(cv, t); d.classList.add('con'); retratar(cv, su, 46, 2); } if (a.abre) d.onclick = a.abre; else if (a.id) d.onclick = () => { const s = vida.todas.get(a.id); if (s) op.especie(s); }; const A = $('avisos'); A.append(d); d.peso = a.ver ? 4 : a.peso; while (A.children.length > 2) { const l = [...A.children].slice(0, -1); l.sort((p, q) => p.peso - q.peso)[0].remove(); } setTimeout(() => { d.classList.add('sale'); setTimeout(() => d.remove(), 500); }, a.ver ? 10000 : a.peso > 2 ? 6500 : 3800); }
let tAviso = 0;
// Avisos propios de las especies favoritas: descendientes, declive y extinción
const refFav = new Map();
function favoritas() { for (const s of vida.sp) if (s.fav) { const r = Math.max((refFav.get(s.id) || 0) * 0.997, s.total); if (s.total < r * 0.4 && !tCartel) { refFav.set(s.id, s.total); aviso({ tit: `${s.nombre} está en peligro`, txt: 'Tu favorita ha perdido más de la mitad de su población.', tipo: 'peligro', peso: 3, id: s.id }); vibra(50); } else refFav.set(s.id, r); } }
function oir(a) {
  if (a.tipo === 'muere' && a.id === mirada && !$('sigue').hidden) { a.peso = 3; soltar(); }
  const f = a.id && vida.todas.get(a.id); if (f?.fav && a.tipo === 'muere') { const h = vida.sp.filter((s) => s.padre === f.id).length; a.peso = 3; a.tit = `Adiós, ${f.nombre}`; a.txt = `Tu favorita se extinguió por ${f.causa}.${h ? ` Deja ${h === 1 ? 'una especie hija viva' : `${h} especies hijas vivas`}.` : ''}`; } else if (a.tipo === 'nace' && vida.todas.get(f?.padre)?.fav) { a.peso = 2; a.tit = 'Tu favorita tiene descendencia'; }
  if (a.tipo === 'nace') son.nace(a.peso > 1); else if (a.tipo === 'muere') son.muere(a.peso); else if (a.tipo === 'fin') { son.tNar = 0; son.narra('fin', 1); }
  else if (a.tipo === 'era') { const s = vida.todas.get(a.id); son.toca('ui-era', { v: 0.8 }); son.narra('era' + s.nivel, 1.2); cartel({ sup: `A los ${P.edad(vida.t)}`, tit: ERAS[s.nivel], txt: NARRA['era' + s.nivel], s, d: s.nivel === 2 ? 10.5 : 8 }); vibra(60); }
  else if (a.tipo === 'balance' && a.ev) { M.balance(a.ev); const p = a.ev[3] / (a.ev[2] || 1); a.abre = () => op.balance(a.ev); a.ver = 'Ver quién resistió'; if (p >= 0.2) { a.peso = 3; if (vida.sp.length && !vida.eventos.some((e) => !e.fin && !CATACLISMOS[e.tipo].don)) son.narra('calma', 0.6); } }
}
function avisar() {
  const ahora = performance.now(), l = vida.avisos.splice(0); for (const a of l) { if (a.tipo === 'cataclismo' && a.natural) { const e = vida.eventos.filter((q) => q.tipo === a.cual).pop(); if (e) suceso(e); } oir(a); }
  const s = l.filter((a) => a.tipo === 'nace' || a.tipo === 'era').slice(-2); for (const a of s) esc.rotular(vida.todas.get(a.id)); for (let i = l.length - 1; i >= 0; i--) if (l[i].tipo === 'era') l.splice(i, 1);
  if (!aj.avisos) { l.filter((a) => a.peso > 2).slice(-2).forEach(aviso); return; } const imp = l.filter((a) => a.peso > 1); if (imp.length) { imp.slice(-2).forEach(aviso); tAviso = ahora; } else if (l.length && ahora - tAviso > 4200) { tAviso = ahora; aviso(l[l.length - 1]); }
}

// ——— Tiempo ———
function velocidad(i) { aj.vel = i; [...$('vel').children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-checked', k === i); }); }
VEL.forEach(([v, a, b], i) => { const x = P.el(`<button role="radio" aria-label="${v ? a + ' ' + b : 'Pausa'}">${v ? `${a}<small>${b}</small>` : '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4.500" height="14" rx="1"/><rect x="13.500" y="5" width="4.500" height="14" rx="1"/></svg>'}</button>`); x.onclick = () => { velocidad(i); guardar(); }; $('vel').append(x); });
let acum = 0, lento = 0;
function avanzar(dt) {
  let v = VEL[aj.vel][0] / 1e6; if (!v || panel?.n === 'pelicula') return; let tope = Infinity; for (const e of vida.eventos) if (e.tipo !== 'panspermia') tope = Math.min(tope, e.dur / 16);
  const fr = v > tope; $('vel').classList.toggle('lento', fr); v = Math.min(v, tope); if (tCartel) v *= 0.12; acum += dt; const cada = lento > 26 ? 0.2 : 0.1; if (acum < cada) return;
  const t0 = performance.now(); vida.paso(v * Math.min(acum, 0.4)); acum = 0; lento += (performance.now() - t0 - lento) * 0.1; avisar();
}
let tCab = 0;
function cabecera(ahora) {
  if (ahora - tCab < 120) return; tCab = ahora; const a = P.reloj(vida.t).split(' '); $('t-num').textContent = a[0]; $('t-uni').textContent = a.slice(1).join(' '); $('era').textContent = vida.sp.length ? ERAS[vida.era] : 'Planeta sin vida'; $('c-viv').textContent = vida.sp.length; $('c-ext').textContent = vida.extintas.toLocaleString('es-CO'); $('c-ox').textContent = `${vida.oxA.toLocaleString('es-CO', { maximumFractionDigits: 1 })} %`; $('c-tem').textContent = `${Math.round(15 + vida.clima.dT)} °C`;
  const e = vida.eventos.filter((x) => x.tipo !== 'panspermia').pop(), E = $('evento'); E.hidden = !e; if (e) { E.className = CATACLISMOS[e.tipo].don ? 'don' : ''; $('ev-nom').textContent = CATACLISMOS[e.tipo].nombre + (e.muertas ? `: ${e.muertas} ${e.muertas === 1 ? 'extinción' : 'extinciones'}` : ''); $('ev-barra').style.transform = `scaleX(${Math.max(0, 1 - (vida.t - e.t) / e.dur)})`; }
}
let ant = 0;
function bucle(n) { const dt = Math.min(0.1, (n - ant) / 1000 || 0); ant = n; if (listo && !document.hidden) { avanzar(dt); dirigir(dt); esc.cuadro(n, dt); cabecera(n); son.cuadro(dt, esc, vida); compas(dt); } else if (!listo && !document.hidden && vida && document.body.classList.contains('inicio')) { camIni ||= { ...esc.cam }; esc.cam.x += dt * 0.9; esc.cuadro(n, dt); } requestAnimationFrame(bucle); }
let camIni = null; // detrás del título el planeta se mueve despacio

// ——— Modo documental: una cámara que elige sola qué mirar ———
const cine = { on: false, t: 0, n: 0, vistos: [], lugar: null, paisaje: false, turno: 0 };
function entrarCine() { if (cine.on) return; cerrar(true); noApunta(); soltar(); Object.assign(cine, { on: true, n: 0, lugar: null }); if (!aj.vel) velocidad(2); document.body.classList.add('cine'); esc.margen.abajo = innerHeight * 0.16; $('ci-sal').style.opacity = 1; setTimeout(() => { $('ci-sal').style.opacity = 0; }, 5000); toma(); }
function dejarToma() { son.callar(); if (esc.sigue) { esc.sigue.vida = esc.sigue.ed + 40; esc.sigue = null; } esc.seleccionar(null); }
function salirCine() { if (!cine.on) return false; cine.on = false; esc.foco = false; esc.margen.abajo = 0; cine.turno++; dejarToma(); document.body.classList.remove('cine'); $('telon').classList.remove('on'); esc.ir(esc.cam.x, esc.cam.y, Math.max(esc.zmin * 1.5, Math.min(esc.cam.z, esc.zmin * 2.6))); return true; }
function elegir() { let W = 0, r = null; for (const s of vida.sp) { if (cine.vistos.includes(s.id)) continue; const w = s.nivel ** 1.7 * (s.base >= 0 ? 2 : 1) * (vida.t - s.nace < 15 ? 2.5 : 1); W += w; if (Math.random() * W < w) r = s; } return r || vida.sp[0]; }
const espera = (ms = 16) => new Promise((r) => setTimeout(r, ms));
async function toma() {
  const yo = ++cine.turno; cine.t = 99; $('telon').classList.add('on'); $('ci-pie').classList.add('no'); await espera(470); if (yo !== cine.turno) return; dejarToma(); esc.dest = null; const k = esc.cam, s = elegir(); cine.paisaje = !s || cine.n % 4 === 3; cine.n++;
  if (cine.paisaje) { let p = 0, m = -1; for (let i = 0; i < 40; i++) { const q = (Math.random() * NP) | 0, a = vida.sp.reduce((n, z) => n + (z.pop[q] > 0 ? 1 : 0), 0) + Math.random() * 3; if (a > m) { m = a; p = q; } } Object.assign(k, { x: (p % PW + 0.5) * CEL, y: ((p / PW) | 0) * CEL + 4, z: 11 }); const n = vida.sp.filter((z) => z.pop[p] > 0).length; $('ci-nom').textContent = BIOMAS[vida.mundo.pBio[p]].nombre; $('ci-lat').textContent = `${Math.round(vida.mundo.pTem[p])} °C de media`; $('ci-txt').textContent = n > 1 ? `${n} especies comparten este lugar.` : 'Un lugar casi vacío, a la espera de quien se atreva.'; cine.t = 9; }
  else { cine.vistos.push(s.id); if (cine.vistos.length > Math.min(24, vida.sp.length * 0.6)) cine.vistos.shift(); if (esc.seguir(s)) { const R = Math.min(esc.w, esc.h) * 0.24, a = esc.sigue; esc.dest = null; Object.assign(k, { x: a.x, y: a.y, z: Math.max(11, Math.min(44, 6 * (R / esc.radio(s) * (k.z / 6) ** 0.62) ** 1.61)) }); } $('ci-nom').textContent = s.nombre; $('ci-lat').textContent = s.latin; $('ci-txt').textContent = P.frase(vida, s); cine.t = 12; }
  esc.foco = !cine.paisaje; if (esc.foco && esc.sigue) esc.ag = [esc.sigue]; esc.tPob = 0;
  await espera(420); if (yo !== cine.turno) return; $('telon').classList.remove('on'); $('ci-pie').classList.remove('no'); if (!cine.paisaje) { await espera(900); if (yo !== cine.turno) return; const d = s.base >= 0 ? await son.presenta(s.base) : 0; if (yo !== cine.turno) return; if (d) cine.t = Math.max(cine.t, d + 2.5); else son.voz(s, { v: 0.5 }); }
}
function dirigir(dt) {
  if (!cine.on) return; esc.marca = null; $('ci-t').textContent = P.reloj(vida.t); if (cine.lugar) { cine.turno++; dejarToma(); $('telon').classList.remove('on'); $('ci-pie').classList.add('no'); esc.ir(cine.lugar[0], cine.lugar[1], Math.max(esc.zmin * 1.6, 7)); cine.lugar = null; cine.paisaje = true; esc.foco = false; cine.t = 9; }
  if (!esc.dest) { if (cine.paisaje) esc.cam.x += dt * 1.1; else if (esc.cam.z < 52) esc.cam.z *= 1 + dt * 0.012; } if ((cine.t -= dt) < 0) toma();
}

// ——— Guía de los primeros minutos ———
const guia = {
  i: -1, t: 0, pasos: [
    ['Arrastra para recorrer el planeta y pellizca para acercarte.', () => Math.abs(esc.cam.z / guia.c.z - 1) > 0.25 || Math.hypot(esc.cam.x - guia.c.x, esc.cam.y - guia.c.y) > 12],
    ['Toca un ser cualquiera para conocerlo. También puedes tocar el suelo para ver quién vive ahí.', () => panel],
    ['Aquí decides cuánto corre el tiempo. Lento para mirar, rápido para ver cambiar el mundo.', () => aj.vel !== guia.v, 'vel'],
    ['Con la cámara de arriba, el planeta se te muestra como un documental.', () => cine.on, 'b-cine'],
    ['Y cuando quieras ponerlos a prueba, abre Cataclismos.', () => panel?.n === 'cataclismos', 'nav-cat'],
  ],
  poner(i) { this.luz?.classList.remove('brilla'); this.i = i; this.t = 0; this.c = { ...esc.cam }; this.v = aj.vel; const p = this.pasos[i]; if (!p) { this.i = -1; $('guia').hidden = true; aj.guia = true; return; } $('gu-txt').textContent = p[0]; $('guia').hidden = false; this.luz = p[2] === 'nav-cat' ? document.querySelector('[data-p=cataclismos]') : p[2] && $(p[2]); this.luz?.classList.add('brilla'); },
  paso(dt) { if (this.i < 0 || tCartel || panel && this.i !== 1 && this.i !== 4) return; this.t += dt; if ((this.t > 1.2 && this.pasos[this.i][1]()) || this.t > 40) this.poner(this.i + 1); },
};

// ——— Foto: el mapa tal como se ve, con una leyenda al pie ———
function foto() {
  const d = Math.min(esc.d, 2), W = Math.round(esc.w * d), H = Math.round(esc.h * d), cv = document.createElement('canvas'), c = cv.getContext('2d'), R = esc.rel, s = esc.sigue?.s || esc.sel, marca = esc.marca; cv.width = W; cv.height = H;
  esc.marca = null; if (R && !R.roto) { const f = R.fija; R.fija = d; R.medir(esc.w, esc.h, esc.d); esc.cuadro(performance.now(), 0); c.drawImage(R.cv, 0, 0, W, H); R.fija = f; R.medir(esc.w, esc.h, esc.d); } else esc.cuadro(performance.now(), 0); c.drawImage(esc.cv, 0, 0, W, H); esc.marca = marca;
  c.scale(d, d); const w = esc.w, h = esc.h, g = c.createLinearGradient(0, h - 150, 0, h); g.addColorStop(0, 'rgba(7,23,26,0)'); g.addColorStop(1, 'rgba(7,23,26,.92)'); c.fillStyle = g; c.fillRect(0, h - 150, w, 150);
  const tit = s ? s.nombre : ERAS[vida.era]; let l = 32; c.fillStyle = '#f3ecd8'; do c.font = `800 ${l}px Alegreya, Georgia, serif`; while (c.measureText(tit).width > w - 40 && --l > 15); c.fillText(tit, 20, h - 48); c.font = '17px "Alegreya Sans", sans-serif'; c.fillStyle = '#c3e065'; c.fillText(P.reloj(vida.t), 20, h - 22); c.textAlign = 'right'; c.fillStyle = '#f3ecd8'; c.font = '700 17px Alegreya, Georgia, serif'; c.fillText('Vivarium', w - 20, h - 22);
  $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on'); son.toca('ui-abre', { v: 0.5, ton: 1.5 }); vibra(20); M.x.fotos++;
  const n = `vivarium-${vida.semilla}-${Date.now()}.jpg`, u = cv.toDataURL('image/jpeg', 0.92);
  if (window.Movil?.foto) { const q = window.Movil.foto(u.slice(u.indexOf(',') + 1), n); if (q) aviso({ txt: q, tipo: 'don', peso: 3 }); } else { const a = document.createElement('a'); a.href = u; a.download = n; a.click(); aviso({ txt: 'Foto guardada en tus descargas.', peso: 2 }); }
  return u;
}

// ——— Una vez por segundo: metas ———
let tMeta = 0, ultSigue = null;
function compas(dt) {
  guia.paso(dt); if ((tMeta += dt) < 1) return; tMeta = 0; if (cine.on) M.x.cine++; else if (M.x.noche < 20 && esc.noche > 0.7) M.x.noche++; if (vida.era >= 5 && !M.x.tipos.includes(vida.mundo.tipo)) M.x.tipos.push(vida.mundo.tipo); favoritas(); if (!cine.on && M.x.sigue < 30) { M.x.sigue = esc.sigue && esc.sigue === ultSigue ? M.x.sigue + 1 : 0; ultSigue = esc.sigue; }
  M.revisar(vida).forEach((m, i) => setTimeout(() => { son.toca('ui-logro', { v: 0.7 }); vibra([30, 50, 30]); aviso({ txt: m.d, tit: `Meta cumplida: ${m.n}`, tipo: 'logro', peso: 3, abre: () => op.panel('metas') }); }, i * 1400));
}

// ——— Gestos ———
function gestos() {
  const cv = $('mapa'), d = new Map(); let mov = 0, dist = 0, vx = 0, vy = 0, ult = 0; const pos = (e) => [e.clientX, e.clientY];
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); d.set(e.pointerId, pos(e)); if (d.size === 1) { mov = 0; vx = vy = 0; } dist = 0; });
  cv.addEventListener('pointermove', (e) => { if (!d.has(e.pointerId)) return; const a = d.get(e.pointerId), b = pos(e); d.set(e.pointerId, b); const dx = b[0] - a[0], dy = b[1] - a[1]; mov += Math.abs(dx) + Math.abs(dy); if (cine.on) { if (mov > 24) salirCine(); return; }
    if (d.size === 1) { if (mov > 9) { if (esc.sigue) soltar(); esc.mover(dx, dy); vx = dx; vy = dy; ult = e.timeStamp; } } else if (d.size === 2) { const [p, q] = [...d.values()], D = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dist) esc.zoom(D / dist, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); if (!esc.sigue) esc.mover(dx / 2, dy / 2); dist = D; mov = 99; } });
  const fin = (e) => { if (!d.has(e.pointerId)) return; d.delete(e.pointerId); dist = 0; if (e.type === 'pointerup' && mov <= 9 && !d.size) toque(e.clientX, e.clientY); else if (!d.size && e.timeStamp - ult < 60 && Math.hypot(vx, vy) > 3) { const roza = () => { if (d.size || Math.hypot(vx, vy) < 0.4) return; esc.mover(vx, vy); vx *= 0.93; vy *= 0.93; requestAnimationFrame(roza); }; roza(); } };
  cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin); cv.addEventListener('wheel', (e) => { e.preventDefault(); esc.zoom(Math.exp(-e.deltaY * 0.0014), e.clientX, e.clientY); }, { passive: false });
  let y0 = null; const A = $('asa'); A.addEventListener('pointerdown', (e) => { y0 = e.clientY; A.setPointerCapture(e.pointerId); }); A.addEventListener('pointermove', (e) => { if (y0 !== null) $('hoja').style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; }); A.addEventListener('pointerup', (e) => { $('hoja').style.transform = ''; if (y0 !== null && e.clientY - y0 > 70) cerrar(true); y0 = null; }); A.addEventListener('pointercancel', () => { $('hoja').style.transform = ''; y0 = null; });
}
function toque(x, y) {
  if (salirCine()) return; const [mx, my] = esc.aMundo(x, y); if (my < 0 || my >= 192) return; if (apunta) { const k = apunta; noApunta(); lanzar(k, mx, my); return; }
  const a = esc.tocar(x, y); if (panel && !a) { cerrar(true); return; } soltar(); if (!a) son.tic(420, 0.08); if (a) { esc.seleccionar(a.s, a); op.especie(a.s); esc.marca = a; } else { const p = vida.parcela(mx, my), b = vida.mundo.bio[(my | 0) * 288 + (mx | 0)]; abrir('eco', () => P.ecosistema(op, vida, p, b === vida.mundo.pBio[p] ? undefined : vida.mundo.pBio[p])); }
}

// ——— Arranque ———
function descubrir(nuevo) { listo = true; son.despertar(); $('velo').classList.add('no'); document.body.classList.remove('inicio'); if (camIni) { Object.assign(esc.cam, camIni); camIni = null; } if (nuevo) origen(); if (!aj.guia) guia.poner(0); }
function nacer(sem = (Math.random() * 1e6) | 0, tipo) { listo = false; vida = new Vida(sem, null, tipo); esc.poner(vida, true); vida.avisos.length = 0; listo = true; velocidad(3); guardar(); }
const conSonido = (e) => { son.despertar(); if (e.type === 'click' && e.target.closest?.('button') && !e.target.closest('.rejilla,.chip,.cat')) son.tic(); };
async function arrancar() {
  esc = new Escena($('mapa'), $('suelo')); esc.diaNoche = aj.dia; esc.oir = (o) => { const [x, y] = esc.aPant(o.x, o.y); if (x > 0 && x < esc.w && y > 0 && y < esc.h) son.caza((x / esc.w) * 2 - 1, son.cerca || 0); }; gestos(); addEventListener('pointerup', conSonido); addEventListener('click', conSonido); $('b-cine').onclick = entrarCine; $('b-foto').onclick = foto; $('gu-no').onclick = () => guia.poner(99); addEventListener('resize', () => esc.medir()); document.querySelectorAll('#nav button').forEach((b) => { b.onclick = () => (panel?.n === b.dataset.p ? cerrar(true) : op.panel(b.dataset.p)); }); $('b-ajustes').onclick = () => (panel?.n === 'ajustes' ? cerrar(true) : op.panel('ajustes')); $('cierra').onclick = () => cerrar(false); $('ap-no').onclick = noApunta; $('sg-no').onclick = soltar;
  await espera(); const g = leer(CLAVE), sem = new URLSearchParams(location.search).get('semilla'); let hecho = false;
  if (g && !sem) try {
    vida = new Vida(g.g.semilla, g.g); esc.poner(vida, false); Object.assign(esc.cam, g.cam); esc.medir(); velocidad(aj.vel); const seg = (Date.now() - g.real) / 1000; hecho = true;
    if (aj.ausente && seg > 90 && aj.vel) { const ma = Math.min(40, seg * 0.001), a = { v: vida.nacidas, e: vida.extintas }, n = Math.ceil(ma / 0.3); let t = performance.now(); for (let i = 0; i < n; i++) { vida.paso(ma / n); if (performance.now() - t > 40) { $('velo-txt').textContent = `Mientras no estabas… ${P.edad(ma * (i + 1) / n)}`; await espera(); t = performance.now(); } }
      const cat = vida.avisos.filter((x) => x.tipo === 'cataclismo'); vida.avisos.length = 0; esc.poner(vida, false); $('velo-txt').textContent = `Mientras no estabas pasaron ${P.edad(ma)}. Surgieron ${vida.nacidas - a.v} especies y se extinguieron ${vida.extintas - a.e}.${cat.length ? ' ' + cat[cat.length - 1].txt : ''}`; $('velo-b').hidden = false; $('velo').classList.add('vivo'); document.body.classList.add('inicio'); $('velo-b').onclick = () => descubrir(); requestAnimationFrame(bucle); return; }
  } catch (e) { console.error(e); hecho = false; }
  if (!hecho) { nacer(sem ? +sem : undefined); listo = false; $('velo-txt').textContent = 'Un planeta joven, veinte microbios y todo el tiempo del mundo. Obsérvalos, síguelos o ponlos a prueba.'; $('velo-b').hidden = false; $('velo').classList.add('vivo'); document.body.classList.add('inicio'); $('velo-b').onclick = () => descubrir(true); } else descubrir();
  requestAnimationFrame(bucle);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) guardar(); son.pausa(document.hidden); }); addEventListener('pagehide', guardar); setInterval(guardar, 30000);
window.__v = { cuadro, get vida() { return vida; }, get esc() { return esc; }, op, toque, velocidad, son, M, cine, guia, entrarCine, salirCine, cartel, foto };
arrancar();
