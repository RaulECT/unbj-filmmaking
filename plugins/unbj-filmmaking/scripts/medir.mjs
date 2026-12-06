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

// El ffmpeg de Remotion no trae ebur128: integrado y pico real con loudnorm (JSON); niveles por tramo con RMS
// calculado aquí sobre PCM mono de 16 kHz (dBFS, cada 100 ms).
const ln = npx(MOTOR, ["ffmpeg", "-hide_banner", "-nostats", "-i", mp4, "-vn", "-af", "loudnorm=print_format=json", "-f", "null", "-"], { silencio: true, tolerar: true }).stderr ?? "";
const J = JSON.parse(ln.slice(ln.lastIndexOf("{"), ln.lastIndexOf("}") + 1) || "{}");
// (sin muxer s16le en el ffmpeg reducido: WAV temporal y se busca el bloque "data")
const tmpWav = path.join(dir, ".medir.wav");
npx(MOTOR, ["ffmpeg", "-hide_banner", "-v", "error", "-y", "-i", mp4, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", tmpWav], { silencio: true });
const wav = fs.readFileSync(tmpWav);
fs.rmSync(tmpWav, { force: true });
const pcm = wav.subarray(wav.indexOf("data") + 8);
const n = Math.floor(pcm.length / 2), hop = 1600;
const M = [];
for (let i = 0; i + hop <= n; i += hop) {
  let acc = 0;
  for (let j = i; j < i + hop; j++) { const x = pcm.readInt16LE(j * 2) / 32768; acc += x * x; }
  M.push([i / 16000, 10 * Math.log10(acc / hop + 1e-12)]);
}
const media = (xs) => {
  const v = xs.filter((x) => x > -70);
  return v.length ? 10 * Math.log10(v.reduce((a, x) => a + 10 ** (x / 10), 0) / v.length) : -Infinity;
};
console.log(`${path.basename(mp4)}\n  Integrado: ${J.input_i ?? "?"} LUFS · Pico real: ${J.input_tp ?? "?"} dBTP · Rango: ${J.input_lra ?? "?"} LU (objetivo −14 LUFS / −1,5 dBTP)`);
const nar = fs.existsSync(path.join(dir, "narracion.json")) ? leer(path.join(dir, "narracion.json")) : null;
if (nar) {
  const enVoz = (t) => nar.voz.some(([a, b]) => t >= a && t <= b);
  const con = media(M.filter(([t]) => enVoz(t)).map((x) => x[1])), sin = media(M.filter(([t]) => !enVoz(t)).map((x) => x[1]));
  console.log(`  Con voz: ${con.toFixed(1)} dBFS · Sin voz: ${sin.toFixed(1)} dBFS · Diferencia ${(con - sin).toFixed(1)} dB (lo sano: 6–12 dB; < 4 dB = la música tapa la voz)`);
}
const fin = M.at(-1)?.[0] ?? 0;
console.log(`  Nivel RMS por ventanas de ${VENT} s:`);
for (let a = 0; a < fin; a += VENT) {
  const v = media(M.filter(([t]) => t >= a && t < a + VENT).map((x) => x[1]));
  const barra = Number.isFinite(v) ? "█".repeat(Math.max(0, Math.round((v + 50) / 2))) : "";
  console.log(`  ${String(Math.floor(a / 60)).padStart(2)}:${String(a % 60).padStart(2, "0")}  ${Number.isFinite(v) ? v.toFixed(1).padStart(6) : "  —   "}  ${barra}`);
}
