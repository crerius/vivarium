// Dibuja el icono de la app con el mismo dibujante del juego
import { createRequire } from 'node:module'; import { buildSync } from 'esbuild';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), raiz = new URL('..', import.meta.url).pathname;
const js = buildSync({ entryPoints: [raiz + 'src/formas.js'], bundle: true, write: false, format: 'iife', globalName: 'F' }).outputFiles[0].text, b = await chromium.launch(), p = await b.newPage();
await p.setContent('<body style="margin:0;background:transparent"><canvas id=c></canvas>'); await p.addScriptTag({ content: js });
for (const [f, n, adap] of [['drawable/frente', 432, 1], ['mipmap-xxxhdpi/icono', 192, 0], ['mipmap-xhdpi/icono', 96, 0]]) {
  await p.setViewportSize({ width: n, height: n });
  await p.evaluate(([n, adap]) => { const e = document.getElementById('c'); e.style.display = 'block'; e.width = e.height = n; const x = e.getContext('2d'); x.scale(n / 100, n / 100); const R = adap ? 31 : 46; const g = x.createLinearGradient(0, 50 - R, 0, 50 + R); g.addColorStop(0, '#2f9aa6'); g.addColorStop(1, '#0f4358'); if (!adap) { x.fillStyle = '#0d2023'; x.beginPath(); x.arc(50, 50, 50, 0, 7); x.fill(); } x.fillStyle = g; x.beginPath(); x.arc(50, 50, R, 0, 7); x.fill(); x.save(); x.clip(); x.fillStyle = '#5d9a4a'; x.beginPath(); x.ellipse(50, 50 + R * 0.98, R * 1.1, R * 0.5, 0, 0, 7); x.fill(); const k = R / 46, pon = (f, X, Y, s, l) => { x.save(); x.translate(50 + X * k, 50 + Y * k); x.scale(s * k, s * k); F.dibujar(x, f, { patron: 'liso', adorno: 'ninguno', largo: .5, grosor: .5, cabeza: .6, patas: .5, cola: .5, ...l }, 0.1); x.restore(); }; pon('helecho', -26, 20, 18, { c1: '#c3e065', c2: '#4d8a3c', c3: '#fff' }); pon('volvox', 24, -22, 11, { c1: '#c3e065', c2: '#5fae6a', c3: '#ffd166' }); pon('anfibio', 5, 7, 31, { c1: '#ff7a55', c2: '#ffd9a0', c3: '#8a2f4a', patron: 'puntos', adorno: 'cresta', cola: .7 }); x.restore(); }, [n, adap]);
  await p.screenshot({ path: `${raiz}android/app/res/${f}.png`, omitBackground: true });
}
await b.close();
