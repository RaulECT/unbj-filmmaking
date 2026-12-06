# Ilustración isométrica (escena `iso`)

Volúmenes de caras planas en tres tonos, sin contornos ni degradados, que se arman con la voz. Es la alternativa a «dibujos» o imágenes de IA que se ven baratas.

| preset | Qué se ve | Campos |
| --- | --- | --- |
| `pila` | Láminas por grupos (libro, capítulos, capas) | `grupos: [{ n, color?, etiqueta?, en? }]`, `elevar` / `apagar` / `grieta: { grupo, en? }` |
| `multitud` | Personas en anillo alrededor de un objeto | `personas` (28), `centro: "caja" \| "cilindro"`, `etiqueta`, `en` |
| `caja-cotas` | Caja que se extruye con medidas | `ancho`, `fondo`, `alto`, `cotas: ["2,5 codos", …]`, `en: [ancla por cota]` |
| `balanza` | Balanza inclinada que se nivela | `izquierda`, `derecha`, `nivelar` (ancla), `inclinacion` |
| `losas` | Losas en fila; algunas se apagan | `etiquetas`, `apagar: [n]`, `enApagar` |
| `recinto` | Patio con muros que se levantan y piezas | `ancho`, `fondo`, `etiqueta`, `en` |

Comunes: `titulo` (con `*cursiva*`), `texto`, `color` (pieza principal; por defecto el acento), `escala` (70), `camara` (`orbita` por defecto), `luz`, `imagen: { archivo, x, y, ancho, en }` para colocar arte propio (PNG/SVG sin fondo, p. ej. una figura *low poly*).

Los colores salen de la marca con `mat(color)` (arriba más claro, lados más oscuros). Si ningún preset sirve, propón una escena propia (ver `kit.md`): el kit trae `box`, `boxR` (girada), `cyl`, `cylY`, `person`, `extrude`, `line` (trazo que se dibuja), `anillo` y `pila`.

**Kit vector mejorado (v5):** el kit respeta el `acabado` de la marca (`clay` y `low-poly` con sombras de contacto; `low-poly` además con contorno) y trae piezas de mobiliario (`escritorio`, `silla`, `laptop`, `monitor`, `libros`, `taza`, `lampara`, `planta`, `librero`, `sofa`, `mesa`, `tapete`, `microfono`, `puerta`), personas con volumen y poses (`persona`: parado, saluda, sentado, celebra) y entornos completos (`entornoVector`). Es lo que dibuja la escena `ilustracion` cuando no está el módulo 3D (`ilustracion-3d.md`).

**Portadas e imágenes fijas:** ya no se hacen en Pencil; usa `ilustrar.mjs` (`ilustracion-3d.md`).

**Cuidado:** en isométrico la «horizontal» engaña: una balanza a lo largo del eje x se ve inclinada. Por eso el brazo va sobre la diagonal de pantalla.
