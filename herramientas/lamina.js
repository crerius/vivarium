// Lámina de contacto: node herramientas/lamina.js salida.png [archivo.json ...]
// Sin archivos dibuja todas las formas con valores de ejemplo.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { buildSync } from 'esbuild';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [salida, ...archivos] = process.argv.slice(2);
const js = buildSync({ entryPoints: [new URL('../src/formas.js', import.meta.url).pathname], bundle: true, write: false, format: 'iife', globalName: 'F' }).outputFiles[0].text;
let lista = archivos.flatMap((a) => JSON.parse(fs.readFileSync(a, 'utf8')));
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 800 } });
await p.setContent('<body style="margin:0;background:#a9c3b4;font:12px sans-serif"><div id=r style="display:grid;grid-template-columns:repeat(8,1fr)"></div>');
await p.addScriptTag({ content: js });
await p.evaluate((lista) => {
  const base = { c1: '#d9793d', c2: '#8a3b52', c3: '#f2c14e', patron: 'manchas', adorno: 'ninguno', brillo: false };
  if (!lista.length) lista = Object.keys(F.FORMAS).map((forma) => ({ nombre: forma, forma, look: base }));
  for (const e of lista) { const d = document.createElement('div'), c = document.createElement('canvas'); c.width = c.height = 125; d.append(c, document.createElement('br'), e.nombre + (e.nivel ? ` (${e.nivel} ${e.forma})` : '')); d.style.textAlign = 'center'; r.append(d); const x = c.getContext('2d'); x.translate(62, 62); x.scale(50, 50); F.dibujar(x, e.forma, e.look, 0.2); }
}, lista);
await p.screenshot({ path: salida, fullPage: true }); await b.close();
