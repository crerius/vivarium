// Empaqueta todo el juego en un único dist/index.html que funciona sin conexión
import fs from 'node:fs'; import { build } from 'esbuild';
const raiz = new URL('..', import.meta.url).pathname, lee = (f) => fs.readFileSync(raiz + f);
const F = [['Alegreya', 'alegreya', '500-normal'], ['Alegreya', 'alegreya', '700-normal'], ['Alegreya', 'alegreya', '800-normal'], ['Alegreya', 'alegreya', '500-italic'], ['Alegreya Sans', 'alegreya-sans', '500-normal'], ['Alegreya Sans', 'alegreya-sans', '700-normal']];
const fuentes = F.map(([n, p, v]) => { const [w, st] = v.split('-'); return `@font-face{font-family:"${n}";font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${lee(`node_modules/@fontsource/${p}/files/${p}-latin-${v}.woff2`).toString('base64')}) format("woff2")}`; }).join('');
const M = process.env.MODELOS || raiz + 'src/modelos/', b64 = (f) => fs.readFileSync(f).toString('base64');
const modelos = JSON.parse(fs.readFileSync(M + 'indice.json')).map((m) => ({ ...m, d: b64(`${M}${m.id}.webp`) })), props = Object.fromEntries(fs.readdirSync(raiz + 'src/modelos/paisaje').map((f) => [f.replace('.webp', ''), 'data:image/webp;base64,' + b64(raiz + 'src/modelos/paisaje/' + f)]));
const sonidos = Object.fromEntries(fs.readdirSync(raiz + 'src/sonidos').filter((f) => f.endsWith('.ogg')).map((f) => [f.slice(0, -4), b64(raiz + 'src/sonidos/' + f)]));
const virtual = (n, contents) => ({ name: n, setup(b) { b.onResolve({ filter: new RegExp(`^virtual:${n}$`) }, () => ({ path: n, namespace: n })); b.onLoad({ filter: /.*/, namespace: n }, () => ({ contents, loader: 'js' })); } });
const plugins = [virtual('sonidos', `export const SONIDOS=${JSON.stringify(sonidos)};`), { name: 'modelos', setup(b) { b.onResolve({ filter: /^virtual:modelos$/ }, () => ({ path: 'modelos', namespace: 'v' })); b.onLoad({ filter: /.*/, namespace: 'v' }, () => ({ contents: `export const MODELOS=${JSON.stringify(modelos)};export const PROPS=${JSON.stringify(props)};`, loader: 'js' })); } }];
const js = (await build({ plugins, entryPoints: [raiz + 'src/app.js'], bundle: true, minify: true, write: false, format: 'iife', target: 'chrome84', charset: 'utf8' })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = lee('src/index.html').toString().replace('/*CSS*/', () => fuentes + lee('src/estilo.css')).replace('/*JS*/', () => js);
fs.mkdirSync(raiz + 'dist', { recursive: true }); fs.writeFileSync(raiz + 'dist/index.html', html); console.log(`dist/index.html ${(html.length / 1024).toFixed()} KB`);
