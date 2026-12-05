// Utilidades compartidas por los scripts (Mac y Windows).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PLANTILLA = path.join(PLUGIN, "plantilla");
export const CASA = path.join(os.homedir(), ".unbj-filmmaking");
export const MOTOR = path.join(CASA, "motor"); // node_modules compartido por todos los videos
export const VIDEOS = path.join(os.homedir(), "Videos UNBJ Filmmaking");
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

export function proyecto(arg) {
  if (!arg) fallo("Falta la carpeta del video.");
  const p = path.resolve(arg.replace(/^~/, os.homedir()));
  if (!fs.existsSync(path.join(p, "video.json"))) fallo(`No encuentro video.json en ${p}`);
  return p;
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
export const ESCENAS_ELASTICAS = new Set([]);
export const durEscena = (e) => (e.tipo === "persona" ? Math.max(0.5, e.hasta - e.desde) : e.tipo === "captura" ? e.dur ?? 4.5 : DUR[e.tipo]);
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

/** Escribe tiempos.json (lo lee Remotion). Sin narración ni anclas queda {} y todo funciona como siempre. */
export function anclar(dir, escenas) {
  const ts = tiempos(escenas, dir);
  const nar = ts.narracion;
  const anclado = nar || ts.some((t) => t.anclada);
  const out = anclado
    ? { escenas: ts.map(({ desde, hasta }) => ({ desde, hasta })), total: ts.at(-1).hasta, narracion: nar ? { archivo: nar.archivo, duracion: nar.duracion } : null, voz: nar?.voz ?? [], palabras: (nar?.palabras ?? []).map(({ w, s, e }) => ({ w, s, e })) }
    : {};
  escribir(path.join(dir, "tiempos.json"), out);
  return ts;
}
export const seg = (n) => `${Math.floor(n / 60)}:${(n % 60).toFixed(1).padStart(4, "0")}`;
