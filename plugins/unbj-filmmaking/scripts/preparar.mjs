// Crea la carpeta de un video nuevo con la plantilla.
// Uso: node preparar.mjs "<nombre del video>" [--ejemplo campus-unbj] [--carpeta <ruta>] [--marca <id de marca guardada>]
// Con --ejemplo copia también video.json, marca.json y los assets del ejemplo.
// Si la carpeta ya existe, solo actualiza el código de la plantilla (no toca video.json, marca.json ni public/).
import fs from "node:fs";
import path from "node:path";
import { PLUGIN, PLANTILLA, MOTOR, VIDEOS, WIN, fallo, leer, run, slugDe, guardarEstado } from "./comun.mjs";
import { escribirFuentes } from "./fuentes.mjs";
import { usar as usarMarca, buscar as buscarMarca } from "./marcas.mjs";

const args = process.argv.slice(2);
const opt = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? args.splice(i, 2)[1] : undefined;
};
const soloMotor = args.includes("--solo-motor");
if (soloMotor) args.splice(args.indexOf("--solo-motor"), 1);
const pide3d = args.includes("--3d");
if (pide3d) args.splice(args.indexOf("--3d"), 1);
const ejemplo = opt("--ejemplo");
const carpeta = opt("--carpeta");
const marcaId = opt("--marca");
if (marcaId) buscarMarca(marcaId); // falla antes de crear nada si la marca no existe
const nombre = args.join(" ").trim();
if (!nombre && !carpeta && !soloMotor) fallo('Uso: node preparar.mjs "<nombre del video>" [--marca <id>] [--ejemplo campus-unbj] [--carpeta <ruta>]');
const slug = slugDe(nombre);
const dir = carpeta ? path.resolve(carpeta) : path.join(VIDEOS, slug);

// 1. motor compartido (node_modules): se instala la primera vez y se actualiza si la plantilla pide otras versiones
const deps = (f) => (fs.existsSync(f) ? JSON.stringify(JSON.parse(fs.readFileSync(f, "utf8")).dependencies ?? {}) : "");
const instalado = fs.existsSync(path.join(MOTOR, "node_modules", "remotion"));
const desfasado = instalado && deps(path.join(MOTOR, "package.json")) !== deps(path.join(PLANTILLA, "package.json"));
if (!instalado || desfasado) {
  console.log(desfasado ? "→ Actualizando el motor de video a la versión de esta skill (2–5 minutos)…" : "→ Instalando el motor de video (solo la primera vez, 2–5 minutos)…");
  fs.mkdirSync(MOTOR, { recursive: true });
  fs.copyFileSync(path.join(PLANTILLA, "package.json"), path.join(MOTOR, "package.json"));
  run(WIN ? "npm.cmd" : "npm", ["install", "--no-audit", "--no-fund", "--no-update-notifier", "--loglevel=error"], { cwd: MOTOR });
}

// 1b. módulo 3D opcional (three.js): se recuerda con una marca en el motor y se reinstala si el motor se actualiza
const MARCA_3D = path.join(MOTOR, ".modulo-3d");
if (pide3d) fs.writeFileSync(MARCA_3D, "instalado con --3d\n");
const con3d = fs.existsSync(MARCA_3D);
if (con3d && !fs.existsSync(path.join(MOTOR, "node_modules", "@remotion", "three"))) {
  console.log("→ Instalando el módulo 3D (three.js, ~35 MB, solo una vez)…");
  const rv = JSON.parse(fs.readFileSync(path.join(PLANTILLA, "package.json"), "utf8")).dependencies.remotion;
  run(WIN ? "npm.cmd" : "npm", ["install", "--no-save", "--no-audit", "--no-fund", "--no-update-notifier", "--loglevel=error", "three@0.170.0", "@react-three/fiber@8.17.10", `@remotion/three@${rv}`], { cwd: MOTOR });
}

if (soloMotor) {
  console.log("✅ Motor de video listo.");
  process.exit(0);
}

// 2. código de la plantilla
const nuevo = !fs.existsSync(dir);
fs.mkdirSync(path.join(dir, "public"), { recursive: true });
fs.rmSync(path.join(dir, "src"), { recursive: true, force: true });
fs.cpSync(path.join(PLANTILLA, "src"), path.join(dir, "src"), { recursive: true });
for (const f of ["package.json", "tsconfig.json"]) fs.copyFileSync(path.join(PLANTILLA, f), path.join(dir, f));
fs.cpSync(path.join(PLANTILLA, "public", "sfx"), path.join(dir, "public", "sfx"), { recursive: true });
// biblioteca 3D: los íconos (PNG) van siempre; los modelos solo con el módulo 3D
{
  const mo = path.join(PLUGIN, "modelos"), dst = path.join(dir, "public", "modelos");
  fs.rmSync(dst, { recursive: true, force: true });
  fs.mkdirSync(dst, { recursive: true });
  fs.cpSync(path.join(mo, "iconos"), path.join(dst, "iconos"), { recursive: true });
  fs.copyFileSync(path.join(mo, "catalogo.json"), path.join(dst, "catalogo.json"));
  if (con3d) for (const d of ["objetos", "personajes"]) fs.cpSync(path.join(mo, d), path.join(dst, d), { recursive: true });
  else fs.rmSync(path.join(dir, "src", "motor", "3d.tsx"));
  fs.writeFileSync(path.join(dir, "src", "motor", "tres.ts"), `// ARCHIVO GENERADO por scripts/preparar.mjs. No editar a mano.\nexport * from "./${con3d ? "3d" : "3d-respaldo"}";\n`);
}
// escenas propias del proyecto (escenas-propias/*.tsx) → src/escenas/propias/
{
  const ep = path.join(dir, "escenas-propias");
  const fs_ = fs.existsSync(ep) ? fs.readdirSync(ep).filter((f) => f.endsWith(".tsx")) : [];
  const dst = path.join(dir, "src", "escenas", "propias");
  for (const f of fs_) fs.copyFileSync(path.join(ep, f), path.join(dst, f));
  const id = (f) => "p_" + f.replace(/\.tsx$/, "").replace(/[^\w]/g, "_");
  fs.writeFileSync(path.join(dst, "index.ts"), `// ARCHIVO GENERADO por scripts/preparar.mjs. No editar a mano.\nimport type { DefEscena } from "../../motor/linea";\n${fs_.map((f) => `import ${id(f)} from "./${f.replace(/\.tsx$/, "")}";`).join("\n")}\nexport const PROPIAS: Record<string, DefEscena> = { ${fs_.map((f) => `"${f.replace(/\.tsx$/, "")}": ${id(f)}`).join(", ")} };\n`);
  if (fs_.length) console.log(`→ Escenas propias: ${fs_.map((f) => f.replace(/\.tsx$/, "")).join(", ")}`);
}
if (!fs.existsSync(path.join(dir, "tiempos.json"))) fs.writeFileSync(path.join(dir, "tiempos.json"), "{}\n");
if (!fs.existsSync(path.join(dir, "camara.json"))) fs.copyFileSync(path.join(PLANTILLA, "camara.json"), path.join(dir, "camara.json"));

// 3. node_modules → motor compartido
const nm = path.join(dir, "node_modules");
if (!fs.existsSync(nm)) fs.symlinkSync(path.join(MOTOR, "node_modules"), nm, WIN ? "junction" : "dir");

// 4. ejemplo (opcional)
if (ejemplo) {
  const ej = path.join(PLUGIN, "ejemplos", ejemplo);
  if (!fs.existsSync(ej)) fallo(`No existe el ejemplo "${ejemplo}"`);
  for (const f of ["video.json", "marca.json"]) fs.copyFileSync(path.join(ej, f), path.join(dir, f));
  if (fs.existsSync(path.join(ej, "assets"))) fs.cpSync(path.join(ej, "assets"), path.join(dir, "public"), { recursive: true });
}
// estado del proyecto (paso, versiones, links de las páginas): se crea una vez y no se toca al actualizar la plantilla
if (!fs.existsSync(path.join(dir, "estado.json"))) guardarEstado(dir, { paso: ejemplo ? "textos" : "entrevista" });
// 5. marca guardada (opcional): marca.json + logos desde ~/Videos UNBJ Filmmaking/_marcas/<id>/
if (marcaId) console.log(`→ Marca: ${usarMarca(marcaId, dir).nombre}`);
if (!fs.existsSync(path.join(dir, "marca.json")) || !fs.existsSync(path.join(dir, "video.json"))) {
  console.log(`\n✅ Carpeta lista: ${dir}\n   Falta escribir ${fs.existsSync(path.join(dir, "marca.json")) ? "" : "marca.json y "}video.json (y poner las imágenes en public/).`);
} else {
  escribirFuentes(dir, leer(path.join(dir, "marca.json")));
  console.log(`\n✅ ${nuevo ? "Video creado" : "Plantilla actualizada"}: ${dir}`);
}
