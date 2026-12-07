# Modo rápido

Meta: de la primera frase a los textos para confirmar en **dos interacciones**, y a la vista previa en minutos. Sirve para reels, persona a cámara y narrados.

## 1. Una pregunta abierta (en el chat, no con opciones)
> Cuéntame en una o dos frases qué quieres anunciar y qué debe hacer la gente al final (inscribirse, asistir, descargar…). Si tienes tu logo, capturas de la app, fotos, una grabación tuya o un audio, arrástralos aquí.

Si ya lo dijo al pedir el video, sáltate esta pregunta.

## 2. Una ronda de opciones (AskUserQuestion, máximo 3 preguntas)
Pregunta solo lo que no puedas deducir (`SKILL.md → Cómo preguntar`):
1. **Estilo**: los 2–3 looks que mejor encajan con lo que anuncia, más «Decide tú», con el link de la galería en la pregunta.
2. **Marca**: las marcas guardadas (la última primero) y «Otra marca». Si elige otra, pide en el chat el logo, el nombre, el sitio y una imagen o 2–3 colores; propón las fuentes tú (`references/marca.md`) y guárdala al final con `marcas.mjs guardar`.
3. **Dónde se publicará**: Reels/TikTok (9:16), feed (9:16 + 4:5), YouTube (16:9) o «Decide tú» (9:16).

Valores por defecto sin preguntar: el tipo de video sale de lo que anuncia; música de `musica/` que encaje con el look (sin descargas); sonido automático; ilustraciones con el acabado de la marca.

## 3. Textos para confirmar
1. `$N "$R/scripts/preparar.mjs" "<nombre>" --marca <id>`. Copia a `public/` lo que adjuntó: `pantallas/`, `portadas/`, el logo si es marca nueva.
2. `$N "$R/scripts/armar.mjs" "<nombre>" --look <id> --estructura <id>` y llena los huecos `{{…}}` tú mismo con lo que contó. Si un paso necesita un dato que no tienes (una cifra, una fecha), quita ese paso o pregúntalo: nunca lo inventes.
3. Redacta también `publicacion` (texto, hashtags y portada; `references/guion.md`).
4. Muestra una **tabla corta** para confirmar:

| # | Escena | Texto en pantalla |
| --- | --- | --- |
| 1 | Arranque | Tu ministerio, *mejor preparado* |

   Debajo pon el texto para publicar y pregunta con opciones: «Así está bien» (primera) · «Cambiar textos» · «Cambiar estilo». Los cambios se piden en el chat por número.

## 4. Vista previa
`validar` (corrige los ❌ sin molestar a la persona; explica solo los ⚠️ que la afecten), luego `$N "$R/scripts/render.mjs" "<nombre>" --vista-previa`. Ábrela (`open` / `start ""`). Revisa tú 4–5 fotogramas antes de mostrarla (textos cortados, contraste, zonas seguras). Después, el **menú de cambios** (`SKILL.md`).

El modo rápido no hace storyboard. Si la persona pide ver escena por escena, genera el storyboard y la página (`references/flujo-completo.md`, paso 4).

## 5. Final
Al aprobar: `$N "$R/scripts/render.mjs" "<nombre>" --nota "primera entrega"` en todos sus formatos. Entrega las rutas de `final/v1/`, el copy, el crédito de la música y qué revisaste. Si la marca era nueva, guárdala (`marcas.mjs guardar`) y díselo: «La próxima vez solo elige "<marca>"».

## Variantes
- **Persona a cámara:** si adjuntó una grabación, pide permiso para el módulo de cámara si falta (unos 300 MB), corre `camara.py` y arma el video alrededor de sus frases (`references/camara.md`). Muestra en la tabla qué tramos se usan.
- **Narrado:** con un audio de voz, `narracion.py`, corrige lo que se oyó mal y ancla cada escena a su frase (`references/narracion.md`). Si hay citas, haz una sola pregunta: «¿De qué versión o libro son las citas?». Luego verifica cada cita en `citas.md`.
- **Tutorial de una app o sitio:** pide las capturas en orden y usa escenas `captura` en horizontal.
