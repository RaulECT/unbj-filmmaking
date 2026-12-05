# Audio del proyecto (efectos reales, ambientes y música por secciones)

Además de los efectos sintetizados del reel y de `musica/`, un video puede usar audio de **Mixkit** descargado **para ese proyecto**. El plugin solo trae el catálogo (`audio/catalogo.json`); la licencia de Mixkit no permite redistribuir los archivos.

1. `$N "$R/scripts/audio.mjs" catalogo`: lo disponible y para qué sirve.
2. Declara en `video.json → audio` lo que usarás:
   ```json
   "audio": {
     "efectos":   [{ "id": "pagina", "en": "abramos éxodo", "nivel": 0.5 }, { "id": "impacto_hondo", "en": { "escena": 9 } }],
     "ambientes": [{ "id": "desierto", "desde": 0, "hasta": "en el capítulo 32", "nivel": 0.12 }],
     "musica":    [{ "id": "discover", "desde": 0, "hasta": { "escena": 8 }, "nivel": 0.22 },
                   { "id": "vastness", "desde": "y finalmente", "nivel": 0.25, "corte": false, "retomar": 12 }],
     "silencios": [[106.8, 109.2]]
   }
   ```
   Los tiempos aceptan segundos, una frase de la narración o `{ "escena": n }`. `archivo` en vez de `id` usa un audio propio (ruta dentro de `public/`).
3. `$N "$R/scripts/audio.mjs" listar "<carpeta>"`: muestra archivos y tamaños. **Pide permiso a la persona** (archivos, origen, tamaño total y licencia) antes de descargar.
4. Con su sí: `$N "$R/scripts/audio.mjs" descargar "<carpeta>"` → `public/audio/` + `LICENCIAS.md` en el proyecto.

**Mezcla:** niveles relativos a la voz (voz 1). Con narración, la música baja −7 dB y los ambientes −3 dB mientras se habla. `corte: true` termina seco (para gags); `silencios` apaga todo menos la voz. Para un gag de rebobinado, pon el efecto `rebobinado` en el instante del corte.

**Música de Mixkit:** permitida en redes, YouTube, pódcast y anuncios; no en TV, radio, CD/DVD ni videojuegos. Si YouTube marca Content ID, se reenvía el reclamo a team@mixkit.co. Dilo en la entrega.

**Verificar sin oír:** `$N "$R/scripts/medir.mjs" "<carpeta>"`: loudness integrado y pico (objetivo −14 LUFS / −1,5 dBTP), diferencia entre tramos con voz y sin voz (sano: 6–12 dB) y una barra por cada 10 s para encontrar saltos.
