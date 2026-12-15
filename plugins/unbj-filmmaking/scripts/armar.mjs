// Arma el video.json base de un video a partir de una estructura y un look.
// Uso: node armar.mjs <carpeta> --look <id> --estructura <lanzamiento|evento|app|narrado> [--ejemplo] [--forzar]
//      node armar.mjs <carpeta> --cambiar-look <id>   pasa el mismo contenido a otro look (cada escena guarda su "paso")
//  · sin --ejemplo deja huecos "{{…}}" que Claude llena con lo que contó la persona en la entrevista;
//  · con --ejemplo usa el contenido de muestra de Campus UNBJ (sirve para demos y pruebas).
// El look decide la escena concreta de cada paso (equivalencias en plantilla/src/motor/look.mjs).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LOOKS, escenaDePaso } from "../plantilla/src/motor/look.mjs";
import { guardarEstado, proyecto } from "./comun.mjs";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR_EST = path.join(PLUGIN, "estructuras");
export const ESTRUCTURAS = fs.readdirSync(DIR_EST).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
export const leerEstructura = (id) => JSON.parse(fs.readFileSync(path.join(DIR_EST, `${id}.json`), "utf8"));

const ICONOS = ["star", "music", "megaphone", "notebook", "mic", "heart"];
const sinCur = (s) => String(s ?? "").replace(/\*/g, "");
const textos = (items) => (items ?? []).map((x) => (typeof x === "string" ? x : x.texto));

/** contenido neutral de un paso → escena del tipo que pide el look */
export function escena(tipo, c) {
  switch (tipo) {
    case "titular": return { tipo, texto: c.titulo };
    case "capitulo": case "stickers": return { tipo, titulo: c.titulo };
    case "portada": return { tipo, titulo: c.titulo, ...(c.texto ? { texto: c.texto } : {}) };
    case "terminal": return { tipo, lineas: c.lineas ?? ["$ abrir --nuevo", "listo ✓"], titulo: c.titulo };
    case "dispositivo": return { tipo, dispositivo: "celular", pantalla: c.pantalla, etiqueta: c.etiqueta, titulo: c.titulo };
    case "holograma": case "plano": return { tipo, pantalla: c.pantalla, etiqueta: c.etiqueta, titulo: c.titulo };
    case "lista": return { tipo, titulo: c.titulo, items: textos(c.items).map((texto) => ({ texto })) };
    case "indice": return { tipo, titulo: c.titulo, items: textos(c.items) };
    case "tarjetas": return { tipo, titulo: sinCur(c.titulo), items: textos(c.items).slice(0, 4).map((texto, i) => ({ icono: ICONOS[i % ICONOS.length], texto })) };
    case "numeral": return { tipo, numero: c.numero, ...(c.etiqueta ? { etiqueta: c.etiqueta } : {}), ...(c.subtitulo ? { subtitulo: c.subtitulo } : {}) };
    case "cita": return { tipo, texto: c.texto, fuente: c.fuente };
    case "cierre": return { tipo, titulo: c.titulo, sitio: c.sitio, ...(c.etiqueta ? { etiqueta: c.etiqueta } : {}) };
    default: return { tipo, ...c };
  }
}
/** hueco legible: "{{titulo: promesa en una frase…}}" */
const huecos = (h) => Object.fromEntries(Object.entries(h).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => `{{${x}}}`) : k === "numero" ? 0 : `{{${v}}}`]));

export function armar(look, estructura, { ejemplo = false } = {}) {
  const E = leerEstructura(estructura);
  return {
    titulo: `${E.nombre} — ${LOOKS[look].nombre}`,
    look,
    estructura,
    formatos: ["vertical"],
    musica: null,
    escenas: E.pasos.map((p) => {
      const c = ejemplo ? p.ejemplo : huecos(p.hueco);
      const x = { paso: p.paso, ...escena(escenaDePaso(look, p.paso), c) };
      // el cierre "navegador" (clásico e ilustrado) abre el sitio en el celular: usa la primera pantalla del video; sin pantalla, cierre editorial
      if (x.tipo === "cierre") {
        const var_ = LOOKS[look].defectos?.cierre?.variante ?? "navegador";
        const pant = E.pasos.map((q) => (ejemplo ? q.ejemplo : huecos(q.hueco)).pantalla).find(Boolean);
        if (var_ === "navegador") { if (pant) x.pantalla = { archivo: pant }; else x.variante = "editorial"; }
      }
      return x;
    }),
  };
}

const FIRMA = ["terminal", "holograma", "portada", "indice", "stickers", "tarjetas", "capitulo", "plano"];
const archivoDe = (p) => (typeof p === "string" ? p : p?.archivo);
/** contenido neutral de una escena (lo inverso de escena()) */
export function neutro(e) {
  if (e.tipo === "cita") return { texto: e.texto, fuente: e.fuente };
  const c = { titulo: e.titulo ?? (e.tipo === "titular" ? e.texto : undefined) };
  if (e.tipo === "portada" && e.texto) c.texto = e.texto;
  for (const k of ["etiqueta", "sitio", "numero", "subtitulo", "lineas"]) if (e[k] !== undefined) c[k] = e[k];
  if (e.items) c.items = textos(e.items);
  if (archivoDe(e.pantalla)) c.pantalla = archivoDe(e.pantalla);
  return c;
}
/** mismo video en otro look: re-mapea las escenas con "paso"; las demás se quedan como están */
export function cambiarLook(v, look) {
  const antes = v.look ?? "editorial-iso";
  const avisos = [];
  // videos armados antes de que las escenas guardaran su paso: se deduce por posición si coincide con la estructura
  const E = v.estructura && ESTRUCTURAS.includes(v.estructura) ? leerEstructura(v.estructura) : null;
  const escenas = v.escenas.map((e, i) => (e.paso || !E?.pasos[i] || escenaDePaso(antes, E.pasos[i].paso) !== e.tipo ? e : { paso: E.pasos[i].paso, ...e }));
  const primera = escenas.map((e) => archivoDe(e.pantalla)).find(Boolean);
  const nuevas = escenas.map((e, i) => {
    if (!e.paso) {
      if (FIRMA.includes(e.tipo)) avisos.push(`Escena ${i + 1} (${e.tipo}) es propia del look anterior y se quedó igual; revísala.`);
      return e;
    }
    // escena elegida a mano (p. ej. "gancho" donde el look anterior pondría "titular"): se queda con todos sus campos,
    // salvo las de firma, que son de un look concreto y sí se traducen
    if (e.tipo !== escenaDePaso(antes, e.paso) && !FIRMA.includes(e.tipo)) return e;
    const tipo = escenaDePaso(look, e.paso);
    // mismo tipo en los dos looks: no hay nada que traducir (antes se perdían dispositivo, composicion, toques, anim…)
    if (tipo === e.tipo && tipo !== "cierre") return e;
    const conservar = Object.fromEntries(["ancla", "desde", "hasta", "dur", "pase", "toma", "fx", "anim"].filter((k) => e[k] !== undefined).map((k) => [k, e[k]]));
    const x = tipo === e.tipo ? { ...e } : { paso: e.paso, ...escena(tipo, neutro(e)), ...conservar };
    if (e.tipo === "terminal" && tipo !== "terminal" && !neutro(e).titulo) avisos.push(`Escena ${i + 1}: la terminal no tenía título; escribe uno.`);
    if (tipo === "cierre") {
      delete x.variante;
      const var_ = LOOKS[look].defectos?.cierre?.variante ?? "navegador";
      if (var_ === "navegador") { if (primera) x.pantalla = { archivo: primera }; else x.variante = "editorial"; }
      else delete x.pantalla;
    }
    return x;
  });
  return { video: { ...v, look, escenas: nuevas }, avisos, antes };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const a = process.argv.slice(2);
  const opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  const dir = a[0] && !a[0].startsWith("--") ? proyecto(a[0]) : null;
  const look = opt("--look") ?? "editorial-iso", est = opt("--estructura");
  const fallo = (m) => { console.error(`❌ ${m}`); process.exit(1); };
  if (opt("--cambiar-look")) {
    const nuevo = opt("--cambiar-look");
    if (!LOOKS[nuevo]) fallo(`look «${nuevo}» no existe (${Object.keys(LOOKS).join(", ")}).`);
    const f = path.join(dir, "video.json");
    if (!fs.existsSync(f)) fallo(`No encuentro video.json en ${dir}`);
    const v0 = JSON.parse(fs.readFileSync(f, "utf8"));
    if (v0.look === nuevo) { console.log(`✅ El video ya usa ${LOOKS[nuevo].nombre}; no cambio nada.`); process.exit(0); }
    const r = cambiarLook(v0, nuevo);
    fs.writeFileSync(f, JSON.stringify(r.video, null, 2) + "\n");
    guardarEstado(dir, { paso: "textos" });
    console.log(`✅ ${LOOKS[r.antes]?.nombre ?? r.antes} → ${LOOKS[nuevo].nombre}: ${r.video.escenas.map((e) => e.tipo).join(" → ")}`);
    for (const a_ of r.avisos) console.log(`⚠️  ${a_}`);
    console.log("   Corre validar y el storyboard para revisarlo; los colores y fuentes del look nuevo se cargan solos al renderizar.");
    process.exit(0);
  }
  if (!dir) fallo("Uso: node armar.mjs <carpeta> --look <id> --estructura <id> [--ejemplo]");
  if (!LOOKS[look]) fallo(`look «${look}» no existe (${Object.keys(LOOKS).join(", ")}).`);
  if (!ESTRUCTURAS.includes(est)) fallo(`estructura «${est}» no existe (${ESTRUCTURAS.join(", ")}).`);
  const f = path.join(dir, "video.json");
  if (fs.existsSync(f) && !a.includes("--forzar")) {
    const v = JSON.parse(fs.readFileSync(f, "utf8"));
    if ((v.escenas ?? []).length && !a.includes("--ejemplo")) fallo("video.json ya tiene escenas; usa --forzar para reemplazarlo.");
  }
  const v = armar(look, est, { ejemplo: a.includes("--ejemplo") });
  fs.writeFileSync(f, JSON.stringify(v, null, 2) + "\n");
  guardarEstado(dir, { paso: "textos" });
  const E = leerEstructura(est);
  console.log(`✅ ${f}\n   ${E.nombre} · ${LOOKS[look].nombre} · ${v.escenas.map((e) => e.tipo).join(" → ")}`);
  if (!a.includes("--ejemplo")) console.log(`   Llena los huecos {{…}}. Preguntas de la entrevista:\n${E.preguntas.map((q) => `   · ${q}`).join("\n")}`);
}
