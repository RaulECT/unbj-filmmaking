# Videos narrados (voz en off, 1–10 min)

Para videos con una narración grabada aparte (pódcast, estudio bíblico, explicación). La voz manda el ritmo: cada escena empieza con una frase de la narración.

## Preparar la narración
1. Instala con transcripción: `instalar.sh --camara` (Mac) / `instalar.ps1 -Camara` (Windows). Es el mismo Python de `camara.py`.
2. Corre:
   - Mac: `~/.unbj-filmmaking/python/bin/python "$R/scripts/narracion.py" "<carpeta>" "<narración.wav|mp3|m4a>"`
   - Windows: `%USERPROFILE%\.unbj-filmmaking\python\Scripts\python.exe "$R\scripts\narracion.py" ...`
3. Imprime la transcripción con tiempos y escribe `narracion.json`. Los tiempos se ajustan a los arranques y cortes reales de la voz (Whisper se desvía hasta ±0,3 s).
4. **Corrige lo que Whisper oyó mal** en `video.json → narracion.correcciones` y reaplícalo sin transcribir otra vez con `narracion.py "<carpeta>" --solo-correcciones`:
   ```json
   "narracion": { "archivo": "narracion.wav", "volumen": 1,
     "correcciones": { "cambiar": { "picado": "pecado" }, "unir": [["25", "-8", "25:8"]], "insertar": [{ "despues": "Éxodo", "w": "40", "s": 12.3, "e": 12.6 }] } }
   ```
   Revisa sobre todo nombres propios, referencias (capítulo:versículo), cifras y palabras clave.

## Anclas
Cada escena puede llevar:
- `"ancla": "frase con la que empieza"`: las primeras 2–5 palabras tal como se dicen (sin importar acentos ni signos). Se busca **después** del ancla anterior, así que las frases repetidas no se confunden.
- `"desde": 106.8`: un segundo fijo (por ejemplo, un gag en un silencio).
- Ninguna de las dos: sigue a la anterior con su duración por defecto.

La escena dura hasta que empieza la siguiente; la última, hasta que acaba la voz más `"cola"` (1 s por defecto). Todo se resuelve en `tiempos.json`, que generan `validar`, `storyboard` y `render`.

**Sub-eventos:** dentro de las escenas nuevas, los campos `en`, `enB`, `enTitulo`… aceptan una frase (se busca dentro del tramo de la escena), un segundo local (`2.4`) o un porcentaje (`"60%"`). Así cada palabra o casilla aparece justo cuando se dice.

**Escenas del reel** (gancho, plataforma…): tienen coreografía fija. Si su tramo es más largo, se quedan en el último cuadro; si es más corto, `validar` avisa. En videos narrados usa sobre todo las escenas nuevas.

## Estructura recomendada (3–8 min)
Gancho (`pregunta` o `lector`) → bloques de 3–6 escenas (`numeral` abre cada bloque, luego `cita`, `iso`, `lista`, `ideas`) → `match` o `hilo` para conectar → `pregunta` final → cierre o `gag-creditos`. Cambia de tipo de escena cada vez: dos escenas seguidas del mismo tipo se sienten como diapositivas.
