# Pantallas recreadas (`ui`) y piezas que salen de la pantalla (`salen`)

Si la persona **no tiene capturas**, el motor dibuja la pantalla con su marca (colores, fuentes, logo) y la anima por piezas. Si tiene capturas, úsalas: lo real siempre gana. Nunca inventes cifras ni nombres reales; usa los que dio la persona o datos de ejemplo neutros ("John Doe").

## Plantillas (`"ui": { "plantilla": …, … }`)
| plantilla | Qué muestra | Campos |
| --- | --- | --- |
| `inicio` | Portada con búsqueda y tarjetas | `titulo`, `texto`, `busqueda`, `chips`, `items` |
| `lista-cursos` | Catálogo en rejilla | `titulo`, `chips`, `items` [{ `titulo`, `texto`, `imagen`, `progreso` }] |
| `detalle` | Ficha de un curso | `titulo`, `texto`, `imagen`, `etiqueta`, `lecciones`, `boton` |
| `reproductor` | Video con controles y lecciones | `titulo`, `imagen`, `lecciones` |
| `progreso` | Avance por curso | `titulo`, `valor`, `items` [{ `titulo`, `progreso` }] |
| `perfil` | Perfil con datos | `nombre`, `texto`, `datos` |
| `checkout` | Resumen de pago | `titulo`, `items` [{ `titulo`, `precio` }], `total`, `boton` |
| `chat` | Conversación | `mensajes` [{ `de`: "yo" \| "otro", `texto` }] |

Comunes: `boton`, `enlaces` (barra superior en laptop/monitor). En laptop y monitor la misma plantilla se reacomoda en versión de escritorio.

## Piezas que salen (`salen`)
```json
"salen": [{ "pieza": "notificacion", "titulo": "Nuevo curso", "texto": "Liderazgo juvenil", "en": "nuevo" },
          { "pieza": "progreso", "titulo": "Módulo 2", "valor": 60 }]
```
| pieza | Campos |
| --- | --- |
| `notificacion` | `titulo`, `texto` (≤ 32 letras) |
| `tarjeta` | `titulo`, `texto`, `imagen`, `valor` (progreso) |
| `progreso` / `anillo` | `titulo`, `texto`, `valor` (0–100) |
| `boton` / `chip` | `texto` (≤ 32 letras) |
| `diploma` | `titulo` (nombre), `texto` (curso) |
| `recorte` | `recorte`: { x, y, w, h } en puntos de la captura: un pedazo de la pantalla real que se levanta |

Máximo 4 piezas; cada una entra con resorte y sombra, anclada a la voz con `en`.
