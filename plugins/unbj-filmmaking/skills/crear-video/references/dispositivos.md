# Dispositivos (escenas `dispositivo` y `ecosistema`)

Marcos dibujados por el motor (sin imágenes con licencia): `celular`, `tablet`, `laptop`, `monitor`. Cada uno muestra una **captura real** (`pantalla`) o una **pantalla recreada** (`ui`, ver `ui.md`). Las dos escenas son elásticas: se estiran a su ancla si hay narración.

## `dispositivo`
| Campo | Qué hace |
| --- | --- |
| `dispositivo` | `celular` (por defecto), `tablet`, `laptop`, `monitor` |
| `pantalla` | Captura en `public/` (p. ej. `pantallas/inicio.png`) |
| `foco` | `{ x, y, w, h }` en píxeles de la captura: la zona que debe verse. Si la captura no tiene la proporción del dispositivo, se recorta sola alrededor del foco (sin `foco`, se ve desde arriba). No se combina con `scroll` |
| `ui` | Pantalla recreada cuando no hay captura (`{ "plantilla": "lista-cursos", … }`) |
| `horizontal` | Tablet o celular de lado |
| `scroll` | Puntos a desplazar (`220`) o `{ "a": 260, "en": "ancla" }` |
| `toques` | `[{ "x": 200, "y": 470, "en"? }]` en puntos de la pantalla (390 de ancho en celular, 820 tablet, 1440 laptop/monitor) |
| `salen` | Hasta 4 piezas que se despegan de la pantalla y flotan con sombra (ver `ui.md`) |
| `mano` | `true` o un tono: `claro`, `medio`, `moreno`, `oscuro`. Solo con celular |
| `escritorio` | Pone la laptop o el monitor sobre un escritorio ilustrado (lo hacen solos) |
| `composicion` | `arriba`, `gigante`, `lado`, `abajo`, `detras`, `inclinado`, `partido`, `esquina`. Si no se da, **rota sola** entre escenas |
| `fondo` | `claro`, `crema`, `degradado`, `puntos`, `oscuro`, `acento`. Si no se da, rota solo |
| `etiqueta`, `titulo` | Texto con `*cursiva*`; el tamaño se ajusta al espacio |

Reglas automáticas: en laptop, monitor y tablet `horizontal`, las composiciones `lado`, `detras` y `esquina` se dibujan como `inclinado` (`validar` avisa); con `mano`, una composición inclinada pasa a `gigante`; con `salen`, la composición rota entre `partido`, `inclinado` y `arriba`.
Duración: 2,3 s + 0,4 s por toque + 0,45 s por pieza que sale.

## `ecosistema`
2–3 dispositivos con la misma marca; la cámara pasa de uno a otro con cambio de foco y abre al plano general.
```json
{ "tipo": "ecosistema", "etiqueta": "Celular · tablet · laptop", "titulo": "Una plataforma, *todas* tus pantallas",
  "dispositivos": [{ "tipo": "laptop", "pantalla": "pantallas/web.png" }, { "tipo": "tablet", "ui": { "plantilla": "inicio" } }, { "tipo": "celular", "pantalla": "pantallas/app.png" }] }
```
Duración: 1,1 s + 0,85 s por dispositivo.

## Capturas recomendadas
| Dispositivo | Ancho ideal | Proporción |
| --- | --- | --- |
| celular | 1170 px | vertical (más alta si hay scroll) |
| tablet | 1640 px | vertical; horizontal con `horizontal: true` |
| laptop / monitor | 2880 px | horizontal 16:10 o 16:9 |

La captura siempre llena la pantalla: no hace falta recortarla a mano, basta con `foco`. `validar` avisa si parece de otro dispositivo. En vertical lucen más celular y tablet; en 16:9, laptop y monitor.

## Sonido
Entra con whoosh; `scroll` suena a scroll, los toques a tap, una notificación que sale suena a notificación y el diploma a éxito (ver `sonido.md`).
