// Utilidades compartidas por los scripts (Mac y Windows).
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PLANTILLA = path.join(PLUGIN, "plantilla");
/** Catálogo de pases entre escenas (motor/transiciones.tsx): nombre → { dur, desc } */
export const PASES = JSON.parse(fs.readFileSync(path.join(PLANTILLA, "src", "motor", "pases.json"), "utf8"));
/** Catálogo de tomas de cámara (motor/toma.tsx): nombre → { desc } */
export const TOMAS = JSON.parse(fs.readFileSync(path.join(PLANTILLA, "src", "motor", "tomas.json"), "utf8"));
export const leerToma = (x) => (!x ? null : typeof x === "string" ? { mov: x } : { mov: "fijo", ...x });
export const textoToma = (t) => !t ? null : [t.mov !== "fijo" || (!t.mano && !t.sacudidas?.length) ? t.mov : null, t.mano ? `mano ${String(t.mano).replace(".", ",")}` : null, t.sacudidas?.length ? `sacudida en ${t.sacudidas.map((s) => typeof s === "number" ? `${String(s).replace(".", ",")} s` : `«${s}»`).join(", ")}` : null].filter(Boolean).join(" + ");
/** Catálogo de efectos por escena (motor/fx.tsx): nombre → { desc } */
export const FXS = JSON.parse(fs.readFileSync(path.join(PLANTILLA, "src", "motor", "fx.json"), "utf8"));
export const leerFx = (x) => (Array.isArray(x) ? x : x ? [x] : []).map((f) => (typeof f === "string" ? { tipo: f } : f));
export const textoFx = (l) => (l.length ? l.map((f) => f.tipo + (f.en !== undefined ? (typeof f.en === "number" ? ` en ${String(f.en).replace(".", ",")} s` : ` en «${f.en}»`) : "")).join(", ") : null);
export const leerPase = (x) => (!x ? null : typeof x === "string" ? { tipo: x } : x);
/** nombre más parecido (para sugerir cuando hay un error de escritura) */
export const parecido = (x, opciones) => {
  const d = (a, b) => { const m = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; };
  return [...opciones].sort((a, b) => d(String(x), a) - d(String(x), b))[0];
};
// UNBJ_FILMMAKING_CASA permite probar con otra carpeta sin tocar la instalación de la persona
export const CASA = process.env.UNBJ_FILMMAKING_CASA ? path.resolve(process.env.UNBJ_FILMMAKING_CASA) : path.join(os.homedir(), ".unbj-filmmaking");
export const MOTOR = path.join(CASA, "motor"); // node_modules compartido por todos los videos
// UNBJ_FILMMAKING_VIDEOS permite probar con otra carpeta de videos (igual que UNBJ_FILMMAKING_CASA)
export const VIDEOS = process.env.UNBJ_FILMMAKING_VIDEOS ? path.resolve(process.env.UNBJ_FILMMAKING_VIDEOS) : path.join(os.homedir(), "Videos UNBJ Filmmaking");
export const WIN = process.platform === "win32";

// Node portátil (instalar.sh / instalar.ps1): sus binarios van primero en el PATH de todo lo que se ejecute.
export const NODE_DIR = path.join(CASA, "node");
process.env.PATH = [WIN ? NODE_DIR : path.join(NODE_DIR, "bin"), process.env.PATH].join(path.delimiter);

export const FORMATOS = { vertical: "Vertical", retrato: "Retrato", cuadrado: "Cuadrado", horizontal: "Horizontal" };

export function fallo(msg) {
  console.error(`\n❌ ${msg}\n`);
  process.exit(1);
}
export function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: opts.silencio ? "pipe" : "inherit", shell: WIN, encoding: "utf8", ...opts });
  if (r.status !== 0 && !opts.tolerar) fallo(`Falló: ${cmd} ${args.join(" ")}\n${r.stderr ?? ""}`);
  return r;
}
export const hay = (cmd) => spawnSync(cmd, ["-version"], { stdio: "ignore", shell: WIN }).status === 0 || spawnSync(cmd, ["--version"], { stdio: "ignore", shell: WIN }).status === 0;

/** "Curso de Liderazgo" → "curso-de-liderazgo" (nombre de la carpeta del video) */
export const slugDe = (nombre) => String(nombre).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").toLowerCase();
/** carpetas de videos (sin las que empiezan con _ o ., como _marcas) */
export const listaVideos = () => (fs.existsSync(VIDEOS) ? fs.readdirSync(VIDEOS) : [])
  .filter((d) => !/^[_.]/.test(d) && fs.existsSync(path.join(VIDEOS, d, "video.json"))).map((d) => path.join(VIDEOS, d));

/** carpeta del video: acepta una ruta o el nombre del video ("Curso de Liderazgo" → ~/Videos UNBJ Filmmaking/curso-de-liderazgo) */
export function proyecto(arg) {
  if (!arg) fallo("Falta la carpeta del video.");
  const p = path.resolve(arg.replace(/^~/, os.homedir()));
  if (fs.existsSync(path.join(p, "video.json"))) return p;
  const q = path.join(VIDEOS, slugDe(arg));
  if (fs.existsSync(path.join(q, "video.json"))) return q;
  const hay_ = listaVideos().map((d) => path.basename(d));
  fallo(`No encuentro el video «${arg}».${hay_.length ? ` ¿Quisiste decir «${parecido(slugDe(arg), hay_)}»? Videos: ${hay_.join(", ")}` : ""}`);
}

// ---------- estado del proyecto (estado.json) y estado global (~/.unbj-filmmaking/estado.json) ----------
// paso: el último que se hizo (entrevista → textos → storyboard → vista-previa → final). Con versiones y un paso
// distinto de "final", el video se está editando después de entregarse.
const ahora = () => new Date().toISOString().slice(0, 19);
const leerSi = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
export const PASOS = ["entrevista", "textos", "storyboard", "vista-previa", "final"];
export function leerEstado(dir) {
  const e = leerSi(path.join(dir, "estado.json"), null) ?? { paso: "entrevista", creado: ahora(), artifacts: {}, versiones: [] };
  e.artifacts ??= {};
  e.versiones ??= [];
  // migración: un final/*.mp4 de antes de las versiones cuenta como v1 (sin copia de video.json para volver)
  const fin = path.join(dir, "final");
  if (!e.versiones.length && fs.existsSync(fin)) {
    const viejos = fs.readdirSync(fin).filter((f) => f.endsWith(".mp4"));
    if (viejos.length) e.versiones.push({ v: 1, fecha: fs.statSync(path.join(fin, viejos[0])).mtime.toISOString().slice(0, 19), formatos: viejos.map((f) => f.match(/— (\w+)\.mp4$/)?.[1]).filter(Boolean), archivos: viejos.map((f) => `final/${f}`), sinCopia: true });
  }
  return e;
}
export function guardarEstado(dir, cambios = {}) {
  const e = { ...leerEstado(dir), ...cambios, actualizado: ahora() };
  fs.writeFileSync(path.join(dir, "estado.json"), JSON.stringify(e, null, 2) + "\n");
  return e;
}
const GLOBAL = () => path.join(CASA, "estado.json");
export const leerGlobal = () => leerSi(GLOBAL(), {});
export function guardarGlobal(cambios) {
  const g = { ...leerGlobal(), ...cambios };
  fs.mkdirSync(CASA, { recursive: true });
  fs.writeFileSync(GLOBAL(), JSON.stringify(g, null, 2) + "\n");
  return g;
}
/** huella del contenido de un video: video.json (sin formatos ni cambios) + marca.json + archivos de public/ (ruta, tamaño, fecha) */
export function huella(dir) {
  const h = crypto.createHash("sha1");
  // formatos y cambios no son contenido: pedir otro formato o anotar un cambio no hace una versión nueva
  for (const f of ["video.json", "marca.json"]) if (fs.existsSync(path.join(dir, f))) { const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); if (f === "video.json") { delete j.formatos; delete j.cambios; } h.update(JSON.stringify(j)); }
  const pub = path.join(dir, "public");
  const recorre = (d, rel = "") => {
    for (const x of fs.existsSync(d) ? fs.readdirSync(d).sort() : []) {
      if (!rel && (["sfx", "modelos", ".storyboard"].includes(x) || /^musica\./.test(x))) continue;
      const f = path.join(d, x), st = fs.statSync(f);
      if (st.isDirectory()) recorre(f, rel + x + "/"); else h.update(`${rel}${x}:${st.size}:${Math.round(st.mtimeMs)}`);
    }
  };
  recorre(pub);
  return h.digest("hex").slice(0, 12);
}
export const leer = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
export const escribir = (p, o) => fs.writeFileSync(p, JSON.stringify(o, null, 2) + "\n");

export const npx = (dir, args, opts = {}) => run(WIN ? "npx.cmd" : "npx", ["--no-install", "remotion", ...args], { cwd: dir, ...opts });
/** ffmpeg y ffprobe que trae Remotion (no hace falta instalar ffmpeg en el sistema). Versión reducida: ver plugin/README. */
export const ffmpeg = (args, opts = {}) => npx(MOTOR, ["ffmpeg", "-hide_banner", "-v", "error", ...args], opts);
export const duracion = (file) =>
  Number(npx(MOTOR, ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { silencio: true }).stdout.trim());

/** Medidas de un PNG o JPG leyendo su cabecera. */
export function medidas(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      const len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
      i += 2 + len;
    }
  }
  return null;
}

/** Duración de cada tipo de escena (igual que en plantilla/src/escenas). */
export const DUR = {
  gancho: 2.7, plataforma: 4.9, catalogo: 4.4, "golpe-barrido": 0.75, avance: 3.8, reproductor: 2.85, ruta: 2.6,
  "golpe-circulo": 0.8, descargas: 3.0, diploma: 3.4, cierre: 3.2,
};
/** Escenas elásticas: duran lo que diga su tramo (con narración) y anclan sus sub-eventos a palabras. */
/** fin de la escritura de la terminal (look tecno): comandos ($) a 0,04 s por letra, salidas de golpe */
export const finTerminal = (lineas) => {
  let at = 0.35, fin = 0.4;
  for (const l of lineas.slice(0, 5)) { const cmd = l.startsWith("$"); const d = cmd ? Math.max(0.35, l.length * 0.04) : 0.12; fin = at + d + 0.2; at += d + (cmd ? 0.25 : 0.18); }
  return fin;
};
/** Duración por defecto de las escenas nuevas (sin narración); igual que plantilla/src/escenas/editorial.tsx e iso.tsx. */
export const DUR_NUEVAS = {
  cita: (e) => 2 + (Array.isArray(e.texto) ? e.texto : [e.texto ?? ""]).join(" ").length / 16,
  pregunta: (e) => 1.5 + (e.lineas?.length ?? 1) * 0.9,
  ideas: (e) => 0.5 + (e.ideas?.length ?? 1) * 1.8,
  numeral: () => 2.6,
  lista: (e) => 1.5 + (e.items?.length ?? 1) * 1.1,
  comparacion: () => 4.5,
  match: () => 4.5,
  hilo: (e) => 2 + (e.nodos?.length ?? 1) * 0.9,
  lector: () => 5,
  iso: () => 6,
  "gag-creditos": () => 5,
  collage: (e) => 3.6 + (e.sello ? 0.6 : 0),
  cifras: (e) => 2.4 + (e.cifras?.length ?? 1) * 0.4 + (e.anillo ? 0.8 : 0),
  camino: (e) => 2.6 + (e.pasos?.length ?? 2) * 0.35,
  orbita: (e) => 3.4 + String(e.url ?? "").length * 0.05,
  dispositivo: (e) => 2.3 + (e.toques?.length ?? 0) * 0.4 + Math.min(4, e.salen?.length ?? 0) * 0.45,
  ecosistema: (e) => 1.1 + Math.min(3, e.dispositivos?.length ?? 2) * 0.85,
  ilustracion: () => 3.2,
  // escenas de firma de los looks (v6); igual que plantilla/src/escenas/looks/*.tsx
  terminal: (e) => finTerminal(e.lineas ?? []) + 1.9,
  portada: () => 3.2,
  stickers: () => 3,
  capitulo: () => 3.4,
  plano: () => 3.6,
  tarjetas: (e) => 2.2 + Math.min(4, (e.items ?? []).length) * 0.22 + 0.6,
  indice: (e) => 1.6 + Math.min(6, (e.items ?? []).length) * 0.32 + 0.9,
  holograma: (e) => 3.4 + 0.45 * Math.max(0, (e.chips ?? []).length - 1),
  titular: (e) => 1.8 + String(e.texto ?? "").length / 18 + (e.anim === "tachar" || e.anim === "cortada" || e.anim === "contador" ? 0.9 : 0),
};
/** Presets de tipografía cinética (motor/texto.tsx): nombre → { desc } */
export const ANIMS = JSON.parse(fs.readFileSync(path.join(PLANTILLA, "src", "motor", "textos.json"), "utf8"));
export const ESCENAS_ELASTICAS = new Set(Object.keys(DUR_NUEVAS));
export const durEscena = (e) => (DUR_NUEVAS[e.tipo] || !(e.tipo in DUR) && e.tipo !== "persona" && e.tipo !== "captura" ? e.dur ?? DUR_NUEVAS[e.tipo]?.(e) ?? 5 : DUR_NUEVAS[e.tipo] ? e.dur ?? DUR_NUEVAS[e.tipo](e) : e.tipo === "persona" ? Math.max(0.5, e.hasta - e.desde) : e.tipo === "captura" ? e.dur ?? 4.5 : DUR[e.tipo]);
/** Normaliza para buscar anclas: minúsculas, sin acentos ni signos. */
export const norm = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ ]/g, " ").replace(/\s+/g, " ").trim();

/**
 * Tiempos de cada escena. Sin narración ni anclas: duraciones fijas, una tras otra (como siempre).
 * Con narración (narracion.json) o con "ancla"/"desde" en alguna escena: cada escena empieza en su ancla
 * (primera palabra de la frase − 0,15 s) o en "desde"; si no trae ninguna, sigue a la anterior con su duración.
 * La escena termina donde empieza la siguiente; la última, al acabar la voz + "cola" (1 s por defecto).
 * Devuelve [{desde, hasta, dur, anclada}] y, en `.errores`, las anclas que no se encontraron.
 */
export function tiempos(escenas, dir = null) {
  const nar = dir && fs.existsSync(path.join(dir, "narracion.json")) ? leer(path.join(dir, "narracion.json")) : null;
  const anclada = escenas.some((e) => e.ancla !== undefined || e.desde !== undefined && e.tipo !== "persona");
  const errores = [];
  if (!nar && !anclada) {
    let o = 0;
    const r = escenas.map((e) => {
      const d = durEscena(e);
      const x = { desde: o, hasta: o + d, dur: d, anclada: false };
      o += d;
      return x;
    });
    r.errores = errores;
    return r;
  }
  const W = (nar?.palabras ?? []).map((w) => ({ ...w, n: norm(w.w) })).filter((w) => w.n);
  let cur = 0;
  const buscar = (frase) => {
    const p = norm(frase).split(" ");
    for (let i = cur; i <= W.length - p.length; i++) if (p.every((t, k) => W[i + k].n === t)) return i;
    return -1;
  };
  const ini = [];
  escenas.forEach((e, i) => {
    let t = null;
    if (typeof e.ancla === "string") {
      const k = buscar(e.ancla);
      if (k < 0) errores.push(`Escena ${i + 1} (${e.tipo}): no encuentro el ancla «${e.ancla}» en la narración${cur ? " (después de la escena anterior)" : ""}.`);
      else { t = Math.max(0, W[k].s - 0.15); cur = k + 1; }
    } else if (typeof e.desde === "number" && e.tipo !== "persona") t = e.desde;
    if (t === null) t = i === 0 ? 0 : ini[i - 1].t + durEscena(escenas[i - 1]);
    if (i === 0) t = 0;
    if (typeof e.desde === "number" && e.tipo !== "persona") while (cur < W.length && W[cur].s < t) cur++;
    ini.push({ t: Math.round(t * 1000) / 1000, a: typeof e.ancla === "string" || (typeof e.desde === "number" && e.tipo !== "persona") });
  });
  const finVoz = nar ? (nar.palabras.at(-1)?.e ?? nar.duracion) : 0;
  const r = escenas.map((e, i) => {
    const desde = ini[i].t;
    let hasta = i + 1 < escenas.length ? ini[i + 1].t : Math.max(desde + durEscena(e), finVoz + (e.cola ?? 1));
    if (hasta <= desde) errores.push(`Escena ${i + 1} (${e.tipo}): empieza después que la siguiente; revisa las anclas.`);
    hasta = Math.max(hasta, desde + 0.1);
    return { desde, hasta, dur: hasta - desde, anclada: ini[i].a };
  });
  r.errores = errores;
  r.narracion = nar;
  return r;
}

/** Busca una frase en la narración (desde la palabra `desde`): devuelve el índice o -1. */
export function buscarFrase(palabras, frase, desde = 0) {
  const W = palabras.map((w) => norm(w.w));
  const p = norm(frase).split(" ");
  for (let i = desde; i <= W.length - p.length; i++) if (p.every((t, k) => W[i + k] === t)) return i;
  return -1;
}

/** Escribe tiempos.json (lo lee Remotion). Sin narración, anclas ni fondos queda {} y todo funciona como siempre. */
export function anclar(dir, escenas) {
  const ts = tiempos(escenas, dir);
  const nar = ts.narracion;
  const v = fs.existsSync(path.join(dir, "video.json")) ? leer(path.join(dir, "video.json")) : {};
  const anclado = nar || ts.some((t) => t.anclada);
  const out = anclado
    ? { escenas: ts.map(({ desde, hasta }) => ({ desde, hasta })), total: ts.at(-1).hasta, narracion: nar ? { archivo: nar.archivo, duracion: nar.duracion } : null, voz: nar?.voz ?? [], palabras: (nar?.palabras ?? []).map(({ w, s, e }) => ({ w, s, e })) }
    : {};
  // fondos por bloque: [{ desde | ancla | escena, color, transicion? }] → [{ t, color, d }]
  if (Array.isArray(v.fondos) && v.fondos.length) {
    out.fondos = v.fondos.map((f, i) => {
      let t = 0;
      if (typeof f.desde === "number") t = f.desde;
      else if (typeof f.escena === "number") t = ts[f.escena - 1]?.desde ?? 0;
      else if (typeof f.ancla === "string") {
        const k = nar ? buscarFrase(nar.palabras, f.ancla) : -1;
        if (k < 0) ts.errores.push(`Fondo ${i + 1}: no encuentro el ancla «${f.ancla}» en la narración.`);
        else t = Math.max(0, nar.palabras[k].s - 0.15);
      }
      return { t, color: f.color, d: f.transicion ?? 1.2 };
    }).sort((a, b) => a.t - b.t);
  }
  // audio por proyecto (video.json → audio): efectos, ambientes y música por secciones → [{ archivo, desde, hasta, nivel, tipo, corte }]
  const A = v.audio ?? {};
  const pistas = [];
  const cuando = (x, i, nombre) => {
    if (typeof x === "number") return x;
    if (x && typeof x === "object" && typeof x.escena === "number") return ts[x.escena - 1]?.desde ?? 0;
    if (typeof x === "string") {
      const k = nar ? buscarFrase(nar.palabras, x) : -1;
      if (k < 0) { ts.errores.push(`audio → ${nombre} ${i + 1}: no encuentro «${x}» en la narración.`); return 0; }
      return Math.max(0, nar.palabras[k].s - 0.05);
    }
    return null;
  };
  const archivo = (x, nombre, i) => {
    if (x.archivo) return x.archivo;
    const d = path.join(dir, "public", "audio");
    const f = fs.existsSync(d) && fs.readdirSync(d).find((y) => y.replace(/\.[^.]+$/, "") === x.id);
    if (!f) ts.errores.push(`audio → ${nombre} ${i + 1}: falta public/audio/${x.id}.* (node audio.mjs descargar, con permiso).`);
    return f ? `audio/${f}` : null;
  };
  const total = anclado ? out.total : ts.at(-1).hasta;
  (A.efectos ?? []).forEach((x, i) => { const f = archivo(x, "efecto", i); if (f) pistas.push({ archivo: f, desde: cuando(x.en ?? x.desde, i, "efecto") ?? 0, hasta: null, nivel: x.nivel ?? 0.6, tipo: "efecto" }); });
  (A.ambientes ?? []).forEach((x, i) => { const f = archivo(x, "ambiente", i); if (f) pistas.push({ archivo: f, desde: cuando(x.desde, i, "ambiente") ?? 0, hasta: cuando(x.hasta, i, "ambiente") ?? total, nivel: x.nivel ?? 0.15, tipo: "ambiente", bucle: x.bucle !== false }); });
  (A.musica ?? []).forEach((x, i) => { const f = archivo(x, "música", i); if (f) pistas.push({ archivo: f, desde: cuando(x.desde, i, "música") ?? 0, hasta: cuando(x.hasta, i, "música") ?? total, nivel: x.nivel ?? 0.25, tipo: "musica", corte: !!x.corte, retomar: x.retomar ?? 0, bucle: x.bucle !== false }); });
  if (pistas.length) out.audio = pistas;
  if (A.silencios) out.silencios = A.silencios.map((x, i) => [cuando(x[0], i, "silencio"), cuando(x[1], i, "silencio")]);
  escribir(path.join(dir, "tiempos.json"), out);
  return ts;
}

/** Color (#RGB, #RRGGBB, hsl(…)) → [r,g,b]; luminancia y contraste WCAG. Igual que plantilla/src/motor/marca.ts. */
export function rgb(v) {
  v = String(v).trim();
  const m = v.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i);
  if (m) {
    const H = +m[1] / 360, S = +m[2] / 100, L = +m[3] / 100;
    const q = L < 0.5 ? L * (1 + S) : L + S - L * S, p = 2 * L - q;
    const f = (t) => { t = (t + 1) % 1; return 255 * (t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p); };
    return [f(H + 1 / 3), f(H), f(H - 1 / 3)];
  }
  let s = v.replace("#", "");
  if (s.length === 3) s = s.split("").map((x) => x + x).join("");
  if (!/^[0-9a-f]{6}$/i.test(s)) return null;
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
}
export const luminancia = (c) => { const [R, G, B] = rgb(c).map((x) => { const y = x / 255; return y <= 0.03928 ? y / 12.92 : ((y + 0.055) / 1.055) ** 2.4; }); return 0.2126 * R + 0.7152 * G + 0.0722 * B; };
export const contraste = (a, b) => { const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export const seg = (n) => `${Math.floor(n / 60)}:${(n % 60).toFixed(1).padStart(4, "0")}`;
