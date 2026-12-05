#!/usr/bin/env node
// Genera el paquete de efectos propio del plugin (plantilla/public/sfx) con ffmpeg: sonidos sintetizados,
// sin muestras de terceros, así que se distribuyen como CC0. Es determinista (ruido con semilla fija).
// Uso: node scripts/sintetizar-sfx.mjs [carpeta]   (por defecto plantilla/public/sfx; no toca los 5 originales)
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = process.argv[2] ?? join(RAIZ, "plantilla/public/sfx");
mkdirSync(OUT, { recursive: true });

const SR = 44100;
const ruido = (d, color = "pink", seed = 7) => `anoisesrc=d=${d}:c=${color}:r=${SR}:a=0.6:seed=${seed}`;
const tono = (d, expr) => `aevalsrc='${expr}':s=${SR}:d=${d}`;

// nombre → [fuentes, filtro final]; cada fuente es una entrada lavfi; "mezcla" las suma
const SONIDOS = {
  // transiciones
  "whoosh-corto": [[ruido(0.4)], "highpass=f=350,lowpass=f=4200,afade=t=in:d=0.16:curve=exp,afade=t=out:st=0.18:d=0.22:curve=exp"],
  "whoosh-largo": [[ruido(1.0, "pink", 11)], "highpass=f=220,lowpass=f=3200,afade=t=in:d=0.55:curve=qsin,afade=t=out:st=0.55:d=0.45:curve=exp"],
  riser: [[tono(1.6, "0.35*sin(2*PI*(160*t+260*t*t))*pow(t/1.6,2)"), ruido(1.6, "white", 3)], "mezcla;highpass=f=500,afade=t=in:d=1.5:curve=exp,afade=t=out:st=1.55:d=0.05"],
  caida: [[tono(1.0, "0.45*sin(2*PI*(700*t-300*t*t))*exp(-1.6*t)")], "lowpass=f=2400,afade=t=out:st=0.7:d=0.3"],
  impacto: [[tono(0.7, "0.9*sin(2*PI*(70-25*t)*t)*exp(-6*t)"), ruido(0.7, "brown", 5)], "mezcla;lowpass=f=900,afade=t=out:st=0.25:d=0.45:curve=exp"],
  glitch: [[tono(0.32, "0.35*sgn(sin(2*PI*(600+900*mod(floor(t*30),3))*t))*mod(floor(t*45),2)")], "lowpass=f=6000,afade=t=out:st=0.26:d=0.06"],
  // interfaz
  tap: [[tono(0.06, "0.8*sin(2*PI*1900*t)*exp(-t*95)")], "highpass=f=400"],
  tecla: [[ruido(0.045, "white", 9)], "highpass=f=1800,lowpass=f=7000,afade=t=out:d=0.045:curve=exp"],
  teclado: [[tono(1.2, "0.5*(random(0)-0.5)*exp(-mod(t+0.013*floor(t*9),0.11)*120)")], "highpass=f=1500,lowpass=f=7000"],
  scroll: [[tono(0.3, "0.4*sin(2*PI*2600*t)*exp(-mod(t,0.045)*180)*(1-t/0.3)")], "highpass=f=800"],
  notificacion: [[tono(0.8, "0.45*sin(2*PI*880*t)*exp(-7*t)+0.45*gt(t,0.13)*sin(2*PI*1320*(t-0.13))*exp(-6*(t-0.13))")], "afade=t=out:st=0.6:d=0.2"],
  exito: [[tono(0.75, "0.32*(sin(2*PI*523*t)*exp(-9*t)+gt(t,0.09)*sin(2*PI*659*(t-0.09))*exp(-9*(t-0.09))+gt(t,0.18)*sin(2*PI*784*(t-0.18))*exp(-5*(t-0.18)))")], "afade=t=out:st=0.6:d=0.15"],
  campana: [[tono(1.6, "0.3*(sin(2*PI*660*t)+0.6*sin(2*PI*1584*t)*exp(-2*t)+0.35*sin(2*PI*2310*t)*exp(-4*t))*exp(-2.2*t)")], "afade=t=out:st=1.3:d=0.3"],
  papel: [[ruido(0.45, "pink", 13)], "bandpass=f=3000:w=2500,tremolo=f=22:d=0.8,afade=t=in:d=0.05,afade=t=out:st=0.25:d=0.2"],
  // ambientes en bucle (se mezclan muy bajo, debajo de todo)
  "ambiente-aula": [[ruido(12, "brown", 21), ruido(12, "pink", 22)], "mezcla;lowpass=f=1200,highpass=f=60,volume=0.5"],
  "ambiente-oficina": [[ruido(12, "brown", 31), tono(12, "0.02*sin(2*PI*120*t)")], "mezcla;lowpass=f=700,highpass=f=40,volume=0.6"],
  "ambiente-exterior": [[ruido(12, "pink", 41)], "highpass=f=250,lowpass=f=5000,tremolo=f=0.15:d=0.5,volume=0.5"],
};

for (const [nombre, [fuentes, filtro]] of Object.entries(SONIDOS)) {
  const args = ["-y", "-v", "error"];
  for (const f of fuentes) args.push("-f", "lavfi", "-i", f);
  const [pre, post] = filtro.startsWith("mezcla;") ? ["", filtro.slice(7)] : ["", filtro];
  const ent = fuentes.map((_, i) => `[${i}:a]`).join("");
  const cad = fuentes.length > 1 ? `${ent}amix=inputs=${fuentes.length}:normalize=0,${post}` : `${ent}${post}`;
  // pico a −3 dBFS (los ambientes a −18) para que los niveles por familia de sonido.ts sean predecibles
  const pico = nombre.startsWith("ambiente") ? -18 : -3;
  const crudo = join(OUT, `.${nombre}.wav`), dest = join(OUT, `${nombre}.wav`);
  args.push("-filter_complex", `${pre}${cad},aformat=channel_layouts=mono[o]`, "-map", "[o]", "-ar", String(SR), "-c:a", "pcm_f32le", crudo);
  execFileSync("ffmpeg", args);
  const med = execFileSync("ffmpeg", ["-v", "info", "-i", crudo, "-af", "volumedetect", "-f", "null", "-"], { stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" });
  const max = Number((med.match(/max_volume: (-?[\d.]+)/) ?? [])[1] ?? 0);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", crudo, "-af", `volume=${(pico - max).toFixed(2)}dB`, "-c:a", "pcm_s16le", dest]);
  rmSync(crudo);
  console.log("✓", nombre);
}
