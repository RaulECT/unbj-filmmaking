// Videos de la persona: listar, ver uno, duplicarlo («otro como este») y volver a una versión entregada.
// Uso:
//   node proyectos.mjs listar [--json]
//   node proyectos.mjs ver <carpeta o nombre>
//   node proyectos.mjs duplicar <carpeta o nombre> "<nombre del video nuevo>"
//   node proyectos.mjs volver <carpeta o nombre> <versión>
//   node proyectos.mjs pagina [--salida <carpeta>] [--slug <slug>] [--abrir]   página «mis videos» con miniaturas (para publicar como artifact)
// Los videos viven en ~/Videos UNBJ Filmmaking/<nombre>/ (las carpetas que empiezan con _ o . no son videos).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { VIDEOS, PLUGIN, WIN, fallo, leer, escribir, proyecto, listaVideos, leerEstado, guardarEstado, slugDe, run, ffmpeg, leerGlobal, guardarGlobal } from "./comun.mjs";
import { spawnSync } from "node:child_process";
import { escribirFuentes } from "./fuentes.mjs";
import { LOOKS } from "../plantilla/src/motor/look.mjs";

const [cmd, ...a] = process.argv.slice(2);
const fecha = (s) => (s ? s.replace("T", " ").slice(0, 16) : "—");
const nombreLook = (id) => LOOKS[id ?? "editorial-iso"]?.nombre ?? id;
const PASO = { entrevista: "entrevista", textos: "textos", storyboard: "storyboard", "vista-previa": "vista previa", final: "final" };

/** resumen de un video para listas y páginas */
export function resumen(dir) {
  const v = leer(path.join(dir, "video.json"));
  const m = fs.existsSync(path.join(dir, "marca.json")) ? leer(path.join(dir, "marca.json")) : {};
  const e = leerEstado(dir);
  const ult = e.versiones.at(-1);
  const estado = ult
    ? e.paso === "final" ? `final v${ult.v}` : `editando (última entrega: v${ult.v})`
    : PASO[e.paso] ?? e.paso;
  return {
    carpeta: dir,
    id: path.basename(dir),
    titulo: v.titulo ?? path.basename(dir),
    look: v.look ?? "editorial-iso",
    lookNombre: nombreLook(v.look),
    estructura: v.estructura ?? null,
    marca: m.nombre ?? "—",
    formatos: v.formatos ?? ["vertical"],
    escenas: (v.escenas ?? []).length,
    paso: e.paso,
    estado,
    versiones: e.versiones,
    actualizado: e.actualizado ?? fs.statSync(path.join(dir, "video.json")).mtime.toISOString().slice(0, 19),
    artifacts: e.artifacts,
    vistaPrevia: e.vistaPrevia ?? null,
  };
}
export const todos = () => listaVideos().map(resumen).sort((x, y) => (y.actualizado > x.actualizado ? 1 : -1));

function listar() {
  const l = todos();
  if (a.includes("--json")) return console.log(JSON.stringify(l, null, 2));
  if (!l.length) return console.log(`Todavía no hay videos en ${VIDEOS}.`);
  console.log(`${l.length} video(s) en ${VIDEOS}:\n`);
  for (const r of l) console.log(`· ${r.titulo}\n  ${r.id} · ${r.lookNombre} · ${r.marca} · ${r.formatos.join(", ")} · ${r.estado} · ${fecha(r.actualizado)}`);
}

function ver() {
  const r = resumen(proyecto(a[0]));
  console.log(`${r.titulo}\n  Carpeta: ${r.carpeta}\n  Look: ${r.lookNombre}${r.estructura ? ` · estructura ${r.estructura}` : ""} · marca ${r.marca}`);
  console.log(`  ${r.escenas} escenas · formatos ${r.formatos.join(", ")} · estado: ${r.estado} · actualizado ${fecha(r.actualizado)}`);
  if (r.artifacts.storyboard) console.log(`  Página del storyboard: ${r.artifacts.storyboard}`);
  if (r.vistaPrevia) console.log(`  Vista previa: ${path.join(r.carpeta, r.vistaPrevia.archivo)} (${fecha(r.vistaPrevia.fecha)})`);
  if (!r.versiones.length) return console.log("  Sin versiones finales todavía.");
  console.log("  Versiones:");
  for (const x of r.versiones) {
    console.log(`   v${x.v} · ${fecha(x.fecha)} · ${x.formatos.join(", ")}${x.nota ? ` · ${x.nota}` : ""}${x.sinCopia ? " · (de antes de las versiones: no se puede volver a ella)" : ""}`);
    for (const f of x.archivos) console.log(`      ${path.join(r.carpeta, f)}`);
  }
}

function duplicar() {
  const origen = proyecto(a[0]);
  const nombre = a.slice(1).join(" ").trim();
  if (!nombre) fallo('Uso: node proyectos.mjs duplicar <video> "<nombre del video nuevo>"');
  const dir = path.join(VIDEOS, slugDe(nombre));
  if (fs.existsSync(dir)) fallo(`Ya existe un video llamado así: ${dir}. Elige otro nombre.`);
  fs.mkdirSync(dir, { recursive: true });
  // datos y material; nada de lo generado (src, storyboard, vista previa, final, estado)
  for (const f of ["video.json", "marca.json", "camara.json", "narracion.json", "citas.md"]) if (fs.existsSync(path.join(origen, f))) fs.copyFileSync(path.join(origen, f), path.join(dir, f));
  for (const d of ["public", "escenas-propias"]) {
    if (fs.existsSync(path.join(origen, d))) fs.cpSync(path.join(origen, d), path.join(dir, d), { recursive: true, filter: (s) => !/[\\/]\.storyboard($|[\\/])/.test(s) });
  }
  const v = leer(path.join(dir, "video.json"));
  v.titulo = nombre;
  delete v.cambios;
  escribir(path.join(dir, "video.json"), v);
  guardarEstado(dir, { paso: "textos", origen: path.basename(origen) });
  // plantilla, fuentes y motor
  run(process.execPath, [path.join(PLUGIN, "scripts", "preparar.mjs"), "--carpeta", dir], { silencio: true });
  console.log(`✅ Video nuevo a partir de «${path.basename(origen)}»: ${dir}\n   El original no se tocó. Cambia los textos que hagan falta y sigue con el storyboard.`);
}

function volver() {
  const dir = proyecto(a[0]);
  const n = Number(String(a[1] ?? "").replace(/^v/i, ""));
  const e = leerEstado(dir);
  const x = e.versiones.find((y) => y.v === n);
  if (!x) fallo(`El video no tiene versión ${a[1] ?? "(falta el número)"}. Tiene: ${e.versiones.map((y) => `v${y.v}`).join(", ") || "ninguna"}.`);
  const src = path.join(dir, "final", `v${n}`);
  if (x.sinCopia || !fs.existsSync(path.join(src, "video.json"))) fallo(`La versión ${n} es de antes de las versiones y no guardó sus datos; no se puede volver a ella.`);
  // respaldo de lo actual por si se quiere recuperar
  const resp = path.join(dir, ".respaldo", new Date().toISOString().slice(0, 19).replace(/:/g, "-"));
  fs.mkdirSync(resp, { recursive: true });
  for (const f of ["video.json", "marca.json"]) {
    if (fs.existsSync(path.join(dir, f))) fs.copyFileSync(path.join(dir, f), path.join(resp, f));
    if (fs.existsSync(path.join(src, f))) fs.copyFileSync(path.join(src, f), path.join(dir, f));
  }
  if (fs.existsSync(path.join(dir, "marca.json"))) escribirFuentes(dir, leer(path.join(dir, "marca.json")), leer(path.join(dir, "video.json")));
  guardarEstado(dir, { paso: "textos" });
  console.log(`✅ Volví a los datos de la versión ${n}. Lo que había quedó respaldado en ${resp}.\n   Los MP4 de v${n} siguen en ${src}; un render nuevo con estos datos se suma a la v${n} si las imágenes no cambiaron.`);
}

/** miniatura: primer fotograma del storyboard; si no hay, un cuadro del último final o de la vista previa */
function miniatura(r, dst) {
  const sb = path.join(r.carpeta, "storyboard");
  const foto = fs.existsSync(sb) ? fs.readdirSync(sb).filter((f) => /^\d+-.*\.jpg$/.test(f)).sort()[0] : null;
  const mp4 = r.versiones.at(-1)?.archivos?.[0] ?? r.vistaPrevia?.archivo;
  try {
    if (foto) ffmpeg(["-y", "-i", path.join(sb, foto), "-vf", "scale=360:-2", "-q:v", "4", dst], { silencio: true });
    else if (mp4 && fs.existsSync(path.join(r.carpeta, mp4))) ffmpeg(["-y", "-ss", "2", "-i", path.join(r.carpeta, mp4), "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "4", dst], { silencio: true });
    return fs.existsSync(dst);
  } catch { return false; }
}
function pagina() {
  if (a.includes("--slug")) { guardarGlobal({ misVideos: a[a.indexOf("--slug") + 1] }); return console.log("✅ Link de «mis videos» guardado."); }
  const out = a.includes("--salida") ? path.resolve(a[a.indexOf("--salida") + 1]) : path.join(VIDEOS, ".pagina");
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(path.join(out, "mini"), { recursive: true });
  const e = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const archivos = ["index.html"];
  const l = todos();
  const tarjetas = l.map((r) => {
    const m = miniatura(r, path.join(out, "mini", `${r.id}.jpg`));
    if (m) archivos.push(`mini/${r.id}.jpg`);
    const ult = r.versiones.at(-1);
    return `<article><div class="mini">${m ? `<img src="mini/${r.id}.jpg" alt="">` : "<span>sin imagen aún</span>"}</div>
<h3>${e(r.titulo)}</h3><p class="est ${r.paso === "final" ? "ok" : ""}">${e(r.estado)}</p>
<p>${e(r.lookNombre)} · ${e(r.marca)}<br>${e((ult?.formatos ?? r.formatos).join(", "))} · ${r.escenas} escenas</p>
<p class="f">Actualizado ${e(r.actualizado.replace("T", " ").slice(0, 16))}${r.versiones.length > 1 ? ` · ${r.versiones.length} versiones` : ""}</p>
<p class="id">Para editarlo dile a Claude: «edita ${e(r.id)}»</p></article>`;
  }).join("");
  fs.writeFileSync(path.join(out, "index.html"), `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mis videos</title>
<meta name="claude:search" content="Lista de videos propios en tarjetas con miniatura, estilo, marca, formatos, estado y versiones entregadas. Sirve para elegir cuál abrir o editar.">
<style>:root{--f:#F5F3EE;--s:#fff;--t:#1C1C1C;--m:#6D6A64;--l:#DDD9D0;--ok:#2F6B54}
@media (prefers-color-scheme:dark){:root{--f:#1B1A19;--s:#252321;--t:#EDEAE4;--m:#A8A39B;--l:#3A3734;--ok:#7CC4A4}}
*{box-sizing:border-box}body{margin:0;background:var(--f);color:var(--t);font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1100px;margin:0 auto;padding:36px 20px 70px}h1{margin:0 0 4px}.lead{color:var(--m);margin:0 0 24px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:18px}
article{background:var(--s);border:1px solid var(--l);border-radius:14px;padding:12px}
.mini{aspect-ratio:9/16;max-height:300px;border-radius:9px;overflow:hidden;background:var(--l);display:grid;place-items:center;color:var(--m);font-size:13px}
.mini img{width:100%;height:100%;object-fit:cover}h3{margin:10px 0 2px;font-size:16px}p{margin:4px 0;font-size:13px}
.est{font-weight:600;color:var(--m)}.est.ok{color:var(--ok)}.f,.id{color:var(--m)}</style></head><body><main>
<h1>Mis videos</h1><p class="lead">${l.length} video(s). Pídele a Claude cambiar textos, estilo, marca o formatos, o «hacer otro como este».</p>
<div class="g">${tarjetas || "<p>Todavía no hay videos.</p>"}</div></main></body></html>
`);
  const g = leerGlobal();
  console.log(`✅ Mis videos: ${out}\n   Archivos para publicar:\n${archivos.map((x) => `   ${x}  ←  ${path.join(out, x)}`).join("\n")}`);
  console.log(g.misVideos ? `   Ya publicada antes: republica en el mismo artifact (${g.misVideos}).` : "   Primera vez: publica y luego guarda el link con --slug <slug>.");
  if (a.includes("--abrir")) spawnSync(WIN ? "cmd" : "open", WIN ? ["/c", "start", "", path.join(out, "index.html")] : [path.join(out, "index.html")]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const C = { listar, ver, duplicar, volver, pagina };
  if (!C[cmd]) fallo("Uso: node proyectos.mjs listar | ver <video> | duplicar <video> \"<nombre nuevo>\" | volver <video> <versión>");
  C[cmd]();
}
