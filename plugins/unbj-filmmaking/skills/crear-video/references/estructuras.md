# Estructuras (v6)

Una **estructura** es el orden de un tipo de video, independiente del look. Vive en `$R/estructuras/<id>.json` con sus pasos, los huecos que llena la entrevista, un ejemplo y las preguntas.

| id | Para | Pasos | Duración |
| --- | --- | --- | --- |
| `lanzamiento` | Curso o producto nuevo | gancho → dispositivo → lista → frase → cierre | 15–25 s |
| `evento` | Congreso, retiro, taller | gancho → dato (fecha) → lista → frase → cierre | 15–25 s |
| `app` | App o plataforma | gancho → dispositivo → dispositivo → lista → cierre | 18–28 s |
| `narrado` | Reflexión, versículo, mensaje | gancho → cita → frase → cierre (admite `persona`) | 20–45 s |

## Cómo se usa
```
$N "$R/scripts/armar.mjs" "<carpeta>" --look <id> --estructura <id>
```
Escribe `video.json` con huecos `{{…}}` y muestra las preguntas de la entrevista. Llena cada hueco con lo que contó la persona; `validar` marca ❌ mientras quede alguno. Con `--ejemplo` usa el contenido de muestra de Campus UNBJ. Si ya hay escenas, pide `--forzar`.

La estructura es un punto de partida: después puedes agregar, quitar o reordenar escenas como siempre (un golpe a mitad, una `persona`, una escena de firma más).

## Cada paso según el look
| Paso | Clásico y UNBJ | tecno | minimal | jugueton | cine |
| --- | --- | --- | --- | --- | --- |
| gancho | `titular` | `terminal` | `portada` | `stickers` | `capitulo` |
| dispositivo | `dispositivo` | `holograma` | `dispositivo` | `dispositivo` | `plano` |
| lista | `lista` | `lista` | `indice` | `tarjetas` | `lista` |
| dato | `numeral` | `numeral` | `numeral` | `numeral` | `numeral` |
| frase | `titular` | `titular` | `titular` | `titular` | `titular` |
| cita | `cita` | `cita` | `cita` | `cita` | `cita` |
| cierre | `cierre` (variante del look) | | | | |

El mapa vive en `plantilla/src/motor/look.mjs` (`EQUIVALENCIAS_BASE` y `equivalencias` de cada look). En looks con cierre `navegador`, `armar` le pasa la primera pantalla del video; si no hay ninguna, usa el cierre `editorial`.
