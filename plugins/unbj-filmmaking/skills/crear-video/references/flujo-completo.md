# Modo completo

Para quien quiere cuidar cada parte. Son **tres rondas** de preguntas y **dos aprobaciones**: el storyboard (con guion y copy) y la vista previa. El final sale sin otra pregunta.

## 1. Entrevista (3 rondas; no avances con dudas abiertas)
Aplica `SKILL.md → Cómo preguntar`: lo deducible no se pregunta.

**Ronda 1 · Contenido** (abierta en el chat y luego opciones si hace falta)
- Qué se anuncia, para quién, qué debe hacer la gente al final y en qué sitio o cuenta de redes.
- Los mensajes clave (uno por escena) y las cifras o fechas reales.
- El material: capturas **por dispositivo** (celular ~1170 px, tablet ~1640 px, computadora ~2880 px; si no hay, se recrea la pantalla con `ui`), portadas o fotos, una imagen final (diploma, boleto…), grabación a cámara o audio de narración.

**Ronda 2 · Estilo y marca**
- Estilo, con el link de la galería; recomienda 2–3 según el contenido.
- Tipo de video: si se deduce de lo que anuncia, no lo preguntes; dilo en una línea («lo armo como evento: arranque, fecha, qué habrá, remate y registro»). Pregúntalo solo si no queda claro.
- Marca: guardada o nueva (`references/marca.md`). En los looks con estilo propio, pregunta «¿sus colores y letras o los de tu marca?».
- Ilustraciones, solo si el video las lleva: plastilina, planas o geométricas.

**Ronda 3 · Salida**
- Formatos, deducidos de dónde se publica.
- Música (opciones para la persona: «música incluida», «tu propia música», «música de un catálogo gratuito, se descarga» o «solo efectos»). Internamente: `musica/` requiere crédito y Mixkit se descarga con permiso (`references/audio.md`).
- Duración o ritmo si importa («lo más corto posible», «que respire»).

**Videos narrados, además:** la fuente de las citas, `narracion.py` (`references/narracion.md`), `citas.md` verificadas, 3 paletas mostradas con `storyboard.mjs --paletas` (`references/estilos.md`) y el audio declarado en `video.json → audio`; descarga solo con permiso.

## 2. Armar
1. `$N "$R/scripts/preparar.mjs" "<nombre>" --marca <id>`. Sin marca guardada, escribe `marca.json` (`references/marca.md`) y vuelve a correr `preparar.mjs --carpeta <ruta>` para cargar las fuentes. Copia las imágenes a `public/` (`pantallas/`, `portadas/`).
2. `$N "$R/scripts/armar.mjs" "<nombre>" --look <id> --estructura <id>`. Llena los huecos `{{…}}` y ajusta escenas: un golpe a mitad, una `persona`, una escena de firma (`references/escenas.md`, `references/estructuras.md`). El look ya trae transiciones, cámara, efectos, sonido y cierre: declara algo escena por escena solo para cambiarlo.
3. Si quiere más dinamismo, la hoja `storyboard.mjs --catalogo` sirve para proponer recursos (`references/estilo-cinetico.md`). También están los dispositivos (`references/dispositivos.md`), la ilustración (`references/ilustracion-3d.md`) y el sonido (`references/sonido.md`).
4. Redacta `video.json → publicacion` (`references/guion.md`).
5. `$N "$R/scripts/validar.mjs" "<nombre>"`: corrige todo ❌ y explica los ⚠️ que importen.

## 3. Storyboard (aprobación 1)
A la persona llámalo «la página de escenas».
1. `$N "$R/scripts/storyboard.mjs" "<nombre>" [formato] --copiar-a "<trabajo>/paginas-unbj/<nombre>"`: genera los fotogramas, `storyboard/hoja.jpg` y `storyboard/storyboard.html`. La página trae el **guion** (tabla de escenas y texto para publicar) y, por escena, el fotograma con pantalla, animación y sonido.
2. **Revísala tú antes de mostrarla** (`references/revision.md`).
3. Publica la copia (`<trabajo>/paginas-unbj/<nombre>/index.html`) con `publish_files` (`icon: "film"`). Solo se publican archivos que la sesión puede leer, por eso se copia a la carpeta de trabajo. Si `estado.json → artifacts.storyboard` ya tiene un slug, republica en el mismo link. Si es nuevo, guárdalo en `estado.json → artifacts.storyboard` (lee el archivo y conserva lo demás). Si no puedes publicar artifacts, ábrela en el navegador.
4. **Menú de cambios.** Antes de cada ronda lee los comentarios de la página. Después de cada cambio vuelve a correr el storyboard (con `--desde/--hasta` si solo tocaste unas escenas: la hoja y la página siguen completas) y anota en `video.json → cambios`.

## 4. Vista previa (aprobación 2)
`$N "$R/scripts/render.mjs" "<nombre>" --vista-previa` (≈1 min, media resolución, con el número de escena en la esquina). Ábrela y revisa tú 4–5 fotogramas. Después, el menú de cambios.

## 5. Final
`$N "$R/scripts/render.mjs" "<nombre>" --nota "primera entrega"` renderiza todos los formatos en `final/v1/`, con música y volumen a −14 LUFS. En videos con voz, corre antes `medir.mjs` y dile solo si el volumen quedó bien («el volumen está al nivel que piden las redes»). Entrega:
- las rutas de los MP4 y la carpeta abierta;
- `LICENCIAS.md` si hay audio de Mixkit;
- el copy para publicar, con el crédito de la música;
- qué revisaste y qué no.

Si la marca era nueva, guárdala (`marcas.mjs guardar`).
