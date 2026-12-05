// Mide el audio de un render sin oírlo: loudness integrado, pico real, y loudness por tramos
// (con voz / sin voz, según narracion.json) y por ventanas de N segundos para encontrar saltos.
// Uso: node medir.mjs <carpeta del video> [archivo.mp4] [--ventana 10]
import fs from "node:fs";
import path from "node:path";
import { proyecto, leer, npx, MOTOR, fallo } from "./comun.mjs";

const dir = proyecto(process.argv[2]);
const arg = process.argv[3] && !process.argv[3].startsWith("--") ? process.argv[3] : null;
const vi = process.argv.indexOf("--ventana");
const VENT = vi > 0 ? Number(process.argv[vi + 1]) : 10;
let mp4 = arg;
if (!mp4) {
  const fin = path.join(dir, "final");
  const vs = fs.existsSync(fin) ? fs.readdirSync(fin).filter((f) => f.endsWith(".mp4")).map((f) => path.join(fin, f)) : [];
  mp4 = vs.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
}
if (!mp4 || !fs.existsSync(mp4)) fallo("No encuentro el MP4 (pásalo como segundo argumento).");

// ebur128 con marcas de tiempo cada 0,1 s: momentáneo (M, 400 ms) por instante
const r = npx(MOTOR, ["ffmpeg", "-hide_banner", "-nostats", "-i", mp4, "-vn", "-af", "ebur128=peak=true:framelog=verbose", "-f", "null", "-"], { silencio: true, tolerar: true });
const txt = r.stderr ?? "";
const M = [...txt.matchAll(/t:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.]+|-inf)/g)].map((m) => [Number(m[1]), m[2] === "-inf" ? -120 : Number(m[2])]);
const I = txt.match(/I:\s+(-?[\d.]+) LUFS/g)?.at(-1);
const TP = txt.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.at(-1);
const media = (xs) => {
  const v = xs.filter((x) => x > -70);
  return v.length ? 10 * Math.log10(v.reduce((a, x) => a + 10 ** (x / 10), 0) / v.length) : -Infinity;
};
console.log(`${path.basename(mp4)}\n  Integrado: ${I?.replace(/I:\s+/, "") ?? "?"} · Pico real: ${TP?.replace(/Peak:\s+/, "") ?? "?"} (objetivo −14 LUFS / −1,5 dBTP)`);
const nar = fs.existsSync(path.join(dir, "narracion.json")) ? leer(path.join(dir, "narracion.json")) : null;
if (nar) {
  const enVoz = (t) => nar.voz.some(([a, b]) => t >= a && t <= b);
  const con = media(M.filter(([t]) => enVoz(t)).map((x) => x[1])), sin = media(M.filter(([t]) => !enVoz(t)).map((x) => x[1]));
  console.log(`  Con voz: ${con.toFixed(1)} LUFS · Sin voz: ${sin.toFixed(1)} LUFS · Diferencia ${(con - sin).toFixed(1)} dB (lo sano: 6–12 dB)`);
}
const fin = M.at(-1)?.[0] ?? 0;
console.log(`  Por ventanas de ${VENT} s (momentáneo medio):`);
for (let a = 0; a < fin; a += VENT) {
  const v = media(M.filter(([t]) => t >= a && t < a + VENT).map((x) => x[1]));
  const barra = Number.isFinite(v) ? "█".repeat(Math.max(0, Math.round((v + 40) / 2))) : "";
  console.log(`  ${String(Math.floor(a / 60)).padStart(2)}:${String(a % 60).padStart(2, "0")}  ${Number.isFinite(v) ? v.toFixed(1).padStart(6) : "  —   "}  ${barra}`);
}
