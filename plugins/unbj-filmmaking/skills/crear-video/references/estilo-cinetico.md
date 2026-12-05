# Estilo cinético y escenas cinéticas

## `"estilo": "cinetico"` (opcional, en `video.json`)

Sin `estilo`, el video usa el estilo del reel original. Con `"estilo": "cinetico"`, el motor rellena lo que cada escena no declare:

- `pase` en una de cada dos escenas, rotando el catálogo;
- `toma` con movimiento y algo de mano (los golpes y titulares solo llevan mano);
- `fx`: `grano` en todas y `grano` + `vineta` + `particulas` en la última.

Lo que declares en una escena siempre manda. El guion y el storyboard muestran lo que se aplicó. Las escenas con persona a cámara no se tocan.

## Escenas nuevas (elásticas; `en` ancla a la narración)

| Tipo | Qué muestra | Campos |
|---|---|---|
| `collage` | 2–6 imágenes en profundidad; la cámara avanza, el foco pasa del fondo al frente y cae un sello | `titulo`, `etiqueta?`, `imagenes: [{ archivo, texto? }]`, `sello?`, `enSello?` |
| `cifras` | 1–3 cifras que ruedan como odómetro y un anillo de progreso | `titulo`, `cifras: [{ valor: "13" \| "3h19", texto?, en? }]`, `anillo?: { valor: 38, texto?, en? }` |
| `camino` | Ruta que se dibuja; un avatar la recorre hasta el paso actual y la cámara baja con él | `titulo`, `pasos: [{ texto, estado?: "hecho" \| "actual" \| "siguiente" }]` (2–4), `avatar?`, `aqui?` |
| `orbita` | Cierre oscuro: anillo de imágenes en órbita 3D, URL que se escribe, logo y firma de la marca | `titulo`, `imagenes: ["archivo", …]` (3–8), `url?`, `enUrl?` |

Los títulos usan la tipografía cinética (`anim`, por defecto `letras`).

## Catálogo visual

`node scripts/storyboard.mjs <carpeta> --catalogo` arma `storyboard/catalogo/catalogo.jpg` con la marca del proyecto. Muestra cada texto cinético con una toma y un efecto, y cada pase a mitad del corte. Úsalo para proponer recursos y que la persona elija. `video.json` queda intacto.

## Formatos

Las escenas cinéticas están diseñadas en vertical (9:16). En 16:9 se dibujan dentro del escenario centrado: `orbita` y `cifras` se ven bien, pero `collage` recorta la parte de abajo (el sello queda fuera). Para videos horizontales prefiere `titular`, `pase`, `toma` y `fx`, que funcionan en todos los formatos.
