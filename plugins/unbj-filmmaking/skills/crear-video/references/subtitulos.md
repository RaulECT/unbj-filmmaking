# Subtítulos de la narración

Aparecen solos si hay narración. Se configuran en `video.json → subtitulos`:
```json
"subtitulos": { "estilo": "cinetico", "clave": ["santo", "pacto"], "caja": ["gloria", "presencia"], "alerta": ["pecado"], "ocultar": [[106.8, 113.2]] }
```
- `estilo`: `cinetico` (de 1 a 3 palabras, palabra por palabra, con jerarquía), `simple` (una línea, la palabra activa se enciende) o `no`.
- `clave`: palabras grandes en el color de acento. `caja`: dentro de una caja de selección con tiradores (las 3–8 ideas centrales del video). `alerta`: en el color de aviso. Los conectores («de», «que», «y»…) van solos en cursiva.
- `ocultar`: tramos en segundos sin subtítulos (gags, música sola).

Se ocultan solos en las escenas que ya muestran el texto (`cita`, `pregunta`, `ideas`, `numeral`, `lista`… y `iso` con título). Para forzarlos en una escena, pon `"subtitulos": true`; para quitarlos, `false`.

**Revisa en el storyboard:** que no tapen textos de la escena (sube el contenido o usa `ocultar`) y que estén dentro de la zona segura (abajo quedan sobre el 17 % inferior en vertical).
