# Primera vez

Se nota porque no existe `~/.unbj-filmmaking/node` o `~/.unbj-filmmaking/estado.json` no tiene `"bienvenida": true`.

## 1. Bienvenida (tres líneas, no más)
> Con esto haces videos para redes sin saber editar: me cuentas qué quieres anunciar, eliges un estilo y yo hago el resto. Antes de entregarte nada te muestro los textos y una vista previa para que pidas cambios. Mientras platicamos, preparo los programas que se necesitan (unos 350 MB, solo esta vez).

Si la persona ya pidió un video concreto, no la detengas: da la bienvenida y sigue con su pedido en el mismo mensaje.

## 2. Instalación en segundo plano
Corre el instalador **en segundo plano** (Bash con `run_in_background`) y sigue con la entrevista sin esperar:
- Mac: `bash "$R/scripts/instalar.sh"`
- Windows: `powershell -ExecutionPolicy Bypass -File "$R\scripts\instalar.ps1"`

Instala solo lo básico. Los módulos extra se agregan **cuando hagan falta** y con permiso, porque el instalador se puede volver a correr:
- `--camara` (`-Camara`), unos 300 MB más, si llega una grabación de persona a cámara o un audio de narración;
- `--3d` (`-3D`), unos 40 MB más, si el estilo elegido es Ilustrado o el video lleva ilustraciones.

No corras `preparar`, `storyboard` ni `render` hasta que el instalador termine; si termina con error, sigue `solucion-problemas.md` y avísale en una frase.

## 3. Galería
Arma y publica la galería para que la persona vea los estilos mientras se instala:
1. `$N "$R/scripts/galeria.mjs"`. Imprime los archivos y su ruta en la página. Si Node todavía no está instalado, espera a que termine el instalador.
2. Publícala como artifact con `publish_files` (`index.html` y `demos/*.mp4`; título «Estilos para tus videos», ícono `film`). Si `estado.json → galeria` ya tiene un slug, republica en ese mismo.
3. Guarda el link: `$N "$R/scripts/galeria.mjs" --slug <slug>`.
4. Si no se pueden publicar artifacts: `$N "$R/scripts/galeria.mjs" --abrir`.

Da el link en una línea: «Aquí puedes ver los 9 estilos con el mismo mensaje; dime cuál te gusta o «elige tú».»

## 4. Marcas
`$N "$R/scripts/marcas.mjs" listar` deja lista Campus UNBJ. Si la persona es de UNBJ, pregunta solo «¿con la marca de Campus UNBJ?». Si no, su marca se pide una vez y se guarda (`references/marca.md`).

## 5. Marcar la bienvenida
Al terminar el primer video, o antes si la persona lo deja, escribe `"bienvenida": true` en `~/.unbj-filmmaking/estado.json` (lee el archivo y conserva lo demás).
