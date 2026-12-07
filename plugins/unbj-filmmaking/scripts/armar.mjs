// Arma el video.json base de un video a partir de una estructura y un look.
// Uso: node armar.mjs <carpeta> --look <id> --estructura <lanzamiento|evento|app|narrado> [--ejemplo] [--forzar]
//  · sin --ejemplo deja huecos "{{…}}" que Claude llena con lo que contó la persona en la entrevista;
//  · con --ejemplo usa el contenido de muestra de Campus UNBJ (sirve para demos y pruebas).
// El look decide la escena concreta de cada paso (equivalencias en plantilla/src/motor/look.mjs).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LOOKS, escenaDePaso } from "../plantilla/src/motor/look.mjs";
import { guardarEstado } from "./comun.mjs";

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
      const x = escena(escenaDePaso(look, p.paso), c);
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

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const a = process.argv.slice(2);
  const opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  const dir = a[0] && !a[0].startsWith("--") ? path.resolve(a[0]) : null;
  const look = opt("--look") ?? "editorial-iso", est = opt("--estructura");
  const fallo = (m) => { console.error(`❌ ${m}`); process.exit(1); };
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
