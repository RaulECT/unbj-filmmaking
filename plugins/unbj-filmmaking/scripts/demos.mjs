// Regenera los videos demo de los looks (looks/demos/<look>.mp4) y la hoja con un cuadro de cada uno (looks/demos/hoja.jpg).
// Uso: node demos.mjs [--tmp <carpeta de trabajo>] [--solo tecno,cine]
// Todos cuentan el mismo mensaje de Campus UNBJ con la estructura "lanzamiento", en vertical, comprimidos a 720 px.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { ffmpeg, duracion, hay } from "./comun.mjs";
import { LOOKS } from "../plantilla/src/motor/look.mjs";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SALIDA = path.join(AQUI, "..", "looks", "demos");
const a = process.argv.slice(2);
const opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
const tmp = path.resolve(opt("--tmp") ?? path.join(os.tmpdir(), "unbj-demos"));
const lista = opt("--solo") ? opt("--solo").split(",") : Object.keys(LOOKS);
fs.mkdirSync(SALIDA, { recursive: true });
const nodo = (script, args) => {
  const r = spawnSync(process.execPath, [path.join(AQUI, script), ...args], { stdio: "inherit" });
  if (r.status !== 0) { console.error(`❌ falló ${script} ${args.join(" ")}`); process.exit(1); }
};

for (const id of lista) {
  if (!LOOKS[id]) { console.error(`❌ look «${id}» no existe`); process.exit(1); }
  const dir = path.join(tmp, id);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`\n→ ${LOOKS[id].nombre}`);
  nodo("preparar.mjs", ["--ejemplo", "campus-unbj", "--carpeta", dir]);
  nodo("armar.mjs", [dir, "--look", id, "--estructura", "lanzamiento", "--ejemplo", "--forzar"]);
  nodo("render.mjs", [dir]);
  const final = fs.readdirSync(path.join(dir, "final")).find((f) => f.endsWith(".mp4"));
  const dest = path.join(SALIDA, `${id}.mp4`);
  ffmpeg(["-y", "-i", path.join(dir, "final", final), "-vf", "scale=720:-2", "-c:v", "libx264", "-crf", "26", "-preset", "slow", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", dest]);
  // cuadro para la hoja: a un tercio del video (pasado el gancho)
  ffmpeg(["-y", "-ss", String(duracion(dest) * 0.12), "-i", dest, "-frames:v", "1", "-vf", "scale=360:-2", path.join(tmp, `${id}.png`)]);
  console.log(`✅ ${dest} (${(fs.statSync(dest).size / 1e6).toFixed(1)} MB)`);
}
// hoja: todos los looks en una fila (o los que haya)
const ids = Object.keys(LOOKS).filter((id) => fs.existsSync(path.join(tmp, `${id}.png`)));
// el ffmpeg reducido de Remotion no trae hstack: la hoja usa el ffmpeg del sistema si lo hay
if (!hay("ffmpeg")) { console.log("⚠️  Sin ffmpeg en el sistema: no se regeneró hoja.jpg (los demos sí)."); process.exit(0); }
spawnSync("ffmpeg", ["-hide_banner", "-v", "error", "-y", ...ids.flatMap((id) => ["-i", path.join(tmp, `${id}.png`)]), "-filter_complex", `hstack=${ids.length}`, "-q:v", "4", path.join(SALIDA, "hoja.jpg")], { stdio: "inherit" });
console.log(`✅ ${path.join(SALIDA, "hoja.jpg")} (${ids.join(", ")})`);
