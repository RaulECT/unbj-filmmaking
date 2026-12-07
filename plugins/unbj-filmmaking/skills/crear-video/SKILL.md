---
name: crear-video
description: >-
  Crea videos promocionales con 9 looks a elegir (el reel de Campus UNBJ y 4 variantes, oscuro tecnológico, editorial minimalista, juguetón y cinematográfico) y 4 estructuras (lanzamiento, evento, app, narrado), con el estilo del reel de presentación de Campus UNBJ por defecto (cámara 3D isométrica, celular con pantallas reales, ganchos tipográficos, títulos palabra por palabra con una palabra en cursiva de color, números fantasma, confeti, cierres animados y efectos de sonido) para cualquier marca, en vertical 9:16, 4:5, 1:1 y horizontal 16:9, con o sin persona a cámara. También videos narrados de varios minutos (voz en off, estudios, explicaciones): escenas ancladas a la voz, subtítulos cinéticos, citas verificadas, dispositivos (celular, tablet, laptop, monitor) con capturas o pantallas recreadas que se despegan, ilustración 3D con personas y entornos o isométrica, estilos claros u oscuros por paleta y audio con diseño sonoro automático, efectos reales y música por secciones. Entrevista, arma el guion con tabla de escenas y copy para publicar, muestra un storyboard y una vista previa, y renderiza el MP4 final con música. Úsala cuando pidan "hazme un video/reel/promo", "un video como el de Campus UNBJ", "anuncia este curso/evento/producto en video", "un reel para lanzar…", aunque no la nombren. Pensada para personas que no programan: tú haces todo.
---

# Crear video con el estilo del reel de Campus UNBJ (o cualquiera de sus looks)

La persona **no programa**. Tú instalas, escribes los archivos, corres los comandos y le muestras resultados. Nunca le pidas abrir una terminal ni editar código. Habla simple, en su idioma, y pregunta con la herramienta de preguntas con opciones (AskUserQuestion).

**Raíz del plugin:** dos carpetas arriba de esta skill (`<skill>/../..`). Ahí están `scripts/`, `plantilla/`, `musica/`, `ejemplos/`, `looks/demos/` y `estructuras/`. En los comandos de abajo, `$R` es esa ruta (entre comillas: puede tener espacios).

**Cómo se hace un video:** todo el estilo ya está programado en `plantilla/`. Un video es solo dos archivos de datos en su carpeta (`~/Videos UNBJ Filmmaking/<nombre>/`): `marca.json` (colores, fuentes, logo) y `video.json` (la lista de escenas con sus textos e imágenes). **No edites `src/`.** Si algo no se puede con las escenas que hay, dilo y ofrece la escena más cercana.

## 0 — Preparación (una vez por computadora)
Todo se instala **en la carpeta del usuario `~/.unbj-filmmaking`**, sin Homebrew, sin winget y sin contraseña de administrador: Node.js portátil (oficial, verificado con SHA-256) y el motor de video (Remotion, que trae su propio ffmpeg). Con persona a cámara, además uv → Python 3.12 con la transcripción.
- Si no existe `~/.unbj-filmmaking/node`, explícale en una frase qué se va a descargar (~350 MB; ~650 MB con cámara) y corre:
  - Mac: `bash "$R/scripts/instalar.sh"` (agrega `--camara` si el video lleva persona a cámara y `--3d` si llevará ilustración 3D).
  - Windows: `powershell -ExecutionPolicy Bypass -File "$R\scripts\instalar.ps1"` (agrega `-Camara` y/o `-3D`).
- **Corre siempre los scripts con ese Node**, aunque haya otro instalado. Abajo, `$N` es:
  - Mac: `"$HOME/.unbj-filmmaking/node/bin/node"`
  - Windows: `"%USERPROFILE%\.unbj-filmmaking\node\node.exe"`
- Si algo falla, ve a `references/solucion-problemas.md`.

## 1 — Entrevista (por rondas, 3–4 preguntas por ronda; no avances con dudas abiertas)
0. **Tipo de video:** reel promocional (20–40 s, ritmo fijo del original) o **video narrado** (una voz en off de 1–10 min manda el ritmo; ver `references/narracion.md`). Si es narrado, pide el audio de la narración, la fuente de las citas (versión de la Biblia, libro…) y si quiere audio real (efectos/ambientes/música de Mixkit, `references/audio.md`).
0b. **Look y tipo de video:** abre los demos de `$R/looks/demos/` (o la hoja `hoja.jpg`) y pregúntale cuál le gusta; los 9 cuentan el mismo mensaje. Sugiere la estructura que encaja (`lanzamiento`, `evento`, `app`, `narrado`) y pregunta si quiere **sus colores y fuentes** o **los del look** (`references/looks.md`, `references/estructuras.md`). Si no le importa, usa el clásico.
1. **Qué y para quién:** qué se anuncia, objetivo (inscribirse, asistir, comprar, conocer), público, CTA y sitio o handle.
2. **Marca:** acabado de las ilustraciones (`clay` por defecto, `flat` o `low-poly`; `references/marca.md`), nombre, logo (que lo arrastre al chat; ideal PNG sin fondo, más uno blanco para fondos oscuros), 2–4 colores (o una imagen de su marca para sacarlos) y fuentes. Si no tiene fuentes, propón 2 parejas de Google Fonts (una serif con cursiva para títulos + una sans para texto). Detalle y cómo derivar colores: `references/marca.md`.
3. **Formatos:** vertical 9:16 (Reels, TikTok, Shorts), 4:5 y 1:1 (feed), horizontal 16:9 (YouTube, pantallas).
4. **Persona a cámara:** ¿hay grabación? Si sí, que la pase (MP4/MOV). Ver `references/camara.md`.
5. **Tutoriales:** si es un tutorial de una app o sitio, pide capturas de pantalla de cada paso (de toda la pantalla, en orden) y usa escenas `captura` en horizontal.
6. **Contenido:** mensajes (uno por escena), cifras reales (no inventes: si faltan, pregunta), capturas del producto o sitio **por dispositivo** (celular ~1170 px, tablet ~1640 px, computadora ~2880 px; si no hay, se recrea la pantalla con `ui`), portadas o fotos, imagen final (diploma, premio, boleto…).
7. **Ilustraciones:** si hacen falta portadas o imágenes y no las tiene, se generan con `ilustrar.mjs` (módulo 3D) o en vector; nunca imágenes genéricas ni de IA.
8. **Música:** una de `musica/` (ver `musica/LICENCIAS.md`, requiere crédito al publicar) o una propia con derechos, o solo efectos.

## 1b — Solo videos narrados
1. Prepara la narración con `narracion.py` y corrige lo que se oyó mal (`references/narracion.md`).
2. **Citas:** crea `citas.md` con el texto exacto de cada cita copiado de la fuente que indicó (`references/citas.md`).
3. **Dirección de arte:** propón 3 paletas y muéstralas con `storyboard.mjs --paletas` antes de armar todo (`references/estilos.md`). Pocos recursos bien elegidos: ilustración isométrica (`references/isometrico.md`) en vez de imágenes genéricas, fondos planos por bloque, degradados solo como luz.
4. **Audio:** declara en `video.json → audio` lo que usarás, muestra `audio.mjs listar` y **descarga solo con su permiso**.

## 2 — Guion (lo aprueba antes de renderizar)
1. Elige escenas y orden con `references/escenas.md` (qué hace cada una, qué pide y estructuras recomendadas). Reel: gancho al inicio, un golpe a mitad, cierre al final, 20–40 s. Narrado: una escena por idea anclada a su frase (`ancla`), con la estructura de `references/narracion.md`.
2. Crea la carpeta: `$N "$R/scripts/preparar.mjs" "<nombre del video>"`. Copia ahí las imágenes que te pasó (a `public/`, en subcarpetas `pantallas/`, `portadas/`) y escribe `marca.json` y `video.json` (formato en `references/escenas.md` y `references/marca.md`; ejemplo completo en `$R/ejemplos/campus-unbj/`). Vuelve a correr `preparar.mjs` con `--carpeta <ruta>` para cargar las fuentes.
2a. **Con look y estructura:** `$N "$R/scripts/armar.mjs" "<carpeta>" --look <id> --estructura <id>` escribe el `video.json` base con huecos `{{…}}` y las preguntas; llénalos con lo de la entrevista y ajusta escenas si hace falta. El look ya trae pases, cámara, efectos, sonido y cierre: no los declares escena por escena salvo para cambiar algo. Con `usarMarca` en `marca.json` la marca impone sus colores y/o fuentes.
2b. **Recursos de edición:** por escena, elige `pase`, `toma`, `fx` y, en los titulares, `anim`. Si la persona quiere más dinamismo, usa `"estilo": "cinetico"`. Para proponerlos, genera la hoja `storyboard.mjs "<carpeta>" --catalogo` con su marca y enséñasela. Considera también dispositivos (`dispositivo`/`ecosistema`, `references/dispositivos.md`), ilustración (`ilustracion`, `references/ilustracion-3d.md`) y pon `"sonido": { "auto": true }` con un ambiente que encaje (`references/sonido.md`). Aplica la regla de variedad: no repitas un pase, un movimiento de cámara ni una animación de texto en escenas seguidas, salvo que sea a propósito.
3. `$N "$R/scripts/validar.mjs" "<carpeta>"` — corrige todo ❌ y explica los ⚠️ a la persona.
4. `$N "$R/scripts/guion.mjs" "<carpeta>"` → `guion.md`. Muéstrale la tabla de escenas y el copy para publicar (redáctalo tú en `video.json → publicacion`: texto, hashtags y segundo de la portada; `references/guion.md`).
5. **Storyboard:** `$N "$R/scripts/storyboard.mjs" "<carpeta>" [formato]`. Genera los fotogramas, `storyboard/hoja.jpg` y **`storyboard/storyboard.html`**: una página con resumen, índice por secciones y, por escena, el fotograma con Pantalla / Animación / Sonido y el texto en pantalla. Publícala como **artifact** (herramienta Artifact, `icon: "film"`) y da el link a la persona: ahí la ve completa, puede comentar escenas y compartirla. En cada borrador nuevo vuelve a publicar el **mismo archivo** (mismo link) y anota en `video.json → cambios` (lista de frases) qué cambió; la página lo muestra arriba. Si no puedes publicar artifacts, ábrela en el navegador (`open` / `start ""`).
6. Pide aprobación o cambios. Los cambios son ediciones de `video.json` / `marca.json`; repite 3–5. En videos largos usa `--desde N --hasta M` para regenerar solo un bloque y lleva `revision.md` (`references/revision.md`).

## 3 — Vista previa
`$N "$R/scripts/render.mjs" "<carpeta>" --vista-previa` (≈1 min, media resolución, primer formato). Ábrela para la persona (`open` en Mac, `start ""` en Windows) y pide comentarios. Revisa tú también 4–5 fotogramas (ffmpeg → imagen → Read): textos cortados, contraste, zonas seguras.

## 4 — Render final
`$N "$R/scripts/render.mjs" "<carpeta>"` renderiza todos los formatos de `video.json` en `final/`, con música mezclada y volumen a -14 LUFS. Abre la carpeta y entrega:
- rutas de los MP4 (en videos con voz, corre antes `$N "$R/scripts/medir.mjs" "<carpeta>"` y reporta loudness y la diferencia voz / sin voz),
- `LICENCIAS.md` si hay audio de Mixkit (con la nota de Content ID),
- el copy para publicar (con el crédito de música si aplica),
- qué revisaste y qué no.
No publiques nada en redes ni subas archivos a ningún servicio sin que la persona lo pida.

## Reglas
- Una idea por escena; títulos ≤ 30 letras con **una** palabra en `*cursiva*` (en cada look se destaca a su manera: cursiva, brillo, subrayado o sticker).
- **Looks:** no mezcles escenas de firma de varios looks en un video salvo que la persona lo pida; respeta el ritmo del look elegido.
- No inventes cifras, testimonios ni logos de terceros.
- Texto e imágenes reales de la persona; si falta una pantalla, usa otra escena en vez de inventar una.
- El ejemplo de UNBJ (`$R/ejemplos/campus-unbj/`) es la referencia de nivel: `$N "$R/scripts/preparar.mjs" "Ejemplo" --ejemplo campus-unbj` lo reproduce idéntico al reel original.
- **Evita el «look de presentación»:** nada de viñetas en todo, tarjetas en cada escena ni dos escenas seguidas del mismo tipo. Una escena muestra una cosa; la voz cuenta el resto.
- **Subtítulos:** que no dupliquen el texto en pantalla (las escenas de texto los ocultan solas) ni choquen con él; revísalo en las hojas.
- **Citas:** exactas, con fuente y verificadas en `citas.md`. Nunca de memoria.
- **Pases entre escenas:** elige 3–6 en los cortes importantes, sin repetir uno en escenas seguidas (`references/transiciones.md`).
- **Cámara por escena:** da `toma` a la mayoría de las escenas, variando el movimiento; `golpe-zoom` y `sacudidas` solo en las palabras clave (`references/camara-cine.md`).
- **Texto cinético:** usa `titular` para golpes, cifras y URLs, variando `anim` (`references/texto-cinetico.md`).
- **Efectos:** `fx` con mesura (`grano`, `vineta`, `foco`, `confeti`, `particulas`, `fuga`); confeti solo en el logro principal (`references/fx.md`).
- **Estilo cinético:** si la persona quiere un video más dinámico, pon `"estilo": "cinetico"` y usa `collage`, `cifras`, `camino` y `orbita`. Antes de proponer recursos, enséñale la hoja `storyboard.mjs --catalogo` (`references/estilo-cinetico.md`).
- **Variedad:** cada recurso con intención. Usa 3–6 pases, 0–2 sacudidas por escena, confeti una sola vez y nada repetido en escenas seguidas. `validar` avisa de las repeticiones.
- **Determinismo:** en escenas propias, nada con reloj propio (setTimeout, animaciones CSS, Motion sin pausar). Renderiza con `--gl=angle` y verifica con `--gl=swangle` (`references/kit.md`).
- **Escenas a medida:** solo si ninguna sirve, y siempre con fotograma de prueba aprobado antes (`references/kit.md`).
- **Dispositivos:** varía dispositivo y composición; deja que roten solas salvo que la persona pida una. Pantallas reales primero; `ui` recreada solo si no hay captura, con datos neutros ("John Doe").
- **Ilustración 3D:** personas variadas que representen al público; íconos solo como apoyo (≤ 3). Sin el módulo, avisa que se verá en vector.
- **Sonido:** usa el diseño sonoro automático en videos nuevos; `"sonido": false` para silencios intencionales.
- Remotion es gratis para personas y organizaciones de hasta 3 personas; si es una empresa más grande, avísale que necesita licencia (remotion.dev/license).

## Referencias
| Archivo | Cuándo |
| --- | --- |
| `references/looks.md` | Los 9 looks, sus escenas de firma, cierres, música y `usarMarca` |
| `references/estructuras.md` | Estructuras, `armar.mjs` y qué escena usa cada look por paso |
| `references/escenas.md` | Elegir escenas y escribir `video.json` |
| `references/marca.md` | Escribir `marca.json` |
| `references/guion.md` | Guion, copy para publicar y revisión |
| `references/formatos.md` | Qué cambia en 4:5, 1:1 y 16:9 |
| `references/camara.md` | Videos con persona a cámara |
| `references/narracion.md` | Videos narrados: narración, anclas, estructura |
| `references/subtitulos.md` | Subtítulos de la narración |
| `references/estilos.md` | Paletas HSL, claro/oscuro, fondos por bloque, dirección de arte |
| `references/isometrico.md` | Escena `iso`, sus presets y el kit vector |
| `references/dispositivos.md` | Escenas `dispositivo` y `ecosistema`, capturas por dispositivo |
| `references/ui.md` | Pantallas recreadas (`ui`) y piezas que salen (`salen`) |
| `references/ilustracion-3d.md` | Escena `ilustracion`, módulo 3D, catálogo y `ilustrar.mjs` |
| `references/sonido.md` | Paquete de sonidos y diseño sonoro automático |
| `references/audio.md` | Efectos, ambientes y música de Mixkit; medir |
| `references/citas.md` | Verificar citas y datos |
| `references/revision.md` | Rondas de comentarios en videos largos |
| `references/transiciones.md` | Pases entre escenas (`pase`): catálogo y reglas |
| `references/camara-cine.md` | Cámara por datos (`toma`): movimientos, mano, sacudidas |
| `references/texto-cinetico.md` | Escena `titular`: presets de tipografía cinética |
| `references/fx.md` | Efectos por escena (`fx`) |
| `references/estilo-cinetico.md` | Estilo cinético, escenas `collage`/`cifras`/`camino`/`orbita` y hoja `--catalogo` |
| `references/kit.md` | Escenas propias y animación avanzada (`motor/anim.tsx`) |
| `references/solucion-problemas.md` | Errores de instalación o render |
