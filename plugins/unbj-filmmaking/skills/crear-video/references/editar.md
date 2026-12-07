# Editar un video que ya existe

## 1. Encontrar el video
- Si lo nombró («el del retiro»), `$N "$R/scripts/proyectos.mjs" ver "<nombre>"`: los scripts aceptan el nombre y sugieren el más parecido si está mal escrito.
- Si no, `proyectos.mjs listar` y pregunta con opciones (los 4 más recientes, con su estado). Para verlos con calma:
  1. `proyectos.mjs pagina --salida "<trabajo>/paginas-unbj/mis-videos"` arma la página «mis videos» con miniaturas en la carpeta de trabajo (solo se publican archivos que la sesión puede leer);
  2. publícala con `publish_files`. Si `~/.unbj-filmmaking/estado.json → misVideos` tiene slug, republica en ese; si no, es nueva: guarda su slug con `proyectos.mjs pagina --slug <slug>`;
  3. si no puedes publicar, `--abrir`.
- Lee `estado.json` del video: en qué paso va, sus versiones (v1, v2…) y el link de su storyboard.

## 2. ¿Qué quiere cambiar? (menú)
Pregunta con opciones solo si no lo dijo: Textos o imágenes · Estilo o marca · Formatos · Otro como este · Volver a una versión.

| Cambio | Cómo | Qué se le muestra |
| --- | --- | --- |
| **Textos o imágenes** | Edita `video.json` por número de escena, o copia las imágenes nuevas a `public/`. Si cambia un dato (fecha, sitio, precio), cámbialo en todas las escenas y en `publicacion`, y conserva lo que no dijo (al cambiar el día, el mismo mes). Luego `validar` | Cambios pequeños: directo a la vista previa (tú revisas el storyboard parcial con `--desde/--hasta` sin publicarlo). Cambios grandes: la página de escenas, republicada en su mismo link |
| **Estilo (look)** | `armar.mjs "<video>" --cambiar-look <id>`; revisa los ⚠️ y `validar` | Storyboard completo y vista previa |
| **Marca** | `marcas.mjs usar <id> "<video>"` | Vista previa |
| **Formatos** | Agrega el formato a `video.json → formatos` (`vertical`, `retrato`, `cuadrado`, `horizontal`). Si es lo único que cambia: `render.mjs "<video>" --formatos <nuevo>`, que se suma a la versión actual. **Si además cambió el contenido**, renderiza sin `--formatos`: la versión nueva sale en todos los formatos | Solo los MP4 nuevos (revisa 2–3 fotogramas por formato: textos cortados, zonas seguras; `references/formatos.md`) |
| **Otro como este** | `proyectos.mjs duplicar "<video>" "<nombre nuevo>"`, luego cambia textos, fechas o idioma | Como un video nuevo desde los textos (modo rápido, paso 3) |
| **Volver a una versión** | `proyectos.mjs volver "<video>" <n>` (respalda lo actual en `.respaldo/`) | Confirma qué versión quedó; los MP4 de esa versión ya existen |

Después de cada cambio, **menú de cambios** (`SKILL.md`) y anota en `video.json → cambios` qué cambió.

## 3. Entregar como versión nueva
`$N "$R/scripts/render.mjs" "<video>" --nota "<qué cambió en pocas palabras>"`:
- Si el contenido cambió, nace `final/v<N+1>/` con su copia de `video.json` y `marca.json`. Las versiones anteriores no se tocan.
- Si no cambió y solo pidió otros formatos, estos se suman a la versión actual.
- Entrega las rutas nuevas y di cuál es la versión anterior por si quiere compararlas.

Los videos de antes de las versiones (con MP4 sueltos en `final/`) cuentan como v1 pero no guardaron sus datos: no se puede «volver» a ellos, aunque sus MP4 siguen ahí.
