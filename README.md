# Vivarium

Juego de observación de la evolución. Empieza con veinte microbios en un planeta de roca y agua, y sigue durante cientos o miles de millones de años: los continentes derivan, el oxígeno sube, los linajes se adaptan, se separan en especies nuevas y se extinguen.

- **100 especies diseñadas** (`src/especies/`), de bacterias a cetáceos y primates, que aparecen cuando un linaje cercano llega al ecosistema adecuado. Entre ellas surgen, sin límite, especies nuevas por mutación.
- **13 ecosistemas**: abismo, fumarolas, mar abierto, costa, pantano, selva, bosque, pradera, desierto, tundra, montaña, hielo y tierra volcánica.
- **9 cataclismos y 3 dones** que puedes lanzar, además de los desastres naturales.
- **Sonido**: música que cambia con las eras y los cataclismos, ambiente de cada ecosistema según lo que muestra la cámara, voces de los animales y un narrador en español.
- **Modo documental** (la cámara elige qué mirar), **30 metas** que se conservan entre planetas y un resumen de quién cayó y quién resistió tras cada cataclismo.
- **Un narrador que presenta las 100 especies**: en el modo documental y con el botón «Escuchar» de cada ficha.
- **Vida de cerca**: día y noche, seres luminosos, animales que duermen, grupos, lluvia y nieve según el ecosistema.
- **La película del planeta**: el mapa de cualquier época, recalculado desde el origen hasta hoy, y la línea de antepasados de cada ser.
- **6 tipos de planeta** para empezar, especies favoritas con nombre propio y fotos para compartir.
- Funciona sin internet, guarda solo y, si quieres, el tiempo sigue pasando mientras no estás.

## Cómo funciona la simulación

El mapa se divide en 864 parcelas y cada especie tiene una población en cada una. Una especie compite con las de su mismo gremio (fotosintéticos, herbívoros, carnívoros…) y talla. Gana quien se ajusta mejor al ecosistema y la temperatura, y el alimento de cada nivel depende del anterior, así que una extinción abajo arrastra a los de arriba. Los animales que ves moverse son una muestra de esas poblaciones.

| Archivo | Contenido |
| --- | --- |
| `src/vida.js` | Motor evolutivo |
| `src/mundo.js` | Relieve, placas, clima y ecosistemas |
| `src/cataclismos.js` | Desastres y dones |
| `src/catalogo.js` | Especies diseñadas y qué forma puede evolucionar a cuál |
| `src/modelos3d.js`, `src/modelos/` | Seres modelados en Blender, teñidos con los colores de cada especie |
| `src/relieve.js` | Terreno en WebGL: relieve, agua, bosques, dunas, nieve y lava |
| `src/formas.js` | Dibujo sencillo de reserva de los 46 tipos de cuerpo |
| `src/escena.js` | Mapa, individuos y efectos |
| `src/sonido.js`, `src/sonidos/` | Mezcla de música, ambientes, efectos y narrador |
| `src/pelicula.js` | Álbum del planeta y reconstrucción de mapas del pasado |
| `src/metas.js` | Metas |
| `src/paneles.js`, `src/app.js` | Interfaz, modo documental y guía |

## Compilar

```bash
npm install
npm test
npm run web   # dist/index.html, se abre en cualquier navegador
npm run apk   # dist/vivarium-<versión>.apk (requisitos en android/compilar.sh)
```

### Modelos 3D

Los cuerpos se construyen con código en `herramientas/blender/` (Blender 4.0, `apt-get install blender`). Solo hace falta repetirlo si cambias un cuerpo:

```bash
node herramientas/modelos.js                               # lista de modelos
herramientas/blender/lanzar.sh /tmp/render                 # unos 25 minutos con 4 núcleos
python3 herramientas/blender/empacar.py /tmp/render src/modelos
blender -b --python herramientas/blender/paisaje.py -- /tmp/paisaje
```

### Sonidos

Los audios de `src/sonidos/` se generaron con ElevenLabs. Para cambiarlos, pon los MP3 en una carpeta con el mismo nombre y prefijo (`mus-`, `amb-`, `ev-`, `ui-`, `vz-`, `na-`) y prepáralos con ffmpeg y numpy:

```bash
python3 herramientas/audio.py carpeta-con-mp3 src/sonidos
```

Las voces de las especies (`es-0` a `es-99`, el número es su posición en el catálogo) se graban de diez en diez y se separan solas por los silencios. `textos.json` es la lista con el nombre y la descripción de cada una:

```bash
python3 herramientas/partir_voz.py textos.json carpeta-wav 0:bloque0.mp3 10:bloque1.mp3
```

`android/vivarium.keystore` firma la APK para que las actualizaciones se instalen sobre la versión anterior. Su contraseña está en el script: sirve para uso personal. Para publicar en Google Play, crea una clave nueva y no la subas al repositorio.
