# Revisión y rondas de cambios (todos los videos)

Lleva `revision.md` en la carpeta del video desde el primer comentario:

```markdown
| # | Escena | Comentario (sus palabras) | Solución | Estado |
| --- | --- | --- | --- | --- |
| 1 | 3 | «la música se siente disociada» | Música solo en B1–B4 y B5–B7, ducking con la voz | Hecho (borrador 3) |
```

## De dónde llegan los cambios
- **Chat por número:** «en la 3 cambia el título». El número está en el storyboard y en la esquina de la vista previa.
- **Comentarios en la página del storyboard:** antes de cada ronda, `read_comments` del artifact (`estado.json → artifacts.storyboard`). Asigna cada comentario a la escena donde está (o por lo que dice), anótalo y, al aplicarlo, responde o resuélvelo en la página con una frase de lo que hiciste.
- **Menú de cambios:** Aprobar · Textos · Estilo o marca · Música · Formatos · Duración o ritmo.

## Por ronda
- Copia sus palabras tal cual; no resumas el comentario de forma que cambie lo que pidió.
- Aplica, vuelve a correr `storyboard.mjs` (con `--desde/--hasta` para las escenas tocadas: la hoja y la página siguen completas), revisa tú las hojas y anota en `video.json → cambios`.
- **Revisa antes de mostrar:** subtítulos que chocan con el texto de la escena, texto fuera de la zona segura, contraste, dos escenas seguidas del mismo tipo, demasiadas tarjetas.
- Si rechaza un estilo («se ve hecho con IA», «parece presentación»), pregunta qué le gusta de lo que ya vio (fotogramas concretos) y construye desde ahí; ofrece `--cambiar-look` si el problema es el estilo entero.
