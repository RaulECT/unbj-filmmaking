// Ilustraciones fijas en 3D (reemplaza la receta de Pencil): portadas de cursos e imágenes sueltas con la marca.
// Uso: node ilustrar.mjs <carpeta del video> --salida portadas/curso.png [--medida 1600x1000] [--entorno escritorio]
//        [--personaje mujer-a] [--pose si] [--acabado clay] [--fondo "#F3F1EC"|transparente] [--datos '{"elementos":[…]}']
// La imagen queda en public/<salida>. Necesita el módulo 3D (bash instalar.sh --3d).
import fs from "node:fs";
import path from "node:path";
import { proyecto, npx, fallo } from "./comun.mjs";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = proyecto(args[0]);
if (!fs.existsSync(path.join(dir, "src", "motor", "3d.tsx")))
  fallo("El módulo 3D no está instalado. Instálalo con: bash instalar.sh --3d (Windows: instalar.ps1 -3D) y vuelve a preparar el video.");
const salida = opt("--salida");
if (!salida) fallo("Falta --salida (por ejemplo portadas/liderazgo.png).");
const [w, h] = String(opt("--medida", "1600x1000")).split("x").map(Number);
if (!(w > 0 && h > 0)) fallo('--medida va como ANCHOxALTO, por ejemplo "1600x1000".');
const extra = opt("--datos") ? JSON.parse(opt("--datos")) : {};
const per = opt("--personaje");
const props = {
  w, h, entorno: opt("--entorno"), acabado: opt("--acabado"), fondo: opt("--fondo"),
  personaje: per ? { personaje: per, pose: opt("--pose") } : null,
  ...extra,
};
const dst = path.join(dir, "public", salida);
fs.mkdirSync(path.dirname(dst), { recursive: true });
npx(dir, ["still", "src/index.ts", "Ilustracion", dst, `--props=${JSON.stringify(props)}`, "--gl=angle", "--log=error"]);
console.log(`✅ Ilustración lista: public/${salida} (${w}×${h})`);
