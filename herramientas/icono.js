// Dibuja el icono de la app con los modelos 3D del juego (antes: npm run web)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), raiz = new URL('..', import.meta.url).pathname, b = await chromium.launch(), p = await b.newPage();
await p.goto(`file://${raiz}dist/index.html`); await p.waitForFunction(() => window.__v?.cuadro);
for (const [f, n, adap] of [['drawable/frente', 432, 1], ['mipmap-xxxhdpi/icono', 192, 0], ['mipmap-xhdpi/icono', 96, 0]]) {
  const url = await p.evaluate(async ([n, adap]) => {
    const e = document.createElement('canvas'); e.width = e.height = n; const x = e.getContext('2d'); x.scale(n / 100, n / 100); x.imageSmoothingQuality = 'high'; const R = adap ? 33 : 47, k = R / 47, g = x.createRadialGradient(42, 36, 4, 50, 50, R); g.addColorStop(0, '#56c3c4'); g.addColorStop(1, '#0f4358');
    if (!adap) { x.fillStyle = '#0d2023'; x.beginPath(); x.arc(50, 50, 50, 0, 7); x.fill(); } x.fillStyle = g; x.beginPath(); x.arc(50, 50, R, 0, 7); x.fill(); x.clip(); x.fillStyle = '#4f8f3f'; x.beginPath(); x.ellipse(50, 50 + R, R * 1.15, R * 0.52, 0, 0, 7); x.fill();
    const pon = async (forma, base, X, Y, l, c1, c2, c3, patron = 'liso') => { const s = { forma, base, look: { c1, c2, c3, patron, adorno: 'cresta', largo: 0.5, grosor: 0.6, cabeza: 0.8, patas: 0.6, cola: 0.5 } }; let im; for (let i = 0; i < 100 && !(im = __v.cuadro(s, 1)); i++) await new Promise((r) => setTimeout(r, 50)); x.drawImage(im, 50 + (X - l / 2) * k, 50 + (Y - l / 2) * k, l * k, l * k); };
    await pon('helecho', -1, -27, 12, 56, '#7fc24a', '#3f7a35', '#d8e86a'); await pon('volvox', -1, 25, -23, 30, '#9fd86a', '#e6f3a0', '#4f9a4a'); await pon('anfibio', -1, 6, 7, 88, '#ff7a4a', '#ffd9a8', '#8a2f4a', 'puntos'); return e.toDataURL('image/png');
  }, [n, adap]); (await import('node:fs')).writeFileSync(`${raiz}android/app/res/${f}.png`, Buffer.from(url.split(',')[1], 'base64'));
}
await b.close();
