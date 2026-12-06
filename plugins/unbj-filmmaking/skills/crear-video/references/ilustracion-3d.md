# Ilustración 3D (escena `ilustracion` y `ilustrar.mjs`)

Escenas e imágenes con modelos 3D libres (CC0) recoloreados con la marca: objetos, entornos, personas estilizadas con poses y íconos 3D. Reemplaza a las imágenes genéricas y a la receta de portadas en Pencil.

## Módulo opcional
Pesa ~40 MB más (three.js y los modelos). Se instala una vez:
- Mac: `bash "$R/scripts/instalar.sh" --3d`
- Windows: `powershell -ExecutionPolicy Bypass -File "$R\scripts\instalar.ps1" -3D`

Luego vuelve a correr `preparar.mjs` en el video. **Sin el módulo** la escena se dibuja en vector (kit isométrico mejorado): mismo entorno, persona y los íconos, sin modelos 3D; `validar` lo avisa. El render 3D es más lento (≈ 6 s de render por segundo de video).

## Acabado (en `marca.json → "acabado"`)
`clay` (por defecto: suave, mate, con sombra de contacto), `flat` (plano, sin sombras) o `low-poly` (caras facetadas). Aplica a 3D, al vector y a los íconos para que todo combine. Una escena puede forzarlo con `acabado`.

## Escena `ilustracion`
| Campo | Qué hace |
| --- | --- |
| `entorno` | `escritorio`, `sala`, `aula`, `biblioteca`, `podcast`, `plataforma` (conjunto ya armado) |
| `personaje` + `pose` | Una persona y su pose: `quieto`, `respira`, `camina`, `corre`, `salta`, `sentado`, `agacha`, `recoge`, `si`, `no`, `sostiene`, `saluda` |
| `elementos` | Extras (x/z en metros desde el centro, `giro` en grados, `sobre` = objeto en el que se apoya, `color`): `[{ "objeto": "planta", "x": 0.7, "z": -0.4, "giro": 30, "escala": 1, "sobre": "escritorio" }, { "personaje": "hombre-b", "pose": "si" }]` |
| `iconos` | Hasta 3 íconos 3D que flotan detrás y a los lados, con sombra en la plataforma |
| `iconoVariante` / `iconoColor` | `clay` \| `color`; `marca` (teñidos con la paleta, por defecto) \| `original` |
| `camara` | `orbita` (por defecto), `fija`, `acercar` |
| `composicion` | `arriba`, `abajo`, `gigante` (dónde va el título) |
| `fondo` | igual que en `dispositivo` |
| `etiqueta`, `titulo` | con `*cursiva*` |

```json
{ "tipo": "ilustracion", "etiqueta": "En casa", "titulo": "Estudia a *tu* ritmo", "entorno": "sala",
  "personaje": "mujer-c", "pose": "sentado", "iconos": ["bulb", "notebook"] }
```

## Catálogo (`modelos/catalogo.json`)
- **objetos** (52): `escritorio`, `escritorio-esquina`, `silla`, `silla-oficina`, `silla-cojin`, `silla-moderna`, `silla-redonda`, `mesa`, `mesa-redonda`, `mesa-centro`, `mesa-centro-vidrio`, `mesa-lateral`, `banca`, `banca-cojin`, `sofa`, `sofa-largo`, `sillon`, `sofa-diseno`, `librero`, `librero-cerrado`, `librero-ancho`, `libros`, `laptop`, `monitor`, `teclado`, `raton`, `television`, `bocina`, `bocina-chica`, `radio`, `lampara-pie`, `lampara-mesa`, `lampara-redonda`, `planta`, `planta-chica-1`, `planta-chica-2`, `planta-chica-3`, `tapete-redondo`, `tapete`, `tapete-suave`, `tapete-cuadrado`, `caja`, `caja-abierta`, `perchero`, `cafetera`, `bote-basura`, `cojin`, `oso`, `puerta`, `pared`, `ventana`, `piso`
- **personajes** (14): `mujer-a`, `mujer-b`, `mujer-c`, `mujer-d`, `mujer-e`, `mujer-f`, `hombre-a`, `hombre-b`, `hombre-c`, `hombre-d`, `hombre-e`, `hombre-f`, `hombre-g`, `trabajador`
- **iconos** (45): `bookmark`, `boy`, `bulb`, `calender`, `chart`, `chat-bubble`, `chat-text`, `clock`, `computer`, `cup`, `file-text`, `flag`, `folder`, `gift`, `girl`, `headphone`, `heart`, `key`, `location`, `lock`, `mail`, `map-pin`, `medal`, `megaphone`, `mic`, `mobile`, `money-bag`, `music`, `notebook`, `notify-heart`, `pencil`, `picture`, `play`, `puzzle`, `rocket`, `setting`, `sheild`, `star`, `target`, `thumb-up`, `tick`, `trophy`, `video-camera`, `wallet`, `zoom`

Personas: siempre estilizadas; elige variedad (no todas iguales) y que representen al público.

## Imágenes fijas: `ilustrar.mjs`
Portadas de cursos, imágenes para `plataforma`, `collage`, `orbita` o la UI:
```
$N "$R/scripts/ilustrar.mjs" "<carpeta>" --salida portadas/liderazgo.png --medida 1600x1000 --entorno aula --personaje hombre-a --pose saluda
```
Opciones: `--acabado`, `--fondo "#F3F1EC"|transparente`, `--datos '{"elementos":[…],"iconos":[…]}'`. Queda en `public/<salida>`. Muestra la imagen a la persona antes de usarla en el video.

## Licencias
Todo CC0 (Kenney, Quaternius, 3dicons); detalle en `modelos/LICENCIAS.md`. No hace falta crédito.
