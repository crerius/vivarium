# Cómo se diseña una especie

Cada archivo `nivelN.json` es un arreglo de objetos:

```json
{
  "id": "vaina-termal",
  "nombre": "Vaina termal",
  "latin": "Thermovagina abyssi",
  "nivel": 1,
  "forma": "bacilo",
  "gremio": "quimiosintetico",
  "biomas": ["fumarola", "abismo"],
  "temp": 48, "tol": 18, "tam": -11.5,
  "vel": 0.3, "def": 0.4, "atk": 0, "fert": 0.9,
  "look": { "c1": "#e07a3f", "c2": "#7c2f4a", "c3": "#ffd166", "patron": "puntos", "adorno": "espinas", "brillo": true,
            "largo": 0.5, "grosor": 0.4, "cabeza": 0.5, "patas": 0.5, "cola": 0.8 },
  "desc": "Vive pegada a las chimeneas y respira azufre. Sus colonias tiñen la roca de naranja."
}
```

- **biomas** (1 a 4, el primero es el principal). Agua: `abismo`, `fumarola`, `mar`, `costa`. Mixto: `pantano`. Tierra: `selva`, `bosque`, `pradera`, `desierto`, `tundra`, `montana`, `hielo`, `volcan`.
- **temp** óptimo en °C, de -25 a 60. Referencias: abismo 4, fumarola 45, mar 15, costa 22, pantano 22, selva 26, bosque 12, pradera 17, desierto 32, tundra -5, montana 2, hielo -20, volcan 40. **tol** es la tolerancia, de 5 (especialista) a 25 (resistente).
- **tam** es log10 de la masa en gramos: bacteria -12, protista -7, insecto 0, ratón 1.5, lobo 4.5, elefante 6.8, ballena 8.
- **gremio**: `fotosintetico`, `quimiosintetico`, `descomponedor`, `filtrador`, `herbivoro`, `carnivoro`, `omnivoro`. Las plantas y algas son fotosintéticas; los hongos, descomponedores; esponjas y corales, filtradores.
- **vel, def, atk, fert** y los números de **look** van de 0 a 1.
- **patron**: `liso`, `rayas`, `manchas`, `puntos`, `bandas`.
- **adorno**: `ninguno`, `cuernos`, `cresta`, `antenas`, `espinas`, `vela`, `melena`, `colmillos`, `placas`, `penacho`.
- **desc**: una o dos frases en español sobre su modo de vida, concretas y sin adjetivos vacíos. Máximo 170 caracteres.

Son criaturas inventadas: no uses nombres comunes ni científicos de especies reales. Dos especies con la misma forma deben distinguirse a simple vista por color y proporciones. Evita que todo sea verde o marrón: el mapa ya lo es.
