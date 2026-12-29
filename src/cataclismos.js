// Desastres y dones. Cada uno altera el clima durante `dur` millones de años con
// una curva de subida rápida y bajada lenta; `golpe` mata al instante.
// ef: dT °C · luz × · mar nivel · hum · ox % · mut × · caos (mortalidad que alcanza a todos)
export const CATACLISMOS = {
  meteorito: { nombre: 'Meteorito', lugar: true, dur: 0.9, ef: { dT: -11, luz: -0.72, mut: 1.5 }, desc: 'Abre un cráter y oscurece el cielo. El hambre sube por toda la cadena alimentaria.', causa: 'el impacto del meteorito', frase: 'Un meteorito golpea' },
  supervolcan: { nombre: 'Supervolcán', lugar: true, dur: 1.6, ef: { dT: 8, luz: -0.45, ox: -2.5, mut: 1 }, desc: 'Levanta tierra volcánica, tapa el sol con ceniza y recalienta el planeta.', causa: 'el supervolcán', frase: 'Un supervolcán despierta en' },
  glaciacion: { nombre: 'Glaciación', dur: 4, ef: { dT: -17, mar: -0.1, hum: -0.1 }, desc: 'El hielo avanza desde los polos y el mar retrocede.', causa: 'la glaciación', frase: 'Los hielos avanzan sobre el planeta' },
  invernadero: { nombre: 'Gran calor', dur: 3.5, ef: { dT: 13, mar: 0.07, hum: -0.06 }, desc: 'El carbono se acumula. Los polos se derriten y el trópico se vuelve un horno.', causa: 'el gran calentamiento', frase: 'El planeta se recalienta' },
  anoxia: { nombre: 'Mar sin oxígeno', dur: 2, ef: { anox: 1, ox: -3 }, desc: 'El océano se estanca. Sobreviven los microbios y casi nadie más en el agua.', causa: 'la asfixia del océano', frase: 'El océano se queda sin oxígeno' },
  gamma: { nombre: 'Rayos gamma', dur: 0.8, ef: { uv: 1, mut: 4 }, desc: 'Una estrella que estalla arrasa la superficie. Lo profundo resiste y las mutaciones se disparan.', causa: 'los rayos gamma', frase: 'Una estrella cercana estalla y baña el planeta en radiación' },
  pandemia: { nombre: 'Pandemia', dur: 0.6, ef: {}, desc: 'Un patógeno ataca al grupo más abundante en ese momento.', causa: 'la pandemia', frase: 'Una pandemia se ceba con' },
  sequia: { nombre: 'Gran sequía', dur: 2.5, ef: { hum: -0.38, dT: 3 }, desc: 'Selvas y pantanos se vuelven desierto.', causa: 'la gran sequía', frase: 'Las lluvias desaparecen' },
  diluvio: { nombre: 'Mar creciente', dur: 3, ef: { mar: 0.17, hum: 0.15 }, desc: 'El mar inunda las tierras bajas y parte los continentes en islas.', causa: 'la subida del mar', frase: 'El mar sube e inunda las tierras bajas' },
  floracion: { nombre: 'Primavera', don: true, dur: 2.5, ef: { fert: 0.8 }, desc: 'Nutrientes por todas partes: crece la vida y aparecen especies nuevas.', causa: '', frase: 'Los nutrientes inundan el planeta: es una gran primavera' },
  mutagenos: { nombre: 'Lluvia mutágena', don: true, dur: 2, ef: { mut: 6 }, desc: 'Acelera las mutaciones sin matar. Úsala para ver nacer formas nuevas.', causa: '', frase: 'Una lluvia de partículas acelera las mutaciones' },
  panspermia: { nombre: 'Semilla de vida', don: true, lugar: true, dur: 0.1, ef: {}, desc: 'Siembra un microbio nuevo donde toques. También sirve para empezar otra vez.', causa: '', frase: 'Una roca del espacio siembra microbios en' },
};
export const envolvente = (x) => (x < 0.06 ? x / 0.06 : x < 0.35 ? 1 : Math.max(0, 1 - (x - 0.35) / 0.65));
