# Looks (v6)

Un **look** es el estilo completo del video: paleta, fuentes, fondo, cómo se destaca la palabra clave, pases, cámara, efectos, sonido, escenas de firma y cierre. Se elige con una línea en `video.json`:

```json
{ "look": "cine", "escenas": [ … ] }
```

Sin `look`, el video sale con el clásico (`editorial-iso`), idéntico a la v5. Todo lo que declares en una escena (`pase`, `toma`, `fx`, `anim`, `variante`…) manda sobre el look.

## Cómo elegir con la persona
Ábrele los demos (`$R/looks/demos/<look>.mp4`, todos con el mismo mensaje) o la hoja `$R/looks/demos/hoja.jpg`, y pregúntale cuál se parece más a lo que quiere. Luego pregunta si usa **los colores y fuentes del look** o **los de su marca**.

## Catálogo

### Familia Campus UNBJ (usan los colores y fuentes de la marca)
| id | Nombre | Se ve | Firma | Cierre | Cuándo |
| --- | --- | --- | --- | --- | --- |
| `editorial-iso` | Clásico | Papel claro, serif con palabra en cursiva de color, cámara isométrica, celular con pantallas reales | escenas del reel original | `navegador` | Por defecto; promos institucionales |
| `unbj-cinetico` | Cinético | La misma identidad con pases, cámara en mano y letras que se cortan | `collage`, `cifras`, `camino`, `orbita` | `editorial` | Lanzamientos con energía |
| `unbj-noche` | Noche | Versión oscura derivada de la marca, grano, viñeta y foco de luz | — | `marca` | Eventos nocturnos, reflexiones |
| `unbj-bloques` | Bloques de color | Titulares sobre color a sangre, franjas partidas, póster | — | `editorial` | Redes, anuncios cortos |
| `unbj-ilustrado` | Ilustrado clay | Entornos 3D con personas e íconos, dispositivos sobre escritorios | `ilustracion` | `navegador` | Cursos, historias de usuarios (necesita `--3d`) |

### Otros looks (paleta y fuentes propias)
| id | Nombre | Se ve | Palabra clave | Firma | Cierre | Música sugerida |
| --- | --- | --- | --- | --- | --- | --- |
| `tecno` | Oscuro tecnológico | Negro azulado, rejilla en perspectiva, neón cian y violeta, Space Grotesk + JetBrains Mono | brillo de neón | `terminal`, `holograma` | `consola` | silent_descent, discover |
| `minimal` | Editorial minimalista | Página de revista: blanco roto, tinta negra, un rojo, Archivo Black en mayúsculas, cortes secos | subrayado rojo | `portada`, `indice` | `revista` | discover, vastness |
| `jugueton` | Juguetón / colorido | Fondo que cambia de color por escena, manchas que se deforman, Fredoka, rebotes | sticker | `stickers`, `tarjetas` | `fiesta` | discover |
| `cine` | Cinematográfico | Barras de cine, negro cálido con haz de luz y polvo dorado, Cormorant Garamond, fundidos lentos y grano | cursiva dorada | `capitulo`, `plano` | `cine` | vastness, silent_descent |

Las escenas de firma funcionan en cualquier look, pero están diseñadas para el suyo.

## Escenas de firma

| Escena | Campos | Duración |
| --- | --- | --- |
| `terminal` | `lineas` (los que empiezan con `$` se escriben; el resto es salida), `titulo`, `etiqueta`? | según líneas + 1,9 s |
| `holograma` | `pantalla`, `titulo`, `etiqueta`?, `chips`? (≤ 3), `scroll`? | 3,4 s + 0,45 s por chip |
| `portada` | `titulo`, `texto`?, `numero`?, `pantalla`?, `pie`?, `etiqueta`? | 3,2 s |
| `indice` | `titulo`, `items` (≤ 6 textos) | según items |
| `stickers` | `titulo`, `iconos`? (≤ 4, de `modelos/catalogo.json`) | 3 s |
| `tarjetas` | `titulo`, `items` [{ `icono`, `texto` }] (2 a 4) | según items |
| `capitulo` | `titulo` con la frase en `*cursiva*`, `capitulo`? («Capítulo I» por defecto) | 3,4 s |
| `plano` | `pantalla`, `titulo`, `etiqueta`?, `scroll`? | 3,6 s |

Cierres: `"variante"` en la escena `cierre` (`navegador`, `maqueta`, `editorial`, `marca`, `consola`, `revista`, `fiesta`, `cine`). Cada look trae la suya por defecto.

## Marca sobre el look
En los «otros looks» la paleta y las fuentes son del look. Para imponer las de la marca, en `marca.json`:

```json
"usarMarca": { "colores": true, "fuentes": true }
```

Cualquiera de las dos por separado. `validar` revisa el contraste de la mezcla; si avisa, propón usar solo las fuentes.

## Música
Cada look sugiere pistas de `audio/catalogo.json` (Mixkit). Se descargan por proyecto **solo con permiso** (`references/audio.md`).
