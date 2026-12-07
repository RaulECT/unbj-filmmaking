# UNBJ Filmmaking

Crea videos con el mismo estilo del **reel de presentación de Campus UNBJ**, para cualquier marca, solo conversando con Claude. Incluye la cámara 3D, el celular con pantallas reales, los ganchos tipográficos, los títulos animados, el confeti, los cierres y el sonido.

- Formatos: vertical 9:16 (Reels, TikTok, Shorts), 4:5, 1:1 y horizontal 16:9.
- Con o sin persona a cámara, con subtítulos automáticos.
- Antes de renderizar te entrega el **guion** (tabla de escenas y texto para publicar), un **storyboard** y una **vista previa**.

El resultado de referencia está en `plugins/unbj-filmmaking/ejemplos/campus-unbj/reel-original.mp4`.

## Instalación (una vez)

Necesitas la **app de escritorio de Claude** (Mac o Windows) y entrar a la pestaña **Code**. El chat normal no puede instalar programas ni renderizar video.

1. En la pestaña **Code**, abre cualquier carpeta (por ejemplo, Documentos).
2. Escribe en el chat:
   ```
   /plugin marketplace add RaulECT/unbj-filmmaking
   ```
3. Luego:
   ```
   /plugin install unbj-filmmaking@unbj-filmmaking
   ```
4. Cierra y vuelve a abrir la app.
5. Escribe **`/unbj-filmmaking:nuevo-video`** o pide «hazme un video». La primera vez Claude te da la bienvenida, te enseña la galería de estilos y, mientras platican, instala lo que falta en tu carpeta de usuario (~350 MB; sin contraseña de administrador). Te pedirá permiso para correr comandos: acéptalos.

**Actualizar:** `/plugin marketplace update unbj-filmmaking` y después `/plugin update unbj-filmmaking@unbj-filmmaking`.

## Requisitos previos

| Requisito | Notas |
| --- | --- |
| App de escritorio de Claude con la pestaña **Code** | Y una cuenta con acceso a Claude Code |
| Internet | Para descargar Node.js, el motor de video, su navegador de render, las fuentes y, con cámara, Python y el modelo de transcripción |
| Espacio libre: ~1 GB (~3 GB con persona a cámara) | Con el disco casi lleno el render puede fallar |

**No hace falta** Homebrew, winget, contraseña de administrador, Xcode ni ffmpeg instalado. El plugin descarga todo a `~/.unbj-filmmaking` (Node.js portátil oficial verificado con SHA-256, el motor Remotion con su propio ffmpeg y, si se usa cámara, uv con Python 3.12). Para desinstalar, se borra esa carpeta.

## Uso

Escribe `/` en el chat para ver los atajos, o pídelo con tus palabras:

| Atajo | Para qué |
| --- | --- |
| `/unbj-filmmaking:nuevo-video` | Un video nuevo |
| `/unbj-filmmaking:editar-video` | Cambiar textos, estilo, marca o formatos de un video, hacer «otro como este» o volver a una versión |
| `/unbj-filmmaking:mis-videos` | Ver tus videos con miniaturas, estado y versiones |
| `/unbj-filmmaking:mis-marcas` | Ver o agregar tus marcas (logo, colores, fuentes) |

**Modo rápido (por defecto).** Dices en una frase qué anuncias, eliges estilo, marca y dónde lo publicarás, y Claude redacta los textos. Tú los confirmas, ves una vista previa y pides cambios.

> Hazme un reel para anunciar el curso de Liderazgo; inscripciones en campus.unbj.app.

**Modo completo.** Di «paso a paso». Son tres rondas de preguntas y un storyboard con el guion que puedes comentar escena por escena. Después viene la vista previa.

**Estilos.** Hay 9 estilos y todos cuentan el mismo mensaje en la galería para que los compares. Si no sabes cuál, di «elige tú».

**Marcas.** Tu marca se guarda la primera vez y en el siguiente video solo la eliges. Campus UNBJ ya viene lista.

**Cambios y versiones.** Pide cambios por número de escena (se ve en la vista previa) o comentando la página del storyboard. Cada entrega queda como v1, v2…, y puedes volver a una anterior.

También hace **videos narrados** de varios minutos:

> Con esta narración (archivo .wav) haz un video vertical; las citas son de la RVR1960.

Puedes arrastrar al chat tu logo, capturas de pantalla, fotos, una grabación tuya o tu música. Los videos quedan en la carpeta **Videos UNBJ Filmmaking** de tu usuario.

## Qué incluye

| Carpeta | Contenido |
| --- | --- |
| `plugins/unbj-filmmaking/skills/crear-video/` | La guía que sigue Claude |
| `plugins/unbj-filmmaking/plantilla/` | El estilo programado en Remotion (13 escenas del reel + 11 escenas para videos narrados, kit isométrico y cámara) |
| `plugins/unbj-filmmaking/scripts/` | Instalar, preparar, validar, guion, storyboard, render, cámara, narración, audio, medir |
| `plugins/unbj-filmmaking/audio/` | Catálogo de efectos y música de Mixkit (solo metadatos; se descargan por proyecto) |
| `plugins/unbj-filmmaking/musica/` | 5 pistas de Kevin MacLeod (CC BY 4.0: dar crédito al publicar) |
| `plugins/unbj-filmmaking/ejemplos/campus-unbj/` | El reel original como datos: se reproduce idéntico |

## Licencias
- Remotion es gratis para personas y organizaciones de hasta 3 personas; empresas más grandes necesitan licencia: https://remotion.dev/license
- Música: ver `plugins/unbj-filmmaking/musica/LICENCIAS.md`.
- Audio de Mixkit: no se incluye en el plugin; cada proyecto lo descarga con permiso y guarda su `LICENCIAS.md` (efectos sin atribución; música permitida en redes y YouTube, no en TV/radio ni videojuegos).
- Los logos, pantallas y portadas de `ejemplos/campus-unbj/` son de UNBJ y se incluyen solo como ejemplo.

## Novedades de la 6.1
- Modo rápido (una frase, el estilo y los textos para confirmar) y modo completo (tres rondas de preguntas y storyboard con guion).
- Primera vez guiada: bienvenida, galería de estilos e instalación en segundo plano.
- Atajos `/nuevo-video`, `/editar-video`, `/mis-videos` y `/mis-marcas`.
- Marcas guardadas, con Campus UNBJ precargada.
- Versiones de cada entrega (`final/v1`, `v2`…) y opción de volver a una anterior.
- Editar: cambiar de estilo sin rehacer, sumar formatos y hacer «otro como este».
- Vista previa con el número de escena y comentarios en la página del storyboard.

## Novedades de la 4.0
- Motor compuesto: Remotion 4.0.548 con GSAP, Motion y `@remotion/noise`/`paths`, todo derivado del cuadro (determinista). Al preparar un proyecto, el motor se actualiza solo.
- Pases entre escenas (`pase`): 11 transiciones, entre ellas zoom a través con fuga de luz WebGL, barrido, tinta, glitch, iris, cubo y tramado.
- Cámara por escena (`toma`): acercar, alejar, lateral, grúa, golpe de zoom, órbita y enfoque, con cámara en mano y sacudidas ancladas a la narración.
- Tipografía cinética: escena `titular` con 8 presets (letras, desenfoque, palabras, máquina, cortada, tachar, contador, eco).
- Efectos (`fx`): grano, viñeta, foco, confeti, partículas y fuga de luz.
- Escenas cinéticas: collage, cifras, camino y órbita. `"estilo": "cinetico"` opcional y hoja `storyboard --catalogo`.
- Los videos existentes no cambian: sin los campos nuevos salen iguales que en la 3.0.

## Novedades de la 3.0
- Videos narrados: `narracion.py` (transcripción ajustada al audio), escenas ancladas a frases (`ancla`), subtítulos cinéticos.
- Escenas nuevas: cita, pregunta, ideas, numeral, lista, comparación, match, hilo, lector, isométrico (6 presets) y gag de créditos.
- Estilos por paleta: colores HSL, modo oscuro automático, fondos por bloque y revisión de contraste; `storyboard --paletas`.
- Audio por proyecto: efectos, ambientes y música por secciones con ducking; `medir.mjs`.
- Citas verificadas (`citas.md`) y escenas propias solo con aprobación.
- Los reels existentes no cambian: sin narración ni anclas, todo funciona como en la 2.0.
