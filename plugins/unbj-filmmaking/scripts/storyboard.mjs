// Storyboard: un fotograma por escena (en el momento en que se lee mejor) y una hoja con todos.
// Uso: node storyboard.mjs <carpeta del video> [formato=vertical]
import fs from "node:fs";
import path from "node:path";
import { proyecto, leer, anclar, npx, medidas, FORMATOS, fallo, PASES, TOMAS, ANIMS, FXS, guardarEstado } from "./comun.mjs";
import { storyboardHtml } from "./storyboard-html.mjs";
import { aplicarLook } from "../plantilla/src/motor/look.mjs";

const dir = proyecto(process.argv[2]);
// Uso extra: --copiar-a <carpeta> (copia la página para publicarla) · --desde N --hasta M (solo esas escenas, para videos largos) · --paletas [--escenas 2,5,9] · --catalogo
const args = process.argv.slice(3);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const formato = args[0] && !args[0].startsWith("--") ? args[0] : "vertical";
if (!FORMATOS[formato]) fallo(`Formato desconocido: ${formato}`);
const v = leer(path.join(dir, "video.json"));
v.escenas = aplicarLook(v); // con el look aplicado (solo en memoria)
const ts = anclar(dir, v.escenas);
// en qué parte de cada escena se ve completa (fracción de su duración)
const PUNTO = { gancho: 0.92, "golpe-barrido": 0.6, "golpe-circulo": 0.55, cierre: 0.85, persona: 0.5, captura: 0.8 };
const out = path.join(dir, "storyboard");

// Dirección de arte: variantes de paleta (marca.json → paletas: [{ nombre, colores: {…} }]) sobre 3 escenas clave
if (args.includes("--paletas")) {
  const mp = path.join(dir, "marca.json");
  const original = fs.readFileSync(mp, "utf8");
  const marca = JSON.parse(original);
  if (!Array.isArray(marca.paletas) || !marca.paletas.length) fallo('marca.json no tiene "paletas": [{ "nombre": "…", "colores": { "fondo": "hsl(…)", … } }]');
  const sel = (opt("--escenas") ?? "").split(",").map(Number).filter(Boolean);
  const idx = sel.length ? sel.map((n) => n - 1) : [0, Math.floor(v.escenas.length / 2), v.escenas.length - 1];
  const dp = path.join(out, "paletas");
  fs.mkdirSync(dp, { recursive: true });
  try {
    marca.paletas.slice(0, 3).forEach((p, pi) => {
      fs.writeFileSync(mp, JSON.stringify({ ...marca, colores: { ...marca.colores, ...p.colores } }, null, 2));
      // los fondos por bloque del video se cambian por los de la paleta ("fondos": [colores en el mismo orden]) o por su fondo
      const tj = path.join(dir, "tiempos.json"), T = leer(tj);
      if (T.fondos) { T.fondos = T.fondos.map((f, j) => ({ ...f, color: p.fondos?.[j] ?? p.colores?.fondo ?? f.color })); fs.writeFileSync(tj, JSON.stringify(T)); }
      for (const i of idx) {
        const f = path.join(dp, `${pi + 1}-${(p.nombre ?? "paleta").replace(/[^\p{L}\d]+/gu, "-")}-escena${i + 1}.jpg`);
        console.log(`→ Paleta ${pi + 1} (${p.nombre ?? ""}) · escena ${i + 1}`);
        npx(dir, ["still", "src/index.ts", FORMATOS[formato], f, `--frame=${Math.round((ts[i].desde + ts[i].dur * (PUNTO[v.escenas[i].tipo] ?? 0.7)) * 30)}`, "--scale=0.5", "--log=error"], { silencio: true });
      }
    });
  } finally {
    fs.writeFileSync(mp, original);
    anclar(dir, v.escenas);
  }
  console.log(`✅ Paletas: ${dp}. Muéstralas y, con la elegida, copia sus colores a marca.json → colores.`);
  process.exit(0);
}
// Catálogo: hoja con muestras de cada texto cinético, toma, efecto y pase sobre la marca del proyecto
// (video.json temporal con escenas "titular"; el original se restaura). Sirve para proponer y elegir recursos.
if (args.includes("--catalogo")) {
  const vp = path.join(dir, "video.json");
  const original = fs.readFileSync(vp, "utf8");
  const an = Object.keys(ANIMS), pa = Object.keys(PASES), to = Object.keys(TOMAS).filter((x) => x !== "fijo"), fx = Object.keys(FXS).filter((x) => x !== "confeti");
  const n = Math.max(an.length, pa.length + 1);
  const textos = { contador: "38%", maquina: "tu-sitio.com", tachar: "Estudia ~cuando~", cortada: "Se corta *aquí*" };
  const esc = Array.from({ length: n }, (_, i) => {
    const a = an[i % an.length], tm = to[i % to.length], f = fx[i % fx.length];
    return { tipo: "titular", anim: a, texto: textos[a] ?? "Texto *cinético*", por: a === "tachar" ? "donde sea" : undefined, eyebrow: `${a} · toma ${tm} · fx ${f}`, sub: i < n - 1 ? `pase → *${pa[i % pa.length]}*` : undefined, fondo: ["claro", "oscuro", "acento"][i % 3], toma: tm, fx: [f], pase: i < n - 1 ? pa[i % pa.length] : undefined, dur: 2.6 };
  });
  const dc = path.join(out, "catalogo");
  fs.rmSync(dc, { recursive: true, force: true });
  fs.mkdirSync(dc, { recursive: true });
  const imgs = [];
  try {
    fs.writeFileSync(vp, JSON.stringify({ ...JSON.parse(original), estilo: undefined, look: undefined, escenas: esc }, null, 2));
    const tc = anclar(dir, esc);
    esc.forEach((e, i) => {
      const f1 = path.join(dc, `${String(i + 1).padStart(2, "0")}a-${e.anim}.jpg`);
      console.log(`→ Muestra ${i + 1}: ${e.anim} / ${e.toma}${e.pase ? ` / pase ${e.pase}` : ""}`);
      npx(dir, ["still", "src/index.ts", FORMATOS[formato], f1, `--frame=${Math.round((tc[i].desde + tc[i].dur * 0.8) * 30)}`, "--scale=0.4", "--log=error"], { silencio: true });
      imgs.push(f1);
      if (e.pase) {
        const f2 = path.join(dc, `${String(i + 1).padStart(2, "0")}b-pase-${e.pase}.jpg`);
        npx(dir, ["still", "src/index.ts", FORMATOS[formato], f2, `--frame=${Math.round(tc[i].hasta * 30)}`, "--scale=0.4", "--log=error"], { silencio: true });
        imgs.push(f2);
      }
    });
  } finally {
    fs.writeFileSync(vp, original);
    anclar(dir, aplicarLook(JSON.parse(original)));
  }
  const tmp = path.join(dir, "public", ".storyboard");
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp);
  imgs.forEach((a) => fs.copyFileSync(a, path.join(tmp, path.basename(a))));
  const m = medidas(imgs[0]);
  const props = path.join(tmp, "props.json");
  fs.writeFileSync(props, JSON.stringify({ imgs: imgs.map((a) => `.storyboard/${path.basename(a)}`), w: m.w, h: m.h, cols: formato === "horizontal" ? 4 : 8 }));
  npx(dir, ["still", "src/index.ts", "Hoja", path.join(dc, "catalogo.jpg"), `--props=${props}`, "--log=error"], { silencio: true });
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`✅ Catálogo: ${path.join(dc, "catalogo.jpg")} (${imgs.length} muestras: cada texto con su toma y efecto, y el pase a mitad del corte)`);
  process.exit(0);
}
const parcial = opt("--desde") !== null || opt("--hasta") !== null;
const d0 = Number(opt("--desde") ?? 1) - 1, d1 = Number(opt("--hasta") ?? v.escenas.length);
// fotogramas: NN-tipo.jpg. Completo: se borran todos; parcial (--desde/--hasta): solo los del tramo y los de escenas que ya no existen.
// paletas/ y catalogo/ no se tocan.
fs.mkdirSync(out, { recursive: true });
const numDe = (f) => Number(f.match(/^(\d+)-.*\.jpg$/)?.[1] ?? 0);
for (const f of fs.readdirSync(out)) {
  const n = numDe(f);
  if (n && (!parcial || (n > d0 && n <= d1) || n > v.escenas.length)) fs.rmSync(path.join(out, f));
}
const nombreFoto = (i, e) => `${String(i + 1).padStart(2, "0")}-${e.tipo}.jpg`;
v.escenas.forEach((e, i) => {
  if (i < d0 || i >= d1) return;
  const t = ts[i].desde + ts[i].dur * (PUNTO[e.tipo] ?? 0.7);
  const f = path.join(out, nombreFoto(i, e));
  console.log(`→ Escena ${i + 1} (${e.tipo})`);
  npx(dir, ["still", "src/index.ts", FORMATOS[formato], f, `--frame=${Math.round(t * 30)}`, "--scale=0.5", "--log=error"], { silencio: true });
});
// la hoja lleva todas las escenas que tengan fotograma (las del tramo nuevo y las que ya estaban)
const fotos = fs.readdirSync(out).filter(numDe).sort((a, b) => numDe(a) - numDe(b));
const faltan = v.escenas.map((e, i) => i + 1).filter((n) => !fotos.some((f) => numDe(f) === n));
if (faltan.length) console.log(`⚠️  Sin fotograma: escena(s) ${faltan.join(", ")}. Corre el storyboard completo (sin --desde/--hasta) para verlas.`);
const archivos = fotos.map((f) => path.join(out, f));
const cols = Math.min(archivos.length, formato === "horizontal" ? 3 : 6);
const filas = Math.ceil(archivos.length / cols);
// la hoja se arma con la composición "Hoja" de la plantilla (copia temporal de los fotogramas en public/)
const tmp = path.join(dir, "public", ".storyboard");
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp);
archivos.forEach((a) => fs.copyFileSync(a, path.join(tmp, path.basename(a))));
const m = medidas(archivos[0]);
const props = path.join(tmp, "props.json");
fs.writeFileSync(props, JSON.stringify({ imgs: archivos.map((a) => `.storyboard/${path.basename(a)}`), w: m.w, h: m.h, cols }));
npx(dir, ["still", "src/index.ts", "Hoja", path.join(out, "hoja.jpg"), `--props=${props}`, "--log=error"], { silencio: true });
fs.rmSync(tmp, { recursive: true, force: true });
const h = storyboardHtml(dir, formato);
guardarEstado(dir, { paso: "storyboard", borrador: h.borrador });
// copia de la página donde la sesión pueda leerla para publicarla (--copiar-a <carpeta>)
if (opt("--copiar-a")) {
  const dst = path.resolve(opt("--copiar-a"));
  fs.mkdirSync(dst, { recursive: true });
  fs.copyFileSync(h.out, path.join(dst, "index.html"));
  console.log(`✅ Copia para publicar: ${path.join(dst, "index.html")}`);
}
console.log(`✅ Storyboard: ${out} (${archivos.length} escenas, ${filas} fila(s) en hoja.jpg)\n✅ Página: ${h.out} (borrador ${h.borrador})`);
