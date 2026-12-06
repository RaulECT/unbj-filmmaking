# Estilos por paleta

El estilo sale de los colores de `marca.json`: no hay temas fijos.
- Los colores aceptan `#RRGGBB` o `hsl(h s% l%)`. HSL es más fácil de afinar: mismo tono, cambia la luz.
- **Claro u oscuro** se decide por la luminancia de `fondo` (o fuerza `"estilo": "oscuro"`). En oscuro: fondo plano con grano (sin manchas de luz), tarjetas y caras isométricas derivadas del fondo, sombras negras. En claro, todo queda como el reel original.
- **Fondos por bloque** (`video.json → fondos`): cambia el color del fondo en cada parte del video. Se interpolan en RGB (en HSL el tono pasaría por verde).
  ```json
  "fondos": [{ "desde": 0, "color": "hsl(222 32% 9%)" }, { "ancla": "y en éxodo 34", "color": "hsl(354 30% 12%)", "transicion": 2 }, { "escena": 12, "color": "hsl(32 30% 12%)" }]
  ```
- **Degradados:** solo como luz, cuando una escena declara `"luz": 0.6` (presencia, gloria, foco). Nunca de adorno.
- `validar` revisa contrastes (WCAG): texto sobre fondo ≥ 4,5:1 y acento sobre fondo ≥ 3:1, también sobre cada color de `fondos`.

## Dirección de arte (antes del storyboard completo)
1. Propón 3 paletas en `marca.json → paletas`: `[{ "nombre": "Noche del desierto + oro", "colores": { "fondo": "hsl(222 32% 9%)", "texto": "hsl(36 38% 88%)", "acento": "hsl(40 70% 58%)", "secundario": "hsl(354 48% 44%)" } }, …]`. Que sean distintas de verdad (una clara, una oscura, una de color).
2. `$N "$R/scripts/storyboard.mjs" "<carpeta>" --paletas [--escenas 2,7,15]` → `storyboard/paletas/`. Muéstralas en una hoja y pide elegir.
3. Copia la elegida a `colores`. Si dice «sí, pero sin tanto X», ajusta en HSL y repite.
