# Primera vez

Se nota porque no existe `~/.unbj-filmmaking/node` o `~/.unbj-filmmaking/estado.json` no tiene `"bienvenida": true`.

## 1. Bienvenida (tres líneas, no más)
> Con esto haces videos para redes sin saber editar: me cuentas qué quieres anunciar, eliges un estilo y yo hago el resto. Antes de entregarte nada te muestro los textos y una vista previa para que pidas cambios. Mientras platicamos, preparo los programas que se necesitan (unos 350 MB, solo esta vez).

**Obligatoria y visible:** escribe este texto en el chat como tu primer mensaje, antes de cualquier pregunta u opción. No basta con marcar `bienvenida` en el estado: si la persona no la leyó, no se dio. Si ya pidió un video concreto, no la detengas: da la bienvenida y sigue con su pedido en el mismo mensaje.

**Permisos, en una línea más:** «La app te va a pedir permiso para correr mis programas; elige **Always allow** para que no te pregunte en cada paso.» Para reducir avisos, junta los comandos de un paso en una sola llamada, corta, con una descripción en español sencillo (ej. «Preparar la carpeta del video»), nunca rutas largas ni varios `&&` encadenados que la persona no entienda. Guarda los videos en `~/Videos UNBJ Filmmaking/` y no le pidas permisos de escritura en otras carpetas.

## 2. Instalación en segundo plano
Corre el instalador **en segundo plano** (Bash con `run_in_background`) y sigue con la entrevista sin esperar:
- Mac: `bash "$R/scripts/instalar.sh"`
- Windows: `powershell -ExecutionPolicy Bypass -File "$R\scripts\instalar.ps1"`

Instala solo lo básico. Los módulos extra se agregan **cuando hagan falta** y con permiso, porque el instalador se puede volver a correr:
- `--camara` (`-Camara`), unos 300 MB más, si llega una grabación de persona a cámara o un audio de narración;
- `--3d` (`-3D`), unos 40 MB más, si el estilo elegido es Ilustrado o el video lleva ilustraciones.

Mientras se instala sí puedes hacer la entrevista, publicar la galería y **redactar la tabla de textos**: la estructura se lee directo de `$R/estructuras/<id>.json`. Lo que no puedes correr antes de que termine el instalador es `preparar`, `armar`, `validar`, `storyboard` ni `render`. Si la persona ya confirmó los textos y el instalador sigue corriendo, dile en una frase que falta poco y espera su aviso de fin, sin hacerle más preguntas. Si termina con error, sigue `solucion-problemas.md` y avísale en una frase.

## 3. Galería (no espera al instalador)
La página ya viene armada en el plugin (`$R/looks/galeria.html` y los videos en `$R/looks/demos/`). Solo se copia y se publica:
1. Copia los archivos a la **carpeta de trabajo de la sesión**, porque solo se publican archivos que la sesión puede leer:
   - `<trabajo>/paginas-unbj/galeria/index.html` ← `$R/looks/galeria.html`;
   - `<trabajo>/paginas-unbj/galeria/demos/` ← `$R/looks/demos/*.mp4`.

   Usa `mkdir -p` y `cp` en Mac, o `mkdir` y `copy` en Windows.
2. Publícala con `publish_files` (`index.html` y `demos/<look>.mp4`; título «Estilos para tus videos», ícono `film`). Si `~/.unbj-filmmaking/estado.json → galeria` ya tiene un slug, republica en ese mismo.
3. Cuando Node esté instalado, guarda el link con `$N "$R/scripts/galeria.mjs" --slug <slug>`.
4. Si no se pueden publicar artifacts, abre `$R/looks/galeria.html` en el navegador.

Da el link en una línea: «Aquí puedes ver los 9 estilos con el mismo mensaje; dime cuál te gusta o «elige tú».»

## 4. Marcas
`$N "$R/scripts/marcas.mjs" listar` deja lista Campus UNBJ. Si la persona es de UNBJ, pregunta solo «¿con la marca de Campus UNBJ?». Si dijo que es de otra organización, ve directo a «marca nueva» (`flujo-rapido.md`, paso 2). Su marca se pide una vez y se guarda.

## 5. Marcar la bienvenida
Solo **después** de haber escrito la bienvenida en el chat, escribe `"bienvenida": true` en `~/.unbj-filmmaking/estado.json`: lee el archivo, conserva lo demás y crea la carpeta si no existe. Así no se repite aunque la persona deje el video a medias.
