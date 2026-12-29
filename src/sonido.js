// Música, ambientes, efectos y narrador. Todo va incrustado en el HTML y se decodifica al usarse.
import { SONIDOS } from 'virtual:sonidos';
import { BIOMAS, MW, MH } from './mundo.js';

const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const bytes = (n) => { const s = atob(SONIDOS[n]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
// Voz de cada forma corporal: sonido y tono base
const VOZ = { pez: ['vz-chapoteo', 1], calamar: ['vz-chapoteo', 0.8], medusa: ['vz-microbio', 0.7], cangrejo: ['vz-insecto', 0.6], trilobite: ['vz-insecto', 0.55], escorpion: ['vz-insecto', 0.7], arana: ['vz-insecto', 0.8], insecto: ['vz-insecto', 1.1], mariposa: ['vz-insecto', 1.35], anfibio: ['vz-anfibio', 1], lagarto: ['vz-fiera', 1.5], serpiente: ['vz-fiera', 1.7], saurio: ['vz-fiera', 0.95], tortuga: ['vz-gigante', 1.5], cuellilargo: ['vz-gigante', 0.8], coloso: ['vz-gigante', 1.05], cuadrupedo: ['vz-mamifero', 1], primate: ['vz-mamifero', 1.3], ave: ['vz-ave', 1], ballena: ['vz-ballena', 1] };
const MICRO = new Set(['coco', 'bacilo', 'espiral', 'filamento', 'ameba', 'flagelado', 'ciliado', 'diatomea', 'volvox']);
// Ambiente de cada ecosistema; en tierra depende de cuánta vida haya
const AMB = { abismo: ['mar', 0.9], fumarola: ['volcan', 0.75], mar: ['mar', 1], costa: ['costa', 1], pantano: ['pantano', 1], selva: ['selva', 1], bosque: ['noche', 0.9], pradera: ['pradera', 0.9], desierto: ['desierto', 0.9], tundra: ['hielo', 0.6], montana: ['desierto', 0.75], hielo: ['hielo', 1], volcan: ['volcan', 1] };
const VERDES = new Set(['pantano', 'selva', 'bosque', 'pradera']);
export const NARRA = { origen: 'Hace mucho, mucho tiempo, en un mar tibio y vacío, algo empezó a copiarse a sí mismo. Obsérvalo. Todo lo que vendrá después nace aquí.', era2: 'Una célula se tragó a otra y, en vez de digerirla, aprendió a vivir con ella.', era3: 'Las células dejaron de vivir solas. Por primera vez, hay cuerpos en el mar.', era4: 'Ojos. Patas. Corazas. Ahora la vida persigue… y también huye.', era5: 'Algo salió del agua y no volvió. La tierra firme ya no está vacía.', era6: 'El suelo empieza a temblar.', era7: 'Flores, plumas, sangre caliente. El mundo empieza a parecerse al que conoces.' };

export class Sonido {
  constructor(aj) { this.aj = aj; this.buf = new Map(); this.amb = new Map(); this.pistas = {}; this.voces = 0; this.pista = null; this.crisis = false; this.tAmb = 0; this.tVoz = 4; this.tNar = -1e9; this.calla = 0; this.bajo = 1; this.ult = {}; }
  // Los navegadores solo dejan sonar tras un gesto
  despertar() {
    if (this.x) { if (!document.hidden && this.x.state === 'suspended') this.x.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      const x = this.x = new C(), g = (d) => { const n = x.createGain(); n.connect(d); return n; }, k = x.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.release.value = 0.3; k.connect(x.destination);
      this.maestro = g(k); this.gEf = g(this.maestro); this.gAm = g(this.maestro); this.gNa = g(k); this.volumen();
      ['ui-nace', 'ui-muere', 'ui-abre', 'vz-caza', 'vz-chapoteo', 'vz-microbio'].forEach((n) => this.#carga(n)); if (x.state === 'suspended') x.resume();
    } catch (e) { console.warn('Sin sonido:', e.message); this.x = null; }
  }
  turnoP = 0; // descarta presentaciones que se cancelan mientras cargan
  tieneVoz(s) { return s.base >= 0 && !!SONIDOS['es-' + s.base]; }
  get activo() { return !!this.x && !this.dormido && !document.hidden; }
  volumen() { const a = this.aj; if (!this.x) return; const t = this.x.currentTime; this.gEf.gain.setTargetAtTime(a.efectos ** 1.5, t, 0.05); this.gAm.gain.setTargetAtTime(a.efectos ** 1.5 * 0.7, t, 0.2); this.gNa.gain.setTargetAtTime(a.voz ** 1.5 * 1.25, t, 0.05); }
  pausa(si) { this.dormido = si; if (!this.x) return; if (si) { this.x.suspend(); for (const p of Object.values(this.pistas)) p.el.forEach((e) => e.pause()); } else { this.x.resume(); for (const p of Object.values(this.pistas)) if (p.v > 0) p.el[p.i].play().catch(() => {}); } }

  #carga(n) { let p = this.buf.get(n); if (!p) { if (!SONIDOS[n] || !this.x) return Promise.resolve(null); p = this.x.decodeAudioData(bytes(n).buffer).catch((e) => { console.warn(n, e); return null; }); this.buf.set(n, p); } return p; }
  // Efecto suelto. v volumen, ton velocidad, pan −1…1, en retardo en segundos
  async toca(n, { v = 1, ton = 1, pan = 0, en = 0, bus } = {}) {
    if (!this.activo || (this.voces > 14 && !bus)) return null; const t0 = this.x.currentTime, b = await this.#carga(n); if (!b || !this.activo) return null; const x = this.x, s = x.createBufferSource(), g = x.createGain(); s.buffer = b; s.playbackRate.value = ton; g.gain.value = v; s.connect(g);
    if (pan && x.createStereoPanner) { const p = x.createStereoPanner(); p.pan.value = lim(pan, -0.8, 0.8); g.connect(p); p.connect(bus || this.gEf); } else g.connect(bus || this.gEf);
    this.voces++; s.onended = () => { this.voces--; g.disconnect(); }; s.start(Math.max(x.currentTime, t0 + en)); if (bus) this.nar = { s, g }; return b.duration / ton;
  }
  // Toque de interfaz sintetizado: una gota breve
  tic(f = 620, v = 0.1) { if (!this.activo) return; const x = this.x, t = x.currentTime, o = x.createOscillator(), g = x.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.55, t + 0.05); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); o.connect(g); g.connect(this.gEf); o.start(t); o.stop(t + 0.1); }
  // Deja pasar un sonido como mucho cada `s` segundos
  #turno(k, s) { const t = performance.now() / 1000; if (t - (this.ult[k] ?? -99) < s) return false; this.ult[k] = t; return true; }
  async narra(n, en = 0) {
    const t = performance.now() / 1000; if (!this.activo || !this.aj.voz || !SONIDOS['na-' + n] || (t < this.tNar && !this.libre)) return; this.callar(); this.libre = false; this.tNar = t + en + 6; const d = await this.toca('na-' + n, { en, bus: this.gNa }); if (d) { this.tNar = t + en + d + 1; this.calla = t + en + d + 0.4; this.callaDe = t + en - 0.3; }
  }
  // El narrador presenta una especie de la colección. Devuelve lo que dura, o 0 si no puede
  async presenta(base, pedida) {
    const n = 'es-' + base, t = performance.now() / 1000; if (!this.activo || !this.aj.voz || !SONIDOS[n]) return 0; if (this.nar && t < this.calla) { if (!this.libre && !pedida) return 0; this.libre = true; } this.callar(); const yo = ++this.turnoP; await this.#carga(n); if (yo !== this.turnoP) return 0; const d = await this.toca(n, { bus: this.gNa }); this.buf.delete(n); if (!d) return 0; this.libre = true; this.tNar = t + d + 1; this.calla = t + d + 0.3; this.callaDe = t - 0.1; return d;
  }
  // Interrumpe solo las presentaciones de especies, no los sucesos importantes
  callar() { this.turnoP++; if (!this.nar || !this.libre) return; const { s, g } = this.nar, t = this.x.currentTime; g.gain.setTargetAtTime(0, t, 0.06); s.stop(t + 0.3); this.nar = null; this.libre = false; this.calla = this.tNar = 0; }
  // Lluvia sintetizada: ruido filtrado que sigue la intensidad del aguacero
  #lluvia(q) {
    if (!this.lluv) { if (q < 0.02) return; const x = this.x, n = x.sampleRate * 3, b = x.createBuffer(2, n, x.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (0.55 + (Math.random() < 0.0009 ? 3 : 0)); } const s = x.createBufferSource(), h = x.createBiquadFilter(), l = x.createBiquadFilter(), g = x.createGain(); s.buffer = b; s.loop = true; h.type = 'highpass'; h.frequency.value = 500; l.type = 'lowpass'; l.frequency.value = 5200; g.gain.value = 0; s.connect(h); h.connect(l); l.connect(g); g.connect(this.gAm); s.start(); this.lluv = g; }
    this.lluv.gain.setTargetAtTime(q * 0.16, this.x.currentTime, 0.8);
  }
  evento(e, C) { const k = e.tipo; if (e.natural && !this.#turno('natural', 7)) return; this.tCrisis = C.don ? this.tCrisis : performance.now() / 1000 + 16; this.toca('ev-' + k, { v: C.don ? 0.8 : e.natural ? 0.75 : 1, en: k === 'meteorito' ? 1.05 : 0 }); if (k === 'meteorito') this.toca('ev-panspermia', { v: 0.5, ton: 0.8 }); this.narra(k, k === 'meteorito' ? 3.4 : 2.2); }
  nace(raro) { if (this.#turno('nace', raro ? 0.5 : 2.6)) this.toca('ui-nace', { v: raro ? 0.6 : 0.24, ton: 0.9 + Math.random() * 0.35 }); }
  muere(peso) { if (this.#turno('muere', 3.2)) this.toca('ui-muere', { v: peso ? 0.55 : 0.22, ton: 0.92 + Math.random() * 0.2 }); }
  caza(pan, cerca) { if (cerca > 0.25 && this.#turno('caza', 0.9)) this.toca('vz-caza', { v: 0.32 * cerca, pan, ton: 0.85 + Math.random() * 0.4 }); }
  // Cada especie tiene su propio tono, según su tamaño y su nombre
  voz(s, { v = 0.6, pan = 0 } = {}) { const q = VOZ[s.forma] || (MICRO.has(s.forma) ? ['vz-microbio', 1.1] : null); if (!q) return false; let h = 0; for (const c of s.nombre) h = (h * 31 + c.charCodeAt(0)) % 997; this.toca(q[0], { v, pan, ton: lim(q[1] * (0.86 + (h / 997) * 0.34) * (1 - (s.tam - 2) * 0.025), 0.45, 2.2) }); return true; }

  // ——— Música: dos elementos por pista para que el bucle se funda consigo mismo ———
  #pista(n) { let p = this.pistas[n]; if (!p) { const u = URL.createObjectURL(new Blob([bytes('mus-' + n)], { type: 'audio/ogg' })); p = this.pistas[n] = { el: [0, 1].map(() => { const e = new Audio(u); e.preload = 'auto'; return e; }), i: 0, v: 0, f: 1 }; } return p; }
  #musica(dt, era, crisis) {
    const n = crisis ? 'crisis' : era < 3 ? 'origen' : era < 6 ? 'vida' : 'gigantes', a = this.aj, base = a.musica ** 1.5 * 0.62; if (!a.musica && !Object.keys(this.pistas).length) return; this.#pista(n);
    for (const [k, p] of Object.entries(this.pistas)) {
      const va = k === n ? 1 : 0; p.v = va ? Math.min(1, p.v + dt / (crisis ? 2.5 : 5)) : Math.max(0, p.v - dt / (n === 'crisis' ? 2 : 6)); const e = p.el[p.i], o = p.el[1 - p.i];
      if (p.v > 0 && base > 0) { if (e.paused && !p.pide) { p.pide = true; e.play().catch(() => {}).finally(() => { p.pide = false; }); } if (e.duration && e.currentTime > e.duration - 5) { p.i = 1 - p.i; p.f = 0; o.currentTime = 0; continue; } }
      p.f = Math.min(1, p.f + dt / 4.5); const V = base * p.v * this.bajo; e.volume = lim(V * Math.sin((p.f * Math.PI) / 2)); o.volume = lim(V * Math.cos((p.f * Math.PI) / 2)); if ((V <= 0.0005 || p.f >= 1) && !o.paused) o.pause(); if (V <= 0.0005 && !e.paused && !p.pide) e.pause();
    }
  }
  // ——— Ambiente según lo que muestra la cámara ———
  #ambiente(esc, v) {
    const m = v.mundo, k = esc.cam, cerca = this.cerca, w = {}, hw = esc.w / 2 / k.z, hh = esc.h / 2 / k.z; let n = 0;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const x = (((k.x + (i / 3) * hw * 0.8) % MW) + MW) % MW, y = k.y + (j / 3) * hh * 0.7; if (y < 0 || y >= MH) continue; const b = BIOMAS[m.bio[(y | 0) * MW + (x | 0)]].id; let [a, f] = AMB[b]; n++; if (VERDES.has(b)) { const g = lim(v.verde[v.parcela(x, y)] * 1.6); w[a] = (w[a] || 0) + f * g; a = 'desierto'; f = 0.7 * (1 - g); } w[a] = (w[a] || 0) + f; }
    for (const a in w) w[a] = lim((w[a] / n) * 1.25) ** 0.7 * (0.22 + 0.78 * cerca); if (esc.noche > 0.05) { const T = lim((w.selva || 0) + (w.pradera || 0) + (w.pantano || 0) + (w.noche || 0) + (w.desierto || 0) * 0.4), N = esc.noche; for (const a of ['selva', 'pradera', 'desierto']) if (w[a]) w[a] *= 1 - 0.75 * N; w.noche = Math.max(w.noche || 0, T * N); } w.espacio = 0.75 * (1 - cerca); const t = this.x.currentTime;
    const fuertes = new Set(Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4).filter(([, q]) => q > 0.05).map(([a]) => a));
    for (const a of fuertes) if (!this.amb.has(a)) { const o = { g: null }; this.amb.set(a, o); this.#carga('amb-' + a).then((b) => { if (!b || this.amb.get(a) !== o) return; o.g = this.x.createGain(); o.g.gain.value = 0; o.g.connect(this.gAm); o.s = this.x.createBufferSource(); o.s.buffer = b; o.s.loop = true; o.s.connect(o.g); o.s.start(0, Math.random() * b.duration); }); }
    for (const [a, o] of this.amb) if (o.g) { const q = fuertes.has(a) ? w[a] : 0; o.g.gain.setTargetAtTime(q, t, 1.1); if (q) o.cero = 0; else if (++o.cero > 14) { o.s.stop(); o.g.disconnect(); this.amb.delete(a); this.buf.delete('amb-' + a); } }
  }
  cuadro(dt, esc, v) {
    if (!this.activo) return; const t = performance.now() / 1000, hablando = t < this.calla && t > this.callaDe; this.bajo += ((hablando ? 0.38 : 1) - this.bajo) * Math.min(1, dt * 3); this.cerca = lim((esc.cam.z / esc.zmin - 1) / 2.4);
    this.crisis = v.eventos.some((e) => !['floracion', 'mutagenos', 'panspermia'].includes(e.tipo)) || t < this.tCrisis || (!v.sp.length && v.t > 0); this.#musica(dt, v.era, this.crisis);
    if ((this.tAmb -= dt) < 0) { this.tAmb = 0.5; this.#ambiente(esc, v); this.#lluvia(esc.agua || 0); }
    if ((this.tVoz -= dt) < 0) { this.tVoz = 2.2 + Math.random() * 5; if (this.cerca > 0.2) { const l = esc.ag.filter((a) => !a.muere && VOZ[a.s.forma]); if (l.length) { for (let i = 0; i < 6; i++) { const a = l[(Math.random() * l.length) | 0], [x, y] = esc.aPant(a.x, a.y); if (x < 0 || x > esc.w || y < 0 || y > esc.h) continue; this.voz(a.s, { v: 0.34 * this.cerca, pan: (x / esc.w) * 2 - 1 }); break; } } else if (Math.random() < 0.4 && esc.ag.some((a) => MICRO.has(a.s.forma))) this.toca('vz-microbio', { v: 0.2 * this.cerca, ton: 0.8 + Math.random() * 0.8 }); } }
  }
}
