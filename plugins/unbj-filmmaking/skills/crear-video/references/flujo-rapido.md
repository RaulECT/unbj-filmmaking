# Modo rápido

Meta: de la primera frase a los textos para confirmar en **dos interacciones** (tres con una marca nueva o con un permiso de descarga), y a la vista previa en minutos. Sirve para reels, persona a cámara y narrados.

## 1. Una pregunta abierta (en el chat, no con opciones)
> Cuéntame en una o dos frases qué quieres anunciar y qué debe hacer la gente al final (inscribirse, asistir, descargar…). Si tienes tu logo, capturas de la app, fotos, una grabación tuya o un audio, arrástralos aquí.

Si ya lo dijo al pedir el video, sáltate esta pregunta.

## 2. Una ronda de opciones (AskUserQuestion, máximo 3 preguntas)
Pregunta solo lo que no puedas deducir (`SKILL.md → Cómo preguntar`):
1. **Estilo**: los 2–3 looks que mejor encajan con lo que anuncia, más «Decide tú», con el link de la galería en la pregunta.
2. **Marca**: las marcas guardadas (la última primero) y «Otra marca». Si ya dijo que es de otra organización, no preguntes: pide directo su marca. Para una marca nueva, pide en el chat el logo, el nombre, el sitio y una imagen o 2–3 colores en el mismo mensaje de la tabla de textos, no en una ronda aparte. Propón tú las fuentes (`references/marca.md`).
3. **Dónde se publicará**, solo si no lo dijo. Si habló de reel, TikTok, Shorts o historias, ya se sabe: 9:16. Opciones: Reels/TikTok (9:16), feed (9:16 + 4:5), YouTube (16:9) o «Decide tú» (9:16). En `video.json → formatos` van como `vertical`, `retrato` (4:5), `cuadrado` (1:1) y `horizontal` (16:9).

En un narrado con citas, la pregunta «¿De qué versión o libro son las citas?» va en esta misma ronda y reemplaza a la de formatos si esta se pudo deducir.

Valores por defecto sin preguntar: el tipo de video sale de lo que anuncia; música de `musica/` que encaje con el look (sin descargas); sonido automático; ilustraciones con el acabado de la marca.

## 3. Textos para confirmar
1. Redacta los textos con la estructura que encaja (`$R/estructuras/<id>.json`: sus pasos y huecos). Esto se puede hacer aunque el instalador siga corriendo. Si un paso necesita un dato que no tienes (una cifra, una fecha), quita ese paso o pregúntalo en la misma tabla: nunca lo inventes.
2. Redacta también `publicacion`: texto, hashtags y portada (`references/guion.md`).
3. Muestra una **tabla corta** para confirmar, como markdown en el chat **antes** de la pregunta con opciones. Nunca metas los textos en la pregunta ni en una sola línea separados por «·»:

| # | Escena | Texto en pantalla |
| --- | --- | --- |
| 1 | Arranque | Tu ministerio, *mejor preparado* |

   Incluye como filas el **cierre**: su título, el sitio y el pie (`validar` avisa si los hereda de la marca). Si el video es de otro evento u organización, no dejes `campus.unbj.app` ni «UNBJ 2026» sin confirmar. Debajo pon el texto para publicar (y, si es marca nueva, pide su logo y colores) y pregunta con opciones: «Así está bien» (primera) · «Cambiar textos» · «Cambiar estilo». Los cambios se piden en el chat por número.

4. Con los textos confirmados y el instalador terminado, arma el video:
   - **Marca guardada:** `$N "$R/scripts/preparar.mjs" "<nombre>" --marca <id>`.
   - **Marca nueva:** `$N "$R/scripts/preparar.mjs" "<nombre>"`. Copia el logo a `public/`, escribe `marca.json` (`references/marca.md`) y vuelve a correr `preparar.mjs --carpeta "<carpeta>"` para cargar las fuentes.
   - Copia a `public/` lo que adjuntó: `pantallas/`, `portadas/`, la grabación o el audio.
   - Corre `$N "$R/scripts/armar.mjs" "<nombre>" --look <id> --estructura <id>` y reemplaza los huecos `{{…}}` con los textos confirmados.

## 4. Vista previa
`validar` (corrige los ❌ sin molestar a la persona; explica solo los ⚠️ que la afecten), luego avisa en una línea «La vista previa tarda unos 3–5 minutos» y corre `$N "$R/scripts/render.mjs" "<nombre>" --vista-previa`. Ábrela (`open` / `start ""`). Revisa tú 4–5 fotogramas antes de mostrarla (textos cortados, contraste, zonas seguras). Después, el **menú de cambios** (`SKILL.md`).

El modo rápido no hace storyboard. Si la persona pide ver escena por escena, genera el storyboard y la página (`references/flujo-completo.md`, paso 3).

## 5. Final
Al aprobar: `$N "$R/scripts/render.mjs" "<nombre>" --nota "primera entrega"` en todos sus formatos. Entrega las rutas de `final/v1/`, el copy, el crédito de la música y qué revisaste. Si la marca era nueva, guárdala (`marcas.mjs guardar`) y díselo: «La próxima vez solo elige "<marca>"».

## Variantes
- **Persona a cámara:** si adjuntó una grabación, pide permiso para el módulo de cámara si falta (unos 300 MB, `instalar.sh --camara`) en la misma ronda de opciones. Copia la grabación a `public/`, corre `camara.py` y arma el video alrededor de sus frases (`references/camara.md`). En la tabla indica qué tramos se usan.
- **Narrado:** el audio necesita el mismo módulo de cámara (permiso en la misma ronda). Copia el audio a `public/`, corre `narracion.py`, corrige lo que se oyó mal y ancla cada escena a su frase (`references/narracion.md`). Declara la voz en `video.json → audio` (`references/audio.md`): sin eso, el render sale sin voz.
  - En videos largos, la tabla muestra solo las frases que llevan texto en pantalla, agrupadas por bloque.
  - Verifica cada cita en `citas.md`, copiándola de la fuente que indicó. Si no hay forma de consultar la fuente (sin acceso a la web ni el texto en un archivo), pídele a la persona que pegue las citas exactas. Nunca las escribas de memoria.
- **Tutorial de una app o sitio:** pide las capturas en orden y usa escenas `captura` (en vertical la ventana es más alta; pon `foco` en zonas de al menos ~⅓ del ancho de la captura para que se entienda dónde está). Si el tutorial es de la app de Claude, pídele a la persona que grabe o capture la pantalla: no puedes capturar la app tú.
