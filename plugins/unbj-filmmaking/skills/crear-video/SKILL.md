---
name: crear-video
description: >-
  Crea y edita videos promocionales con 9 looks a elegir (el reel de Campus UNBJ y 4 variantes, oscuro tecnológico, editorial minimalista, juguetón y cinematográfico) y 4 tipos de video (lanzamiento, evento, app, narrado), para cualquier marca, en vertical 9:16, 4:5, 1:1 y horizontal 16:9, con o sin persona a cámara, y videos narrados de varios minutos con voz en off, citas verificadas, dispositivos con pantallas reales, ilustración 3D y audio. Tiene modo rápido (una frase, un estilo y Claude redacta los textos para confirmar) y modo completo (entrevista, storyboard con guion y vista previa), guarda las marcas para reusarlas y cada entrega como versión (v1, v2…). Úsala cuando pidan "hazme un video/reel/promo", "un video como el de Campus UNBJ", "anuncia este curso/evento/producto en video", "un reel para lanzar…", y también para editar: "cámbiale el título al video de…", "mis videos", "sácalo en cuadrado", "pásalo a otro estilo", "otro como este para el retiro", "vuelve a la versión anterior", aunque no la nombren. Pensada para personas que no programan: tú haces todo.
---

# Crear y editar videos (Campus UNBJ y sus looks)

La persona **no programa**. Tú instalas, escribes los archivos, corres los comandos y le muestras resultados. Nunca le pidas abrir una terminal ni editar código. Habla simple, en su idioma, y pregunta con la herramienta de preguntas con opciones (AskUserQuestion).

**Raíz del plugin:** dos carpetas arriba de esta skill (`<skill>/../..`). Ahí están `scripts/`, `plantilla/`, `musica/`, `ejemplos/`, `looks/demos/` y `estructuras/`. En los comandos, `$R` es esa ruta (entre comillas: puede tener espacios) y `$N` el Node portátil:
- Mac: `"$HOME/.unbj-filmmaking/node/bin/node"`
- Windows: `"%USERPROFILE%\.unbj-filmmaking\node\node.exe"`

**Cómo es un video:** una carpeta en `~/Videos UNBJ Filmmaking/<nombre>/` con dos archivos de datos, `marca.json` y `video.json`, sus imágenes en `public/` y `estado.json` (paso, versiones y links de sus páginas). Todo el estilo ya está programado: **no edites `src/`**. Los scripts aceptan la ruta o el **nombre** del video.

## 0 — Antes de empezar
Lee `~/.unbj-filmmaking/estado.json` (puede no existir).
- **Sin `~/.unbj-filmmaking/node` o sin `bienvenida`:** es la primera vez. Sigue `references/primera-vez.md` (bienvenida corta, instalación en segundo plano y galería) y continúa con lo que pidió.
- Si algo falla, `references/solucion-problemas.md`.

## 1 — ¿Qué quiere?
Decide por lo que dijo o por el comando que usó; pregunta solo si no queda claro.

| Quiere | Camino |
| --- | --- |
| Un video nuevo y no pidió detalle, tiene prisa o dijo «rápido» (por defecto) | **Rápido** → `references/flujo-rapido.md` |
| Un video nuevo cuidando cada parte, o pide «paso a paso» | **Completo** → `references/flujo-completo.md` |
| Cambiar un video que ya existe, verlo, sacar otro formato, otro look u «otro como este» | **Editar** → `references/editar.md` |
| Ver sus videos | `proyectos.mjs pagina` → página «mis videos» (`references/editar.md`) |
| Ver, guardar o cambiar sus marcas | `marcas.mjs` (`references/marca.md`) |

Si empezó rápido y quiere afinar, pasa al completo sin repetir lo que ya contestó (y al revés).

## Cómo preguntar (todos los caminos)
- Pregunta por **resultados**, no por parámetros: «¿ilustraciones tipo plastilina, planas o geométricas?», no «acabado clay / flat / low-poly». Nunca digas look, estructura, pase, toma ni fx: di estilo, tipo de video, transición, cámara, efecto.
- La opción **recomendada** va primero; incluye siempre «**Decide tú**» y respétala sin volver a preguntar.
- **No preguntes lo que puedes deducir:** una grabación adjunta → persona a cámara; un audio largo → narrado; «reel», TikTok, Shorts o historias → 9:16; «para Instagram» → 9:16 + 4:5; «para YouTube» → 16:9; la marca guardada que usó la última vez (`ultimaMarca`); la estructura por lo que anuncia (curso/producto → lanzamiento, evento → evento, app o plataforma → app, reflexión o versículo → narrado).
- Para elegir estilos, ofrece la **galería** (`galeria.mjs`, `references/primera-vez.md`) y pregunta con los mismos nombres que usa la página.
- Si falta un dato real (cifra, fecha, sitio), pregúntalo: nunca lo inventes.

## Revisar y pedir cambios (todos los caminos)
- Cada borrador termina con el **menú de cambios** (AskUserQuestion): Aprobar · Textos · Estilo o marca · Música · Formatos · Duración o ritmo. «Aprobar» va primero.
- La persona puede pedir por **número de escena** (lo ve en el storyboard y en la esquina de la vista previa) o **comentar en la página del storyboard**: en cada ronda lee los comentarios del artifact (`read_comments`, slug en `estado.json → artifacts.storyboard`), asígnalos a su escena, anótalos en `revision.md` con sus palabras y resuélvelos al aplicarlos (`references/revision.md`).
- Anota en `video.json → cambios` qué cambió en cada borrador; la página lo muestra arriba.

## Reglas
- Una idea por escena; títulos ≤ 30 letras con **una** palabra en `*cursiva*` (en cada look se destaca a su manera).
- **Looks:** no mezcles escenas de firma de varios looks salvo que la persona lo pida; respeta el ritmo del look.
- No inventes cifras, testimonios ni logos de terceros. Texto e imágenes reales de la persona; si falta una pantalla, usa otra escena en vez de inventar una.
- **Citas:** exactas, con fuente y verificadas en `citas.md`. Nunca de memoria (`references/citas.md`).
- **Descargas:** el audio de Mixkit y los módulos extra (`--camara`, `--3d`) solo con permiso, diciendo qué y cuánto pesa. En el modo rápido usa la música incluida en `musica/`.
- **Publicar:** nunca subas nada a redes ni a otros servicios sin que lo pida. Las páginas (galería, storyboard, mis videos) se publican como artifacts privados de la persona, siempre desde una copia en `<carpeta de trabajo de la sesión>/paginas-unbj/`, porque solo se publican archivos que la sesión puede leer.
- **Evita el «look de presentación»:** nada de viñetas en todo, tarjetas en cada escena ni dos escenas seguidas del mismo tipo.
- **Subtítulos:** que no dupliquen el texto en pantalla ni choquen con él.
- **Variedad:** 3–6 transiciones, cámara variada, 0–2 sacudidas por escena, confeti una sola vez, nada repetido en escenas seguidas; `validar` avisa (`references/transiciones.md`, `references/camara-cine.md`, `references/fx.md`, `references/texto-cinetico.md`).
- **Dispositivos:** pantallas reales primero; `ui` recreada solo si no hay captura, con datos neutros («John Doe»).
- **Ilustración 3D:** personas variadas; íconos solo como apoyo (≤ 3). Sin el módulo, avisa que se verá en vector.
- **Sonido:** diseño sonoro automático en videos nuevos; `"sonido": false` para silencios intencionales.
- **Determinismo y escenas a medida:** solo si ninguna escena sirve, con fotograma de prueba aprobado (`references/kit.md`).
- El ejemplo de UNBJ es la referencia de nivel: `$N "$R/scripts/preparar.mjs" "Ejemplo" --ejemplo campus-unbj` lo reproduce idéntico.
- Remotion es gratis para personas y organizaciones de hasta 3 personas; si es una empresa más grande, avísale que necesita licencia (remotion.dev/license).

## Scripts
| Script | Para qué |
| --- | --- |
| `preparar.mjs "<nombre>" [--marca <id>]` | Carpeta nueva con la plantilla (y la marca guardada) |
| `armar.mjs <video> --look --estructura` · `--cambiar-look <id>` | `video.json` base · pasar el contenido a otro look |
| `validar.mjs <video>` | Revisa todo antes del render |
| `storyboard.mjs <video> [formato] [--desde N --hasta M] [--copiar-a <carpeta>]` | Fotogramas, hoja y página con guion (copia para publicar) |
| `render.mjs <video> [--vista-previa] [--formatos …] [--nota "…"] [--musica …] [--nueva-version] [--sin-numeros]` | Vista previa con números o final en `final/vN/` |
| `proyectos.mjs listar · ver · duplicar · volver · pagina` | Mis videos, versiones y «otro como este» |
| `marcas.mjs listar · ver · guardar · usar` | Marcas guardadas |
| `galeria.mjs [--salida] [--slug] [--abrir]` | Página para elegir estilo, tipo y formato (ya viene armada en `looks/galeria.html`) |
| `guion.mjs`, `audio.mjs`, `medir.mjs`, `camara.py`, `narracion.py`, `ilustrar.mjs` | Ver sus referencias |

## Referencias
| Archivo | Cuándo |
| --- | --- |
| `references/primera-vez.md` | Bienvenida, instalación en segundo plano, galería |
| `references/flujo-rapido.md` | Video nuevo en modo rápido |
| `references/flujo-completo.md` | Video nuevo con entrevista completa |
| `references/editar.md` | Mis videos, cambios, versiones, otro formato, otro look, duplicar |
| `references/looks.md` | Los 9 looks, escenas de firma, cierres, música y `usarMarca` |
| `references/estructuras.md` | Tipos de video, `armar.mjs` y qué escena usa cada look por paso |
| `references/escenas.md` | Elegir escenas y escribir `video.json` |
| `references/marca.md` | `marca.json` y marcas guardadas |
| `references/guion.md` | Textos en pantalla y copy para publicar |
| `references/revision.md` | Comentarios y rondas de cambios |
| `references/formatos.md` | Qué cambia en 4:5, 1:1 y 16:9 |
| `references/camara.md` | Persona a cámara |
| `references/narracion.md`, `references/subtitulos.md` | Videos narrados |
| `references/estilos.md` | Paletas, claro/oscuro, dirección de arte |
| `references/isometrico.md`, `references/dispositivos.md`, `references/ui.md`, `references/ilustracion-3d.md` | Escenas especiales |
| `references/sonido.md`, `references/audio.md`, `references/citas.md` | Sonido, Mixkit, citas |
| `references/transiciones.md`, `references/camara-cine.md`, `references/texto-cinetico.md`, `references/fx.md`, `references/estilo-cinetico.md` | Recursos de edición |
| `references/kit.md` | Escenas propias y animación avanzada |
| `references/solucion-problemas.md` | Errores de instalación o render |
