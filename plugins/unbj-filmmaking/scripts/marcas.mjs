// Marcas guardadas: se dan una vez y se reusan en cada video.
// Viven en ~/Videos UNBJ Filmmaking/_marcas/<id>/ (marca.json + logos). Campus UNBJ viene precargada.
// Uso:
//   node marcas.mjs listar [--json]
//   node marcas.mjs ver <id>
//   node marcas.mjs guardar <video> [<id>]      guarda (o actualiza) la marca de un video
//   node marcas.mjs usar <id> <video>           copia la marca y sus logos al video y recarga las fuentes
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { VIDEOS, PLUGIN, fallo, leer, escribir, proyecto, slugDe, parecido, guardarEstado, guardarGlobal } from "./comun.mjs";
import { escribirFuentes } from "./fuentes.mjs";

export const MARCAS = path.join(VIDEOS, "_marcas");
const LOGOS = ["logo", "logoBlanco"];

/** copia la marca de Campus UNBJ la primera vez (no la pisa si la persona la cambió) */
export function precargar() {
  const d = path.join(MARCAS, "campus-unbj");
  if (fs.existsSync(path.join(d, "marca.json"))) return;
  const ej = path.join(PLUGIN, "ejemplos", "campus-unbj");
  fs.mkdirSync(d, { recursive: true });
  const m = leer(path.join(ej, "marca.json"));
  for (const k of LOGOS) if (m[k]) fs.copyFileSync(path.join(ej, "assets", m[k]), path.join(d, m[k]));
  escribir(path.join(d, "marca.json"), m);
}

export function listar() {
  precargar();
  return fs.readdirSync(MARCAS).filter((x) => fs.existsSync(path.join(MARCAS, x, "marca.json"))).map((id) => {
    const m = leer(path.join(MARCAS, id, "marca.json"));
    return { id, nombre: m.nombre ?? id, sitio: m.sitio ?? "", colores: m.colores ?? {}, fuentes: m.fuentes ?? {}, acabado: m.acabado ?? "clay", carpeta: path.join(MARCAS, id) };
  });
}
export function buscar(id) {
  const l = listar();
  const x = l.find((m) => m.id === slugDe(id) || slugDe(m.nombre) === slugDe(id));
  if (!x) fallo(`No hay una marca guardada «${id}». ¿Quisiste decir «${parecido(slugDe(id), l.map((m) => m.id))}»? Marcas: ${l.map((m) => m.id).join(", ")}`);
  return x;
}
const linea = (m) => `· ${m.nombre} (${m.id}) · ${m.sitio || "sin sitio"} · fondo ${m.colores.fondo ?? "—"}, acento ${m.colores.acento ?? "—"}, secundario ${m.colores.secundario ?? "—"} · ${m.fuentes.titulos ?? "—"} + ${m.fuentes.texto ?? "—"} · ilustraciones ${m.acabado}`;

/** copia la marca guardada (marca.json + logos a public/) al video */
export function usar(id, dir) {
  const m0 = buscar(id);
  const m = leer(path.join(m0.carpeta, "marca.json"));
  fs.mkdirSync(path.join(dir, "public"), { recursive: true });
  for (const k of LOGOS) if (m[k] && fs.existsSync(path.join(m0.carpeta, m[k]))) fs.copyFileSync(path.join(m0.carpeta, m[k]), path.join(dir, "public", m[k]));
  escribir(path.join(dir, "marca.json"), m);
  if (fs.existsSync(path.join(dir, "video.json"))) escribirFuentes(dir, m, leer(path.join(dir, "video.json")));
  guardarEstado(dir, { marca: m0.id });
  guardarGlobal({ ultimaMarca: m0.id });
  return m0;
}

function guardar(dir, id) {
  const mf = path.join(dir, "marca.json");
  if (!fs.existsSync(mf)) fallo("El video todavía no tiene marca.json.");
  const m = leer(mf);
  const clave = slugDe(id ?? m.nombre ?? "marca");
  const d = path.join(MARCAS, clave);
  fs.mkdirSync(d, { recursive: true });
  for (const k of LOGOS) {
    if (!m[k]) continue;
    const src = path.join(dir, "public", m[k]);
    if (!fs.existsSync(src)) fallo(`No encuentro el logo ${m[k]} en public/.`);
    fs.copyFileSync(src, path.join(d, path.basename(m[k])));
    m[k] = path.basename(m[k]);
  }
  delete m.paletas; // las paletas de prueba son del video, no de la marca
  escribir(path.join(d, "marca.json"), m);
  guardarEstado(dir, { marca: clave });
  guardarGlobal({ ultimaMarca: clave });
  return clave;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, ...a] = process.argv.slice(2);
  if (cmd === "listar") {
    const l = listar();
    if (a.includes("--json")) console.log(JSON.stringify(l, null, 2));
    else console.log(`${l.length} marca(s) guardada(s):\n${l.map(linea).join("\n")}`);
  } else if (cmd === "ver") {
    const m = buscar(a[0] ?? fallo("Falta el nombre de la marca."));
    console.log(linea(m) + `\n  Carpeta: ${m.carpeta}`);
  } else if (cmd === "guardar") {
    const clave = guardar(proyecto(a[0]), a[1]);
    console.log(`✅ Marca guardada como «${clave}» en ${path.join(MARCAS, clave)}. En el próximo video basta con elegirla.`);
  } else if (cmd === "usar") {
    const m = usar(a[0] ?? fallo("Falta la marca."), proyecto(a[1]));
    console.log(`✅ ${m.nombre} aplicada al video (marca.json, logos y fuentes).`);
  } else fallo("Uso: node marcas.mjs listar | ver <id> | guardar <video> [<id>] | usar <id> <video>");
}
