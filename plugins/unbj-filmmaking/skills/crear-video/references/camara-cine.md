# Cámara por datos: campo `toma`

Mueve el cuadro entero mientras dura una escena: fondo, mundo 3D, celular y textos. Sirve en **cualquier** escena, también en las del reel. Funciona junto con los pases (cada lado del pase conserva su propia toma). Sin `toma` el video sale igual que antes.

No es lo mismo que `camara` de las escenas editoriales e iso: esa mueve el contenido 3D por dentro de la escena. Se pueden combinar.

## Forma

```json
"toma": "acercar"
"toma": { "mov": "golpe-zoom", "en": "gratis", "mano": 0.5, "sacudidas": ["todas gratuitas"] }
```

| Campo | Qué hace |
|---|---|
| `mov` | Movimiento (tabla de abajo). Por defecto `fijo`. |
| `en` | Momento del golpe de zoom o del enfoque: segundos locales, `"40%"` o una frase de la narración. |
| `mano` | Cámara en mano, de 0 a 2 (0,4–0,8 es lo habitual). Se suma a cualquier movimiento. |
| `sacudidas` | Lista de momentos (segundos o frases) con sacudida de impacto. Máximo 2. |
| `fuerza` | Multiplica la amplitud del movimiento (0–2, por defecto 1). |
| `dir` | Para `lateral` (`izq`/`der`) y `grua` (`arriba`/`abajo`). |

## Movimientos

| `mov` | Efecto | Cuándo |
|---|---|---|
| `fijo` | Nada; sirve para sumar solo mano o sacudidas | ganchos con golpe |
| `acercar` | Dolly in lento | presentar, dar peso |
| `alejar` | Empieza cerca y se abre | cierres, revelar el conjunto |
| `lateral` | Truck de lado | listas, catálogos, recorridos |
| `grua` | Sube o baja | rutas, pasos, secuencias |
| `golpe-zoom` | Snap zoom con resorte en `en` | la palabra o cifra clave |
| `orbita` | Giro leve con perspectiva | producto, video, pantalla |
| `enfoque` | Entra desenfocada y enfoca en `en` | arranque suave tras un pase |

## Reglas

- Varía: no repitas el mismo `mov` en escenas seguidas (`validar` avisa).
- Las sacudidas son para golpes, no para todo; 0–2 por escena.
- Con persona a cámara usa solo `mano` suave.
- La toma escala el cuadro un poco (hasta ×1,16); deja los textos importantes dentro de la zona segura.
- El guion y el storyboard muestran la toma de cada escena como «cámara».
