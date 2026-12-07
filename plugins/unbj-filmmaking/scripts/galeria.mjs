// Galería para elegir: los 9 looks (demos reproducibles), las 4 estructuras, los 3 acabados de ilustración y los 4 formatos.
// Uso:
//   node galeria.mjs [--salida <carpeta>]   arma la página (index.html + demos) para publicarla como artifact.
//                                    Por defecto en ~/.unbj-filmmaking/galeria/; para publicar, usa una carpeta que la sesión pueda leer
//                                    (la carpeta de trabajo: --salida "<carpeta de trabajo>/paginas-unbj/galeria")
//   node galeria.mjs --slug <slug>   recuerda el link del artifact publicado (para republicar en el mismo)
//   node galeria.mjs --abrir         la abre en el navegador (si no se pueden publicar artifacts)
//   node galeria.mjs --acabados      (mantenimiento, con el módulo 3D) regenera looks/demos/acabados/*.jpg;
//                                    en vector los tres acabados casi no se distinguen, por eso exige el 3D
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { CASA, PLUGIN, WIN, fallo, leer, escribir, npx, anclar, guardarGlobal, leerGlobal, run } from "./comun.mjs";
import { LOOKS } from "../plantilla/src/motor/look.mjs";
import { ESTRUCTURAS, leerEstructura } from "./armar.mjs";

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const DEMOS = path.join(PLUGIN, "looks", "demos");
const ACABADOS = path.join(DEMOS, "acabados");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// lo que la persona necesita saber de cada look, sin jerga
export const PARA = {
  "editorial-iso": ["El clásico", "Papel claro, títulos elegantes con una palabra en color y tu app en un celular 3D.", "Promos institucionales; si no sabes cuál, este."],
  "unbj-cinetico": ["Cinético", "La misma identidad con más energía: cortes rápidos, cámara en mano y letras que se parten.", "Lanzamientos y anuncios con prisa."],
  "unbj-noche": ["Noche", "Tu marca en versión oscura, con luz de foco y grano.", "Eventos de noche, reflexiones."],
  "unbj-bloques": ["Bloques de color", "Fondos de color a todo lo ancho y títulos tipo póster.", "Redes y anuncios cortos que deben resaltar."],
  "unbj-ilustrado": ["Ilustrado", "Escenas con personas e íconos tipo plastilina y tu app sobre un escritorio.", "Cursos e historias de personas."],
  tecno: ["Tecnológico", "Fondo oscuro, rejilla y neón; código que se escribe solo.", "Apps, plataformas y temas digitales."],
  minimal: ["Minimalista", "Como una revista: blanco, negro y un rojo; cortes secos.", "Mensajes serios o elegantes."],
  jugueton: ["Juguetón", "Colores que cambian, stickers y cosas que rebotan.", "Niños, jóvenes, campamentos y fiestas."],
  cine: ["Cinematográfico", "Barras de cine, luz dorada y entradas lentas.", "Testimonios, aniversarios y mensajes profundos."],
};
const PASO = { gancho: "arranque que atrapa", dispositivo: "tu app o sitio en pantalla", lista: "lo que incluye", dato: "fecha o cifra", frase: "remate", cita: "cita o versículo", cierre: "qué hacer al final" };
const ACAB = [
  ["clay", "Plastilina", "Suave, redondeado, con sombra (por defecto)."],
  ["flat", "Planas", "Colores lisos, sin sombras."],
  ["low-poly", "Geométricas", "Caras facetadas, tipo cristal."],
];
const FORM = [
  ["vertical", "9:16", 9, 16, "Reels, TikTok, Shorts, historias"],
  ["retrato", "4:5", 4, 5, "Publicación en el feed de Instagram y Facebook"],
  ["cuadrado", "1:1", 1, 1, "Feed, WhatsApp, anuncios"],
  ["horizontal", "16:9", 16, 9, "YouTube, pantallas y proyector"],
];

// ---------- mantenimiento: imágenes de los acabados (escena ilustracion; en vector si no hay módulo 3D) ----------
if (args.includes("--acabados")) {
  if (!fs.existsSync(path.join(CASA, "motor", ".modulo-3d"))) fallo("Las muestras de acabados necesitan el módulo 3D (instalar.sh --3d): en vector se ven casi iguales.");
  const tmp = path.join(os.tmpdir(), "unbj-acabados");
  fs.rmSync(tmp, { recursive: true, force: true });
  run(process.execPath, [path.join(PLUGIN, "scripts", "preparar.mjs"), "--carpeta", tmp, "--ejemplo", "campus-unbj"], { silencio: true });
  fs.mkdirSync(ACABADOS, { recursive: true });
  const marca = leer(path.join(tmp, "marca.json"));
  for (const [id] of ACAB) {
    escribir(path.join(tmp, "marca.json"), { ...marca, acabado: id });
    const v = { titulo: "acabado", formatos: ["cuadrado"], escenas: [{ tipo: "ilustracion", entorno: "escritorio", personaje: "mujer-a", pose: "saluda", iconos: ["bulb", "notebook"], titulo: "Aprende a *tu* ritmo", camara: "fija", dur: 4 }] };
    escribir(path.join(tmp, "video.json"), v);
    anclar(tmp, v.escenas);
    const f = path.join(ACABADOS, `${id}.jpg`);
    console.log(`→ ${id}`);
    npx(tmp, ["still", "src/index.ts", "Cuadrado", f, "--frame=90", "--scale=0.5", "--jpeg-quality=82", "--log=error"], { silencio: true });
  }
  console.log(`✅ ${ACABADOS}`);
  process.exit(0);
}

if (opt("--slug")) {
  guardarGlobal({ galeria: opt("--slug") });
  console.log(`✅ Link de la galería guardado (${opt("--slug")}).`);
  process.exit(0);
}

// ---------- página ----------
const out = opt("--salida") ? path.resolve(opt("--salida")) : path.join(CASA, "galeria");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "demos"), { recursive: true });
const archivos = ["index.html"];
const copia = (src, rel) => { if (fs.existsSync(src)) { fs.copyFileSync(src, path.join(out, rel)); archivos.push(rel); return true; } return false; };
const ids = Object.keys(LOOKS).filter((id) => PARA[id]);
for (const id of ids) copia(path.join(DEMOS, `${id}.mp4`), `demos/${id}.mp4`);
for (const [id] of ACAB) copia(path.join(ACABADOS, `${id}.jpg`), `demos/acabado-${id}.jpg`);

const tarjetaLook = (id) => {
  const [n, se, cuando] = PARA[id];
  return `<article class="look">
  <video src="demos/${id}.mp4" muted loop playsinline controls preload="metadata"></video>
  <h3>${esc(n)}</h3><p>${esc(se)}</p><p class="cuando">Para: ${esc(cuando)}</p></article>`;
};
const grupo = (fam, titulo, nota) => `<h2>${titulo}</h2><p class="nota">${nota}</p><div class="looks">${ids.filter((id) => LOOKS[id].familia === fam).map(tarjetaLook).join("")}</div>`;
const estructuras = ESTRUCTURAS.map((id) => {
  const E = leerEstructura(id);
  return `<article class="est"><h3>${esc(E.nombre)}</h3><p>${esc(E.desc)}</p><ol>${E.pasos.map((p) => `<li>${esc(PASO[p.paso] ?? p.paso)}</li>`).join("")}</ol><p class="cuando">Dura ${esc(E.duracion)}</p></article>`;
}).join("");
const acabados = ACAB.map(([id, n, d]) => `<figure>${fs.existsSync(path.join(ACABADOS, `${id}.jpg`)) ? `<img src="demos/acabado-${id}.jpg" alt="Ilustración ${esc(n)}">` : ""}<figcaption><b>${n}</b> ${d}</figcaption></figure>`).join("");
// cajas a escala: la más alta mide 150 px y la más ancha 190 px
const formatos = FORM.map(([, r, w, h, d]) => { const alto = Math.min(150, (190 * h) / w); return `<figure class="fmt"><div class="caja" style="height:${Math.round(alto)}px;width:${Math.round((alto * w) / h)}px">${r}</div><figcaption>${d}</figcaption></figure>`; }).join("");

const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Estilos para tus videos</title>
<meta name="claude:search" content="Galería para elegir el estilo de un video corto: nueve videos de muestra con el mismo mensaje, los tipos de video con sus pasos, los acabados de ilustración y los formatos de redes. Se mira y se elige un estilo por su nombre.">
<style>
:root{--f:#F5F3EE;--s:#fff;--t:#1C1C1C;--m:#6D6A64;--l:#DDD9D0;--a:#D85446}
@media (prefers-color-scheme:dark){:root{--f:#1B1A19;--s:#252321;--t:#EDEAE4;--m:#A8A39B;--l:#3A3734}}
*{box-sizing:border-box}body{margin:0;background:var(--f);color:var(--t);font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1180px;margin:0 auto;padding:40px 20px 80px}
h1{font-size:34px;margin:0 0 6px}h2{margin:48px 0 4px;font-size:24px}h3{margin:10px 0 4px;font-size:18px}
.nota,.lead{color:var(--m);margin:0 0 16px}
.looks{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:18px}
.look,.est,figure{background:var(--s);border:1px solid var(--l);border-radius:14px;padding:12px;margin:0}
.look video{width:100%;aspect-ratio:9/16;border-radius:9px;background:#000;display:block}
.look p{margin:0 0 6px;font-size:14px}.cuando{color:var(--m);font-size:13px!important}
.ests{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px}.est ol{padding-left:20px;margin:6px 0;font-size:14px}
.fila{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px;align-items:stretch}
figure img{width:100%;border-radius:9px;display:block}figcaption{font-size:14px;margin-top:8px}
.fmt{display:flex;flex-direction:column;justify-content:flex-end}.fmt .caja{background:var(--a);color:#fff;border-radius:8px;display:grid;place-items:center;font-weight:700;font-size:18px;margin:0 auto}
.como{background:var(--s);border-left:4px solid var(--a);padding:14px 18px;border-radius:8px;margin-top:20px}
</style></head><body><main>
<h1>Elige el estilo de tu video</h1>
<p class="lead">Los 9 videos cuentan el mismo mensaje para que compares solo el estilo. Dale play al que te llame la atención y dile a Claude su nombre.</p>
${grupo("unbj", "Con los colores de tu marca", "Toman tus colores, tu logo y tus fuentes.")}
${grupo("otros", "Con estilo propio", "Traen sus propios colores y letras; si quieres, Claude les pone los de tu marca.")}
<h2>¿Qué tipo de video es?</h2><p class="nota">El orden de las escenas. Combina con cualquier estilo.</p><div class="ests">${estructuras}</div>
<h2>Ilustraciones</h2><p class="nota">Si tu video lleva personas u objetos dibujados, así pueden verse.</p><div class="fila">${acabados}</div>
<h2>Formatos</h2><p class="nota">Puedes pedir varios; el mismo video se acomoda a cada uno.</p><div class="fila">${formatos}</div>
<p class="como">¿No sabes cuál? Dile a Claude «elige tú»: usará el clásico, en vertical, y podrás cambiarlo después sin rehacer nada.</p>
</main></body></html>
`;
fs.writeFileSync(path.join(out, "index.html"), html);
// copia precompilada dentro del plugin (looks/galeria.html, junto a looks/demos/): así la primera vez se publica sin esperar a Node
if (!opt("--salida")) fs.writeFileSync(path.join(PLUGIN, "looks", "galeria.html"), html);
const g = leerGlobal();
console.log(`✅ Galería: ${out}\n   Archivos para publicar (as = ruta en la página):\n${archivos.map((a) => `   ${a}  ←  ${path.join(out, a)}`).join("\n")}`);
console.log(g.galeria ? `   Ya publicada antes: republica en el mismo artifact (${g.galeria}).` : "   Primera vez: publica y luego guarda el link con --slug <slug>.");
if (args.includes("--abrir")) spawnSync(WIN ? "cmd" : "open", WIN ? ["/c", "start", "", path.join(out, "index.html")] : [path.join(out, "index.html")]);
