# `marca.json`

```json
{
  "nombre": "Campus UNBJ",
  "logo": "logo.png",
  "logoBlanco": "logo-blanco.png",
  "sitio": "campus.unbj.app",
  "firma": { "izquierda": "UNBJ 2026", "derecha": "Un Latir por el Reino" },
  "fuentes": { "titulos": "Playfair Display", "texto": "Inter" },
  "colores": {
    "fondo": "#E8E6DF", "texto": "#1C1C1C", "acento": "#D85446", "secundario": "#2F6B54",
    "papel": "#F3F1EC", "crema": "#E9E7E1", "tarjeta": "#FFFFFF", "linea": "#C9C6BD",
    "tenue": "#6D6A64", "acentoOscuro": "#A93E35", "aviso": "#A66A20"
  }
}
```
- **Obligatorios:** `nombre`, `logo`, `fuentes`, y los colores `fondo`, `texto`, `acento`, `secundario`. Los demás colores se derivan solos (puedes darlos para afinar). `derivados` (ver el ejemplo de UNBJ) fija las caras de los bloques 3D.
- **fondo:** claro, tipo papel (el estilo es de fondo claro). **texto:** casi negro. **acento:** el color protagonista (cursivas, píldora del gancho, cierre). **secundario:** «hecho / completado» (checks, módulo listo); que contraste con el acento.
- **Contraste:** texto sobre fondo ≥ 7:1; blanco sobre acento ≥ 3:1 (títulos grandes). Si el acento es muy claro (amarillo, celeste), oscurécelo un poco y avisa.
- **Sacar colores de una imagen:** léela (Read) y propone 2 combinaciones; la persona elige.
- **Fuentes:** nombre exacto de Google Fonts. Títulos: serif con cursiva real y peso 700 (Playfair Display, DM Serif Display, Fraunces, Lora, Libre Caslon Display). Texto: sans con pesos 600 y 900 (Inter, DM Sans, Manrope, Plus Jakarta Sans). `preparar.mjs` avisa si el nombre no existe.
- **Logos:** PNG con fondo transparente; `logoBlanco` para el cierre de fondo de color/oscuro (si no hay, se usa el normal).
- `firma` (opcional): la línea final del cierre (dos textos separados por un punto de color).

## Acabado de las ilustraciones (v5)
`"acabado": "clay" | "flat" | "low-poly"` en `marca.json`. Por defecto `clay`. Define cómo se ven la ilustración 3D, el kit vector y los íconos (ver `ilustracion-3d.md`). Pregúntalo en la entrevista mostrando el ejemplo de cada uno si la persona duda.

## Marcas guardadas (v6.1)
Una marca se da una vez y se reusa. Viven en `~/Videos UNBJ Filmmaking/_marcas/<id>/` (`marca.json` + logos); **Campus UNBJ viene precargada**.
- `$N "$R/scripts/marcas.mjs" listar` — las marcas con sus colores y fuentes (para la pregunta «¿con qué marca?»).
- `preparar.mjs "<video>" --marca <id>` — crea el video con esa marca (falla antes de crear nada si no existe y sugiere la más parecida).
- `marcas.mjs usar <id> "<video>"` — cambia la marca de un video existente (copia logos y recarga fuentes).
- `marcas.mjs guardar "<video>" [<id>]` — guarda la marca de un video al terminarlo (sin las `paletas` de prueba). Hazlo siempre con una marca nueva y díselo a la persona.
