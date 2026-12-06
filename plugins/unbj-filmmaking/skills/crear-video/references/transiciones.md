# Pases entre escenas (transiciones)

Un **pase** es cómo una escena se convierte en la siguiente. Se declara en la escena que **sale**, con el campo `pase`:

```json
{ "tipo": "plataforma", "pase": "barrido" }
{ "tipo": "avance", "pase": { "tipo": "iris", "dur": 0.6, "desde": [0.86, 0.85], "hacia": [0.5, 0.36] } }
```

No lo confundas con `transicion`, que es la entrada y salida de una escena editorial dentro de su propio tiempo (`desenfoque`, `barrido`, `papel`…). Las dos cosas pueden convivir.

## Catálogo

La fuente es `plantilla/src/motor/pases.json`.

| Pase | Dura | Qué se ve | Cuándo usarlo |
|---|---|---|---|
| `zoom-atraves` | 0,5 s | La cámara atraviesa la escena, con una fuga de luz, y aterriza en la siguiente | Al salir de un gancho tipográfico |
| `barrido` | 0,5 s | Paneo rápido con desenfoque según la velocidad (`"dir": "der"` lo invierte) | Entre dos escenas de producto con mucha energía |
| `tinta` | 0,45 s | Un borde irregular en diagonal, precedido por una franja de color (`"color"`) | Antes de un golpe a sangre |
| `glitch` | 0,35 s | Franjas que saltan con separación de color | Interrupciones («¿lo dejaste a medias?») |
| `iris` | 0,6 s | Se cierra en `desde` y se abre desde `hacia`; los puntos son `[x, y]` en fracción del cuadro, de 0 a 1 | Después de un toque, para abrir desde el botón tocado |
| `empuje` | 0,5 s | La siguiente escena sube con resorte y desenfoque vertical | Avanzar dentro de un mismo tema |
| `apagado` | 0,6 s | Apagado de tele: la imagen se aplasta en una línea de luz | Antes de algo que «se corta» («¿sin internet?») |
| `tramado` | 0,5 s | La siguiente escena aparece por puntos de semitono | Salir de un golpe oscuro hacia papel |
| `cubo` | 0,6 s | Las dos escenas giran como caras de un cubo 3D | Cambiar de sección |
| `destello` | 0,5 s | Destello cálido, con fuga de luz | Hacia el cierre o un logro (diploma) |
| `fundido` | 0,4 s | Fundido cruzado simple | Videos narrados tranquilos |

## Reglas

- **Variedad.** No repitas el mismo pase en dos escenas seguidas, salvo que sea intencional. `validar.mjs` avisa si pasa.
- **Pocos pases.** Úsalos en los cortes importantes, no en todos. Un reel de 30 s lleva 3–6; en un video narrado, solo entre bloques.
- **Persona a cámara.** No hay pase junto a una escena con persona a cámara, porque su video lleva el audio. El motor lo omite y `validar.mjs` avisa.
- **Duración.** Lo recomendable es de 0,2 a 1,2 s. El motor recorta el pase para que quepa en las dos escenas.
- **Se muestra para aprobar.** El guion (columna «Transición» → **pase →**) y el storyboard muestran cada pase.

## Cómo funciona

El video se arma por capas con tiempo global. Durante la ventana del pase, [corte − d/2, corte + d/2], las capas visuales se dibujan dos veces:

- **A:** con el reloj de justo antes del corte.
- **B:** con el reloj de justo después.
- Las dos copias van a media velocidad. No hay saltos y ninguna cruza el corte.

El audio y los subtítulos se dibujan una sola vez. Los tiempos de la narración no cambian.
